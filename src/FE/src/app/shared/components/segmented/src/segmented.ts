import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  ViewEncapsulation,
  afterRenderEffect,
  booleanAttribute,
  computed,
  effect,
  forwardRef,
  inject,
  input,
  isDevMode,
  model,
  output,
  signal,
  viewChildren,
} from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
import { CoreIcon, CoreIconName } from '../../icon/public-api';
import { CoreTooltip } from '../../tooltip/public-api';

export interface CoreSegmentedOption<T extends string = string> {
  value: T;
  label: string;
  icon?: CoreIconName;
  /** This option cannot be picked (the others still can). */
  disabled?: boolean;
}

let nextId = 0;

/**
 * Pick one of 2–5 visible options (view switch, theme, period). Built on native radios:
 * arrow keys, form semantics and screen-reader support come from the browser.
 * `iconOnly` hides labels visually (still announced) and shows them as tooltips. `showLabel` shows the group
 * name above the options, like a form-field label. Works with `[(value)]` or Angular forms.
 */
@Component({
  selector: 'core-segmented',
  imports: [CoreIcon, CoreTooltip],
  template: `
    <fieldset
      class="core-segmented__group"
      [disabled]="isDisabled()"
      [attr.aria-busy]="loading() || null"
      (focusout)="onFocusOut($event)"
    >
      <!-- One legend, visible or not: the group name is announced once either way. -->
      <legend class="core-segmented__label" [class.core-visually-hidden]="!showLabel()">
        {{ label() }}
      </legend>
      <div class="core-segmented__track">
        <!-- Núm chung: một phần tử trang trí, trượt bằng transform tới option đang chọn (Segmented.md, mục đổi chọn). Các
             option cùng bề rộng nên vị trí và bề rộng núm tính bằng CSS từ số option và chỉ số đang chọn. Chỉ có mặt khi có
             một option đang chọn, nên lần vẽ đầu núm nằm thẳng chỗ, không trượt. -->
        @if (chiSoChon() >= 0) {
          <span
            class="core-segmented__thumb"
            aria-hidden="true"
            [style.--_n]="options().length"
            [style.--_i]="chiSoChon()"
          ></span>
        }
        @for (o of options(); track o.value) {
          <label
            class="core-segmented__option"
            [coreTooltip]="iconOnly() ? o.label : ''"
            coreTooltipPosition="bottom"
          >
            <input
              #radio
              type="radio"
              [name]="name"
              [value]="o.value"
              [checked]="o.value === value()"
              [disabled]="!!o.disabled"
              (click)="guardLoading($event)"
              (change)="select(o.value)"
            />
            <span class="core-segmented__face">
              @if (o.icon) {
                <core-icon [name]="o.icon" />
              }
              <span [class.core-visually-hidden]="iconOnly() && o.icon">{{ o.label }}</span>
            </span>
          </label>
        }
      </div>
    </fieldset>
  `,
  styleUrl: './segmented.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  providers: [
    { provide: NG_VALUE_ACCESSOR, useExisting: forwardRef(() => CoreSegmented), multi: true },
  ],
  host: {
    class: 'core-segmented',
    '[attr.data-size]': 'size()',
    '[attr.data-icon-only]': 'iconOnly() || null',
    '[attr.data-show-label]': 'showLabel() || null',
    '[attr.data-disabled]': 'isDisabled() || null',
  },
})
export class CoreSegmented<T extends string = string> implements ControlValueAccessor {
  /** Group name announced by screen readers (legend). */
  readonly label = input.required<string>();
  readonly options = input.required<CoreSegmentedOption<T>[]>();
  /** Selected value (two-way). */
  readonly value = model<T>();
  readonly size = input<'sm' | 'md'>('md');
  /** Show icons only; labels become tooltips and stay available to assistive tech. */
  readonly iconOnly = input(false, { transform: booleanAttribute });
  /**
   * Show `label` above the options, styled like a form-field label (in forms, next to `core-form-field`s).
   * It is the same legend, so the group name is still announced once.
   */
  readonly showLabel = input(false, { transform: booleanAttribute });
  /** Disable the whole group. Disable a single option with `CoreSegmentedOption.disabled`. */
  readonly disabled = input(false, { transform: booleanAttribute });
  /** Keeps the value and ignores clicks and arrow keys (aria-busy) until the consumer clears it. */
  readonly loading = input(false, { transform: booleanAttribute });
  /** Emits the new value only when the user picks a different option (not on form writes, disabled or loading). */
  readonly selected = output<T>();
  protected readonly name = `core-segmented-${nextId++}`;

  private readonly host: HTMLElement = inject(ElementRef).nativeElement;
  private readonly radios = viewChildren<ElementRef<HTMLInputElement>>('radio');
  private readonly formDisabled = signal(false);
  /** Chỉ số option đang chọn trong `options`; -1 khi chưa chọn gì (không vẽ núm). */
  protected readonly chiSoChon = computed(() => {
    const value = this.value();
    return this.options().findIndex((o) => o.value === value);
  });
  protected readonly isDisabled = computed(() => this.disabled() || this.formDisabled());
  private onChangeFn: (v: T | undefined) => void = () => undefined;
  private onTouched: () => void = () => undefined;

  constructor() {
    // The [checked] binding alone misses one case: the user picks B, then the value goes back to A
    // (a form resets it) before the next render — the binding still holds A, so it writes nothing while the
    // browser shows B. Re-applying on every value change keeps the radios true to `value`.
    afterRenderEffect({
      write: () => {
        const value = this.value();
        for (const { nativeElement: radio } of this.radios()) radio.checked = radio.value === value;
      },
    });

    // `iconOnly` hides the label of an option that has an icon; an option without one keeps its visible label, so the
    // group mixes icons and words. Dev mode only warns (Segmented.md *Cần chốt* 7) — the option type stays one shape.
    if (isDevMode()) {
      effect(() => {
        if (!this.iconOnly()) return;
        const thieu = this.options().filter((o) => !o.icon);
        if (thieu.length) {
          console.warn(
            `[core-segmented] iconOnly: option(s) without an icon keep a visible label: ${thieu.map((o) => o.value).join(', ')}.`,
            this.host,
          );
        }
      });
    }
  }

  /** A native radio checks itself on click and arrow keys (which click): cancelling the click restores it. */
  protected guardLoading(event: Event) {
    if (this.loading()) event.preventDefault();
  }

  protected select(value: T) {
    if (this.loading() || this.isDisabled()) return;
    this.value.set(value);
    this.onChangeFn(value);
    this.selected.emit(value);
  }

  protected onFocusOut(event: FocusEvent) {
    if (!this.host.contains(event.relatedTarget as Node | null)) this.onTouched();
  }

  writeValue(value: T | null | undefined): void {
    this.value.set(value ?? undefined);
  }
  registerOnChange(fn: (v: T | undefined) => void): void {
    this.onChangeFn = fn;
  }
  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }
  setDisabledState(disabled: boolean): void {
    this.formDisabled.set(disabled);
  }
}
