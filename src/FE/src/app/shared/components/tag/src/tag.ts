import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  ViewEncapsulation,
  afterNextRender,
  booleanAttribute,
  computed,
  inject,
  input,
  isDevMode,
  numberAttribute,
} from '@angular/core';
import { CoreIcon, CoreIconName } from '../../icon/public-api';

/** Status tone: none (default), info, success, warning, danger. */
export type CoreTone = 'none' | 'info' | 'success' | 'warning' | 'danger';

/** Default icon of each tone (the status icons of alerts and dialogs); `none` has no icon. */
const TONE_ICON: Record<CoreTone, CoreIconName | null> = {
  none: null,
  info: 'information',
  success: 'sys-enter-2',
  warning: 'alert',
  danger: 'error',
};

/**
 * Status label: a pill with a light fill of the tone, text and a leading icon. Status is never colour-only: the text
 * says it, the icon repeats it. Long labels wrap inside the pill. Not interactive: no focus, no tabindex.
 */
@Component({
  selector: 'core-tag',
  imports: [CoreIcon],
  template: `
    @if (iconName(); as name) {
      <core-icon [name]="name" />
    }
    <span class="core-tag__label"><ng-content /></span>
  `,
  styleUrl: './tag.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: {
    class: 'core-tag',
    '[attr.data-tone]': 'tone()',
    '[attr.data-inverted]': 'inverted() || null',
  },
})
export class CoreTag {
  readonly tone = input<CoreTone>('none');
  /** Kept for the API of detail pages; drawn like a plain tag until a solid design is approved (Tag.md). */
  readonly inverted = input(false, { transform: booleanAttribute });
  /** `undefined`: the default icon of the tone; `null`: no icon; a name: that icon. */
  readonly icon = input<CoreIconName | null | undefined>(undefined);
  protected readonly iconName = computed(() => {
    const icon = this.icon();
    return icon === undefined ? TONE_ICON[this.tone()] : icon;
  });
}

/**
 * Count badge (notifications, pending items). Use `label` to give the number context for screen readers.
 */
@Component({
  selector: 'core-badge',
  template: `
    @if (!dot()) {
      <span [attr.aria-hidden]="label() ? 'true' : null">{{ display() }}</span>
    }
    @if (label()) {
      <span class="core-visually-hidden">{{ label() }}</span>
    }
  `,
  styleUrl: './tag.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: {
    class: 'core-badge',
    '[attr.data-tone]': 'tone()',
    '[attr.data-dot]': 'dot() || null',
  },
})
export class CoreBadge {
  readonly value = input<number | string>();
  /** Numbers above this show as "99+". */
  readonly max = input(99, { transform: numberAttribute });
  readonly tone = input<'danger' | 'neutral' | 'brand'>('neutral');
  /** Dot only, no number. */
  readonly dot = input(false, { transform: booleanAttribute });
  /** Screen-reader text, e.g. "12 đơn chờ duyệt". */
  readonly label = input<string>();
  protected readonly display = computed(() => {
    const v = this.value();
    return typeof v === 'number' && v > this.max() ? `${this.max()}+` : (v ?? '');
  });

  constructor() {
    const host: HTMLElement = inject(ElementRef).nativeElement;
    if (isDevMode()) {
      afterNextRender(() => {
        // Fine when a labelled parent already says it, e.g. a bell button named "Thông báo, 3 chưa đọc".
        if (
          this.dot() &&
          !this.label() &&
          !host.parentElement?.closest('[aria-label], [aria-labelledby]')
        ) {
          console.warn(
            '[core-badge] dot badge has no text for screen readers — add label="…" (WCAG 1.1.1).',
          );
        }
      });
    }
  }
}
