import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';

import { CoreDescription } from '../../../../../shared/components/descriptions/public-api';
import { CoreDescriptions } from '../../../../../shared/components/descriptions/public-api';
import { DisplayDatePipe, DisplayTextPipe } from '../../../../../shared/pipes/format/format-pipes';
import { CoreTag } from '../../../../../shared/components/tag/public-api';
import { NguoiDung } from '../../models/nguoi-dung.model';

/**
 * Thân phần "Thông tin tài khoản" của màn chi tiết người dùng (Design/Screens/10-nguoi-dung.md §Chi tiết):
 * `Descriptions` chỉ đọc. `nguoiDung` là `null` lúc đang tải lần đầu → nhãn thật, giá trị trống dưới lớp phủ bận
 * của trang (Screens/10 §Trạng thái màn chi tiết — không khung giữ chỗ). Tiêu đề
 * phần và neo do `core-object-page-section` của trang dựng; component này chỉ giữ phần thân (dumb).
 */
@Component({
  selector: 'app-the-thong-tin-nguoi-dung',
  standalone: true,
  imports: [
    TranslatePipe,
    CoreDescriptions,
    CoreDescription,
    CoreTag,
    DisplayDatePipe,
    DisplayTextPipe,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './the-thong-tin-nguoi-dung.component.html',
})
export class TheThongTinNguoiDungComponent {
  readonly nguoiDung = input.required<NguoiDung | null>();

  /** Nhãn hiện lúc đang tải — cùng khoá với lúc đã có dữ liệu, trừ dòng "Khoá" (chưa biết `isLocked`). */
  protected readonly nhanKhiTai: readonly string[] = [
    'nguoiDung.cot.tenDangNhap',
    'nguoiDung.cot.email',
    'nguoiDung.cot.hoTen',
    'nguoiDung.cot.trangThai',
    'nguoiDung.chiTietTrang.buocDoiMatKhau',
    'nguoiDung.cot.ngayTao',
  ];
}
