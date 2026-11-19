import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  ViewEncapsulation,
  afterRenderEffect,
  booleanAttribute,
  computed,
  forwardRef,
  inject,
  input,
  model,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
import { CoreIcon } from '../../icon/public-api';
import { CoreTooltip } from '../../tooltip/public-api';

let nextId = 0;

/**
 * A group of checkboxes: `fieldset` + `legend`, a hint under the legend and one error for the whole group,
 * shown below it. Holds no value (each `core-checkbox` keeps its own); passes error, disabled and read-only
 * down to every checkbox inside.
 */
@Component({
  selector: 'core-checkbox-group',
  imports: [CoreIcon, CoreTooltip],
  template: `
    <fieldset
      class="core-checkbox-group__fieldset"
      [disabled]="disabled()"
      [attr.aria-describedby]="describedBy()"
    >
      <legend class="core-checkbox-group__label">
        {{ label() }}
        @if (required()) {
          <span class="core-checkbox-group__required" aria-hidden="true">*</span>
          <span class="core-visually-hidden"> {{ requiredLabel() }}</span>
        }
      </legend>
      @if (hint()) {
        <p class="core-checkbox-group__hint" [id]="hintId">{{ hint() }}</p>
      }
      <div class="core-checkbox-group__options">
        <ng-content />
      </div>
      <!-- Slot is kept (one line) whenever the consumer binds error, so an error appearing never moves what is below. -->
      @if (error() !== undefined) {
        <p class="core-checkbox-group__error" [id]="errorId" [coreTooltip]="error() ?? ''">
          @if (error()) {
            <core-icon name="error" />
          }
          <span class="core-checkbox-group__error-text">{{ error() }}</span>
        </p>
      }
    </fieldset>
  `,
  styleUrl: './checkbox.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: {
    class: 'core-checkbox-group',
    '[attr.data-orientation]': 'orientation()',
    '[attr.data-invalid]': 'error() ? "" : null',
    '[attr.data-readonly]': 'readonly() || null',
  },
})
export class CoreCheckboxGroup {
  /** The group's question (legend). Put the selection rule in brackets: "(chọn ít nhất một)". */
  readonly label = input.required<string>();
  /** Help text under the legend. */
  readonly hint = input<string>();
  /** One error for the whole group, shown below it; every checkbox inside is marked invalid. Binding it (even to null) keeps one line of room, so the error never shifts the layout. */
  readonly error = input<string | null>();
  /** Show `*` after the legend and announce `requiredLabel` (a group role has no aria-required). */
  readonly required = input(false, { transform: booleanAttribute });
  /** Hidden words read after the legend when `required` (i18n). */
  readonly requiredLabel = input('(bắt buộc)');
  /** Vertical in forms; horizontal only for 2–3 short labels. */
  readonly orientation = input<'vertical' | 'horizontal'>('vertical');
  /** Disable every checkbox in the group. */
  readonly disabled = input(false, { transform: booleanAttribute });
  /** Every checkbox in the group is read-only (focusable, cannot be changed). */
  readonly readonly = input(false, { transform: booleanAttribute });

  private readonly id = `core-checkbox-group-${nextId++}`;
  protected readonly hintId = `${this.id}-hint`;
  protected readonly errorId = `${this.id}-error`;
  protected readonly describedBy = computed(
    () =>
      [this.hint() ? this.hintId : '', this.error() ? this.errorId : '']
        .filter(Boolean)
        .join(' ') || null,
  );
}

/**
 * Native checkbox drawn with CSS (square, rounded) and a label that enlarges the hit area to ≥ 28px.
 * Works with `[(checked)]` or Angular forms. `hideLabel` for table row selection (label still announced).
 * `hint` adds helper text below the label; `error` an error for this box alone (a required confirmation).
 */
@Component({
  selector: 'core-checkbox',
  imports: [CoreIcon, CoreTooltip],
  template: `
    <label class="core-checkbox__label">
      <input
        #box
        type="checkbox"
        class="core-checkbox__input"
        [checked]="checked()"
        [indeterminate]="indeterminate()"
        [disabled]="isDisabled()"
        [attr.aria-describedby]="describedBy()"
        [attr.aria-invalid]="isInvalid() || null"
        [attr.aria-required]="required() || null"
        [attr.aria-readonly]="isReadonly() || null"
        (click)="guardReadonly($event)"
        (change)="onChange($event)"
        (blur)="onTouched()"
      />
      <span class="core-checkbox__text" [class.core-visually-hidden]="hideLabel()">
        {{ label() }}
        @if (required()) {
          <span class="core-checkbox__required" aria-hidden="true">*</span>
        }
      </span>
    </label>
    <!-- Outside the label: descriptions, not part of the name. -->
    @if (error() !== undefined) {
      <p class="core-checkbox__error" [id]="errorId" [coreTooltip]="error() ?? ''">
        @if (error()) {
          <core-icon name="error" />
        }
        <span class="core-checkbox__error-text">{{ error() }}</span>
      </p>
    }
    @if (hint()) {
      <p class="core-checkbox__hint" [id]="hintId">{{ hint() }}</p>
    }
  `,
  styleUrl: './checkbox.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  providers: [
    { provide: NG_VALUE_ACCESSOR, useExisting: forwardRef(() => CoreCheckbox), multi: true },
  ],
  host: {
    class: 'core-checkbox',
    '[attr.data-invalid]': 'isInvalid() || null',
    '[attr.data-readonly]': 'isReadonly() || null',
    '(pointerdown)': 'rememberModifiers($event)',
    '(keydown)': 'rememberModifiers($event)',
  },
})
export class CoreCheckbox implements ControlValueAccessor {
  readonly checked = model(false);
  /** Mixed state ("some rows selected"). */
  readonly indeterminate = input(false, { transform: booleanAttribute });
  readonly label = input.required<string>();
  readonly hideLabel = input(false, { transform: booleanAttribute });
  /** Helper text below the label: what choosing it means or requires. Read after the name and state. */
  readonly hint = input<string>();
  /** Error for this box alone (e.g. a required confirmation): shown below it, marks it invalid. Binding it (even to null) keeps one line of room. */
  readonly error = input<string | null>();
  /** Mark the box invalid without its own message (the message is on the group or elsewhere). */
  readonly invalid = input(false, { transform: booleanAttribute });
  /** Show `*` after the label and set aria-required (not the native attribute: no browser error bubble). */
  readonly required = input(false, { transform: booleanAttribute });
  /** Read-only inside a form being edited: focusable, but clicks and Space do not change it. */
  readonly readonly = input(false, { transform: booleanAttribute });
  readonly disabled = input(false, { transform: booleanAttribute });

  private readonly group = inject(CoreCheckboxGroup, { optional: true });
  private readonly id = `core-checkbox-${nextId++}`;
  protected readonly hintId = `${this.id}-hint`;
  protected readonly errorId = `${this.id}-error`;

  /**
   * User toggled the box, with whether Shift was held — for range selection in tables
   * (`CoreSelection.select(key, checked, { range: shiftKey })`, the Gmail / Windows Explorer convention).
   */
  readonly toggled = output<{ checked: boolean; shiftKey: boolean }>();

  private readonly formDisabled = signal(false);
  protected readonly isDisabled = computed(
    () => this.disabled() || this.formDisabled() || !!this.group?.disabled(),
  );
  protected readonly isReadonly = computed(() => this.readonly() || !!this.group?.readonly());
  protected readonly isInvalid = computed(
    () => this.invalid() || !!this.error() || !!this.group?.error(),
  );
  protected readonly describedBy = computed(
    () =>
      [this.error() ? this.errorId : '', this.hint() ? this.hintId : '']
        .filter(Boolean)
        .join(' ') || null,
  );
  private onChangeFn: (v: boolean) => void = () => undefined;
  protected onTouched: () => void = () => undefined;
  /** Taken from the real pointer/key event: `change` itself carries no modifier keys. */
  private shiftKey = false;
  private readonly box = viewChild.required<ElementRef<HTMLInputElement>>('box');

  constructor() {
    // The [checked] binding alone misses one case: the user ticks the box, then the value goes back
    // (a form resets it) before the next render — the binding still holds the old value, so it writes
    // nothing while the browser shows the tick. Re-applying on every change keeps the box true to `checked`.
    afterRenderEffect({
      write: () => {
        this.box().nativeElement.checked = this.checked();
      },
    });
  }

  protected rememberModifiers(event: PointerEvent | KeyboardEvent) {
    this.shiftKey = event.shiftKey;
  }

  /** A native checkbox has no readonly attribute: cancelling the click keeps its state (mouse and Space). */
  protected guardReadonly(event: MouseEvent) {
    if (this.isReadonly()) event.preventDefault();
  }

  protected onChange(event: Event) {
    const value = (event.target as HTMLInputElement).checked;
    this.checked.set(value);
    this.onChangeFn(value);
    this.toggled.emit({ checked: value, shiftKey: this.shiftKey });
    this.shiftKey = false;
  }

  writeValue(value: boolean): void {
    this.checked.set(!!value);
  }
  registerOnChange(fn: (v: boolean) => void): void {
    this.onChangeFn = fn;
  }
  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }
  setDisabledState(disabled: boolean): void {
    this.formDisabled.set(disabled);
  }
}
