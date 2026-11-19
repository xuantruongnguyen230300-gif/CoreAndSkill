import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';

import { CoreDescription } from '../../../../shared/components/descriptions/public-api';
import { CoreDescriptions } from '../../../../shared/components/descriptions/public-api';
import { TrungBayHangComponent } from '../trung-bay-hang/trung-bay-hang.component';
import { TrungBayMauComponent } from '../trung-bay-mau/trung-bay-mau.component';
import { TrungBayMucComponent } from '../trung-bay-muc/trung-bay-muc.component';

/**
 * Design/Components/Descriptions.md — `dl[coreDescriptions]` và `div[coreDescription]`. Danh sách chỉ đọc, không
 * tương tác: số cột `auto`, `1`, `2`, `3`, mục `full`, giá trị rỗng "—" do nơi dùng viết, mã dài tự xuống dòng.
 */
@Component({
  selector: 'app-mau-descriptions',
  imports: [
    RouterLink,
    CoreDescription,
    CoreDescriptions,
    TrungBayHangComponent,
    TrungBayMauComponent,
    TrungBayMucComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './mau-descriptions.component.html',
})
export class MauDescriptionsComponent {
  protected readonly cot = ['auto', 1, 2, 3] as const;
}
