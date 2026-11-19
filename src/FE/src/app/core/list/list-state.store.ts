import { DestroyRef, Injectable, Injector, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed, toObservable, toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, ParamMap, Params, Router } from '@angular/router';
import {
  EMPTY,
  Observable,
  Subject,
  catchError,
  combineLatest,
  concat,
  defer,
  distinctUntilChanged,
  filter,
  from,
  map,
  merge,
  of,
  switchMap,
  tap,
  timer,
} from 'rxjs';

import { ApiFailureError, BusinessCode } from '../http/api-result.model';
import { PagedList } from '../http/paged.model';
import { GridQuery } from './grid-query';
import {
  CO_TRANG_MAC_DINH,
  type CoTrang,
  type ListGridState,
  type ListViewState,
  gridStateOf,
  kepCoTrang,
} from './list-paging';

/** Chờ ngừng gõ. Dưới 200ms một từ gõ có dấu vẫn sinh vài lần gọi; trên 500ms ô tìm có cảm giác chậm. */
const NGUNG_GO_MS = 300;

/** Tên dây dùng chung cho mọi danh sách; query param nào khác là bộ lọc. `tab` là tên dùng chung: store bỏ qua (luật 8). */
const TEN_DUNG_CHUNG: readonly string[] = [
  'page',
  'pageSize',
  'sortBy',
  'sortDescending',
  'searchText',
  'tab',
];

/** Truy vấn của URL không mang tham số danh sách nào (luật 11): trang đầu, cỡ trang mặc định, không tìm, không lọc, không sắp xếp. */
const TRUY_VAN_MAC_DINH: GridQuery = Object.freeze({
  page: 1,
  pageSize: CO_TRANG_MAC_DINH,
  filters: Object.freeze({}),
});

/**
 * Một lượt đổi nhiều phần của truy vấn (luật 11). Phần VẮNG giữ như URL đang có; `filters` có mặt thì
 * THAY CẢ TẬP — khoá đang trên URL mà vắng trong `filters` bị gỡ. Đổi truy vấn về trang 1 (luật 3) trừ khi
 * `page` được khai; `pageSize` vắng giữ cỡ trang đang có, có mặt thì bị kẹp về một cỡ trang được chọn (luật 9).
 */
export interface ListQueryChange {
  readonly searchText?: string;
  readonly filters?: Readonly<Record<string, string>>;
  readonly sort?: { readonly sortBy: string | null; readonly sortDescending: boolean };
  /** Trang muốn tới cùng lượt đổi — vắng thì trang 1. */
  readonly page?: number;
  /** Cỡ trang — vắng thì giữ như URL đang có; giá trị ngoài {20, 50, 100} bị kẹp về 20. */
  readonly pageSize?: number;
}

/** Đổi trang hoặc cỡ trang trong MỘT lần ghi URL (luật 9). Cả hai vắng thì không làm gì. */
export interface ListPagingChange {
  /** Trang muốn tới (≥ 1). Vắng: giữ trang hiện tại, trừ khi cỡ trang đổi thì về trang 1. */
  readonly page?: number;
  /** Cỡ trang — giá trị ngoài {20, 50, 100} bị kẹp về 20. */
  readonly pageSize?: number;
}

/** Tuỳ chọn của `connect()` (luật 9, 11). */
export interface ListConnectOptions {
  /**
   * Lần tải đầu chờ nó xong — resolve hay reject đều tính — VÀ lần ghi URL gần nhất của chính store đã
   * xong. Trong lúc chờ, `state` là `loading`.
   */
  readonly waitFor?: PromiseLike<unknown>;
  /**
   * Khoá dòng — đúng trường màn truyền vào `rowKey` của `core-data-grid` (luật 9). Store không dùng nó để nối
   * hay khử trùng dòng (mỗi trang thay trọn `rows`); màn đọc lại qua `rowKey`. Mặc định `'id'`.
   */
  readonly rowKey?: string;
}

/** Tuỳ chọn của `reload()`. */
export interface ListReloadOptions {
  /** Giữ trang đang xem — tải lại sau sửa, khoá, thử lại. Vắng: sau một thao tác ghi thì về trang 1 (luật 3). */
  readonly keepPage?: boolean;
}

/**
 * Định nghĩa gốc: quy-uoc/fe-architecture.md §2.8. MỘT mẫu duy nhất cho mọi màn danh sách — không
 * `providedIn: 'root'` (luật 7): cấp ở `providers` của chính page mà route trỏ tới, MỘT thực thể
 * cho MỘT màn. Tầng này KHÔNG inject `HttpClient` và không biết endpoint — màn truyền hàm tải của
 * service mình qua `connect()`.
 *
 * Phân trang số phía máy chủ (luật 9): `page` ≥ 1 và `pageSize` ∈ {20, 50, 100} nằm trên URL (giá trị mặc định
 * không lên URL); mỗi lần tải thay trọn `rows` bằng trang nhận được. Đổi tìm, lọc, sắp xếp, cỡ trang, hay `reload()`
 * không `keepPage` thì về trang 1 (luật 3).
 */
@Injectable()
export class ListStateStore<T> {
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly injector = inject(Injector);
  private readonly destroyRef = inject(DestroyRef);

  private readonly _state = signal<ListViewState>('idle');
  /** Đúng trang hiện tại. */
  private readonly _rows = signal<readonly T[]>([]);
  private readonly _totalCount = signal(0);
  /** Mã lỗi của lần tải cuối (luật 10) — màn chọn hành động của khối lỗi theo mã, không dựng câu. */
  private readonly _errorCode = signal<BusinessCode | null>(null);
  private readonly reloadTick = signal(0);
  private readonly searchInput = new Subject<string>();
  /** Phát để huỷ lần ghi từ khoá đang chờ ngừng gõ (`applyQuery`). */
  private readonly huyGhiTuKhoa = new Subject<void>();
  /** Lần ghi URL gần nhất của chính store — `connect(…, { waitFor })` chờ nó. */
  private lanGhiCuoi: Promise<unknown> = Promise.resolve();
  /** Phần URL đang gom trong lượt đồng bộ hiện tại — xả ở microtask (`ghiUrl`). */
  private hangDoi: Params | null = null;
  private hangDoiThayTai = true;
  private connected = false;
  private khoaDong = 'id';

  /** Bản ĐỌC của URL, không phải bản thứ hai (luật 1). `page`, `pageSize` đã được kiểm (luật 2). */
  readonly query = toSignal(this.route.queryParamMap.pipe(map(docQuery)), { requireSync: true });
  readonly state = this._state.asReadonly();
  readonly errorCode = this._errorCode.asReadonly();
  /** Đúng trang hiện tại. Rỗng KHÔNG mang nghĩa "không có dữ liệu" — `state` mới mang nghĩa đó. */
  readonly rows = this._rows.asReadonly();
  /** Tổng số bản ghi theo phản hồi mới nhất; số trang do nơi hiển thị tự tính từ nó và `pageSize`. */
  readonly totalCount = this._totalCount.asReadonly();
  /** Trang đang xem (≥ 1) — bản đọc của URL, mặc định 1. */
  readonly page = computed(() => this.query().page);
  /** Cỡ trang đang dùng — một trong {20, 50, 100}, mặc định 20. */
  readonly pageSize = computed<CoTrang>(() => kepCoTrang(this.query().pageSize));
  /** Cột đang sắp xếp theo; `null` khi không sắp xếp — nối thẳng vào `sortBy` của `DataGrid`. */
  readonly sortBy = computed(() => this.query().sortBy ?? null);
  readonly sortDescending = computed(() => this.query().sortDescending === true);
  /** Trạng thái cho thân lưới: `idle` → `ready`; `loading` chưa có dòng → `loading-first`; còn lại giữ. */
  readonly gridState = computed<ListGridState>(() =>
    gridStateOf(this._state(), this._rows().length),
  );

  /** Truy vấn của URL không mang tham số danh sách nào (luật 11). */
  readonly defaultQuery: GridQuery = TRUY_VAN_MAC_DINH;
  /** `query()` trùng `defaultQuery` về tìm, lọc, sắp xếp: tham số sai dạng, `tab`, `page`, `pageSize` không tính là có truy vấn. */
  readonly isDefaultQuery = computed(() => laMacDinh(this.query()));

  /** Khoá dòng khai ở `connect()`, mặc định `'id'` — truyền vào `rowKey` của `DataGrid`. */
  get rowKey(): string {
    return this.khoaDong;
  }

  constructor() {
    // Cơ chế 1: chờ ngừng gõ; thay URL, không nhồi lịch sử (luật 5). KHÔNG lọc trùng theo lần gõ:
    // URL có thể đã đổi giữa hai lần gõ cùng một từ — cơ chế 2 so TRUY VẤN, ở connect() (luật 1, 4).
    // `huyGhiTuKhoa` (từ `applyQuery`) bỏ lần ghi đang chờ để chữ cũ không ghi đè sau `NGUNG_GO_MS`.
    merge(this.searchInput, this.huyGhiTuKhoa.pipe(map(() => null)))
      .pipe(
        switchMap((s) => (s === null ? EMPTY : timer(NGUNG_GO_MS).pipe(map(() => s.trim())))),
        takeUntilDestroyed(),
      )
      .subscribe((s) => this.ghiUrl({ searchText: s === '' ? null : s, page: null }, true));
  }

  /**
   * Màn gọi ĐÚNG MỘT lần, truyền hàm tải của service mình. Store không biết endpoint.
   * Có `options.waitFor` thì `state` sang `loading` ngay và lần tải đầu chạy khi nó đã xong (luật 11).
   */
  connect(
    load: (query: GridQuery) => Observable<PagedList<T>>,
    options?: ListConnectOptions,
  ): this {
    if (this.connected) {
      throw new Error('ListStateStore.connect() chỉ được gọi một lần cho mỗi màn');
    }
    this.connected = true;
    this.khoaDong = options?.rowKey ?? 'id';

    const truyVan$ = toObservable(this.query, { injector: this.injector }).pipe(
      distinctUntilChanged(cungTruyVan),
    );
    let nguonTruyVan$: Observable<GridQuery> = truyVan$;
    if (options?.waitFor) {
      this._state.set('loading');
      // Đọc `query()` ngay lúc cổng mở: lần ghi URL vừa xong có thể chưa kịp đi qua `toObservable`
      // (effect), nên giá trị `toObservable` phát lại lúc đăng ký có thể là của URL cũ — bỏ lần phát
      // không còn khớp `query()`; lần phát đúng sẽ tới sau, và trùng thì lọc trùng.
      nguonTruyVan$ = this.doiXong(options.waitFor).pipe(
        switchMap(() =>
          concat(
            defer(() => of(this.query())),
            truyVan$.pipe(filter((q) => cungTruyVan(q, this.query()))),
          ),
        ),
        distinctUntilChanged(cungTruyVan),
      );
    }
    combineLatest([nguonTruyVan$, toObservable(this.reloadTick, { injector: this.injector })])
      .pipe(
        // Luật 10: mỗi lượt tải đặt errorCode về null CÙNG LÚC state sang loading — không đợi lỗi
        // mới xoá mã cũ, kẻo màn còn đọc mã của lượt trước trong lúc lượt mới đang chạy.
        tap(() => {
          this._state.set('loading');
          this._errorCode.set(null);
        }),
        // Cơ chế 3: request mới huỷ request cũ.
        switchMap(([q]) =>
          load(q).pipe(
            tap((lo) => {
              // Luật 2: trang vượt trang cuối — dữ liệu co lại giữa hai lần xem. Chưa nhận trang này: đi
              // tới trang cuối có dữ liệu bằng `replaceUrl`; query đổi thì lần tải kế chạy, `state` ở `loading`.
              const trangCuoi = Math.max(1, Math.ceil(lo.totalCount / q.pageSize));
              if (lo.totalCount > 0 && lo.items.length === 0 && q.page > trangCuoi) {
                this.ghiUrl({ page: trangCuoi <= 1 ? null : trangCuoi }, true);
                return;
              }
              // Mỗi trang thay trọn rows (luật 9). Dòng cũ giữ tới lúc này (Table.md *Trạng thái*).
              this._rows.set(lo.items);
              this._totalCount.set(lo.totalCount);
              this._state.set(
                lo.totalCount > 0 ? 'idle' : coDieuKien(q) ? 'empty-filtered' : 'empty',
              );
            }),
            // errorInterceptor đã hiển thị lỗi; ở đây chỉ đổi trạng thái và giữ mã (luật 10).
            // KHÔNG đọc ApiFailureError.message: với lỗi không mang envelope, trường đó là một mã
            // phía client do chính lớp lỗi tự gắn (api-result.model.ts), không phải mã BE trả.
            catchError((err: unknown) => {
              this._state.set('error');
              this._errorCode.set(maLoi(err));
              return EMPTY;
            }),
          ),
        ),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe();
    return this;
  }

  /** Sắp xếp là đổi truy vấn: về trang 1 (luật 3). Gỡ sắp xếp bằng `sortBy = null`. */
  setSort(sortBy: string | null, sortDescending: boolean): void {
    this.ghiUrl(
      { sortBy, sortDescending: sortBy !== null && sortDescending ? true : null, page: null },
      false,
    );
  }

  /**
   * Hai nửa của `setSort` để nối thẳng vào hai model `sortBy`, `sortDescending` của `DataGrid` — lưới phát chúng
   * liền nhau trong một lượt và store gộp thành MỘT lần ghi URL. `sortBy = null` gỡ cả hướng.
   */
  setSortBy(sortBy: string | null): void {
    this.ghiUrl(
      sortBy === null || sortBy === ''
        ? { sortBy: null, sortDescending: null, page: null }
        : { sortBy, page: null },
      false,
    );
  }

  setSortDescending(sortDescending: boolean): void {
    this.ghiUrl({ sortDescending: sortDescending ? true : null, page: null }, false);
  }

  setSearchText(searchText: string): void {
    this.searchInput.next(searchText);
  }

  /** `null` và `''` gỡ điều kiện khỏi URL (luật 11). Đổi lọc thì về trang 1 (luật 3). */
  setFilters(filters: Readonly<Record<string, string | null>>): void {
    const patch: Params = { page: null };
    for (const [ten, giaTri] of Object.entries(filters)) {
      patch[ten] = giaTri === '' ? null : giaTri;
    }
    this.ghiUrl(patch, false);
  }

  /**
   * Tới trang `page` (≥ 1; giá trị lạ về 1) — đúng MỘT lần `router.navigate`, thêm một bước lịch sử (luật 5). Trang
   * đang xem rồi thì không làm gì. Trang 1 không lên URL.
   */
  setPage(page: number): void {
    this.setPaging({ page });
  }

  /** Đổi cỡ trang — kẹp về {20, 50, 100} — và về trang 1 (luật 3, 9). Cỡ đang dùng rồi thì không làm gì. */
  setPageSize(pageSize: number): void {
    this.setPaging({ pageSize });
  }

  /**
   * Đổi trang và/hoặc cỡ trang trong MỘT lần `router.navigate` (luật 9). Cỡ trang đổi mà `page` vắng thì về
   * trang 1. Kết quả trùng trạng thái hiện tại thì không ghi URL. Giá trị mặc định không lên URL.
   */
  setPaging(change: ListPagingChange): void {
    const coTrang = change.pageSize === undefined ? undefined : kepCoTrang(change.pageSize);
    const doiCo = coTrang !== undefined && coTrang !== this.pageSize();
    const trang = change.page !== undefined ? chuanHoaTrang(change.page) : doiCo ? 1 : undefined;
    const doiTrang = trang !== undefined && trang !== this.page();
    if (!doiCo && !doiTrang) return;
    // Chỉ ghi khoá mà lời gọi nhắc tới: `setPage(1)` đến sau `setPageSize(50)` trong cùng lượt (thanh phân trang
    // phát cả hai) gộp vào lần ghi chung mà không đè `pageSize` về mặc định.
    this.ghiUrl(trangPatch(trang, coTrang), false);
  }

  /**
   * Một lượt đổi nhiều phần là MỘT lần `router.navigate` và một lần tải (luật 11). Thêm một bước lịch
   * sử (luật 5), về trang 1 (luật 3) trừ khi `change.page` có mặt, `tab` giữ (luật 8). Huỷ lần ghi từ khoá
   * đang chờ ngừng gõ.
   */
  applyQuery(change: ListQueryChange): void {
    this.huyGhiTuKhoa.next();
    const patch: Params = {};
    if (change.searchText !== undefined) {
      const chu = change.searchText.trim();
      patch['searchText'] = chu === '' ? null : chu;
    }
    if (change.filters !== undefined) {
      // Thay cả tập: khoá đang trên URL mà vắng trong `filters` bị gỡ.
      for (const ten of Object.keys(this.query().filters)) {
        patch[ten] = null;
      }
      for (const [ten, giaTri] of Object.entries(change.filters)) {
        patch[ten] = giaTri === '' ? null : giaTri;
      }
    }
    if (change.sort !== undefined) {
      const { sortBy, sortDescending } = change.sort;
      const coCot = sortBy !== null && sortBy !== '';
      patch['sortBy'] = coCot ? sortBy : null;
      patch['sortDescending'] = coCot && sortDescending ? true : null;
    }
    Object.assign(
      patch,
      trangPatch(
        change.page === undefined ? 1 : chuanHoaTrang(change.page),
        change.pageSize === undefined ? undefined : kepCoTrang(change.pageSize),
      ),
    );
    this.ghiUrl(patch, false);
  }

  /**
   * Tải lại với cùng truy vấn. Mặc định sau một thao tác ghi thì về trang 1 (luật 3); `keepPage` giữ trang đang
   * xem — sửa, khoá, thử lại. Đang ở trang 1 hay `keepPage` thì tải lại tại chỗ; ngược lại ghi URL bằng
   * `replaceUrl` về trang 1 và lần tải chạy theo URL mới. Trang vượt trang cuối sau khi xoá: luật 2.
   */
  reload(options?: ListReloadOptions): void {
    if (!options?.keepPage && this.query().page > 1) {
      this.ghiUrl({ page: null }, true);
      return;
    }
    this.reloadTick.update((n) => n + 1);
  }

  /**
   * `null` gỡ tham số — giá trị mặc định không nằm trên URL. Tham số không có trong `patch` giữ như URL đang có.
   * Các lần ghi trong CÙNG một lượt đồng bộ (DataGrid phát `sortBy` rồi `sortDescending` liền nhau) gộp thành
   * MỘT lần `router.navigate` — lần sau đè khoá của lần trước; `replaceUrl` chỉ khi mọi lần gộp đều đòi nó. Không
   * gộp thì lần `navigate` thứ hai tính `merge` trên URL CŨ (lần đầu chưa xong) và làm mất phần của lần đầu.
   */
  private ghiUrl(patch: Params, replaceUrl: boolean): void {
    if (this.hangDoi === null) {
      this.hangDoi = {};
      this.hangDoiThayTai = true;
      this.lanGhiCuoi = new Promise<unknown>((xong) => {
        queueMicrotask(() => {
          const gop = this.hangDoi ?? {};
          const thayTai = this.hangDoiThayTai;
          this.hangDoi = null;
          void this.router
            .navigate([], {
              relativeTo: this.route,
              queryParams: gop,
              queryParamsHandling: 'merge',
              replaceUrl: thayTai,
            })
            .catch(() => false)
            .then(xong);
        });
      });
    }
    Object.assign(this.hangDoi, patch);
    this.hangDoiThayTai &&= replaceUrl;
  }

  /** Cổng của lần tải đầu: `waitFor` xong (resolve hay reject) và mọi lần ghi URL của store đã xong. */
  private doiXong(waitFor: PromiseLike<unknown>): Observable<true> {
    return from(
      (async () => {
        try {
          await waitFor;
        } catch {
          // Reject cũng tính là xong (luật 11): danh sách vẫn phải tải được khi chế độ xem hỏng.
        }
        let truoc: Promise<unknown>;
        do {
          truoc = this.lanGhiCuoi;
          await truoc;
        } while (truoc !== this.lanGhiCuoi);
        return true as const;
      })(),
    );
  }
}

/**
 * Đọc URL thành truy vấn (luật 2): `page` sai dạng (không phải số nguyên ≥ 1) thì bỏ — về trang 1; `pageSize`
 * ngoài {20, 50, 100} thì kẹp về 20. Giá trị đúng dạng nhưng vượt khoảng hợp đồng chỉ có thể là `page` quá lớn:
 * store xử lý ở lần tải (trang vượt trang cuối).
 */
function docQuery(p: ParamMap): GridQuery {
  const filters: Record<string, string> = {};
  for (const k of p.keys) {
    const v = p.get(k);
    if (v !== null && !TEN_DUNG_CHUNG.includes(k)) {
      filters[k] = v;
    }
  }
  return {
    page: docTrang(p.get('page')),
    pageSize: kepCoTrang(p.get('pageSize')),
    sortBy: p.get('sortBy') ?? undefined,
    sortDescending: p.get('sortDescending') === 'true' ? true : undefined,
    searchText: p.get('searchText') ?? undefined,
    filters,
  };
}

/** Số nguyên dương viết bằng chữ số thập phân; mọi thứ khác về trang 1. */
function docTrang(giaTri: string | null): number {
  if (giaTri === null || !/^\d+$/.test(giaTri)) return 1;
  const so = Number(giaTri);
  return Number.isSafeInteger(so) && so >= 1 ? so : 1;
}

/** Trang do màn truyền vào: số nguyên ≥ 1; giá trị lạ về trang 1. */
function chuanHoaTrang(trang: number): number {
  return Number.isFinite(trang) ? Math.max(1, Math.floor(trang)) : 1;
}

/** Phần URL của trang và cỡ trang — giá trị mặc định thành `null` (gỡ khỏi URL). Tham số vắng thì không đụng khoá tương ứng. */
function trangPatch(trang?: number, coTrang?: CoTrang): Params {
  return {
    ...(trang === undefined ? {} : { page: trang <= 1 ? null : trang }),
    ...(coTrang === undefined ? {} : { pageSize: coTrang === CO_TRANG_MAC_DINH ? null : coTrang }),
  };
}

function maLoi(err: unknown): BusinessCode | null {
  return err instanceof ApiFailureError ? (err.body?.error.code ?? null) : null;
}

function laMacDinh(q: GridQuery): boolean {
  return (
    q.sortBy === undefined &&
    q.sortDescending === undefined &&
    q.searchText === undefined &&
    Object.keys(q.filters).length === 0
  );
}

function cungTruyVan(a: GridQuery, b: GridQuery): boolean {
  return JSON.stringify(a) === JSON.stringify(b);
}

function coDieuKien(q: GridQuery): boolean {
  return q.searchText !== undefined || Object.keys(q.filters).length > 0;
}
