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
import { CoreDialogConfirm } from '../../../../../shared/components/dialog-host/dialog-confirm.component';
import { CoreDialogHost } from '../../../../../shared/components/dialog-host/dialog.component';
import { CoreFormField, CoreInput } from '../../../../../shared/components/form-field/public-api';
import { datFocusLucMo } from '../../../../../shared/forms/focus-luc-mo';
import { focusOSaiKhiGuiSai } from '../../../../../shared/forms/focus-o-sai-dau-tien';
import type { SubjectForm, SubjectFormErrors } from '../../models/subject-form.model';
import { SUBJECT_MAX, type Subject } from '../../models/subject.model';
import { SubjectDetailComponent } from '../subject-detail/subject-detail.component';

/**
 * Hộp môn học (Screens/40, K3, K9 và màn Môn học): `Dialog` cỡ `sm`, MỘT hộp cho hai chế độ. Chế độ xem (`viewing`): thân
 * là `SubjectDetailComponent`, chân [Đóng] [Sửa…]. Chế độ form: một ô Tên, chân [Huỷ] [Lưu]. Component dumb (ADR-0049
 * điều 4): không biết `SubjectFormStore` — trang đọc store rồi truyền GIÁ TRỊ qua `input()` và nghe `output()` để gọi hàm
 * của store.
 */
@Component({
  selector: 'app-subject-form-dialog',
  imports: [
    ReactiveFormsModule,
    TranslatePipe,
    CoreAlert,
    CoreButton,
    CoreDialogConfirm,
    CoreDialogHost,
    CoreFormField,
    CoreInput,
    CoreLiveRegion,
    SubjectDetailComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './subject-form-dialog.component.html',
  styleUrl: './subject-form-dialog.component.scss',
})
export class SubjectFormDialogComponent {
  readonly open = input.required<boolean>();
  /** Tiêu đề đã dịch. */
  readonly title = input.required<string>();
  /** Chế độ xem chi tiết chỉ đọc (K9): thân là `Descriptions`, chân [Đóng] [Sửa…]. */
  readonly viewing = input(false);
  /** Bản ghi đã tải lúc mở chi tiết — thân của chế độ xem. */
  readonly subject = input<Subject | null>(null);
  /** Có quyền Sửa thì chân chế độ xem mới có [Sửa…] (`CH-BR-07`). */
  readonly canEdit = input(false);
  readonly form = input.required<SubjectForm>();
  readonly errors = input.required<SubjectFormErrors>();
  /** Lỗi không gắn được vào ô — `Alert` `danger` đầu thân. */
  readonly error = input.required<string | null>();
  readonly saving = input.required<boolean>();
  /** Bản ghi đã cũ: [Lưu] vô hiệu. */
  readonly stale = input.required<boolean>();
  readonly failedSubmits = input.required<number>();
  readonly confirmDiscard = input.required<boolean>();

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

  protected readonly max = SUBJECT_MAX;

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
