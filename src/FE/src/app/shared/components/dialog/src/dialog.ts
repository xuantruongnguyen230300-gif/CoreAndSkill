import { DIALOG_DATA, Dialog, DialogConfig, DialogRef } from '@angular/cdk/dialog';
import { ComponentType } from '@angular/cdk/overlay';
import {
  ChangeDetectionStrategy,
  Component,
  Injectable,
  TemplateRef,
  Injector,
  ViewEncapsulation,
  booleanAttribute,
  computed,
  inject,
  input,
} from '@angular/core';
import { CoreButton } from '../../button/public-api';
import { ChieuRaHopThoai, VungMoRong } from '../../chuyen-dong-lop-noi';
import { CoreTooltip } from '../../tooltip/public-api';
import { CoreIcon } from '../../icon/public-api';
import { Observable, map } from 'rxjs';

export interface CoreDialogConfig<D = unknown> {
  /** sm 400 (confirm) · md 560 (short form) · lg 720px. */
  size?: 'sm' | 'md' | 'lg';
  data?: D;
  /** Block closing on Escape, backdrop and the close button (e.g. while saving). */
  disableClose?: boolean;
  /** `alertdialog` when the content is a warning that needs an answer. */
  role?: 'dialog' | 'alertdialog';
}

export interface CoreConfirmConfig {
  /** The question: "Xoá vĩnh viễn 3 hồ sơ?". Also the dialog's accessible name. */
  title: string;
  /** Consequence and how to avoid it; the dialog's accessible description. */
  message: string;
  /** Verb + object: "Xoá 3 hồ sơ", "Lưu nháp". */
  confirmLabel: string;
  /** The safe choice. Default "Huỷ". */
  cancelLabel?: string;
  /** Optional third choice, between cancel and confirm: "Bỏ thay đổi". */
  alternateLabel?: string;
  /** `danger`: solid red confirm button; focus always starts on the safe choice. */
  tone?: 'default' | 'danger';
}

/** Escape and the cancel button both answer `'cancel'`. */
export type CoreConfirmResult = 'confirm' | 'alternate' | 'cancel';

/** Tone of a message box: icon (and its colour) before the title. */
export type CoreDialogTone = 'info' | 'success' | 'warning' | 'danger';

export interface CoreNotifyConfig {
  /** What happened: "Không lưu được hồ sơ". Also the dialog's accessible name. */
  title: string;
  /** Why, and what to do next; the dialog's accessible description. */
  message: string;
  /** Icon before the title. Default `info`. */
  tone?: CoreDialogTone;
  /** Extra information that differs from `message` (error code, time, request id), behind "Xem chi tiết". */
  details?: string;
  /** Label of the disclosure button. Default "Xem chi tiết". */
  detailsLabel?: string;
  /** Label of the only button. Default "Đóng". */
  closeLabel?: string;
}

/** Icon per tone; `question` is the icon of a confirmation. */
const TONE_ICONS = {
  info: 'information',
  success: 'sys-enter-2',
  warning: 'alert',
  danger: 'error',
  question: 'sys-help-2',
} as const;

let nextId = 0;

/**
 * Focus lúc mở hộp thoại (Dialog.md mục *Accessibility*): phần tử tương tác đầu của thân rồi chân, KHÔNG bao giờ nút Đóng
 * ở đầu hộp — `first-tabbable` của CDK vào đúng nút đó (nó đứng đầu DOM), lời chú của nút nuốt Escape đầu tiên và người
 * dùng bàn phím gõ Enter theo phản xạ sẽ đóng hộp. Không có phần tử nào thì CDK đặt focus lên chính hộp.
 */
const FOCUS_LUC_MO =
  '.core-dialog__body :is(input:not([type="hidden"]), select, textarea, button, a[href], [tabindex]:not([tabindex="-1"])):not([disabled]):not([readonly]),' +
  ' .core-dialog__footer :is(button, a[href], [tabindex]:not([tabindex="-1"])):not([disabled])';

type BaseConfig = { id: string } & Pick<
  DialogConfig,
  | 'role'
  | 'ariaModal'
  | 'ariaLabelledBy'
  | 'panelClass'
  | 'backdropClass'
  | 'maxWidth'
  | 'restoreFocus'
>;

/**
 * Modal dialog in the middle of the screen, on CDK Dialog: focus trapped, Escape closes, focus returns to the
 * trigger. `open()` takes content built with `<core-dialog-layout>` (its title names the dialog); `confirm()` is
 * the ready-made question with two or three answers.
 */
@Injectable({ providedIn: 'root' })
export class CoreDialog {
  private readonly dialog = inject(Dialog);

  open<R = unknown, D = unknown, C = unknown>(
    content: ComponentType<C> | TemplateRef<C>,
    config: CoreDialogConfig<D> = {},
  ): DialogRef<R, C> {
    return this.moCdk<R, D, C>(content, {
      ...this.base(config.size ?? 'md', config.role ?? 'dialog'),
      data: config.data,
      disableClose: config.disableClose,
      autoFocus: FOCUS_LUC_MO,
    });
  }

  /** Opens right away; emits the answer once when the dialog closes. */
  confirm(config: CoreConfirmConfig): Observable<CoreConfirmResult> {
    const base = this.base('sm', 'alertdialog');
    const ref = this.moCdk<CoreConfirmResult, CoreConfirmConfig, CoreConfirmDialog>(
      CoreConfirmDialog,
      {
        ...base,
        data: config,
        ariaDescribedBy: `${base.id}-description`,
        // The backdrop does not answer for the user; Escape does ("cancel"), handled by the dialog itself.
        disableClose: true,
        autoFocus: '[data-autofocus]',
      },
    );
    return ref.closed.pipe(map((result) => result ?? 'cancel'));
  }

  /**
   * Message box with one "Đóng" button: a message the user must read that is not tied to a field
   * (a system error that blocks the flow, a result with a number to copy). Emits once when it closes.
   */
  notify(config: CoreNotifyConfig): Observable<void> {
    const base = this.base('sm', 'alertdialog');
    const ref = this.moCdk<void, CoreNotifyConfig, CoreNotifyDialog>(CoreNotifyDialog, {
      ...base,
      data: config,
      ariaDescribedBy: `${base.id}-description`,
      // The user acknowledges with the button or Escape (handled by the dialog); a stray click outside does not.
      disableClose: true,
      autoFocus: '[data-autofocus]',
    });
    return ref.closed.pipe(map(() => undefined));
  }

  /**
   * Mở qua CDK Dialog có chiều ra (DESIGN.md §7, ADR-0173 qđ 4.2): `closePredicate` bọc bởi điểm chặn chung — lần đóng
   * đầu chạy chiều ra rồi mới đóng thật. Mọi hộp của mã này đi qua đây; mở bằng `Dialog.open` trực tiếp thì mất chiều ra.
   */
  private moCdk<R, D, C>(
    content: ComponentType<C> | TemplateRef<C>,
    config: DialogConfig<D, DialogRef<R, C>>,
  ): DialogRef<R, C> {
    const opener = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const chieuRa = new ChieuRaHopThoai({ opener });
    const ref = this.dialog.open<R, D, C>(content, {
      ...config,
      closePredicate: chieuRa.boc(),
    });
    chieuRa.gan(ref);
    return ref;
  }

  private base(size: 'sm' | 'md' | 'lg', role: 'dialog' | 'alertdialog'): BaseConfig {
    const id = `core-dialog-${nextId++}`;
    return {
      id,
      role,
      ariaModal: true,
      // Named by the visible title of <core-dialog-layout>, which uses this id.
      ariaLabelledBy: `${id}-title`,
      panelClass: ['core-dialog-pane', `core-dialog-pane--${size}`],
      backdropClass: 'core-dialog-backdrop',
      maxWidth: '100vw',
      restoreFocus: true,
    };
  }
}

/**
 * Dialog frame: title (names the dialog), description, close button, scrolling body, footer (`[coreDialogFooter]`).
 * With `tone` the tone icon sits in a round badge on the left, and header, body and footer stack in the right column.
 */
@Component({
  selector: 'core-dialog-layout',
  imports: [CoreButton, CoreIcon, CoreTooltip],
  template: `
    @if (tone(); as t) {
      <span class="core-dialog__icon" [attr.data-tone]="t"><core-icon [name]="toneIcon()!" /></span>
    }
    <div class="core-dialog__header">
      <div class="core-dialog__titles">
        <h2 class="core-dialog__title" [id]="titleId">{{ title() }}</h2>
        @if (description()) {
          <p class="core-dialog__description" [id]="descriptionId">{{ description() }}</p>
        }
      </div>
      @if (closable()) {
        <button
          coreIconButton
          variant="ghost"
          type="button"
          aria-label="Đóng"
          coreTooltip="Đóng"
          (click)="close()"
        >
          <core-icon name="decline" />
        </button>
      }
    </div>
    <div class="core-dialog__body"><ng-content /></div>
    <div class="core-dialog__footer"><ng-content select="[coreDialogFooter]" /></div>
  `,
  styleUrls: ['./dialog.scss', './dialog.chuyen-dong.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  // The title input must not leave a native title attribute (browser tooltip over the whole dialog).
  // `data-tone`: hộp có vòng icon thì bố cục hai cột — vòng ở trái, đầu/thân/chân ở cột phải (dialog.scss).
  host: { class: 'core-dialog', '[attr.title]': 'null', '[attr.data-tone]': 'tone() ?? null' },
})
export class CoreDialogLayout {
  protected readonly ref = inject(DialogRef, { optional: true });
  readonly title = input.required<string>();
  readonly description = input<string>();
  /** Show the close button in the header. */
  readonly closable = input(true, { transform: booleanAttribute });
  /**
   * Decorative icon before the title (info, success, warning, danger; `question` for a confirmation); the title itself says what happened.
   */
  readonly tone = input<CoreDialogTone | 'question'>();

  protected readonly toneIcon = computed(() => {
    const tone = this.tone();
    return tone ? TONE_ICONS[tone] : null;
  });

  protected readonly titleId = `${this.ref?.id ?? 'core-dialog'}-title`;
  protected readonly descriptionId = `${this.ref?.id ?? 'core-dialog'}-description`;

  /** The close button obeys `disableClose` too (e.g. set `ref.disableClose = true` while saving). */
  protected close() {
    if (this.ref && !this.ref.disableClose) this.ref.close();
  }
}

/** Content of `CoreDialog.confirm()`. */
@Component({
  selector: 'core-confirm-dialog',
  imports: [CoreButton, CoreDialogLayout],
  template: `
    <core-dialog-layout [title]="config.title" [description]="config.message" [closable]="false">
      <ng-container ngProjectAs="[coreDialogFooter]">
        <button coreButton type="button" data-autofocus (click)="ref.close('cancel')">
          {{ config.cancelLabel ?? 'Huỷ' }}
        </button>
        @if (config.alternateLabel) {
          <button coreButton type="button" (click)="ref.close('alternate')">
            {{ config.alternateLabel }}
          </button>
        }
        <button
          coreButton
          [variant]="danger ? 'danger' : 'primary'"
          type="button"
          (click)="ref.close('confirm')"
        >
          {{ config.confirmLabel }}
        </button>
      </ng-container>
    </core-dialog-layout>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'core-confirm-dialog', '(keydown.escape)': 'ref.close("cancel")' },
})
export class CoreConfirmDialog {
  protected readonly ref = inject<DialogRef<CoreConfirmResult>>(DialogRef);
  protected readonly config = inject<CoreConfirmConfig>(DIALOG_DATA);
  protected readonly danger = this.config.tone === 'danger';
}

let nextDetailsId = 0;

/** Content of `CoreDialog.notify()`: tone icon, title, message, optional "Xem chi tiết" disclosure, one "Đóng". */
@Component({
  selector: 'core-notify-dialog',
  imports: [CoreButton, CoreDialogLayout, CoreIcon],
  template: `
    <core-dialog-layout
      [title]="config.title"
      [description]="config.message"
      [tone]="config.tone ?? 'info'"
      [closable]="false"
    >
      @if (config.details) {
        <div class="core-dialog__disclosure">
          <button
            coreButton
            variant="ghost"
            size="sm"
            type="button"
            class="core-dialog__details-toggle"
            [id]="detailsId + '-toggle'"
            [attr.aria-expanded]="vung.dich()"
            [attr.aria-controls]="detailsId"
            (click)="vung.toggle(vungLuoi)"
          >
            <core-icon
              name="slim-arrow-right"
              class="core-dialog__details-chevron"
              [attr.data-expanded]="vung.dich() || null"
            />
            {{ config.detailsLabel ?? 'Xem chi tiết' }}
          </button>
          <!-- Vùng mở rộng (§7): grid-template-rows 0fr ↔ 1fr; hidden khi thu xong, inert lúc thu. -->
          <div
            #vungLuoi
            class="core-dialog__details-grid"
            [hidden]="!vung.hien()"
            [attr.data-open]="vung.mo() || null"
            [attr.inert]="vung.mo() ? null : ''"
            (transitionend)="vung.khiChuyenXong($event)"
          >
            <div class="core-dialog__details-clip">
              <!-- Long details scroll: the region is focusable so keyboard users can scroll it too. -->
              <div
                class="core-dialog__details"
                data-core-fade
                role="region"
                tabindex="0"
                [id]="detailsId"
                [attr.aria-labelledby]="detailsId + '-toggle'"
              >
                {{ config.details }}
              </div>
            </div>
          </div>
        </div>
      }
      <ng-container ngProjectAs="[coreDialogFooter]">
        <button coreButton type="button" data-autofocus (click)="ref.close()">
          {{ config.closeLabel ?? 'Đóng' }}
        </button>
      </ng-container>
    </core-dialog-layout>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'core-notify-dialog', '(keydown.escape)': 'ref.close()' },
})
export class CoreNotifyDialog {
  protected readonly ref = inject<DialogRef<void>>(DialogRef);
  protected readonly config = inject<CoreNotifyConfig>(DIALOG_DATA);
  protected readonly vung = new VungMoRong(inject(Injector));
  protected readonly detailsId = `core-dialog-details-${nextDetailsId++}`;
}
