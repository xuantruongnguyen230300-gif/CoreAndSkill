import { Injectable, inject } from '@angular/core';
import type { Observable } from 'rxjs';

import { RecordDetailStore } from '../../shared/state/record-detail.store';
import { PRODUCTION_GROUP_ERROR, type ProductionGroup } from '../models/production-group.model';
import { ProductionGroupsService } from '../services/production-groups.service';

/**
 * Chi tiết một nhóm sản xuất (spec màn 49, mục *Chi tiết nhóm sản xuất*): đọc bản ghi — kèm ba số tính ra cho ba thẻ —
 * và phân biệt "không còn tồn tại" (`CH-TB-11`) với "tải hỏng". Cấp ở `providers` của trang (ADR-0049).
 */
@Injectable()
export class ProductionGroupDetailStore extends RecordDetailStore<ProductionGroup> {
  private readonly service = inject(ProductionGroupsService);
  protected readonly notFoundCode = PRODUCTION_GROUP_ERROR.notFound;

  protected fetch(id: string): Observable<ProductionGroup> {
    return this.service.get(id);
  }
}
