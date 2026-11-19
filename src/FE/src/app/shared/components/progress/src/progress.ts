import {
  ChangeDetectionStrategy,
  Component,
  ViewEncapsulation,
  computed,
  isDevMode,
  input,
  numberAttribute,
} from '@angular/core';

/**
 * Determinate progress (completion rate, quota used) — Design/Components/Progress.md. Always has an accessible label;
 * the number beside the bar is the page's job, colour (`tone`) is never the only channel.
 */
@Component({
  selector: 'core-progress',
  template: `<span class="core-progress__fill" [style.--_ratio]="ratio()"></span>`,
  styleUrl: './progress.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: {
    class: 'core-progress',
    role: 'progressbar',
    'aria-valuemin': '0',
    '[attr.aria-valuemax]': 'effectiveMax()',
    '[attr.aria-valuenow]': 'now()',
    '[attr.aria-valuetext]': 'valueText() || null',
    '[attr.aria-label]': 'label()',
    '[attr.data-tone]': 'tone()',
  },
})
export class CoreProgress {
  /** Reached value, clamped to 0..`max`. `0` is an empty track and is valid. */
  readonly value = input(0, { transform: numberAttribute });
  /** Total, greater than 0 (otherwise 100 — with a warning in dev). With 100, `value` is a percentage. */
  readonly max = input(100, { transform: numberAttribute });
  /** Name of the quantity measured: "Tỉ lệ nộp hồ sơ". Required — a bar without a name does not say what it measures. */
  readonly label = input.required<string>();
  /** Spoken value, e.g. "92 trên 100 hồ sơ". `null`: only `aria-valuenow` is read. */
  readonly valueText = input<string | null | undefined>(null);
  readonly tone = input<'brand' | 'success' | 'warning' | 'danger'>('brand');

  protected readonly effectiveMax = computed(() => {
    const max = this.max();
    if (Number.isFinite(max) && max > 0) return max;
    if (isDevMode())
      console.warn(
        `core-progress "${this.label()}": max must be greater than 0 (got ${max}); using 100.`,
      );
    return 100;
  });
  private readonly clamped = computed(() =>
    Math.max(0, Math.min(this.effectiveMax(), Number(this.value()) || 0)),
  );
  protected readonly now = computed(() => Math.round(this.clamped()));
  /** Share of the track that is filled, 0..1 (the unrounded value, so the bar is smooth for a fractional `value`). */
  protected readonly ratio = computed(() => this.clamped() / this.effectiveMax());
}
