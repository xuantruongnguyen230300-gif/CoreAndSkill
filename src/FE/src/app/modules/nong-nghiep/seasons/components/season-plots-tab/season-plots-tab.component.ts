import {
  ChangeDetectionStrategy,
  Component,
  Injector,
  computed,
  effect,
  inject,
  input,
  output,
  untracked,
} from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import { type Observable, of } from 'rxjs';

import type { PagedList, PageQuery } from '../../../../../core/http/paged.model';
import { ListStateStore } from '../../../../../core/list/list-state.store';
import { CoreButton } from '../../../../../shared/components/button/public-api';
import {
  CoreDataGrid,
  CoreDataGridCell,
  type DataGridColumn,
} from '../../../../../shared/components/data-grid/public-api';
import { CoreEmptyState } from '../../../../../shared/components/empty-state/public-api';
import { CoreFill } from '../../../../../shared/components/layout/public-api';
import type {
  ToolbarActionEvent,
  ToolbarConfig,
} from '../../../../../shared/components/toolbar/public-api';
import {
  DisplayNumberPipe,
  DisplayTextPipe,
} from '../../../../../shared/pipes/format/format-pipes';
import { addressText } from '../../../shared/models/address.model';
import type { PlotChoice } from '../../../shared/models/plot-choice.model';

const ACTION_PICK = 'pick';
const k = (path: string): string => `nongNghiep.seasons.form.plots.${path}`;

const COLUMNS: readonly DataGridColumn[] = [
  { key: 'household', labelKey: k('column.household'), width: '14rem' },
  { key: 'plot', labelKey: k('column.plot'), identifier: true, grow: true, width: '16rem' },
  { key: 'address', labelKey: k('column.address'), width: '20rem' },
  { key: 'area', labelKey: k('column.area'), align: 'end', width: '10rem' },
];

/** Bỏ dấu và hạ chữ: ô tìm khớp không phân biệt hoa thường và dấu (spec màn 52, C1). */
const fold = (text: string): string =>
  text
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .replaceAll('đ', 'd')
    .replaceAll('Đ', 'D')
    .toLowerCase();

/**
 * Tab *Nông hộ và vườn* của chi tiết mùa vụ (spec màn 55): lưới các vườn thuộc mùa vụ — ô tìm, phân trang 20 · 50 · 100, không
 * cột hành động. Danh sách vườn đã đi cùng bản ghi mùa vụ (card `seasons.md` §1, `plots`), nên ô tìm và phân trang chạy TẠI MÁY
 * (khác lưới danh sách) mà vẫn qua `ListStateStore` để trạng thái nằm trên URL. Mùa vụ Khởi tạo, có quyền Gán vườn: nút
 * "Chọn vườn…" ở thanh công cụ; chưa có vườn thì `EmptyState` kèm nút cùng tên (spec màn 55 chọn đi `/edit#plots`; ở đây mở thẳng
 * hộp vì hộp gán đã có lệnh riêng `PUT …/plots`). Người liên kết nông hộ chỉ thấy vườn của hộ (máy chủ lọc).
 */
@Component({
  selector: 'app-season-plots-tab',
  imports: [
    TranslatePipe,
    CoreButton,
    CoreDataGrid,
    CoreDataGridCell,
    CoreEmptyState,
    DisplayNumberPipe,
    DisplayTextPipe,
  ],
  hostDirectives: [CoreFill],
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [ListStateStore],
  templateUrl: './season-plots-tab.component.html',
})
export class SeasonPlotsTabComponent {
  readonly plots = input.required<readonly PlotChoice[]>();
  /** Có quyền Gán vườn, mùa vụ Khởi tạo, không phải tài khoản liên kết nông hộ: vẽ nút "Chọn vườn…". */
  readonly canPick = input(false);
  readonly pick = output<void>();
  /** Chữ riêng của nơi dùng: tab của kế hoạch sản xuất (spec màn 56) dùng lại lưới này với câu của nó. */
  readonly emptyTitleKey = input('nongNghiep.seasons.detail.plots.emptyTitle');
  readonly searchKey = input('nongNghiep.seasons.detail.plots.search');

  private readonly store = inject<ListStateStore<PlotChoice>>(ListStateStore);
  private readonly injector = inject(Injector);

  protected readonly columns = COLUMNS;
  protected readonly list = this.store.connect((q) => this.page(q), { rowKey: 'plotId' });
  protected readonly rowKey = (p: PlotChoice): string => p.plotId;

  protected readonly toolbarConfig = computed<ToolbarConfig>(() => ({
    search: { placeholderKey: this.searchKey() },
    primary: this.canPick() ? { id: ACTION_PICK, labelKey: k('choose'), icon: 'add' } : undefined,
  }));

  constructor() {
    // Danh sách vườn đổi (sau khi gán vườn, mùa vụ tải lại): lưới tải lại tại trang đang xem.
    let first = true;
    effect(
      () => {
        this.plots();
        if (first) {
          first = false; // lượt tải đầu do `connect` lo.
          return;
        }
        untracked(() => this.list.reload({ keepPage: true }));
      },
      { injector: this.injector },
    );
  }

  protected address(p: PlotChoice): string {
    return addressText(p.address);
  }

  protected onToolbar(e: ToolbarActionEvent): void {
    if (e.id === ACTION_PICK) this.pick.emit();
  }

  /** Lọc theo ô tìm (tên vườn, tên nông hộ, địa chỉ) rồi cắt trang — cùng hình `PagedList` như máy chủ. */
  private page(q: PageQuery): Observable<PagedList<PlotChoice>> {
    const needle = fold(q.searchText?.trim() ?? '');
    const all = this.plots().filter(
      (p) =>
        needle === '' ||
        fold(`${p.plotName} ${p.plotCode} ${p.householdName} ${addressText(p.address)}`).includes(
          needle,
        ),
    );
    const start = (q.page - 1) * q.pageSize;
    return of({
      items: all.slice(start, start + q.pageSize),
      page: q.page,
      pageSize: q.pageSize,
      totalCount: all.length,
    });
  }
}
