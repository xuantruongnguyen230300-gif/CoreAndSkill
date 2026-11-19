import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  ViewEncapsulation,
  afterRenderEffect,
  booleanAttribute,
  input,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { CoreTooltip } from '../../tooltip/public-api';
import { CoreBreadcrumb, CoreBreadcrumbItem } from './breadcrumb';

/**
 * Page title area (Design/Components/PageHeader.md): breadcrumb, then one main row — back button (`[corePageBack]`),
 * title (h1), meta (`[corePageMeta]`, e.g. status tag), a one-line description that takes the rest of the row, and the
 * page's actions on the right (`[corePageActions]`: plain buttons, overflow, the one primary button last). No fill,
 * border, shadow or own padding: the page content area supplies the inline padding. Default content goes below (tabs).
 * The title takes programmatic focus (`focusTitle()`) when the app swaps views without a route change.
 */
@Component({
  selector: 'core-page-header',
  imports: [CoreBreadcrumb, CoreTooltip],
  template: `
    <div class="core-page-header__body">
      @if (breadcrumb().length) {
        <core-breadcrumb [items]="breadcrumb()" (navigate)="navigate.emit($event)" />
      }
      <div class="core-page-header__row">
        <div class="core-page-header__titles">
          <ng-content select="[corePageBack]" />
          @if (loading()) {
            <span class="core-page-header__title" data-loading aria-busy="true"></span>
          } @else {
            @switch (headingLevel()) {
              @case (2) {
                <h2 #heading class="core-page-header__title" tabindex="-1">{{ title() }}</h2>
              }
              @default {
                <h1 #heading class="core-page-header__title" tabindex="-1">{{ title() }}</h1>
              }
            }
          }
          <ng-content select="[corePageMeta]" />
        </div>
        @if (description(); as text) {
          <p
            #descriptionEl
            class="core-page-header__description"
            [coreTooltip]="text"
            [coreTooltipDisabled]="!cut()"
            [textContent]="text"
          ></p>
        }
        <div class="core-page-header__actions"><ng-content select="[corePageActions]" /></div>
      </div>
      <ng-content />
    </div>
  `,
  styleUrl: './page-header.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: {
    class: 'core-page-header',
    '[attr.title]': 'null',
  },
})
export class CorePageHeader {
  readonly title = input.required<string>();
  /** One sentence on the page's scope: one line beside the title, cut with "…" (full text in the tooltip); wraps when the content area is narrow. */
  readonly description = input<string | null>(null);
  readonly breadcrumb = input<readonly CoreBreadcrumbItem[]>([]);
  readonly headingLevel = input<1 | 2>(1);
  /**
   * The title is not known yet: the title line keeps the height of one line of the title, empty and `aria-busy`, with
   * no heading element. Breadcrumb, back button and actions render as usual.
   */
  readonly loading = input(false, { transform: booleanAttribute });
  /** Forwarded from the breadcrumb: the user activated a `navigable` item. */
  readonly navigate = output<CoreBreadcrumbItem>();

  private readonly heading = viewChild<ElementRef<HTMLElement>>('heading');
  private readonly descriptionEl = viewChild<ElementRef<HTMLElement>>('descriptionEl');
  /** `focusTitle()` was called before the title rendered. */
  private readonly focusRequest = signal<FocusOptions | null>(null);
  /** The description is cut by "…" right now: only then the tooltip shows the rest. */
  protected readonly cut = signal(false);

  constructor() {
    afterRenderEffect(() => {
      const heading = this.heading()?.nativeElement;
      const request = this.focusRequest();
      if (!heading || !request) return;
      heading.focus(request);
      this.focusRequest.set(null);
    });
    // Tooltip only when the text is really cut: measure after the description renders and whenever its box changes.
    afterRenderEffect((onCleanup) => {
      const el = this.descriptionEl()?.nativeElement;
      this.description();
      if (!el) {
        this.cut.set(false);
        return;
      }
      const measure = () => this.cut.set(el.scrollWidth > el.clientWidth);
      measure();
      if (typeof ResizeObserver === 'undefined') return;
      const observer = new ResizeObserver(measure);
      observer.observe(el);
      onCleanup(() => observer.disconnect());
    });
  }

  /**
   * Move focus to the title (it has `tabindex="-1"`, so Tab never stops there). Call after swapping views
   * without a route change (list → editor), inside `afterNextRender` so the new header is rendered.
   */
  focusTitle(options?: FocusOptions): void {
    const heading = this.heading()?.nativeElement;
    if (heading) heading.focus(options);
    else this.focusRequest.set(options ?? {});
  }
}
