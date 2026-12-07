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
import { focusOSaiKhiGuiSai } from '../../../../../shared/forms/focus-o-sai-dau-tien';
import type { ReasonForm, ReasonFormErrors } from '../../models/receivable-form.model';
import { RECEIVABLE_MAX } from '../../models/receivable.model';

/**
 * Hộp H4 — Đánh dấu đã thanh toán (Screens/42, màn Học phí): `Dialog` cỡ `sm`. Dòng mô tả nói thẳng hậu quả — hệ thống ghi
 * MỘT giao dịch Điều chỉnh thủ công cho đúng phần còn lại, không đổi cờ trạng thái (HP-BR-06) —, rồi một ô Lý do bắt buộc
 * (focus lúc mở). Dumb (ADR-0049 điều 4): không biết `ReceivableReasonStore` — trang đọc store rồi truyền GIÁ TRỊ qua
 * `input()` và nghe `output()`.
 */
@Component({
  selector: 'app-receivable-mark-paid-dialog',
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
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './receivable-mark-paid-dialog.component.html',
  styleUrl: './receivable-mark-paid-dialog.component.scss',
})
export class ReceivableMarkPaidDialogComponent {
  readonly open = input.required<boolean>();
  readonly form = input.required<ReasonForm>();
  readonly errors = input.required<ReasonFormErrors>();
  /** Lỗi không gắn được vào ô — `Alert` `danger` đầu thân. */
  readonly error = input.required<string | null>();
  readonly saving = input.required<boolean>();
  /** Khoản đã cũ (409, 404): nút chính vô hiệu. */
  readonly stale = input.required<boolean>();
  readonly failedSubmits = input.required<number>();
  readonly confirmDiscard = input.required<boolean>();
  /** Dòng mô tả hậu quả, đã dịch, nêu số còn nợ. */
  readonly message = input.required<string>();

  readonly submitted = output<void>();
  readonly cancelled = output<void>();
  /** `Esc` khi form CHƯA đổi. */
  readonly closed = output<void>();
  /** `Esc` khi form ĐÃ đổi: hộp ở lại, trang quyết hỏi hay đóng. */
  readonly dismissAttempted = output<void>();
  readonly discardConfirmed = output<void>();
  readonly discardCancelled = output<void>();

  protected readonly max = RECEIVABLE_MAX;

  private readonly formEl = viewChild<ElementRef<HTMLFormElement>>('formEl');

  constructor() {
    // Bấm [Đánh dấu đã thanh toán] không hợp lệ: không gửi, focus về ô sai đầu tiên (K3).
    focusOSaiKhiGuiSai(this.failedSubmits, () => this.formEl()?.nativeElement);
  }
}
