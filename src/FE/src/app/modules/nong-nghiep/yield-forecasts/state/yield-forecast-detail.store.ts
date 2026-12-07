import { Injectable, inject } from '@angular/core';
import type { Observable } from 'rxjs';

import { RecordDetailStore } from '../../shared/state/record-detail.store';
import { YIELD_ERROR, type YieldPeriod } from '../models/yield-forecast.model';
import { YieldForecastsService } from '../services/yield-forecasts.service';

/**
 * Chi tiết một kỳ dự báo (spec màn 59, mục *Chi tiết kỳ dự báo và nhập sản lượng*): đọc bản ghi — kèm sáu ô đọc từ mùa vụ — và
 * phân biệt "không còn tồn tại" (`CH-TB-11`, kể cả kỳ của mùa vụ không có vườn của hộ với tài khoản liên kết nông hộ,
 * `DBSL-AC-02.10`) với "tải hỏng". Cấp ở `providers` của trang (ADR-0049).
 */
@Injectable()
export class YieldForecastDetailStore extends RecordDetailStore<YieldPeriod> {
  private readonly service = inject(YieldForecastsService);
  protected readonly notFoundCode = YIELD_ERROR.notFound;

  protected fetch(id: string): Observable<YieldPeriod> {
    return this.service.get(id);
  }
}
