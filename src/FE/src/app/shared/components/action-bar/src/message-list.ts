import {
  ChangeDetectionStrategy,
  Component,
  ViewEncapsulation,
  computed,
  input,
  output,
} from '@angular/core';
import { CoreIcon } from '../../icon/public-api';
import { taoDichThanhThaoTac } from './action-bar-dich';
import { CoreMessage, MESSAGE_ICONS, MESSAGE_ORDER } from './message';

let nextId = 0;

/**
 * Messages grouped by type (errors first). Items with a `target` are buttons that emit `select`;
 * the others are plain text (messages not tied to a field). Used inside the action bar's popover.
 * Group names come from the keys `chung.thanhThaoTac.loai.*` and `.nhomCoSo`.
 */
@Component({
  selector: 'core-message-list',
  imports: [CoreIcon],
  template: `
    @for (g of groups(); track g.type) {
      <div class="core-message-list__group">
        <p class="core-message-list__heading" [id]="uid + '-' + g.type">{{ g.heading }}</p>
        <ul
          class="core-message-list__items"
          role="list"
          [attr.aria-labelledby]="uid + '-' + g.type"
        >
          @for (m of g.items; track m.id) {
            <li>
              @if (m.target) {
                <button
                  type="button"
                  class="core-message-list__item"
                  [attr.data-type]="m.type"
                  (click)="select.emit(m)"
                >
                  <core-icon class="core-message-list__icon" [name]="icons[m.type]" />
                  <span class="core-message-list__text">
                    <span class="core-message-list__title"
                      ><span class="core-visually-hidden">{{ g.label }}: </span>{{ m.title }}</span
                    >
                    @if (m.description) {
                      <span class="core-message-list__description">{{ m.description }}</span>
                    }
                  </span>
                </button>
              } @else {
                <div class="core-message-list__item" [attr.data-type]="m.type">
                  <core-icon class="core-message-list__icon" [name]="icons[m.type]" />
                  <span class="core-message-list__text">
                    <span class="core-message-list__title"
                      ><span class="core-visually-hidden">{{ g.label }}: </span>{{ m.title }}</span
                    >
                    @if (m.description) {
                      <span class="core-message-list__description">{{ m.description }}</span>
                    }
                  </span>
                </div>
              }
            </li>
          }
        </ul>
      </div>
    }
  `,
  styleUrl: './message-list.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: { class: 'core-message-list' },
})
export class CoreMessageList {
  private readonly dich = taoDichThanhThaoTac();
  /** Messages to list; grouped error → warning → info → success. */
  readonly messages = input.required<readonly CoreMessage[]>();
  /** A message with a target was chosen. */
  readonly select = output<CoreMessage>(); // eslint-disable-line @angular-eslint/no-output-native -- tên `select` thuộc API công khai

  protected readonly uid = `core-message-list-${nextId++}`;
  protected readonly icons = MESSAGE_ICONS;
  protected readonly groups = computed(() =>
    MESSAGE_ORDER.map((type) => {
      const items = this.messages().filter((m) => m.type === type);
      return {
        type,
        items,
        label: this.dich.loai(type),
        heading: this.dich.nhom(type, items.length),
      };
    }).filter((g) => g.items.length),
  );
}
