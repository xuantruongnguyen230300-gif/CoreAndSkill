import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';

import { CoreButton } from '../../../../../shared/components/button/public-api';
import {
  CoreDataGrid,
  CoreDataGridCell,
  type DataGridColumn,
  type DataGridState,
} from '../../../../../shared/components/data-grid/public-api';
import { CoreEmptyState } from '../../../../../shared/components/empty-state/public-api';
import { CoreIcon } from '../../../../../shared/components/icon/public-api';
import { CoreInline } from '../../../../../shared/components/layout/public-api';
import { DisplayMoneyPipe } from '../../../../../shared/pipes/format/format-label-pipes';
import { DisplayNumberPipe } from '../../../../../shared/pipes/format/format-pipes';
import { monthLabel } from '../../../classes/state/class-fee-lookup';
import { RECEIVABLE_ROUTE } from '../../../receivables/models/receivable-routes';
import type { HomeBlockView, HomeDebtor } from '../../models/home.model';

/** Năm cột theo thứ tự của Screens/43 (TC-AC-06.7): không cột "Quá hạn", không sắp xếp, không đổi cột. */
const COLUMNS: readonly DataGridColumn[] = [
  {
    key: 'studentName',
    labelKey: 'trungTam.trangChu.debt.col.student',
    identifier: true,
    grow: true,
    width: '16rem',
  },
  { key: 'className', labelKey: 'trungTam.trangChu.debt.col.class', width: '12rem' },
  { key: 'oldestMonth', labelKey: 'trungTam.trangChu.debt.col.since', width: '10rem' },
  {
    key: 'monthCount',
    labelKey: 'trungTam.trangChu.debt.col.months',
    align: 'end',
    width: '9rem',
  },
  {
    key: 'remaining',
    labelKey: 'trungTam.trangChu.debt.col.amount',
    align: 'end',
    width: '11rem',
  },
];

/** Lọc của liên kết "Xem tất cả": mọi khoản còn nợ, không giới hạn tháng — khớp việc bảng cộng dồn mọi tháng (TC-AC-06.12). */
const DEBT_LINK_PARAMS = { status: 'unpaid,partial' } as const;

/**
 * Khối *Học sinh còn nợ nhiều nhất* của trang chủ doanh thu (Screens/43): hàng đầu khối (tiêu đề, phụ đề, liên kết "Xem
 * tất cả" sang danh sách nợ của Học phí) rồi một `core-data-grid` — KHÔNG bọc trong `core-card` (lưới tự có khung), không
 * Toolbar (`toolbarConfig` null), không cột chọn, hành động, sắp xếp. Tối đa 10 dòng: `totalCount` là số dòng đang hiện,
 * cỡ trang 20, nên đó là MỘT trang và thanh phân trang vẫn vẽ đủ — màn không nghe `pageStateChange`, vì đổi trang hay cỡ
 * trang không đổi dữ liệu. Liên kết ẩn khi bảng rỗng. Dumb: nhận dòng và trạng thái, phát `retry`.
 */
@Component({
  selector: 'app-home-debt-block',
  imports: [
    RouterLink,
    TranslatePipe,
    DisplayMoneyPipe,
    DisplayNumberPipe,
    CoreButton,
    CoreDataGrid,
    CoreDataGridCell,
    CoreEmptyState,
    CoreIcon,
    CoreInline,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './home-debt-block.component.html',
  styleUrl: './home-debt-block.component.scss',
})
export class HomeDebtBlockComponent {
  readonly debtors = input.required<readonly HomeDebtor[]>();
  readonly view = input.required<HomeBlockView>();
  /** Tên của lưới cho công nghệ trợ giúp — chính tiêu đề khối. */
  readonly label = input.required<string>();

  readonly retry = output<void>();

  protected readonly columns = COLUMNS;
  protected readonly listRoute = RECEIVABLE_ROUTE;
  protected readonly linkParams = DEBT_LINK_PARAMS;
  protected readonly rowKey = (row: HomeDebtor): string => row.studentId;
  protected readonly monthLabel = monthLabel;

  protected readonly state = computed<DataGridState>(() => {
    if (this.view() === 'loading') return 'loading-first';
    if (this.view() === 'error') return 'error';
    return this.debtors().length === 0 ? 'empty' : 'ready';
  });
  protected readonly hasRows = computed(() => this.view() === 'ready' && this.debtors().length > 0);
}
