import { ChangeDetectionStrategy, Component, signal } from '@angular/core';

import { CoreSwitch } from '../../../../shared/components/switch/public-api';
import { TrungBayHangComponent } from '../trung-bay-hang/trung-bay-hang.component';
import { TrungBayMauComponent } from '../trung-bay-mau/trung-bay-mau.component';
import { TrungBayMucComponent } from '../trung-bay-muc/trung-bay-muc.component';

/** Design/Components/Switch.md — `core-switch`. */
@Component({
  selector: 'app-mau-switch',
  imports: [CoreSwitch, TrungBayHangComponent, TrungBayMauComponent, TrungBayMucComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './mau-switch.component.html',
})
export class MauSwitchComponent {
  /** Công tắc tương tác thật — bấm thì đổi, nối hai chiều. */
  protected readonly bat = signal(true);
}
