import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';

import { CoreTag } from '../../../../../shared/components/tag/public-api';
import { STATUS_LABEL_KEY, STATUS_TONE, type StudentStatus } from '../../models/student.model';

/**
 * Nhãn trạng thái học sinh — `core-tag` với tông theo bảng của spec màn (Đang học `success`, Bảo lưu `warning`, Nghỉ
 * `none`); chữ luôn đi cùng tông, không chỉ bằng màu.
 */
@Component({
  selector: 'app-student-status-tag',
  imports: [TranslatePipe, CoreTag],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './student-status-tag.component.html',
})
export class StudentStatusTagComponent {
  readonly status = input.required<StudentStatus>();

  protected readonly tone = computed(() => STATUS_TONE[this.status()]);
  protected readonly labelKey = computed(() => STATUS_LABEL_KEY[this.status()]);
}
