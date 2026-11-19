import {
  ChangeDetectionStrategy,
  Component,
  ViewEncapsulation,
  computed,
  inject,
  input,
  signal,
} from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { CoreButton } from '../../button/public-api';
import { CoreDialog } from '../../dialog/public-api';
import { CoreIcon } from '../../icon/public-api';
import {
  CoreMenu,
  CoreMenuGroup,
  CoreMenuItem,
  CoreMenuItemRadio,
  CoreMenuLabel,
  CoreMenuSeparator,
  CoreMenuTrigger,
} from '../../menu/public-api';
import { CoreTooltip } from '../../tooltip/public-api';
import {
  CORE_VIEW_MANAGER_KEYS,
  type CoreViewManagerTexts,
  type DialogData,
  fill,
} from './view-manager-texts';
import { CoreViewManageDialog } from './view-manage-dialog';
import { CoreViewSaveDialog } from './view-save-dialog';
import { CoreViews } from './views';

export { CORE_VIEW_MANAGER_KEYS };
export type { CoreViewManagerTexts };

/**
 * "Chế độ xem" at the head of a list: the name of the view in use ("Đã sửa" when the screen differs from it),
 * a menu to pick a view, "Lưu", "Lưu thành…", "Quản lý…". State lives in `CoreViews`.
 */
@Component({
  selector: 'core-view-manager',
  imports: [
    CoreButton,
    CoreIcon,
    CoreMenu,
    CoreMenuGroup,
    CoreMenuItem,
    CoreMenuItemRadio,
    CoreMenuLabel,
    CoreMenuSeparator,
    CoreMenuTrigger,
    CoreTooltip,
  ],
  template: `
    <button
      coreButton
      variant="ghost"
      type="button"
      class="core-view-manager__trigger"
      [coreMenuTriggerFor]="menu"
      [coreTooltip]="views().selected().name"
    >
      <span class="core-visually-hidden">{{ l().trigger }}: </span>
      <span class="core-view-manager__name">{{ views().selected().name }}</span>
      @if (views().modified()) {
        <span class="core-visually-hidden">, </span>
        <span class="core-view-manager__modified">{{ l().modified }}</span>
      }
      <core-icon name="slim-arrow-down" />
    </button>
    <span class="core-visually-hidden" role="status">{{ status() }}</span>

    <ng-template #menu>
      <div coreMenu class="core-view-manager__menu">
        <div coreMenuLabel>{{ l().menu }}</div>
        <div coreMenuGroup [label]="l().menu">
          @for (v of views().views(); track v.id) {
            <button
              coreMenuItemRadio
              [checked]="v.id === views().selectedId()"
              (triggered)="choose(v.id)"
            >
              <span class="core-view-manager__item">{{ v.name }}</span>
              @if (v.id === views().defaultId()) {
                <span class="core-view-manager__default">{{ l().defaultMark }}</span>
              }
            </button>
          }
        </div>
        <div coreMenuSeparator></div>
        <button coreMenuItem [disabled]="!canSave()" (triggered)="save()">
          <core-icon name="save" />{{ l().save }}
          @if (!canSave()) {
            <span class="core-visually-hidden"
              >,
              {{
                views().selected().standard ? l().saveStandardReason : l().saveUnchangedReason
              }}</span
            >
          }
        </button>
        <button coreMenuItem (triggered)="openSaveAs()">
          <core-icon name="bookmark" />{{ l().saveAs }}
        </button>
        <button coreMenuItem (triggered)="openManage()">
          <core-icon name="settings" />{{ l().manage }}
        </button>
      </div>
    </ng-template>
  `,
  styleUrl: './view-manager.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: { class: 'core-view-manager', '[attr.data-modified]': 'views().modified() || null' },
})
export class CoreViewManager {
  private readonly dialog = inject(CoreDialog);
  /** Saved views of this list (one instance per list or tab). */
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  readonly views = input.required<CoreViews<any>>();
  /** Ghi đè từng chuỗi cho MỘT thể hiện; chuỗi vắng lấy từ khoá dịch. `{{ten}}` được thay bằng tên chế độ xem. */
  readonly texts = input<Partial<CoreViewManagerTexts>>({});

  private readonly dichVu = inject(TranslateService, { optional: true });
  /** Chuỗi đã giải: `texts` thắng, rồi khoá dịch; không có `TranslateService` thì hiện chính khoá. */
  protected readonly l = computed<CoreViewManagerTexts>(() => {
    const ghiDe = this.texts();
    const kq = {} as Record<keyof CoreViewManagerTexts, string>;
    for (const [k, khoa] of Object.entries(CORE_VIEW_MANAGER_KEYS) as [
      keyof CoreViewManagerTexts,
      string,
    ][]) {
      kq[k] = ghiDe[k] ?? (this.dichVu ? String(this.dichVu.instant(khoa)) : khoa);
    }
    return kq;
  });
  protected readonly canSave = computed(
    () => !this.views().selected().standard && this.views().modified(),
  );
  protected readonly status = signal('');

  protected choose(id: string) {
    this.views().select(id);
    this.status.set(fill(this.l().applied, this.views().selected().name));
  }

  protected async save() {
    if (!this.canSave()) return;
    try {
      await this.views().save();
      this.status.set(fill(this.l().saved, this.views().selected().name));
    } catch {
      this.status.set(this.l().failed);
    }
  }

  protected openSaveAs() {
    this.afterMenu(() =>
      this.dialog
        .open<string, DialogData>(CoreViewSaveDialog, {
          size: 'sm',
          data: { views: this.views(), texts: this.l() },
        })
        .closed.subscribe((name) => name && this.status.set(fill(this.l().saved, name))),
    );
  }

  protected openManage() {
    this.afterMenu(() =>
      this.dialog
        .open<boolean, DialogData>(CoreViewManageDialog, {
          size: 'md',
          data: { views: this.views(), texts: this.l() },
        })
        .closed.subscribe((done) => done && this.status.set(this.l().managed)),
    );
  }

  /**
   * The menu closes and puts focus back on the trigger right after an item fires. Open the dialog after that
   * (one microtask), so CDK Dialog records the trigger as the element to return focus to.
   */
  private afterMenu(open: () => void) {
    queueMicrotask(open);
  }
}
