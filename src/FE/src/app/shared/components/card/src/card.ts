import { NgTemplateOutlet } from '@angular/common';
import {
  type AnimationCallbackEvent,
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  HostAttributeToken,
  ViewEncapsulation,
  afterNextRender,
  booleanAttribute,
  computed,
  inject,
  input,
  isDevMode,
  linkedSignal,
} from '@angular/core';
import { Params, RouterLink } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';
import { displayNumber } from '../../../pipes/format/format-number';
import { FORMAT_DEFAULTS } from '../../../pipes/format/format-pipes';
import { chieuRaLopNoi } from '../../chuyen-dong-lop-noi';
import { CoreIcon, CoreIconName } from '../../icon/public-api';
import { coreDeferredLoading } from '../../skeleton/public-api';
import { CoreTooltip } from '../../tooltip/public-api';

let nextId = 0;

/** `ready` shows the body; the others replace it with a skeleton or a message. */
export type CoreCardState = 'ready' | 'loading' | 'empty' | 'error';

/** Tones of the `core-stat` icon circle (Card.md, table *Tông ô biểu tượng*). */
type StatIconTone =
  'brand' | 'accent' | 'cat-1' | 'cat-2' | 'cat-3' | 'cat-4' | 'cat-5' | 'cat-6' | 'danger';

/** Interactive content that must not sit inside a `clickable` card (it would be nested in the card's link area). */
const INTERACTIVE =
  'a[href]:not(.core-card__link), button, input, select, textarea, [tabindex]:not([tabindex="-1"])';

/**
 * Surface that groups related content on the app canvas (dashboard widget, form section, list panel).
 * Optional header: title, status (`[coreCardStatus]`), subtitle, counter, actions (`[coreCardActions]`) and a numeric
 * header (`[coreCardKpi]`). As an overview-page card it leads to a pre-filtered list: `link` adds a "Xem tất cả" footer
 * link, `clickable` makes the whole card one link. `state` shows loading / empty / error inside the card.
 * Do not nest cards in cards. The title has a stable id (`headingId`); `region` makes the card a named landmark.
 */
@Component({
  selector: 'core-card',
  imports: [NgTemplateOutlet, RouterLink, CoreIcon, TranslatePipe],
  template: `
    <ng-template #titleText>
      @if (isClickable()) {
        <a
          class="core-card__link"
          [routerLink]="link()"
          [queryParams]="queryParams() ?? null"
          [attr.aria-describedby]="describedBy()"
          >{{ title() }}</a
        >
      } @else {
        {{ title() }}
      }
    </ng-template>
    @if (title()) {
      <div class="core-card__header">
        <div class="core-card__titles">
          <div class="core-card__title-line">
            @switch (headingLevel()) {
              @case (3) {
                <h3 class="core-card__title" [id]="headingId">
                  <ng-container [ngTemplateOutlet]="titleText" />
                </h3>
              }
              @case (4) {
                <h4 class="core-card__title" [id]="headingId">
                  <ng-container [ngTemplateOutlet]="titleText" />
                </h4>
              }
              @default {
                <h2 class="core-card__title" [id]="headingId">
                  <ng-container [ngTemplateOutlet]="titleText" />
                </h2>
              }
            }
            <span class="core-card__status" [id]="statusId"
              ><ng-content select="[coreCardStatus]"
            /></span>
          </div>
          @if (subtitle()) {
            <p class="core-card__subtitle" [id]="subtitleId">{{ subtitle() }}</p>
          }
        </div>
        @if (showCount()) {
          <span class="core-card__count">
            <span aria-hidden="true">{{ countText() }}</span>
            <span class="core-visually-hidden">{{
              countLabel() ? countA11yText() : ('chung.card.demChu' | translate: countParams())
            }}</span>
          </span>
        }
        <div class="core-card__actions"><ng-content select="[coreCardActions]" /></div>
      </div>
      <div class="core-card__kpi" [id]="kpiId" [attr.data-hidden]="!isReady() || null">
        <ng-content select="[coreCardKpi]" />
      </div>
    }
    <div class="core-card__body" data-core-fade [hidden]="!isReady()"><ng-content /></div>
    @if (!isReady()) {
      <div
        class="core-card__state"
        data-core-fade
        [attr.data-state]="view()"
        (animate.leave)="chieuRaTrangThai($event)"
      >
        @switch (view()) {
          @case ('loading') {
            @if (showSkeleton()) {
              <span class="core-card__skeleton" aria-hidden="true"
                ><span></span><span></span><span></span
              ></span>
            }
            <span class="core-visually-hidden">{{
              loadingText() ?? ('chung.dangTai' | translate)
            }}</span>
          }
          @case ('error') {
            <p class="core-card__message">
              <core-icon class="core-card__state-icon" name="error" />{{
                errorText() ?? ('chung.card.loi' | translate)
              }}
            </p>
          }
          @default {
            <p class="core-card__message">
              <core-icon class="core-card__state-icon" name="inbox" />{{
                emptyText() ?? ('chung.card.trong' | translate)
              }}
            </p>
          }
        }
        @if (view() !== 'loading') {
          <div class="core-card__state-action"><ng-content select="[coreCardStateAction]" /></div>
        }
      </div>
    }
    <div class="core-card__footer-slot"><ng-content select="[coreCardFooter]" /></div>
    @if (showViewAll()) {
      <div class="core-card__footer" [attr.data-hidden]="state() === 'empty' || null">
        <a
          class="core-card__view-all"
          [routerLink]="link()"
          [queryParams]="queryParams() ?? null"
          [attr.aria-labelledby]="viewAllLabelledBy()"
          ><span [id]="viewAllId">{{ viewAllLabel() ?? ('chung.card.xemTatCa' | translate) }}</span
          ><core-icon name="slim-arrow-right"
        /></a>
      </div>
    }
  `,
  styleUrls: ['./card.scss', './card.the-so-lieu.scss', './card.chuyen-dong.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: {
    class: 'core-card',
    '[attr.data-padding]': 'padding()',
    '[attr.data-fill]': 'fill() || null',
    '[attr.data-clickable]': 'isClickable() || null',
    '[attr.data-state]': 'state()',
    '[attr.data-crossfade]': 'vuaTaiXong() || null',
    '[attr.aria-busy]': 'state() === "loading" || null',
    '[attr.title]': 'null',
    // Keep a role / aria-labelledby the app wrote on the host itself when `region` is off.
    '[attr.role]': 'isRegion() ? "region" : hostRole',
    '[attr.aria-labelledby]': 'isRegion() ? headingId : hostLabelledBy',
  },
})
export class CoreCard {
  readonly title = input<string>();
  readonly subtitle = input<string>();
  /** Heading level of the title — keep the page outline correct (h1 = page title). */
  readonly headingLevel = input<2 | 3 | 4>(2);
  /** `none` for edge-to-edge content such as tables. */
  readonly padding = input<'none' | 'md' | 'lg'>('md');
  /** Take the free height of a flex-column parent (`coreFill`); the body then stacks its children in a column. */
  readonly fill = input(false, { transform: booleanAttribute });
  /**
   * Named landmark (`role="region"`, labelled by the title) for the few key blocks screen-reader users jump to,
   * e.g. a dashboard widget. Needs `title`. The name must be unique on the page.
   */
  readonly region = input(false, { transform: booleanAttribute });
  /**
   * Where the card leads (router commands), usually the full list with the same filter. Without `clickable`
   * the card gets a "Xem tất cả" footer link.
   */
  readonly link = input<string | readonly unknown[]>();
  /** Filter of the destination list, e.g. `{ status: 'pending' }`. */
  readonly queryParams = input<Params>();
  /**
   * The whole card is one link to `link` (a single destination): the title link stretches over the card.
   * Needs `title` and `link`; the card must not contain other interactive elements.
   */
  readonly clickable = input(false, { transform: booleanAttribute });
  /** Text of the footer link; `null`: the key `chung.card.xemTatCa`. Name the count and the object when known: "Xem tất cả 12 đơn". */
  readonly viewAllLabel = input<string | null>(null);
  /** Items shown on the card. With `total`, the header shows "count/total" while `count < total`. */
  readonly count = input<number>();
  /** Total items in the destination list. */
  readonly total = input<number>();
  /** Hidden text of the counter for screen readers; `{{count}}`, `{{total}}` are replaced with the formatted numbers; `null`: the key `chung.card.demChu`. */
  readonly countLabel = input<string | null>(null);
  /** `loading` (skeleton), `empty`, `error` replace the body; the counter and KPI hide. */
  readonly state = input<CoreCardState>('ready');
  /** Hidden text while loading; `null`: the key `chung.dangTai`. */
  readonly loadingText = input<string | null>(null);
  /** Message of the `empty` state — say what is missing: "Không có đơn chờ duyệt"; `null`: the key `chung.card.trong`. */
  readonly emptyText = input<string | null>(null);
  /** Message of the `error` state — what happened and what to do next; `null`: the key `chung.card.loi`. */
  readonly errorText = input<string | null>(null);

  private readonly uid = nextId++;
  /**
   * Stable id of the title, for `aria-labelledby` on content inside the card:
   * `<core-card #card title="…">` → `[attr.aria-labelledby]="card.headingId"`.
   */
  readonly headingId = `core-card-${this.uid}-title`;
  protected readonly subtitleId = `core-card-${this.uid}-subtitle`;
  protected readonly statusId = `core-card-${this.uid}-status`;
  protected readonly kpiId = `core-card-${this.uid}-kpi`;
  protected readonly viewAllId = `core-card-${this.uid}-view-all`;

  protected readonly isRegion = computed(() => this.region() && !!this.title());
  /**
   * Timing of the placeholder bars (Skeleton.md, Timing): they show only when `loading` lasts longer than 1000 ms, then
   * stay at least 500 ms so they do not flash — meanwhile the card is drawn as loading (body hidden).
   */
  protected readonly showSkeleton = coreDeferredLoading(computed(() => this.state() === 'loading'));
  /** State drawn inside the card: `loading` while the bars must stay up, else `state`. */
  protected readonly view = computed<CoreCardState>(() =>
    this.showSkeleton() ? 'loading' : this.state(),
  );
  protected readonly isReady = computed(() => this.view() === 'ready');
  /**
   * `true` từ lúc thân vừa hết `loading` mà khung giữ chỗ đã thật sự hiện (`showSkeleton()`, không phải `view()`) cho tới khi nguồn đổi lại: thân mờ vào cùng lúc
   * thanh giữ chỗ mờ ra (DESIGN.md §7, hàng *Skeleton → nội dung*). Lần dựng đầu, hay `loading` ngắn hơn `delay` nên chưa
   * vẽ thanh nào, không có mờ chéo. CSS đọc dấu `data-crossfade` ở host.
   */
  protected readonly vuaTaiXong = linkedSignal<{ khung: boolean; xong: boolean }, boolean>({
    source: computed(() => ({ khung: this.showSkeleton(), xong: this.isReady() })),
    computation: (nay, truoc) => nay.xong && truoc?.source.khung === true,
  });
  protected readonly isClickable = computed(
    () => this.clickable() && this.link() !== undefined && !!this.title(),
  );
  protected readonly showViewAll = computed(() => this.link() !== undefined && !this.isClickable());
  protected readonly showCount = computed(() => {
    const count = this.count();
    const total = this.total();
    return this.isReady() && count !== undefined && total !== undefined && count < total;
  });
  private readonly dinhDang = inject(FORMAT_DEFAULTS);
  protected readonly countText = computed(
    () =>
      `${displayNumber(this.count(), this.dinhDang)}/${displayNumber(this.total(), this.dinhDang)}`,
  );
  protected readonly countParams = computed(() => ({
    count: displayNumber(this.count(), this.dinhDang),
    total: displayNumber(this.total(), this.dinhDang),
  }));
  /** Custom hidden text of the counter: `{{count}}` / `{{total}}` (or the single-brace form) become the numbers. */
  protected readonly countA11yText = computed(() => {
    const { count, total } = this.countParams();
    return (this.countLabel() ?? '').replace(/{{?count}}?/g, count).replace(/{{?total}}?/g, total);
  });
  /** The clickable title link is described by what a sighted user reads with it. */
  protected readonly describedBy = computed(() =>
    [this.subtitle() ? this.subtitleId : null, this.statusId, this.isReady() ? this.kpiId : null]
      .filter(Boolean)
      .join(' '),
  );
  protected readonly viewAllLabelledBy = computed(() =>
    this.title() ? `${this.viewAllId} ${this.headingId}` : this.viewAllId,
  );

  /**
   * Khối trạng thái ra: rời luồng ngay tại chỗ nó đứng (một phần tử con của cột flex không có chỗ tĩnh đúng khi chuyển
   * thành `absolute`), nên thân hiện ra đúng chỗ mà không làm thẻ cao gấp đôi. Phần còn lại — `inert`, giữ tới hết hoạt cảnh
   * `-ra` — là chiều ra chung của Core.
   */
  protected chieuRaTrangThai(event: AnimationCallbackEvent): void {
    const el = event.target as HTMLElement;
    el.style.setProperty('--_ra-tren', `${el.offsetTop}px`);
    el.style.setProperty('--_ra-rong', `${el.offsetWidth}px`);
    chieuRaLopNoi(event);
  }

  protected readonly hostRole = inject(new HostAttributeToken('role'), { optional: true });
  // Giữ trên một dòng: cổng F11 đọc từng dòng.
  // prettier-ignore
  protected readonly hostLabelledBy = inject(new HostAttributeToken('aria-labelledby'), { optional: true });
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);

  constructor() {
    if (isDevMode()) {
      afterNextRender(() => {
        if (this.isClickable() && this.host.nativeElement.querySelector(INTERACTIVE)) {
          console.warn(
            `core-card "${this.title()}": a clickable card is one link — it must not contain other interactive elements. ` +
              'Remove `clickable` and use the "Xem tất cả" footer link instead.',
          );
        }
      });
    }
  }
}

/**
 * Key metric: label, value, trend vs. a previous period. Trend tone is explicit because "up" is not
 * always good (headcount up = neutral, turnover up = negative). Inside `[coreCardKpi]` leave `label` out:
 * the card title names the metric.
 */
@Component({
  selector: 'core-stat',
  imports: [CoreIcon, CoreTooltip, TranslatePipe],
  template: `
    @if (icon(); as name) {
      <span class="core-stat__icon" aria-hidden="true"><core-icon [name]="name" /></span>
    }
    <div class="core-stat__body">
      @if (label()) {
        <p class="core-stat__label">{{ label() }}</p>
      }
      <p class="core-stat__value">
        @if (fullValue(); as full) {
          <span class="core-stat__figure" [coreTooltip]="full">
            <span aria-hidden="true">
              {{ value() }}
              @if (unit()) {
                <span class="core-stat__unit">{{ unit() }}</span>
              }
            </span>
            <span class="core-visually-hidden">{{ full }}</span>
          </span>
        } @else {
          {{ value() }}
          @if (unit()) {
            <span class="core-stat__unit">{{ unit() }}</span>
          }
        }
      </p>
      @if (delta()) {
        <p class="core-stat__delta" [attr.data-tone]="deltaTone()">
          <core-icon [name]="trendIcon()" />
          <span class="core-visually-hidden">{{ trendKey() | translate }}</span>
          <span>{{ delta() }}</span>
          @if (caption()) {
            <span class="core-stat__caption">{{ caption() }}</span>
          }
        </p>
      } @else if (caption()) {
        <p class="core-stat__delta">
          <span class="core-stat__caption">{{ caption() }}</span>
        </p>
      }
    </div>
  `,
  styleUrl: './stat.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: { class: 'core-stat', '[attr.data-icon-tone]': 'iconTone()' },
})
export class CoreStat {
  /** Name of the metric. Leave out when the stat is the numeric header of a card (`coreCardKpi`). */
  readonly label = input<string>();
  /** Pre-formatted value (`@core/ui/format`), e.g. "1.284". */
  readonly value = input.required<string>();
  readonly unit = input<string>();
  /**
   * Full figure when `value` is shortened — "7.500.000 ₫" for `value` "7,5", `unit` "triệu ₫" (Card.md, input `fullValue`).
   * Pre-formatted like `value`; the component never formats numbers. Set: the full figure is the hover hint, and it replaces
   * the visible figure in the accessible name (the visible figure becomes `aria-hidden`). `null`: the look and name of today.
   */
  readonly fullValue = input<string | null>(null);
  readonly icon = input<CoreIconName>();
  /**
   * Tone of the icon circle, chosen by the metric's group, not by its trend (Card.md, ADR-0165). `brand` keeps the
   * default look; `danger` only when the metric itself is work to do. Only matters when `icon` is set.
   */
  readonly iconTone = input<StatIconTone>('brand');
  /** Pre-formatted change, e.g. "2,1%". */
  readonly delta = input<string>();
  readonly trend = input<'up' | 'down' | 'flat'>('flat');
  readonly deltaTone = input<'positive' | 'negative' | 'neutral'>('neutral');
  /** e.g. "so với tháng trước". Without `delta` it stands alone (a note under the figure: "Số hiện tại, không đổi theo tháng chọn"). */
  readonly caption = input<string>();

  protected readonly trendIcon = computed<CoreIconName>(() =>
    this.trend() === 'up' ? 'trend-up' : this.trend() === 'down' ? 'trend-down' : 'less',
  );
  protected readonly trendKey = computed(() =>
    this.trend() === 'up'
      ? 'chung.stat.tang'
      : this.trend() === 'down'
        ? 'chung.stat.giam'
        : 'chung.stat.khongDoi',
  );
}
