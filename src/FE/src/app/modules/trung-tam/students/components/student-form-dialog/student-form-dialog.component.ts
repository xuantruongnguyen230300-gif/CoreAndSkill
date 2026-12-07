import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  Injector,
  afterNextRender,
  effect,
  inject,
  input,
  output,
  untracked,
  viewChild,
} from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { TranslatePipe } from '@ngx-translate/core';

import { CoreAlert, CoreLiveRegion } from '../../../../../shared/components/alert/public-api';
import { CoreButton } from '../../../../../shared/components/button/public-api';
import { coreTodayIso } from '../../../../../shared/components/calendar/public-api';
import { CoreDatePicker } from '../../../../../shared/components/date-picker/public-api';
import { CoreDialogConfirm } from '../../../../../shared/components/dialog-host/dialog-confirm.component';
import { CoreDialogHost } from '../../../../../shared/components/dialog-host/dialog.component';
import { CoreFormField, CoreInput } from '../../../../../shared/components/form-field/public-api';
import {
  CoreGrid,
  CoreSpan,
  type CoreResponsiveSpan,
} from '../../../../../shared/components/layout/public-api';
import { CoreRadio, CoreRadioGroup } from '../../../../../shared/components/radio-group/public-api';
import { datFocusLucMo } from '../../../../../shared/forms/focus-luc-mo';
import { focusOSaiKhiGuiSai } from '../../../../../shared/forms/focus-o-sai-dau-tien';
import { StudentCloseEnrollmentComponent } from '../student-close-enrollment/student-close-enrollment.component';
import { StudentDetailComponent } from '../student-detail/student-detail.component';
import type { StudentForm, StudentFormErrors } from '../../models/student-form.model';
import {
  STATUS_LABEL_KEY,
  STUDENT_MAX,
  STUDENT_STATUSES,
  type Student,
} from '../../models/student.model';

/**
 * Hộp học sinh (Screens/40, K3, K9 và màn Học sinh): `Dialog` cỡ `md`, MỘT hộp cho hai chế độ. Chế độ xem (`viewing`):
 * thân là `StudentDetailComponent`, chân [Đóng] [Sửa…]. Chế độ form: `core-grid` hai cột theo bề rộng của chính nó, một
 * cột khi hộp hẹp, chân [Huỷ] [Lưu]. Component dumb (ADR-0049 điều 4): không biết `StudentFormStore` — trang đọc store rồi
 * truyền GIÁ TRỊ qua `input()` và nghe `output()` để gọi hàm của store. Ô Trạng thái chỉ có khi Sửa; khối "ghi danh
 * đang mở" (HS-BR-04) chỉ hiện khi store báo `closeBlock.show`.
 */
@Component({
  selector: 'app-student-form-dialog',
  imports: [
    ReactiveFormsModule,
    TranslatePipe,
    CoreAlert,
    CoreButton,
    CoreDatePicker,
    CoreDialogConfirm,
    CoreDialogHost,
    CoreFormField,
    CoreGrid,
    CoreInput,
    CoreLiveRegion,
    CoreRadio,
    CoreRadioGroup,
    CoreSpan,
    StudentCloseEnrollmentComponent,
    StudentDetailComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './student-form-dialog.component.html',
  styleUrl: './student-form-dialog.component.scss',
})
export class StudentFormDialogComponent {
  readonly open = input.required<boolean>();
  /** Tiêu đề đã dịch. */
  readonly title = input.required<string>();
  /** Chế độ xem chi tiết chỉ đọc (K9): thân là `Descriptions`, chân [Đóng] [Sửa…]. */
  readonly viewing = input(false);
  /** Bản ghi đã tải lúc mở chi tiết — thân của chế độ xem. */
  readonly student = input<Student | null>(null);
  /** Có quyền Sửa thì chân chế độ xem mới có [Sửa…] (`CH-BR-07`). */
  readonly canEdit = input(false);
  readonly form = input.required<StudentForm>();
  /** Đang Sửa — mới có ô Trạng thái. */
  readonly editing = input.required<boolean>();
  readonly errors = input.required<StudentFormErrors>();
  /** Lỗi không gắn được vào ô — `Alert` `danger` đầu thân. */
  readonly error = input.required<string | null>();
  readonly saving = input.required<boolean>();
  /** Bản ghi đã cũ: [Lưu] vô hiệu. */
  readonly stale = input.required<boolean>();
  readonly failedSubmits = input.required<number>();
  readonly confirmDiscard = input.required<boolean>();
  /** Khối "ghi danh đang mở" có hiện không, và đã chọn đóng chưa. */
  readonly closeBlock = input.required<{ readonly show: boolean; readonly closing: boolean }>();
  /** Họ tên học sinh đang sửa và tên các lớp còn ghi danh mở — vào câu của khối. */
  readonly studentName = input.required<string>();
  readonly classNames = input.required<string>();
  /** Ngày vào muộn nhất của các ghi danh đang mở — `min` của ô Ngày ra của khối. */
  readonly exitMin = input.required<string | null>();

  readonly submitted = output<void>();
  /** [Huỷ] của form, [Đóng] của chế độ xem. */
  readonly cancelled = output<void>();
  /** [Sửa…] ở chân chế độ xem: cùng hộp đổi sang form Sửa (K9). */
  readonly editRequested = output<void>();
  /** `Esc` khi form CHƯA đổi. */
  readonly closed = output<void>();
  /** `Esc` khi form ĐÃ đổi: hộp ở lại, trang quyết hỏi hay đóng. */
  readonly dismissAttempted = output<void>();
  readonly discardConfirmed = output<void>();
  readonly discardCancelled = output<void>();

  protected readonly max = STUDENT_MAX;
  /** Ngày sinh không quá hôm nay (HS-BR-02). */
  protected readonly today = coreTodayIso();
  protected readonly statuses = STUDENT_STATUSES.map((s) => ({
    value: s,
    labelKey: STATUS_LABEL_KEY[s],
  }));
  /** Hai cột theo bề rộng vùng chứa của chính lưới, một cột khi hẹp (Layout.md). */
  protected readonly half: CoreResponsiveSpan = { base: 'full', sm: 6 };

  private readonly formEl = viewChild<ElementRef<HTMLFormElement>>('formEl');
  private readonly injector = inject(Injector);
  private wasViewing = false;

  constructor() {
    // Bấm Lưu không hợp lệ: không gửi, focus về ô sai đầu tiên (K3).
    focusOSaiKhiGuiSai(this.failedSubmits, () => this.formEl()?.nativeElement);
    // Từ chi tiết sang Sửa trong CÙNG hộp: hộp không mở lại nên không có focus lúc mở — đặt tay vào ô nhập đầu (K9).
    effect(() => {
      const viewing = this.viewing();
      untracked(() => {
        if (this.wasViewing && !viewing) {
          afterNextRender(() => this.focusFirstField(), { injector: this.injector });
        }
        this.wasViewing = viewing;
      });
    });
  }

  private focusFirstField(): void {
    const first = this.formEl()?.nativeElement.querySelector<HTMLElement>(
      'input:not([disabled]), textarea:not([disabled])',
    );
    if (first) datFocusLucMo(first);
  }
}
