import { Injectable, inject } from '@angular/core';
import type { Observable } from 'rxjs';

import { RecordDetailStore } from '../../shared/state/record-detail.store';
import { SEASON_ERROR, type Season } from '../models/season.model';
import { SeasonsService } from '../services/seasons.service';

/**
 * Chi tiết một mùa vụ (spec màn 55, mục *Chi tiết mùa vụ*): đọc bản ghi — kèm bốn số tính ra cho bốn thẻ, danh sách vườn, lịch sử
 * trạng thái — và phân biệt "không còn tồn tại" (`CH-TB-11`, kể cả mùa vụ không có vườn của hộ với tài khoản liên kết nông hộ,
 * `MV-AC-06.9`) với "tải hỏng". Cấp ở `providers` của trang (ADR-0049).
 */
@Injectable()
export class SeasonDetailStore extends RecordDetailStore<Season> {
  private readonly service = inject(SeasonsService);
  protected readonly notFoundCode = SEASON_ERROR.notFound;

  protected fetch(id: string): Observable<Season> {
    return this.service.get(id);
  }
}
