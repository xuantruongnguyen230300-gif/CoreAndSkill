import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';

import { CoreTag } from '../../../../../shared/components/tag/public-api';
import {
  STATUS_LABEL_KEY,
  STATUS_TONE,
  type EnrollmentStatus,
} from '../../models/enrollment.model';

/**
 * Nhãn tình trạng ghi danh — `core-tag` với tông theo bảng của spec màn (Đang học `success`, Đã ra `none`); chữ luôn đi
 * cùng tông, không chỉ bằng màu.
 */
@Component({
  selector: 'app-enrollment-status-tag',
  imports: [TranslatePipe, CoreTag],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './enrollment-status-tag.component.html',
})
export class EnrollmentStatusTagComponent {
  readonly status = input.required<EnrollmentStatus>();

  protected readonly tone = computed(() => STATUS_TONE[this.status()]);
  protected readonly labelKey = computed(() => STATUS_LABEL_KEY[this.status()]);
}
