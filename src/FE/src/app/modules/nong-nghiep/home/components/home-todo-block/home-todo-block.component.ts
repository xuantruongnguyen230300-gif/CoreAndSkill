import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';

import {
  CoreDataGrid,
  CoreDataGridCell,
  type DataGridColumn,
  type DataGridState,
} from '../../../../../shared/components/data-grid/public-api';
import { CoreEmptyState } from '../../../../../shared/components/empty-state/public-api';
import { CoreTag } from '../../../../../shared/components/tag/public-api';
import { DisplayDatePipe } from '../../../../../shared/pipes/format/format-pipes';
import { nongNghiepRoute } from '../../../shared/models/nong-nghiep-resources';
import { TASK_STATUS_TAGS } from '../../../shared/models/status-tags';
import type { TodoTask } from '../../models/home.model';
import { HomeBlockComponent } from '../home-block/home-block.component';

const k = (path: string): string => `nongNghiep.trangChu.farmer.todo.${path}`;

/** Bốn cột theo Screens/79 (trang Nông hộ): sắp theo ngày dự kiến tăng dần, quá hạn lên đầu — do máy chủ sắp, FE không sắp lại. */
const COLUMNS: readonly DataGridColumn[] = [
  { key: 'name', labelKey: k('col.task'), identifier: true, grow: true, width: '16rem' },
  { key: 'plotName', labelKey: k('col.plot'), width: '14rem' },
  { key: 'plannedEndDate', labelKey: k('col.dueDate'), width: '10rem' },
  { key: 'status', labelKey: k('col.status'), width: '12rem' },
];

/**
 * Khối *Việc cần làm của tôi* của trang Nông hộ (Screens/79): hàng đầu khối ("Xem tất cả" sang danh sách công việc) rồi một
 * `core-data-grid` không bọc thẻ, không Toolbar, tối đa 10 dòng (một trang). Trạng thái hiện bằng `core-tag` theo bảng C3 dùng
 * chung của công việc (`TASK_STATUS_TAGS`) — luôn kèm chữ. Dumb.
 */
@Component({
  selector: 'app-home-todo-block',
  imports: [
    TranslatePipe,
    DisplayDatePipe,
    CoreDataGrid,
    CoreDataGridCell,
    CoreEmptyState,
    CoreTag,
    HomeBlockComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './home-todo-block.component.html',
})
export class HomeTodoBlockComponent {
  readonly tasks = input.required<readonly TodoTask[]>();

  protected readonly columns = COLUMNS;
  protected readonly listRoute = nongNghiepRoute('tasks');
  protected readonly statusTag = TASK_STATUS_TAGS;
  protected readonly rowKey = (row: TodoTask): string => row.id;
  protected readonly state = computed<DataGridState>(() =>
    this.tasks().length === 0 ? 'empty' : 'ready',
  );
}
