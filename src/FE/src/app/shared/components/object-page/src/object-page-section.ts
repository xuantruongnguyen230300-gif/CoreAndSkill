import {
  ChangeDetectionStrategy,
  Component,
  TemplateRef,
  ViewEncapsulation,
  booleanAttribute,
  input,
  viewChild,
} from '@angular/core';

/**
 * One part of an object page: an `h2` title, optional actions on the title row (`[coreSectionActions]`) and content.
 * Rendered by `core-object-page` as a named `section` with this `id` (anchor target); not placed in the DOM by itself.
 */
@Component({
  selector: 'core-object-page-section',
  template: `
    <ng-template #actions><ng-content select="[coreSectionActions]" /></ng-template>
    <ng-template #content><ng-content /></ng-template>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  // The host is never attached; keep its static id/title attributes from turning into duplicates or tooltips.
  host: { '[attr.id]': 'null', '[attr.title]': 'null' },
})
export class CoreObjectPageSection {
  /** Id of the rendered `section`: anchor target and deep-link fragment. Unique in the document. */
  readonly id = input.required<string>();
  /** Section title (`h2`), also the anchor / tab label. */
  readonly title = input.required<string>();
  /** Count next to the tab label ("Hợp đồng (3)"), tabs mode only. For numbers that need attention. */
  readonly count = input<number | string>();
  /** The section is loading: `aria-busy="true"` on the section. Place skeletons in its content. */
  readonly busy = input(false, { transform: booleanAttribute });
  readonly actions = viewChild.required<TemplateRef<unknown>>('actions');
  readonly content = viewChild.required<TemplateRef<unknown>>('content');
}

/** A block inside a section: optional `h3` title with actions (`[coreSubsectionActions]`) on the same row, then content. */
@Component({
  selector: 'core-object-page-subsection',
  template: `
    <div class="core-object-page-subsection__head">
      @if (title()) {
        <h3 class="core-object-page-subsection__title">{{ title() }}</h3>
      }
      <div class="core-object-page-subsection__actions">
        <ng-content select="[coreSubsectionActions]" />
      </div>
    </div>
    <ng-content />
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: { class: 'core-object-page-subsection', '[attr.title]': 'null' },
})
export class CoreObjectPageSubsection {
  /** Block title (`h3`). Leave empty when the section has only this block (the section title already names it). */
  readonly title = input<string>();
}
