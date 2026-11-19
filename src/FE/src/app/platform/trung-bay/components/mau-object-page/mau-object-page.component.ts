import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';

import { CoreButton } from '../../../../shared/components/button/public-api';
import { CoreDescription } from '../../../../shared/components/descriptions/public-api';
import { CoreDescriptions } from '../../../../shared/components/descriptions/public-api';
import { CoreObjectPageSection } from '../../../../shared/components/object-page/public-api';
import { CoreObjectPageSubsection } from '../../../../shared/components/object-page/public-api';
import { CoreObjectPage } from '../../../../shared/components/object-page/public-api';
import { CoreSkeleton } from '../../../../shared/components/skeleton/public-api';
import { CoreTag } from '../../../../shared/components/tag/public-api';
import { TrungBayHangComponent } from '../trung-bay-hang/trung-bay-hang.component';
import { TrungBayMauComponent } from '../trung-bay-mau/trung-bay-mau.component';
import { TrungBayMucComponent } from '../trung-bay-muc/trung-bay-muc.component';

/**
 * Design/Components/ObjectPage.md — `core-object-page`. Khuôn trang chi tiết nhiều phần: thanh neo (cuộn
 * liền) hay tab, header thu gọn và ghim được, dòng tóm tắt, thanh chân, phần `busy` và một phần duy nhất (thanh
 * neo ẩn). Mỗi mẫu nằm trong một khung cuộn riêng vì khuôn đo vùng cuộn cha: thanh dính và co header chỉ thấy khi
 * cuộn trong khung đó. Id phần là id duy nhất trên cả trang.
 */
@Component({
  selector: 'app-mau-object-page',
  imports: [
    TranslatePipe,
    CoreButton,
    CoreDescription,
    CoreDescriptions,
    CoreObjectPage,
    CoreObjectPageSection,
    CoreObjectPageSubsection,
    CoreSkeleton,
    CoreTag,
    TrungBayHangComponent,
    TrungBayMauComponent,
    TrungBayMucComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './mau-object-page.component.html',
  styleUrl: './mau-object-page.component.scss',
})
export class MauObjectPageComponent {
  protected readonly moRong = signal(true);
  protected readonly ghim = signal(false);
  protected readonly tab = signal<string | undefined>(undefined);
  /** Vài đoạn nội dung để vùng cuộn đủ cao mà cuộn thử thanh neo. */
  protected readonly cacDong = [1, 2, 3, 4];
}
