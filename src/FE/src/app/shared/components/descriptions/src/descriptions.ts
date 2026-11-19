import {
  ChangeDetectionStrategy,
  Component,
  ViewEncapsulation,
  booleanAttribute,
  input,
} from '@angular/core';

/**
 * Read-only label–value list for record details (native `dl`). Columns adapt to the list's own width.
 *
 *   <dl coreDescriptions>
 *     <div coreDescription label="Mã">KT-TH</div>
 *     <div coreDescription label="Mô tả" full>…</div>
 *     <div coreDescription label="Ghi chú" full multiline>{{ note }}</div>
 *   </dl>
 */
@Component({
  selector: 'dl[coreDescriptions]',
  template: '<ng-content />',
  styleUrl: './descriptions.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: { class: 'core-descriptions', '[attr.data-columns]': 'columns()' },
})
export class CoreDescriptions {
  /** `auto`: as many columns as fit (each at least `layout.item-min-sm`). */
  readonly columns = input<'auto' | 1 | 2 | 3>('auto');
}

/** One item: label (`dt`) above the projected value (`dd`). Must be a direct child of `dl[coreDescriptions]`. */
@Component({
  selector: 'div[coreDescription]',
  template: `
    <dt class="core-descriptions__label">{{ label() }}</dt>
    <dd class="core-descriptions__value"><ng-content /></dd>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: {
    class: 'core-descriptions__item',
    '[attr.data-full]': 'full() || null',
    '[attr.data-multiline]': 'multiline() || null',
  },
})
export class CoreDescription {
  readonly label = input.required<string>();
  /** Span the whole row (description, reason, long notes). */
  readonly full = input(false, { transform: booleanAttribute });
  /** Keep the line breaks typed into the value (`white-space: pre-line`) — notes, multi-line reasons. */
  readonly multiline = input(false, { transform: booleanAttribute });
}
