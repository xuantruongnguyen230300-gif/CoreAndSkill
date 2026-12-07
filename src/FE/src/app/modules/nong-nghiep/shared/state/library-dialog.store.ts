import { Injectable, computed, inject, signal } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import type { Subscription } from 'rxjs';

import { ApiFailureError } from '../../../../core/http/api-result.model';
import { cauLoiKhongPhaiApi, dichLoiChoMan } from '../../../../core/http/dich-loi';
import { LIBRARY_ERROR } from '../models/catalog.model';
import {
  LIBRARY_PAGE_SIZE,
  LIBRARY_SEARCH_MAX,
  type LibraryCopyResult,
  type LibraryItem,
  type LibraryQuery,
} from '../models/library.model';
import type { LibraryResource } from '../models/nong-nghiep-resources';
import { LibraryService } from '../services/library.service';

/** Hai mục của `Segmented`: *Dữ liệu chưa thêm* (mặc định, `CH-BR-03`) và *Dữ liệu đã thêm* (chỉ xem). */
export type LibraryMode = 'pending' | 'added';

/** Việc trang làm sau khi hộp thêm xong: thông báo thành công và tải lại danh sách về trang 1 (K10). */
export interface LibraryDialogHooks {
  readonly added: (result: LibraryCopyResult) => void;
}

/**
 * Hộp *Thêm từ hệ thống* (spec màn 44, K10) — VIẾT MỘT LẦN theo khoá tài nguyên: `open(resource, hooks)` nói hộp này đang
 * phục vụ danh mục nào; mọi màn có nút đó cấp store ở `providers` của trang (ADR-0049) và dùng `LibraryDialogComponent`.
 * Dữ liệu là một trang tối đa 200 bản mẫu của máy chủ (`searchMode` máy chủ: ô tìm gửi `search`, bộ lọc gửi tham số riêng
 * của tài nguyên); lựa chọn giữ theo `key` và sống qua các lần tìm, đổi bộ lọc. Chế độ *đã thêm* chỉ để xem — không chọn
 * được, [Thêm] luôn vô hiệu.
 */
@Injectable()
export class LibraryDialogStore {
  private readonly service = inject(LibraryService);
  private readonly translate = inject(TranslateService);

  private resource: LibraryResource | null = null;
  private hooks: LibraryDialogHooks | null = null;
  private loadSub: Subscription | null = null;

  private readonly _open = signal(false);
  readonly open = this._open.asReadonly();
  private readonly _mode = signal<LibraryMode>('pending');
  readonly mode = this._mode.asReadonly();
  private readonly _search = signal('');
  readonly search = this._search.asReadonly();
  private readonly _filters = signal<Readonly<Record<string, string>>>({});
  readonly filters = this._filters.asReadonly();

  private readonly _items = signal<readonly LibraryItem[]>([]);
  readonly items = this._items.asReadonly();
  private readonly _total = signal(0);
  readonly total = this._total.asReadonly();
  private readonly _loading = signal(false);
  readonly loading = this._loading.asReadonly();
  private readonly _loadFailed = signal(false);
  /** Lần tải hỏng: hộp hiện khối lỗi kèm nút thử lại thay cho bảng. */
  readonly loadFailed = this._loadFailed.asReadonly();

  private readonly _selected = signal<readonly string[]>([]);
  /** Khoá bản mẫu đã chọn (chỉ ở chế độ chưa thêm). */
  readonly selected = this._selected.asReadonly();
  private readonly _copying = signal(false);
  readonly copying = this._copying.asReadonly();
  private readonly _copyError = signal<string | null>(null);
  /** Câu cho `Alert` `danger` đầu hộp: mã trùng, bản mẫu không còn, thêm trùng. */
  readonly copyError = this._copyError.asReadonly();

  /** [Thêm] chỉ dùng được khi có khoá đã chọn, ở chế độ chưa thêm và không đang gửi. */
  readonly canSubmit = computed(
    () => this._mode() === 'pending' && this._selected().length > 0 && !this._copying(),
  );
  /** Hết bản để thêm (`CH-TB-17`): chế độ chưa thêm, không tìm, không lọc mà trang rỗng. */
  readonly nothingToAdd = computed(
    () =>
      this._mode() === 'pending' &&
      !this._loading() &&
      !this._loadFailed() &&
      this._items().length === 0 &&
      this._search().trim() === '' &&
      Object.values(this._filters()).every((v) => v === ''),
  );

  /** Mở hộp cho một tài nguyên: về trạng thái đầu (chưa thêm, không tìm, không lọc, không chọn) rồi tải. */
  openFor(resource: LibraryResource, hooks: LibraryDialogHooks): void {
    this.resource = resource;
    this.hooks = hooks;
    this._mode.set('pending');
    this._search.set('');
    this._filters.set({});
    this._selected.set([]);
    this._copyError.set(null);
    this._items.set([]);
    this._total.set(0);
    this._open.set(true);
    this.load();
  }

  /** Đóng hộp; đang gửi thì bị chặn. */
  close(): void {
    if (this._copying()) return;
    this.loadSub?.unsubscribe();
    this._loading.set(false);
    this._open.set(false);
  }

  setMode(mode: LibraryMode): void {
    if (mode === this._mode()) return;
    this._mode.set(mode);
    this._selected.set([]);
    this._copyError.set(null);
    this.load();
  }

  /** Ô tìm — cắt ở trần của card (100 ký tự); `ValueHelp` đã chờ ngừng gõ trước khi gọi. */
  setSearch(text: string): void {
    const next = text.slice(0, LIBRARY_SEARCH_MAX);
    if (next === this._search()) return;
    this._search.set(next);
    this.load();
  }

  /** Bộ lọc riêng của tài nguyên (ví dụ nhóm cây): `null` hay rỗng là bỏ lọc. */
  setFilter(param: string, value: string | null): void {
    const next = { ...this._filters() };
    if (value === null || value === '') delete next[param];
    else next[param] = value;
    this._filters.set(next);
    this.load();
  }

  filterValue(param: string): string | null {
    return this._filters()[param] ?? null;
  }

  setSelected(keys: readonly string[]): void {
    if (this._mode() === 'pending') this._selected.set(keys);
  }

  /** Nút "Thử lại" của khối lỗi tải. */
  reload(): void {
    this.load();
  }

  /** [Thêm]: gửi các khoá đã chọn; xong thì đóng hộp và báo trang (K10). Lỗi giữ hộp ở lại, câu ở `copyError`. */
  submit(): void {
    if (!this.canSubmit() || !this.resource) return;
    this._copying.set(true);
    this._copyError.set(null);
    this.service.copy(this.resource, this._selected()).subscribe({
      next: (result) => {
        this._copying.set(false);
        this._open.set(false);
        this.hooks?.added(result);
      },
      error: (err: unknown) => {
        this._copying.set(false);
        this.failCopy(err);
      },
    });
  }

  private failCopy(err: unknown): void {
    if (!(err instanceof ApiFailureError)) {
      this._copyError.set(cauLoiKhongPhaiApi(this.translate));
      return;
    }
    this._copyError.set(dichLoiChoMan(this.translate, err));
    const code = err.body?.error.code;
    // Hai ca "danh sách đã cũ": có người vừa thêm cùng bản mẫu, hay bản mẫu đã rời thư viện — tải lại, chọn lại.
    if (code === LIBRARY_ERROR.alreadyAdded || code === LIBRARY_ERROR.itemNotFound) {
      this._selected.set([]);
      this.load();
    }
  }

  private load(): void {
    const resource = this.resource;
    if (!resource) return;
    this.loadSub?.unsubscribe();
    this._loading.set(true);
    this._loadFailed.set(false);
    const query: LibraryQuery = {
      search: this._search(),
      added: this._mode() === 'added',
      filters: this._filters(),
      page: 1,
      pageSize: LIBRARY_PAGE_SIZE,
    };
    this.loadSub = this.service.list(resource, query).subscribe({
      next: (trang) => {
        this._items.set(trang.items);
        this._total.set(trang.totalCount);
        this._loading.set(false);
      },
      error: () => {
        this._items.set([]);
        this._total.set(0);
        this._loading.set(false);
        this._loadFailed.set(true);
      },
    });
  }
}
