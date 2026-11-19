import { ChangeDetectionStrategy, Component, signal } from '@angular/core';

import { CoreAlert } from '../../../../shared/components/alert/public-api';
import { CoreEmptyState } from '../../../../shared/components/empty-state/public-api';
import { CoreSkeleton } from '../../../../shared/components/skeleton/public-api';
import { CoreTab } from '../../../../shared/components/tabs/public-api';
import { CoreTabs } from '../../../../shared/components/tabs/public-api';
import { TrungBayHangComponent } from '../trung-bay-hang/trung-bay-hang.component';
import { TrungBayMauComponent } from '../trung-bay-mau/trung-bay-mau.component';
import { TrungBayMucComponent } from '../trung-bay-muc/trung-bay-muc.component';

/**
 * Design/Components/Tabs.md — `core-tabs` và `core-tab`: tab có panel, tab lọc (không panel, có số đếm), `busy`,
 * tab khoá. Hover và focus-visible: rê chuột hay dùng mũi tên để xem. Mũi tên chọn tab ngay (kích hoạt tự động).
 */
@Component({
  selector: 'app-mau-tabs',
  imports: [
    CoreAlert,
    CoreEmptyState,
    CoreSkeleton,
    CoreTab,
    CoreTabs,
    TrungBayHangComponent,
    TrungBayMauComponent,
    TrungBayMucComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './mau-tabs.component.html',
})
export class MauTabsComponent {
  protected readonly phan = signal<string | undefined>('thongTin');
  protected readonly trangThai = signal<string | undefined>('tatCa');
  protected readonly phanBan = signal<string | undefined>('thongTin');
  protected readonly phanRong = signal<string | undefined>('rong');
}
