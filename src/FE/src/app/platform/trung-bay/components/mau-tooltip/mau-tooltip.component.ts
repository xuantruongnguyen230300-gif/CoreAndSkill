import { ChangeDetectionStrategy, Component } from '@angular/core';

import { CoreButton } from '../../../../shared/components/button/public-api';
import { CoreIcon } from '../../../../shared/components/icon/public-api';
import { CoreTooltip } from '../../../../shared/components/tooltip/public-api';
import type { CoreTooltipPosition } from '../../../../shared/components/tooltip/public-api';
import { TrungBayHangComponent } from '../trung-bay-hang/trung-bay-hang.component';
import { TrungBayMauComponent } from '../trung-bay-mau/trung-bay-mau.component';
import { TrungBayMucComponent } from '../trung-bay-muc/trung-bay-muc.component';

/** Design/Components/Tooltip.md — `[coreTooltip]`. Lời chú chỉ hiện khi rê chuột hay Tab tới phần tử neo. */
@Component({
  selector: 'app-mau-tooltip',
  imports: [
    CoreButton,
    CoreIcon,
    CoreTooltip,
    TrungBayHangComponent,
    TrungBayMauComponent,
    TrungBayMucComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './mau-tooltip.component.html',
})
export class MauTooltipComponent {
  protected readonly huong: readonly CoreTooltipPosition[] = ['top', 'bottom', 'start', 'end'];
}
