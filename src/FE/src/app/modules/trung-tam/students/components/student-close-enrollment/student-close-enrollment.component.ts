import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { TranslatePipe } from '@ngx-translate/core';

import { CoreAlert } from '../../../../../shared/components/alert/public-api';
import { CoreDatePicker } from '../../../../../shared/components/date-picker/public-api';
import { CoreFormField } from '../../../../../shared/components/form-field/public-api';
import { CoreRadio, CoreRadioGroup } from '../../../../../shared/components/radio-group/public-api';
import type { CloseEnrollmentChoice } from '../../models/student-form.model';

/**
 * Khối "ghi danh đang mở" của hộp Sửa học sinh (Screens/40, HS-BR-04, HS-TB-01): `Alert` `warning` nêu các lớp còn ghi
 * danh, nhóm hai lựa chọn "Đóng các ghi danh đang mở" · "Giữ nguyên ghi danh" — không chọn sẵn, buộc trả lời —, và ô
 * "Ngày ra" CHỈ khi chọn đóng. Không phải `Dialog` thứ hai: câu hỏi là khối trong chính hộp form. Component dumb: nhận
 * hai control của form qua `input()` (không biết store) và các câu đã dựng; khối không nói gì về tiền (khoản phải thu
 * giữ nguyên).
 */
@Component({
  selector: 'app-student-close-enrollment',
  imports: [
    ReactiveFormsModule,
    TranslatePipe,
    CoreAlert,
    CoreDatePicker,
    CoreFormField,
    CoreRadio,
    CoreRadioGroup,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './student-close-enrollment.component.html',
  styleUrl: './student-close-enrollment.component.scss',
})
export class StudentCloseEnrollmentComponent {
  /** Câu trả lời đóng hay giữ — `null` là chưa trả lời. */
  readonly choice = input.required<FormControl<CloseEnrollmentChoice | null>>();
  readonly exitDate = input.required<FormControl<string | null>>();
  readonly studentName = input.required<string>();
  /** Tên các lớp còn ghi danh mở, nối bằng dấu phẩy. */
  readonly classNames = input.required<string>();
  /** Ngày vào muộn nhất của các ghi danh đang mở — `min` của ô Ngày ra (GD-BR-01). */
  readonly min = input.required<string | null>();
  /** Đã chọn đóng: ô "Ngày ra" mới hiện. */
  readonly closing = input.required<boolean>();
  readonly choiceError = input.required<string | null>();
  readonly exitError = input.required<string | null>();
}
