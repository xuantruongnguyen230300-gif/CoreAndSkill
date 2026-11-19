import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  Directive,
  ElementRef,
  ViewEncapsulation,
  afterNextRender,
  booleanAttribute,
  computed,
  inject,
  input,
  model,
  numberAttribute,
  signal,
} from '@angular/core';
import { CoreIcon, CoreIconName } from '../../icon/public-api';
import { CorePopover, CorePopoverTrigger } from '../../popover/public-api';
import { CoreSegmented, CoreSegmentedOption } from '../../segmented/public-api';

export type CoreSortDirection = 'asc' | 'desc' | '';
/** `tr[data-highlight]`: a strip at the start of the row. Always explain it with text in the row. */
export type CoreRowHighlight = 'danger' | 'warning' | 'success' | 'info';
export interface CoreSortState {
  active: string;
  direction: CoreSortDirection;
}
/** Text of the column menu (Fiori `sap.m.table.columnmenu.QuickSort`); the caller passes translated text. */
export interface CoreSortLabels {
  /** Title of the sort row, e.g. "Sắp xếp theo". */
  title: string;
  none: string;
  asc: string;
  desc: string;
}

/**
 * Data table on native `<table>` (screen readers get real table semantics).
 * Row height follows density; header can stick while scrolling; selected rows use `aria-selected`.
 * Cell helpers: `.core-table__num` (right-aligned tabular numbers: numbers, money, dates), `.core-table__select`,
 * `.core-table__wrap`, `.core-table__sticky` (pinned to the start while scrolling sideways: select + identifier).
 * Rows: `tr[data-highlight="danger|warning|success|info"]` (strip at the start; explain it with text in the row),
 * `tr[aria-current="true"]` (the row open in the drawer / detail pane).
 * Row actions: `th/td[coreRowActions]` (`.core-table__actions` is deprecated).
 */
@Component({
  selector: 'table[coreTable]',
  template: '<ng-content />',
  styleUrls: ['./table.scss', './table.danh-dau.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: {
    class: 'core-table',
    '[attr.data-sticky]': 'stickyHeader() || null',
    '[attr.data-loading]': 'loading() || null',
    '[attr.aria-busy]': 'loading() || null',
  },
})
export class CoreTable {
  /** Keep the header row visible while the table scrolls inside its container. */
  readonly stickyHeader = input(false, { transform: booleanAttribute });
  /**
   * Data is loading: `aria-busy`; the rows shown fade and cannot be clicked (a reload after a page / sort / filter
   * change keeps the layout still). For the first load put `<tbody coreTablePlaceholder>` in place of the rows.
   */
  readonly loading = input(false, { transform: booleanAttribute });
}

/**
 * Scrolling region of a table: vertical and horizontal scrollbars stay inside the grid, the sticky header
 * stays visible, keyboard users can scroll it (focusable, named region). With `fill` it takes the free
 * height of its flex-column parent (`core-card fill`, `coreFill`), never less than a usable minimum.
 */
@Component({
  selector: 'core-table-scroll',
  template: '<ng-content />',
  styleUrls: ['./table.scss', './table.danh-dau.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: {
    class: 'core-table-scroll',
    role: 'region',
    tabindex: '0',
    '[attr.aria-label]': 'label()',
    '[attr.data-fill]': 'fill() || null',
    '[attr.data-scrolled]': 'scrolled() || null',
  },
})
export class CoreTableScroll {
  /** Accessible name of the region, e.g. "Bảng chức danh". */
  readonly label = input.required<string>();
  /** Fill the free height of a flex-column parent; rows scroll inside. */
  readonly fill = input(false, { transform: booleanAttribute });
  /** Scrolled sideways away from the start: pinned columns (`.core-table__sticky`) show a divider. */
  protected readonly scrolled = signal(false);

  constructor() {
    const host: HTMLElement = inject(ElementRef).nativeElement;
    const destroyRef = inject(DestroyRef);
    // Passive listener that touches the signal only when the answer changes: no change detection per scroll event.
    afterNextRender(() => {
      const onScroll = () => {
        const scrolled = Math.abs(host.scrollLeft) > 0;
        if (scrolled !== this.scrolled()) this.scrolled.set(scrolled);
      };
      host.addEventListener('scroll', onScroll, { passive: true });
      destroyRef.onDestroy(() => host.removeEventListener('scroll', onScroll));
    });
  }
}

/**
 * Placeholder rows for the first load: `<tbody coreTablePlaceholder [columns]="7">` in place of the data rows,
 * with `loading` on the table. Bars at the row height of the density, hidden from screen readers (the table is
 * `aria-busy`; announce "Đang tải…" in a status region).
 */
@Component({
  selector: 'tbody[coreTablePlaceholder]',
  template: `
    @for (r of rowList(); track r) {
      <tr>
        @for (c of columnList(); track c) {
          <td><span class="core-table__placeholder-bar"></span></td>
        }
      </tr>
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: { class: 'core-table-placeholder', 'aria-hidden': 'true', 'data-core-loop': '' },
})
export class CoreTablePlaceholder {
  /** Cells per row: the number of columns shown. */
  readonly columns = input.required({ transform: numberAttribute });
  /** Rows to show, usually the page size (at most 50). */
  readonly rows = input(5, { transform: numberAttribute });
  protected readonly rowList = computed(() => range(this.rows()));
  protected readonly columnList = computed(() => range(this.columns()));
}

const range = (n: number) =>
  Array.from({ length: Math.max(0, Math.min(Math.floor(n) || 0, 50)) }, (_, i) => i);

/**
 * Row actions, the last cell of each row: `<th scope="col" coreRowActions></th>` in the header,
 * `<td coreRowActions>…icon buttons…</td>` in each row. Always visible, in the last column (Fiori `sap.m.ListBase`
 * itemActionCount: item actions are buttons always shown; more than fit go into an overflow menu the caller renders).
 */
@Component({
  selector: 'th[coreRowActions], td[coreRowActions]',
  template: `
    @if (header) {
      <span class="core-visually-hidden">{{ label() }}</span>
    } @else {
      <div class="core-row-actions__bar"><ng-content /></div>
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: { class: 'core-row-actions' },
})
export class CoreRowActions {
  /** Header cell only: accessible column name (visually hidden). */
  readonly label = input('Thao tác');

  private readonly host: HTMLElement = inject(ElementRef).nativeElement;
  protected readonly header = this.host.tagName === 'TH';
}

/**
 * Holds the sort state for the sortable headers inside it: `[(coreSort)]="sort"`. Each sortable header opens a column
 * menu (Fiori `sap.m.Column` headerMenu) whose sort row calls `setSort`.
 */
@Directive({ selector: '[coreSort]' })
export class CoreSort {
  readonly state = model<CoreSortState>({ active: '', direction: '' }, { alias: 'coreSort' });
  /** The column menu has no "no sorting" choice: only ascending and descending. */
  readonly disableClear = input(false, { transform: booleanAttribute });
  /** Text of the column menu, translated by the caller. */
  readonly labels = input<CoreSortLabels>(
    { title: 'Sắp xếp theo', none: 'Không sắp xếp', asc: 'Tăng dần', desc: 'Giảm dần' },
    { alias: 'coreSortLabels' },
  );

  /** Apply a choice of the column menu; `''` is "no sorting" (the server's default order). */
  setSort(key: string, direction: CoreSortDirection) {
    this.state.set({ active: direction ? key : '', direction });
  }
}

type CoreSortChoice = 'none' | 'asc' | 'desc';

/**
 * Sortable column header: `<th coreSortHeader="name">Họ và tên</th>`. The header is a button that opens the column
 * menu (popover, Fiori `sap.m.table.columnmenu.QuickSort`): a "Sắp xếp theo" row with no sorting, ascending,
 * descending. Clicking a choice applies it and closes; arrow keys move, Enter applies, Escape closes without change;
 * focus returns to the header. `aria-sort` on every sortable column ("none" when it is not the sorted one); the sorted
 * column shows its direction icon.
 */
@Component({
  selector: 'th[coreSortHeader]',
  imports: [CoreIcon, CorePopover, CorePopoverTrigger, CoreSegmented],
  template: `
    <button type="button" class="core-sort-header" [corePopoverTriggerFor]="menu">
      <ng-content />
      @if (direction()) {
        <core-icon class="core-sort-header__icon" [name]="icon()" />
      }
    </button>
    <core-popover #menu [label]="sort.labels().title" (opened)="open()">
      <core-segmented
        class="core-sort-header__menu"
        showLabel
        [label]="sort.labels().title"
        [options]="options()"
        [value]="draft()"
        (pointerdown)="pointer = true"
        (keydown)="pointer = false"
        (keydown.enter)="apply(menu)"
        (valueChange)="choose($event, menu)"
      />
    </core-popover>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: {
    '[attr.aria-sort]': 'ariaSort()',
    '[attr.data-sorted]': 'direction() || null',
  },
})
export class CoreSortHeader {
  protected readonly sort = inject(CoreSort);
  readonly key = input.required<string>({ alias: 'coreSortHeader' });
  protected readonly direction = computed(() =>
    this.sort.state().active === this.key() ? this.sort.state().direction : '',
  );
  protected readonly ariaSort = computed(() =>
    this.direction() === 'asc' ? 'ascending' : this.direction() === 'desc' ? 'descending' : 'none',
  );
  protected readonly icon = computed<CoreIconName>(() =>
    this.direction() === 'asc' ? 'sort-ascending' : 'sort-descending',
  );
  protected readonly options = computed<CoreSegmentedOption<CoreSortChoice>[]>(() => {
    const l = this.sort.labels();
    const all: CoreSegmentedOption<CoreSortChoice>[] = [
      { value: 'none', label: l.none },
      { value: 'asc', label: l.asc },
      { value: 'desc', label: l.desc },
    ];
    return this.sort.disableClear() ? all.slice(1) : all;
  });
  /** Choice shown in the open menu; applied by a click or Enter. */
  protected readonly draft = signal<CoreSortChoice>('none');
  /** The last change came from the pointer (a click applies at once; arrow keys only move). */
  protected pointer = false;

  protected open() {
    this.pointer = false;
    this.draft.set(this.direction() || (this.sort.disableClear() ? 'asc' : 'none'));
  }

  protected choose(value: CoreSortChoice | undefined, menu: CorePopover) {
    if (value === undefined) return;
    this.draft.set(value);
    if (this.pointer) this.apply(menu);
  }

  protected apply(menu: CorePopover) {
    this.pointer = false;
    const d = this.draft();
    this.sort.setSort(this.key(), d === 'none' ? '' : d);
    menu.close();
  }
}

/**
 * Row selection for tables, keyed by a stable id (code, id). Plain signals, no DOM.
 * `select(key, checked, { range: true, order })` applies the new state to every row between the last
 * row the user toggled and this one — Shift+click in Gmail and Windows Explorer.
 *
 *   readonly selection = new CoreSelection<string>();
 *   <core-checkbox [checked]="selection.has(r.code)" (toggled)="selection.select(r.code, $event.checked, { range: $event.shiftKey, order: pageKeys() })" />
 */
export class CoreSelection<K = string> {
  readonly selected = signal<ReadonlySet<K>>(new Set());
  readonly count = computed(() => this.selected().size);
  private anchor: K | null = null;

  has(key: K): boolean {
    return this.selected().has(key);
  }

  select(key: K, checked: boolean, options: { range?: boolean; order?: readonly K[] } = {}) {
    const { range = false, order = [] } = options;
    const from = this.anchor === null ? -1 : order.indexOf(this.anchor);
    const to = order.indexOf(key);
    const keys =
      range && from >= 0 && to >= 0
        ? order.slice(Math.min(from, to), Math.max(from, to) + 1)
        : [key];
    this.setMany(keys, checked);
    this.anchor = key;
  }

  /** Select or deselect many rows at once (header checkbox: the rows on the current page). */
  setMany(keys: Iterable<K>, checked: boolean) {
    const next = new Set(this.selected());
    for (const k of keys) {
      if (checked) next.add(k);
      else next.delete(k);
    }
    this.selected.set(next);
  }

  allSelected(keys: readonly K[]): boolean {
    return keys.length > 0 && keys.every((k) => this.has(k));
  }

  someSelected(keys: readonly K[]): boolean {
    return keys.some((k) => this.has(k)) && !this.allSelected(keys);
  }

  /**
   * Keep only these keys: after deleting rows, reloading data, or when search / filters / the view change the
   * results (rows the user can no longer see are never acted on). Returns how many keys were dropped.
   */
  retain(keys: Iterable<K>): number {
    const keep = new Set(keys);
    const before = this.selected();
    const next = new Set([...before].filter((k) => keep.has(k)));
    if (next.size !== before.size) this.selected.set(next);
    return before.size - next.size;
  }

  clear() {
    this.selected.set(new Set());
    this.anchor = null;
  }
}
