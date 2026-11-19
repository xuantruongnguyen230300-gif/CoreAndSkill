import { ChangeDetectionStrategy, Component, signal } from '@angular/core';

import { CoreSearch } from '../../../../shared/components/search/public-api';
import { TrungBayHangComponent } from '../trung-bay-hang/trung-bay-hang.component';
import { TrungBayMauComponent } from '../trung-bay-mau/trung-bay-mau.component';
import { TrungBayMucComponent } from '../trung-bay-muc/trung-bay-muc.component';

/** Design/Components/Search.md — `core-search`. Ô tìm không có `disabled` và `error` (spec: không áp dụng). */
@Component({
  selector: 'app-mau-search',
  imports: [CoreSearch, TrungBayHangComponent, TrungBayMauComponent, TrungBayMucComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './mau-search.component.html',
  styleUrl: './mau-search.component.scss',
})
export class MauSearchComponent {
  /** Giá trị hai chiều của mẫu tương tác — để thấy `value` đổi theo chữ gõ. */
  protected readonly tuKhoa = signal('');
  protected readonly daGui = signal('');
}
