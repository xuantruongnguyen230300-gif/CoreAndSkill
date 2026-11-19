import { ChangeDetectionStrategy, Component } from '@angular/core';

import { CoreSkeleton, type CoreSkeletonWidth } from '../../../../shared/components/skeleton/public-api';
import { TrungBayHangComponent } from '../trung-bay-hang/trung-bay-hang.component';
import { TrungBayMauComponent } from '../trung-bay-mau/trung-bay-mau.component';
import { TrungBayMucComponent } from '../trung-bay-muc/trung-bay-muc.component';

/** Design/Components/Skeleton.md — `core-skeleton`. Giữ chỗ cho một hình, ẩn khỏi trình đọc màn hình. */
@Component({
  selector: 'app-mau-skeleton',
  imports: [CoreSkeleton, TrungBayHangComponent, TrungBayMauComponent, TrungBayMucComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './mau-skeleton.component.html',
  styleUrl: './mau-skeleton.component.scss',
})
export class MauSkeletonComponent {
  protected readonly bacRong: readonly CoreSkeletonWidth[] = ['full', 'long', 'medium', 'short'];
  protected readonly kichCo = ['sm', 'md', 'lg'] as const;
}
