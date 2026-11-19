import { ChangeDetectionStrategy, Component, signal } from '@angular/core';

import { CoreCalendar } from '../../../../shared/components/calendar/public-api';
import type { CoreDateRange, CoreIsoDate } from '../../../../shared/components/calendar/public-api';
import { NGAY_DAC_BIET_MAU, NGAY_MAU } from '../../models/mau-du-lieu.model';
import { TrungBayHangComponent } from '../trung-bay-hang/trung-bay-hang.component';
import { TrungBayMauComponent } from '../trung-bay-mau/trung-bay-mau.component';
import { TrungBayMucComponent } from '../trung-bay-muc/trung-bay-muc.component';

/** Design/Components/Calendar.md — `core-calendar`. Lịch hiện tại chỗ; mọi mẫu dùng ngày "hôm nay" cố định. */
@Component({
  selector: 'app-mau-calendar',
  imports: [CoreCalendar, TrungBayHangComponent, TrungBayMauComponent, TrungBayMucComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './mau-calendar.component.html',
})
export class MauCalendarComponent {
  protected readonly homNay: CoreIsoDate = NGAY_MAU;
  protected readonly ngayDacBiet = NGAY_DAC_BIET_MAU;
  protected readonly toiThieu: CoreIsoDate = '2026-11-05';
  protected readonly toiDa: CoreIsoDate = '2026-11-25';
  /** Giá trị hai chiều — bấm một ngày thì đổi. */
  protected readonly ngay = signal<CoreIsoDate | null>('2026-11-06');
  protected readonly khoang = signal<CoreDateRange | null>({ start: '2026-11-03', end: '2026-11-07' });
}
