import { NgTemplateOutlet } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  TemplateRef,
  ViewEncapsulation,
  computed,
  contentChildren,
  inject,
  input,
  model,
  output,
} from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';

import { CoreButton } from '../button/public-api';
import { displayNumber } from '../../pipes/format/format-number';
import { FORMAT_DEFAULTS } from '../../pipes/format/format-pipes';
import { CoreIcon } from '../icon/public-api';
import {
  CORE_DEFAULT_PAGE_SIZE,
  CorePagination,
  type CorePageSize,
  type CorePageState,
} from '../pagination/public-api';
import { CoreSkeleton, coreDeferredLoading, coreSkeletonRa } from '../skeleton/public-api';
import {
  CoreToolbar,
  TOOLBAR_NO_SELECTION,
  type ToolbarActionEvent,
  type ToolbarColumnState,
  type ToolbarConfig,
} from '../toolbar/public-api';
import { CoreTooltip } from '../tooltip/public-api';
import { CoreDataGridCell } from './data-grid-cell.directive';
import { CoreDataGridColResize } from './data-grid-resize.directive';
import { lanDauVe } from './data-grid-vao-dau';
import {
  type DataGridColumnWidths,
  ariaSort,
  beRongCot,
  chiaOThan,
  cotChoToolbar,
  coCotChon,
  cotHien,
  giaTriO,
  kiemCot,
  sapXepKe,
  tongBeRong,
} from './data-grid-columns';
import {
  boChonKhiDoiPhamVi,
  chonDong,
  dayGiuCho,
  chonTrang,
  khoaKetQuaLuoi,
  khoangDangHien,
  luaChonChoToolbar,
  nhanCacDong,
  trangThaiTrang,
} from './data-grid-selection';
import type {
  DataGridCellContext,
  DataGridColumn,
  DataGridRowContext,
  DataGridSort,
  DataGridState,
  DataGridStateContext,
} from './data-grid.types';

/**
 * Design/Components/DataGrid.md — lưới dữ liệu phía máy chủ duy nhất (ADR-0145): khung gồm `Toolbar`, vùng bảng
 * `<table>` gốc, `Pagination`. Chọn theo khoá giữ qua trang; cột chọn, định danh ghim trái, hành động ghim phải;
 * tiêu đề dính; một vùng `role="status"`; đổi cỡ cột bằng tay cầm ở ô tiêu đề (ADR-0150). Không cuộn ảo, không
 * điều hướng ô bằng mũi tên (ADR-0145 quyết định 18). Component **dumb**: không gọi API, không đọc hay ghi URL,
 * không lưu bề rộng cột đi đâu.
 *
 * `ViewEncapsulation.None` (luật F55): liên kết trong ô nằm trong mẫu ô do nơi dùng khai (`coreDataGridCell`) —
 * phần tử đó mang thuộc tính đóng gói của trang chiếu, style đóng gói của lưới không chạm tới, `::ng-deep` bị cấm.
 * Style chạm phần tử chiếu: `<a>` trong `tbody` (không phải `.core-button`). Toàn bộ SCSS mở đầu bằng `core-data-grid`.
 */
@Component({
  selector: 'core-data-grid',
  imports: [
    NgTemplateOutlet,
    TranslatePipe,
    CoreButton,
    CoreDataGridColResize,
    CoreIcon,
    CorePagination,
    CoreSkeleton,
    CoreToolbar,
    CoreTooltip,
  ],
  templateUrl: './data-grid.component.html',
  styleUrls: [
    './data-grid.component.scss',
    './data-grid.o-chon.scss',
    './data-grid.tieu-de.scss',
    './data-grid.vao-dau.scss',
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: {
    '[attr.data-state]': 'state()',
    '[attr.data-actions]': 'rowActionsTemplate() ? "" : null',
    '[attr.data-chon]': 'coCotChon() ? "" : null',
    '[style.--tong-cot]': 'tongCot()',
  },
})
export class CoreDataGrid<T, K extends string | number = string | number> {
  private readonly dinhDang = inject(FORMAT_DEFAULTS);
  private readonly i18n = inject(TranslateService);

  readonly rowKey = input.required<(row: T) => K>();
  readonly columns = input.required<readonly DataGridColumn[]>();
  readonly rows = input.required<readonly T[]>();
  readonly label = input.required<string>();
  readonly totalCount = input(0);
  readonly state = input<DataGridState>('loading-first');
  readonly page = model(1);
  readonly pageSize = model<CorePageSize>(CORE_DEFAULT_PAGE_SIZE);
  readonly sortBy = model<string | null>(null);
  readonly sortDescending = model(false);
  readonly selection = model<ReadonlyMap<K, unknown>>(new Map());
  readonly selectionSnapshot = input<(row: T) => unknown>(() => null);
  readonly selectionScope = input('');
  readonly allResults = model(false);
  readonly bulkLimit = input<number | null>(null);
  readonly searchText = model('');
  readonly columnLayout = model<readonly ToolbarColumnState[]>([]);
  /** Bề rộng đã kéo theo khoá cột (px). Không lưu ngoài phiên — người dùng chốt 2026-11-16 (ADR-0150 qđ 4). */
  readonly columnWidths = model<DataGridColumnWidths>({});
  readonly toolbarConfig = input<ToolbarConfig | null>(null);
  /** Hành động đang chạy theo `id` — chuyển xuống `Toolbar.busy`. */
  readonly toolbarBusy = input<Readonly<Record<string, boolean>>>({});
  readonly filterTemplate = input<TemplateRef<void> | null>(null);
  readonly chipsTemplate = input<TemplateRef<void> | null>(null);
  readonly viewsTemplate = input<TemplateRef<void> | null>(null);
  readonly emptyTemplate = input<TemplateRef<DataGridStateContext> | null>(null);
  readonly errorTemplate = input<TemplateRef<DataGridStateContext> | null>(null);
  readonly rowActionsTemplate = input<TemplateRef<DataGridRowContext<T>> | null>(null);

  readonly retry = output<void>();
  /**
   * MỘT sự kiện mỗi lần bấm sắp xếp, mang cả `sortBy` lẫn `sortDescending` — chủ danh sách nghe sự kiện này để gọi
   * tầng trạng thái danh sách đúng một lần (nghe `sortByChange` lẫn `sortDescendingChange` là hai lần điều hướng).
   */
  readonly sortChange = output<DataGridSort>();
  /** Chuyển tiếp `pageStateChange` của `Pagination`: một sự kiện mỗi thao tác, đổi cỡ trang kèm `page = 1`. */
  readonly pageStateChange = output<CorePageState>();
  readonly toolbarAction = output<ToolbarActionEvent>();
  /** Số dòng bị bỏ chọn vì `selectionScope` đổi — màn hiện toast `chung.luoi.daBoChon`. */
  readonly selectionReset = output<number>();

  private readonly oKhai = contentChildren(CoreDataGridCell);
  private readonly oMau = contentChildren(CoreDataGridCell, { read: TemplateRef });
  protected readonly mauO = computed(() => {
    const khoa = this.oKhai().map((d) => d.key());
    return new Map(this.oMau().map((t, i) => [khoa[i], t as TemplateRef<DataGridCellContext<T>>]));
  });

  protected readonly cot = computed(() => cotHien(kiemCot(this.columns()), this.columnLayout()));
  protected readonly oThan = computed(() => chiaOThan(this.cot(), this.mauO()));
  protected readonly cotToolbar = computed(() => cotChoToolbar(this.columns()));
  protected readonly tongCot = computed(() => tongBeRong(this.cot(), this.columnWidths()));
  /** Cột chọn chỉ có khi màn khai hành động hàng loạt — vắng thì không chế độ chọn (ADR-0152 quyết định 7). */
  protected readonly coCotChon = computed(() => coCotChon(this.toolbarConfig()));
  protected readonly soCot = computed(
    () => this.cot().length + (this.coCotChon() ? 1 : 0) + (this.rowActionsTemplate() ? 1 : 0),
  );
  protected readonly coDong = computed(
    () => this.state() === 'ready' || this.state() === 'loading',
  );
  protected readonly dongHien = computed(() => (this.coDong() ? this.rows() : []));
  protected readonly khoaTrang = computed(() => this.dongHien().map((r) => this.rowKey()(r)));
  protected readonly trangChon = computed(() => trangThaiTrang(this.selection(), this.khoaTrang()));
  protected readonly luaChon = computed(() =>
    this.coCotChon()
      ? luaChonChoToolbar(this.selection(), this.khoaTrang(), this.totalCount(), this.allResults())
      : TOOLBAR_NO_SELECTION,
  );
  protected readonly ban = computed(
    () => this.state() === 'loading' || this.state() === 'loading-first',
  );
  protected readonly hangGiuCho = computed(() => dayGiuCho(this.pageSize()));
  /**
   * Hàng giữ chỗ của lần tải đầu chỉ hiện khi việc tải kéo dài quá trễ của `deferredLoading()` (LW14, DataGrid.md dòng
   * `loading`; Skeleton.md *Thời gian*: 1000ms, đã hiện thì giữ tối thiểu 500ms). Tải nhanh hơn thì dòng thật hiện thẳng,
   * không nháy hàng giữ chỗ; trước trễ thân lưới trống, khung và tiêu đề cột không đổi.
   */
  protected readonly hienGiuCho = coreDeferredLoading(
    computed(() => this.state() === 'loading-first'),
  );
  /** Tham số của câu *Đang hiện a đến b trên tổng N*. */
  protected readonly khoang = computed(() =>
    khoangDangHien(
      this.page(),
      this.pageSize(),
      this.dongHien().length,
      this.totalCount(),
      this.so,
    ),
  );

  /** Đổi khi bản dịch về hay đổi ngôn ngữ — mốc để nhãn ô chọn tính lại. */
  private readonly banDichNhan = toSignal(this.i18n.stream('chung.luoi.chonDong'));
  /** Nhãn ô chọn từng dòng — dịch MỘT lần mỗi trang, không pipe dịch trong từng hàng (đo F82, ADR-0146). */
  protected readonly nhanChon = computed(() => {
    this.banDichNhan();
    const dau = this.oThan().dinhDanh?.c ?? this.cot()[0];
    const ten = (r: T): string => String(dau ? (giaTriO(r, dau.key) ?? '') : this.khoa(r));
    const dich = (t: string): string => this.i18n.instant('chung.luoi.chonDong', { ten: t });
    return nhanCacDong(this.dongHien(), (r) => this.khoa(r), ten, dich);
  });

  protected readonly so = (n: number): string => displayNumber(n, this.dinhDang);
  protected readonly giaTriO = giaTriO;
  protected readonly beRongCot = (c: DataGridColumn): string | null =>
    beRongCot(c, this.columnWidths());
  protected readonly ariaSort = (c: DataGridColumn): string | null =>
    ariaSort(c, this.sortBy(), this.sortDescending());

  /** Dữ liệu về lần đầu — hàng hiện lần lượt, hàng giữ chỗ mờ ra (ADR-0173); đổi trang, lọc, tải lại không đặt nó. */
  protected readonly vaoDau = lanDauVe(
    this.state,
    computed(() => this.coDong() && !this.hienGiuCho()),
  );
  protected readonly chieuRaGiuCho = coreSkeletonRa;
  protected readonly khoaKetQua = khoaKetQuaLuoi;

  constructor() {
    // Phạm vi chọn đổi (lọc, từ khoá): bỏ chọn và báo số dòng bị bỏ. Không chạy ở giá trị đầu.
    boChonKhiDoiPhamVi(this.selectionScope, () => {
      if (!this.coCotChon()) return;
      const n = this.selection().size;
      if (n === 0 && !this.allResults()) return;
      this.boChon();
      this.selectionReset.emit(n);
    });
  }

  protected khoa(row: T): K {
    return this.rowKey()(row);
  }

  protected dangChon(row: T): boolean {
    return this.selection().has(this.khoa(row));
  }

  /** Ô chọn gốc: đặt lựa chọn rồi đưa ô về đúng `selection` (nơi dùng có thể giữ nguyên giá trị cũ). */
  protected chonMotDong(row: T, e: Event): void {
    const o = e.target as HTMLInputElement;
    this.allResults.set(false);
    this.selection.set(
      chonDong(this.selection(), this.khoa(row), this.selectionSnapshot()(row), o.checked),
    );
    o.checked = this.dangChon(row);
  }

  protected chonCaTrang(e: Event): void {
    const checked = (e.target as HTMLInputElement).checked;
    const snap = this.selectionSnapshot();
    this.allResults.set(false);
    this.selection.set(
      chonTrang(
        this.selection(),
        this.dongHien().map((r) => [this.khoa(r), snap(r)] as const),
        checked,
      ),
    );
  }

  protected boChon(): void {
    this.selection.set(new Map());
    this.allResults.set(false);
  }

  /** Bề rộng đã kéo của cột (px); `null` khi cột đang theo bề rộng khai. */
  protected daKeo(c: DataGridColumn): number | null {
    return Object.hasOwn(this.columnWidths(), c.key) ? this.columnWidths()[c.key] : null;
  }

  /** Tay cầm phát bề rộng mới đã kẹp; nơi dùng đọc qua `columnWidths`, lưới không lưu đi đâu. */
  protected doiCo(c: DataGridColumn, px: number): void {
    if (this.columnWidths()[c.key] === px) return;
    this.columnWidths.set({ ...this.columnWidths(), [c.key]: px });
  }

  protected sapXep(c: DataGridColumn): void {
    if (!c.sortable) return;
    const ke = sapXepKe(c.key, this.sortBy(), this.sortDescending());
    this.sortBy.set(ke.sortBy);
    this.sortDescending.set(ke.sortDescending);
    this.sortChange.emit(ke);
  }
}
