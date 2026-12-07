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
import { CoreDialogConfirm } from '../../../../../shared/components/dialog-host/dialog-confirm.component';
import { CoreDialogHost } from '../../../../../shared/components/dialog-host/dialog.component';
import { CoreFormField, CoreInput } from '../../../../../shared/components/form-field/public-api';
import {
  CoreGrid,
  CoreSpan,
  type CoreResponsiveSpan,
} from '../../../../../shared/components/layout/public-api';
import { focusOSaiKhiGuiSai } from '../../../../../shared/forms/focus-o-sai-dau-tien';
import { DisplayMoneyPipe } from '../../../../../shared/pipes/format/format-label-pipes';
import type { ClassFeeForm, ClassFeeFormErrors } from '../../models/class-form.model';
import { CLASS_MAX } from '../../models/class.model';

/** Mười hai tháng của ô "Tháng". */
const MONTHS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12] as const;

/**
 * Hộp "Đặt mức học phí" (Screens/41, chi tiết lớp): `Dialog` cỡ `md`, `core-grid` hai cột — Tháng và Năm cùng hàng, Học phí
 * mỗi tháng cả hàng với dòng định dạng số tiền bên dưới, rồi dòng chú thích LH-BR-06. Component dumb (ADR-0049 điều 4):
 * không biết `ClassFeeDialogStore` — trang đọc store rồi truyền GIÁ TRỊ qua `input()` và nghe `output()`. Ô số tiền là
 * `<input coreInput numeric inputmode="numeric">` (*Cần chốt* 2: chưa có dấu phân cách hàng nghìn trong ô).
 */
@Component({
  selector: 'app-class-fee-dialog',
  imports: [
    ReactiveFormsModule,
    TranslatePipe,
    DisplayMoneyPipe,
    CoreAlert,
    CoreButton,
    CoreDialogConfirm,
    CoreDialogHost,
    CoreFormField,
    CoreGrid,
    CoreInput,
    CoreLiveRegion,
    CoreSpan,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './class-fee-dialog.component.html',
  styleUrl: './class-fee-dialog.component.scss',
})
export class ClassFeeDialogComponent {
  readonly open = input.required<boolean>();
  readonly form = input.required<ClassFeeForm>();
  readonly errors = input.required<ClassFeeFormErrors>();
  /** Các năm chọn được (từ năm bắt đầu của lớp tới năm hiện tại cộng một). */
  readonly years = input.required<readonly number[]>();
  /** Lỗi không gắn được vào ô — `Alert` `danger` đầu thân. */
  readonly error = input.required<string | null>();
  readonly saving = input.required<boolean>();
  readonly failedSubmits = input.required<number>();
  readonly confirmDiscard = input.required<boolean>();

  readonly submitted = output<void>();
  readonly cancelled = output<void>();
  /** `Esc` khi form CHƯA đổi. */
  readonly closed = output<void>();
  /** `Esc` khi form ĐÃ đổi: hộp ở lại, trang quyết hỏi hay đóng. */
  readonly dismissAttempted = output<void>();
  readonly discardConfirmed = output<void>();
  readonly discardCancelled = output<void>();

  protected readonly months = MONTHS;
  protected readonly maxFee = CLASS_MAX.fee;
  /** Hai cột theo bề rộng vùng chứa của chính lưới, một cột khi hộp hẹp (Layout.md). */
  protected readonly half: CoreResponsiveSpan = { base: 'full', sm: 6 };

  private readonly formEl = viewChild<ElementRef<HTMLFormElement>>('formEl');

  constructor() {
    // Bấm Lưu không hợp lệ: không gửi, focus về ô sai đầu tiên.
    focusOSaiKhiGuiSai(this.failedSubmits, () => this.formEl()?.nativeElement);
  }

  /** Số tiền đang nhập nếu hợp lệ, để hiện dòng định dạng "{{amount}} mỗi tháng"; không hợp lệ thì `null`. */
  protected amountPreview(): number | null {
    const v = this.form().controls.amount.value.trim();
    return /^\d+$/.test(v) ? Number(v) : null;
  }
}
