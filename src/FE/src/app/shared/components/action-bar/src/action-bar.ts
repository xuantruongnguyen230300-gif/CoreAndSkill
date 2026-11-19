import {
  ChangeDetectionStrategy,
  Component,
  Injector,
  ViewEncapsulation,
  afterNextRender,
  computed,
  inject,
  input,
  output,
  viewChild,
} from '@angular/core';
import { CoreButton } from '../../button/public-api';
import { CoreIcon } from '../../icon/public-api';
import { CorePopover, CorePopoverTrigger } from '../../popover/public-api';
import { CoreTooltip } from '../../tooltip/public-api';
import { taoDichThanhThaoTac } from './action-bar-dich';
import { CoreMessageList } from './message-list';
import {
  CoreMessage,
  CoreMessageType,
  MESSAGE_ICONS,
  MESSAGE_ORDER,
  coreFocusMessageTarget,
  countByType,
} from './message';

/**
 * Bar stuck to the bottom of the content area for the finishing actions of an edit/create page (Lưu, Huỷ, Gửi
 * duyệt). Start: the message button (icon + count of the most severe type) that opens the message list. End: a
 * status text (`[coreActionBarStatus]`) and the buttons — the plain ones first, "Huỷ" next, the primary button last
 * (outermost right). Only on pages that have finishing actions. All texts read the keys `chung.thanhThaoTac.*`.
 */
@Component({
  selector: 'core-action-bar',
  imports: [CoreButton, CoreIcon, CoreMessageList, CorePopover, CorePopoverTrigger, CoreTooltip],
  template: `
    <!-- No messages: the start area takes no room, so no flex gap is left before the actions. -->
    <div class="core-action-bar__start" [hidden]="!messages().length">
      @if (messages().length) {
        <button
          coreButton
          type="button"
          class="core-action-bar__messages"
          corePopoverPosition="top"
          [attr.data-type]="severity()"
          [corePopoverTriggerFor]="list"
          [coreTooltip]="summary()"
          [attr.aria-label]="summary()"
        >
          <!-- The name ("Thông báo: 2 lỗi, 1 cảnh báo") contains the visible count (WCAG 2.5.3). -->
          <core-icon [name]="icons[severity()]" />
          <span class="core-action-bar__count">{{ counts()[severity()] }}</span>
        </button>
      }
      <core-popover #list [title]="dich.tieuDe(messages().length)">
        <core-message-list [messages]="messages()" (select)="choose($event)" />
      </core-popover>
    </div>
    <div class="core-action-bar__end">
      <span class="core-action-bar__status"><ng-content select="[coreActionBarStatus]" /></span>
      <div class="core-action-bar__actions"><ng-content /></div>
    </div>
  `,
  styleUrl: './action-bar.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: { class: 'core-action-bar', role: 'region', '[attr.aria-label]': 'label() ?? dich.nhan()' },
})
export class CoreActionBar {
  private readonly injector = inject(Injector);
  protected readonly dich = taoDichThanhThaoTac();
  /** Messages of the form; none → no message button. */
  readonly messages = input<readonly CoreMessage[]>([]);
  /** Name of the region landmark; `null` reads the key `chung.thanhThaoTac.nhan`. Give each bar its own name when a page has several. */
  readonly label = input<string | null>(null);
  /** The user chose a message: reveal its section/tab if needed; focus moves to its target after the next render. */
  readonly messageSelect = output<CoreMessage>();

  private readonly trigger = viewChild(CorePopoverTrigger);
  private readonly popover = viewChild.required<CorePopover>('list');

  protected readonly icons = MESSAGE_ICONS;
  protected readonly counts = computed(() => countByType(this.messages()));
  /** Most severe type present. */
  protected readonly severity = computed<CoreMessageType>(
    () => MESSAGE_ORDER.find((t) => this.counts()[t] > 0) ?? 'info',
  );
  protected readonly summary = computed(() => this.dich.tomTat(this.counts(), MESSAGE_ORDER));

  /** Open the message list (after "Lưu" found errors); focus moves to the first message. */
  openMessages() {
    // Pages call this right after setting the messages: open once the button and the list have rendered them.
    afterNextRender(() => this.trigger()?.open(), { injector: this.injector });
  }

  closeMessages() {
    this.popover().close();
  }

  protected choose(message: CoreMessage) {
    this.popover().close({ restoreFocus: false });
    this.messageSelect.emit(message);
    // The page may open a tab or a section first; focus once that has rendered.
    afterNextRender(() => coreFocusMessageTarget(message.target), { injector: this.injector });
  }
}
