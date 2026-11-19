import { CdkMenu, CdkMenuItem, CdkMenuTrigger } from '@angular/cdk/menu';
import type { ConnectedPosition } from '@angular/cdk/overlay';
import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  computed,
  inject,
  input,
  output,
  viewChild,
} from '@angular/core';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';

import type { LanguageOption } from '../../../core/config/core-i18n';
import { CoreAvatar } from '../../../shared/components/avatar/public-api';
import { CoreButton } from '../../../shared/components/button/public-api';
import { CoreTooltip } from '../../../shared/components/tooltip/public-api';
import { CoreIcon, type CoreIconName } from '../../../shared/components/icon/public-api';
import { CoreMenuTrigger } from '../../../shared/components/menu/public-api';
import { CoreMenuList } from '../../../shared/components/menu-list/menu-list.component';
import { CorePopover, CorePopoverTrigger } from '../../../shared/components/popover/public-api';
import type { UiMenuItem } from '../../../shared/components/menu-list/ui-menu-item';

export interface TopbarUser {
  readonly fullName: string;
  readonly userName: string;
  readonly email: string | null;
}

export interface AccountMenuItem {
  readonly key: string;
  readonly label: string;
  readonly icon?: CoreIconName;
  /**
   * Hành động rời phiên ("Đăng xuất") — thành nút chân trong suốt của menu tài khoản, luôn cuối, không tô đỏ
   * (AppShell.md mục *Menu tài khoản*, Fiori `ui5-user-menu-sign-out-btn`).
   */
  readonly danger?: boolean;
}

export type TopbarTheme = 'light' | 'dark' | 'system';

/** Icon hiện giá trị theme ĐANG ÁP — Icons.md §5.5 hàng *Đổi theme*. */
const ICON_THEME: Readonly<Record<TopbarTheme, CoreIconName>> = {
  light: 'light-mode',
  dark: 'dark-mode',
  system: 'sys-monitor',
};

/** Mục mở danh sách ngôn ngữ trong menu tài khoản — khoá nội bộ, không phát ra ngoài. */
const KHOA_NGON_NGU = '__ngon-ngu';

const VI_TRI_MENU: ConnectedPosition[] = [
  { originX: 'end', originY: 'bottom', overlayX: 'end', overlayY: 'top', offsetY: 4 },
  { originX: 'end', originY: 'top', overlayX: 'end', overlayY: 'bottom', offsetY: -4 },
];

/**
 * Vùng cuối thanh đầu của khung ứng dụng: nút theme, nút tài khoản (ảnh đại diện) mở menu tài khoản, và danh sách
 * ngôn ngữ. Trước nằm trong `TopbarComponent` của `shared/components/app-shell/`; thanh đầu sinh từ NXT
 * (`core-topbar`) chỉ có khe `[coreTopbarEnd]`, nên nội dung khe — chức năng tài khoản, đăng xuất, theme, ngôn ngữ —
 * dời về khung của sản phẩm, giữ nguyên hành vi (ADR-0141 quyết định 42). Dumb: nhận dữ liệu qua input, phát ý định.
 *
 * Menu tài khoản theo `ui5-user-menu` (AppShell.md mục *Menu tài khoản*; Design/Screens/00): lớp nổi có tên
 * (`core-popover`, nút mở mang `aria-haspopup="dialog"`) — đầu là ảnh đại diện cỡ `lg`, họ tên (heading cấp 2), tên đơn
 * vị, không bấm được; danh sách `role="menu"` các mục thường; chân là nút trong suốt của mục `danger` (Đăng xuất),
 * không tô đỏ. Escape, bấm ra ngoài, chọn mục đều đóng lớp nổi và trả focus về nút tài khoản. Lớp nổi luôn neo cạnh
 * nút, kể cả màn hẹp (`core-popover` không còn chế độ toàn màn hình); nội dung, thứ tự mục và Đăng xuất cuối không đổi.
 */
@Component({
  selector: 'app-thanh-tai-khoan',
  imports: [
    CdkMenu,
    CdkMenuItem,
    TranslatePipe,
    CoreAvatar,
    CoreButton,
    CoreTooltip,
    CoreIcon,
    CoreMenuTrigger,
    CoreMenuList,
    CorePopover,
    CorePopoverTrigger,
  ],
  templateUrl: './thanh-tai-khoan.component.html',
  styleUrl: './thanh-tai-khoan.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ThanhTaiKhoanComponent {
  private readonly translate = inject(TranslateService);

  readonly user = input<TopbarUser | null>(null);
  readonly tenantName = input('');
  readonly accountItems = input<readonly AccountMenuItem[]>([]);
  readonly theme = input<TopbarTheme>('light');
  readonly languages = input<readonly LanguageOption[]>([]);
  readonly currentLanguage = input<string | null>(null);
  readonly pendingLanguage = input<string | null>(null);

  readonly accountItemSelected = output<string>();
  readonly themeChangeRequested = output<TopbarTheme>();
  readonly languageChangeRequested = output<string>();

  protected readonly viTriMenu = VI_TRI_MENU;
  protected readonly iconTheme = computed(() => ICON_THEME[this.theme()]);

  protected readonly mucTheme = computed<readonly UiMenuItem[]>(() => [
    { key: 'light', label: this.translate.instant('khung.theme.sang'), icon: 'light-mode' },
    { key: 'dark', label: this.translate.instant('khung.theme.toi'), icon: 'dark-mode' },
    {
      key: 'system',
      label: this.translate.instant('khung.theme.theoHeThong'),
      icon: 'sys-monitor',
    },
  ]);
  /** Danh sách của menu tài khoản: mục thường theo thứ tự nhận được, rồi "Ngôn ngữ" khi có từ hai ngôn ngữ. */
  protected readonly mucTaiKhoan = computed<readonly AccountMenuItem[]>(() => {
    const thuong = this.accountItems().filter((m) => !m.danger);
    const ngonNgu: AccountMenuItem[] =
      this.languages().length >= 2
        ? [{ key: KHOA_NGON_NGU, label: this.translate.instant('chung.ngonNgu'), icon: 'world' }]
        : [];
    return [...thuong, ...ngonNgu];
  });
  /** Nút chân — mục `danger` (Đăng xuất), luôn cuối dù dữ liệu xếp nó ở đâu. */
  protected readonly mucChan = computed(() => this.accountItems().filter((m) => m.danger));
  protected readonly mucNgonNgu = computed<readonly UiMenuItem[]>(() =>
    this.languages().map((l) => ({
      key: l.code,
      label: l.nativeName,
      disabled: this.pendingLanguage() !== null,
    })),
  );

  private readonly menuTheme = viewChild.required('nutTheme', { read: CdkMenuTrigger });
  private readonly menuTaiKhoan = viewChild.required<CorePopover>('menuTaiKhoan');
  private readonly menuNgonNgu = viewChild.required('neoNgonNgu', { read: CdkMenuTrigger });
  private readonly nutTheme = viewChild.required('nutTheme', { read: ElementRef });
  private readonly nutTaiKhoan = viewChild.required('nutTaiKhoan', { read: ElementRef });

  protected chonTheme(khoa: string): void {
    if ((khoa === 'light' || khoa === 'dark' || khoa === 'system') && khoa !== this.theme()) {
      this.themeChangeRequested.emit(khoa);
    }
    this.menuTheme().close();
    this.nutTheme().nativeElement.focus();
  }

  protected chonNgonNgu(ma: string): void {
    this.languageChangeRequested.emit(ma);
    this.menuNgonNgu().close();
    this.nutTaiKhoan().nativeElement.focus();
  }

  /** Chọn một mục hay nút chân: đóng lớp nổi, focus về nút tài khoản, rồi phát khoá (hay mở danh sách ngôn ngữ). */
  protected chonMucTaiKhoan(khoa: string): void {
    this.menuTaiKhoan().close();
    if (khoa !== KHOA_NGON_NGU) {
      this.accountItemSelected.emit(khoa);
      return;
    }
    queueMicrotask(() => this.menuNgonNgu().open());
  }
}
