import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';

import { CoreAlert } from '../../../../../shared/components/alert/public-api';
import { CoreLiveRegion } from '../../../../../shared/components/alert/public-api';
import { CoreButton } from '../../../../../shared/components/button/public-api';

/**
 * Banner đầu hộp thoại của khu người dùng: xung đột đồng thời (kèm nút "Tải lại", khoá `nguoiDung.hanhDong.taiLai`) hoặc một câu lỗi
 * chung — dùng lại ở ba hộp thay vì chép ba lần. Component dumb: chỉ nhận GIÁ TRỊ, phát `thuLai`.
 */
@Component({
  selector: 'app-banner-loi-hop',
  standalone: true,
  imports: [TranslatePipe, CoreAlert, CoreLiveRegion, CoreButton],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './banner-loi-hop.component.html',
  styleUrl: './banner-loi-hop.component.scss',
})
export class BannerLoiHopComponent {
  readonly xungDot = input.required<boolean>();
  readonly loiChung = input.required<string | null>();

  readonly thuLai = output<void>();
}
