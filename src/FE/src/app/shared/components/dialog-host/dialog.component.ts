import type { DialogRef } from '@angular/cdk/dialog';
import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  DestroyRef,
  Injector,
  type TemplateRef,
  afterNextRender,
  booleanAttribute,
  effect,
  inject,
  input,
  output,
  untracked,
  viewChild,
} from '@angular/core';

import { CoreDialogLayout } from '../dialog/public-api';
import { DialogService } from './dialog.service';
import type { DialogSize } from './dialog.types';
import { type InitialFocus, OverlayStackService } from './overlay-stack.service';

/**
 * Design/Components/Dialog.md. Hộp thoại KHAI BÁO: nơi dùng giữ `open` (giá trị dẫn xuất của store, không
 * ghi hai chiều) và nghe `closed` để đặt nó về `false`. CoreAndSkill thêm so với NXT — dựng trên
 * `DialogService` và `<core-dialog-layout>`, không cài hành vi thứ hai.
 *
 * Đóng — bảng *Hành vi khi người dùng đóng*, dừng ở điều kiện đúng đầu tiên:
 * 1. `loadingBlocksClose` và `loading`: không gì xảy ra;
 * 2. `dirty`: hộp ở lại THẬT, phát `dismissAttempted`;
 * 3. còn lại: đóng, trả focus, phát `closed` đúng một lần.
 *
 * Nơi dùng đặt `open = false` thì hộp đóng — có chiều ra, không hỏi `dirty` (đã lưu rồi) —, trả focus, KHÔNG phát
 * `closed`. Chủ bị huỷ thì hộp gỡ ngay, không chiều ra, kể cả khi `dirty` hay đang ghi. Thân vào qua `<ng-content>`; chân qua phần tử mang `coreDialogFooter`; nút
 * dạt trái mang `coreDialogStart`. Bề rộng chốt lúc mở.
 */
@Component({
  selector: 'core-dialog',
  imports: [CoreDialogLayout],
  templateUrl: './dialog.component.html',
  styleUrl: './dialog.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  // Đầu vào `title` không được để lại thuộc tính `title` native trên phần tử chủ.
  host: { '[attr.title]': 'null' },
})
export class CoreDialogHost {
  private readonly dialogs = inject(DialogService);
  private readonly stack = inject(OverlayStackService);
  private readonly injector = inject(Injector);
  private readonly destroyRef = inject(DestroyRef);
  private readonly cdr = inject(ChangeDetectorRef);

  /** Nơi dùng giữ nguồn sự thật. */
  readonly open = input(false, { transform: booleanAttribute });
  /** Không có mặc định. Cũng là tên truy cập. */
  readonly title = input.required<string>();
  readonly description = input<string | null>(null);
  readonly size = input<DialogSize>('md');
  /**
   * Mặc định `false` — đầu hộp không nút ✕ (Dialog.md mục *API*); người dùng đóng bằng nút ở chân
   * hay Escape. `true` chỉ hiện nút; Escape và bấm nền vẫn theo bảng *Hành vi khi người dùng đóng*.
   */
  readonly closable = input(false, { transform: booleanAttribute });
  /** Có thay đổi chưa lưu: Escape, nền, nút Đóng không đóng mà phát `dismissAttempted`. */
  readonly dirty = input(false, { transform: booleanAttribute });
  /** `aria-busy` trên hộp. */
  readonly loading = input(false, { transform: booleanAttribute });
  /** Bật khi `loading` là do một thao tác GHI: chặn mọi đường đóng. */
  readonly loadingBlocksClose = input(false, { transform: booleanAttribute });
  /** `first-tabbable` rơi vào nút Đóng — chỉ nhận khi nơi dùng thật sự cần. */
  readonly initialFocus = input<InitialFocus>('first-field');

  /**
   * Người dùng đóng và việc đóng được phép. Phát sau khi hộp đã gỡ khỏi chồng lớp nổi và focus đã về nơi mở —.
   */
  readonly closed = output<void>();
  /** Người dùng cố đóng lúc `dirty`: nơi dùng mở hộp xác nhận — hộp thoại không tự dựng hộp hỏi. */
  readonly dismissAttempted = output<void>();

  private readonly noiDung = viewChild.required<TemplateRef<unknown>>('noiDung');
  private ref: DialogRef<unknown, unknown> | null = null;
  /** Hộp mà nơi dùng đã đóng (`open = false`, hay chủ bị huỷ): việc đóng đó không phải của người dùng, không phát `closed`. */
  private readonly dongBoiChu = new WeakSet<object>();
  /** Đang thử đóng lại sau lượt render mà đường đóng của người dùng đã hoãn tới (`choPhepDong`). */
  private quyetSauRender = false;

  constructor() {
    // `aria-busy` khi đang ghi: khung bản cũ tự đặt; khung sinh từ NXT không có input `loading` nên lớp ghép đặt.
    effect(() => {
      this.loading();
      untracked(() => this.datBan());
    });
    effect(() => {
      const mo = this.open();
      // Nơi dùng đặt `open = false` (lưu xong, Huỷ ở chân): hộp đóng có chiều ra, không phát `closed`.
      untracked(() => (mo ? this.mo() : this.dong(true)));
    });
    // Chủ bị huỷ (đổi tuyến, Back): gỡ ngay, không để lại lớp phủ trên màn mới.
    this.destroyRef.onDestroy(() => this.dong(false));
  }

  private mo(): void {
    if (this.ref) return;
    const ref = this.dialogs.open(this.noiDung(), {
      size: this.size(),
      initialFocus: this.initialFocus(),
      canDismiss: () => this.choPhepDong(),
      injector: this.injector,
    });
    this.ref = ref;
    this.datBan();
    ref.closed.subscribe(() => {
      // Phát sau chiều ra (đóng bởi người dùng) nên so theo chính hộp này, không theo `this.ref` — nơi dùng có thể đã mở lại.
      if (this.ref === ref) this.ref = null;
      if (!this.dongBoiChu.has(ref)) this.closed.emit();
    });
  }

  /** `chieuRa`: đóng có chiều ra (`open = false`); không thì gỡ ngay (chủ bị huỷ). Hộp coi như đã đóng về mặt logic ngay. */
  private dong(chieuRa: boolean): void {
    const ref = this.ref;
    if (!ref) return;
    this.dongBoiChu.add(ref);
    this.ref = null;
    if (chieuRa) this.stack.closeAnimated(ref);
    else this.stack.forceClose(ref);
  }

  /**
   * Bảng *Hành vi khi người dùng đóng*, hàng 1 và 2; hàng 3 là `true`. Chỉ chạy từ một đường đóng của người dùng
   * (Escape, nút Đóng) — `OverlayStackService` không gọi nó khi đóng cưỡng bức hay đóng kèm kết quả.
   *
   * Quyết SAU lượt render kế tiếp, không quyết ngay: `dirty`, `loading` là binding do lượt dò của nơi dùng nuôi, mà
   * Escape bấm ngay sau lần gõ cuối có thể tới TRƯỚC lượt dò đó (trình duyệt ưu tiên sự kiện nhập hơn hẹn giờ của bộ
   * lập lịch) — đọc ngay là đọc giá trị cũ, đóng mất chữ vừa gõ mà không hỏi. Lần gọi từ đường đóng chỉ hoãn
   * (`markForCheck` bảo đảm có lượt render đó); sau lượt render, hộp tự thử đóng lại và lần này mới đọc.
   */
  private choPhepDong(): boolean {
    if (!this.quyetSauRender) {
      this.cdr.markForCheck();
      afterNextRender(
        () => {
          const ref = this.ref;
          if (!ref) return;
          this.quyetSauRender = true;
          try {
            ref.close();
          } finally {
            this.quyetSauRender = false;
          }
        },
        { injector: this.injector },
      );
      return false;
    }
    if (this.loadingBlocksClose() && this.loading()) return false;
    if (this.dirty()) {
      this.dismissAttempted.emit();
      return false;
    }
    return true;
  }

  private datBan(): void {
    const phan = this.ref?.overlayRef.overlayElement?.querySelector('.cdk-dialog-container');
    if (!phan) return;
    if (this.loading()) phan.setAttribute('aria-busy', 'true');
    else phan.removeAttribute('aria-busy');
  }
}
