import { ChangeDetectionStrategy, Component, signal } from '@angular/core';

import { CoreSegmented } from '../../../../shared/components/segmented/public-api';
import { TrungBayHangComponent } from '../trung-bay-hang/trung-bay-hang.component';
import { TrungBayMauComponent } from '../trung-bay-mau/trung-bay-mau.component';
import { TrungBayMucComponent } from '../trung-bay-muc/trung-bay-muc.component';

/** Design/Components/Segmented.md — `core-segmented`. */
@Component({
  selector: 'app-mau-segmented',
  imports: [CoreSegmented, TrungBayHangComponent, TrungBayMauComponent, TrungBayMucComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './mau-segmented.component.html',
})
export class MauSegmentedComponent {
  /** Giá trị hai chiều của mẫu tương tác. */
  protected readonly chon = signal<string | undefined>('thang');
}
