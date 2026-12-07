import { NgTemplateOutlet } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  TemplateRef,
  ViewEncapsulation,
  afterNextRender,
  afterRenderEffect,
  booleanAttribute,
  computed,
  contentChildren,
  inject,
  input,
  model,
  signal,
  untracked,
  viewChild,
} from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import { CoreIcon, CoreIconName } from '../../icon/public-api';
import { CoreMenu, CoreMenuItem, CoreMenuTrigger } from '../../menu/public-api';

/** One tab. Only the selected tab's content is attached to the panel; other tabs' content stays alive (detached), so typed input survives switching. */
@Component({
  selector: 'core-tab',
  template: '<ng-template #content><ng-content /></ng-template>',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CoreTab {
  readonly value = input.required<string>();
  readonly label = input.required<string>();
  readonly icon = input<CoreIconName>();
  /** Count shown next to the label, e.g. pending items. */
  readonly count = input<number | string>();
  readonly disabled = input(false, { transform: booleanAttribute });
  readonly content = viewChild.required<TemplateRef<unknown>>('content');
}

let nextId = 0;

/**
 * Tabs (WAI-ARIA tabs, automatic activation): ←/→ move and select, Home/End jump, one Tab stop.
 * With `panels` off, tabs only drive `value` and the page renders the content (filter tabs over a list).
 */
@Component({
  selector: 'core-tabs',
  imports: [NgTemplateOutlet, CoreIcon, CoreMenu, CoreMenuItem, CoreMenuTrigger, TranslatePipe],
  template: `
    <div class="core-tabs__bar">
      <div #list class="core-tabs__list" role="tablist" [attr.aria-label]="label()">
        <!-- Núm chung của tab đang chọn: phần tử trang trí, aria-hidden, không thuộc thứ tự đọc. Vị trí, bề rộng do mã đo
             từ tab đang chọn và ghi vào biến CSS (hàm datNum); trượt bằng transform — translate cộng scaleX. -->
        <span #num class="core-tabs__thumb" aria-hidden="true"></span>
        @for (tab of tabs(); track tab.value(); let i = $index) {
          <button
            type="button"
            role="tab"
            class="core-tabs__tab"
            [id]="uid + '-tab-' + i"
            [attr.data-value]="tab.value()"
            [attr.aria-selected]="tab.value() === current()"
            [attr.aria-controls]="panels() ? uid + '-panel' : null"
            [attr.data-overflow]="overflow().has(i) || null"
            [tabIndex]="tab.value() === focusValue() ? 0 : -1"
            [disabled]="tab.disabled()"
            (click)="select(tab)"
            (keydown)="onKeydown($event)"
          >
            @if (tab.icon(); as name) {
              <core-icon [name]="name" />
            }
            <span class="core-tabs__label">{{ tab.label() }}</span>
            @if (tab.count() !== undefined) {
              <span class="core-tabs__count">{{ tab.count() }}</span>
            }
          </button>
        }
      </div>
      <!-- Outside the tablist (it may only contain tabs). Always rendered so it can be measured. -->
      <button
        #more
        type="button"
        class="core-tabs__more"
        [attr.data-hidden]="!overflow().size || null"
        [attr.aria-label]="'chung.tabs.xemThemSo' | translate: { so: overflow().size }"
        [coreMenuTriggerFor]="moreMenu"
      >
        <span>{{ 'chung.tabs.xemThem' | translate }}</span>
        <core-icon name="slim-arrow-down" />
      </button>
      <ng-template #moreMenu>
        <div coreMenu>
          @for (tab of tabs(); track tab.value(); let i = $index) {
            @if (overflow().has(i)) {
              <button coreMenuItem [disabled]="tab.disabled()" (triggered)="selectFromMenu(tab)">
                {{ tab.label() }}{{ tab.count() !== undefined ? ' (' + tab.count() + ')' : '' }}
              </button>
            }
          }
        </div>
      </ng-template>
    </div>
    @if (panels()) {
      <div
        role="tabpanel"
        class="core-tabs__panel"
        [id]="uid + '-panel'"
        [attr.aria-labelledby]="uid + '-tab-' + currentIndex()"
        [attr.aria-busy]="busy() || null"
        tabindex="0"
      >
        <ng-container *ngTemplateOutlet="activeTab()?.content() ?? null" />
      </div>
    }
  `,
  styleUrl: './tabs.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: { class: 'core-tabs' },
})
export class CoreTabs {
  private readonly host: HTMLElement = inject(ElementRef).nativeElement;
  private readonly destroyRef = inject(DestroyRef);
  /** Accessible name of the tab list. */
  readonly label = input.required<string>();
  /** Selected tab value (two-way). Defaults to the first tab. */
  readonly value = model<string>();
  /** Render the selected tab's content in a tabpanel. Turn off for filter tabs. */
  readonly panels = input(true, { transform: booleanAttribute });
  /** The selected tab's content is loading: `aria-busy` on the tabpanel. The tab strip stays usable. */
  readonly busy = input(false, { transform: booleanAttribute });

  protected readonly tabs = contentChildren(CoreTab);
  protected readonly uid = `core-tabs-${nextId++}`;
  protected readonly current = computed(() => this.value() ?? this.tabs()[0]?.value());
  protected readonly activeTab = computed(() =>
    this.tabs().find((t) => t.value() === this.current()),
  );
  /** Element ids use the index: tab values are free text ("Nghỉ phép") and would make invalid id references. */
  protected readonly currentIndex = computed(() =>
    Math.max(
      0,
      this.tabs().findIndex((t) => t.value() === this.current()),
    ),
  );
  /** The one Tab stop: the selected tab, or the first enabled one if the selection is missing or disabled (WCAG 2.1.1). */
  protected readonly focusValue = computed(() => {
    const enabled = this.tabs().filter((t) => !t.disabled());
    return (enabled.find((t) => t.value() === this.current()) ?? enabled[0])?.value();
  });

  /** Indexes of tabs that do not fit and are listed under "Xem thêm" instead. The selected tab is never one. */
  protected readonly overflow = signal<ReadonlySet<number>>(new Set());
  private readonly list = viewChild.required<ElementRef<HTMLElement>>('list');
  private readonly more = viewChild.required<ElementRef<HTMLElement>>('more');
  private readonly num = viewChild.required<ElementRef<HTMLElement>>('num');
  /** Bề rộng gốc của núm: bề rộng tab được đo đầu tiên; mọi lần sau núm co giãn `scaleX` quanh nó. */
  private rongGoc = 0;

  constructor() {
    afterNextRender(() => {
      if (typeof ResizeObserver === 'undefined') return;
      // Dải đổi cỡ (cửa sổ, phông tải xong): tab dời chỗ không do người dùng chọn — núm đặt thẳng vào chỗ, không trượt.
      const observer = new ResizeObserver(() => {
        this.layout();
        this.datNum(true);
      });
      observer.observe(this.host);
      this.destroyRef.onDestroy(() => observer.disconnect());
    });
    // Labels, counts and the selection change widths and which tab must stay visible. After render:
    // tabs created by @for only have their inputs once they have rendered.
    afterRenderEffect(() => {
      for (const t of this.tabs()) {
        t.label();
        t.count();
      }
      this.current();
      untracked(() => this.layout());
    });
    // Núm theo tab đang chọn. Sau `layout` của effect trên (cùng lượt vẽ, khai báo sau) để tab đã rõ ẩn hay hiện. Chọn tab
    // khác thì núm trượt; lần vẽ đầu, nhãn hay số đếm đổi bề rộng tab thì đặt thẳng vào chỗ.
    let truocChon: string | undefined;
    afterRenderEffect(() => {
      const chon = this.current();
      for (const t of this.tabs()) {
        t.label();
        t.count();
      }
      this.overflow();
      untracked(() => {
        this.datNum(truocChon === undefined || truocChon === chon);
        truocChon = chon;
      });
    });
  }

  protected select(tab: CoreTab) {
    if (!tab.disabled()) this.value.set(tab.value());
  }

  /** Picked under "Xem thêm": select it (it moves into view) and continue with arrow keys from there. */
  protected selectFromMenu(tab: CoreTab) {
    this.select(tab);
    // After the menu has closed and returned focus to its trigger.
    setTimeout(() =>
      this.host.querySelector<HTMLElement>(`#${this.uid}-tab-${this.tabs().indexOf(tab)}`)?.focus(),
    );
  }

  /**
   * Đặt núm chung lên tab đang chọn. `tucThi`: ghi thẳng, không chuyển tiếp — tắt `transition` của núm, ép tính lại style
   * (`offsetWidth`) rồi trả `transition` về CSS, nên lần đổi kế tiếp mới trượt. `translate` cộng `scaleX` quanh bề rộng gốc:
   * góc bo, bóng méo nhẹ lúc trượt (Tabs.md, *đổi tab*). Giảm chuyển động: thời lượng token về 0, núm nhảy thẳng.
   */
  private datNum(tucThi: boolean) {
    const num = this.num().nativeElement;
    const tab = this.list().nativeElement.querySelector<HTMLElement>(
      ':scope > .core-tabs__tab[aria-selected="true"]',
    );
    if (!tab || tab.offsetWidth === 0) return;
    if (!this.rongGoc) {
      this.rongGoc = tab.offsetWidth;
      num.style.setProperty('--_goc', `${this.rongGoc}px`);
    }
    if (tucThi) num.style.transition = 'none';
    num.style.setProperty('--_x', `${tab.offsetLeft}px`);
    num.style.setProperty('--_y', `${tab.offsetTop}px`);
    num.style.setProperty('--_h', `${tab.offsetHeight}px`);
    num.style.setProperty('--_sx', String(tab.offsetWidth / this.rongGoc));
    if (tucThi) {
      void num.offsetWidth;
      num.style.removeProperty('transition');
    }
  }

  /**
   * Priority-plus overflow: show tabs in order while they fit, keep the selected one visible,
   * list the rest under "Xem thêm" (PatternFly / ServiceNow / Coloplast practice; labels are never truncated).
   */
  private layout() {
    const list = this.list().nativeElement;
    const buttons = Array.from(list.querySelectorAll<HTMLElement>(':scope > .core-tabs__tab'));
    if (!buttons.length) return;
    this.host.setAttribute('data-measuring', '');
    const gap = parseFloat(getComputedStyle(list).columnGap) || 0;
    const widths = buttons.map((b) => b.getBoundingClientRect().width);
    const moreWidth = this.more().nativeElement.getBoundingClientRect().width;
    const listStyle = getComputedStyle(list);
    const padding =
      (parseFloat(listStyle.paddingInlineStart) || 0) +
      (parseFloat(listStyle.paddingInlineEnd) || 0);
    const available = (list.parentElement ?? list).clientWidth - padding;
    this.host.removeAttribute('data-measuring');

    const total = widths.reduce((sum, w) => sum + w, 0) + gap * (widths.length - 1);
    let hidden: number[] = [];
    if (total > available) {
      const selected = this.currentIndex();
      const room = available - moreWidth - gap;
      let used = widths[selected] ?? 0;
      const visible = new Set([selected]);
      for (let i = 0; i < widths.length; i++) {
        if (i === selected) continue;
        if (used + gap + widths[i] > room) break;
        used += gap + widths[i];
        visible.add(i);
      }
      hidden = widths.map((_, i) => i).filter((i) => !visible.has(i));
    }
    const current = this.overflow();
    if (hidden.length !== current.size || hidden.some((i) => !current.has(i)))
      this.overflow.set(new Set(hidden));
  }

  protected onKeydown(event: KeyboardEvent) {
    const enabled = this.tabs().filter((t, i) => !t.disabled() && !this.overflow().has(i));
    const index = enabled.findIndex((t) => t.value() === this.current());
    let next: CoreTab | undefined;
    if (event.key === 'ArrowRight') next = enabled[(index + 1) % enabled.length];
    else if (event.key === 'ArrowLeft')
      next = enabled[(index - 1 + enabled.length) % enabled.length];
    else if (event.key === 'Home') next = enabled[0];
    else if (event.key === 'End') next = enabled[enabled.length - 1];
    if (!next) return;
    event.preventDefault();
    this.select(next);
    this.host.querySelector<HTMLElement>(`#${this.uid}-tab-${this.tabs().indexOf(next)}`)?.focus();
  }
}
