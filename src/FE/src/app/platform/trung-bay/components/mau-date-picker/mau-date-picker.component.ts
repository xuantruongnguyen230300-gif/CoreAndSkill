import { ChangeDetectionStrategy, Component, signal } from '@angular/core';

import type { CoreDateRange, CoreIsoDate } from '../../../../shared/components/calendar/public-api';
import { CoreDatePicker } from '../../../../shared/components/date-picker/public-api';
import { CoreDateRangePicker } from '../../../../shared/components/date-picker/public-api';
import { CoreFormField } from '../../../../shared/components/form-field/public-api';
import { NGAY_DAC_BIET_MAU, NGAY_MAU } from '../../models/mau-du-lieu.model';
import { TrungBayHangComponent } from '../trung-bay-hang/trung-bay-hang.component';
import { TrungBayMauComponent } from '../trung-bay-mau/trung-bay-mau.component';
import { TrungBayMucComponent } from '../trung-bay-muc/trung-bay-muc.component';

/**
 * Design/Components/DatePicker.md — `core-date-picker` và `core-date-range-picker`. Panel lịch mở khi bấm nút
 * lịch hay nhấn phím — không dựng tĩnh; lịch ở mọi trạng thái nằm ở mục `calendar`.
 */
@Component({
  selector: 'app-mau-date-picker',
  imports: [
    CoreDatePicker,
    CoreDateRangePicker,
    CoreFormField,
    TrungBayHangComponent,
    TrungBayMauComponent,
    TrungBayMucComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './mau-date-picker.component.html',
})
export class MauDatePickerComponent {
  protected readonly homNay: CoreIsoDate = NGAY_MAU;
  protected readonly ngayDacBiet = NGAY_DAC_BIET_MAU;
  /** Chặn ngày: khoảng cho phép là tháng của ngày mẫu. */
  protected readonly toiThieu: CoreIsoDate = '2026-11-01';
  protected readonly toiDa: CoreIsoDate = '2026-11-30';
  /** Giá trị hai chiều của ô tương tác. */
  protected readonly ngay = signal<CoreIsoDate | null>('2026-11-06');
  protected readonly khoang = signal<CoreDateRange | null>({ start: '2026-11-02', end: '2026-11-06' });
  /** Bộ lối tắt mặc định đã dịch, tính theo ngày mẫu để không đổi theo ngày chạy. */
}
