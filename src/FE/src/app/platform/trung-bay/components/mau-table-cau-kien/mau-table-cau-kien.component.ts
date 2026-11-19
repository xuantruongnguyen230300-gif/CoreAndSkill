import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';

import { CoreBusyIndicator } from '../../../../shared/components/busy-indicator/public-api';
import { CoreButton } from '../../../../shared/components/button/public-api';
import { CoreTooltip } from '../../../../shared/components/tooltip/public-api';
import { CoreIcon } from '../../../../shared/components/icon/public-api';
import { CoreInline } from '../../../../shared/components/layout/public-api';
import { CoreColumnsState } from '../../../../shared/components/table/public-api';
import { CoreSortHeader } from '../../../../shared/components/table/public-api';
import { CoreSort, type CoreSortState } from '../../../../shared/components/table/public-api';
import { CoreTableColumnsTrigger } from '../../../../shared/components/table/public-api';
import { CoreTableColumns } from '../../../../shared/components/table/public-api';
import { CoreTable } from '../../../../shared/components/table/public-api';
import { CoreTablePlaceholder } from '../../../../shared/components/table/public-api';
import { CoreTableScroll } from '../../../../shared/components/table/public-api';
import { displayNumber } from '../../../../shared/pipes/format/format-number';
import { FORMAT_DEFAULTS } from '../../../../shared/pipes/format/format-pipes';
import { NHAN_VIEN_MAU, type NhanVienMau } from '../../models/mau-du-lieu.model';
import { TrungBayHangComponent } from '../trung-bay-hang/trung-bay-hang.component';
import { TrungBayMauComponent } from '../trung-bay-mau/trung-bay-mau.component';
import { TrungBayMucComponent } from '../trung-bay-muc/trung-bay-muc.component';

/** Một dòng của bảng cấu kiện: dấu hiệu tô sáng, trạng thái và khoá chữ giải thích — tô sáng chỉ là gợi ý. */
interface DongMau {
  readonly nv: NhanVienMau;
  readonly dauHieu: 'danger' | 'warning' | 'success' | 'info' | null;
  readonly dangMo?: boolean;
  readonly dangChon?: boolean;
  readonly ghiChu: string;
}

/** Một nhóm hàng: tên nhóm và các dòng của nhóm. */
interface NhomMau {
  readonly ten: string;
  readonly dong: readonly NhanVienMau[];
}

const [AN, BINH, CUONG, DUNG, HA, KHANH] = NHAN_VIEN_MAU;

/**
 * Design/Components/Table.md §Cấu kiện bảng — `table[coreTable]`, `core-table-scroll`, `[coreSort]`,
 * `th[coreSortHeader]`, `tbody[coreTablePlaceholder]`, `CoreColumnsState` cùng `core-table-columns` và
 * `[coreTableColumnsFor]`. Nơi dùng tự vẽ `thead` và `tbody`; ở đây mỗi mẫu là một bảng native nhỏ. Mục `table`
 * của trang trưng bày chỉ còn các cấu kiện này; danh sách phía máy chủ là `app-mau-data-grid`.
 */
@Component({
  selector: 'app-mau-table-cau-kien',
  imports: [
    TranslatePipe,
    CoreBusyIndicator,
    CoreButton,
    CoreIcon,
    CoreInline,
    CoreSort,
    CoreSortHeader,
    CoreTableColumns,
    CoreTableColumnsTrigger,
    CoreTable,
    CoreTablePlaceholder,
    CoreTableScroll,
    CoreTooltip,
    TrungBayHangComponent,
    TrungBayMauComponent,
    TrungBayMucComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './mau-table-cau-kien.component.html',
  styleUrl: './mau-table-cau-kien.component.scss',
})
export class MauTableCauKienComponent {
  private readonly dinhDang = inject(FORMAT_DEFAULTS);
  protected readonly soLuong = (v: number): string => displayNumber(v, this.dinhDang);
  protected readonly sapXep = signal<CoreSortState>({ active: 'ma', direction: 'asc' });
  protected readonly mauNgan = NHAN_VIEN_MAU.slice(0, 3);

  protected readonly dong: readonly DongMau[] = [
    {
      nv: AN,
      dauHieu: 'danger',
      ghiChu:
        'Tô sáng danger: lỗi dữ liệu cần sửa. Tô sáng chỉ là gợi ý, hàng luôn có chữ giải thích.',
    },
    { nv: BINH, dauHieu: 'warning', ghiChu: 'Tô sáng warning: sắp hết hạn hợp đồng.' },
    { nv: CUONG, dauHieu: 'success', ghiChu: 'Tô sáng success: vừa được duyệt.' },
    { nv: DUNG, dauHieu: 'info', ghiChu: 'Tô sáng info: có ghi chú mới.' },
    {
      nv: HA,
      dauHieu: null,
      dangMo: true,
      ghiChu: 'Hàng đang mở: aria-current="true", nền riêng cộng dải đầu hàng.',
    },
    { nv: KHANH, dauHieu: null, dangChon: true, ghiChu: 'Hàng đang chọn: aria-selected="true".' },
  ];

  protected readonly nhom: readonly NhomMau[] = [
    { ten: 'Kế toán', dong: [AN] },
    { ten: 'Nhân sự', dong: [BINH, HA] },
  ];

  /** Bố cục cột mẫu: cột định danh khoá, cột lương ẩn mặc định. */
  protected readonly cot = new CoreColumnsState([
    { key: 'ma', label: 'Mã', locked: true },
    { key: 'hoTen', label: 'Họ và tên' },
    { key: 'phongBan', label: 'Phòng ban' },
    { key: 'luong', label: 'Lương', hidden: true },
  ]);

  protected giaTri(nv: NhanVienMau, khoa: string): string {
    switch (khoa) {
      case 'ma':
        return nv.ma;
      case 'hoTen':
        return nv.hoTen;
      case 'phongBan':
        return nv.phongBan;
      default:
        return displayNumber(nv.luong, this.dinhDang);
    }
  }

  protected datLai(): void {
    this.cot.reset();
  }
}
