import { ChangeDetectionStrategy, Component } from '@angular/core';

import { CoreAvatar, coreAvatarTone } from '../../../../shared/components/avatar/public-api';
import { TEN_NGUOI_MAU } from '../../models/mau-du-lieu.model';
import { TrungBayHangComponent } from '../trung-bay-hang/trung-bay-hang.component';
import { TrungBayMauComponent } from '../trung-bay-mau/trung-bay-mau.component';
import { TrungBayMucComponent } from '../trung-bay-muc/trung-bay-muc.component';

/** Design/Components/Avatar.md — `core-avatar`. */
@Component({
  selector: 'app-mau-avatar',
  imports: [CoreAvatar, TrungBayHangComponent, TrungBayMauComponent, TrungBayMucComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './mau-avatar.component.html',
})
export class MauAvatarComponent {
  protected readonly ten = TEN_NGUOI_MAU;
  protected readonly kichCo = ['sm', 'md', 'lg'] as const;
  /** Mỗi tông một tên — tên chọn sao cho phép băm của `coreAvatarTone` ra đúng tông đó (Avatar.md). */
  protected readonly muoiTong = [
    'Bùi Minh Dũng',
    'Đặng Minh An',
    'Vũ Minh An',
    'Hoàng Minh An',
    'Trần Minh An',
    'Đỗ Minh Hà',
    'Phạm Minh Bình',
    'Nguyễn Minh An',
    'Nguyễn Thu Mai',
    'Lê Minh An',
  ].map((ten) => ({ ten, tong: coreAvatarTone(ten) }));
  /** Ảnh có thật trong `public/` — để thấy nhánh "có ảnh". */
  protected readonly anhCoThat = '/favicon.ico';
  /** Ảnh PNG hỏng dạng `data:` — để thấy ảnh hỏng rơi về chữ cái đầu. Không dùng đường dẫn không có thật: nó sinh một lỗi 404 trong console. */
  protected readonly anhHong = 'data:image/png;base64,AAAA';
}
