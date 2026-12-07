import { NgTemplateOutlet } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  ViewEncapsulation,
  afterNextRender,
  booleanAttribute,
  computed,
  inject,
  input,
  isDevMode,
  model,
} from '@angular/core';

/** Emphasis level — Design/Components/Button.md. */
export type CoreButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger';
/** Two control sizes: md 32, sm 28 (ADR-0143). */
export type CoreButtonSize = 'sm' | 'md';
export type CoreButtonType = 'button' | 'submit' | 'reset';

/**
 * Button — native `<button>` or `<a>` with CORE styling and safe defaults.
 *
 * - `disabled` uses `aria-disabled`, so the button stays focusable and can explain *why* it is disabled.
 * - `disabled` / `loading` block activation before any consumer `(click)` listener runs.
 * - `type` defaults to `button`, so it never submits a form by accident.
 * - `coreIconButton` renders a square, icon-only button — it must have an `aria-label`, and the place of use adds
 *   `coreTooltip` with the same text (Button.md *Cần chốt* 7); dev mode warns when either is missing.
 * - `pressed` (true/false) turns a secondary/ghost button into a toggle button (`aria-pressed`).
 */
@Component({
  selector: 'button[coreButton], a[coreButton], button[coreIconButton], a[coreIconButton]',
  exportAs: 'coreButton',
  // Nút chỉ-icon KHÔNG bọc nội dung: nó chỉ có icon, ẩn lúc `loading` bằng CSS (`> :not(.core-button__spinner)`), nên một
  // `<span>` bọc mỗi nút là phần tử thừa — nhân với số hàng của lưới (ADR-0146 quyết định 2). Nút có chữ vẫn bọc để ẩn
  // chữ trần bằng `opacity` mà còn trong cây truy cập. Chỉ MỘT `<ng-content />` (Angular chiếu nội dung vào `<ng-content />`
  // CUỐI CÙNG theo thứ tự mẫu, bỏ các cái trước), đặt trong `<ng-template>` rồi dựng ở nhánh của `iconOnly` — cố định từ
  // lúc dựng, nên không có lúc nào nội dung phải đổi nhánh.
  imports: [NgTemplateOutlet],
  template: `
    <ng-template #noiDung><ng-content /></ng-template>
    @if (loading()) {
      <span class="core-button__spinner" aria-hidden="true" data-core-loop></span>
    }
    @if (iconOnly) {
      <ng-container [ngTemplateOutlet]="noiDung" />
    } @else {
      <span class="core-button__content"><ng-container [ngTemplateOutlet]="noiDung" /></span>
    }
  `,
  styleUrl: './button.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: {
    class: 'core-button',
    '[attr.data-variant]': 'variant()',
    '[attr.data-size]': 'size()',
    '[attr.data-loading]': 'loading() || null',
    '[attr.data-icon-only]': 'iconOnly || null',
    '[attr.aria-disabled]': 'inactive() || null',
    '[attr.aria-busy]': 'loading() || null',
    '[attr.type]': 'isNativeButton ? type() : null',
    '[attr.aria-pressed]': 'isToggle() ? pressed() : null',
    '[attr.data-pressed]': 'isToggle() && pressed() ? "" : null',
    '(click)': 'togglePressed()',
    // A static `disabled` attribute would stay on the DOM and make the native button unfocusable.
    '[attr.disabled]': 'null',
  },
})
export class CoreButton {
  private readonly host: HTMLButtonElement | HTMLAnchorElement = inject(ElementRef).nativeElement;
  protected readonly isNativeButton = this.host.tagName === 'BUTTON';
  protected readonly iconOnly = this.host.hasAttribute('coreiconbutton');

  /** Emphasis: at most one `primary` per region. */
  readonly variant = input<CoreButtonVariant>('secondary');
  /** sm | md — height follows the control size tokens. */
  readonly size = input<CoreButtonSize>('md');
  /** Blocks activation but keeps focus (aria-disabled). Explain the reason next to the button. */
  readonly disabled = input(false, { transform: booleanAttribute });
  /** Shows a spinner, sets aria-busy and blocks activation while keeping the width. */
  readonly loading = input(false, { transform: booleanAttribute });
  /** Native button type; ignored on anchors. */
  readonly type = input<CoreButtonType>('button');
  /**
   * Toggle button: true/false makes it a toggle (aria-pressed) that flips on click; undefined = ordinary button.
   * Only secondary and ghost, only on `<button>`. Two-way: `[(pressed)]`.
   */
  readonly pressed = model<boolean | undefined>(undefined);

  /** True while the button must not activate. */
  protected readonly inactive = computed(() => this.disabled() || this.loading());
  /** A toggle button: `pressed` is set and the host is a native button (links cannot be pressed). */
  protected readonly isToggle = computed(() => this.isNativeButton && this.pressed() !== undefined);

  constructor() {
    // A capture listener on the target runs before the consumer's (click) listeners on the same element.
    const block = (event: Event) => {
      if (!this.inactive()) return;
      event.preventDefault();
      event.stopImmediatePropagation();
    };
    this.host.addEventListener('click', block, { capture: true });
    inject(DestroyRef).onDestroy(() =>
      this.host.removeEventListener('click', block, { capture: true }),
    );

    if (isDevMode()) {
      afterNextRender(() => {
        if (
          this.pressed() !== undefined &&
          (this.variant() === 'primary' || this.variant() === 'danger')
        ) {
          console.warn(
            '[coreButton] toggle buttons (pressed) are secondary or ghost only (SPEC §4).',
            this.host,
          );
        }
      });
    }

    if (this.iconOnly && isDevMode()) {
      afterNextRender(() => {
        if (!this.host.getAttribute('aria-label') && !this.host.getAttribute('aria-labelledby')) {
          console.warn(
            '[coreIconButton] icon-only button needs aria-label (WCAG 4.1.2).',
            this.host,
          );
        }
        // Tooltip directive marks its host; Button does not depend on Tooltip, so it reads the mark from the DOM.
        if (!this.host.hasAttribute('data-core-tooltip')) {
          console.warn(
            '[coreIconButton] icon-only button needs coreTooltip with the same text as aria-label (Button.md).',
            this.host,
          );
        }
      });
    }
  }

  /** Runs after the capture blocker above, so a disabled/loading toggle never flips. */
  protected togglePressed() {
    if (this.isToggle() && !this.inactive()) this.pressed.set(!this.pressed());
  }
}
