import { UniqueSelectionDispatcher } from '@angular/cdk/collections';
import {
  CdkMenu,
  CdkMenuGroup,
  CdkMenuItem,
  CdkMenuItemRadio,
  CdkMenuTrigger,
} from '@angular/cdk/menu';
import {
  type ConnectedPosition,
  type OverlayRef,
  STANDARD_DROPDOWN_BELOW_POSITIONS,
} from '@angular/cdk/overlay';
import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  Directive,
  ElementRef,
  ViewEncapsulation,
  effect,
  input,
  inject,
} from '@angular/core';
import { chieuRaLopNoi, goBanDangRa, themPhia } from '../../chuyen-dong-lop-noi';

/**
 * Menus on top of Angular CDK Menu (WAI-ARIA menu pattern: arrow keys, type-ahead, Escape returns focus).
 *
 *   <button coreButton [coreMenuTriggerFor]="actions">Thao tác</button>
 *   <ng-template #actions>
 *     <div coreMenu>
 *       <button coreMenuItem>Sửa</button>
 *       <button coreMenuItem tone="danger">Xoá</button>
 *     </div>
 *   </ng-template>
 */
@Directive({
  selector: '[coreMenuTriggerFor]',
  hostDirectives: [
    {
      directive: CdkMenuTrigger,
      inputs: ['cdkMenuTriggerFor: coreMenuTriggerFor'],
    },
  ],
  // Escape đóng menu kể cả khi focus còn ở nút mở: menu không có mục focus được (đang tải) thì phím không đi qua menu.
  host: { '(keydown.escape)': 'dongKhiEsc($event)' },
})
export class CoreMenuTrigger {
  private readonly trigger = inject(CdkMenuTrigger);

  /** Vị trí ưu tiên; thiếu thì vị trí mặc định của CDK. Lớp phía neo (hướng trượt) do `themPhia` gắn vào mọi vị trí. */
  readonly coreMenuPosition = input<readonly ConnectedPosition[]>();

  constructor() {
    // Gốc phóng theo phía neo, kể cả khi lật: CDK ghi `transform-origin` lên hộp menu (DESIGN.md §7 *Lớp nổi neo*).
    this.trigger.transformOriginSelector = '.core-menu';
    effect(() => {
      this.trigger.menuPosition = themPhia(
        this.coreMenuPosition() ?? STANDARD_DROPDOWN_BELOW_POSITIONS,
      );
    });
    // Mở lại lúc bản cũ còn đang ra: gỡ bản cũ ngay — một lớp nổi neo một lúc. `opened` phát TRƯỚC khi CDK gắn nội dung.
    this.trigger.opened.subscribe(() =>
      goBanDangRa(
        (this.trigger as unknown as { overlayRef: OverlayRef | null }).overlayRef?.overlayElement,
      ),
    );
  }

  protected dongKhiEsc(event: Event): void {
    if (!this.trigger.isOpen()) return;
    event.preventDefault();
    this.trigger.close();
  }
}

@Component({
  selector: '[coreMenu]',
  template: '<ng-content />',
  styleUrl: './menu.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  hostDirectives: [CdkMenu],
  // CdkMenu does not provide its own selection dispatcher (only CdkMenuGroup does), so without this every
  // radio item in the app would share one root dispatcher and uncheck items in other menus.
  providers: [{ provide: UniqueSelectionDispatcher, useClass: UniqueSelectionDispatcher }],
  host: {
    class: 'core-menu',
    // Nhánh mờ thiết kế sẵn khi giảm chuyển động (ADR-0173 qđ 6): hộp ra khỏi khối F63, đọc token đã đổi.
    'data-core-fade': '',
    // Menu CDK đóng bằng `detach()` từ nhiều đường nội bộ (Esc, bấm ngoài, bấm mục): `animate.leave` giữ hộp tới hết chiều
    // ra mà không phải chặn từng đường (ADR-0173 qđ 4.1). Hàm này chỉ chạy khi hộp là phần tử gốc của nội dung bị gỡ;
    // hộp nằm trong `core-menu-list` thì host của nó mang cùng hàm.
    '(animate.leave)': 'chieuRa($event)',
  },
})
export class CoreMenu {
  protected readonly chieuRa = chieuRaLopNoi;
}

/**
 * Groups radio items into one single-choice set (role="group"). Use one group per setting:
 *
 *   <div coreMenuLabel>Mật độ</div>
 *   <div coreMenuGroup label="Mật độ">…coreMenuItemRadio…</div>
 */
@Directive({
  selector: '[coreMenuGroup]',
  hostDirectives: [CdkMenuGroup],
  host: { class: 'core-menu__group', '[attr.aria-label]': 'label() || null' },
})
export class CoreMenuGroup {
  /** Accessible name of the group, usually the same text as the visible `coreMenuLabel` above it. */
  readonly label = input<string>();
}

/**
 * Menu item. On a `<button>` it is an action; on `<a routerLink>` it is a link item (Menu.md, mục liên kết): `Enter`
 * and a click navigate natively, `Space` is added here — a native anchor ignores it, and CDK only closes the menu.
 */
@Directive({
  selector: '[coreMenuItem]',
  hostDirectives: [
    {
      directive: CdkMenuItem,
      inputs: ['cdkMenuItemDisabled: disabled'],
      outputs: ['cdkMenuItemTriggered: triggered'],
    },
  ],
  host: { class: 'core-menu__item', '[attr.data-tone]': 'tone()' },
})
export class CoreMenuItem {
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;

  /** `danger` for destructive actions (kept at the end of the menu). */
  readonly tone = input<'default' | 'danger'>('default');

  constructor() {
    if (this.host.nodeName !== 'A') return;
    // Capture phase on the target runs BEFORE CDK's own keydown handler. CDK closes the menu on `Space`, which destroys
    // this item (and its listeners) while the event is still being dispatched — a normal host listener would never run.
    const onKeydown = (e: KeyboardEvent): void => this.onSpace(e);
    this.host.addEventListener('keydown', onKeydown, true);
    inject(DestroyRef).onDestroy(() => this.host.removeEventListener('keydown', onKeydown, true));
  }

  /**
   * `Space` on a link item navigates like `Enter`: the page scroll is prevented, CDK's own `Space` handling is stopped
   * (it would close the menu without navigating), and the item is clicked — one `click` is what CDK turns into a single
   * `triggered` plus closing with focus back on the trigger, and what the link (`routerLink`) turns into navigation.
   * Modified keys are left to the browser.
   */
  private onSpace(event: KeyboardEvent): void {
    if (event.code !== 'Space' || event.defaultPrevented) return;
    if (event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
    event.preventDefault();
    event.stopImmediatePropagation();
    this.host.click();
  }
}

/** Single-choice item (density, sort order…). */
@Directive({
  selector: '[coreMenuItemRadio]',
  hostDirectives: [
    {
      directive: CdkMenuItemRadio,
      inputs: ['cdkMenuItemChecked: checked', 'cdkMenuItemDisabled: disabled'],
      outputs: ['cdkMenuItemTriggered: triggered'],
    },
  ],
  host: { class: 'core-menu__item core-menu__item--radio' },
})
export class CoreMenuItemRadio {}

/** Non-interactive group caption inside a menu. */
@Directive({
  selector: '[coreMenuLabel]',
  host: { class: 'core-menu__label', role: 'presentation' },
})
export class CoreMenuLabel {}

@Directive({
  selector: '[coreMenuSeparator]',
  host: { class: 'core-menu__separator', role: 'separator' },
})
export class CoreMenuSeparator {}
