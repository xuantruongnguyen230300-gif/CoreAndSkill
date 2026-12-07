import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';

import { CoreTag } from '../../../../../shared/components/tag/public-api';
import {
  ATTENDANCE_STATUS_LABEL_KEY,
  ATTENDANCE_STATUS_TONE,
  type AttendanceStatus,
} from '../../models/attendance.model';

/**
 * Nhãn trạng thái điểm danh chỉ đọc — `core-tag` cùng tông với dải tóm tắt (Có mặt `success`, Vắng có phép `warning`, Vắng
 * không phép `danger`); chữ luôn đi cùng tông, không chỉ bằng màu. Ô Điểm danh của người chỉ xem.
 */
@Component({
  selector: 'app-attendance-status-tag',
  imports: [TranslatePipe, CoreTag],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<core-tag [tone]="tone()">{{ labelKey() | translate }}</core-tag>`,
})
export class AttendanceStatusTagComponent {
  readonly status = input.required<AttendanceStatus>();

  protected readonly tone = computed(() => ATTENDANCE_STATUS_TONE[this.status()]);
  protected readonly labelKey = computed(() => ATTENDANCE_STATUS_LABEL_KEY[this.status()]);
}
