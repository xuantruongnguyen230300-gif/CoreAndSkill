import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  computed,
  input,
  output,
  viewChild,
} from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { TranslatePipe } from '@ngx-translate/core';

import { CoreAlert, CoreLiveRegion } from '../../../../../shared/components/alert/public-api';
import { CoreButton } from '../../../../../shared/components/button/public-api';
import { CoreDatePicker } from '../../../../../shared/components/date-picker/public-api';
import {
  CoreDescription,
  CoreDescriptions,
} from '../../../../../shared/components/descriptions/public-api';
import { CoreDialogConfirm } from '../../../../../shared/components/dialog-host/dialog-confirm.component';
import { CoreDialogHost } from '../../../../../shared/components/dialog-host/dialog.component';
import { CoreFormField, CoreInput } from '../../../../../shared/components/form-field/public-api';
import {
  CoreGrid,
  CoreSpan,
  type CoreResponsiveSpan,
} from '../../../../../shared/components/layout/public-api';
import { CoreRadio, CoreRadioGroup } from '../../../../../shared/components/radio-group/public-api';
import { focusOSaiKhiGuiSai } from '../../../../../shared/forms/focus-o-sai-dau-tien';
import { DisplayMoneyPipe } from '../../../../../shared/pipes/format/format-label-pipes';
import { monthLabel } from '../../../classes/state/class-fee-lookup';
import type { PaymentForm, PaymentFormErrors } from '../../models/receivable-form.model';
import { RECEIVABLE_MAX, SOURCE_LABEL_KEY, type Receivable } from '../../models/receivable.model';

/** Hai nguồn ghi tay (HP-BR-07); `Điều chỉnh thủ công` không có ở hộp này — chỉ hộp Đánh dấu sinh ra nó (HP-BR-06). */
const SOURCES = [
  { value: 'cash', labelKey: SOURCE_LABEL_KEY.cash },
  { value: 'bank_transfer', labelKey: SOURCE_LABEL_KEY.bank_transfer },
] as const;

/**
 * Hộp H2 — Ghi nhận thu tiền (Screens/42, màn Học phí): `Dialog` cỡ `md`, `core-grid` hai cột theo bề rộng của chính nó, một
 * cột khi hộp hẹp. Bốn dòng chỉ đọc (Học sinh, Lớp, Tháng, Còn nợ), rồi Số tiền (điền sẵn số còn nợ, focus lúc mở, gợi ý số
 * đã định dạng), Ngày thu, Nguồn và Ghi chú. Dumb (ADR-0049 điều 4): không biết `ReceivablePaymentStore` — trang đọc store rồi
 * truyền GIÁ TRỊ qua `input()` và nghe `output()`.
 */
@Component({
  selector: 'app-receivable-payment-dialog',
  imports: [
    ReactiveFormsModule,
    TranslatePipe,
    DisplayMoneyPipe,
    CoreAlert,
    CoreButton,
    CoreDatePicker,
    CoreDescription,
    CoreDescriptions,
    CoreDialogConfirm,
    CoreDialogHost,
    CoreFormField,
    CoreGrid,
    CoreInput,
    CoreLiveRegion,
    CoreRadio,
    CoreRadioGroup,
    CoreSpan,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './receivable-payment-dialog.component.html',
  styleUrl: './receivable-payment-dialog.component.scss',
})
export class ReceivablePaymentDialogComponent {
  readonly open = input.required<boolean>();
  readonly form = input.required<PaymentForm>();
  readonly errors = input.required<PaymentFormErrors>();
  /** Lỗi không gắn được vào ô — `Alert` `danger` đầu thân. */
  readonly error = input.required<string | null>();
  readonly saving = input.required<boolean>();
  /** Khoản đã cũ (409, 404): [Ghi nhận] vô hiệu. */
  readonly stale = input.required<boolean>();
  readonly failedSubmits = input.required<number>();
  readonly confirmDiscard = input.required<boolean>();
  /** Khoản đang ghi nhận — nuôi các dòng chỉ đọc. */
  readonly receivable = input.required<Receivable | null>();
  /** "Còn nợ tối đa {{remaining}}". */
  readonly maxHint = input.required<string>();
  /** "= 800.000 ₫" khi đã gõ số hợp lệ. */
  readonly preview = input.required<string | null>();

  readonly submitted = output<void>();
  readonly cancelled = output<void>();
  /** `Esc` khi form CHƯA đổi. */
  readonly closed = output<void>();
  /** `Esc` khi form ĐÃ đổi: hộp ở lại, trang quyết hỏi hay đóng. */
  readonly dismissAttempted = output<void>();
  readonly discardConfirmed = output<void>();
  readonly discardCancelled = output<void>();

  protected readonly max = RECEIVABLE_MAX;
  protected readonly sources = SOURCES;
  /** Hai cột theo bề rộng vùng chứa của chính lưới, một cột khi hẹp (Layout.md). */
  protected readonly half: CoreResponsiveSpan = { base: 'full', sm: 6 };

  protected readonly month = computed(() => monthLabel(this.receivable()?.billingMonth ?? null));
  /** Gợi ý của ô Số tiền: số đã định dạng (khi có) đi trước, rồi mức còn nợ tối đa. */
  protected readonly amountHint = computed(() => {
    const preview = this.preview();
    return preview === null ? this.maxHint() : `${preview} · ${this.maxHint()}`;
  });

  private readonly formEl = viewChild<ElementRef<HTMLFormElement>>('formEl');

  constructor() {
    // Bấm [Ghi nhận] không hợp lệ: không gửi, focus về ô sai đầu tiên (K3).
    focusOSaiKhiGuiSai(this.failedSubmits, () => this.formEl()?.nativeElement);
  }
}
