import { ChangeDetectionStrategy, Component, computed, input, output, signal } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';

import { CoreButton } from '../button/public-api';
import { CoreCheckbox } from '../checkbox/public-api';
import { CoreLiveRegion } from '../alert/public-api';
import { CoreDialogLayout } from '../dialog/public-api';
import { CoreIcon } from '../icon/public-api';
import type { DialogSeverity, DialogTone } from './dialog.types';

/** Icon trạng thái theo mức: `ask` câu hỏi (`sys-help-2`), `warning`, `danger` (Dialog.md *Biến thể*). */
const TONE_THEO_MUC: Record<DialogSeverity, DialogTone | 'question'> = {
  ask: 'question',
  warning: 'warning',
  danger: 'danger',
};

/**
 * Thân của hộp xác nhận, dùng chung cho hai mặt: `DialogService.confirm()` (qua
 * `CoreDialogConfirmContent`) và `<core-dialog-confirm>`. Nội bộ thư mục — không xuất ra ngoài.
 * Chỉ vẽ và báo ý định; việc đóng, giữ mở, chặn khi `loading` thuộc nơi chứa nó.
 *
 * Nút huỷ nhận focus lúc mở (`data-autofocus`), cả ba mức: Enter theo phản xạ vô hại.
 * Mỗi lần mở dựng lại thân, nên ô `requireAcknowledge` luôn về chưa đánh dấu.
 */
@Component({
  selector: 'core-dialog-confirm-body',
  imports: [CoreButton, CoreCheckbox, CoreDialogLayout, CoreIcon, CoreLiveRegion, TranslatePipe],
  templateUrl: './dialog-confirm-body.component.html',
  styleUrl: './dialog-noi-dung.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '[attr.data-severity]': 'severity()' },
})
export class CoreDialogConfirmBody {
  readonly title = input.required<string>();
  readonly message = input.required<string>();
  readonly confirmLabel = input.required<string>();
  readonly cancelLabel = input<string | null>(null);
  readonly alternateLabel = input<string | null>(null);
  readonly severity = input<DialogSeverity>('ask');
  readonly requireAcknowledge = input<string | null>(null);
  readonly loading = input(false);
  readonly error = input<string | null>(null);

  readonly confirmed = output<void>();
  readonly alternated = output<void>();
  readonly cancelled = output<void>();

  protected readonly daDanhDau = signal(false);
  protected readonly tone = computed(() => TONE_THEO_MUC[this.severity()]);
  protected readonly khoaXacNhan = computed(
    () => this.requireAcknowledge() !== null && !this.daDanhDau(),
  );

  protected xacNhan(): void {
    if (this.loading() || this.khoaXacNhan()) return;
    this.confirmed.emit();
  }
}
