import { ListKeyManager, LiveAnnouncer } from '@angular/cdk/a11y';
import { Overlay, OverlayRef } from '@angular/cdk/overlay';
import { TemplatePortal } from '@angular/cdk/portal';
import { DOCUMENT, NgTemplateOutlet } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  Injector,
  TemplateRef,
  ViewContainerRef,
  ViewEncapsulation,
  afterNextRender,
  afterRenderEffect,
  booleanAttribute,
  computed,
  effect,
  forwardRef,
  inject,
  input,
  linkedSignal,
  model,
  numberAttribute,
  output,
  signal,
  untracked,
  viewChild,
  viewChildren,
} from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR, NgControl } from '@angular/forms';
import { datFocusLucMo, roiOLaCham } from '../../../forms/focus-luc-mo';
import { chieuRaLopNoi, goBanDangRa, themPhia } from '../../chuyen-dong-lop-noi';
import { CoreBusyIndicator } from '../../busy-indicator/public-api';
import { CoreFormField, CoreInput } from '../../form-field/public-api';
import { CoreIcon } from '../../icon/public-api';
import { coreFold, coreMatches } from '../../search/public-api';
import { CoreTooltip } from '../../tooltip/public-api';
import { measureTokenOverflow } from './token-overflow';

/** One choice of a combobox. Choices that cannot be picked are left out, never disabled. */
export interface CoreComboboxOption<K = string> {
  /** Stored value. */
  key: K;
  /** Visible text, also what the box shows once chosen. */
  label: string;
  /** Short secondary text shown at the end (code, abbreviation); also searched. */
  description?: string;
  /** Heading of the group this choice belongs to. Choices of one group must be next to each other. */
  group?: string;
  /** Extra words that are searched but not shown (former name, English name). */
  keywords?: string;
}

/** Every text the combobox shows or announces (i18n). */
export interface CoreComboboxTexts {
  toggle: string;
  clear: string;
  valueHelp: string;
  noResults: string;
  loading: string;
  /** Accessible name of the list of chosen values (multiple). */
  selected: string;
  /** Line shown instead of the list while the typed text is shorter than `minChars` (server search). */
  minChars: (count: number) => string;
  /** Accessible name of the "+N" chip that stands for the chosen values that do not fit in the box. */
  more: (count: number, labels: string) => string;
  remove: (label: string) => string;
  added: (label: string) => string;
  removed: (label: string) => string;
}

const TEXTS: CoreComboboxTexts = {
  toggle: 'Hiện danh sách',
  clear: 'Xoá lựa chọn',
  valueHelp: 'Mở danh sách đầy đủ',
  noResults: 'Không có kết quả phù hợp',
  loading: 'Đang tải…',
  selected: 'Đã chọn',
  minChars: (count) => `Gõ ít nhất ${count} ký tự`,
  more: (count, labels) => `Còn ${count} lựa chọn khác: ${labels}`,
  remove: (label) => `Bỏ ${label}`,
  added: (label) => `Đã thêm ${label}`,
  removed: (label) => `Đã bỏ ${label}`,
};

/** A run of text that does (`match`) or does not match the query. */
export interface CoreHighlightPart {
  text: string;
  match: boolean;
}

/**
 * Splits `text` into runs that match a word of `query` or not, ignoring case and Vietnamese diacritics,
 * so "nguyen" marks "Nguyễn". Same matching rule as `coreMatches` (every word, anywhere, any order).
 */
export function coreHighlight(text: string, query: string): CoreHighlightPart[] {
  const words = coreFold(query).split(/\s+/).filter(Boolean);
  const chars = Array.from(text.normalize('NFC'));
  if (!words.length || !chars.length) return [{ text, match: false }];
  // Fold character by character and remember which character each folded code unit came from.
  let folded = '';
  const owner: number[] = [];
  chars.forEach((c, i) => {
    const f = coreFold(c);
    owner.push(...new Array<number>(f.length).fill(i));
    folded += f;
  });
  const marked = chars.map(() => false);
  for (const w of words) {
    for (let at = folded.indexOf(w); at >= 0; at = folded.indexOf(w, at + w.length)) {
      for (let k = at; k < at + w.length; k++) marked[owner[k]] = true;
    }
  }
  // A lone combining mark (text not in NFC) belongs with the letter before it.
  chars.forEach((c, i) => {
    if (i > 0 && !coreFold(c)) marked[i] = marked[i - 1];
  });
  const parts: CoreHighlightPart[] = [];
  chars.forEach((c, i) => {
    const last = parts[parts.length - 1];
    if (last && last.match === marked[i]) last.text += c;
    else parts.push({ text: c, match: marked[i] });
  });
  return parts;
}

interface OptionItem<K> {
  option: CoreComboboxOption<K>;
  id: string;
  label: CoreHighlightPart[];
  description: CoreHighlightPart[] | null;
  getLabel(): string;
}

interface Section<K> {
  id: string;
  label: string | null;
  items: OptionItem<K>[];
}

let nextId = 0;

/**
 * Pick one value — or several, shown as removable tokens (`multiple`) — from a list by typing a few letters,
 * with or without diacritics (WAI-ARIA combobox, list autocomplete). Stores keys, not typed text: text that
 * matches no choice is not kept. Put it in `core-form-field` for the label, hint and value states; works with
 * `[(value)]` / `[(values)]` and Angular forms. Large lists: `searchMode="server"` + `(query)`, plus a
 * `valueHelp` button that opens `core-value-help`.
 */
@Component({
  selector: 'core-combobox',
  imports: [CoreBusyIndicator, NgTemplateOutlet, CoreIcon, CoreInput, CoreTooltip],
  template: `
    <div class="core-combobox__values">
      @if (multiple() && chosenOptions().length) {
        <ul
          #tokenList
          class="core-combobox__tokens"
          role="list"
          [attr.aria-label]="t().selected"
          [attr.aria-disabled]="isDisabled() || null"
        >
          @for (o of chosenOptions(); track o.key; let i = $index) {
            <li class="core-combobox__token" [title]="o.label">
              <span class="core-combobox__token-text">{{ o.label }}</span>
              @if (interactive()) {
                <button
                  #tokenButton
                  type="button"
                  class="core-combobox__token-remove"
                  tabindex="-1"
                  [attr.aria-label]="t().remove(o.label)"
                  (mousedown)="$event.preventDefault()"
                  (click)="removeAt(i, $event.detail === 0 ? 'next' : 'input')"
                  (keydown)="onTokenKeydown($event, i)"
                >
                  <core-icon name="decline" />
                </button>
              }
            </li>
          }
        </ul>
        @if (overflowCount() > 0) {
          <span
            class="core-combobox__more"
            role="img"
            [attr.aria-disabled]="isDisabled() || null"
            [attr.aria-label]="t().more(overflowCount(), hiddenLabels())"
            [coreTooltip]="hiddenLabels()"
            >+{{ overflowCount() }}</span
          >
        }
      }
      <input
        #box
        coreInput
        class="core-combobox__input"
        type="text"
        role="combobox"
        autocomplete="off"
        spellcheck="false"
        aria-autocomplete="list"
        aria-haspopup="listbox"
        [attr.aria-label]="field ? null : label() || null"
        [attr.aria-expanded]="isOpen()"
        [attr.aria-controls]="isOpen() ? listboxId : null"
        [attr.aria-activedescendant]="isOpen() ? activeId() : null"
        [placeholder]="multiple() && values().length ? '' : placeholder()"
        [value]="text()"
        [disabled]="isDisabled()"
        [readOnly]="isReadonly()"
        (input)="onInput($event)"
        (keydown)="onKeydown($event)"
        (click)="open()"
        (blur)="onBlur()"
      />
    </div>
    @if (interactive()) {
      @if (clearable() && !multiple() && value() !== null) {
        <!-- Out of the Tab order: Escape does the same for keyboard users. -->
        <button
          type="button"
          class="core-combobox__button core-combobox__clear"
          tabindex="-1"
          [attr.aria-label]="t().clear"
          (mousedown)="$event.preventDefault()"
          (click)="clear()"
        >
          <core-icon name="decline" />
        </button>
      }
      <!-- Out of the Tab order (APG): Alt+Down opens the list from the box. -->
      <button
        type="button"
        class="core-combobox__button core-combobox__toggle"
        tabindex="-1"
        [attr.aria-label]="t().toggle"
        [attr.aria-expanded]="isOpen()"
        [attr.aria-controls]="isOpen() ? listboxId : null"
        (mousedown)="$event.preventDefault()"
        (click)="toggle()"
      >
        <core-icon name="slim-arrow-down" />
      </button>
      @if (valueHelp()) {
        <button
          type="button"
          class="core-combobox__button core-combobox__help"
          [attr.aria-label]="t().valueHelp"
          [coreTooltip]="t().valueHelp"
          (click)="requestValueHelp()"
        >
          <core-icon name="value-help" />
        </button>
      }
    }

    <ng-template #panel>
      <!-- mousedown is cancelled so a click on a choice never takes focus away from the box. -->
      <div
        class="core-combobox__popup"
        data-core-fade
        [id]="popupId"
        (animate.leave)="chieuRa($event)"
        (mousedown)="$event.preventDefault()"
      >
        @if (loading()) {
          <p class="core-combobox__message">
            <core-busy-indicator
              class="core-combobox__busy"
              variant="inline"
              size="md"
              [busy]="true"
              [delay]="0"
            />{{ t().loading }}
          </p>
        } @else if (belowMinChars()) {
          <p class="core-combobox__message">{{ t().minChars(minChars()) }}</p>
        } @else if (!items().length && !error()) {
          <p class="core-combobox__message">{{ t().noResults }}</p>
        }
        <div
          class="core-combobox__listbox"
          role="listbox"
          [id]="listboxId"
          [attr.aria-label]="listLabel()"
          [attr.aria-multiselectable]="multiple() || null"
          [attr.aria-busy]="loading() || null"
        >
          @for (s of sections(); track s.id) {
            @if (s.label) {
              <div class="core-combobox__group" role="group" [attr.aria-labelledby]="s.id">
                <div class="core-combobox__group-label" role="presentation" [id]="s.id">
                  {{ s.label }}
                </div>
                @for (item of s.items; track item.id) {
                  <ng-container
                    [ngTemplateOutlet]="optionTemplate"
                    [ngTemplateOutletContext]="{ $implicit: item }"
                  />
                }
              </div>
            } @else {
              @for (item of s.items; track item.id) {
                <ng-container
                  [ngTemplateOutlet]="optionTemplate"
                  [ngTemplateOutletContext]="{ $implicit: item }"
                />
              }
            }
          }
        </div>
      </div>
    </ng-template>

    <ng-template #optionTemplate let-item>
      <div
        class="core-combobox__option"
        role="option"
        [id]="item.id"
        [attr.aria-selected]="multiple() ? isChosen(item.option.key) : item.id === activeId()"
        [attr.data-active]="item.id === activeId() || null"
        [attr.data-selected]="isChosen(item.option.key) || null"
        tabindex="-1"
        (click)="choose(item)"
        (keydown.enter)="choose(item)"
      >
        @if (multiple()) {
          <span class="core-combobox__check" aria-hidden="true">
            @if (isChosen(item.option.key)) {
              <core-icon name="accept" />
            }
          </span>
        } @else {
          <core-icon class="core-combobox__checkmark" name="accept" />
        }
        <span class="core-combobox__option-label">
          @for (p of item.label; track $index) {
            <span [class.core-combobox__match]="p.match">{{ p.text }}</span>
          }
        </span>
        @if (item.description) {
          <span class="core-combobox__option-description">
            @for (p of item.description; track $index) {
              <span [class.core-combobox__match]="p.match">{{ p.text }}</span>
            }
          </span>
        }
      </div>
    </ng-template>
  `,
  styleUrls: ['./combobox.scss', './combobox-popup.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  providers: [
    { provide: NG_VALUE_ACCESSOR, useExisting: forwardRef(() => CoreCombobox), multi: true },
  ],
  host: {
    class: 'core-combobox',
    '[attr.data-framed]': 'field ? null : ""',
    '[attr.data-size]': 'field ? null : size()',
    '[attr.data-multiple]': 'multiple() || null',
    '[attr.data-disabled]': 'isDisabled() || null',
    '[attr.data-readonly]': 'isReadonly() || null',
    '[attr.data-open]': 'isOpen() || null',
    '(click)': 'onHostClick($event)',
  },
})
export class CoreCombobox<K = string> implements ControlValueAccessor {
  protected readonly field = inject(CoreFormField, { optional: true });
  private readonly host: HTMLElement = inject(ElementRef).nativeElement;
  private readonly document = inject(DOCUMENT);
  private readonly injector = inject(Injector);
  private readonly overlay = inject(Overlay);
  private readonly vcr = inject(ViewContainerRef);
  private readonly announcer = inject(LiveAnnouncer);

  /** Choices, already sorted (Intl.Collator('vi')); choices of one group next to each other. */
  readonly options = input<readonly CoreComboboxOption<K>[]>([]);
  /** Pick several values, shown as removable tokens. */
  readonly multiple = input(false, { transform: booleanAttribute });
  /** Chosen key (single choice, two-way). */
  readonly value = model<K | null>(null);
  /** Chosen keys in the order they were picked (`multiple`, two-way). */
  readonly values = model<K[]>([]);
  /** Example value or how to search: "Gõ tên hoặc mã phòng ban". Hidden once there are tokens. */
  readonly placeholder = input('');
  /** Accessible name when the combobox is not inside `core-form-field`. */
  readonly label = input<string>();
  /** Only when standing alone; inside a form field the field's size applies. */
  readonly size = input<'sm' | 'md'>('md');
  /** Not usable; also set by Angular forms (`control.disable()`). Say why in the field's hint. */
  readonly disabled = input(false, { transform: booleanAttribute });
  /** Can be focused and copied, not changed. The read-only state of `core-form-field` is honoured too. */
  readonly readonly = input(false, { transform: booleanAttribute });
  /** Choices are being loaded: shows "Đang tải…" and sets aria-busy on the list. */
  readonly loading = input(false, { transform: booleanAttribute });
  /** `local`: filter `options` here (diacritic-insensitive). `server`: show `options` as given, reload them on `query`. */
  readonly searchMode = input<'local' | 'server'>('local');
  /** Delay before `query` is emitted while typing, in ms. Local filtering is never delayed. */
  readonly debounce = input(250, { transform: numberAttribute });
  /** Last search failed: the popup does not say "no results" (a failed search is not an empty one). The error block is the page's. */
  readonly error = input(false, { transform: booleanAttribute });
  /** With searchMode="server": text shorter than this is not queried and the popup asks for more characters. 0 = query always. */
  readonly minChars = input(0, { transform: numberAttribute });
  /** Show a button that clears the value (single choice). Not needed on required fields. */
  readonly clearable = input(false, { transform: booleanAttribute });
  /** Show a button that opens the full list (`core-value-help`) — emits `valueHelpRequested`. */
  readonly valueHelp = input(false, { transform: booleanAttribute });
  /** Texts shown or announced (i18n); missing keys use the Vietnamese defaults. */
  readonly texts = input<Partial<CoreComboboxTexts>>({});

  /** Text typed by the user, after `debounce`; emitted at once with the current text when the list opens. */
  readonly query = output<string>();
  /** The value help button was pressed; carries the text the user typed, for the value help's search box. */
  readonly valueHelpRequested = output<string>();

  private readonly baseId = `core-combobox-${nextId++}`;
  protected readonly listboxId = `${this.baseId}-listbox`;
  protected readonly popupId = `${this.baseId}-popup`;
  protected readonly t = computed<CoreComboboxTexts>(() => ({ ...TEXTS, ...this.texts() }));

  private readonly formDisabled = signal(false);
  protected readonly isDisabled = computed(() => this.disabled() || this.formDisabled());
  protected readonly isReadonly = computed(() => this.readonly() || !!this.field?.readonly());
  protected readonly interactive = computed(() => !this.isDisabled() && !this.isReadonly());
  protected readonly isOpen = signal(false);
  protected readonly listLabel = computed(() => this.label() ?? this.field?.label() ?? null);

  /** Text the user typed since the last choice; filters the list. */
  protected readonly term = signal('');
  /** Labels of keys seen before, so chosen values keep their label when server results change. */
  private readonly known = signal(new Map<K, CoreComboboxOption<K>>());
  private readonly optionMap = computed(
    () => new Map(this.options().map((o) => [o.key, o] as const)),
  );
  private readonly selectedLabel = computed(() => {
    const v = this.value();
    return v === null || v === undefined ? '' : this.lookup(v).label;
  });
  /** What the box shows: the chosen label (single), or only the typed text (multiple). */
  protected readonly text = linkedSignal(() => (this.multiple() ? '' : this.selectedLabel()));
  protected readonly chosenOptions = computed(() => this.values().map((k) => this.lookup(k)));
  private readonly chosenSet = computed(
    () =>
      new Set<K>(
        this.multiple() ? this.values() : this.value() === null ? [] : [this.value() as K],
      ),
  );

  /** Server search with text shorter than minChars: nothing is queried and the list gives way to a hint line. */
  protected readonly belowMinChars = computed(
    () =>
      this.searchMode() === 'server' &&
      this.minChars() > 0 &&
      this.term().trim().length < this.minChars(),
  );

  protected readonly items = computed<OptionItem<K>[]>(() => {
    if (this.belowMinChars()) return [];
    const term = this.term();
    const filter = this.searchMode() === 'local' && !!term.trim();
    const out: OptionItem<K>[] = [];
    this.options().forEach((option, i) => {
      if (filter && !coreMatches(term, option.label, option.description, option.keywords)) return;
      out.push({
        option,
        id: `${this.baseId}-option-${i}`,
        label: coreHighlight(option.label, term),
        description: option.description ? coreHighlight(option.description, term) : null,
        getLabel: () => option.label,
      });
    });
    return out;
  });

  protected readonly sections = computed<Section<K>[]>(() => {
    const sections: Section<K>[] = [];
    for (const item of this.items()) {
      const group = item.option.group ?? null;
      const last = sections[sections.length - 1];
      if (last && last.label === group) last.items.push(item);
      else
        sections.push({
          id: `${this.baseId}-group-${sections.length}`,
          label: group,
          items: [item],
        });
    }
    return sections;
  });

  /** Arrow keys, Page Up / Page Down over the visible choices (CDK, base of ActiveDescendantKeyManager). */
  private readonly keys = new ListKeyManager<OptionItem<K>>(this.items, this.injector)
    .withWrap()
    .withPageUpDown(true, 10);
  protected readonly activeId = computed(() => this.keys.activeItem?.id ?? null);

  private readonly box = viewChild.required<ElementRef<HTMLInputElement>>('box');
  private readonly panel = viewChild.required<TemplateRef<unknown>>('panel');
  private readonly tokenButtons = viewChildren<ElementRef<HTMLButtonElement>>('tokenButton');
  private readonly tokenList = viewChild<ElementRef<HTMLElement>>('tokenList');
  /** Chosen values that do not fit in the one-row box; shown as the "+N" chip. */
  private readonly hiddenTokens = signal<number[]>([]);
  protected readonly overflowCount = computed(() => this.hiddenTokens().length);
  protected readonly hiddenLabels = computed(() =>
    this.hiddenTokens()
      .map((i) => this.chosenOptions()[i]?.label)
      .filter(Boolean)
      .join(', '),
  );
  /** Chiều ra: danh sách đóng bằng `detach()` nên `animate.leave` giữ nó tới hết hoạt cảnh (ADR-0173 qđ 4.1). */
  protected readonly chieuRa = chieuRaLopNoi;
  private overlayRef: OverlayRef | null = null;
  private portal: TemplatePortal | null = null;
  private timer: ReturnType<typeof setTimeout> | undefined;
  /** Last text typed, kept after the box loses focus so the value help can search for it. */
  private lastTyped = '';
  private announcedEmpty = false;
  private onChange: (value: unknown) => void = () => undefined;
  private onTouched: () => void = () => undefined;

  constructor() {
    inject(DestroyRef).onDestroy(() => {
      clearTimeout(this.timer);
      this.ownByModal(false);
      this.overlayRef?.dispose();
      this.keys.destroy();
    });

    // Remember every label seen (server mode replaces `options` on each query).
    effect(() => {
      const options = this.options();
      untracked(() => this.remember(...options));
    });

    // The visible choices changed: typing highlights the first match; otherwise keep the same choice highlighted.
    effect(() => {
      const items = this.items();
      untracked(() => {
        if (!this.isOpen()) return;
        if (this.term().trim()) {
          this.keys.setActiveItem(items.length ? 0 : -1);
          return;
        }
        const active = this.keys.activeItem;
        this.keys.setActiveItem(
          items.find((i) => active && i.option.key === active.option.key) ?? -1,
        );
      });
    });

    // "Không có kết quả phù hợp" is announced once each time the filtered list becomes empty.
    effect(() => {
      const empty =
        this.isOpen() &&
        !this.loading() &&
        !this.error() &&
        !this.belowMinChars() &&
        !!this.term().trim() &&
        this.items().length === 0;
      untracked(() => {
        if (empty && !this.announcedEmpty) this.announcer.announce(this.t().noResults, 'polite');
        this.announcedEmpty = empty;
      });
    });

    // One-row token box: re-measure which tokens fit whenever the chosen values or the box width change.
    afterRenderEffect((onCleanup) => {
      const list = this.tokenList()?.nativeElement;
      this.chosenOptions();
      if (!list) {
        this.hiddenTokens.set([]);
        return;
      }
      const measure = () => {
        const hidden = measureTokenOverflow(list);
        if (hidden.join() !== untracked(() => this.hiddenTokens().join()))
          this.hiddenTokens.set(hidden);
      };
      measure();
      if (typeof ResizeObserver === 'undefined') return;
      const observer = new ResizeObserver(measure);
      observer.observe(list);
      onCleanup(() => observer.disconnect());
    });

    // Keep the highlighted choice in view.
    afterRenderEffect(() => {
      const id = this.activeId();
      if (id) this.document.getElementById(id)?.scrollIntoView?.({ block: 'nearest' });
    });
  }

  /**
   * Put focus in the text box. `lucMo`: the page chose this box on open (not the user) — it goes through
   * `datFocusLucMo`, so leaving it unedited does not make the control touched (fe-ui-conventions.md §6.5).
   */
  focus(lucMo = false) {
    const box = this.box().nativeElement;
    if (lucMo) datFocusLucMo(box);
    else box.focus();
  }

  /** Open the list. `activate`: which choice is highlighted first. */
  open(activate: 'selected' | 'first' | 'last' | 'none' = 'selected', emitQuery = true) {
    if (this.isOpen() || !this.interactive()) return;
    const origin = this.origin();
    const ref = this.ensureOverlay(origin);
    ref.updateSize({ width: origin.getBoundingClientRect().width });
    // Mở lại lúc bản cũ còn đang ra: gỡ bản cũ ngay — một lớp nổi neo một lúc.
    goBanDangRa(ref.overlayElement);
    ref.attach((this.portal ??= new TemplatePortal(this.panel(), this.vcr)));
    this.isOpen.set(true);
    this.ownByModal(true);
    if (emitQuery) this.emitQuery(this.term(), true);

    const items = this.items();
    const chosen = this.multiple() ? -1 : items.findIndex((i) => this.isChosen(i.option.key));
    const index =
      activate === 'selected'
        ? chosen
        : activate === 'first'
          ? chosen >= 0
            ? chosen
            : 0
          : activate === 'last'
            ? items.length - 1
            : -1;
    this.keys.setActiveItem(index < items.length ? index : -1);
  }

  close() {
    if (!this.isOpen()) return;
    this.overlayRef?.detach();
    this.isOpen.set(false);
    this.ownByModal(false);
    this.keys.setActiveItem(-1);
  }

  // ---------- ControlValueAccessor ----------
  writeValue(value: unknown): void {
    if (this.multiple() || Array.isArray(value))
      this.values.set(Array.isArray(value) ? [...(value as K[])] : []);
    else this.value.set((value ?? null) as K | null);
  }

  registerOnChange(fn: (value: unknown) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  setDisabledState(disabled: boolean): void {
    this.formDisabled.set(disabled);
  }

  // ---------- template handlers ----------
  protected isChosen(key: K): boolean {
    return this.chosenSet().has(key);
  }

  protected onInput(event: Event) {
    const text = (event.target as HTMLInputElement).value;
    this.text.set(text);
    this.term.set(text);
    if (text.trim()) this.lastTyped = text;
    this.emitQuery(text);
    if (!this.isOpen()) this.open('none', false);
  }

  protected onKeydown(event: KeyboardEvent) {
    // Keys pressed while a Telex / VNI word is being composed belong to the input method.
    if (event.isComposing) return;
    const open = this.isOpen();
    const active = this.keys.activeItem;
    switch (event.key) {
      case 'ArrowDown':
        event.preventDefault();
        if (event.altKey) this.open('selected');
        else if (!open) this.open('first');
        else this.keys.onKeydown(event);
        return;
      case 'ArrowUp':
        event.preventDefault();
        if (event.altKey) this.close();
        else if (!open) this.open('last');
        else this.keys.onKeydown(event);
        return;
      case 'PageUp':
      case 'PageDown':
        if (!open) return;
        event.preventDefault();
        this.keys.onKeydown(event);
        return;
      case 'Enter':
        if (open && active) {
          event.preventDefault();
          this.choose(active);
        } else if (open) {
          event.preventDefault();
          this.close();
        } else if (!this.multiple()) {
          this.commitText();
        }
        return;
      case 'Escape':
        if (open) {
          event.preventDefault();
          event.stopPropagation();
          this.close();
        } else if (this.text()) {
          event.preventDefault();
          event.stopPropagation();
          this.clearText();
        }
        return;
      case 'Tab':
        if (open && active && !this.multiple()) this.choose(active);
        return;
      case 'Backspace':
        if (this.multiple() && !this.text() && this.values().length) {
          event.preventDefault();
          this.removeAt(this.values().length - 1, 'input');
        }
        return;
      case 'ArrowLeft':
        if (this.multiple() && !this.text() && this.values().length) {
          event.preventDefault();
          this.close();
          this.focusToken(this.values().length - 1);
        }
        return;
    }
  }

  protected onBlur() {
    this.close();
    // Lazy lookup: the control directive injects this component as its accessor, so a constructor
    // `inject(NgControl)` would be circular.
    const control =
      this.injector.get(NgControl, null, { self: true, optional: true })?.control ?? null;
    if (roiOLaCham(this.box().nativeElement, control)) this.onTouched();
    if (this.multiple()) {
      this.text.set('');
      this.term.set('');
    } else {
      this.commitText();
    }
  }

  protected onHostClick(event: MouseEvent) {
    const target = event.target as HTMLElement;
    if (this.interactive() && !target.closest('button, input')) this.focus();
  }

  protected toggle() {
    if (this.isOpen()) {
      this.close();
      return;
    }
    this.focus();
    this.open('selected');
  }

  protected clear() {
    this.text.set('');
    this.term.set('');
    this.setValue(null);
    this.focus();
  }

  protected requestValueHelp() {
    this.close();
    this.valueHelpRequested.emit(this.term().trim() || this.lastTyped.trim());
  }

  protected choose(item: OptionItem<K>) {
    const option = item.option;
    this.remember(option);
    if (this.multiple()) {
      this.toggleKey(option);
      if (this.term()) {
        this.text.set('');
        this.term.set('');
        this.emitQuery('', true);
      }
      return;
    }
    this.lastTyped = '';
    this.setValue(option.key);
    this.text.set(option.label);
    this.term.set('');
    this.close();
  }

  /** Remove the token at `index`; `focus` says where focus goes afterwards. */
  protected removeAt(index: number, focus: 'next' | 'prev' | 'input') {
    const values = this.values();
    if (index < 0 || index >= values.length) return;
    const label = this.lookup(values[index]).label;
    const next = values.filter((_, i) => i !== index);
    this.setValues(next);
    this.announcer.announce(this.t().removed(label), 'polite');
    const n = next.length;
    const target =
      focus === 'input' || n === 0
        ? -1
        : focus === 'next'
          ? index < n
            ? index
            : -1
          : Math.max(0, index - 1);
    afterNextRender(
      () => (target < 0 ? this.focus() : this.tokenButtons()[target]?.nativeElement.focus()),
      { injector: this.injector },
    );
  }

  protected onTokenKeydown(event: KeyboardEvent, index: number) {
    const n = this.values().length;
    switch (event.key) {
      case 'ArrowLeft':
        event.preventDefault();
        this.focusToken(Math.max(0, index - 1));
        return;
      case 'ArrowRight':
        event.preventDefault();
        if (index < n - 1) this.focusToken(index + 1);
        else this.focus();
        return;
      case 'Delete':
        event.preventDefault();
        this.removeAt(index, 'next');
        return;
      case 'Backspace':
        event.preventDefault();
        this.removeAt(index, 'prev');
        return;
    }
  }

  // ---------- internals ----------
  private lookup(key: K): CoreComboboxOption<K> {
    return this.optionMap().get(key) ?? this.known().get(key) ?? { key, label: String(key) };
  }

  private remember(...options: readonly CoreComboboxOption<K>[]) {
    if (!options.length) return;
    const map = new Map(this.known());
    for (const o of options) map.set(o.key, o);
    this.known.set(map);
  }

  private setValue(key: K | null) {
    const current = this.value();
    // An empty control value (`new FormControl('')`) and `null` both mean "no choice": turning one into the other is
    // not an edit, so it must not mark the control dirty (that would defeat `datFocusLucMo`, fe-ui-conventions.md §6.5).
    if (current === key || (key === null && (current as unknown) === '')) return;
    this.value.set(key);
    this.onChange(key);
  }

  private setValues(keys: K[]) {
    this.values.set(keys);
    this.onChange(keys);
  }

  private toggleKey(option: CoreComboboxOption<K>) {
    const has = this.values().includes(option.key);
    this.setValues(
      has ? this.values().filter((k) => k !== option.key) : [...this.values(), option.key],
    );
    this.announcer.announce(
      has ? this.t().removed(option.label) : this.t().added(option.label),
      'polite',
    );
  }

  /**
   * Single choice, on leaving the box (or Enter while closed): text matching exactly one label or code picks
   * it, empty text clears the value, anything else goes back to the current label (typed values are blocked).
   */
  private commitText() {
    const text = this.text().trim();
    this.term.set('');
    if (!text) {
      this.text.set('');
      this.setValue(null);
      return;
    }
    const current = this.selectedLabel();
    if (text === current) return;
    const folded = coreFold(text);
    const exact = this.options().find(
      (o) =>
        coreFold(o.label) === folded || (!!o.description && coreFold(o.description) === folded),
    );
    if (exact) {
      this.remember(exact);
      this.setValue(exact.key);
      this.text.set(exact.label);
    } else {
      this.text.set(current);
    }
  }

  /** Escape on a closed list with text: clear it (single choice: the value too). */
  private clearText() {
    this.text.set('');
    this.term.set('');
    this.lastTyped = '';
    if (!this.multiple()) this.setValue(null);
  }

  /** Tokens folded into the "+N" chip are not displayed and cannot take focus: go to the nearest one that is. */
  private focusToken(index: number) {
    const buttons = this.tokenButtons();
    for (let i = Math.min(index, buttons.length - 1); i >= 0; i--) {
      const button = buttons[i].nativeElement;
      if (button.offsetParent !== null) {
        button.focus();
        return;
      }
    }
  }

  private emitQuery(text: string, now = false) {
    clearTimeout(this.timer);
    // Checked when it fires, on the text as it is then: typing "ke" and deleting back to "k" within the debounce emits nothing.
    const fire = () => {
      if (!this.belowMinChars()) this.query.emit(text);
    };
    if (now || !this.debounce()) fire();
    else this.timer = setTimeout(fire, this.debounce());
  }

  /** The list lines up with the whole field frame, not just the text box. */
  private origin(): HTMLElement {
    return this.host.closest<HTMLElement>('.core-form-field__control') ?? this.host;
  }

  private ensureOverlay(origin: HTMLElement): OverlayRef {
    if (this.overlayRef) return this.overlayRef;
    this.overlayRef = this.overlay.create({
      positionStrategy: this.overlay
        .position()
        .flexibleConnectedTo(origin)
        .withFlexibleDimensions(false)
        .withPush(false)
        .withPositions(
          themPhia([
            { originX: 'start', originY: 'bottom', overlayX: 'start', overlayY: 'top' },
            { originX: 'start', originY: 'top', overlayX: 'start', overlayY: 'bottom' },
          ]),
        )
        // Gốc phóng theo phía neo, kể cả khi lật (DESIGN.md §7).
        .withTransformOriginOn('.core-combobox__popup'),
      scrollStrategy: this.overlay.scrollStrategies.reposition(),
      panelClass: 'core-combobox-pane',
    });
    this.overlayRef.outsidePointerEvents().subscribe((event) => {
      if (!this.host.contains(event.target as Node)) this.close();
    });
    return this.overlayRef;
  }

  /**
   * The popup lives in the CDK overlay container, outside the drawer / dialog. While it is open, a modal
   * ancestor owns it (aria-owns) so screen readers treat it as part of the modal.
   */
  private ownByModal(on: boolean) {
    const modal = this.host.closest('[aria-modal="true"]');
    if (!modal) return;
    const ids = (modal.getAttribute('aria-owns') ?? '')
      .split(/\s+/)
      .filter((id) => id && id !== this.popupId);
    if (on) ids.push(this.popupId);
    if (ids.length) modal.setAttribute('aria-owns', ids.join(' '));
    else modal.removeAttribute('aria-owns');
  }
}
