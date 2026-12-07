import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';

import { CoreInline } from '../../../../../shared/components/layout/public-api';
import { CoreTag } from '../../../../../shared/components/tag/public-api';
import {
  ATTENDANCE_STATUSES,
  ATTENDANCE_STATUS_TONE,
  ATTENDANCE_SUMMARY_LABEL_KEY,
  type AttendanceStatus,
} from '../../models/attendance.model';

/**
 * Dải tóm tắt buổi cạnh hai ô chọn (spec màn *Điểm danh*, hàng chọn buổi): nhãn buổi — "Buổi mới" (không tông) hay "Đã điểm
 * danh" (`success`) — và ba số đếm cùng tông với ô chỉ đọc. Số đếm do màn truyền: cả danh sách, tính cả thay đổi chưa lưu.
 * Không có điểm dừng Tab.
 */
@Component({
  selector: 'app-attendance-summary',
  imports: [TranslatePipe, CoreInline, CoreTag],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './attendance-summary.component.html',
})
export class AttendanceSummaryComponent {
  /** Buổi đã lưu hay còn là buổi mới. */
  readonly saved = input.required<boolean>();
  readonly counts = input.required<Readonly<Record<AttendanceStatus, number>>>();

  protected readonly statuses = ATTENDANCE_STATUSES;
  protected readonly tone = ATTENDANCE_STATUS_TONE;
  protected readonly labelKey = ATTENDANCE_SUMMARY_LABEL_KEY;
}
