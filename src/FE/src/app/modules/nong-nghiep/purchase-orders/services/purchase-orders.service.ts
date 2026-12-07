import { HttpClient, HttpContext } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, map, timeout } from 'rxjs';

import { ApiResult, MAN_TU_HIEN_LOI } from '../../../../core/http/api-result.model';
import type { PagedList, PageQuery } from '../../../../core/http/paged.model';
import { TIMEOUT_MAC_DINH } from '../../../../core/http/timeout';
import { unwrapData } from '../../../../core/http/unwrap';
import { nongNghiepApiPath } from '../../shared/models/nong-nghiep-resources';
import { listParams } from '../../shared/services/list-params';
import type {
  PurchaseOrderCountsDto,
  PurchaseOrderDto,
  PurchaseOrderPayload,
} from '../models/purchase-order.dto';
import {
  type PurchaseOrder,
  type PurchaseOrderCounts,
  purchaseKindOf,
} from '../models/purchase-order.model';
import { PURCHASE_KIND_WIRE, mapPurchaseOrder } from './purchase-orders.mapper';

const BASE = nongNghiepApiPath('purchase-orders');
/** Mặc định ngày thu mua giảm dần (card §2). */
/** Trạng thái nhiều giá trị: URL giữ chuỗi nối dấu phẩy, dây là tham số lặp (card §2, §3, §9). */
const OPTIONS = {
  multi: ['status'],
  defaultSort: { sortBy: 'purchaseDate', descending: true },
} as const;

/**
 * Card Phiếu thu mua (`purchase-orders.md`, `Status: DRAFT`): danh sách hai chế độ, số đếm của hai nút, chi tiết, Lưu nháp, Sửa nháp,
 * Hoàn thành (lệnh RIÊNG), Xoá nháp. Chế độ xem nằm trên URL là `mode=plan|other`; đi lên dây là `kind=PLANNED|OTHER`; số đếm dùng
 * cùng bộ lọc TRỪ chế độ. `list`, `get` KHÔNG mang `MAN_TU_HIEN_LOI` (hộp lỗi của interceptor là chỗ hiện lần tải hỏng); số đếm và
 * mọi lệnh ghi mang cờ vì lỗi vào ô, hộp hay nút của màn (F43). Ghi không retry (F52); mỗi lời gọi có timeout (F42). Phạm vi nông hộ
 * do máy chủ quyết (hộ chỉ đọc phiếu Hoàn thành của mình; phiếu nháp là 404). Xuất tệp đi qua `CatalogApiService.export`.
 */
@Injectable({ providedIn: 'root' })
export class PurchaseOrdersService {
  private readonly http = inject(HttpClient);
  private readonly ctx = new HttpContext().set(MAN_TU_HIEN_LOI, true);

  list(query: PageQuery): Observable<PagedList<PurchaseOrder>> {
    const { mode, ...filters } = query.filters ?? {};
    const params = listParams({ ...query, filters }, OPTIONS).set(
      'kind',
      PURCHASE_KIND_WIRE[purchaseKindOf(mode)],
    );
    return this.http.get<ApiResult<PagedList<PurchaseOrderDto>>>(BASE, { params }).pipe(
      timeout(TIMEOUT_MAC_DINH),
      map(unwrapData),
      map((page) => ({ ...page, items: page.items.map(mapPurchaseOrder) })),
    );
  }

  /** §3: cùng bộ lọc §2 TRỪ `kind`, không phân trang; máy chủ đếm cho hai nút "Thu mua theo kế hoạch (n)" · "Thu mua khác (n)". */
  counts(query: PageQuery): Observable<PurchaseOrderCounts> {
    const filters: Record<string, string> = { ...query.filters };
    delete filters['mode'];
    return this.http
      .get<ApiResult<PurchaseOrderCountsDto>>(`${BASE}/counts`, {
        params: listParams({ ...query, filters }, OPTIONS, true),
        context: this.ctx,
      })
      .pipe(
        timeout(TIMEOUT_MAC_DINH),
        map(unwrapData),
        map((c) => ({ plan: c.planned, other: c.other })),
      );
  }

  get(id: string): Observable<PurchaseOrder> {
    return this.http
      .get<ApiResult<PurchaseOrderDto>>(`${BASE}/${id}`)
      .pipe(timeout(TIMEOUT_MAC_DINH), map(unwrapData), map(mapPurchaseOrder));
  }

  /** §5: `201 { id }`; phiếu mới `DRAFT`, mã `PTM-<năm>-<số thứ tự>` do máy chủ sinh. */
  create(payload: PurchaseOrderPayload): Observable<{ readonly id: string }> {
    return this.http
      .post<ApiResult<{ id: string }>>(BASE, payload, { context: this.ctx })
      .pipe(timeout(TIMEOUT_MAC_DINH), map(unwrapData));
  }

  /** §6: thân mang `version` và TOÀN BỘ sản phẩm phụ; chỉ phiếu `DRAFT`. */
  update(id: string, payload: PurchaseOrderPayload): Observable<void> {
    return this.http.put<ApiResult<null>>(`${BASE}/${id}`, payload, { context: this.ctx }).pipe(
      timeout(TIMEOUT_MAC_DINH),
      map(() => undefined),
    );
  }

  /** §7: `DRAFT` → `COMPLETED`, khoá phiếu; hai người cùng bấm thì lượt sau thấy `INVALID_STATUS` hay 409. */
  complete(id: string, version: string): Observable<void> {
    return this.http
      .post<ApiResult<null>>(`${BASE}/${id}/complete`, { version }, { context: this.ctx })
      .pipe(
        timeout(TIMEOUT_MAC_DINH),
        map(() => undefined),
      );
  }

  /** §8: xoá mềm phiếu nháp; phiếu `COMPLETED` thì 422 `INVALID_STATUS`. */
  delete(id: string): Observable<void> {
    return this.http.delete<ApiResult<null>>(`${BASE}/${id}`, { context: this.ctx }).pipe(
      timeout(TIMEOUT_MAC_DINH),
      map(() => undefined),
    );
  }
}
