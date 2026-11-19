import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';

import { CoreButton } from '../../../../shared/components/button/public-api';
import { CoreTooltip } from '../../../../shared/components/tooltip/public-api';
import {
  CoreDataGrid,
  CoreDataGridCell,
  type DataGridColumn,
  type DataGridState,
} from '../../../../shared/components/data-grid/public-api';
import { CoreIcon } from '../../../../shared/components/icon/public-api';
import {
  CorePagination,
  type CorePageSize,
} from '../../../../shared/components/pagination/public-api';
import type {
  ToolbarActionEvent,
  ToolbarColumnState,
  ToolbarConfig,
} from '../../../../shared/components/toolbar/public-api';
import { TrungBayHangComponent } from '../trung-bay-hang/trung-bay-hang.component';
import { TrungBayMauComponent } from '../trung-bay-mau/trung-bay-mau.component';
import { TrungBayMucComponent } from '../trung-bay-muc/trung-bay-muc.component';

/** Một dòng giả — đúng tập cột mặc định của màn người dùng (ADR-0149 quyết định 7). */
interface NguoiDungGia {
  readonly id: number;
  readonly userName: string;
  readonly fullName: string;
  readonly email: string;
  readonly vaiTro: string;
  readonly trangThai: string;
  readonly createdAt: string;
}

const HO = ['Nguyễn', 'Trần', 'Lê', 'Phạm', 'Hoàng', 'Vũ', 'Đặng', 'Bùi'];
const TEN = ['An', 'Bình', 'Cường', 'Dung', 'Hà', 'Khánh', 'Lan', 'Minh', 'Ngọc', 'Phúc'];
const VAI_TRO = ['Quản trị viên', 'Nhân viên', 'Kế toán', 'Trưởng phòng'];

const MAY_CHU: readonly NguoiDungGia[] = Array.from({ length: 1000 }, (_, i) => {
  const ho = HO[i % HO.length];
  const ten = TEN[(i * 7) % TEN.length];
  return {
    id: i + 1,
    userName: `${ten.toLowerCase()}.${i + 1}`,
    fullName: `${ho} Văn ${ten} ${i + 1}`,
    email: `nguoidung${i + 1}@vi-du.vn`,
    vaiTro: VAI_TRO[i % VAI_TRO.length],
    trangThai: i % 5 ? 'Hoạt động' : 'Đã khoá',
    createdAt: `${String((i % 28) + 1).padStart(2, '0')}/11/2026`,
  };
});

/**
 * Design/Components/DataGrid.md, Toolbar.md, Pagination.md — lưới với 1.000 dòng ở "máy chủ giả" trên mảng: tìm,
 * sắp xếp, phân trang chạy trên mảng; lưới vẫn chỉ nhận một trang. Nút trạng thái đổi `state` để xem tải, rỗng,
 * lỗi. Đây cũng là nơi đo của ADR-0146 trong đợt (ADR-0149 quyết định 7): chọn cỡ trang 100.
 */
@Component({
  selector: 'app-mau-data-grid',
  imports: [
    CoreButton,
    CoreDataGrid,
    CoreDataGridCell,
    CoreIcon,
    CorePagination,
    CoreTooltip,
    TrungBayHangComponent,
    TrungBayMauComponent,
    TrungBayMucComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './mau-data-grid.component.html',
  styleUrl: './mau-data-grid.component.scss',
})
export class MauDataGridComponent {
  protected readonly cot: DataGridColumn[] = [
    {
      key: 'userName',
      labelKey: 'Tên đăng nhập',
      identifier: true,
      sortable: true,
      width: '11rem',
    },
    { key: 'fullName', labelKey: 'Họ tên', grow: true, sortable: true, width: '12rem' },
    { key: 'email', labelKey: 'Email', width: '15rem' },
    { key: 'vaiTro', labelKey: 'Vai trò', width: '9rem' },
    { key: 'trangThai', labelKey: 'Trạng thái', width: '8rem' },
    { key: 'createdAt', labelKey: 'Ngày tạo', sortable: true, width: '7rem', align: 'end' },
  ];
  protected readonly toolbar: ToolbarConfig = {
    search: { placeholderKey: 'Tên đăng nhập, họ tên hoặc email' },
    columns: true,
    primary: { id: 'them', labelKey: 'Thêm người dùng' },
    import: { id: 'nhap', labelKey: 'chung.thanhCongCu.nhap' },
    // `bySelection` bật: chế độ chọn vẽ Xuất N (phạm vi khoá), tuỳ chọn của màn — mặc định tắt.
    export: { id: 'xuat', labelKey: 'chung.thanhCongCu.xuat', bySelection: true },
    bulk: [
      // Khoá lấy lại được: neutral + confirmKey → hộp xác nhận chung mức warning, mô tả hậu quả ở confirmMessageKey.
      {
        id: 'khoa',
        labelKey: 'Khoá',
        variant: 'neutral',
        confirmKey: 'Khoá các tài khoản đã chọn?',
        confirmMessageKey: 'Các tài khoản này không đăng nhập được tới khi được mở khoá.',
        icon: 'locked',
      },
      // Không có confirmKey: gửi ngay.
      { id: 'mo-khoa', labelKey: 'Mở khoá', variant: 'neutral', icon: 'unlocked' },
      // Không lấy lại được: danger bắt buộc confirmKey → hộp mức danger.
      {
        id: 'xoa',
        labelKey: 'Xoá',
        variant: 'danger',
        confirmKey: 'Xoá các tài khoản đã chọn?',
        confirmMessageKey: 'Tài khoản bị xoá không khôi phục lại được.',
        icon: 'delete',
      },
    ],
  };
  /** Màn chỉ có Xuất theo dòng chọn: không hành động hàng loạt, cột chọn vẫn có vì `bySelection` bật. */
  protected readonly toolbarChiXuat: ToolbarConfig = {
    search: { placeholderKey: 'Tên đăng nhập, họ tên hoặc email' },
    export: { id: 'xuat', labelKey: 'chung.thanhCongCu.xuat', bySelection: true },
  };
  protected readonly trangThaiMau: readonly DataGridState[] = [
    'ready',
    'loading-first',
    'loading',
    'empty',
    'empty-filtered',
    'error',
  ];

  protected readonly trangThai = signal<DataGridState>('ready');
  protected readonly tim = signal('');
  protected readonly trang = signal(1);
  protected readonly coTrang = signal<CorePageSize>(20);
  protected readonly sapXep = signal<string | null>(null);
  protected readonly giam = signal(false);
  protected readonly chon = signal<ReadonlyMap<number, unknown>>(new Map());
  protected readonly tatCa = signal(false);
  protected readonly boCuc = signal<readonly ToolbarColumnState[]>([]);
  protected readonly suKien = signal<string>('—');
  protected readonly chonChiXuat = signal<ReadonlyMap<number, unknown>>(new Map());
  protected readonly tatCaChiXuat = signal(false);
  protected readonly dongChiXuat: readonly NguoiDungGia[] = MAY_CHU.slice(0, 8);
  protected readonly trangRieng = signal(3);
  protected readonly coTrangRieng = signal<CorePageSize>(20);

  protected readonly khoa = (r: NguoiDungGia): number => r.id;

  /** Kết quả lọc và sắp xếp của "máy chủ giả". */
  private readonly ketQua = computed(() => {
    const q = this.tim().trim().toLowerCase();
    const loc = q
      ? MAY_CHU.filter((r) => `${r.userName} ${r.fullName} ${r.email}`.toLowerCase().includes(q))
      : MAY_CHU;
    const k = this.sapXep() as keyof NguoiDungGia | null;
    if (!k) return loc;
    const chieu = this.giam() ? -1 : 1;
    return [...loc].sort((a, b) => String(a[k]).localeCompare(String(b[k]), 'vi') * chieu);
  });
  protected readonly tong = computed(() => this.ketQua().length);
  protected readonly dong = computed(() => {
    const tu = (this.trang() - 1) * this.coTrang();
    return this.ketQua().slice(tu, tu + this.coTrang());
  });
  /** `ready` của nút trạng thái thành rỗng khi lọc không ra — như store làm. */
  protected readonly trangThaiVe = computed<DataGridState>(() => {
    const s = this.trangThai();
    return s === 'ready' && this.tong() === 0 ? 'empty-filtered' : s;
  });

  protected doiTim(v: string): void {
    this.tim.set(v);
    this.trang.set(1);
  }

  protected ghi(e: ToolbarActionEvent): void {
    const pv = e.scope.kind === 'keys' ? `${e.scope.keys.length} khoá` : e.scope.kind;
    this.suKien.set(`${e.id} · ${pv}`);
  }
}
