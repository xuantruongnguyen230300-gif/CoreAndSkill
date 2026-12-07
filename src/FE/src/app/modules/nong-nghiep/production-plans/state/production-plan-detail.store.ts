import { Injectable, inject } from '@angular/core';
import type { Observable } from 'rxjs';

import { TreeCollapseState } from '../../production-processes/state/tree-collapse';
import { RecordDetailStore } from '../../shared/state/record-detail.store';
import { PRODUCTION_PLAN_ERROR, type ProductionPlan } from '../models/production-plan.model';
import { ProductionPlansService } from '../services/production-plans.service';

/**
 * Chi tiết một kế hoạch sản xuất (spec màn 56, mục *Chi tiết*): đọc bản ghi — kèm ba số tính ra, vườn của mùa vụ, cây quy trình đã
 * chốt và ngày dự kiến theo công việc mẫu — và phân biệt "không còn tồn tại" (`KHSX-AC-03.3`, `CH-TB-11`) với "tải hỏng". Giữ
 * thêm trạng thái thu/mở của cây ở tab *Công việc theo giai đoạn*. Cấp ở `providers` của trang (ADR-0049).
 */
@Injectable()
export class ProductionPlanDetailStore extends RecordDetailStore<ProductionPlan> {
  private readonly service = inject(ProductionPlansService);
  protected readonly notFoundCode = PRODUCTION_PLAN_ERROR.notFound;
  readonly tree = new TreeCollapseState();

  protected fetch(id: string): Observable<ProductionPlan> {
    return this.service.get(id);
  }
}
