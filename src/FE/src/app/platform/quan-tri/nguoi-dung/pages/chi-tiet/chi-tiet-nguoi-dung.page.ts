import { NgTemplateOutlet } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  afterNextRender,
  computed,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';
import { finalize } from 'rxjs';

import { AuthService } from '../../../../../core/auth/auth.service';
import { ApiFailureError } from '../../../../../core/http/api-result.model';
import { dichLoiBatKy } from '../../../../../core/http/dich-loi';
import { CoreAlert } from '../../../../../shared/components/alert/public-api';
import { CoreBusyIndicator } from '../../../../../shared/components/busy-indicator/busy-indicator.component';
import { CoreTag } from '../../../../../shared/components/tag/public-api';
import { CoreDialogConfirm } from '../../../../../shared/components/dialog-host/dialog-confirm.component';
import { CoreEmptyState } from '../../../../../shared/components/empty-state/public-api';
import { CoreHasPermission } from '../../../../../shared/directives/has-permission.directive';
import { CoreMenuList } from '../../../../../shared/components/menu-list/menu-list.component';
import { CoreMenuTrigger } from '../../../../../shared/components/menu/public-api';
import type { UiMenuItem } from '../../../../../shared/components/menu-list/ui-menu-item';
import { CoreObjectPageSection } from '../../../../../shared/components/object-page/public-api';
import { CoreObjectPage } from '../../../../../shared/components/object-page/public-api';
import type { CoreBreadcrumbItem } from '../../../../../shared/components/page-header/public-api';
import { CorePageHeader } from '../../../../../shared/components/page-header/public-api';
import { CoreButton } from '../../../../../shared/components/button/public-api';
import { CoreIcon } from '../../../../../shared/components/icon/public-api';
import { coreDeferredLoading } from '../../../../../shared/components/skeleton/public-api';
import { CoreTooltip } from '../../../../../shared/components/tooltip/public-api';
import { NguoiDungService } from '../../services/nguoi-dung.service';
import { GanVaiTroChonStore } from '../../state/gan-vai-tro-chon.store';
import { HopChiTietNguoiDungStore } from '../../state/hop-chi-tiet-nguoi-dung.store';
import { kieuOVaiTroSua, yeuCauVaiTroSua } from '../../models/o-vai-tro-sua';
import { NguoiDung } from '../../models/nguoi-dung.model';
import { HopDatLaiMatKhauComponent } from '../../components/hop-dat-lai-mat-khau/hop-dat-lai-mat-khau.component';
import { HopSuaNguoiDungComponent } from '../../components/hop-sua-nguoi-dung/hop-sua-nguoi-dung.component';
import { TheThongTinNguoiDungComponent } from '../../components/the-thong-tin-nguoi-dung/the-thong-tin-nguoi-dung.component';
import { TheVaiTroNguoiDungComponent } from '../../components/the-vai-tro-nguoi-dung/the-vai-tro-nguoi-dung.component';

/** Design/Screens/10-nguoi-dung.md §Chi tiết. Guard: permissionGuard('core.user.read'). */
@Component({
  selector: 'app-chi-tiet-nguoi-dung',
  standalone: true,
  imports: [
    RouterLink,
    TranslatePipe,
    CoreAlert,
    CoreBusyIndicator,
    CoreTag,
    CoreDialogConfirm,
    CoreEmptyState,
    CoreHasPermission,
    NgTemplateOutlet,
    CoreMenuList,
    CoreMenuTrigger,
    CoreObjectPage,
    CoreObjectPageSection,
    CorePageHeader,
    CoreButton,
    CoreIcon,
    CoreTooltip,
    HopDatLaiMatKhauComponent,
    HopSuaNguoiDungComponent,
    TheThongTinNguoiDungComponent,
    TheVaiTroNguoiDungComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [GanVaiTroChonStore, HopChiTietNguoiDungStore],
  templateUrl: './chi-tiet-nguoi-dung.page.html',
  styleUrl: './chi-tiet-nguoi-dung.page.scss',
})
export class ChiTietNguoiDungPage {
  private readonly service = inject(NguoiDungService);
  protected readonly auth = inject(AuthService);
  private readonly translate = inject(TranslateService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);

  private readonly id = this.route.snapshot.paramMap.get('id') ?? '';

  protected readonly dangTai = signal(true);
  protected readonly khongTimThay = signal(false);
  /** `CORE.AUTH.FORBIDDEN` khi xem → thân trang là `EmptyState` `no-permission`, không nút (đường chung vẫn mở hộp thông báo lỗi). */
  protected readonly khongCoQuyen = signal(false);
  /**
   * Tải chi tiết hỏng (lý do khác `NOT_FOUND`, `FORBIDDEN`) → `Alert` `danger` trong CẢ HAI phần: tiêu đề cố
   * định LUÔN có khi khác `null`; `than` là câu `dichLoiChoMan` — `null` với lớp lỗi xuyên suốt, interceptor
   * đã hiện nó kèm traceId ở hộp thông báo lỗi (Design/Screens/10-nguoi-dung.md §Trạng thái màn chi tiết).
   */
  protected readonly loiTai = signal<{ readonly than: string | null } | null>(null);
  protected readonly nguoiDung = signal<NguoiDung | null>(null);

  /**
   * Đang tải LẦN ĐẦU — tải lại khi đã có dữ liệu giữ dữ liệu cũ, không vào ca này (Screens/10 §Tải lại). Lớp phủ
   * bận ba chấm trên thân trang (Fiori `BusyIndicator`) tự chờ 1000 ms trước khi hiện; `aria-busy` đặt ngay.
   */
  protected readonly dangTaiLanDau = computed(() => this.dangTai() && !this.nguoiDung());
  /**
   * Lần tải đầu đã quá ngưỡng 1000 ms (Screens/10 §Trạng thái màn chi tiết, cùng ngưỡng với lớp phủ bận): tiêu đề
   * đầu trang vào trạng thái `loading` và câu "Đang tải" đọc lên. Tải nhanh hơn thì không hiện gì.
   */
  protected readonly quaNguongTai = coreDeferredLoading(this.dangTaiLanDau);

  protected readonly laChinhMinh = computed(() => this.auth.nguoiDung()?.id === this.id);
  /** Ô "Vai trò" của hộp sửa chỉ sửa được khi có CẢ quyền gán vai trò và quyền xem vai trò; thiếu một thì chỉ đọc. */
  private readonly coTheGanVaiTro = computed(
    () => this.auth.coQuyen('core.user.assign-role') && this.auth.coQuyen('core.role.read'),
  );
  /** Ca của ô "Vai trò" ở hộp sửa (Screens/10). */
  protected readonly kieuVaiTro = computed(() => {
    const nd = this.nguoiDung();
    return nd ? kieuOVaiTroSua(nd, this.coTheGanVaiTro()) : ('chi-doc' as const);
  });

  /** Đường dẫn "Người dùng" › {fullName}; mục đầu về danh sách (tuyến cha), mục cuối là trang hiện tại. */
  protected readonly duongDan = computed<CoreBreadcrumbItem[]>(() => {
    const nd = this.nguoiDung();
    return nd
      ? [
          {
            label: this.translate.instant('nguoiDung.tieuDe'),
            link: '..',
            // URL chi tiết mang truy vấn của danh sách cũ (Screens/10): về tuyến cha, không `history.back`.
            queryParamsHandling: 'preserve',
          },
          { label: nd.fullName },
        ]
      : [];
  });

  private readonly dauTrang = viewChild.required(CorePageHeader);

  constructor() {
    this.taiChiTiet();
    // Focus lúc mở trang: tiêu đề (Screens/10 §Chi tiết). `focusTitle` giữ yêu cầu tới khi tiêu đề thật render.
    afterNextRender(() => this.dauTrang().focusTitle());
  }

  // `xong` của store gọi lại hàm này sau mỗi lần ghi: lần ghi xong khi màn đã huỷ thì
  // `takeUntilDestroyed` hoàn tất ngay, không bắn GET (fe-api-client.md §6.1).
  private taiChiTiet(): void {
    this.dangTai.set(true);
    this.khongTimThay.set(false);
    this.khongCoQuyen.set(false);
    this.loiTai.set(null);
    this.service
      .chiTiet(this.id)
      .pipe(
        finalize(() => this.dangTai.set(false)),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe({
        next: (nd) => this.nguoiDung.set(nd),
        error: (err: unknown) => {
          const ma = err instanceof ApiFailureError ? err.body?.error.code : undefined;
          if (ma === 'CORE.USER.NOT_FOUND') {
            this.khongTimThay.set(true);
            return;
          }
          if (ma === 'CORE.AUTH.FORBIDDEN') {
            this.khongCoQuyen.set(true);
            return;
          }
          this.loiTai.set({ than: cauLoiTai(err, this.translate) });
        },
      });
  }

  protected thuLaiTaiChiTiet(): void {
    this.taiChiTiet();
  }

  // ---- Hộp thoại: trạng thái chung và mọi luồng ghi nằm ở HopChiTietNguoiDungStore; page chỉ nối ----
  protected readonly hop = inject(HopChiTietNguoiDungStore);

  protected thuLaiSauXungDot(): void {
    this.hop.dongTatCa();
    this.taiChiTiet();
  }

  /** Hộp sửa mang cả ô "Vai trò": ca `sua` nạp tập hiện có vào ô chọn (vai trò hệ thống của chính mình đứng ngoài). */
  protected moHopSua(): void {
    const nd = this.nguoiDung();
    if (!nd) return;
    if (kieuOVaiTroSua(nd, this.coTheGanVaiTro()) === 'sua') {
      this.ganVaiTro.moHop(nd.roles, this.laChinhMinh());
    }
    this.hop.moHopSua(nd);
  }

  protected chonVaiTro(gt: string | readonly string[]): void {
    this.ganVaiTro.chon(gt);
    this.hop.xoaLoiVaiTro();
  }

  protected guiSua(): void {
    const nd = this.nguoiDung();
    if (!nd) return;
    const vaiTro = yeuCauVaiTroSua(this.kieuVaiTro(), this.ganVaiTro.tapDich());
    this.hop.yeuCauSua(nd, vaiTro, () => this.taiChiTiet());
  }

  protected guiDatLai(): void {
    const nd = this.nguoiDung();
    if (nd) this.hop.guiDatLai(nd, () => this.taiChiTiet());
  }

  /**
   * Menu ⋯ ở đầu trang (không vẽ khi rỗng). Xem chính mình, hay tài khoản mang cờ quản trị đơn vị, thì không vẽ Đặt lại mật
   * khẩu, Khoá, Buộc đăng xuất, Xoá — luật 3–6 ở users.md §2 chặn các thao tác ấy với đích đó; ngoại lệ của vế cờ: tài
   * khoản vận hành đang làm việc trong đơn vị (users.md §2 luật 4, ADR-0159 quyết định 19). Mở khoá chỉ cần quyền Khoá
   * (không chặn gì). Mục mang nhãn đã dịch (Menu.md).
   */
  protected mucMenu(nd: NguoiDung): UiMenuItem[] {
    const duoc =
      !this.laChinhMinh() && (!nd.hasPermissionBypass || this.auth.nguoiDung()?.workingTenant === true);
    const coKhoa = this.auth.coQuyen('core.user.lock');
    const t = (khoa: string): string => this.translate.instant(khoa);
    const ds: UiMenuItem[] = [];
    if (duoc && this.auth.coQuyen('core.user.reset-password')) {
      ds.push({ key: 'dat-lai', label: t('nguoiDung.hanhDong.datLaiMatKhau'), icon: 'key' });
    }
    if (coKhoa) {
      if (nd.isLocked) {
        ds.push({ key: 'mo-khoa', label: t('nguoiDung.hanhDong.moKhoa'), icon: 'unlocked' });
      } else if (duoc) {
        ds.push({ key: 'khoa', label: t('nguoiDung.hanhDong.khoa'), icon: 'locked' });
      }
    }
    if (coKhoa && duoc) {
      ds.push({ key: 'buoc-dang-xuat', label: t('nguoiDung.hanhDong.buocDangXuat'), icon: 'log' });
    }
    // Mục `danger`: Menu tự dồn cuối sau vạch ngăn.
    if (duoc && this.auth.coQuyen('core.user.delete')) {
      ds.push({ key: 'xoa', label: t('nguoiDung.hanhDong.xoa'), icon: 'delete', danger: true });
    }
    return ds;
  }

  protected onChonMenu(khoa: string): void {
    if (khoa === 'dat-lai') this.hop.moHopDatLai();
    else if (khoa === 'khoa') this.hop.moXacNhanKhoa();
    else if (khoa === 'mo-khoa') this.moKhoa();
    else if (khoa === 'buoc-dang-xuat') this.hop.moXacNhanBuocDangXuat();
    else if (khoa === 'xoa') this.hop.moXacNhanXoa();
  }

  // ---- Xoá: xong thì về danh sách giữ truy vấn — không ở lại trang chi tiết (Screens/10 *Xoá một người dùng*) ----
  protected xacNhanXoa(): void {
    const nd = this.nguoiDung();
    if (!nd) return;
    this.hop.xacNhanXoa(nd, {
      daXoa: () =>
        void this.router.navigate(['..'], {
          relativeTo: this.route,
          queryParamsHandling: 'preserve',
        }),
      taiLai: () => this.taiChiTiet(),
    });
  }

  /** Đóng sau `NOT_FOUND` thì tải lại chi tiết — ra `record-not-found` (tài khoản đã bị xoá nơi khác). */
  protected huyXacNhanXoa(): void {
    this.hop.huyXacNhanXoa(() => this.taiChiTiet());
  }

  // ---- Ô chọn vai trò của hộp sửa ----
  protected readonly ganVaiTro = inject(GanVaiTroChonStore);

  // ---- Buộc đăng xuất (ADR-0160): xong thì tải lại — thao tác đổi version của tài khoản ----
  protected xacNhanBuocDangXuat(): void {
    const nd = this.nguoiDung();
    if (nd) this.hop.xacNhanBuocDangXuat(nd, () => this.taiChiTiet());
  }

  // ---- Khoá / mở khoá ----
  protected xacNhanKhoa(): void {
    const nd = this.nguoiDung();
    if (nd) this.hop.xacNhanKhoa(nd, () => this.taiChiTiet());
  }

  protected moKhoa(): void {
    const nd = this.nguoiDung();
    if (nd) this.hop.moKhoa(nd, () => this.taiChiTiet());
  }
}

/** Thân khối lỗi tải chi tiết: `null` với lớp lỗi xuyên suốt (interceptor đã hiện hộp thông báo lỗi), còn lại câu dịch theo mã. */
function cauLoiTai(err: unknown, translate: TranslateService): string | null {
  return dichLoiBatKy(translate, err);
}
