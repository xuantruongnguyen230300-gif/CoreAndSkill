import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';

import { CoreTag } from '../../../../../shared/components/tag/public-api';
import { STATUS_LABEL_KEY, STATUS_TONE, type TeacherStatus } from '../../models/teacher.model';

/**
 * Nhãn trạng thái giáo viên — `core-tag` với tông theo bảng của spec màn (Đang dạy `success`, Đã nghỉ `none`); chữ luôn
 * đi cùng tông, không chỉ bằng màu.
 */
@Component({
  selector: 'app-teacher-status-tag',
  imports: [TranslatePipe, CoreTag],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './teacher-status-tag.component.html',
})
export class TeacherStatusTagComponent {
  readonly status = input.required<TeacherStatus>();

  protected readonly tone = computed(() => STATUS_TONE[this.status()]);
  protected readonly labelKey = computed(() => STATUS_LABEL_KEY[this.status()]);
}
