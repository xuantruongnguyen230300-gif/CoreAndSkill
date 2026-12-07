import { ChangeDetectionStrategy, Component, computed, inject, input, output } from '@angular/core';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';

import { CoreAlert } from '../../../../../shared/components/alert/public-api';
import { CoreButton } from '../../../../../shared/components/button/public-api';
import {
  CoreDescription,
  CoreDescriptions,
} from '../../../../../shared/components/descriptions/public-api';
import { CoreDialogHost } from '../../../../../shared/components/dialog-host/dialog.component';
import { CoreTable } from '../../../../../shared/components/table/public-api';
import { CoreTag } from '../../../../../shared/components/tag/public-api';
import {
  DisplayDatePipe,
  DisplayNumberPipe,
  DisplayTextPipe,
} from '../../../../../shared/pipes/format/format-pipes';
import { dateText } from '../../../shared/models/date-text';
import { TASK_STATUS_TAGS } from '../../../shared/models/status-tags';
import { unitLabel } from '../../../shared/state/summary-text';
import type { Task } from '../../models/task.model';

/** Nút chân hộp xem mà người dùng được vẽ: nơi dùng tính theo quyền, trạng thái, mùa vụ và phạm vi (spec màn 57, *Hành động theo trạng thái*). */
export interface TaskDetailActions {
  readonly report: boolean;
  readonly approve: boolean;
  readonly rework: boolean;
  readonly edit: boolean;
}

/**
 * Hộp xem công việc (spec màn 57, mục *Hộp xem công việc*): `Dialog` `lg`, thân `Descriptions` hai cột, cảnh báo làm lại ở trên
 * và bảng *Nguyên vật liệu* (nhu cầu do máy chủ tính). Chân [Đóng] rồi tối đa hai nút theo trạng thái. Mục chỉ có khi có giá trị
 * mới hiện (người báo, người duyệt, lúc duyệt, ghi chú, lý do phát sinh); giá trị trống còn lại là "—". Dumb: nhận việc đã đọc
 * chi tiết và các cờ nút, phát sự kiện.
 */
@Component({
  selector: 'app-task-detail-dialog',
  imports: [
    TranslatePipe,
    CoreAlert,
    CoreButton,
    CoreDescription,
    CoreDescriptions,
    CoreDialogHost,
    CoreTable,
    CoreTag,
    DisplayDatePipe,
    DisplayNumberPipe,
    DisplayTextPipe,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './task-detail-dialog.component.html',
  styleUrl: './task-detail-dialog.component.scss',
})
export class TaskDetailDialogComponent {
  private readonly translate = inject(TranslateService);

  /** Việc đang xem; `null` thì hộp đóng. */
  readonly task = input<Task | null>(null);
  readonly actions = input<TaskDetailActions>({
    report: false,
    approve: false,
    rework: false,
    edit: false,
  });
  /** Tài khoản liên kết nông hộ: việc *Chờ duyệt phát sinh* hiện dải "đang chờ người có quyền duyệt" (spec màn 60). */
  readonly scoped = input(false);

  readonly closed = output<void>();
  readonly reportRequested = output<void>();
  readonly approveRequested = output<void>();
  readonly reworkRequested = output<void>();
  readonly editRequested = output<void>();

  protected readonly statusTags = TASK_STATUS_TAGS;

  protected readonly unit = computed(() => {
    const code = this.task()?.baseUnit ?? '';
    return code === '' ? '' : unitLabel(this.translate, code);
  });

  /** "dd/MM/yyyy – dd/MM/yyyy". */
  protected readonly planned = computed(() => {
    const t = this.task();
    return t ? `${dateText(t.plannedStartDate)} – ${dateText(t.plannedEndDate)}` : '';
  });

  protected unitOf(code: string): string {
    return code === '' ? '—' : unitLabel(this.translate, code);
  }

  /** Lý do phát sinh đã dịch. */
  protected readonly reasonText = computed(() => {
    const reason = this.task()?.reason ?? null;
    return reason === null
      ? ''
      : (this.translate.instant(`nongNghiep.tasks.reason.${reason}`) as string);
  });

  /** [Sửa…] nhường chỗ khi người duyệt đã có hai nút [Yêu cầu làm lại…] và [Duyệt] (tối đa hai nút theo trạng thái; Sửa còn ở menu hàng). */
  protected readonly showEdit = computed(() => {
    const a = this.actions();
    return a.edit && !(a.approve && a.rework);
  });
}
