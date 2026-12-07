import { FocusTrap, FocusTrapFactory } from '@angular/cdk/a11y';
import { ConnectedPosition, Overlay, OverlayRef } from '@angular/cdk/overlay';
import { TemplatePortal } from '@angular/cdk/portal';
import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  Directive,
  ElementRef,
  TemplateRef,
  ViewContainerRef,
  ViewEncapsulation,
  inject,
  input,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { Subscription } from 'rxjs';

import { chieuRaLopNoi, giuKheCach, goBanDangRa, themPhia } from '../../chuyen-dong-lop-noi';

/** Preferred side of the trigger; the panel flips to the opposite side when there is no room. */
export type CorePopoverPosition = 'bottom' | 'top' | 'start' | 'end';

export interface CorePopoverCloseOptions {
  /** Move focus back to the trigger (default). `false` when the content moves focus elsewhere (e.g. to a field). */
  restoreFocus?: boolean;
}

const below = (x: 'start' | 'end'): ConnectedPosition => ({
  originX: x,
  originY: 'bottom',
  overlayX: x,
  overlayY: 'top',
  panelClass: 'core-popover-pane--below',
});
const above = (x: 'start' | 'end'): ConnectedPosition => ({
  originX: x,
  originY: 'top',
  overlayX: x,
  overlayY: 'bottom',
  panelClass: 'core-popover-pane--above',
});
const after: ConnectedPosition = {
  originX: 'end',
  originY: 'top',
  overlayX: 'start',
  overlayY: 'top',
  panelClass: 'core-popover-pane--end',
};
const before: ConnectedPosition = {
  originX: 'start',
  originY: 'top',
  overlayX: 'end',
  overlayY: 'top',
  panelClass: 'core-popover-pane--start',
};

// `themPhia`: lớp phía neo cho hướng trượt của chiều vào (DESIGN.md §7 *Lớp nổi neo*).
const POSITIONS: Record<CorePopoverPosition, ConnectedPosition[]> = {
  bottom: themPhia([below('start'), below('end'), above('start'), above('end')]),
  top: themPhia([above('start'), above('end'), below('start'), below('end')]),
  end: themPhia([after, before, below('start'), above('start')]),
  start: themPhia([before, after, below('end'), above('end')]),
};

let nextId = 0;

/** Phần tử Tab dừng được: không `disabled`, không `tabindex="-1"`. */
const TAB_DUOC =
  ':is(a[href], button, input:not([type="hidden"]), select, textarea, [tabindex]):not([disabled], [tabindex="-1"])';

/**
 * Panel content of a popover: optional title (names the dialog), body, optional footer (`[corePopoverFooter]`).
 * Opened next to a button by `[corePopoverTriggerFor]`; nothing renders in place.
 *
 *   <button coreButton [corePopoverTriggerFor]="card">Nguyễn Thị Ngọc Diệp</button>
 *   <core-popover #card title="Nguyễn Thị Ngọc Diệp">…</core-popover>
 */
@Component({
  selector: 'core-popover',
  exportAs: 'corePopover',
  template: `
    <ng-template #panel>
      <div
        class="core-popover"
        data-core-fade
        role="dialog"
        tabindex="-1"
        (animate.leave)="chieuRa($event)"
        [id]="id"
        [attr.aria-labelledby]="title() ? titleId : null"
        [attr.aria-label]="title() ? null : label() || null"
      >
        @if (title()) {
          <div class="core-popover__header">
            <h2 class="core-popover__title" [id]="titleId">{{ title() }}</h2>
          </div>
        }
        <div class="core-popover__body"><ng-content /></div>
        <div class="core-popover__footer"><ng-content select="[corePopoverFooter]" /></div>
      </div>
    </ng-template>
  `,
  styleUrl: './popover.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  // The title input must not leave a native title attribute on the (empty) host.
  host: { class: 'core-popover-host', '[attr.title]': 'null' },
})
export class CorePopover {
  /** Visible title (`h2`); also the accessible name of the panel. */
  readonly title = input<string>();
  /** Accessible name when there is no title (required then). */
  readonly label = input<string>();
  /** The panel has opened. */
  readonly opened = output<void>();
  /** The panel has closed, by any means. */
  readonly closed = output<void>();

  readonly id = `core-popover-${nextId++}`;
  /** Chiều ra: popover đóng bằng `detach()` nên `animate.leave` giữ panel tới hết hoạt cảnh (ADR-0173 qđ 4.1). */
  protected readonly chieuRa = chieuRaLopNoi;
  protected readonly titleId = `${this.id}-title`;
  /** @internal */
  readonly template = viewChild.required<TemplateRef<unknown>>('panel');
  /** @internal The trigger that currently shows this popover. */
  trigger: CorePopoverTrigger | null = null;

  /** Close from inside, e.g. after choosing an item. */
  close(options?: CorePopoverCloseOptions) {
    this.trigger?.close(options);
  }
}

/**
 * Opens an `core-popover` next to a native button (WAI-ARIA dialog, non-modal): click / Enter / Space toggle it,
 * focus moves to the first focusable element and Tab cycles inside; Escape, a click outside or the trigger
 * close it and focus returns to the trigger.
 */
@Directive({
  selector: '[corePopoverTriggerFor]',
  exportAs: 'corePopoverTrigger',
  host: {
    'aria-haspopup': 'dialog',
    '[attr.aria-expanded]': 'isOpen()',
    '[attr.aria-controls]': 'isOpen() ? corePopoverTriggerFor().id : null',
    '(click)': 'toggle()',
  },
})
export class CorePopoverTrigger {
  private readonly overlay = inject(Overlay);
  private readonly focusTrapFactory = inject(FocusTrapFactory);
  private readonly vcr = inject(ViewContainerRef);
  private readonly host: HTMLElement = inject(ElementRef).nativeElement;

  /** The popover to open. */
  readonly corePopoverTriggerFor = input.required<CorePopover>();
  /** Preferred side; flips when there is no room. `top` for triggers near the bottom of the screen. */
  readonly corePopoverPosition = input<CorePopoverPosition>('bottom');

  /** The panel is open. */
  readonly isOpen = signal(false);

  private overlayRef: OverlayRef | null = null;
  private focusTrap: FocusTrap | null = null;
  private subscriptions = new Subscription();

  constructor() {
    inject(DestroyRef).onDestroy(() => {
      this.close({ restoreFocus: false });
      // Chủ bị huỷ: gỡ ngay, không chiều ra. `close()` chỉ `detach()` — pane sống để lần mở sau dùng lại.
      this.overlayRef?.dispose();
      this.overlayRef = null;
    });
  }

  toggle() {
    // Nút khoá bằng `aria-disabled` không mở (nút `disabled` thật không bắn click).
    if (!this.isOpen() && this.host.getAttribute('aria-disabled') === 'true') return;
    if (this.isOpen()) this.close();
    else this.open();
  }

  open() {
    if (this.isOpen()) return;
    const popover = this.corePopoverTriggerFor();
    popover.trigger?.close({ restoreFocus: false });
    // Giữ `OverlayRef` tới khi chủ bị huỷ (như menu CDK): `detach()` để pane sống tới khi panel đang ra rời DOM.
    const strategy = this.overlay
      .position()
      .flexibleConnectedTo(this.host)
      .withPush(true)
      .withPositions(POSITIONS[this.corePopoverPosition()])
      // Gốc phóng theo phía neo, kể cả khi lật (DESIGN.md §7).
      .withTransformOriginOn('.core-popover');
    const ref =
      this.overlayRef ??
      this.overlay.create({
        positionStrategy: strategy,
        scrollStrategy: this.overlay.scrollStrategies.reposition(),
        panelClass: 'core-popover-pane',
      });
    if (this.overlayRef) ref.updatePositionStrategy(strategy);
    this.overlayRef = ref;
    popover.trigger = this;
    // Mở lại lúc bản cũ còn đang ra: gỡ bản cũ ngay — một lớp nổi neo một lúc.
    goBanDangRa(ref.overlayElement);
    const view = ref.attach(new TemplatePortal(popover.template(), this.vcr));
    // Render now: ids, title and aria-* must be in place before focus moves into the panel.
    view.detectChanges();
    this.isOpen.set(true);

    const panel = ref.overlayElement.querySelector<HTMLElement>('.core-popover')!;
    this.focusTrap = this.focusTrapFactory.create(panel);
    if (!this.focusTrap.focusInitialElement()) panel.focus();

    // The CDK sends keydown to the top-most overlay only: Escape in a popover inside a drawer closes the popover.
    this.subscriptions.add(
      ref.keydownEvents().subscribe((event) => {
        // No tabbable element inside: the focus trap has nothing to cycle and Tab would leave the panel (to the top
        // of the page, the panel being last in `body`) while it stays open. Tab and Shift+Tab keep focus on the panel.
        if (
          event.key === 'Tab' &&
          panel.contains(document.activeElement) &&
          !this.hasTabbable(panel)
        ) {
          event.preventDefault();
          panel.focus();
          return;
        }
        if (
          event.key !== 'Escape' ||
          event.altKey ||
          event.ctrlKey ||
          event.metaKey ||
          event.shiftKey
        )
          return;
        event.preventDefault();
        this.close();
      }),
    );
    this.subscriptions.add(
      ref.outsidePointerEvents().subscribe((event) => {
        // The trigger toggles on its own click.
        if (this.host.contains(event.target as Node)) return;
        // Focus moved to the control that was clicked: leave it there. Otherwise give it back to the trigger.
        const active = document.activeElement;
        this.close({ restoreFocus: !active || active === document.body || panel.contains(active) });
      }),
    );
    popover.opened.emit();
  }

  private hasTabbable(panel: HTMLElement): boolean {
    return [...panel.querySelectorAll<HTMLElement>(TAB_DUOC)].some(
      (el) => el.checkVisibility?.() ?? true,
    );
  }

  close(options: CorePopoverCloseOptions = {}) {
    const ref = this.overlayRef;
    if (!ref || !this.isOpen()) return;
    const popover = this.corePopoverTriggerFor();
    this.subscriptions.unsubscribe();
    this.subscriptions = new Subscription();
    this.focusTrap?.destroy();
    this.focusTrap = null;
    // CDK `detach()` xoá lớp phía khỏi pane ngay — lề của panel (khe với nút neo) phải được giữ cho tới hết chiều ra.
    giuKheCach(ref.overlayElement.querySelector<HTMLElement>('.core-popover'));
    ref.detach();
    if (popover.trigger === this) popover.trigger = null;
    this.isOpen.set(false);
    if (options.restoreFocus !== false) this.host.focus();
    popover.closed.emit();
  }
}
