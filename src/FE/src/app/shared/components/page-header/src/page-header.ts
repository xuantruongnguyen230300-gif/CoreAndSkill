import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  OnInit,
  TemplateRef,
  ViewContainerRef,
  ViewEncapsulation,
  afterRenderEffect,
  booleanAttribute,
  inject,
  input,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { CoreShellState, type CoreDauTrangMuc } from '../../app-shell/public-api';
import { CoreTooltip } from '../../tooltip/public-api';
import { CoreBreadcrumb, CoreBreadcrumbItem } from './breadcrumb';

/**
 * Page title area (Design/Components/PageHeader.md): breadcrumb, then one main row — back button (`[corePageBack]`),
 * title (h1), meta (`[corePageMeta]`, e.g. status tag), a one-line description that takes the rest of the row, and the
 * page's actions on the right (`[corePageActions]`: plain buttons, overflow, the one primary button last). No fill,
 * border, shadow or own padding: the page content area supplies the inline padding. Default content goes below (tabs).
 * The title takes programmatic focus (`focusTitle()`) when the app swaps views without a route change.
 *
 * ADR-0172 (project branch only): the main row is built ONCE, as exactly one embedded view (`#hang`), and sits in an
 * anchor (`#taiCho`) between the breadcrumb and the default content. A level-1 header inside a shell registers that view
 * with `CoreShellState`, which re-inserts the SAME view into the top bar's card from 600px; the header never moves it
 * itself. Two instances would be wrong: the projected buttons follow the instance built last, and destroying the first
 * would strip them from the DOM. Breadcrumb and default content never move.
 *
 * `ViewEncapsulation.None` (F55): the title row, description and actions hold content projected from the page; the row
 * also lives outside this element's DOM once it sits in the top bar (stylesheet header).
 */
@Component({
  selector: 'core-page-header',
  imports: [CoreBreadcrumb, CoreTooltip],
  template: `
    <div class="core-page-header__body">
      @if (breadcrumb().length) {
        <core-breadcrumb [items]="breadcrumb()" (navigate)="navigate.emit($event)" />
      }
      <ng-container #taiCho />
      <ng-content />
    </div>
    <ng-template #hang>
      <div class="core-page-header__row">
        <div class="core-page-header__titles">
          <ng-content select="[corePageBack]" />
          @if (loading()) {
            <span class="core-page-header__title" data-loading aria-busy="true"></span>
          } @else {
            @switch (headingLevel()) {
              @case (2) {
                <h2
                  #heading
                  class="core-page-header__title"
                  tabindex="-1"
                  [coreTooltip]="title()"
                  [coreTooltipDisabled]="!titleCut()"
                  [textContent]="title()"
                ></h2>
              }
              @default {
                <h1
                  #heading
                  class="core-page-header__title"
                  tabindex="-1"
                  [coreTooltip]="title()"
                  [coreTooltipDisabled]="!titleCut()"
                  [textContent]="title()"
                ></h1>
              }
            }
          }
          <ng-content select="[corePageMeta]" />
        </div>
        @if (description(); as text) {
          <p
            #descriptionEl
            class="core-page-header__description"
            [attr.data-an]="an() || null"
            [coreTooltip]="text"
            [coreTooltipDisabled]="!cut()"
          >
            <span class="core-page-header__description-text" [textContent]="text"></span>
          </p>
        }
        <div class="core-page-header__actions"><ng-content select="[corePageActions]" /></div>
      </div>
    </ng-template>
  `,
  styleUrl: './page-header.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: {
    class: 'core-page-header',
    '[attr.title]': 'null',
  },
})
export class CorePageHeader implements OnInit {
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
  private readonly taiCho = viewChild.required('taiCho', { read: ViewContainerRef });
  private readonly hang = viewChild.required<TemplateRef<unknown>>('hang');
  private readonly shell = inject(CoreShellState, { optional: true });
  private readonly huy = inject(DestroyRef);
  /** `focusTitle()` was called before the title rendered. */
  private readonly focusRequest = signal<FocusOptions | null>(null);
  /** The main row sits in the top bar's card right now — set by `CoreShellState`, which is the only thing that moves it. */
  protected readonly tren = signal(false);
  /** The description is cut by "…" right now: only then the tooltip shows the rest. */
  protected readonly cut = signal(false);
  /** The title is cut by "…" (top bar only, where it stays on one line): only then the tooltip shows the rest. */
  protected readonly titleCut = signal(false);
  /** On the top bar the description is visually hidden: less room than `--core-layout-item-min-sm` is left for it. */
  protected readonly an = signal(false);

  constructor() {
    afterRenderEffect(() => {
      const heading = this.heading()?.nativeElement;
      const request = this.focusRequest();
      if (!heading || !request) return;
      heading.focus(request);
      this.focusRequest.set(null);
    });
    // Tooltip only when the text is really cut: measure after the description renders and whenever its box changes. On the
    // top bar the description also yields to the title first and keeps a floor (`--core-layout-item-min-sm`): its text box
    // never gets narrower than the floor, so a box narrower than its text means the floor is not met — hide it visually
    // (clipped, still in the DOM for screen readers).
    afterRenderEffect((onCleanup) => {
      const el = this.descriptionEl()?.nativeElement;
      this.description();
      const tren = this.tren();
      if (!el) {
        this.cut.set(false);
        this.an.set(false);
        return;
      }
      const text = el.firstElementChild as HTMLElement | null;
      const measure = () => {
        this.cut.set(
          el.scrollWidth > el.clientWidth || (!!text && text.scrollWidth > text.clientWidth),
        );
        this.an.set(tren && !!text && text.offsetWidth > el.clientWidth);
      };
      measure();
      if (typeof ResizeObserver === 'undefined') return;
      const observer = new ResizeObserver(measure);
      observer.observe(el);
      onCleanup(() => observer.disconnect());
    });
    afterRenderEffect((onCleanup) => {
      const el = this.heading()?.nativeElement;
      this.title();
      const tren = this.tren();
      if (!el || !tren) {
        this.titleCut.set(false);
        return;
      }
      const measure = () => this.titleCut.set(el.scrollWidth > el.clientWidth);
      measure();
      if (typeof ResizeObserver === 'undefined') return;
      const observer = new ResizeObserver(measure);
      observer.observe(el);
      onCleanup(() => observer.disconnect());
    });
  }

  ngOnInit(): void {
    // Built once, placed before the first insert (never "draw in place, then move"): `focusTitle()` runs in
    // `afterNextRender`, and moving an element that has focus drops focus to `body`. The queries are static nodes of
    // this template, so they are resolved here.
    const taiCho = this.taiCho();
    const view = this.hang().createEmbeddedView(null);
    this.huy.onDestroy(() => {
      if (!view.destroyed) view.destroy();
    });
    const khung = this.shell;
    if (khung && this.headingLevel() === 1) {
      const muc: CoreDauTrangMuc = {
        view,
        taiCho,
        datViTri: (tren) => {
          // Attribute set by hand: a view that was just re-inserted elsewhere is not refreshed until the next change
          // detection, and the row's style (one line, centred) must follow the move at once.
          for (const nut of view.rootNodes) {
            if (nut instanceof HTMLElement) nut.toggleAttribute('data-topbar', tren);
          }
          this.tren.set(tren);
        },
      };
      khung.dangKyDauTrang(muc);
      this.huy.onDestroy(() => khung.huyDauTrang(muc));
    } else {
      taiCho.insert(view);
    }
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
