import { Injectable, inject } from '@angular/core';
import type { Observable } from 'rxjs';

import { RecordDetailStore } from '../../shared/state/record-detail.store';
import { PROCUREMENT_PLAN_ERROR, type ProcurementPlan } from '../models/procurement-plan.model';
import { ProcurementPlansService } from '../services/procurement-plans.service';

/**
 * Chi tiết một kế hoạch thu mua (spec màn 66, mục *Trang xem*): đọc bản ghi kèm các đợt và phân biệt "không còn tồn tại" (`CH-TB-11`,
 * kể cả kế hoạch của nhóm khác với tài khoản liên kết nông hộ — `KHTM-AC-01.15`) với "tải hỏng". Cấp ở `providers` của trang
 * (ADR-0049).
 */
@Injectable()
export class ProcurementPlanDetailStore extends RecordDetailStore<ProcurementPlan> {
  private readonly service = inject(ProcurementPlansService);
  protected readonly notFoundCode = PROCUREMENT_PLAN_ERROR.notFound;

  protected fetch(id: string): Observable<ProcurementPlan> {
    return this.service.get(id);
  }
}
