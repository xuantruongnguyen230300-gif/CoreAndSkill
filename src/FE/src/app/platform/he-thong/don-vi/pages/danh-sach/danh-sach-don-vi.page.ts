import {
  AfterViewInit,
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  Injector,
  inject,
  signal,
} from '@angular/core';
import { Router } from '@angular/router';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';
import { finalize } from 'rxjs';

import { AuthService } from '../../../../../core/auth/auth.service';
import { CORE_ROUTES } from '../../../../../core/config/core-routes';
import { HienLoiThaoTac } from '../../../../../core/hien-loi/hien-loi-thao-tac';
import { ApiFailureError } from '../../../../../core/http/api-result.model';
import { dichLoiBatKy } from '../../../../../core/http/dich-loi';
import { ListStateStore } from '../../../../../core/list/list-state.store';
import { ListViewsService } from '../../../../../core/list/list-views.service';
import { ToastService } from '../../../../../core/toast/toast.service';
import { CoreTag } from '../../../../../shared/components/tag/public-api';
import { CoreDialogConfirm } from '../../../../../shared/components/dialog-host/dialog-confirm.component';
import { CoreEmptyState } from '../../../../../shared/components/empty-state/public-api';
import { CorePageHeader } from '../../../../../shared/components/page-header/public-api';
import { fieldErrorsText } from '../../../../../shared/forms/field-errors-text';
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
import { CoreIcon } from '../../../../../shared/components/icon/public-api';
import { CoreMenuList } from '../../../../../shared/components/menu-list/menu-list.component';
import { CoreMenuTrigger } from '../../../../../shared/components/menu/public-api';
import type { UiMenuItem } from '../../../../../shared/components/menu-list/ui-menu-item';
import {
  CoreDataGrid,
  CoreDataGridCell,
  type DataGridColumn,
} from '../../../../../shared/components/data-grid/public-api';
import type {
  ToolbarActionEvent,
  ToolbarConfig,
} from '../../../../../shared/components/toolbar/public-api';
import { CORE_SCREEN_EXT } from '../../../../config/core-screen-ext';
import { type CotCore, kiemCotMoRong, sangCotDataGrid } from '../../../../config/cot-mo-rong';
import { HopQuanTriDonViComponent } from '../../components/hop-quan-tri-don-vi/hop-quan-tri-don-vi.component';
import { HopTaoDonViComponent } from '../../components/hop-tao-don-vi/hop-tao-don-vi.component';
import { DonViService } from '../../services/don-vi.service';
import { KhoiPhucTaoQuanTriStore } from '../../state/khoi-phuc-tao-quan-tri.store';
import { TaoDonViStore } from '../../state/tao-don-vi.store';
import { DonVi } from '../../models/don-vi.model';

/** Khoá danh sách của chế độ xem đã lưu — `<khu>.<danh sách>` (contracts/list-views.md §1). */
const KHOA_DANH_SACH = 'core.tenants';

/** Khoá cột Core của màn — tập đưa vào phép kiểm khoá trùng (fe-architecture.md §2.7 luật 6). */
const KHOA_COT_CORE = ['code', 'name', 'trangThai', 'createdAt'] as const;
type KhoaCotCore = (typeof KHOA_COT_CORE)[number];

/**
 * Design/Screens/20-don-vi.md. Guard: `systemOperatorGuard` (don-vi.routes.ts) — cờ
 * `isSystemOperator`, KHÔNG permission; không có directive song song để ẩn/hiện nút trong màn này
 * (fe-routing-guard.md §3.5): vào được màn là dùng được mọi thao tác. Một màn, ba hộp thoại (tạo đơn vị
 * `md`, tạo quản trị mới `md`, khôi phục quản trị `sm` — Q2: form ngắn là hộp thoại, không Drawer), một hộp xác
 * nhận. KHÔNG có màn chi tiết — người vận hành không xem dữ liệu bên trong đơn vị.
 *
 * Quy trình của hai cụm form ("Tạo đơn vị"; "Khôi phục quản trị" + "Tạo quản trị mới") sống ở
 * `TaoDonViStore`/`KhoiPhucTaoQuanTriStore` (state/, cấp ở `providers` của page — ADR-0049), và
 * MARKUP của chúng ở `HopTaoDonViComponent`/`HopQuanTriDonViComponent` (components/, dumb — nhận
 * giá trị qua `input()`, phát `output()`). Page là chỗ NỐI hai bên — để giữ cả *.page.ts lẫn
 * *.page.html dưới ngưỡng dòng (fe-architecture.md §5, luật F22).
 */
@Component({
  selector: 'app-danh-sach-don-vi',
  standalone: true,
  imports: [
    TranslatePipe,
    DisplayDatePipe,
    CoreTag,
    CoreDialogConfirm,
    CoreEmptyState,
    CorePageHeader,
    CoreViewManager,
    CoreButton,
    CoreDataGrid,
    CoreDataGridCell,
    CoreIcon,
    CoreMenuList,
    CoreMenuTrigger,
    CoreTooltip,
    HopQuanTriDonViComponent,
    HopTaoDonViComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  hostDirectives: [CoreFill],
  providers: [ListStateStore, TaoDonViStore, KhoiPhucTaoQuanTriStore],
  templateUrl: './danh-sach-don-vi.page.html',
  styleUrl: './danh-sach-don-vi.page.scss',
})
export class DanhSachDonViPage implements AfterViewInit {
  private readonly service = inject(DonViService);
  private readonly goc: HTMLElement = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly translate = inject(TranslateService);
  private readonly toast = inject(ToastService);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly routes = inject(CORE_ROUTES);
  /**
   * Cổng hiện lỗi thao tác (`HienLoiThaoTac`) lấy lúc CẦN, không lúc dựng: thiếu provider `BEN_HIEN_LOI` (ADR-0142) thì lỗi
   * ở lần hiện lỗi đầu tiên — đúng hợp đồng của cổng đó — chứ không làm hỏng màn khi chưa có lỗi nào.
   */
  private readonly injector = inject(Injector);
  /**
   * Seam CORE_SCREEN_EXT khoá 'tenants' (fe-architecture.md §2.7): không khai ⇒ đúng bản gốc; khoá
   * trùng ⇒ ném ngay lúc dựng màn (luật 6), không đợi `columns` tính.
   */
  protected readonly cotMoRong = kiemCotMoRong(
    'tenants',
    KHOA_COT_CORE,
    inject(CORE_SCREEN_EXT, { optional: true })?.tenants?.columns,
  );

  private readonly store = inject<ListStateStore<DonVi>>(ListStateStore);

  // ---- Chế độ xem đã lưu: nối vào ListStateStore, URL vẫn là nguồn sự thật (fe-architecture.md §2.8 luật 12).
  // Màn không có cột tuỳ biến, không có bộ lọc nên không truyền `columns`.
  protected readonly xem = taoCheDoXem({
    ...listViewTargets(this.store),
    store: listViewStore(inject(ListViewsService), KHOA_DANH_SACH),
  });

  /** Lần tải đầu chờ chế độ xem mặc định áp xong (luật 12, mục *Mở trang*) để không tải hai lần. */
  protected readonly list = this.store.connect((q) => this.service.danhSach(q), {
    waitFor: this.xem.ready,
  });

  protected readonly taoHop = inject(TaoDonViStore);
  protected readonly quanTriHop = inject(KhoiPhucTaoQuanTriStore);

  /** Focus lúc mở trang theo khuôn danh sách (ListScreen.md §4, LW13): ô tìm; mở bằng liên kết mang điều kiện thì vùng cuộn. */
  ngAfterViewInit(): void {
    focusKhiMoDanhSach(this.goc, this.list.isDefaultQuery);
  }

  protected moHopTao(): void {
    this.taoHop.moHop();
  }

  protected guiTao(): void {
    this.taoHop.gui((dv) => {
      this.toast.thanhCong(this.translate.instant('donVi.thongBao.taoThanhCong', { ten: dv.name }));
      this.list.reload();
    });
  }

  protected guiKhoiPhuc(): void {
    this.quanTriHop.guiKhoiPhuc(
      () => {
        // Không nêu gì về tài khoản đích — phản hồi không mang dữ liệu đó (ADR-0029).
        this.toast.thanhCong(this.translate.instant('donVi.thongBao.khoiPhucThanhCong'));
      },
      () => this.list.reload({ keepPage: true }), // CORE.TENANT.NOT_FOUND — id không tồn tại hoặc là đơn vị hệ thống; bỏ hàng cũ khỏi lưới
    );
  }

  protected guiTaoQuanTri(): void {
    this.quanTriHop.guiTaoQuanTri(
      (tenDangNhap) => {
        this.toast.thanhCong(
          this.translate.instant('donVi.thongBao.taoQuanTriThanhCong', { tenDangNhap }),
        );
      },
      () => this.list.reload({ keepPage: true }), // CORE.TENANT.NOT_FOUND — id không tồn tại hoặc là đơn vị hệ thống; bỏ hàng cũ khỏi lưới
    );
  }

  // ---- Lưới: cột, thanh công cụ, khoá dòng (Screens/20-don-vi.md mục *Danh sách đơn vị*) ----
  /**
   * Cột của lưới. "Tên đơn vị" là cột `grow` duy nhất; "Mã đơn vị" ghim trái (định danh, không liên kết — màn không có
   * chi tiết). `trangThai`, `createdAt` có mẫu ô ở `.html`; cột hành động không nằm ở đây: nó là `rowActionsTemplate`,
   * luôn ghim cuối. Cột của dự án nối sau cột Core, trước cột hành động.
   */
  protected readonly cot: readonly DataGridColumn[] = [
    ...cotCore(),
    ...sangCotDataGrid(this.cotMoRong),
  ];

  /** Chỉ hành động CÓ BE hôm nay: tìm, chế độ xem, "Tạo đơn vị". Không Nhập, Xuất, bộ lọc, hàng loạt ⇒ không cột chọn. */
  protected readonly toolbar: ToolbarConfig = {
    search: { placeholderKey: 'donVi.timKiem.nhan' },
    views: true,
    primary: { id: 'tao', labelKey: 'donVi.hanhDong.tao', icon: 'add' },
  };

  protected readonly khoa = (dv: DonVi): string => dv.id;

  protected onToolbar(e: ToolbarActionEvent): void {
    if (e.id === 'tao') this.moHopTao();
  }

  // ---- Menu hành động theo hàng ----
  /** Đơn vị đang có một thao tác ngưng/bật gửi dở — mục menu của đúng hàng đó khoá lại. */
  protected readonly dangXuLyId = signal<string | null>(null);

  protected mucMenu(dv: DonVi): UiMenuItem[] {
    const dangXuLy = this.dangXuLyId() === dv.id;
    // Hai icon SAP cho hai chiều (Screens/20 bảng Quyết định, Q4). `danger` của "Ngưng" chỉ còn để `core-menu-list`
    // dồn mục xuống CUỐI sau vạch ngăn — menu không tô đỏ mục nào (Fiori `sap.m.Menu`; lô 3 M4).
    const mucTrangThai: UiMenuItem = dv.isActive
      ? {
          key: 'ngung',
          label: this.translate.instant('donVi.menu.ngung'),
          icon: 'media-pause',
          danger: true,
          disabled: dangXuLy,
        }
      : {
          key: 'bat-lai',
          label: this.translate.instant('donVi.menu.batLai'),
          icon: 'media-play',
          disabled: dangXuLy,
        };
    return [
      ...this.mucLamViec(dv, dangXuLy),
      mucTrangThai,
      {
        key: 'khoi-phuc',
        label: this.translate.instant('donVi.menu.khoiPhuc'),
        icon: 'key',
        disabled: dangXuLy,
      },
      {
        key: 'tao-quan-tri',
        label: this.translate.instant('donVi.menu.taoQuanTri'),
        icon: 'add',
        disabled: dangXuLy,
      },
    ];
  }

  /**
   * "Làm việc trong đơn vị này" (ADR-0159 quyết định 19; Screens/20 mục menu hàng) — chỉ tài khoản vận hành. Đơn vị
   * hệ thống không có trong danh sách (contracts/tenants.md §1) nên không cần ca riêng. Khoá kèm lý do, không ẩn: đơn
   * vị đang ngưng (`enter` sẽ trả `CORE.TENANT.INACTIVE`), và chính đơn vị đang làm việc — phiên chỉ mang mã đơn vị.
   * Câu `donVi.menu.lamViec`, `lyDoNgungLamViec`, `lyDoDangLamViec` còn chờ duyệt.
   */
  private mucLamViec(dv: DonVi, dangXuLy: boolean): UiMenuItem[] {
    if (!this.auth.laVanHanhHeThong()) return [];
    const nd = this.auth.nguoiDung();
    const dangLamViecTaiDay = nd?.workingTenant === true && nd.tenantCode === dv.code;
    const lyDo = !dv.isActive
      ? 'donVi.menu.lyDoNgungLamViec'
      : dangLamViecTaiDay
        ? 'donVi.menu.lyDoDangLamViec'
        : null;
    return [
      {
        key: 'lam-viec',
        label: this.translate.instant('donVi.menu.lamViec'),
        icon: 'building',
        disabled: dangXuLy || lyDo !== null,
        disabledReason: lyDo ? this.translate.instant(lyDo) : undefined,
      },
    ];
  }

  /**
   * `enter` gửi ngay, không hỏi: vào không ghi gì vào dữ liệu đơn vị, và màn này không có form dở. Xong thì `AuthService`
   * đã nạp lại `me` và menu; về trang đầu sau đăng nhập, không giữ tuyến này. Lỗi đi đường chuẩn (hộp thông báo lỗi do
   * interceptor hiện); tải lại danh sách giữ trang — `NOT_FOUND`, `INACTIVE` nghĩa là danh sách đã cũ.
   */
  private vaoLamViec(dv: DonVi): void {
    this.dangXuLyId.set(dv.id);
    this.auth
      .vaoDonVi(dv.id)
      .pipe(finalize(() => this.dangXuLyId.set(null)))
      .subscribe({
        next: () =>
          void this.router.navigateByUrl(this.routes.sauDangNhap, {
            onSameUrlNavigation: 'reload',
          }),
        error: () => this.list.reload({ keepPage: true }),
      });
  }

  protected onChonMenu(khoa: string, dv: DonVi): void {
    if (khoa === 'lam-viec') this.vaoLamViec(dv);
    else if (khoa === 'ngung') this.moXacNhanNgung(dv);
    else if (khoa === 'bat-lai') this.xuLyDatTrangThai(dv, true);
    else if (khoa === 'khoi-phuc') this.quanTriHop.moKhoiPhuc(dv);
    else if (khoa === 'tao-quan-tri') this.quanTriHop.moTaoQuanTri(dv);
  }

  // ---- Ngưng hoạt động (hộp xác nhận, severity warning) / Bật lại hoạt động (không hỏi) ----
  protected readonly donViDangNgung = signal<DonVi | null>(null);
  protected readonly dangXacNhanNgung = signal(false);
  protected readonly loiXacNhanNgung = signal<string | null>(null);

  protected moXacNhanNgung(dv: DonVi): void {
    this.donViDangNgung.set(dv);
    this.loiXacNhanNgung.set(null);
  }

  protected dongXacNhanNgung(): void {
    if (this.dangXacNhanNgung()) return;
    this.donViDangNgung.set(null);
  }

  protected xacNhanNgung(): void {
    const dv = this.donViDangNgung();
    if (!dv) return;
    this.dangXacNhanNgung.set(true);
    this.loiXacNhanNgung.set(null);
    this.xuLyDatTrangThai(dv, false, () => this.dangXacNhanNgung.set(false));
  }

  /**
   * `isActive: true` (bật lại) không có hộp xác nhận — lỗi tự hiện ở hộp thông báo lỗi (Fiori `MessageBox.error`, Q3),
   * tải lại danh sách (Design/Screens/20-don-vi.md, hàng `CORE.TENANT.NOT_FOUND`). `isActive: false` (ngưng) có
   * hộp xác nhận đang mở — lỗi hiện trong chính hộp đó.
   */
  private xuLyDatTrangThai(dv: DonVi, isActive: boolean, xong?: () => void): void {
    this.dangXuLyId.set(dv.id);
    this.service
      .datTrangThai(dv.id, isActive)
      .pipe(
        finalize(() => {
          this.dangXuLyId.set(null);
          xong?.();
        }),
      )
      .subscribe({
        next: () => {
          if (!isActive) this.donViDangNgung.set(null);
          this.toast.thanhCong(
            this.translate.instant(
              isActive ? 'donVi.thongBao.batLaiThanhCong' : 'donVi.thongBao.ngungThanhCong',
              { ten: dv.name },
            ),
          );
          this.list.reload({ keepPage: true });
        },
        error: (err: unknown) => {
          if (isActive) {
            // Request mang `MAN_TU_HIEN_LOI` — thông báo này là chỗ hiện duy nhất: toast `loi` (4xx), `canhBao` (429, xung đột;
            // câu mang số giây), hộp khi mất kết nối — kênh do `HienLoiThaoTac` chọn, `traceId` đi kèm. Lớp lỗi xuyên suốt
            // thì interceptor đã hiện rồi: câu `null`, không hiện lần hai.
            const cau = dichLoiHoacMatKetNoi(err, this.translate);
            if (cau !== null) {
              const api = err instanceof ApiFailureError ? err : null;
              this.injector.get(HienLoiThaoTac).hien(cau, api?.status ?? 0, api?.body ?? null);
            }
            this.list.reload({ keepPage: true });
            return;
          }
          this.loiXacNhanNgung.set(cauBannerHopNgung(err, this.translate));
          // NOT_FOUND: id không còn tồn tại — banner trong hộp VÀ bỏ hàng cũ khỏi lưới.
          if (laKhongTimThay(err)) this.list.reload({ keepPage: true });
        },
      });
  }
}

/** Cột dữ liệu của Core, khai qua `CotCore` nên khoá ngoài `KHOA_COT_CORE` là lỗi biên dịch (ADR-0084). */
function cotCore(): CotCore<KhoaCotCore>[] {
  return [
    { key: 'code', labelKey: 'donVi.cot.ma', identifier: true, sortable: true, width: '11rem' },
    { key: 'name', labelKey: 'donVi.cot.ten', grow: true, sortable: true, width: '16rem' },
    { key: 'trangThai', labelKey: 'donVi.cot.trangThai', width: '10rem' },
    {
      key: 'createdAt',
      labelKey: 'donVi.cot.ngayTao',
      sortable: true,
      align: 'end',
      width: '9rem',
    },
  ];
}

function laKhongTimThay(err: unknown): boolean {
  return err instanceof ApiFailureError && err.body?.error.code === 'CORE.TENANT.NOT_FOUND';
}

/**
 * Câu của thông báo lỗi màn tự hiện ở nhánh "bật lại" (không có hộp xác nhận); `null` với lớp lỗi xuyên suốt —
 * interceptor đã hiện nó kèm `traceId`.
 */
function dichLoiHoacMatKetNoi(err: unknown, translate: TranslateService): string | null {
  return dichLoiBatKy(translate, err);
}

/**
 * Câu của banner trong hộp xác nhận ngưng — khu lỗi chung của một hộp KHÔNG có form, nên câu do
 * fe-ui-conventions.md §6.2 quyết qua `fieldErrorsText`: mã con thắng mã gốc.
 */
function cauBannerHopNgung(err: unknown, translate: TranslateService): string | null {
  return dichLoiBatKy(translate, err, (l) => fieldErrorsText(translate, l));
}
