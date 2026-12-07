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
import {
  CoreDescription,
  CoreDescriptions,
} from '../../../../../shared/components/descriptions/public-api';
import { CoreDialogConfirm } from '../../../../../shared/components/dialog-host/dialog-confirm.component';
import { CoreDialogHost } from '../../../../../shared/components/dialog-host/dialog.component';
import { CoreFormField, CoreInput } from '../../../../../shared/components/form-field/public-api';
import { focusOSaiKhiGuiSai } from '../../../../../shared/forms/focus-o-sai-dau-tien';
import { DisplayMoneyPipe } from '../../../../../shared/pipes/format/format-label-pipes';
import { DisplayDatePipe } from '../../../../../shared/pipes/format/format-pipes';
import type { ReasonForm, ReasonFormErrors } from '../../models/receivable-form.model';
import { RECEIVABLE_MAX, SOURCE_LABEL_KEY, type Payment } from '../../models/receivable.model';

/**
 * Hộp H5 — Huỷ giao dịch thu (Screens/42, màn Học phí; chỉ mở từ trang chi tiết): `Dialog` cỡ `sm`. Dòng mô tả nói hậu quả —
 * giao dịch không còn tính vào tổng đã thu, khoản được tính lại, dấu vết còn ở nhật ký —, ba dòng chỉ đọc (Số tiền, Nguồn,
 * Ngày thu), rồi ô Lý do huỷ bắt buộc (focus lúc mở). Chân dùng [Đóng] và [Huỷ giao dịch] `danger` — không dùng cặp
 * [Huỷ]/[Lưu] — để không có hai nút "Huỷ" nghĩa khác nhau cạnh nhau. Dumb (ADR-0049 điều 4): không biết
 * `ReceivableReasonStore` — trang đọc store rồi truyền GIÁ TRỊ qua `input()` và nghe `output()`.
 */
@Component({
  selector: 'app-receivable-cancel-payment-dialog',
  imports: [
    ReactiveFormsModule,
    TranslatePipe,
    DisplayDatePipe,
    DisplayMoneyPipe,
    CoreAlert,
    CoreButton,
    CoreDescription,
    CoreDescriptions,
    CoreDialogConfirm,
    CoreDialogHost,
    CoreFormField,
    CoreInput,
    CoreLiveRegion,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './receivable-cancel-payment-dialog.component.html',
  styleUrl: './receivable-cancel-payment-dialog.component.scss',
})
export class ReceivableCancelPaymentDialogComponent {
  readonly open = input.required<boolean>();
  readonly form = input.required<ReasonForm>();
  readonly errors = input.required<ReasonFormErrors>();
  /** Lỗi không gắn được vào ô — `Alert` `danger` đầu thân. */
  readonly error = input.required<string | null>();
  readonly saving = input.required<boolean>();
  /** Giao dịch đã cũ (409, 404): [Huỷ giao dịch] vô hiệu. */
  readonly stale = input.required<boolean>();
  readonly failedSubmits = input.required<number>();
  readonly confirmDiscard = input.required<boolean>();
  /** Giao dịch đang huỷ — nuôi ba dòng chỉ đọc. */
  readonly payment = input.required<Payment | null>();

  readonly submitted = output<void>();
  readonly cancelled = output<void>();
  /** `Esc` khi form CHƯA đổi. */
  readonly closed = output<void>();
  /** `Esc` khi form ĐÃ đổi: hộp ở lại, trang quyết hỏi hay đóng. */
  readonly dismissAttempted = output<void>();
  readonly discardConfirmed = output<void>();
  readonly discardCancelled = output<void>();

  protected readonly max = RECEIVABLE_MAX;
  protected readonly sourceKey = SOURCE_LABEL_KEY;

  private readonly formEl = viewChild<ElementRef<HTMLFormElement>>('formEl');

  constructor() {
    // Bấm [Huỷ giao dịch] không hợp lệ: không gửi, focus về ô sai đầu tiên (K3).
    focusOSaiKhiGuiSai(this.failedSubmits, () => this.formEl()?.nativeElement);
  }
}
