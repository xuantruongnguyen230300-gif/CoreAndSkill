import {
  ChangeDetectionStrategy,
  Component,
  Directive,
  ViewEncapsulation,
  booleanAttribute,
  computed,
  input,
} from '@angular/core';

/** Spacing step — maps to semantic.space.gap.* (density-aware). */
export type CoreGap = 'none' | 'xs' | 'sm' | 'md' | 'lg' | 'xl';
export type CoreStackAlign = 'start' | 'center' | 'end' | 'stretch';
export type CoreInlineAlign = 'start' | 'center' | 'end' | 'baseline' | 'stretch';
export type CoreInlineJustify = 'start' | 'center' | 'end' | 'between';
export type CoreGridColumns = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 | 'auto';
export type CoreGridMinItem = 'sm' | 'md' | 'lg';
export type CoreSpanValue = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 | 'full';
/** Responsive span: keys are breakpoints of the grid's *own* width (container query), not the viewport. */
export interface CoreResponsiveSpan {
  base?: CoreSpanValue;
  sm?: CoreSpanValue;
  md?: CoreSpanValue;
  lg?: CoreSpanValue;
  xl?: CoreSpanValue;
}

/** Vertical flow with consistent, density-aware spacing. Replaces ad-hoc margins between siblings. */
@Component({
  selector: 'core-stack',
  template: '<ng-content />',
  styleUrl: './layout.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: {
    class: 'core-stack',
    '[attr.data-gap]': 'gap()',
    '[attr.data-align]': 'align()',
  },
})
export class CoreStack {
  /** Space between children. */
  readonly gap = input<CoreGap>('md');
  /** Cross-axis (horizontal) alignment of children. */
  readonly align = input<CoreStackAlign>('stretch');
}

/**
 * Takes the free height of its flex-column parent (the app-shell content area, an `core-stack`, another
 * `coreFill`, an `core-card fill`) and lays out its own children in a column. Chain it down to the one
 * region that should scroll — a table, a list — so the page fits the screen and only that region scrolls.
 */
@Directive({
  selector: '[coreFill]',
  host: { class: 'core-fill' },
})
export class CoreFill {}

/** Horizontal row that wraps: toolbars, tag lists, button groups. */
@Component({
  selector: 'core-inline',
  template: '<ng-content />',
  styleUrl: './layout.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: {
    class: 'core-inline',
    '[attr.data-gap]': 'gap()',
    '[attr.data-align]': 'align()',
    '[attr.data-justify]': 'justify()',
    '[attr.data-nowrap]': 'wrap() ? null : ""',
  },
})
export class CoreInline {
  /** Space between children (both axes when wrapping). */
  readonly gap = input<CoreGap>('sm');
  /** Vertical alignment of children. */
  readonly align = input<CoreInlineAlign>('center');
  /** Horizontal distribution; `between` pushes the first and last child to the edges. */
  readonly justify = input<CoreInlineJustify>('start');
  /** Wrap to the next line when space runs out. */
  readonly wrap = input(true, { transform: booleanAttribute });
}

/**
 * 12-column grid that responds to its **own width** (container query), so it lays out correctly
 * inside drawers, split panes and cards — not only at page level.
 */
@Component({
  selector: 'core-grid',
  template: '<div class="core-grid__track"><ng-content /></div>',
  styleUrl: './layout.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: {
    class: 'core-grid',
    '[attr.data-columns]': 'columns()',
    '[attr.data-min-item]': 'columns() === "auto" ? minItem() : null',
    '[attr.data-gap]': 'gap()',
    '[style.--_columns]': 'columns() === "auto" ? null : columns()',
  },
})
export class CoreGrid {
  /** Number of columns, or `auto` to fit as many `minItem`-wide columns as the width allows. */
  readonly columns = input<CoreGridColumns>(12);
  /** Minimum item width when `columns="auto"`. */
  readonly minItem = input<CoreGridMinItem>('md');
  /** `gutter` = 16/24/32px by grid width (page layout); other steps follow the density scale. */
  readonly gap = input<CoreGap | 'gutter'>('gutter');
}

/** How many grid columns an item spans — a number, `full`, or a responsive object. */
@Directive({
  selector: '[coreSpan]',
  host: {
    '[attr.data-span]': 'spans().base',
    '[attr.data-span-sm]': 'spans().sm',
    '[attr.data-span-md]': 'spans().md',
    '[attr.data-span-lg]': 'spans().lg',
    '[attr.data-span-xl]': 'spans().xl',
  },
})
export class CoreSpan {
  readonly coreSpan = input.required<CoreSpanValue | CoreResponsiveSpan>();
  protected readonly spans = computed(() => {
    const value = this.coreSpan();
    const s: CoreResponsiveSpan = typeof value === 'object' ? value : { base: value };
    return {
      base: s.base ?? null,
      sm: s.sm ?? null,
      md: s.md ?? null,
      lg: s.lg ?? null,
      xl: s.xl ?? null,
    };
  });
}
