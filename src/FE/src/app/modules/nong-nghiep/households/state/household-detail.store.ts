import { Injectable, inject } from '@angular/core';
import type { Observable } from 'rxjs';

import { RecordDetailStore } from '../../shared/state/record-detail.store';
import { HOUSEHOLD_ERROR, type Household } from '../models/household.model';
import { HouseholdsService } from '../services/households.service';

/**
 * Chi tiết một nông hộ (spec màn 50, mục *Chi tiết nông hộ*; chế độ hồ sơ của tôi ở spec màn 51): đọc bản ghi và phân biệt
 * "không còn tồn tại" (`CH-TB-11`, NH-AC-05.6 — hộ đã xoá hay ngoài phạm vi, máy chủ trả 404 như nhau) với "tải hỏng". Cấp ở
 * `providers` của trang (ADR-0049).
 */
@Injectable()
export class HouseholdDetailStore extends RecordDetailStore<Household> {
  private readonly service = inject(HouseholdsService);
  protected readonly notFoundCode = HOUSEHOLD_ERROR.notFound;

  protected fetch(id: string): Observable<Household> {
    return this.service.get(id);
  }
}
