import {
  ChangeDetectionStrategy,
  Component,
  Directive,
  ViewEncapsulation,
  booleanAttribute,
  computed,
  input,
  output,
} from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import { CoreButton } from '../../button/public-api';
import { CoreTooltip } from '../../tooltip/public-api';
import { CoreIcon } from '../../icon/public-api';

export type CoreAlertTone = 'info' | 'success' | 'warning' | 'danger';

const ICONS = {
  info: 'information',
  success: 'sys-enter-2',
  warning: 'alert',
  danger: 'error',
} as const;

/**
 * In-page message: the result of an action ("Đã xoá 3 chức danh." + "Hoàn tác"), a page-level error, or a standing
 * note. Has no role of its own: messages that appear after an action go inside a `[coreLiveRegion]` that is
 * already on the page, so screen readers announce them.
 */
@Component({
  selector: 'core-alert',
  imports: [CoreButton, CoreIcon, CoreTooltip, TranslatePipe],
  template: `
    <core-icon class="core-alert__icon" [name]="icon()" />
    <div class="core-alert__content">
      @if (title()) {
        <p class="core-alert__title">{{ title() }}</p>
      }
      <div class="core-alert__message"><ng-content /></div>
    </div>
    <div class="core-alert__actions"><ng-content select="[coreAlertActions]" /></div>
    @if (dismissible()) {
      <button
        class="core-alert__close"
        coreIconButton
        size="sm"
        variant="ghost"
        type="button"
        [attr.aria-label]="'chung.thongBao.dong' | translate"
        [coreTooltip]="'chung.thongBao.dong' | translate"
        (click)="dismissed.emit()"
      >
        <core-icon name="decline" />
      </button>
    }
  `,
  styleUrl: './alert.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  // The title input must not leave a native title attribute (browser tooltip over the whole alert).
  host: { class: 'core-alert', '[attr.data-tone]': 'tone()', '[attr.title]': 'null' },
})
export class CoreAlert {
  readonly tone = input<CoreAlertTone>('info');
  readonly title = input<string>();
  /** Show a close button; remove the alert on `dismissed`. */
  readonly dismissible = input(false, { transform: booleanAttribute });
  readonly dismissed = output<void>();

  protected readonly icon = computed(() => ICONS[this.tone()]);
}

/**
 * A region that is always on the page, so messages inserted into it later are announced:
 * `polite` (default) → `role="status"`, `assertive` → `role="alert"` (errors that need attention now).
 * When empty it takes no room but stays in the accessibility tree (styles in `styles/core.css`).
 */
@Directive({
  selector: '[coreLiveRegion]',
  host: {
    class: 'core-live-region',
    '[attr.role]': "coreLiveRegion() === 'assertive' ? 'alert' : 'status'",
  },
})
export class CoreLiveRegion {
  readonly coreLiveRegion = input<'polite' | 'assertive' | ''>('polite');
}
