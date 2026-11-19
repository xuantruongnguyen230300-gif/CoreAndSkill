import { ChangeDetectionStrategy, Component, signal } from '@angular/core';

import { CoreRadioGroup } from '../../../../shared/components/radio-group/public-api';
import { CoreRadio } from '../../../../shared/components/radio-group/public-api';
import { TrungBayHangComponent } from '../trung-bay-hang/trung-bay-hang.component';
import { TrungBayMauComponent } from '../trung-bay-mau/trung-bay-mau.component';
import { TrungBayMucComponent } from '../trung-bay-muc/trung-bay-muc.component';

/** Design/Components/RadioGroup.md — `core-radio-group` và `core-radio`. */
@Component({
  selector: 'app-mau-radio-group',
  imports: [
    CoreRadio,
    CoreRadioGroup,
    TrungBayHangComponent,
    TrungBayMauComponent,
    TrungBayMucComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './mau-radio-group.component.html',
})
export class MauRadioGroupComponent {
  /** Giá trị hai chiều của mẫu tương tác. */
  protected readonly chon = signal<string | null>('b');
}
