import {
  ChangeDetectionStrategy,
  Component,
  TemplateRef,
  computed,
  inject,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';

import { AuthService } from '../../../../../core/auth/auth.service';
import { CoreDialogConfirm } from '../../../../../shared/components/dialog-host/dialog-confirm.component';
import { CoreButton } from '../../../../../shared/components/button/public-api';
import { CoreTooltip } from '../../../../../shared/components/tooltip/public-api';
import { CoreIcon } from '../../../../../shared/components/icon/public-api';
import { CoreMenuList } from '../../../../../shared/components/menu-list/menu-list.component';
import { CoreMenuTrigger } from '../../../../../shared/components/menu/public-api';
import type { UiMenuItem } from '../../../../../shared/components/menu-list/ui-menu-item';
import type { DataGridRowContext } from '../../../../../shared/components/data-grid/public-api';
import { HopDatLaiMatKhauComponent } from '../../components/hop-dat-lai-mat-khau/hop-dat-lai-mat-khau.component';
import { HopSuaNguoiDungComponent } from '../../components/hop-sua-nguoi-dung/hop-sua-nguoi-dung.component';
import { kieuOVaiTroSua, yeuCauVaiTroSua } from '../../models/o-vai-tro-sua';
import { NguoiDung } from '../../models/nguoi-dung.model';
import { GanVaiTroChonStore } from '../../state/gan-vai-tro-chon.store';
import { HopChiTietNguoiDungStore } from '../../state/hop-chi-tiet-nguoi-dung.store';

/**
 * Cột hành động của danh sách người dùng (Design/Screens/10-nguoi-dung.md §"Hành động dòng"): nút
 * Sửa (kèm vai trò), nút ⋯ mở Menu (Khoá/Mở khoá, Buộc đăng xuất, Đặt lại mật khẩu, Xoá) và MỌI hộp thoại của chúng —
 * dùng lại đúng hộp, store và câu chữ của màn chi tiết. Dữ liệu và `version` lấy từ DÒNG, không
 * `GET` chi tiết trước. Là component THÔNG MINH (inject store) nên nằm cạnh trang chứ không ở
 * `components/` (F33); trang chỉ cắm `mauHanhDong()` vào `rowActionsTemplate` của `DataGrid` và tải
 * lại danh sách khi `daGhi` phát.
 */
@Component({
  selector: 'app-hanh-dong-dong-nguoi-dung',
  standalone: true,
  imports: [
    TranslatePipe,
    CoreDialogConfirm,
    CoreButton,
    CoreIcon,
    CoreMenuList,
    CoreMenuTrigger,
    CoreTooltip,
    HopDatLaiMatKhauComponent,
    HopSuaNguoiDungComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [GanVaiTroChonStore, HopChiTietNguoiDungStore],
  templateUrl: './hanh-dong-dong-nguoi-dung.component.html',
  styleUrl: './hanh-dong-dong-nguoi-dung.component.scss',
})
export class HanhDongDongNguoiDungComponent {
  private readonly auth = inject(AuthService);
  private readonly translate = inject(TranslateService);
  protected readonly hop = inject(HopChiTietNguoiDungStore);
  protected readonly ganVaiTro = inject(GanVaiTroChonStore);

  /**
   * Một thao tác ghi xong (hoặc cần lấy `version` mới) — trang tải lại danh sách, giữ trang/lọc. Mang `id`
   * của dòng vừa thao tác để trang trả focus về vùng cuộn của lưới nếu dòng đó rời danh sách (Screens/10
   * §Hành động dòng).
   */
  readonly daGhi = output<string | null>();
  /** Dòng đã xoá xong (hay đã bị xoá nơi khác — `NOT_FOUND`): trang bỏ id khỏi lựa chọn rồi tải lại giữ trang. */
  readonly daXoa = output<string>();

  private readonly mau = viewChild.required<TemplateRef<DataGridRowContext<NguoiDung>>>('mau');

  protected readonly coSua = computed(() => this.auth.coQuyen('core.user.update'));
  private readonly coKhoa = computed(() => this.auth.coQuyen('core.user.lock'));
  private readonly coDatLai = computed(() => this.auth.coQuyen('core.user.reset-password'));
  /** Ô "Vai trò" của hộp sửa chỉ sửa được khi có CẢ `core.user.assign-role` và `core.role.read`; thiếu một thì chỉ đọc. */
  private readonly coTheGanVaiTro = computed(
    () => this.auth.coQuyen('core.user.assign-role') && this.auth.coQuyen('core.role.read'),
  );
  private readonly coXoa = computed(() => this.auth.coQuyen('core.user.delete'));

  /** `null` khi người xem không có khoá nào của bảng "Hành động dòng" → cột không vẽ, kể cả `th`. */
  readonly mauHanhDong = computed(() =>
    this.coSua() || this.coKhoa() || this.coDatLai() || this.coXoa() ? this.mau() : null,
  );

  /** Dòng đang được thao tác — các hộp đọc `tenDangNhap` và `version` từ đây. */
  protected readonly dong = signal<NguoiDung | null>(null);
  protected readonly tenDangNhap = computed(() => this.dong()?.userName ?? '');

  /** Ca của ô "Vai trò" ở hộp sửa của dòng đang thao tác. */
  protected readonly kieuVaiTro = computed(() => {
    const nd = this.dong();
    return nd ? kieuOVaiTroSua(nd, this.coTheGanVaiTro()) : ('chi-doc' as const);
  });
  protected readonly vaiTroHienCo = computed(() => this.dong()?.roles ?? []);

  protected laChinhMinh(nd: NguoiDung): boolean {
    return this.auth.nguoiDung()?.id === nd.id;
  }

  /**
   * Mục của menu ⋯ — "Sửa" là nút riêng cạnh nó, không nằm trong menu (Screens/10 §Sơ đồ bố cục, cột hành động). Dòng của
   * chính mình, hay của tài khoản mang cờ quản trị đơn vị, không vẽ Khoá, Buộc đăng xuất, Đặt lại mật khẩu, Xoá — luật 3–6
   * ở users.md §2 chặn các thao tác ấy với đích đó. Ngoại lệ của vế cờ: tài khoản vận hành đang làm việc trong đơn vị
   * (users.md §2 luật 4, ADR-0159 quyết định 19). Mở khoá thì không chặn gì (users.md §2 *Mở khoá*).
   */
  protected mucMenu(nd: NguoiDung): UiMenuItem[] {
    const duoc =
      !this.laChinhMinh(nd) && (!nd.hasPermissionBypass || this.auth.nguoiDung()?.workingTenant === true);
    const t = (k: string): string => this.translate.instant(k);
    const ds: UiMenuItem[] = [];
    if (this.coKhoa() && nd.isLocked) {
      ds.push({ key: 'mo-khoa', label: t('nguoiDung.hanhDong.moKhoa'), icon: 'unlocked' });
    } else if (this.coKhoa() && duoc) {
      ds.push({ key: 'khoa', label: t('nguoiDung.hanhDong.khoa'), icon: 'locked' });
    }
    if (this.coKhoa() && duoc) {
      ds.push({ key: 'buoc-dang-xuat', label: t('nguoiDung.hanhDong.buocDangXuat'), icon: 'log' });
    }
    if (this.coDatLai() && duoc) {
      ds.push({ key: 'dat-lai', label: t('nguoiDung.hanhDong.datLaiMatKhau'), icon: 'key' });
    }
    // `danger`: Menu tự dồn xuống cuối sau một vạch ngăn.
    if (this.coXoa() && duoc) {
      ds.push({ key: 'xoa', label: t('nguoiDung.hanhDong.xoa'), icon: 'delete', danger: true });
    }
    return ds;
  }

  protected onChonMenu(khoa: string, nd: NguoiDung): void {
    if (khoa === 'khoa') this.moXacNhanKhoa(nd);
    else if (khoa === 'mo-khoa') this.moKhoa(nd);
    else if (khoa === 'buoc-dang-xuat') this.moXacNhanBuocDangXuat(nd);
    else if (khoa === 'dat-lai') this.moDatLai(nd);
    else if (khoa === 'xoa') this.moXacNhanXoa(nd);
  }

  // ---- Mở hộp / ghi — luồng ở HopChiTietNguoiDungStore, `xong` = tải lại danh sách ----
  /** Hộp sửa mang cả ô "Vai trò": ca `sua` nạp tập hiện có vào ô chọn (vai trò hệ thống của chính mình đứng ngoài). */
  protected moSua(nd: NguoiDung): void {
    this.dong.set(nd);
    if (kieuOVaiTroSua(nd, this.coTheGanVaiTro()) === 'sua') {
      this.ganVaiTro.moHop(nd.roles, this.laChinhMinh(nd));
    }
    this.hop.moHopSua(nd);
  }

  private moDatLai(nd: NguoiDung): void {
    this.dong.set(nd);
    this.hop.moHopDatLai();
  }

  private moXacNhanKhoa(nd: NguoiDung): void {
    this.dong.set(nd);
    this.hop.moXacNhanKhoa();
  }

  private moXacNhanBuocDangXuat(nd: NguoiDung): void {
    this.dong.set(nd);
    this.hop.moXacNhanBuocDangXuat();
  }

  private moKhoa(nd: NguoiDung): void {
    this.dong.set(nd);
    this.hop.moKhoa(nd, this.xong);
  }

  private readonly xong = (): void => this.daGhi.emit(this.dong()?.id ?? null);

  /** Ô chọn vai trò đổi: câu "bắt buộc" phía máy khách (nếu có) hết đúng. */
  protected chonVaiTro(gt: string | readonly string[]): void {
    this.ganVaiTro.chon(gt);
    this.hop.xoaLoiVaiTro();
  }

  protected guiSua(): void {
    const nd = this.dong();
    if (!nd) return;
    const kieu = this.kieuVaiTro();
    this.hop.yeuCauSua(nd, yeuCauVaiTroSua(kieu, this.ganVaiTro.tapDich()), this.xong);
  }

  protected guiDatLai(): void {
    const nd = this.dong();
    if (nd) this.hop.guiDatLai(nd, this.xong);
  }

  protected xacNhanBuocDangXuat(): void {
    const nd = this.dong();
    if (nd) this.hop.xacNhanBuocDangXuat(nd, this.xong);
  }

  protected xacNhanKhoa(): void {
    const nd = this.dong();
    if (nd) this.hop.xacNhanKhoa(nd, this.xong);
  }

  private moXacNhanXoa(nd: NguoiDung): void {
    this.dong.set(nd);
    this.hop.moXacNhanXoa();
  }

  private readonly daXoaDong = (): void => {
    const id = this.dong()?.id;
    if (id) this.daXoa.emit(id);
  };

  protected xacNhanXoa(): void {
    const nd = this.dong();
    if (nd) this.hop.xacNhanXoa(nd, { daXoa: this.daXoaDong, taiLai: this.xong });
  }

  protected huyXacNhanXoa(): void {
    this.hop.huyXacNhanXoa(this.daXoaDong);
  }

  /** Banner xung đột: đóng hộp và tải lại danh sách để dòng mang `version` mới (Screens/10 §Hành động dòng). */
  protected thuLaiSauXungDot(): void {
    this.hop.dongTatCa();
    this.xong();
  }

  /** Hộp đang hiện lỗi (vd. NOT_FOUND) mà bị đóng thì dòng có thể đã đổi/mất → tải lại danh sách. */
  protected dongHop(): void {
    const coLoi = this.hop.loiHop() !== null;
    this.hop.dong();
    if (coLoi) this.xong();
  }
}
