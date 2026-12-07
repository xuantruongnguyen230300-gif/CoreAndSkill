import type { DialogRef } from '@angular/cdk/dialog';
import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  Injector,
  type TemplateRef,
  booleanAttribute,
  effect,
  inject,
  input,
  output,
  untracked,
  viewChild,
} from '@angular/core';

import { CoreDialogConfirmBody } from './dialog-confirm-body.component';
import { DialogService } from './dialog.service';
import type { DialogSeverity } from './dialog.types';
import { OverlayStackService } from './overlay-stack.service';

/**
 * Design/Components/Dialog.md. Hộp xác nhận KHAI BÁO, giữ mở khi đang xử lý hay có lỗi. CoreAndSkill thêm
 * so với NXT (`confirm()` của service đóng ngay sau câu trả lời) — dựng trên `DialogService` và thân
 * hộp xác nhận dùng chung với `confirm()`.
 *
 * - Escape, bấm nền và nút huỷ là MỘT đường ra: `cancelled`; cả ba bị chặn khi `loading`.
 * - Hộp KHÔNG tự đóng sau `confirmed`: thao tác có thể thất bại và hộp phải còn để hiện `error`;
 *   nơi dùng đặt `open = false` khi xong. Đặt như vậy thì hộp đóng, trả focus, không phát gì.
 * - Hộp không đóng vì điều hướng — nó là câu hỏi của chính một lượt điều hướng khi form dở. Chủ bị
 *   huỷ thì hộp gỡ ngay.
 */
@Component({
  selector: 'core-dialog-confirm',
  imports: [CoreDialogConfirmBody],
  templateUrl: './dialog-confirm.component.html',
  styleUrl: './dialog.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  // Đầu vào `title` không được để lại thuộc tính `title` native trên phần tử chủ.
  host: { '[attr.title]': 'null' },
})
export class CoreDialogConfirm {
  private readonly dialogs = inject(DialogService);
  private readonly stack = inject(OverlayStackService);
  private readonly injector = inject(Injector);
  private readonly destroyRef = inject(DestroyRef);

  readonly open = input(false, { transform: booleanAttribute });
  /** Sai theo hướng an toàn: `ask`. Đổi icon trạng thái; mức `danger` dùng nút xác nhận `danger` nền đỏ đặc. */
  readonly severity = input<DialogSeverity>('ask');
  /** Câu hỏi nói rõ hành động và đối tượng: "Xoá vai trò Kế toán?". */
  readonly title = input.required<string>();
  /** Hậu quả và cách tránh; là `aria-describedby`. */
  readonly message = input.required<string>();
  /** Không có mặc định "Đồng ý": nơi gọi phải nghĩ ra nhãn nói được hành động. */
  readonly confirmLabel = input.required<string>();
  /** `null` thì dùng khoá `chung.huy`. */
  readonly cancelLabel = input<string | null>(null);
  /** Nhãn một ô đánh dấu phải bật trước khi nút xác nhận mở khoá; đóng rồi mở lại về chưa đánh dấu. */
  readonly requireAcknowledge = input<string | null>(null);
  readonly loading = input(false, { transform: booleanAttribute });
  /** Khối lỗi trong hộp; hộp không tự đóng, nút xác nhận bấm lại được để thử lại. */
  readonly error = input<string | null>(null);

  /** Hộp không tự đóng sau khi phát. */
  readonly confirmed = output<void>();
  /** Gộp nút huỷ, Escape, bấm nền; không phát khi `loading`. */
  readonly cancelled = output<void>();

  private readonly noiDung = viewChild.required<TemplateRef<unknown>>('noiDung');
  private ref: DialogRef<unknown, unknown> | null = null;

  constructor() {
    // `aria-busy` khi đang ghi: khung bản cũ tự đặt; khung sinh từ NXT không có input `loading` nên lớp ghép đặt.
    effect(() => {
      this.loading();
      untracked(() => this.datBan());
    });
    effect(() => {
      const mo = this.open();
      // `open = false`: đóng có chiều ra; chủ bị huỷ: gỡ ngay.
      untracked(() => (mo ? this.mo() : this.dong(true)));
    });
    this.destroyRef.onDestroy(() => this.dong(false));
  }

  protected huy(): void {
    if (!this.loading()) this.cancelled.emit();
  }

  private mo(): void {
    if (this.ref) return;
    const ref = this.dialogs.open(this.noiDung(), {
      size: 'sm',
      role: 'alertdialog',
      initialFocus: '[data-autofocus]',
      closeOnNavigation: false,
      // Escape và bấm nền đi tới đây; hộp không tự đóng, nơi dùng đặt `open = false`.
      canDismiss: () => {
        this.huy();
        return false;
      },
      injector: this.injector,
    });
    this.ref = ref;
    this.datBan();
    ref.closed.subscribe(() => {
      if (this.ref === ref) this.ref = null;
    });
  }

  /** `chieuRa`: đóng có chiều ra, không qua `canDismiss`; không thì gỡ ngay. Hộp coi như đã đóng về mặt logic ngay. */
  private dong(chieuRa: boolean): void {
    const ref = this.ref;
    if (!ref) return;
    this.ref = null;
    if (chieuRa) this.stack.closeAnimated(ref);
    else this.stack.forceClose(ref);
  }

  private datBan(): void {
    const phan = this.ref?.overlayRef.overlayElement?.querySelector('.cdk-dialog-container');
    if (!phan) return;
    if (this.loading()) phan.setAttribute('aria-busy', 'true');
    else phan.removeAttribute('aria-busy');
  }
}
