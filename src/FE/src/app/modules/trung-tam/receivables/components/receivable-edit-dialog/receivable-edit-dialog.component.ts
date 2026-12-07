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
import {
  CoreDescription,
  CoreDescriptions,
} from '../../../../../shared/components/descriptions/public-api';
import { CoreDialogConfirm } from '../../../../../shared/components/dialog-host/dialog-confirm.component';
import { CoreDialogHost } from '../../../../../shared/components/dialog-host/dialog.component';
import { CoreFormField, CoreInput } from '../../../../../shared/components/form-field/public-api';
import { CoreGrid, CoreSpan } from '../../../../../shared/components/layout/public-api';
import { focusOSaiKhiGuiSai } from '../../../../../shared/forms/focus-o-sai-dau-tien';
import { DisplayMoneyPipe } from '../../../../../shared/pipes/format/format-label-pipes';
import { monthLabel } from '../../../classes/state/class-fee-lookup';
import type { EditAmountForm, EditAmountFormErrors } from '../../models/receivable-form.model';
import { RECEIVABLE_MAX, type Receivable } from '../../models/receivable.model';

/**
 * Hộp H3 — Sửa số phải thu (Screens/42, màn Học phí): `Dialog` cỡ `md`, một cột. Bốn dòng chỉ đọc (Học sinh, Lớp, Tháng, Đã
 * thu), rồi Số phải thu mới (điền sẵn số hiện tại, focus lúc mở, gợi ý nêu phạm vi — chỉ đổi khoản này — và số đã định
 * dạng) và Lý do (bắt buộc, có bộ đếm). Dumb (ADR-0049 điều 4): không biết `ReceivableEditStore` — trang đọc store rồi
 * truyền GIÁ TRỊ qua `input()` và nghe `output()`.
 */
@Component({
  selector: 'app-receivable-edit-dialog',
  imports: [
    ReactiveFormsModule,
    TranslatePipe,
    DisplayMoneyPipe,
    CoreAlert,
    CoreButton,
    CoreDescription,
    CoreDescriptions,
    CoreDialogConfirm,
    CoreDialogHost,
    CoreFormField,
    CoreGrid,
    CoreInput,
    CoreLiveRegion,
    CoreSpan,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './receivable-edit-dialog.component.html',
  styleUrl: './receivable-edit-dialog.component.scss',
})
export class ReceivableEditDialogComponent {
  readonly open = input.required<boolean>();
  readonly form = input.required<EditAmountForm>();
  readonly errors = input.required<EditAmountFormErrors>();
  /** Lỗi không gắn được vào ô — `Alert` `danger` đầu thân. */
  readonly error = input.required<string | null>();
  readonly saving = input.required<boolean>();
  /** Khoản đã cũ (409, 404): [Lưu] vô hiệu. */
  readonly stale = input.required<boolean>();
  readonly failedSubmits = input.required<number>();
  readonly confirmDiscard = input.required<boolean>();
  /** Khoản đang sửa — nuôi các dòng chỉ đọc. */
  readonly receivable = input.required<Receivable | null>();
  /** "= 600.000 ₫" khi đã gõ số hợp lệ. */
  readonly preview = input.required<string | null>();
  /** Câu hint "Chỉ đổi khoản này; …" đã dịch. */
  readonly scopeHint = input.required<string>();

  readonly submitted = output<void>();
  readonly cancelled = output<void>();
  /** `Esc` khi form CHƯA đổi. */
  readonly closed = output<void>();
  /** `Esc` khi form ĐÃ đổi: hộp ở lại, trang quyết hỏi hay đóng. */
  readonly dismissAttempted = output<void>();
  readonly discardConfirmed = output<void>();
  readonly discardCancelled = output<void>();

  protected readonly max = RECEIVABLE_MAX;
  protected readonly month = computed(() => monthLabel(this.receivable()?.billingMonth ?? null));
  /** Gợi ý của ô Số phải thu: số đã định dạng (khi có) đi trước, rồi phạm vi của việc sửa. */
  protected readonly amountHint = computed(() => {
    const preview = this.preview();
    return preview === null ? this.scopeHint() : `${preview} · ${this.scopeHint()}`;
  });

  private readonly formEl = viewChild<ElementRef<HTMLFormElement>>('formEl');

  constructor() {
    // Bấm [Lưu] không hợp lệ: không gửi, focus về ô sai đầu tiên (K3).
    focusOSaiKhiGuiSai(this.failedSubmits, () => this.formEl()?.nativeElement);
  }
}
