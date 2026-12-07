import { Injectable, inject } from '@angular/core';
import type { Observable } from 'rxjs';

import { RecordDetailStore } from '../../shared/state/record-detail.store';
import { COST_PLAN_ERROR, type CostPlan } from '../models/cost-plan.model';
import { CostPlansService } from '../services/cost-plans.service';

/**
 * Chi tiết một kế hoạch chi phí (spec màn 56, mục *Kế hoạch chi phí*): đọc bản ghi — kèm ba số dự toán đã chốt cho ba thẻ — và
 * phân biệt "không còn tồn tại" (`KHCP-AC-03.3`, `CH-TB-11`) với "tải hỏng". Cấp ở `providers` của trang (ADR-0049).
 */
@Injectable()
export class CostPlanDetailStore extends RecordDetailStore<CostPlan> {
  private readonly service = inject(CostPlansService);
  protected readonly notFoundCode = COST_PLAN_ERROR.notFound;

  protected fetch(id: string): Observable<CostPlan> {
    return this.service.get(id);
  }
}
