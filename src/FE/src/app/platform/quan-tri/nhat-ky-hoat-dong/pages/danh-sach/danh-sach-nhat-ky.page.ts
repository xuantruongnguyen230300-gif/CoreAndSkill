import {
  AfterViewInit,
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  inject,
  viewChild,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';

import { ListStateStore } from '../../../../../core/list/list-state.store';
import { CoreButton } from '../../../../../shared/components/button/public-api';
import { CoreCombobox } from '../../../../../shared/components/combobox/public-api';
import { CoreDateRangePicker } from '../../../../../shared/components/date-picker/public-api';
import {
  CoreDataGrid,
  CoreDataGridCell,
  type DataGridColumn,
} from '../../../../../shared/components/data-grid/public-api';
import { CoreEmptyState } from '../../../../../shared/components/empty-state/public-api';
import { CoreFilter, CoreFilterChips } from '../../../../../shared/components/filter/public-api';
import { CoreFormField } from '../../../../../shared/components/form-field/public-api';
import { CoreFill } from '../../../../../shared/components/layout/public-api';
import { CoreChipKhoa } from '../../../../../shared/components/list-view/chip-khoa.component';
import { focusKhiMoDanhSach } from '../../../../../shared/components/list-view/list-view-focus';
import { CorePageHeader } from '../../../../../shared/components/page-header/public-api';
import { CoreTag } from '../../../../../shared/components/tag/public-api';
import type { ToolbarConfig } from '../../../../../shared/components/toolbar/public-api';
import { DisplayDatePipe } from '../../../../../shared/pipes/format/format-pipes';
import { CORE_SCREEN_EXT } from '../../../../config/core-screen-ext';
import { type CotCore, kiemCotMoRong, sangCotDataGrid } from '../../../../config/cot-mo-rong';
import { TIEN_TO_THAO_TAC, nhanHoacMa } from '../../models/nhan-nhat-ky';
import type { LoiKhoang } from '../../models/khoang-thoi-gian';
import type { NhatKyHoatDong } from '../../models/nhat-ky.model';
import { NhatKyService } from '../../services/nhat-ky.service';
import { LocNhatKyStore } from '../../state/loc-nhat-ky.store';

/** Khoá cột Core của màn — tập đưa vào phép kiểm khoá trùng (fe-architecture.md §2.7 luật 6). */
const KHOA_COT_CORE = ['occurredAt', 'actorDisplay', 'actionCode', 'targetDisplay'] as const;
type KhoaCotCore = (typeof KHOA_COT_CORE)[number];

/**
 * Bốn cột theo thứ tự của spec (Screens/13 §Sơ đồ bố cục). `occurredAt` là cột định danh (ghim trái, mang liên kết
 * sang chi tiết) và KHÔNG `sortable` — màn luôn mới nhất trước. "Đối tượng" là cột co giãn duy nhất.
 */
const COT_CORE: readonly CotCore<KhoaCotCore>[] = [
  { key: 'occurredAt', labelKey: 'nhatKy.cot.thoiDiem', identifier: true, width: '11rem' },
  { key: 'actorDisplay', labelKey: 'nhatKy.cot.nguoiLam', width: '16rem' },
  { key: 'actionCode', labelKey: 'nhatKy.cot.thaoTac', width: '16rem' },
  { key: 'targetDisplay', labelKey: 'nhatKy.cot.doiTuong', grow: true, width: '16rem' },
];

/** Chỉ đọc: chỉ ô tìm (người làm) và nút Bộ lọc. Không nút chính, Nhập, Xuất, chế độ xem, Cài đặt cột, hàng loạt. */
const CAU_HINH_TOOLBAR: ToolbarConfig = {
  search: { placeholderKey: 'nhatKy.timKiem.nhan' },
  filter: true,
};

/**
 * Design/Screens/13-nhat-ky-hoat-dong.md §Danh sách. Guard: permissionGuard('core.audit.read')
 * (nhat-ky-hoat-dong.routes.ts). Ô tìm mang bộ lọc *người làm*; chip khoảng thời gian luôn có và khoá.
 */
@Component({
  selector: 'app-danh-sach-nhat-ky',
  standalone: true,
  imports: [
    RouterLink,
    TranslatePipe,
    DisplayDatePipe,
    CoreButton,
    CoreChipKhoa,
    CoreCombobox,
    CoreDataGrid,
    CoreDataGridCell,
    CoreDateRangePicker,
    CoreEmptyState,
    CoreFilter,
    CoreFilterChips,
    CoreFormField,
    CorePageHeader,
    CoreTag,
  ],
  // Phần tử gốc của trang lấp chiều cao còn lại của `main` (Templates/ListScreen.md §4).
  hostDirectives: [CoreFill],
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [ListStateStore, LocNhatKyStore],
  templateUrl: './danh-sach-nhat-ky.page.html',
  styleUrl: './danh-sach-nhat-ky.page.scss',
})
export class DanhSachNhatKyPage implements AfterViewInit {
  private readonly service = inject(NhatKyService);
  private readonly translate = inject(TranslateService);
  private readonly store = inject<ListStateStore<NhatKyHoatDong>>(ListStateStore);
  protected readonly loc = inject(LocNhatKyStore);

  protected readonly idPanelLoc = 'nhat-ky-bang-loc';
  protected readonly cauHinhToolbar = CAU_HINH_TOOLBAR;

  /**
   * Seam CORE_SCREEN_EXT khoá 'auditLogs' (fe-architecture.md §2.7): không khai ⇒ đúng bản gốc; khoá trùng ⇒ ném ngay
   * lúc dựng màn (luật 6). Ô của chúng: một mẫu `coreDataGridCell` lặp theo danh sách này ở template.
   */
  protected readonly cotMoRong = kiemCotMoRong(
    'auditLogs',
    KHOA_COT_CORE,
    inject(CORE_SCREEN_EXT, { optional: true })?.auditLogs?.columns,
  );
  protected readonly cot: readonly DataGridColumn[] = [
    ...COT_CORE,
    ...sangCotDataGrid(this.cotMoRong),
  ];

  /**
   * Lần tải đầu chờ lần ghi URL của `gomUrl` (khoảng sai trên URL) để không gọi API hai lần. `truyVanGuiDi` còn là
   * lớp thứ hai: URL sai nào lọt tới đây cũng đi với khoảng mặc định — không bao giờ gọi API với khoảng sai.
   */
  protected readonly list = this.store.connect(
    (q) => this.service.danhSach(this.loc.truyVanGuiDi(q)),
    { waitFor: Promise.resolve() },
  );

  protected readonly khoaDong = (nk: NhatKyHoatDong): string => nk.id;

  /** Nút "Bộ lọc" — chip cuối bị gỡ thì focus về đây; "Áp dụng" bị từ chối thì mở lại panel. */
  protected readonly boLoc = viewChild(CoreFilter);
  private readonly goc: HTMLElement = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;

  constructor() {
    // URL mang khoảng/mã sai thì gỡ khỏi URL bằng một lần ghi (Screens/13 mục *Khoảng trên URL sai*).
    this.loc.gomUrl();
  }

  /** Focus lúc mở trang: ô tìm; mở từ liên kết đã mang điều kiện (Back từ chi tiết, liên kết dán) thì vùng cuộn. */
  ngAfterViewInit(): void {
    focusKhiMoDanhSach(this.goc, this.list.isDefaultQuery);
  }

  /**
   * "Áp dụng" của panel. `CoreFilter` luôn đóng sau `applied`; khoảng sai (thiếu, quá trần) thì không áp, không gọi API,
   * panel mở lại với bản nháp còn nguyên và focus về ô khoảng (Screens/13 mục *Kiểm ở panel*).
   */
  protected apDungLoc(): void {
    if (this.loc.apDung()) return;
    queueMicrotask(() => this.boLoc()?.open());
  }

  /** Câu lỗi dưới ô khoảng — `null` khi hợp lệ. Quá trần mang tham số `MaxDays` như câu từ máy chủ. */
  protected cauLoiKhoang(loi: LoiKhoang | null): string | null {
    if (loi === 'thieu') return this.translate.instant('loi.CORE.CLIENT.VALIDATION_REQUIRED');
    if (loi === 'qua-tran') {
      return this.translate.instant('loi.CORE.VALIDATION.DATE_RANGE_TOO_LONG', {
        MaxDays: this.loc.soNgayToiDa,
      });
    }
    return null;
  }

  protected nhanThaoTac(ma: string): string {
    return nhanHoacMa(this.translate, TIEN_TO_THAO_TAC, ma);
  }

  /** Cột *Đối tượng*: nhãn lúc ghi; không có thì mã đối tượng. */
  protected doiTuong(nk: NhatKyHoatDong): string {
    return nk.targetDisplay || nk.targetId;
  }
}
