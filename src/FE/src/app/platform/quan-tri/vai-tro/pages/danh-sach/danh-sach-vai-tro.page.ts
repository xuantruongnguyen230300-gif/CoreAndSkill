import {
  AfterViewInit,
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  TemplateRef,
  computed,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';
import { finalize } from 'rxjs';

import { AuthService } from '../../../../../core/auth/auth.service';
import { ListStateStore } from '../../../../../core/list/list-state.store';
import { ListViewsService } from '../../../../../core/list/list-views.service';
import { ToastService } from '../../../../../core/toast/toast.service';
import { CoreTag } from '../../../../../shared/components/tag/public-api';
import { CoreDialogConfirm } from '../../../../../shared/components/dialog-host/dialog-confirm.component';
import { CoreEmptyState } from '../../../../../shared/components/empty-state/public-api';
import { CoreIcon } from '../../../../../shared/components/icon/public-api';
import { fieldErrorsText } from '../../../../../shared/forms/field-errors-text';
import { CorePageHeader } from '../../../../../shared/components/page-header/public-api';
import { CoreMenuList } from '../../../../../shared/components/menu-list/menu-list.component';
import { CoreMenuTrigger } from '../../../../../shared/components/menu/public-api';
import type { UiMenuItem } from '../../../../../shared/components/menu-list/ui-menu-item';
import { CoreFill } from '../../../../../shared/components/layout/public-api';
import { DisplayDatePipe } from '../../../../../shared/pipes/format/format-pipes';
import { focusKhiMoDanhSach } from '../../../../../shared/components/list-view/list-view-focus';
import { listViewStore } from '../../../../../shared/components/list-view/list-view-store';
import {
  listViewTargets,
  taoCheDoXem,
} from '../../../../../shared/components/list-view/list-view-targets';
import { CoreViewManager } from '../../../../../shared/components/view-manager/public-api';
import { CoreButton } from '../../../../../shared/components/button/public-api';
import { CoreTooltip } from '../../../../../shared/components/tooltip/public-api';
import {
  CoreDataGrid,
  CoreDataGridCell,
  type DataGridColumn,
  type DataGridRowContext,
} from '../../../../../shared/components/data-grid/public-api';
import type {
  ToolbarActionEvent,
  ToolbarConfig,
} from '../../../../../shared/components/toolbar/public-api';
import { CORE_SCREEN_EXT } from '../../../../config/core-screen-ext';
import { type CotCore, kiemCotMoRong, sangCotDataGrid } from '../../../../config/cot-mo-rong';
import { VaiTroService } from '../../services/vai-tro.service';
import { VaiTro } from '../../models/vai-tro.model';
import { HopVaiTroComponent } from '../../components/hop-vai-tro/hop-vai-tro.component';
import { HopVaiTroStore, type KetThucHopVaiTro } from '../../state/hop-vai-tro.store';
import { dichLoiBatKy } from '../../../../../core/http/dich-loi';

/** Khoá danh sách của chế độ xem đã lưu — `<khu>.<danh sách>` (contracts/list-views.md §1). */
const KHOA_DANH_SACH = 'core.roles';

/** Khoá cột Core của màn — tập đưa vào phép kiểm khoá trùng (fe-architecture.md §2.7 luật 6). */
const KHOA_COT_CORE = ['name', 'isSystem', 'userCount', 'createdAt'] as const;
type KhoaCotCore = (typeof KHOA_COT_CORE)[number];

/** Mã hành động của nút chính ở Toolbar — `toolbarAction` phát lại đúng mã này. */
const HANH_DONG_THEM = 'them';

/** Design/Screens/11-vai-tro.md. Guard: permissionGuard('core.role.read') (vai-tro.routes.ts). */
@Component({
  selector: 'app-danh-sach-vai-tro',
  standalone: true,
  imports: [
    RouterLink,
    TranslatePipe,
    DisplayDatePipe,
    CoreTag,
    CoreDialogConfirm,
    CoreEmptyState,
    CoreIcon,
    CorePageHeader,
    CoreViewManager,
    CoreButton,
    CoreTooltip,
    CoreDataGrid,
    CoreDataGridCell,
    CoreMenuList,
    CoreMenuTrigger,
    HopVaiTroComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  hostDirectives: [CoreFill],
  providers: [ListStateStore, HopVaiTroStore],
  templateUrl: './danh-sach-vai-tro.page.html',
  styleUrl: './danh-sach-vai-tro.page.scss',
})
export class DanhSachVaiTroPage implements AfterViewInit {
  private readonly service = inject(VaiTroService);
  private readonly goc: HTMLElement = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  protected readonly auth = inject(AuthService);
  private readonly translate = inject(TranslateService);
  private readonly toast = inject(ToastService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  /**
   * Seam CORE_SCREEN_EXT khoá 'roles' (fe-architecture.md §2.7): không khai ⇒ đúng bản gốc; khoá
   * trùng ⇒ ném ngay lúc dựng màn (luật 6), không đợi `columns` tính. Ô của cột dự án vẽ bằng một mẫu
   * `coreDataGridCell` lặp theo danh sách này (template), in `value(row)`.
   */
  protected readonly cotMoRong = kiemCotMoRong(
    'roles',
    KHOA_COT_CORE,
    inject(CORE_SCREEN_EXT, { optional: true })?.roles?.columns,
  );

  private readonly store = inject<ListStateStore<VaiTro>>(ListStateStore);

  // ---- Chế độ xem đã lưu: nối vào ListStateStore, URL vẫn là nguồn sự thật (fe-architecture.md §2.8 luật 12).
  // Màn không có cột tuỳ biến (không `columns`, không Cài đặt bảng) nên không truyền cột; chế độ xem mang `pageSize`.
  protected readonly xem = taoCheDoXem({
    ...listViewTargets(this.store),
    store: listViewStore(inject(ListViewsService), KHOA_DANH_SACH),
  });

  /** Lần tải đầu chờ chế độ xem mặc định áp xong (luật 12, mục *Mở trang*) để không tải hai lần. */
  protected readonly list = this.store.connect((q) => this.service.danhSach(q), {
    waitFor: this.xem.ready,
    rowKey: 'id',
  });

  /** Khoá dòng của lưới — cùng trường với `rowKey` khai ở `connect()`. */
  protected readonly khoaDong = (vt: VaiTro): string => vt.id;

  /**
   * Vai trò vừa sửa, theo `id`, kèm `version` nó thay. Dòng của lần tải cũ còn mang `version` cũ
   * thì hiện bản đã đổi (roles.md §3: FE thay ngay, không chờ GET); lần tải sau mang `version` khác
   * nên bản ghi đè tự hết tác dụng — không có gì phải dọn.
   */
  private readonly daSua = signal<ReadonlyMap<string, { cu: string; moi: VaiTro }>>(new Map());
  protected readonly rows = computed<readonly VaiTro[]>(() => {
    const doi = this.daSua();
    return this.list.rows().map((r) => {
      const d = doi.get(r.id);
      return d && d.cu === r.version ? d.moi : r;
    });
  });

  // ---- Cột của lưới (Screens/11 §Sơ đồ bố cục): "Tên vai trò" là cột định danh và `grow`; hẹp thì cuộn ngang.
  // Cột hành động là `rowActionsTemplate`, ghim phải, luôn đứng cuối. `userCount`, `name` in thẳng trường dòng.
  private readonly cotDuLieu: CotCore<KhoaCotCore>[] = [
    {
      key: 'name',
      labelKey: 'vaiTro.cot.ten',
      identifier: true,
      grow: true,
      sortable: true,
      width: '16rem',
    },
    { key: 'isSystem', labelKey: 'vaiTro.cot.loai', width: '11rem' },
    { key: 'userCount', labelKey: 'vaiTro.cot.soNguoiDung', align: 'end', width: '9rem' },
    {
      key: 'createdAt',
      labelKey: 'vaiTro.cot.ngayTao',
      sortable: true,
      align: 'end',
      width: '8rem',
    },
  ];
  /** Cột của dự án nối sau cột dữ liệu của Core, không sắp xếp được (allowlist `sortBy` của endpoint Core). */
  protected readonly columns: readonly DataGridColumn[] = [
    ...this.cotDuLieu,
    ...sangCotDataGrid(this.cotMoRong),
  ];

  private readonly tplHanhDong =
    viewChild.required<TemplateRef<DataGridRowContext<VaiTro>>>('tplHanhDong');

  private readonly coSua = computed(() => this.auth.coQuyen('core.role.update'));
  private readonly coXoa = computed(() => this.auth.coQuyen('core.role.delete'));

  /** Không có `core.role.update` lẫn `core.role.delete` thì không hành động dòng nào → `null`, cột không vẽ kể cả `th`. */
  protected readonly hanhDongDong = computed(() =>
    this.coSua() || this.coXoa() ? this.tplHanhDong() : null,
  );

  /**
   * Toolbar chỉ khai thứ có BE hôm nay (ADR-0152 quyết định 6): tìm, chế độ xem, nút chính "Thêm mới". Quyền do màn
   * tính — Toolbar chỉ nhận `hidden` (luật F11). Không khai `links` (màn ma trận đã bỏ — ADR-0159), Nhập, Xuất,
   * hàng loạt nên lưới không có cột chọn.
   */
  protected readonly toolbarConfig = computed<ToolbarConfig>(() => ({
    search: { placeholderKey: 'vaiTro.timKiem.nhan' },
    views: true,
    primary: {
      id: HANH_DONG_THEM,
      labelKey: 'vaiTro.hanhDong.them',
      hidden: !this.auth.coQuyen('core.role.create'),
    },
  }));

  protected onToolbar(e: ToolbarActionEvent): void {
    if (e.id === HANH_DONG_THEM) this.hop.moHopTao();
  }

  // ---- Menu hành động theo hàng: mỗi mục chỉ vẽ khi có khoá của nó; menu không còn mục nào thì không vẽ nút tràn ----
  protected mucMenu(vt: VaiTro): UiMenuItem[] {
    const lyDoHeThong = this.translate.instant('vaiTro.menu.lyDoHeThong');
    const lyDoDangDung = this.translate.instant('vaiTro.menu.lyDoDangDung', {
      soNguoi: vt.userCount,
    });
    const muc: UiMenuItem[] = [];
    // "Sửa…" không khoá theo `isSystem`: mô tả của vai trò hệ thống đổi được, ô tên trong hộp chỉ đọc (roles.md §3).
    if (this.coSua()) {
      muc.push({ key: 'sua', label: this.translate.instant('vaiTro.menu.sua'), icon: 'edit' });
    }
    if (this.coXoa()) {
      muc.push({
        key: 'xoa',
        label: this.translate.instant('vaiTro.menu.xoa'),
        icon: 'delete',
        danger: true,
        disabled: vt.isSystem || vt.userCount > 0,
        disabledReason: vt.isSystem ? lyDoHeThong : vt.userCount > 0 ? lyDoDangDung : undefined,
      });
    }
    return muc;
  }

  protected onChonMenu(khoa: string, vt: VaiTro): void {
    if (khoa === 'sua') {
      this.hop.moHopSua(vt);
    } else if (khoa === 'xoa') {
      this.moHopXoa(vt);
    }
  }

  // ---- Hộp thoại thêm / sửa: trạng thái và luồng ghi ở HopVaiTroStore; page chỉ nối ----
  protected readonly hop = inject(HopVaiTroStore);

  /** Focus lúc mở trang theo khuôn danh sách (ListScreen.md §4, LW13): ô tìm; mở bằng liên kết mang điều kiện thì vùng cuộn. */
  ngAfterViewInit(): void {
    focusKhiMoDanhSach(this.goc, this.list.isDefaultQuery);
  }

  /**
   * Ghi xong: sửa thì thay dòng ngay bằng bản mang `version` mới và tải lại GIỮ trang đang xem; tạo thì MỞ TRANG CHI TIẾT
   * của vai trò vừa tạo (ADR-0159 quyết định 11), mang truy vấn của danh sách để nút quay lại về đúng chỗ — vai trò mới
   * chưa có quyền nào, trang chi tiết đưa người dùng tới bảng quyền. Arrow function vì template truyền nó làm callback
   * cho store — `this` phải là page.
   */
  protected readonly ketThucHop: KetThucHopVaiTro = {
    daTao: (id) =>
      void this.router.navigate([id], {
        relativeTo: this.route,
        queryParamsHandling: 'preserve',
      }),
    daSua: (daDoi) => {
      const cu = this.list.rows().find((r) => r.id === daDoi.id)?.version;
      if (cu) this.daSua.update((m) => new Map(m).set(daDoi.id, { cu, moi: daDoi }));
      this.list.reload({ keepPage: true });
    },
  };
  /** Tải lại sau xung đột đồng thời: giữ trang đang xem. */
  protected readonly taiLaiDanhSach = (): void => this.list.reload({ keepPage: true });

  // ---- Xoá ----
  protected readonly vaiTroDangXoa = signal<VaiTro | null>(null);
  protected readonly dangXoa = signal(false);
  protected readonly loiXoa = signal<string | null>(null);

  protected moHopXoa(vt: VaiTro): void {
    this.vaiTroDangXoa.set(vt);
    this.loiXoa.set(null);
  }

  protected dongHopXoa(): void {
    if (this.dangXoa()) return;
    this.vaiTroDangXoa.set(null);
  }

  protected xacNhanXoa(): void {
    const vt = this.vaiTroDangXoa();
    if (!vt) return;
    this.dangXoa.set(true);
    this.loiXoa.set(null);
    this.service
      .xoa(vt.id)
      .pipe(finalize(() => this.dangXoa.set(false)))
      .subscribe({
        next: () => {
          this.vaiTroDangXoa.set(null);
          this.toast.thanhCong(
            this.translate.instant('vaiTro.thongBao.xoaThanhCong', { ten: vt.name }),
          );
          // Xoá một dòng: giữ trang; store tự lùi về trang cuối có dữ liệu khi xoá dòng cuối của trang.
          this.list.reload({ keepPage: true });
        },
        error: (err: unknown) => {
          // Hộp xác nhận không có form: câu của banner do fe-ui-conventions.md §6.2 quyết.
          this.loiXoa.set(
            dichLoiBatKy(this.translate, err, (l) => fieldErrorsText(this.translate, l)),
          );
        },
      });
  }
}
