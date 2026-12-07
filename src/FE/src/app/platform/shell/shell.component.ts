import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  inject,
  signal,
  untracked,
  viewChild,
} from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterLink, RouterOutlet } from '@angular/router';
import { filter, finalize, map } from 'rxjs';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';

import { AuthService } from '../../core/auth/auth.service';
import { maCommitNgan } from '../../core/config/phien-ban';
import { CORE_BRANDING } from '../../core/config/core-branding';
import { CORE_ROUTES } from '../../core/config/core-routes';
import { MenuNode } from '../../core/menu/menu.model';
import { MenuStore } from '../../core/menu/menu.store';
import { ThemePreference, ThemeService } from '../../core/theme/theme.service';
import { UnsavedChangesService } from '../../core/unsaved-changes/unsaved-changes.service';
import { CoreAppShell } from '../../shared/components/app-shell/public-api';
import { CoreBrand } from '../../shared/components/app-shell/public-api';
import type { CoreNavItem } from '../../shared/components/app-shell/public-api';
import { CoreSidenav } from '../../shared/components/app-shell/public-api';
import { CoreTopbar } from '../../shared/components/app-shell/public-api';
import { CoreButton } from '../../shared/components/button/public-api';
import {
  CoreSkeleton,
  coreDeferredLoading,
  coreNoiDungVao,
  coreSkeletonRa,
} from '../../shared/components/skeleton/public-api';
import { NotificationBellPage } from '../notifications/pages/notification-bell/notification-bell.page';
import {
  type AccountMenuItem,
  ThanhTaiKhoanComponent,
  type TopbarUser,
} from './thanh-tai-khoan/thanh-tai-khoan.component';
import { CoreTooltip } from '../../shared/components/tooltip/public-api';
import { CoreFooter } from '../../shared/components/footer/footer.component';
import { toMenuIconName } from '../../shared/components/icon/public-api';
import { docThuGon, ghiThuGon } from './thu-gon-dai';

/**
 * Design/Screens/00-khung-ung-dung.md. Tầng SMART — inject phiên và menu, truyền xuống `core-app-shell` cùng
 * `core-sidenav`, `core-topbar` (dumb, `shared/components/app-shell/`) qua `input()` (fe-architecture.md §2.3,
 * không ngoại lệ; luật F27: khung giữ cả ba thẻ `<nav>`, `<header>`, `<main>`). Khung cao đúng `100dvh`; vùng
 * nội dung là vùng cuộn dọc, màn danh sách tự lấp chiều cao của nó. Thanh trên không tự dựng tiêu đề trang: từ 600px khung chèn
 * hàng chính của `core-page-header` cấp 1 vào thẻ của thanh trên (ADR-0172).
 * Giữ ở đây: menu theo quyền từ máy chủ, đăng xuất (kể cả khi hỏng), đổi theme, ghi nhớ thu gọn theo máy.
 * Mục "Ngôn ngữ" của thanh trên chưa nối: v1 chỉ một ngôn ngữ (Screens/00 *Cần chốt* 2).
 */
@Component({
  selector: 'app-shell',
  standalone: true,
  imports: [
    RouterLink,
    RouterOutlet,
    TranslatePipe,
    CoreAppShell,
    CoreBrand,
    CoreSidenav,
    CoreTopbar,
    CoreButton,
    CoreTooltip,
    CoreSkeleton,
    ThanhTaiKhoanComponent,
    NotificationBellPage,
    CoreFooter,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './shell.component.html',
  styleUrl: './shell.component.scss',
})
export class ShellComponent {
  protected readonly auth = inject(AuthService);
  protected readonly menu = inject(MenuStore);
  protected readonly branding = inject(CORE_BRANDING);
  private readonly router = inject(Router);
  protected readonly routes = inject(CORE_ROUTES);
  private readonly translate = inject(TranslateService);
  private readonly unsavedChanges = inject(UnsavedChangesService);
  private readonly themeService = inject(ThemeService);
  private readonly khung = viewChild.required(CoreAppShell);

  /** Giá trị đang áp — thanh trên chỉ nhận qua input, không tự đọc service (AppShell.md §`CoreTopbar`). */
  protected readonly theme = this.themeService.preference;

  /**
   * Câu đọc lên qua vùng `aria-live` dùng chung của khung: đổi giao diện (AppShell.md §Accessibility, menu theme),
   * vào và thoát đơn vị làm việc (Screens/00 bảng *Câu chữ*).
   */
  protected readonly thongBao = signal('');

  protected readonly nguoiDung = computed(() => this.auth.nguoiDung());

  /** Đơn vị đang làm việc của tài khoản vận hành (`workingTenant`) — `null` thì không có nút Thoát ở thanh đầu. */
  protected readonly lamViec = computed(() => {
    const nd = this.nguoiDung();
    return nd?.workingTenant ? { ten: nd.tenantName, ma: nd.tenantCode } : null;
  });
  protected readonly dangThoatDonVi = signal(false);
  protected readonly namHienTai = new Date().getFullYear();
  /** 7 ký tự đầu mã commit lúc build; `null` → `Footer` ẩn phần phiên bản (Footer.md §Phiên bản hiển thị). */
  protected readonly maCommit = maCommitNgan();

  /** Năm dòng giữ chỗ của dải khi menu đang tải; hiện sau ngưỡng chờ như khung giữ chỗ khác (Skeleton.md). */
  protected readonly dongGiuCho = [0, 1, 2, 3, 4] as const;
  /** Mờ chéo khung giữ chỗ của menu với nội dung thay nó (Skeleton.md; ADR-0173). */
  protected readonly coreSkeletonRa = coreSkeletonRa;
  protected readonly coreNoiDungVao = coreNoiDungVao;
  protected readonly hienKhungChoMenu = coreDeferredLoading(
    computed(() => this.menu.state() === 'loading'),
  );

  /**
   * Tuyến hiện tại cho khung và dải điều hướng (AppShell.md hành vi 3, 8): khung dumb không tự nghe `Router`, tầng
   * smart đọc rồi truyền xuống; đổi giá trị thì dải phủ ở khổ hẹp đóng.
   */
  protected readonly activeRoute = toSignal(
    this.router.events.pipe(
      filter((e): e is NavigationEnd => e instanceof NavigationEnd),
      map((e) => e.urlAfterRedirects),
    ),
    { initialValue: this.router.url },
  );

  /** Dải icon — ghi nhớ theo máy (`thu-gon-dai.ts`); đọc một lần lúc dựng khung. */
  protected readonly thuGon = signal(docThuGon());

  /** `core-sidenav` nhận cây menu đã dịch — AppShell.md §`CoreNavItem`: "label là chuỗi ĐÃ dịch". */
  protected readonly navItems = computed<CoreNavItem[]>(() =>
    this.menu.items().map((muc) => this.sangNavItem(muc)),
  );

  protected readonly nguoiDungTopbar = computed<TopbarUser | null>(() => {
    const nd = this.nguoiDung();
    return nd ? { fullName: nd.fullName, userName: nd.userName, email: nd.email } : null;
  });

  /**
   * `computed`, không phải mảng dựng một lần: khởi động không chờ tệp dịch (fe-routing-guard.md §3.6), nên dịch
   * lúc dựng khung có thể ra khoá thô; `instant` đọc signal nên computed tính lại khi bảng dịch về. Mục "Ngôn
   * ngữ" do `core-topbar` tự thêm khi được truyền từ hai ngôn ngữ (v1 chưa truyền); khung không khai cứng nó.
   */
  protected readonly taiKhoanMenuItems = computed<readonly AccountMenuItem[]>(() => [
    { key: 'ho-so', label: this.translate.instant('hoSo.tieuDe'), icon: 'account' },
    {
      key: 'dang-xuat',
      label: this.translate.instant('xacThuc.dangXuat'),
      icon: 'log',
      danger: true,
    },
  ]);

  constructor() {
    // Nạp menu MỘT LẦN lúc khung dựng — không nạp lại mỗi lần đổi route (docs/wiki-core/fe/07-auth-identity.md §2.1).
    // `authGuard` đã đảm bảo có người dùng tại đây.
    const id = this.auth.nguoiDung()?.id;
    if (id) {
      this.menu.lamMoi(id);
    }
    this.docKhiDoiCheDoLamViec();
  }

  protected khiChonMucTaiKhoan(key: string): void {
    if (key === 'dang-xuat') {
      void this.dangXuat();
      return;
    }
    if (key === 'ho-so') {
      void this.router.navigate(['/ho-so']);
    }
  }

  /** Áp + lưu là việc của `ThemeService`; xong mới đọc câu thông báo (AppShell.md §Accessibility). */
  protected khiDoiTheme(theme: ThemePreference): void {
    this.themeService.setPreference(theme);
    const khoa = {
      light: 'khung.theme.daChuyenSang',
      dark: 'khung.theme.daChuyenToi',
      system: 'khung.theme.daChuyenTheoHeThong',
    }[theme];
    this.thongBao.set(this.translate.instant(khoa));
  }

  protected datThuGon(thuGon: boolean): void {
    this.thuGon.set(thuGon);
    ghiThuGon(thuGon);
  }

  protected thuLaiTaiMenu(): void {
    const id = this.auth.nguoiDung()?.id;
    if (id) {
      this.menu.thuLai(id);
    }
  }

  /**
   * A17 (ADR-0040) — đăng xuất KHÔNG đi qua Router trước khi gửi request nên `canDeactivate`
   * (`unsavedChangesGuard`) không tự chạy cho hành động này; gọi thẳng `xinRoiTrang()` để đi
   * qua ĐÚNG một hộp hỏi dùng chung, hỏi TRƯỚC khi gửi request (fe-routing-guard.md §4.1). "Rời đi"
   * không gỡ đăng ký thay đổi chưa lưu: đăng xuất thành công thì `dangXuat()` đã dọn phiên trước khi
   * điều hướng nên `unsavedChangesGuard` cho rời mà không hỏi lại; đăng xuất hỏng thì màn ở lại với
   * lớp bảo vệ còn nguyên (D6 §4). Đổi ngôn ngữ (`core-topbar` `languageChangeRequested`, chưa nối ở v1 — xem
   * Design/Screens/00) phải gọi qua cùng `xinRoiTrang()` này khi được dựng, không mở đường riêng.
   */
  private async dangXuat(): Promise<void> {
    const roiDuoc = await this.unsavedChanges.xinRoiTrang();
    if (!roiDuoc) {
      return;
    }
    this.auth.dangXuat().subscribe({
      next: () => void this.router.navigate([this.routes.dangNhap]),
      error: () => undefined, // interceptor đã hiện hộp lỗi; ở lại màn, thử lại được (D6 §4)
    });
  }

  /**
   * "Thoát" ở thanh đầu khi đang làm việc trong một đơn vị (Screens/00, vùng cuối thanh đầu): hỏi trước nếu màn con
   * còn thay đổi chưa lưu — cùng hộp với đăng xuất — rồi `leave`; xong thì `AuthService` đã nạp lại `me` và menu, ở đây
   * về trang đầu sau đăng nhập, không giữ tuyến đang mở (dữ liệu của nó thuộc đơn vị khác), rồi đặt focus vào `<main>`
   * (Screens/00 *Cần chốt* 12). Huỷ ở hộp hỏi hay `leave` hỏng thì focus ở lại nút. "Rời đi" đã là câu trả lời
   * cho lần điều hướng này: đánh dấu để guard không hỏi lần hai. `leave` hỏng thì interceptor hiện hộp lỗi, nút ở lại.
   */
  protected async thoatDonVi(): Promise<void> {
    if (this.dangThoatDonVi()) {
      return;
    }
    const roiDuoc = await this.unsavedChanges.xinRoiTrang();
    if (!roiDuoc) {
      return;
    }
    this.dangThoatDonVi.set(true);
    this.auth
      .thoatDonVi()
      .pipe(finalize(() => this.dangThoatDonVi.set(false)))
      .subscribe({
        next: () => {
          this.unsavedChanges.danhDauDongYRoi();
          void this.router
            .navigateByUrl(this.routes.sauDangNhap, { onSameUrlNavigation: 'reload' })
            .finally(() => {
              this.unsavedChanges.huyDongYRoi();
              // Nút Thoát đã biến mất cùng chế độ làm việc: đưa focus vào vùng nội dung chính, không để rơi về <body>.
              this.khung().focusMainContent();
            });
        },
        error: () => undefined, // interceptor đã hiện hộp lỗi; nút ở lại, bấm lại được
      });
  }

  /**
   * Đọc lên qua vùng `aria-live` khi chế độ làm việc đổi: không đọc ở lần đầu (khung vừa dựng), không đọc khi phiên
   * kết thúc. Vào hay chuyển sang đơn vị khác → `daVao`; thoát → `daThoat` kèm tên đơn vị vừa rời. Đổi nhìn từ phiên nên
   * phủ cả vào từ màn Đơn vị lẫn thoát ở thanh đầu — hai nơi gọi không phải nhớ đọc.
   */
  private docKhiDoiCheDoLamViec(): void {
    let truoc: { readonly ten: string } | null | undefined;
    effect(() => {
      const lv = this.lamViec();
      const coPhien = this.nguoiDung() !== null;
      untracked(() => {
        const daCo = truoc;
        truoc = lv;
        if (daCo === undefined || !coPhien) {
          return;
        }
        if (lv && lv.ten !== daCo?.ten) {
          this.thongBao.set(this.translate.instant('khung.lamViec.daVao', { tenDonVi: lv.ten }));
        } else if (!lv && daCo) {
          this.thongBao.set(
            this.translate.instant('khung.lamViec.daThoat', { tenDonVi: daCo.ten }),
          );
        }
      });
    });
  }

  private sangNavItem(muc: MenuNode): CoreNavItem {
    return {
      label: this.translate.instant(muc.labelKey),
      icon: toMenuIconName(muc.icon) ?? undefined,
      link: muc.route ?? undefined,
      children:
        muc.children.length > 0 ? muc.children.map((con) => this.sangNavItem(con)) : undefined,
    };
  }
}
