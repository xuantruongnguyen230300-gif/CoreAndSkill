import {
  ChangeDetectionStrategy,
  Component,
  ViewEncapsulation,
  booleanAttribute,
  computed,
  input,
} from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import { CoreIcon, CoreIconName } from '../../icon/public-api';

/** Chronological list: approval history, record changes, activity feed. */
@Component({
  selector: 'core-timeline',
  template: '<ng-content />',
  styleUrl: './timeline.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: { class: 'core-timeline', role: 'list' },
})
export class CoreTimeline {}

@Component({
  selector: 'core-timeline-item',
  imports: [CoreIcon, TranslatePipe],
  template: `
    <span class="core-timeline__marker" aria-hidden="true">
      @if (markerIcon(); as name) {
        <core-icon [name]="name" />
      }
    </span>
    <div class="core-timeline__content">
      <!-- The marker is decorative: a skipped step says so in visible text, before its title. -->
      <p class="core-timeline__title">
        @if (skipped()) {
          <span class="core-timeline__skipped">{{ 'chung.dongThoiGian.boQua' | translate }} </span>
        }
        <span class="core-timeline__name">{{ title() }}</span>
      </p>
      @if (time()) {
        <p class="core-timeline__time">
          @if (dateTime(); as iso) {
            <time [attr.datetime]="iso">{{ time() }}</time>
          } @else {
            {{ time() }}
          }
        </p>
      }
      <div class="core-timeline__body"><ng-content /></div>
    </div>
  `,
  styleUrl: './timeline.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: {
    class: 'core-timeline__item',
    role: 'listitem',
    '[attr.data-tone]': 'tone()',
    '[attr.data-skipped]': 'skipped() || null',
    '[attr.title]': 'null',
  },
})
export class CoreTimelineItem {
  readonly title = input.required<string>();
  /** Pre-formatted time, e.g. "14:32 · 15/10/2026". */
  readonly time = input<string | null>(null);
  /** Machine-readable ISO 8601 value: when set, `time` is wrapped in `<time datetime>`. */
  readonly dateTime = input<string | null>(null);
  /** Marker icon. A skipped step without one shows `player-skip-forward`. */
  readonly icon = input<CoreIconName | null>(null);
  readonly tone = input<'neutral' | 'success' | 'warning' | 'danger' | 'brand'>('neutral');
  /**
   * Step that was bypassed (condition not met, not applicable): dashed marker with a skip icon, muted text,
   * and the text "Bỏ qua:" (i18n key chung.dongThoiGian.boQua) read before the title. Overrides `tone`. Put the reason in `time` or the body.
   */
  readonly skipped = input(false, { transform: booleanAttribute });

  protected readonly markerIcon = computed<CoreIconName | null>(
    () => this.icon() ?? (this.skipped() ? 'media-forward' : null),
  );
}
