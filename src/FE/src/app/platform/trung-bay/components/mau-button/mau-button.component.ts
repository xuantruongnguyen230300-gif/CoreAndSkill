import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RouterLink } from '@angular/router';

import { CoreButton, type CoreButtonSize, type CoreButtonVariant } from '../../../../shared/components/button/public-api';
import { CoreTooltip } from '../../../../shared/components/tooltip/public-api';
import { CoreIcon } from '../../../../shared/components/icon/public-api';
import { TrungBayHangComponent } from '../trung-bay-hang/trung-bay-hang.component';
import { TrungBayMauComponent } from '../trung-bay-mau/trung-bay-mau.component';
import { TrungBayMucComponent } from '../trung-bay-muc/trung-bay-muc.component';

/** Design/Components/Button.md — `button[coreButton]`, `a[coreButton]`, `button[coreIconButton]`. */
@Component({
  selector: 'app-mau-button',
  imports: [
    RouterLink,
    CoreButton,
    CoreIcon,
    CoreTooltip,
    TrungBayHangComponent,
    TrungBayMauComponent,
    TrungBayMucComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './mau-button.component.html',
})
export class MauButtonComponent {
  /** Bốn vai nhấn mạnh — dùng cho mọi hàng có đủ biến thể. */
  protected readonly bienThe: readonly CoreButtonVariant[] = [
    'primary',
    'secondary',
    'ghost',
    'danger',
  ];
  protected readonly kichCo: readonly CoreButtonSize[] = ['sm', 'md'];
  /** Nút bật/tắt thật: bấm thì đảo, để thấy `pressed` đổi. */
  protected readonly dangBat = signal(true);
  protected readonly dangTat = signal(false);
}
