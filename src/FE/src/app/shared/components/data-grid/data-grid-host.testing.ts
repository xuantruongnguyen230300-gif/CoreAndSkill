/**
 * Chủ thử của `DataGrid` dùng chung cho các spec của thư mục: tập cột mặc định giống màn người dùng (ADR-0146 quyết
 * định 2, ADR-0149 quyết định 7), dữ liệu giả, bản dịch inline. Không vào bundle ứng dụng — chỉ spec import.
 */
import { Component, provideZonelessChangeDetection, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import {
  TranslateLoader,
  type TranslationObject,
  provideTranslateLoader,
  provideTranslateService,
} from '@ngx-translate/core';
import { type Observable, of } from 'rxjs';

import { CoreIcon } from '../icon/public-api';
import type { CorePageSize, CorePageState } from '../pagination/public-api';
import type { ToolbarActionEvent, ToolbarColumnState, ToolbarConfig } from '../toolbar/public-api';
import { CoreDataGridCell } from './data-grid-cell.directive';
import { CoreDataGrid } from './data-grid.component';
import type { DataGridColumn, DataGridSort, DataGridState } from './data-grid.types';

export interface DongGia {
  readonly id: number;
  readonly userName: string;
  readonly fullName: string;
  readonly email: string;
  readonly vaiTro: string;
  readonly trangThai: string;
  readonly createdAt: string;
  readonly version: number;
}

export function taoDong(tu: number, so: number): DongGia[] {
  return Array.from({ length: so }, (_, i) => {
    const id = tu + i;
    return {
      id,
      userName: `nguoi.dung.${id}`,
      fullName: `Người dùng số ${id} có họ tên khá dài để thử cắt chữ`,
      email: `nguoi.dung.${id}@vi-du.vn`,
      vaiTro: 'Quản trị viên',
      trangThai: id % 3 ? 'Hoạt động' : 'Đã khoá',
      createdAt: '13/11/2026',
      version: 1,
    };
  });
}

export const COT_GIA: DataGridColumn[] = [
  { key: 'userName', labelKey: 'k.userName', identifier: true, sortable: true, width: '12rem' },
  { key: 'fullName', labelKey: 'k.fullName', grow: true, sortable: true, width: '12rem' },
  { key: 'email', labelKey: 'k.email', width: '16rem' },
  { key: 'vaiTro', labelKey: 'k.vaiTro', width: '10rem' },
  { key: 'trangThai', labelKey: 'k.trangThai', width: '8rem' },
  { key: 'createdAt', labelKey: 'k.createdAt', sortable: true, width: '8rem', align: 'end' },
];

export const TOOLBAR_GIA: ToolbarConfig = {
  search: { placeholderKey: 'k.tim' },
  columns: true,
  primary: { id: 'tao', labelKey: 'k.tao' },
  export: { id: 'xuat', labelKey: 'k.xuat' },
  bulk: [
    { id: 'khoa', labelKey: 'k.khoa', variant: 'danger', confirmKey: 'k.hoiKhoa', icon: 'locked' },
  ],
};

/** Cấu hình không có hành động hàng loạt: lưới không vẽ cột chọn (ADR-0152 quyết định 7). */
export const TOOLBAR_KHONG_HANG_LOAT: ToolbarConfig = {
  search: { placeholderKey: 'k.tim' },
  columns: true,
  primary: { id: 'tao', labelKey: 'k.tao' },
  export: { id: 'xuat', labelKey: 'k.xuat' },
};

const BAN_DICH: TranslationObject = {
  chung: {
    thuLai: 'Thử lại',
    timKiem: { goiY: 'Tìm kiếm' },
    phanTrang: {
      khoang: '{{tu}}–{{den}} / {{tong}}',
      khoangTrong: '0 / 0',
      nhan: 'Phân trang',
      trangSo: 'Trang {{trang}}',
    },
    thanhCongCu: {
      daChon: '{{n}} đã chọn',
      tatCa: 'Tất cả {{n}} kết quả',
      xuatN: 'Xuất {{n}}',
      boChon: 'Bỏ chọn',
      trangKhac: 'gồm {{n}} dòng ở trang khác',
      chonTatCaKetQua: 'Chọn tất cả {{n}} kết quả',
    },
    luoi: {
      chonTrang: 'Chọn tất cả dòng của trang này',
      chonDong: 'Chọn {{ten}}',
      ketQua: 'Đang hiện {{tu}} đến {{den}} trên tổng {{tong}}',
      khongCoKetQua: 'Không có kết quả',
      khongTaiDuoc: 'Không tải được danh sách.',
      dangTai: 'Đang tải…',
      thaoTac: 'Thao tác',
      doiCoCot: 'Đổi cỡ cột {{cot}}',
      trong: { tieuDe: 'Chưa có dữ liệu' },
      khongKhop: {
        tieuDe: 'Không có kết quả khớp bộ lọc hiện tại',
        moTa: 'Đổi từ khoá hoặc xoá bộ lọc.',
      },
    },
  },
  k: {
    userName: 'Tên đăng nhập',
    fullName: 'Họ tên',
    email: 'Email',
    vaiTro: 'Vai trò',
    trangThai: 'Trạng thái',
  },
};

class LoaderGia extends TranslateLoader {
  getTranslation(): Observable<TranslationObject> {
    return of(BAN_DICH);
  }
}

export function cauHinhThu(): void {
  TestBed.configureTestingModule({
    providers: [
      provideZonelessChangeDetection(),
      provideTranslateService({
        lang: 'vi',
        fallbackLang: 'vi',
        loader: provideTranslateLoader(LoaderGia),
      }),
    ],
  });
}

@Component({
  imports: [CoreDataGrid, CoreDataGridCell, CoreIcon],
  template: `
    <ng-template #mauRongTpl let-s="state"
      ><p class="rong-rieng">{{ s }}</p></ng-template
    >
    <ng-template #hanhDongTpl>
      <button type="button" aria-label="Sửa"><core-icon name="edit" /></button>
      <button type="button" aria-label="Thêm"><core-icon name="overflow" /></button>
    </ng-template>
    <div
      [style.width]="rong()"
      [style.height]="cao()"
      style="display: flex; flex-direction: column"
    >
      <core-data-grid
        label="Danh sách thử"
        [rowKey]="khoa"
        [columns]="cot()"
        [rows]="dong()"
        [totalCount]="tong()"
        [state]="trangThai()"
        [toolbarConfig]="toolbar()"
        [rowActionsTemplate]="coHanhDong() ? hanhDongTpl : null"
        [emptyTemplate]="mauRong() ? mauRongTpl : null"
        [selectionSnapshot]="anhChup"
        [selectionScope]="phamVi()"
        [(page)]="trang"
        [(pageSize)]="coTrang"
        [(sortBy)]="sapXep"
        [(sortDescending)]="giam"
        [(selection)]="chon"
        [(allResults)]="tatCa"
        [(columnLayout)]="boCuc"
        [(columnWidths)]="beRong"
        (retry)="thuLai = thuLai + 1"
        (sortChange)="sapXepDo.push($event)"
        (pageStateChange)="doiTrangDo.push($event)"
        (toolbarAction)="suKien.push($event)"
        (selectionReset)="boChonDo.push($event)"
      >
        <ng-template coreDataGridCell="userName" [coreDataGridCellOf]="dong()" let-row
          ><a href="#" class="lien-ket">{{ row.userName }}</a></ng-template
        >
        <ng-template coreDataGridCell="trangThai" let-v="value"
          ><span class="nhan">{{ v }}</span></ng-template
        >
      </core-data-grid>
    </div>
  `,
})
export class ChuLuoi {
  readonly rong = signal('62.5rem');
  readonly cao = signal('37.5rem');
  readonly cot = signal<DataGridColumn[]>(COT_GIA);
  readonly dong = signal<DongGia[]>(taoDong(1, 20));
  readonly tong = signal(120);
  readonly trangThai = signal<DataGridState>('ready');
  readonly toolbar = signal<ToolbarConfig | null>(TOOLBAR_GIA);
  readonly coHanhDong = signal(true);
  readonly mauRong = signal(false);
  readonly phamVi = signal('');
  readonly trang = signal(1);
  readonly coTrang = signal<CorePageSize>(20);
  readonly sapXep = signal<string | null>(null);
  readonly giam = signal(false);
  readonly chon = signal<ReadonlyMap<number, unknown>>(new Map());
  readonly tatCa = signal(false);
  readonly boCuc = signal<readonly ToolbarColumnState[]>([]);
  readonly beRong = signal<Readonly<Record<string, number>>>({});
  readonly suKien: ToolbarActionEvent[] = [];
  readonly boChonDo: number[] = [];
  readonly sapXepDo: DataGridSort[] = [];
  readonly doiTrangDo: CorePageState[] = [];
  thuLai = 0;
  readonly khoa = (r: DongGia): number => r.id;
  readonly anhChup = (r: DongGia): unknown => ({ version: r.version });
}

/**
 * Chờ qua trễ của hàng giữ chỗ lần tải đầu (LW14: `deferredLoading()`, 1000ms) rồi vẽ lại. Dùng cho spec của màn
 * đang ở `loading-first` mà muốn đo hàng giữ chỗ — trước trễ thân lưới trống. Chờ thật, không đồng hồ giả: các
 * `await` của màn (chế độ xem, `whenStable`) cần nhịp thật.
 */
export async function choHangGiuCho(fixture: {
  detectChanges: () => void;
  whenStable: () => Promise<unknown>;
}): Promise<void> {
  await new Promise((r) => setTimeout(r, 1050));
  await fixture.whenStable();
  TestBed.tick();
  fixture.detectChanges();
}
