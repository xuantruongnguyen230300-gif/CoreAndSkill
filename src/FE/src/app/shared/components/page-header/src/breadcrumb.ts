import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  ViewEncapsulation,
  afterNextRender,
  afterRenderEffect,
  computed,
  inject,
  input,
  output,
  signal,
  untracked,
  viewChild,
} from '@angular/core';
import { QueryParamsHandling, RouterLink } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';
import { CoreIcon } from '../../icon/public-api';
import { CoreMenu, CoreMenuItem, CoreMenuTrigger } from '../../menu/public-api';
import { CoreTooltip } from '../../tooltip/public-api';

export interface CoreBreadcrumbItem {
  label: string;
  /** Router path; the last item is the current page and is never a link. */
  link?: string;
  /**
   * What the link does with the current query (`queryParamsHandling` of `routerLink`): a detail page opened from a
   * filtered list passes `'preserve'`, so its parent item goes back to the same filtered list.
   */
  queryParamsHandling?: QueryParamsHandling;
  /**
   * No router (the app swaps views itself): rendered as a link-styled button that emits `navigate` with this item.
   * Ignored when `link` is set, and on the last item.
   */
  navigable?: boolean;
}

/** Location in the hierarchy (pages two levels deep or more). One line: the first items go into a drop-down when it does not fit. */
@Component({
  selector: 'core-breadcrumb',
  imports: [
    RouterLink,
    CoreIcon,
    CoreMenu,
    CoreMenuItem,
    CoreMenuTrigger,
    CoreTooltip,
    TranslatePipe,
  ],
  template: `
    @let moreName = moreLabel() ?? ('chung.duongDan.them' | translate);
    <nav [attr.aria-label]="label() ?? ('chung.duongDan.nhan' | translate)">
      <ol #list class="core-breadcrumb__list">
        @if (hidden()) {
          <li class="core-breadcrumb__more">
            <button
              type="button"
              class="core-breadcrumb__link core-breadcrumb__more-button"
              [attr.aria-label]="moreName"
              [coreTooltip]="moreName"
              [coreMenuTriggerFor]="more"
            >
              <core-icon name="slim-arrow-down" />
            </button>
            <span class="core-breadcrumb__sep" aria-hidden="true">/</span>
          </li>
        }
        @for (item of items(); track $index; let last = $last, i = $index) {
          <li class="core-breadcrumb__item" [attr.data-collapsed]="i < hidden() ? '' : null">
            @if (last) {
              <span class="core-breadcrumb__current" aria-current="page">{{ item.label }}</span>
            } @else if (item.link) {
              <a
                class="core-breadcrumb__link"
                [routerLink]="item.link"
                [queryParamsHandling]="item.queryParamsHandling ?? null"
                >{{ item.label }}</a
              >
            } @else if (item.navigable) {
              <button type="button" class="core-breadcrumb__link" (click)="navigate.emit(item)">
                {{ item.label }}
              </button>
            } @else {
              <span class="core-breadcrumb__text">{{ item.label }}</span>
            }
            @if (!last) {
              <span class="core-breadcrumb__sep" aria-hidden="true">/</span>
            }
          </li>
        }
      </ol>
    </nav>
    <ng-template #more>
      <div coreMenu class="core-breadcrumb__menu">
        @for (item of overflow(); track $index) {
          @if (item.link) {
            <a
              coreMenuItem
              [routerLink]="item.link"
              [queryParamsHandling]="item.queryParamsHandling ?? null"
              >{{ item.label }}</a
            >
          } @else if (item.navigable) {
            <button coreMenuItem type="button" (triggered)="navigate.emit(item)">
              {{ item.label }}
            </button>
          } @else {
            <div coreMenuItem [disabled]="true">{{ item.label }}</div>
          }
        }
      </div>
    </ng-template>
  `,
  styleUrl: './breadcrumb.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: { class: 'core-breadcrumb' },
})
export class CoreBreadcrumb {
  readonly items = input.required<readonly CoreBreadcrumbItem[]>();
  /** Landmark name; `null` reads the key `chung.duongDan.nhan`. */
  readonly label = input<string | null>(null);
  /** Name and tooltip of the drop-down that holds the first items; `null` reads the key `chung.duongDan.them`. */
  readonly moreLabel = input<string | null>(null);
  /** The user activated a `navigable` item (one without `link`): swap to that view. Items with `link` are left to the router. */
  readonly navigate = output<CoreBreadcrumbItem>();

  private readonly list = viewChild.required<ElementRef<HTMLElement>>('list');
  /** Leading items moved into the drop-down. The nearest parent and the current page always stay in the trail. */
  protected readonly hidden = signal(0);
  /** Drop-down items, nearest first. */
  protected readonly overflow = computed(() => this.items().slice(0, this.hidden()).reverse());
  /** Width of the drop-down item, measured while it is shown; 2em until it has been. */
  private moreWidth = 0;

  constructor() {
    const destroyRef = inject(DestroyRef);
    afterNextRender(() => {
      if (typeof ResizeObserver === 'undefined') return;
      const observer = new ResizeObserver(() => this.fit());
      observer.observe(this.list().nativeElement);
      destroyRef.onDestroy(() => observer.disconnect());
    });
    // New items, or the drop-down just came or went: measure again once they are on screen.
    afterRenderEffect(() => {
      this.items();
      this.hidden();
      untracked(() => this.fit());
    });
  }

  /**
   * Keep as many items as fit on one line, counted from the end; the first ones go into the drop-down. Widths are
   * measured with every item shown (`data-measure`), so a wider trail brings items back.
   */
  private fit(): void {
    const list = this.list().nativeElement;
    const all = [...list.children].filter(
      (el): el is HTMLElement =>
        el instanceof HTMLElement && el.classList.contains('core-breadcrumb__item'),
    );
    const n = all.length;
    let hide = 0;
    if (n > 2) {
      list.setAttribute('data-measure', '');
      const gap = parseFloat(getComputedStyle(list).columnGap) || 0;
      const widths = all.map((el) => el.getBoundingClientRect().width);
      const moreEl = list.querySelector<HTMLElement>('.core-breadcrumb__more');
      if (moreEl) this.moreWidth = moreEl.getBoundingClientRect().width;
      const more = this.moreWidth || 2 * (parseFloat(getComputedStyle(list).fontSize) || 16);
      list.removeAttribute('data-measure');
      const room = Math.ceil(list.clientWidth);
      for (; hide < n - 2; hide++) {
        const kept = widths.slice(hide);
        const used =
          kept.reduce((a, b) => a + b, 0) + gap * (kept.length - 1) + (hide ? more + gap : 0);
        if (used <= room) break;
      }
    }
    if (hide !== this.hidden()) this.hidden.set(hide);
  }
}
