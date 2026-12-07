import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';

import {
  CoreDataGrid,
  CoreDataGridCell,
  type DataGridColumn,
  type DataGridState,
} from '../../../../../shared/components/data-grid/public-api';
import { CoreEmptyState } from '../../../../../shared/components/empty-state/public-api';
import {
  DisplayDatePipe,
  DisplayNumberPipe,
} from '../../../../../shared/pipes/format/format-pipes';
import { nongNghiepRoute } from '../../../shared/models/nong-nghiep-resources';
import type { OverdueTask } from '../../models/home.model';
import { HomeBlockComponent } from '../home-block/home-block.component';

const k = (path: string): string => `nongNghiep.trangChu.overdue.${path}`;

/** Năm cột theo thứ tự của Screens/79 (chỉ số 11): không sắp xếp, không đổi cột, không cột chọn hay hành động. */
const COLUMNS: readonly DataGridColumn[] = [
  { key: 'name', labelKey: k('col.task'), identifier: true, grow: true, width: '16rem' },
  { key: 'seasonName', labelKey: k('col.season'), width: '14rem' },
  { key: 'plotName', labelKey: k('col.plot'), width: '14rem' },
  { key: 'plannedEndDate', labelKey: k('col.dueDate'), width: '10rem' },
  { key: 'daysOverdue', labelKey: k('col.daysOver'), align: 'end', width: '9rem' },
];

const OVERDUE_PARAMS = { status: 'overdue' } as const;

/**
 * Khối *Công việc quá hạn nhiều nhất* của dashboard (Screens/79, chỉ số 11): hàng đầu khối (tiêu đề, phụ đề, "Xem tất cả" sang
 * danh sách công việc lọc *Quá hạn*) rồi một `core-data-grid` — KHÔNG bọc `core-card`, không Toolbar. Tối đa 10 dòng:
 * `totalCount` là số dòng đang hiện, cỡ trang 20, nên đó là MỘT trang. Tên nông hộ đứng làm chữ phụ dưới tên vườn. Dumb.
 */
@Component({
  selector: 'app-home-overdue-block',
  imports: [
    TranslatePipe,
    DisplayDatePipe,
    DisplayNumberPipe,
    CoreDataGrid,
    CoreDataGridCell,
    CoreEmptyState,
    HomeBlockComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './home-overdue-block.component.html',
  styleUrl: './home-overdue-block.component.scss',
})
export class HomeOverdueBlockComponent {
  readonly tasks = input.required<readonly OverdueTask[]>();

  protected readonly columns = COLUMNS;
  protected readonly listRoute = nongNghiepRoute('tasks');
  protected readonly linkParams = OVERDUE_PARAMS;
  protected readonly rowKey = (row: OverdueTask): string => row.id;
  protected readonly state = computed<DataGridState>(() =>
    this.tasks().length === 0 ? 'empty' : 'ready',
  );
}
