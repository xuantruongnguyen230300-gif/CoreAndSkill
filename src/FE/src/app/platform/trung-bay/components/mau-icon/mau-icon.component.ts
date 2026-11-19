import { ChangeDetectionStrategy, Component } from '@angular/core';

import { CoreIcon, type CoreIconSize } from '../../../../shared/components/icon/public-api';
import { CORE_ICONS, type CoreIconName } from '../../../../shared/components/icon/public-api';
import { TrungBayHangComponent } from '../trung-bay-hang/trung-bay-hang.component';
import { TrungBayMauComponent } from '../trung-bay-mau/trung-bay-mau.component';
import { TrungBayMucComponent } from '../trung-bay-muc/trung-bay-muc.component';

/** Design/Components/Icon.md — `core-icon`. Bảng icon lấy thẳng khoá của `CORE_ICONS`, nên không lệch với bộ thật. */
@Component({
  selector: 'app-mau-icon',
  imports: [CoreIcon, TrungBayHangComponent, TrungBayMauComponent, TrungBayMucComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './mau-icon.component.html',
  styleUrl: './mau-icon.component.scss',
})
export class MauIconComponent {
  protected readonly kichCo: readonly CoreIconSize[] = ['sm', 'md', 'lg'];
  protected readonly tatCa = Object.keys(CORE_ICONS) as CoreIconName[];
}
