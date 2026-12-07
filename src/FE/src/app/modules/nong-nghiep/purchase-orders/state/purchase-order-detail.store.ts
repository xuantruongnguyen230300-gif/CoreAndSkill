import { Injectable, inject } from '@angular/core';
import type { Observable } from 'rxjs';

import { RecordDetailStore } from '../../shared/state/record-detail.store';
import { PURCHASE_ORDER_ERROR, type PurchaseOrder } from '../models/purchase-order.model';
import { PurchaseOrdersService } from '../services/purchase-orders.service';

/**
 * Chi tiết một phiếu thu mua (spec màn 68, mục *Trang xem*): đọc bản ghi kèm sản phẩm phụ và phân biệt "không còn tồn tại" (`CH-TB-11`;
 * kể cả phiếu nháp hay phiếu của hộ khác với tài khoản liên kết nông hộ — `PTM-AC-04.4`) với "tải hỏng". Cấp ở `providers` của trang
 * (ADR-0049).
 */
@Injectable()
export class PurchaseOrderDetailStore extends RecordDetailStore<PurchaseOrder> {
  private readonly service = inject(PurchaseOrdersService);
  protected readonly notFoundCode = PURCHASE_ORDER_ERROR.notFound;

  protected fetch(id: string): Observable<PurchaseOrder> {
    return this.service.get(id);
  }
}
