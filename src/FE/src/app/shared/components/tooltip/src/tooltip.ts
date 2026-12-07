import {
  ConnectedPosition,
  FlexibleConnectedPositionStrategy,
  Overlay,
  OverlayRef,
} from '@angular/cdk/overlay';
import { ComponentPortal } from '@angular/cdk/portal';
import {
  ChangeDetectionStrategy,
  Component,
  ComponentRef,
  DestroyRef,
  Directive,
  ElementRef,
  ViewEncapsulation,
  booleanAttribute,
  inject,
  input,
  numberAttribute,
  signal,
} from '@angular/core';
import { biCat, chuCuaO, doTreHienLoiChu, timODuocUyQuyen } from './tooltip-uy-quyen';

export type CoreTooltipPosition = 'top' | 'bottom' | 'start' | 'end';

let nextId = 0;

/** Nhịp hiện khi `--core-motion-delay-tooltip` không đọc được (giá trị của token). */
const TRE_HIEN_LUI_MS = 350;
/**
 * Trình duyệt cuộn phần tử vừa nhận focus vào khung nhìn; cuộn đó là hệ quả của chính lần focus, không phải người
 * dùng cuộn đi chỗ khác. Trong khoảng này lời chú vừa mở bằng focus chỉ định vị lại theo phần tử neo (`reposition`),
 * không đóng; hết khoảng, cuộn của người dùng đóng nó như mọi lời chú (`close`).
 */
const NHUONG_CUON_MS = 300;

/** Khoảng chờ trước khi đóng lúc chuột rời — đủ để chuột sang kịp panel (hoverable, WCAG 1.4.13). */
const TRE_DONG_MS = 100;

// Khe với phần tử neo là `margin` của panel theo lớp phía (tooltip.scss), không phải số đo ở đây.
const above: ConnectedPosition = {
  originX: 'center',
  originY: 'top',
  overlayX: 'center',
  overlayY: 'bottom',
  panelClass: 'core-tooltip-pane--above',
};
const below: ConnectedPosition = {
  originX: 'center',
  originY: 'bottom',
  overlayX: 'center',
  overlayY: 'top',
  panelClass: 'core-tooltip-pane--below',
};
const after: ConnectedPosition = {
  originX: 'end',
  originY: 'center',
  overlayX: 'start',
  overlayY: 'center',
  panelClass: 'core-tooltip-pane--end',
};
const before: ConnectedPosition = {
  originX: 'start',
  originY: 'center',
  overlayX: 'end',
  overlayY: 'center',
  panelClass: 'core-tooltip-pane--start',
};

const POSITIONS: Record<CoreTooltipPosition, ConnectedPosition[]> = {
  top: [above, below],
  bottom: [below, above],
  end: [after, before],
  start: [before, after],
};

@Component({
  selector: 'core-tooltip-panel',
  template: `{{ text() }}`,
  styleUrl: './tooltip.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: { class: 'core-tooltip', role: 'tooltip', '[id]': 'id' },
})
export class CoreTooltipPanel {
  readonly text = signal('');
  id = '';
}

/**
 * Short hint on hover and keyboard focus (WAI-ARIA tooltip pattern, WCAG 1.4.13):
 * stays while the pointer moves onto it, closes with Escape, never contains interactive content.
 * Adds aria-describedby only when the text adds information beyond the host's accessible name.
 *
 * Delegated mode (`coreTooltipDelegate="<selector>"`): the directive sits on a container (a table body) and one
 * shared panel serves every matching descendant, shown only while that element is truncated — so a grid does not
 * carry one directive per cell. The text is the element's own text, already in the DOM, so no `aria-describedby`.
 */
@Directive({
  selector: '[coreTooltip]',
  // Dấu cho `coreIconButton` (cảnh báo bản dev khi nút chỉ-icon thiếu tooltip) — Button không phụ thuộc Tooltip.
  // Bộ nghe sự kiện KHÔNG khai ở `host` mà gắn bằng `addEventListener` trong constructor (xem ở đó).
  host: { 'data-core-tooltip': '' },
})
export class CoreTooltip {
  /** Lời chú đang hiện — luôn nhiều nhất một (hàng 65 bảng dịch: một lớp nổi neo cùng loại một lúc). */
  private static dangHien: CoreTooltip | null = null;

  private readonly overlay = inject(Overlay);
  private readonly host: HTMLElement = inject(ElementRef).nativeElement;

  /** Tooltip text. Empty string disables it. */
  readonly coreTooltip = input('');
  readonly coreTooltipPosition = input<CoreTooltipPosition>('top');
  readonly coreTooltipDisabled = input(false, { transform: booleanAttribute });
  /** Delay before showing on hover, in ms (focus shows immediately). Unset: the value of `--core-motion-delay-tooltip`. */
  readonly coreTooltipDelay = input<number | undefined, number | string | null | undefined>(
    undefined,
    {
      transform: (v: number | string | null | undefined) =>
        v == null ? undefined : numberAttribute(v),
    },
  );
  /** Delegated mode: CSS selector of the descendants that get a hint. `null`: the host's own hint (default). */
  readonly coreTooltipDelegate = input<string | null>(null);

  private overlayRef: OverlayRef | null = null;
  private positionStrategy: FlexibleConnectedPositionStrategy | null = null;
  private panelRef: ComponentRef<CoreTooltipPanel> | null = null;
  private timer: ReturnType<typeof setTimeout> | undefined;
  private readonly id = `core-tooltip-${nextId++}`;
  /** The element that carries the description: the one holding focus inside the host (a wrapped <input>), else the host. */
  private described: HTMLElement | null = null;
  /** Delegated mode: the descendant the panel is shown for (or about to be). */
  private cell: HTMLElement | null = null;
  /** Hẹn đổi chiến lược cuộn của lời chú vừa mở bằng focus từ `reposition` về `close`. */
  private timerNhuongCuon: ReturnType<typeof setTimeout> | undefined;
  /**
   * Escape dismisses the tooltip only (WCAG 1.4.13): the event is consumed, so it does not also close
   * the drawer, dialog or menu that contains the control.
   */
  private readonly onDocKey = (e: KeyboardEvent) => {
    if (e.key !== 'Escape' || !this.overlayRef?.hasAttached()) return;
    e.stopPropagation();
    this.hide();
  };

  constructor() {
    // Bộ nghe DOM thuần, không qua `host: { '(sự kiện)': … }`. Ứng dụng chạy không zone: mỗi bộ nghe do Angular dựng đánh dấu
    // view bẩn và hẹn một lượt tính lại cả cây, dù bộ nghe không đổi gì. `pointerover` của thân bảng bắn mỗi lần chuột
    // sang ô khác — lúc cuộn lưới 100 hàng, chuột đứng yên mà hàng trượt qua dưới nó, nên cứ vài khung lại tính lại
    // 100 hàng chỉ để bộ nghe thấy "không có ô bị cắt" (đo vết 2026-12-06, ADR-0146 quyết định 4). Mọi thứ bộ nghe làm
    // — mở, đóng lớp nổi, đặt `aria-describedby` — đã tự vẽ lại bằng `detectChanges` hay thao tác DOM trực tiếp.
    const nghe = new AbortController();
    const gan = <K extends keyof HTMLElementEventMap>(
      ten: K,
      viec: (e: HTMLElementEventMap[K]) => void,
    ): void => this.host.addEventListener(ten, viec, { signal: nghe.signal });
    gan('mouseenter', () => this.onMouseEnter());
    gan('mouseleave', () => this.scheduleHide());
    gan('pointerover', (e) => this.onPointerOver(e));
    // Focus shows synchronously, so aria-describedby is in place when the screen reader announces the control.
    gan('focusin', (e) => this.onFocusIn(e));
    gan('focusout', () => this.hide());
    // Như `(keydown.escape)` của Angular: đúng phím Escape, không kèm phím bổ trợ.
    gan('keydown', (e) => {
      if (e.key === 'Escape' && !e.altKey && !e.ctrlKey && !e.metaKey && !e.shiftKey) this.hide();
    });
    gan('click', () => this.hide());
    inject(DestroyRef).onDestroy(() => {
      nghe.abort();
      clearTimeout(this.timer);
      this.hide();
      this.overlayRef?.dispose();
    });
  }

  protected onMouseEnter() {
    if (!this.coreTooltipDelegate()) this.scheduleShow(() => this.show());
  }

  /** Delegated mode: pointer moved over a descendant. Mouse and pen only — touch has no hover. */
  protected onPointerOver(event: PointerEvent) {
    const selector = this.coreTooltipDelegate();
    if (!selector || event.pointerType === 'touch') return;
    const target = timODuocUyQuyen(event.target, this.host, selector);
    if (!target) {
      if (this.cell) this.scheduleHide();
      return;
    }
    if (target === this.cell) {
      if (this.overlayRef?.hasAttached()) clearTimeout(this.timer);
      return;
    }
    this.hide();
    this.cell = target;
    this.scheduleShow(() => this.showCell(target));
  }

  protected onFocusIn(event: FocusEvent) {
    const selector = this.coreTooltipDelegate();
    if (!selector) return this.show(event);
    const target = timODuocUyQuyen(event.target, this.host, selector);
    if (target) this.showCell(target, true);
  }

  protected scheduleShow(show: () => void) {
    clearTimeout(this.timer);
    // Only the pointer path waits, and only on devices that can hover; keyboard focus never goes through here.
    if (typeof matchMedia === 'function' && !matchMedia('(hover: hover)').matches) return;
    this.timer = setTimeout(show, this.coreTooltipDelay() ?? doTreHienLoiChu(TRE_HIEN_LUI_MS));
  }

  protected scheduleHide() {
    clearTimeout(this.timer);
    this.timer = setTimeout(() => this.hide(), TRE_DONG_MS);
  }

  /**
   * `event`: the `focusin` that opened it — its target (the host, or the control inside a wrapper host) is what the
   * screen reader announces, so the description goes there.
   */
  show(event?: Event) {
    const text = this.coreTooltip().trim();
    if (!text || this.coreTooltipDisabled()) return;
    this.open(text, this.host, event?.type === 'focusin');
    const target = this.focusTarget(event);
    if (text !== this.accessibleName(target)) this.addDescribedBy(target);
  }

  /** Delegated mode: show the shared panel on one descendant — only when its text is cut off. */
  private showCell(cell: HTMLElement, bangFocus = false) {
    if (this.coreTooltipDisabled() || !cell.isConnected || !biCat(cell)) return;
    const text = chuCuaO(cell);
    if (!text) return;
    this.cell = cell;
    this.open(text, cell, bangFocus);
  }

  /** `bangFocus`: mở do focus — cuộn kế tiếp là của chính lần focus (Tab tới phần tử dưới nếp gấp), không đóng vì nó. */
  private open(text: string, anchor: HTMLElement, bangFocus = false) {
    if (!this.overlayRef) {
      this.positionStrategy = this.overlay.position().flexibleConnectedTo(anchor).withPush(true);
      this.overlayRef = this.overlay.create({
        positionStrategy: this.positionStrategy,
        scrollStrategy: this.overlay.scrollStrategies.close(),
        panelClass: 'core-tooltip-pane',
      });
      // Chiến lược cuộn `close` của CDK gỡ panel mà không qua `hide()`: dọn `aria-describedby`, bộ nghe Escape, ghi nhớ.
      this.overlayRef.detachments().subscribe(() => this.hide());
      // Hoverable (WCAG 1.4.13): moving the pointer onto the tooltip keeps it open.
      this.overlayRef.overlayElement.addEventListener('mouseenter', () => clearTimeout(this.timer));
      this.overlayRef.overlayElement.addEventListener('mouseleave', () => this.scheduleHide());
    }
    this.positionStrategy!.setOrigin(anchor).withPositions(POSITIONS[this.coreTooltipPosition()]);
    if (CoreTooltip.dangHien !== this) CoreTooltip.dangHien?.hide();
    CoreTooltip.dangHien = this;
    if (!this.overlayRef.hasAttached()) {
      this.panelRef = this.overlayRef.attach(new ComponentPortal(CoreTooltipPanel));
      document.addEventListener('keydown', this.onDocKey, true);
    }
    this.datChienLuocCuon(bangFocus);
    const panel = this.panelRef!;
    panel.instance.id = this.id;
    panel.instance.text.set(text);
    // Render now: the id and text must exist before aria-describedby points at them.
    panel.changeDetectorRef.detectChanges();
    this.overlayRef.updatePosition();
  }

  /**
   * Mở bằng focus: `reposition` trong `NHUONG_CUON_MS` (cuộn do chính lần focus), rồi `close`. Mở bằng chuột: `close`
   * ngay. Đặt lại ở mỗi lần mở để lần mở sau không thừa chiến lược của lần trước.
   */
  private datChienLuocCuon(bangFocus: boolean) {
    clearTimeout(this.timerNhuongCuon);
    const chienLuoc = this.overlay.scrollStrategies;
    this.overlayRef!.updateScrollStrategy(bangFocus ? chienLuoc.reposition() : chienLuoc.close());
    if (!bangFocus) return;
    this.timerNhuongCuon = setTimeout(() => {
      if (this.overlayRef?.hasAttached()) this.overlayRef.updateScrollStrategy(chienLuoc.close());
    }, NHUONG_CUON_MS);
  }

  hide() {
    clearTimeout(this.timer);
    clearTimeout(this.timerNhuongCuon);
    this.cell = null;
    if (CoreTooltip.dangHien === this) CoreTooltip.dangHien = null;
    if (this.overlayRef?.hasAttached()) this.overlayRef.detach();
    document.removeEventListener('keydown', this.onDocKey, true);
    this.removeDescribedBy();
  }

  /** The focused element inside the host (focusin target, or the active element when shown by hover); else the host. */
  private focusTarget(event?: Event): HTMLElement {
    const el = event?.target ?? document.activeElement;
    return el instanceof HTMLElement && el !== this.host && this.host.contains(el) ? el : this.host;
  }

  private accessibleName(el: HTMLElement): string {
    return (el.getAttribute('aria-label') ?? el.textContent ?? '').replace(/\s+/g, ' ').trim();
  }

  private addDescribedBy(el: HTMLElement) {
    if (this.described && this.described !== el) this.removeDescribedBy();
    const ids = (el.getAttribute('aria-describedby') ?? '').split(' ').filter(Boolean);
    if (!ids.includes(this.id)) el.setAttribute('aria-describedby', [...ids, this.id].join(' '));
    this.described = el;
  }

  private removeDescribedBy() {
    const el = this.described ?? this.host;
    this.described = null;
    const ids = (el.getAttribute('aria-describedby') ?? '')
      .split(' ')
      .filter((x) => x && x !== this.id);
    if (ids.length) el.setAttribute('aria-describedby', ids.join(' '));
    else el.removeAttribute('aria-describedby');
  }
}
