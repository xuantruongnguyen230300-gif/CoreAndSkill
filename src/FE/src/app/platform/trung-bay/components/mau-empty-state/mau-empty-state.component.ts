import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';

import { CoreButton } from '../../../../shared/components/button/public-api';
import {
  CoreEmptyState,
  type CoreEmptyStateVariant,
} from '../../../../shared/components/empty-state/public-api';
import { TrungBayHangComponent } from '../trung-bay-hang/trung-bay-hang.component';
import { TrungBayMauComponent } from '../trung-bay-mau/trung-bay-mau.component';
import { TrungBayMucComponent } from '../trung-bay-muc/trung-bay-muc.component';

/** Một biến thể: chữ và vai hành động của nó (nút chính, nút phụ, liên kết, hay không có). */
interface BienTheMau {
  readonly variant: CoreEmptyStateVariant;
  readonly tieuDe: string;
  readonly moTa: string;
  readonly nut: string;
  /** Khoá dùng chung (`chung.*`) cho nhãn nút; có thì thay `nut`. */
  readonly nutKhoa?: string;
  readonly hanhDong: 'primary' | 'secondary' | 'lienKet' | null;
}

/**
 * Design/Components/EmptyState.md — `core-empty-state` (khối chữ căn giữa): bảy biến thể trả lời cùng một câu hỏi, khác câu chữ
 * và hành động.
 */
@Component({
  selector: 'app-mau-empty-state',
  imports: [
    TranslatePipe,
    RouterLink,
    CoreButton,
    CoreEmptyState,
    TrungBayHangComponent,
    TrungBayMauComponent,
    TrungBayMucComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './mau-empty-state.component.html',
})
export class MauEmptyStateComponent {
  protected readonly bienThe: readonly BienTheMau[] = [
    {
      variant: 'first-use',
      tieuDe: 'Chưa có nhân viên nào',
      moTa: 'Thêm nhân viên đầu tiên để bắt đầu quản lý hồ sơ.',
      nut: 'Thêm nhân viên',
      hanhDong: 'primary',
    },
    {
      variant: 'no-results',
      tieuDe: 'Không có kết quả khớp bộ lọc',
      moTa: 'Đang lọc theo phòng ban Kế toán. Thử bỏ bớt điều kiện.',
      nut: '',
      nutKhoa: 'chung.xoaBoLoc',
      hanhDong: 'secondary',
    },
    {
      variant: 'error',
      tieuDe: 'Không tải được dữ liệu',
      moTa: 'Đây có thể là lỗi tạm thời. Hãy thử lại sau ít phút.',
      nut: '',
      nutKhoa: 'chung.thuLai',
      hanhDong: 'secondary',
    },
    {
      variant: 'no-permission',
      tieuDe: 'Bạn không có quyền xem mục này',
      moTa: 'Liên hệ quản trị viên để được cấp quyền.',
      nut: '',
      hanhDong: null,
    },
    {
      variant: 'not-configured',
      tieuDe: 'Chưa cấu hình chữ ký số',
      moTa: 'Cần cấu hình trước khi dùng tính năng này.',
      nut: 'Tới trang cấu hình',
      hanhDong: 'primary',
    },
    {
      variant: 'not-found',
      tieuDe: 'Không tìm thấy trang',
      moTa: 'Đường dẫn bạn mở không khớp trang nào.',
      nut: 'Về trang chủ',
      hanhDong: 'lienKet',
    },
    {
      variant: 'record-not-found',
      tieuDe: 'Người dùng này không còn tồn tại',
      moTa: 'Bản ghi có thể đã bị xoá. Quay lại danh sách để chọn bản ghi khác.',
      nut: 'Về danh sách người dùng',
      hanhDong: 'lienKet',
    },
  ];

}
