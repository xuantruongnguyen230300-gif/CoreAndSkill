import {
  AfterViewInit,
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  Injector,
  afterNextRender,
  computed,
  effect,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';
import { TimeoutError, finalize } from 'rxjs';

import { AuthService } from '../../../../../core/auth/auth.service';
import { BEN_HIEN_LOI } from '../../../../../core/hien-loi/ben-hien-loi';
import { ApiFailureError } from '../../../../../core/http/api-result.model';
import { cauLoiKhongPhaiApi } from '../../../../../core/http/dich-loi';
import { TRAN_HANG_LOAT } from '../../../../../core/http/hang-loat';
import { luuTepXuat } from '../../../../../core/http/tai-tep';
import { ListStateStore } from '../../../../../core/list/list-state.store';
import { ListViewsService } from '../../../../../core/list/list-views.service';
import { ToastService } from '../../../../../core/toast/toast.service';
import { CoreButton } from '../../../../../shared/components/button/public-api';
import { CoreCombobox } from '../../../../../shared/components/combobox/public-api';
import {
  CoreDataGrid,
  CoreDataGridCell,
  type DataGridColumn,
} from '../../../../../shared/components/data-grid/public-api';
import { CoreEmptyState } from '../../../../../shared/components/empty-state/public-api';
import { CoreFilter, CoreFilterChips } from '../../../../../shared/components/filter/public-api';
import { CoreFormField, CoreInput } from '../../../../../shared/components/form-field/public-api';
import { CoreIcon } from '../../../../../shared/components/icon/public-api';
import { CoreFill } from '../../../../../shared/components/layout/public-api';
import { columnLayoutSource } from '../../../../../shared/components/list-view/list-view-columns';
import {
  focusKhiMoDanhSach,
  focusVungCuonLuoi,
} from '../../../../../shared/components/list-view/list-view-focus';
import { listViewStore } from '../../../../../shared/components/list-view/list-view-store';
import {
  type ListFilters,
  listViewTargets,
  taoCheDoXem,
} from '../../../../../shared/components/list-view/list-view-targets';
import { CorePageHeader } from '../../../../../shared/components/page-header/public-api';
import { CoreTag } from '../../../../../shared/components/tag/public-api';
import {
  type ToolbarActionEvent,
  type ToolbarColumn,
  type ToolbarColumnState,
  type ToolbarConfig,
  type ToolbarScope,
  resolveColumnLayout,
} from '../../../../../shared/components/toolbar/public-api';
import type { CoreViewState } from '../../../../../shared/components/view-manager/public-api';
import { CoreViewManager } from '../../../../../shared/components/view-manager/public-api';
import { DisplayDatePipe, DisplayTextPipe } from '../../../../../shared/pipes/format/format-pipes';
import { CORE_SCREEN_EXT } from '../../../../config/core-screen-ext';
import { type CotCore, kiemCotMoRong, sangCotDataGrid } from '../../../../config/cot-mo-rong';
import { HopTaoNguoiDungComponent } from '../../components/hop-tao-nguoi-dung/hop-tao-nguoi-dung.component';
import { duNguongTimVaiTro } from '../../models/nguong-tim-vai-tro';
import { NguoiDung } from '../../models/nguoi-dung.model';
import { NguoiDungService } from '../../services/nguoi-dung.service';
import {
  HangLoatNguoiDungStore,
  chupNguoiDung,
  laHanhDongHangLoat,
  mucHangLoat,
} from '../../state/hang-loat-nguoi-dung.store';
import { LocNguoiDungStore } from '../../state/loc-nguoi-dung.store';
import { TaoNguoiDungStore } from '../../state/tao-nguoi-dung.store';
import { HanhDongDongNguoiDungComponent } from './hanh-dong-dong-nguoi-dung.component';

/** Khoá cột Core của màn — tập đưa vào phép kiểm khoá trùng (fe-architecture.md §2.7 luật 6). */
const KHOA_COT_CORE = [
  'userName',
  'fullName',
  'email',
  'vaiTro',
  'trangThai',
  'createdAt',
] as const;
type KhoaCotCore = (typeof KHOA_COT_CORE)[number];

/**
 * Sáu cột Core theo thứ tự của spec (Screens/10 §Sơ đồ bố cục). `userName` là cột định danh (ghim đầu, luôn hiện ở
 * Cài đặt bảng); "Họ tên" là cột co giãn duy nhất. Bề rộng đặt theo nội dung — spec màn để `frontend-expert` chọn.
 */
const COT_CORE: readonly CotCore<KhoaCotCore>[] = [
  {
    key: 'userName',
    labelKey: 'nguoiDung.cot.tenDangNhap',
    identifier: true,
    sortable: true,
    width: '10rem',
  },
  { key: 'fullName', labelKey: 'nguoiDung.cot.hoTen', grow: true, sortable: true, width: '12rem' },
  { key: 'email', labelKey: 'nguoiDung.cot.email', sortable: true, width: '16rem' },
  { key: 'vaiTro', labelKey: 'nguoiDung.cot.vaiTro', width: '12rem' },
  { key: 'trangThai', labelKey: 'nguoiDung.cot.trangThai', width: '8rem' },
  {
    key: 'createdAt',
    labelKey: 'nguoiDung.cot.ngayTao',
    sortable: true,
    align: 'end',
    width: '7rem',
  },
];

/**
 * Khoá cột của màn → khoá trong allowlist cột xuất (users.md §12). Cột của dự án hạ nguồn không có ở
 * đây nên không vào tệp (ADR-0135 quyết định 5).
 */
const KHOA_XUAT_CUA_COT: Readonly<Record<KhoaCotCore, string>> = {
  userName: 'userName',
  fullName: 'fullName',
  email: 'email',
  vaiTro: 'roles',
  trangThai: 'status',
  createdAt: 'createdAt',
};

/** Khoá danh sách của chế độ xem đã lưu — quy ước `<khu>.<danh sách>` (list-views.md §1). */
const KHOA_DANH_SACH = 'core.users';

/** `id` trung tính của hành động Toolbar mà màn khai (ADR-0152 quyết định 6, ADR-0154 quyết định 8). */
const HANH_DONG_THEM = 'them';
const HANH_DONG_XUAT = 'xuat';

/** Mã của lần xuất theo id mà không id nào còn tài khoản (exports.md §1) — bỏ chọn tất cả rồi tải lại giữ trang. */
const MA_LOI_KHONG_CON_DONG_CHON = 'CORE.EXPORT.NO_SELECTED_ROWS';

/** `focusKhiMoDanhSach` với "truy vấn mặc định" luôn đúng chọn ô tìm của Toolbar — dùng lại bộ chọn chung, không chép. */
const LUON_O_TIM = signal(true).asReadonly();

/** Mã lỗi (users.md §3) mà khối lỗi của lưới đổi nút "Thử lại" thành "Xoá bộ lọc" (luật 10). */
const MA_LOI_VAI_TRO_KHONG_TON_TAI = 'CORE.USER.ROLE_NOT_FOUND';
/** Mã lỗi mà khối lỗi của lưới đổi sang biến thể `no-permission`, không nút. */
const MA_LOI_KHONG_CO_QUYEN = 'CORE.AUTH.FORBIDDEN';

/** Design/Screens/10-nguoi-dung.md. Guard: permissionGuard('core.user.read') (nguoi-dung.routes.ts). */
@Component({
  selector: 'app-danh-sach-nguoi-dung',
  standalone: true,
  imports: [
    RouterLink,
    TranslatePipe,
    DisplayDatePipe,
    DisplayTextPipe,
    CoreTag,
    CoreEmptyState,
    CorePageHeader,
    CoreButton,
    CoreIcon,
    CoreFilter,
    CoreFilterChips,
    CoreFormField,
    CoreInput,
    CoreCombobox,
    CoreViewManager,
    CoreDataGrid,
    CoreDataGridCell,
    HanhDongDongNguoiDungComponent,
    HopTaoNguoiDungComponent,
  ],
  // Phần tử gốc của trang lấp chiều cao còn lại của `main` (Templates/ListScreen.md §4).
  hostDirectives: [CoreFill],
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [ListStateStore, TaoNguoiDungStore, LocNguoiDungStore, HangLoatNguoiDungStore],
  templateUrl: './danh-sach-nguoi-dung.page.html',
  styleUrl: './danh-sach-nguoi-dung.page.scss',
})
export class DanhSachNguoiDungPage implements AfterViewInit {
  /** Template đọc qua tên này — hằng module-level ở trên không vào được binding. */
  protected readonly MA_LOI_VAI_TRO_KHONG_TON_TAI = MA_LOI_VAI_TRO_KHONG_TON_TAI;
  protected readonly MA_LOI_KHONG_CO_QUYEN = MA_LOI_KHONG_CO_QUYEN;
  protected readonly idPanelLoc = 'nguoi-dung-bang-loc';

  /** Ba lựa chọn của ô "Trạng thái"; "Tất cả" (giá trị trống) là cách bỏ lọc từng trường. */
  protected readonly tuyChonTrangThai = [
    { value: '', nhan: 'nguoiDung.trangThai.tatCa' },
    { value: 'active', nhan: 'nguoiDung.trangThai.hoatDong' },
    { value: 'locked', nhan: 'nguoiDung.trangThai.daKhoa' },
  ] as const;

  private readonly service = inject(NguoiDungService);
  protected readonly auth = inject(AuthService);
  private readonly translate = inject(TranslateService);
  private readonly toast = inject(ToastService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly store = inject<ListStateStore<NguoiDung>>(ListStateStore);
  protected readonly loc = inject(LocNguoiDungStore);

  /**
   * Seam CORE_SCREEN_EXT khoá 'users' (fe-architecture.md §2.7): không khai ⇒ đúng bản gốc; khoá
   * trùng ⇒ ném ngay lúc dựng màn (luật 6), không đợi lưới đọc cột. Ô của chúng: một mẫu `coreDataGridCell`
   * lặp theo danh sách này ở template, in `value(row)`.
   */
  protected readonly cotMoRong = kiemCotMoRong(
    'users',
    KHOA_COT_CORE,
    inject(CORE_SCREEN_EXT, { optional: true })?.users?.columns,
  );

  /**
   * "Thêm mới" cần CẢ ba khoá: tạo, gán vai trò (vai trò bắt buộc — ADR-0159 quyết định 12, users.md §5) và xem vai trò
   * (ô "Vai trò" tìm qua `GET /roles`). Thiếu một thì ẩn nút.
   */
  protected readonly coThem = computed(
    () =>
      this.auth.coQuyen('core.user.create') &&
      this.auth.coQuyen('core.user.assign-role') &&
      this.loc.coQuyenXemVaiTro(),
  );
  protected readonly coQuyenTaoVaiTro = computed(() => this.auth.coQuyen('core.role.create'));
  protected readonly coXuat = computed(() => this.auth.coQuyen('core.user.export'));
  private readonly coKhoa = computed(() => this.auth.coQuyen('core.user.lock'));
  private readonly coXoa = computed(() => this.auth.coQuyen('core.user.delete'));

  // ---- Cột: Core rồi cột dự án nối SAU "Ngày tạo" (luật 2). Hiện cột nào, thứ tự nào thuộc chế độ xem ----
  protected readonly cot: readonly DataGridColumn[] = [
    ...COT_CORE,
    ...sangCotDataGrid(this.cotMoRong),
  ];
  /** Cột của hộp Cài đặt bảng — cùng luật với lưới: cột định danh khoá, luôn hiện. */
  private readonly cotCaiDat: readonly ToolbarColumn[] = this.cot.map((c) => ({
    key: c.key,
    labelKey: c.labelKey,
    locked: !!c.identifier,
  }));
  /** Bố cục cột của lưới (`[(columnLayout)]`); `[]` đọc ra bố cục mặc định. Không nằm trên URL. */
  protected readonly boCucCot = signal<readonly ToolbarColumnState[]>([]);

  // ---- Chế độ xem đã lưu: nối vào ListStateStore, URL vẫn là nguồn sự thật (luật 12) ----
  private readonly diemNoiXem = listViewTargets(
    this.store,
    columnLayoutSource(this.boCucCot, this.cotCaiDat),
  );
  protected readonly xem = taoCheDoXem({
    ...this.diemNoiXem,
    // Thiếu `core.role.read` thì bỏ `roleId` khỏi chế độ xem khi áp (không gửi lên, không lên URL).
    apply: (s) => this.diemNoiXem.apply(this.boRoleIdKhiThieuQuyen(s)),
    applyDefault: (s) => this.diemNoiXem.applyDefault?.(this.boRoleIdKhiThieuQuyen(s)),
    store: listViewStore(inject(ListViewsService), KHOA_DANH_SACH),
  });

  /**
   * Thiếu `core.role.read` thì `roleId` trên URL KHÔNG gửi lên (Design/Screens/10-nguoi-dung.md) — kể cả
   * khi Back đưa lại URL mang nó: page được tái dùng, lệnh gỡ trong constructor không chạy lại. Lần tải
   * đầu chờ chế độ xem mặc định áp xong (luật 12, mục *Mở trang*) để không tải hai lần.
   */
  protected readonly list = this.store.connect(
    (q) => this.service.danhSach(this.loc.truyVanGuiDi(q)),
    { waitFor: this.xem.ready },
  );

  protected readonly khoaDong = (nd: NguoiDung): string => nd.id;

  // ---- Toolbar: hành động có BE (ADR-0152 quyết định 6, ADR-0154 quyết định 8, 10) — không Nhập ----
  protected readonly dangXuat = signal(false);
  protected readonly cauHinhToolbar = computed<ToolbarConfig>(() => ({
    search: { placeholderKey: 'nguoiDung.timKiem.nhan' },
    filter: true,
    views: true,
    columns: true,
    export: {
      id: HANH_DONG_XUAT,
      labelKey: 'chung.thanhCongCu.xuat',
      hidden: !this.coXuat(),
      bySelection: true,
    },
    bulk: mucHangLoat({ khoa: this.coKhoa(), xoa: this.coXoa() }),
    primary: { id: HANH_DONG_THEM, labelKey: 'nguoiDung.hanhDong.them', hidden: !this.coThem() },
  }));
  protected readonly hangLoat = inject(HangLoatNguoiDungStore);
  protected readonly toolbarBan = computed(() => ({
    ...this.hangLoat.ban(),
    [HANH_DONG_XUAT]: this.dangXuat(),
  }));

  // ---- Chọn theo id, giữ qua trang (DataGrid.md *Chọn nhiều dòng*); lựa chọn thuộc trang ----
  protected readonly luaChon = signal<ReadonlyMap<string, unknown>>(new Map());
  protected readonly tatCaKetQua = signal(false);
  protected readonly tranHangLoat = TRAN_HANG_LOAT;
  protected readonly chupDong = chupNguoiDung;
  /** Từ khoá và bộ lọc đang áp — không sắp xếp, trang, cỡ trang: đổi thì lưới bỏ chọn (ADR-0145 qđ 7). */
  protected readonly phamViChon = computed(() => {
    const q = this.loc.truyVanGuiDi(this.list.query());
    return JSON.stringify([
      q.searchText ?? '',
      q.filters['roleId'] ?? '',
      q.filters['status'] ?? '',
    ]);
  });

  // ---- Hộp thoại "Thêm người dùng" — trạng thái và quy trình nằm ở TaoNguoiDungStore ----
  protected readonly tao = inject(TaoNguoiDungStore);

  /** Nút "Bộ lọc" — chip cuối bị gỡ thì focus về đây. Khai trong mẫu `filterTemplate` của page. */
  protected readonly boLoc = viewChild(CoreFilter);
  private readonly goc: HTMLElement = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly injector = inject(Injector);

  /**
   * Dòng vừa thao tác, chờ danh sách tải lại để biết nó còn hay đã rời (Screens/10 §Hành động dòng).
   * Không phải signal: chỉ `effect` bên dưới đọc nó, và nó không bao giờ là đầu vào của template.
   */
  private choDongRoi: {
    readonly id: string;
    readonly dongTruoc: readonly NguoiDung[];
    daThayTai: boolean;
  } | null = null;

  constructor() {
    // Dòng vừa thao tác rời danh sách (đang lọc "Hoạt động" rồi khoá chính dòng đó): nút đã mở hộp bị gỡ
    // cùng dòng nên focus rơi về `<body>` — trả về vùng cuộn của lưới. Không giật focus nếu người dùng đã
    // chủ động chuyển sang chỗ khác (focus còn nằm ở một phần tử có thật).
    effect(() => {
      const trangThai = this.list.state();
      const dong = this.list.rows();
      const cho = this.choDongRoi;
      if (!cho) return;
      if (trangThai === 'loading') {
        cho.daThayTai = true;
        return;
      }
      if (!cho.daThayTai && dong === cho.dongTruoc) return;
      this.choDongRoi = null;
      if (dong.some((nd) => nd.id === cho.id)) return;
      afterNextRender(
        () => {
          const dangGiu = document.activeElement;
          if (dangGiu && dangGiu !== document.body && dangGiu.isConnected) return;
          focusVungCuonLuoi(this.goc);
        },
        { injector: this.injector },
      );
    });

    // Gỡ khỏi URL khoá không hợp lệ: roleId khi thiếu core.role.read, status ngoài tập hợp lệ
    // (Design/Screens/10-nguoi-dung.md) — một lần ghi.
    this.loc.gomUrl();
  }

  /**
   * Focus lúc mở trang (Templates/ListScreen.md *Focus lúc mở trang*): ô tìm — người dùng vào để tìm; mở từ liên
   * kết đã mang điều kiện (Back từ chi tiết, liên kết chia sẻ) thì vùng cuộn của lưới, để đọc ngay kết quả.
   */
  ngAfterViewInit(): void {
    focusKhiMoDanhSach(this.goc, this.list.isDefaultQuery);
  }

  /** Một thao tác ghi ở cột hành động xong: nhớ dòng, tải lại danh sách GIỮ trang đang xem. */
  protected sauKhiGhi(idDong: string | null): void {
    this.choDongRoi =
      idDong === null ? null : { id: idDong, dongTruoc: this.list.rows(), daThayTai: false };
    this.list.reload({ keepPage: true });
  }

  /** Xoá một dòng xong (hay dòng đã bị xoá nơi khác): id rời lựa chọn, tải lại giữ trang. */
  protected sauKhiXoa(idDong: string): void {
    this.boChon([idDong]);
    this.sauKhiGhi(idDong);
  }

  /** Hành động của Toolbar — `id` trung tính do màn khai. Hàng loạt chỉ chạy trên khoá đã chọn (ADR-0154 qđ 8). */
  protected onToolbar(e: ToolbarActionEvent): void {
    if (e.id === HANH_DONG_THEM) this.tao.moHop();
    else if (e.id === HANH_DONG_XUAT) this.xuat(e.scope);
    else if (laHanhDongHangLoat(e.id) && e.scope.kind === 'keys') {
      this.hangLoat.chay(e.id, e.scope.keys.map(String), this.luaChon(), {
        boChon: (ids) => this.boChon(ids),
        taiLai: () => this.sauKhiGhi(null),
      });
    }
  }

  /** Lưới bỏ chọn vì từ khoá hay bộ lọc đổi (`selectionReset`) — báo số dòng bị bỏ. */
  protected daBoChon(n: number): void {
    this.toast.thongTin(this.dich('chung.luoi.daBoChon', { n }));
  }

  /**
   * Bỏ các id khỏi lựa chọn. Lựa chọn về rỗng thì chế độ chọn kết thúc và nút vừa bấm biến mất — focus đang rơi về
   * `<body>` thì sang ô tìm của Toolbar, như *Bỏ chọn* (Screens/10 *Kết quả*; Toolbar.md *Accessibility*).
   */
  private boChon(ids: readonly string[]): void {
    const truoc = this.luaChon();
    if (!ids.some((id) => truoc.has(id))) return;
    const sau = new Map(truoc);
    for (const id of ids) sau.delete(id);
    this.luaChon.set(sau);
    if (sau.size > 0) return;
    this.tatCaKetQua.set(false);
    afterNextRender(
      () => {
        const dangGiu = document.activeElement;
        if (dangGiu && dangGiu !== document.body && dangGiu.isConnected) return;
        focusKhiMoDanhSach(this.goc, LUON_O_TIM);
      },
      { injector: this.injector },
    );
  }

  /** Ô lọc "Vai trò" phát `query` — qua ngưỡng ký tự thì gọi máy chủ; ngưỡng 0, mở ô là tải (Screens/10 §Ô chọn vai trò). */
  protected timVaiTroLoc(chuoi: string): void {
    if (duNguongTimVaiTro(chuoi)) this.loc.timVaiTro(chuoi);
  }

  protected tenVaiTro(nd: NguoiDung): string {
    return nd.roles.map((r) => r.name).join(', ');
  }

  /** Tạo là thao tác ghi thêm dòng: tải lại về trang 1 (luật 3). */
  protected guiTao(): void {
    this.tao.gui((tenDangNhap) => {
      this.toast.thanhCong(this.dich('nguoiDung.thongBao.taoThanhCong', { tenDangNhap }));
      this.list.reload();
    });
  }

  /**
   * Xuất các cột ĐANG HIỆN theo thứ tự đang hiện. Có dòng chọn theo khoá: đúng các dòng đó (`ids`); không chọn, hay
   * *Chọn tất cả N kết quả*: truy vấn đang áp, mọi trang (ADR-0154 quyết định 10).
   */
  protected xuat(phamVi: ToolbarScope = { kind: 'none' }): void {
    const ids = phamVi.kind === 'keys' ? phamVi.keys.map(String) : undefined;
    if (this.dangXuat() || (!ids && this.list.totalCount() === 0)) return;
    const cot = resolveColumnLayout(this.cotCaiDat, this.boCucCot())
      .filter((l) => l.visible)
      .flatMap((l) =>
        Object.hasOwn(KHOA_XUAT_CUA_COT, l.key) ? [KHOA_XUAT_CUA_COT[l.key as KhoaCotCore]] : [],
      );
    this.dangXuat.set(true);
    this.service
      .xuat(this.loc.truyVanGuiDi(this.list.query()), cot, ids)
      .pipe(
        finalize(() => this.dangXuat.set(false)),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe({
        next: (res) => {
          luuTepXuat(res);
          this.toast.thanhCong(this.dich('nguoiDung.xuat.thanhCong'));
        },
        // Lỗi của máy chủ đã hiện ở thông báo lỗi của interceptor (toast, hộp khi mất kết nối) (request xuất không mang `MAN_TU_HIEN_LOI`);
        // hết hạn chờ là lỗi phía màn — hộp thông báo lỗi, cùng câu. Không dòng chọn nào còn: bỏ chọn tất cả, tải lại.
        error: (loi: unknown) => {
          if (loi instanceof TimeoutError) {
            this.injector
              .get(BEN_HIEN_LOI)
              .hien({ cau: cauLoiKhongPhaiApi(this.translate), ma: null, traceId: null });
          } else if (
            loi instanceof ApiFailureError &&
            loi.body?.error.code === MA_LOI_KHONG_CON_DONG_CHON
          ) {
            this.boChon([...this.luaChon().keys()]);
            this.sauKhiGhi(null);
          }
        },
      });
  }

  private boRoleIdKhiThieuQuyen(s: CoreViewState<ListFilters>): CoreViewState<ListFilters> {
    if (this.loc.coQuyenXemVaiTro() || !('roleId' in s.filters)) return s;
    return {
      ...s,
      filters: Object.fromEntries(Object.entries(s.filters).filter(([k]) => k !== 'roleId')),
    };
  }

  private dich(khoa: string, tham?: object): string {
    return this.translate.instant(khoa, tham);
  }
}
