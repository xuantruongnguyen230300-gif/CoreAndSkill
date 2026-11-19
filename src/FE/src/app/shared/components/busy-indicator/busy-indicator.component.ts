import { DOCUMENT } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  afterRenderEffect,
  booleanAttribute,
  effect,
  inject,
  input,
  numberAttribute,
  signal,
  untracked,
  viewChild,
} from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';

export type CoreBusyIndicatorVariant = 'overlay' | 'inline';
export type CoreBusyIndicatorSize = 'md' | 'lg';

/**
 * Design/Components/BusyIndicator.md. Mã riêng. Chỉ báo bận là MỘT vòng quay, HTML và CSS thuần; lần tải đầu của thẻ,
 * bảng, lưới là `core-skeleton`, vòng quay chỉ còn cho tải lại và tải trang kế.
 *
 * - `busy` bật: vùng chứa (phần tử cha của chỉ báo `overlay`) nhận `aria-busy="true"` NGAY; chỉ báo hiện sau
 *   `delay` ms (mặc định 1000). Tắt trước `delay` thì không hiện gì.
 * - `overlay`: lớp phủ tuyệt đối trên vùng chứa, chặn chuột (phủ) và bàn phím (`inert` lên các phần tử anh em
 *   của chỉ báo trong vùng). Vùng đang giữ focus thì focus chuyển lên lớp phủ; tắt thì trả focus về phần tử cũ nếu
 *   nó còn trong tài liệu. Vùng chứa phải là khối định vị (`position` khác `static`) — việc của nơi dùng.
 * - `inline`: chỉ vòng quay trong dòng chữ, không phủ, không chặn, không chạm vùng chứa.
 * - `md` vòng nhỏ (`--core-busy-indicator-size-md`); `lg` vòng lớn (`--core-busy-indicator-size-lg`).
 *
 * Component dumb: không lấy dữ liệu; chỉ chạm DOM của chính nó và vùng chứa nó.
 */
@Component({
  selector: 'core-busy-indicator',
  imports: [TranslatePipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './busy-indicator.component.html',
  styleUrl: './busy-indicator.component.scss',
  host: {
    class: 'core-busy-indicator',
    '[attr.data-variant]': 'variant()',
    '[attr.data-size]': 'size()',
    '[attr.data-shown]': 'shown() || null',
  },
})
export class CoreBusyIndicator {
  private readonly host: HTMLElement = inject(ElementRef).nativeElement;
  private readonly doc = inject(DOCUMENT);

  /** Vùng đang chờ dữ liệu. Bật thì bắt đầu đếm `delay`. */
  readonly busy = input(false, { transform: booleanAttribute });
  /** `overlay` — lớp phủ trên vùng chứa (bảng, trang); `inline` — vòng quay trong dòng chữ. */
  readonly variant = input<CoreBusyIndicatorVariant>('overlay');
  /** Cỡ vòng: `md` vùng nhỏ, trong dòng; `lg` bảng, trang. */
  readonly size = input<CoreBusyIndicatorSize>('lg');
  /** Mili giây chờ trước khi hiện. */
  readonly delay = input(1000, { transform: numberAttribute });
  /**
   * Tên truy cập, chuỗi đã dịch; `null` thì "Bận" (khoá `chung.dangBan`). `role="progressbar"`,
   * `aria-valuemin` 0, `aria-valuemax` 100, `aria-valuetext` "Vui lòng chờ" (khoá `chung.vuiLongCho`), lớp phủ `overlay`
   * `tabindex="0"`.
   */
  readonly label = input<string | null>(null);

  /** Chỉ báo đang hiện (đã qua `delay`). */
  protected readonly shown = signal(false);
  private readonly lopPhu = viewChild<ElementRef<HTMLElement>>('lopPhu');

  private hen: ReturnType<typeof setTimeout> | undefined;
  private focusTruoc: HTMLElement | null = null;
  private daChan: HTMLElement[] = [];

  constructor() {
    // Trễ hiện: đổi `busy` hay `delay` thì đếm lại; tắt `busy` thì ẩn ngay.
    effect(() => {
      const busy = this.busy();
      const delay = this.delay();
      untracked(() => {
        this.huyHen();
        if (!busy) {
          this.shown.set(false);
        } else if (delay <= 0) {
          this.shown.set(true);
        } else if (!this.shown()) {
          this.hen = setTimeout(() => this.shown.set(true), delay);
        }
      });
    });

    // aria-busy của vùng chứa theo `busy`, không đợi `delay` (BusyIndicator.md §Accessibility).
    effect(() => {
      const vung = this.vungChua();
      if (!vung) return;
      if (this.busy()) vung.setAttribute('aria-busy', 'true');
      else vung.removeAttribute('aria-busy');
    });

    // Chặn bàn phím khi lớp phủ hiện; trả lại khi ẩn.
    afterRenderEffect(() => {
      const hien = this.shown() && this.variant() === 'overlay';
      const lopPhu = this.lopPhu()?.nativeElement;
      untracked(() => (hien && lopPhu ? this.chan(lopPhu) : this.moChan()));
    });

    inject(DestroyRef).onDestroy(() => {
      this.huyHen();
      this.moChan();
      this.vungChua()?.removeAttribute('aria-busy');
    });
  }

  /** Vùng chứa của biến thể `overlay` — phần tử cha của chỉ báo; `inline` không chạm vùng chứa. */
  private vungChua(): HTMLElement | null {
    return this.variant() === 'overlay' ? this.host.parentElement : null;
  }

  private huyHen(): void {
    if (this.hen !== undefined) clearTimeout(this.hen);
    this.hen = undefined;
  }

  private chan(lopPhu: HTMLElement): void {
    const vung = this.vungChua();
    if (!vung || this.daChan.length) return;
    const dangFocus = this.doc.activeElement;
    this.focusTruoc =
      dangFocus instanceof HTMLElement && vung.contains(dangFocus) ? dangFocus : null;
    for (const con of Array.from(vung.children)) {
      if (con !== this.host && con instanceof HTMLElement && !con.inert) {
        con.inert = true;
        this.daChan.push(con);
      }
    }
    if (this.focusTruoc) lopPhu.focus();
  }

  private moChan(): void {
    if (!this.daChan.length) return;
    for (const con of this.daChan) con.inert = false;
    this.daChan = [];
    const truoc = this.focusTruoc;
    this.focusTruoc = null;
    if (truoc?.isConnected) truoc.focus();
  }
}
