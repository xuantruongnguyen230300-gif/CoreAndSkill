import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  input,
  output,
  viewChild,
} from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { TranslatePipe } from '@ngx-translate/core';

import { CoreAlert, CoreLiveRegion } from '../../../../../shared/components/alert/public-api';
import { CoreButton } from '../../../../../shared/components/button/public-api';
import { CoreCombobox } from '../../../../../shared/components/combobox/public-api';
import { CoreDatePicker } from '../../../../../shared/components/date-picker/public-api';
import { CoreDialogConfirm } from '../../../../../shared/components/dialog-host/dialog-confirm.component';
import { CoreDialogHost } from '../../../../../shared/components/dialog-host/dialog.component';
import { CoreFormField, CoreInput } from '../../../../../shared/components/form-field/public-api';
import { CoreIcon } from '../../../../../shared/components/icon/public-api';
import {
  CoreGrid,
  CoreSpan,
  type CoreResponsiveSpan,
} from '../../../../../shared/components/layout/public-api';
import { focusOSaiKhiGuiSai } from '../../../../../shared/forms/focus-o-sai-dau-tien';
import type {
  EnrollmentForm,
  EnrollmentFormErrors,
  EnrollmentOption,
} from '../../models/enrollment-form.model';
import { ENROLLMENT_MAX } from '../../models/enrollment.model';

/**
 * Hộp Ghi danh / Sửa ghi danh (Screens/41, K3 và màn Ghi danh): `Dialog` cỡ `md`, `core-grid` hai cột theo bề rộng của
 * chính nó, một cột khi hộp hẹp. Component dumb (ADR-0049 điều 4): không biết `EnrollmentFormStore` — trang đọc store
 * rồi truyền GIÁ TRỊ qua `input()` và nghe `output()` để gọi hàm của store. Khi Sửa, Học sinh và Lớp chỉ đọc (vẫn nằm
 * trong thứ tự Tab) và focus lúc mở vào ô "Ngày ra".
 */
@Component({
  selector: 'app-enrollment-form-dialog',
  imports: [
    ReactiveFormsModule,
    TranslatePipe,
    CoreAlert,
    CoreButton,
    CoreCombobox,
    CoreDatePicker,
    CoreDialogConfirm,
    CoreDialogHost,
    CoreFormField,
    CoreGrid,
    CoreIcon,
    CoreInput,
    CoreLiveRegion,
    CoreSpan,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './enrollment-form-dialog.component.html',
  styleUrl: './enrollment-form-dialog.component.scss',
})
export class EnrollmentFormDialogComponent {
  readonly open = input.required<boolean>();
  /** Tiêu đề đã dịch. */
  readonly title = input.required<string>();
  readonly form = input.required<EnrollmentForm>();
  /** Đang Sửa — Học sinh và Lớp chỉ đọc. */
  readonly editing = input.required<boolean>();
  readonly errors = input.required<EnrollmentFormErrors>();
  /** Lỗi không gắn được vào ô — `Alert` `danger` đầu thân. */
  readonly error = input.required<string | null>();
  readonly saving = input.required<boolean>();
  /** Bản ghi đã cũ: [Lưu] vô hiệu. */
  readonly stale = input.required<boolean>();
  readonly failedSubmits = input.required<number>();
  readonly confirmDiscard = input.required<boolean>();
  /** Ngày vào đang nhập — `min` của ô Ngày ra (GD-BR-01). */
  readonly startDate = input.required<string | null>();
  readonly studentOptions = input.required<readonly EnrollmentOption[]>();
  readonly studentLoading = input.required<boolean>();
  /** Câu lỗi của lần tìm học sinh gần nhất, `null` khi tìm được. */
  readonly studentError = input.required<string | null>();
  readonly classOptions = input.required<readonly EnrollmentOption[]>();
  readonly classesLoading = input.required<boolean>();

  readonly submitted = output<void>();
  readonly cancelled = output<void>();
  /** `Esc` khi form CHƯA đổi. */
  readonly closed = output<void>();
  /** `Esc` khi form ĐÃ đổi: hộp ở lại, trang quyết hỏi hay đóng. */
  readonly dismissAttempted = output<void>();
  readonly discardConfirmed = output<void>();
  readonly discardCancelled = output<void>();
  /** Chữ gõ ở ô Học sinh, sau khi ngừng gõ. */
  readonly studentQuery = output<string>();
  readonly studentRetry = output<void>();

  protected readonly max = ENROLLMENT_MAX;
  /** Hai cột theo bề rộng vùng chứa của chính lưới, một cột khi hẹp (Layout.md). */
  protected readonly half: CoreResponsiveSpan = { base: 'full', sm: 6 };

  private readonly formEl = viewChild<ElementRef<HTMLFormElement>>('formEl');

  constructor() {
    // Bấm Lưu không hợp lệ: không gửi, focus về ô sai đầu tiên (K3).
    focusOSaiKhiGuiSai(this.failedSubmits, () => this.formEl()?.nativeElement);
  }
}
