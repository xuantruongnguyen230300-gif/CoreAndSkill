import { ChangeDetectionStrategy, Component } from '@angular/core';

import { CoreProgress } from '../../../../shared/components/progress/public-api';
type ProgressTone = 'brand' | 'success' | 'warning' | 'danger';
import { TrungBayHangComponent } from '../trung-bay-hang/trung-bay-hang.component';
import { TrungBayMauComponent } from '../trung-bay-mau/trung-bay-mau.component';
import { TrungBayMucComponent } from '../trung-bay-muc/trung-bay-muc.component';

/** Design/Components/Progress.md — `core-progress`. Thanh chỉ vẽ phần đã đạt; con số cạnh thanh do nơi dùng đặt. */
@Component({
  selector: 'app-mau-progress',
  imports: [CoreProgress, TrungBayHangComponent, TrungBayMauComponent, TrungBayMucComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './mau-progress.component.html',
  styleUrl: './mau-progress.component.scss',
})
export class MauProgressComponent {
  protected readonly tong: readonly ProgressTone[] = ['brand', 'success', 'warning', 'danger'];
  protected readonly muc = [0, 25, 60, 100] as const;
}
