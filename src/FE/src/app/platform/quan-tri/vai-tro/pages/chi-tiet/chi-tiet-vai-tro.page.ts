import { NgTemplateOutlet } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  afterNextRender,
  computed,
  inject,
  viewChild,
} from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';

import { AuthService } from '../../../../../core/auth/auth.service';
import { UnsavedChangesService } from '../../../../../core/unsaved-changes/unsaved-changes.service';
import { CoreActionBar } from '../../../../../shared/components/action-bar/public-api';
import { CoreAlert, CoreLiveRegion } from '../../../../../shared/components/alert/public-api';
import { CoreBusyIndicator } from '../../../../../shared/components/busy-indicator/public-api';
import { CoreButton } from '../../../../../shared/components/button/public-api';
import { CoreCheckMatrix } from '../../../../../shared/components/check-matrix/public-api';
import { CoreDialogConfirm } from '../../../../../shared/components/dialog-host/dialog-confirm.component';
import { CoreEmptyState } from '../../../../../shared/components/empty-state/public-api';
import { CoreIcon } from '../../../../../shared/components/icon/public-api';
import {
  CoreObjectPage,
  CoreObjectPageSection,
} from '../../../../../shared/components/object-page/public-api';
import {
  type CoreBreadcrumbItem,
  CorePageHeader,
} from '../../../../../shared/components/page-header/public-api';
import { coreDeferredLoading } from '../../../../../shared/components/skeleton/public-api';
import { CoreTag } from '../../../../../shared/components/tag/public-api';
import { CoreTooltip } from '../../../../../shared/components/tooltip/public-api';
import { HopVaiTroComponent } from '../../components/hop-vai-tro/hop-vai-tro.component';
import { KhuNguoiDungVaiTroComponent } from '../../components/khu-nguoi-dung-vai-tro/khu-nguoi-dung-vai-tro.component';
import { TheThongTinVaiTroComponent } from '../../components/the-thong-tin-vai-tro/the-thong-tin-vai-tro.component';
import { COT_XEM } from '../../state/bang-quyen-vai-tro';
import { ChiTietVaiTroStore } from '../../state/chi-tiet-vai-tro.store';
import { HopVaiTroStore, type KetThucHopVaiTro } from '../../state/hop-vai-tro.store';
import { ThanhVienVaiTroStore } from '../../state/thanh-vien-vai-tro.store';

/**
 * Design/Screens/11-vai-tro.md mục *Chi tiết vai trò*. Guard: permissionGuard('core.role.read') và
 * unsavedChangesGuard (vai-tro.routes.ts). Ba phần: Thông tin, Quyền (`CheckMatrix`, lưu một lần), Người dùng. Mọi luồng
 * ghi quyền ở `ChiTietVaiTroStore`; hộp "Sửa vai trò" là hộp của danh sách (`HopVaiTroStore`).
 */
@Component({
  selector: 'app-chi-tiet-vai-tro',
  standalone: true,
  imports: [
    NgTemplateOutlet,
    RouterLink,
    TranslatePipe,
    CoreActionBar,
    CoreAlert,
    CoreLiveRegion,
    CoreBusyIndicator,
    CoreButton,
    CoreCheckMatrix,
    CoreDialogConfirm,
    CoreEmptyState,
    CoreIcon,
    CoreObjectPage,
    CoreObjectPageSection,
    CorePageHeader,
    CoreTag,
    CoreTooltip,
    HopVaiTroComponent,
    KhuNguoiDungVaiTroComponent,
    TheThongTinVaiTroComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [ChiTietVaiTroStore, ThanhVienVaiTroStore, HopVaiTroStore],
  templateUrl: './chi-tiet-vai-tro.page.html',
  styleUrl: './chi-tiet-vai-tro.page.scss',
})
export class ChiTietVaiTroPage {
  protected readonly auth = inject(AuthService);
  private readonly translate = inject(TranslateService);
  private readonly route = inject(ActivatedRoute);
  private readonly unsavedChanges = inject(UnsavedChangesService);
  private readonly destroyRef = inject(DestroyRef);

  protected readonly ct = inject(ChiTietVaiTroStore);
  protected readonly tv = inject(ThanhVienVaiTroStore);
  protected readonly hop = inject(HopVaiTroStore);

  protected readonly id = this.route.snapshot.paramMap.get('id') ?? '';

  protected readonly cotXem = COT_XEM;
  protected readonly coGrant = computed(() => this.auth.coQuyen('core.role.grant'));
  protected readonly coSua = computed(() => this.auth.coQuyen('core.role.update'));
  /** Khu Người dùng đòi thêm `core.user.read` (ADR-0159 quyết định 11). */
  protected readonly coXemNguoiDung = computed(() => this.auth.coQuyen('core.user.read'));

  /** Lần tải đầu: lớp phủ bận tự chờ 1000 ms; tải lại khi đã có dữ liệu giữ dữ liệu cũ, không vào ca này. */
  protected readonly dangTaiLanDau = computed(() => this.ct.dangTai() && !this.ct.vaiTro());
  protected readonly quaNguongTai = coreDeferredLoading(this.dangTaiLanDau);

  /** Đường dẫn "Vai trò" › {name}: mục đầu về danh sách cũ (tuyến cha, không `history.back`). */
  protected readonly duongDan = computed<CoreBreadcrumbItem[]>(() => {
    const vt = this.ct.vaiTro();
    return vt
      ? [
          {
            label: this.translate.instant('vaiTro.tieuDe'),
            link: '..',
            queryParamsHandling: 'preserve',
          },
          { label: vt.name },
        ]
      : [];
  });

  private readonly dauTrang = viewChild.required(CorePageHeader);

  /** Hộp sửa lưu xong: thay vai trò và token của trang; bảng quyền giữ nguyên ô chưa lưu. */
  protected readonly ketThucHop: KetThucHopVaiTro = {
    daSua: (moi) => this.ct.thayVaiTro(moi),
  };

  constructor() {
    this.ct.tai(this.id);
    if (this.coXemNguoiDung()) this.tv.khoiTao(this.id);
    // Focus lúc mở trang: tiêu đề. `focusTitle` giữ yêu cầu tới khi tiêu đề thật render.
    afterNextRender(() => this.dauTrang().focusTitle());
    // Rời trang khi còn ô chưa lưu → `unsavedChangesGuard` hỏi (câu `chung.roiTrang.*`).
    const coThayDoiChuaLuu = (): boolean => this.ct.coDoi();
    this.unsavedChanges.dangKy(coThayDoiChuaLuu);
    this.destroyRef.onDestroy(() => this.unsavedChanges.huyDangKy(coThayDoiChuaLuu));
  }

  /** Nút "Sửa…": mở hộp của danh sách với giá trị và TOKEN của trang (token mới nhất, kể cả sau lần lưu quyền). */
  protected moHopSua(): void {
    const vt = this.ct.vaiTro();
    if (vt) this.hop.moHopSua({ ...vt, version: this.ct.version() ?? vt.version });
  }

  /** 409 trong hộp sửa → Tải lại: đọc `GET /roles/{id}` và thay token của trang. */
  protected taiLaiHopSua(): void {
    this.hop.taiLaiSauXungDot(
      () => undefined,
      (moi) => this.ct.thayVaiTro(moi),
    );
  }
}
