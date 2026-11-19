import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';

import { CoreButton } from '../../../../../shared/components/button/public-api';
import {
  CoreDataGrid,
  CoreDataGridCell,
  type DataGridColumn,
  type DataGridState,
} from '../../../../../shared/components/data-grid/public-api';
import { CoreEmptyState } from '../../../../../shared/components/empty-state/public-api';
import type {
  CorePageSize,
  CorePageState,
} from '../../../../../shared/components/pagination/public-api';
import { CoreTag } from '../../../../../shared/components/tag/public-api';
import { DisplayTextPipe } from '../../../../../shared/pipes/format/format-pipes';
import type { NguoiDung } from '../../../nguoi-dung/models/nguoi-dung.model';

/**
 * Thân khu *Người dùng* của trang chi tiết vai trò (Design/Screens/11-vai-tro.md): lưới người mang vai trò — tên đăng nhập
 * (liên kết sang chi tiết), họ tên, email, trạng thái. Component dumb: nhận giá trị qua `input()`, phát `output()`; trang và
 * cỡ trang do store của trang giữ, KHÔNG lên URL.
 */
@Component({
  selector: 'app-khu-nguoi-dung-vai-tro',
  standalone: true,
  imports: [
    RouterLink,
    TranslatePipe,
    CoreButton,
    CoreDataGrid,
    CoreDataGridCell,
    CoreEmptyState,
    CoreTag,
    DisplayTextPipe,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './khu-nguoi-dung-vai-tro.component.html',
  styleUrl: './khu-nguoi-dung-vai-tro.component.scss',
})
export class KhuNguoiDungVaiTroComponent {
  readonly tenVaiTro = input.required<string>();
  readonly rows = input.required<readonly NguoiDung[]>();
  readonly tong = input.required<number>();
  readonly trangThai = input.required<DataGridState>();
  readonly page = input.required<number>();
  readonly pageSize = input.required<CorePageSize>();

  readonly pageStateChange = output<CorePageState>();
  readonly retry = output<void>();

  protected readonly khoaDong = (nd: NguoiDung): string => nd.id;

  /** Bốn cột (Screens/11): tên đăng nhập là cột định danh, "Họ tên" co giãn. Không cột nào sắp xếp được. */
  protected readonly cot: readonly DataGridColumn[] = [
    { key: 'userName', labelKey: 'nguoiDung.cot.tenDangNhap', identifier: true, width: '10rem' },
    { key: 'fullName', labelKey: 'nguoiDung.cot.hoTen', grow: true, width: '12rem' },
    { key: 'email', labelKey: 'nguoiDung.cot.email', width: '16rem' },
    { key: 'trangThai', labelKey: 'nguoiDung.cot.trangThai', width: '8rem' },
  ];
}
