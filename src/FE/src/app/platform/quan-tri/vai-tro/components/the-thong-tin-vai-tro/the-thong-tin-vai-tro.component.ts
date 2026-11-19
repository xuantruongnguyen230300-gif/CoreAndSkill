import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';

import {
  CoreDescription,
  CoreDescriptions,
} from '../../../../../shared/components/descriptions/public-api';
import { DisplayDatePipe, DisplayTextPipe } from '../../../../../shared/pipes/format/format-pipes';
import { VaiTro } from '../../models/vai-tro.model';

/**
 * Thân phần "Thông tin" của trang chi tiết vai trò (Design/Screens/11-vai-tro.md): `Descriptions` chỉ đọc — tên, mô tả,
 * loại, số người dùng, ngày tạo. `vaiTro` là `null` lúc đang tải lần đầu → nhãn thật, giá trị trống dưới lớp phủ bận của
 * phần. Component dumb: tiêu đề phần và neo do `core-object-page-section` của trang dựng.
 */
@Component({
  selector: 'app-the-thong-tin-vai-tro',
  standalone: true,
  imports: [TranslatePipe, CoreDescriptions, CoreDescription, DisplayDatePipe, DisplayTextPipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './the-thong-tin-vai-tro.component.html',
})
export class TheThongTinVaiTroComponent {
  readonly vaiTro = input.required<VaiTro | null>();
}
