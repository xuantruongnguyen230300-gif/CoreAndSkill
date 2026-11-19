import {
  ChangeDetectionStrategy,
  Component,
  booleanAttribute,
  computed,
  input,
} from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';

import { CoreTag } from '../../../../../shared/components/tag/public-api';
import { STATUS_LABEL_KEY, STATUS_TONE, type StudentStatus } from '../../models/student.model';

/**
 * Nhãn trạng thái học sinh — `core-tag` với tông theo bảng của spec màn (Đang học `success`, Bảo lưu `warning`, Đã nghỉ
 * `none`); chữ luôn đi cùng tông, không chỉ bằng màu. Dùng ở cột Trạng thái, đầu trang chi tiết và tab Thông tin.
 */
@Component({
  selector: 'app-student-status-tag',
  imports: [TranslatePipe, CoreTag],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './student-status-tag.component.html',
})
export class StudentStatusTagComponent {
  readonly status = input.required<StudentStatus>();
  /** Nền đặc — dùng ở dòng meta của `PageHeader`, như màn chi tiết của Core. */
  readonly inverted = input(false, { transform: booleanAttribute });

  protected readonly tone = computed(() => STATUS_TONE[this.status()]);
  protected readonly labelKey = computed(() => STATUS_LABEL_KEY[this.status()]);
}
