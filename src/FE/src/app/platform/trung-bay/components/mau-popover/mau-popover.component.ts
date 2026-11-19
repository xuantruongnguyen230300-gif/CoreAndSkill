import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';

import { CoreButton } from '../../../../shared/components/button/public-api';
import { CoreDescription } from '../../../../shared/components/descriptions/public-api';
import { CoreDescriptions } from '../../../../shared/components/descriptions/public-api';
import { CoreFormField } from '../../../../shared/components/form-field/public-api';
import { CoreInput } from '../../../../shared/components/form-field/public-api';
import { CoreInline } from '../../../../shared/components/layout/public-api';
import { CorePopoverTrigger } from '../../../../shared/components/popover/public-api';
import { CorePopover, type CorePopoverPosition } from '../../../../shared/components/popover/public-api';
import { CoreTooltip } from '../../../../shared/components/tooltip/public-api';
import { TrungBayHangComponent } from '../trung-bay-hang/trung-bay-hang.component';
import { TrungBayMauComponent } from '../trung-bay-mau/trung-bay-mau.component';
import { TrungBayMucComponent } from '../trung-bay-muc/trung-bay-muc.component';

/**
 * Design/Components/Popover.md — `core-popover` và `[corePopoverTriggerFor]`. Panel mở bằng nút thật, không
 * bao giờ dựng tĩnh. Panel không có phần tử focus được thì chính nó nhận focus: Tab hay bấm để xem vòng focus.
 */
@Component({
  selector: 'app-mau-popover',
  imports: [
    TranslatePipe,
    CoreButton,
    CoreDescription,
    CoreDescriptions,
    CoreFormField,
    CoreInline,
    CoreInput,
    CorePopover,
    CorePopoverTrigger,
    CoreTooltip,
    TrungBayHangComponent,
    TrungBayMauComponent,
    TrungBayMucComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './mau-popover.component.html',
})
export class MauPopoverComponent {
  protected readonly huong: readonly CorePopoverPosition[] = ['bottom', 'top', 'start', 'end'];
  /** Trạng thái mở hai chiều của nút điều khiển từ ngoài. */
  protected readonly dangMo = signal(false);
}
