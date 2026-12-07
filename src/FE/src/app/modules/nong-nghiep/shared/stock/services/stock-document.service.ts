import { HttpClient, HttpContext } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, map, timeout } from 'rxjs';

import { ApiResult, MAN_TU_HIEN_LOI } from '../../../../../core/http/api-result.model';
import type { PagedList, PageQuery } from '../../../../../core/http/paged.model';
import { TIMEOUT_MAC_DINH } from '../../../../../core/http/timeout';
import { unwrapData } from '../../../../../core/http/unwrap';
import { nongNghiepApiPath } from '../../models/nong-nghiep-resources';
import { listParams } from '../../services/list-params';
import type { StockDocumentDto, StockPostResultDto } from '../models/stock.dto';
import { STOCK_DOC_SCREEN } from '../models/stock-doc-screen.model';
import type { StockDocument, StockPostResult } from '../models/stock.model';
import { mapStockDocument, mapStockPostResult } from './stock.mapper';

/** Bộ lọc lặp được của danh sách chứng từ; mặc định ngày chứng từ giảm dần (card §2). */
const OPTIONS = {
  multi: ['businessType', 'status'],
  defaultSort: { sortBy: 'docDate', descending: true },
} as const;

/**
 * Card chứng từ kho (`material-receipts.md`, `material-issues.md`, `material-transfers.md`, `Status: DRAFT`): sáu endpoint cùng
 * khuôn, đường dẫn theo tài nguyên của `STOCK_DOC_SCREEN`. Cấp ở `providers` của tuyến (mỗi tuyến một thực thể). `list`, `get`
 * KHÔNG mang `MAN_TU_HIEN_LOI` (hộp lỗi của interceptor là chỗ hiện lần tải hỏng); lệnh ghi mang cờ vì lỗi vào ô hay hộp của
 * màn (F43). Ghi không retry (F52), mỗi lời gọi có timeout (F42).
 */
@Injectable()
export class StockDocumentService {
  private readonly http = inject(HttpClient);
  private readonly base = nongNghiepApiPath(inject(STOCK_DOC_SCREEN).resource);
  private readonly ctx = new HttpContext().set(MAN_TU_HIEN_LOI, true);

  list(query: PageQuery): Observable<PagedList<StockDocument>> {
    return this.http
      .get<ApiResult<PagedList<StockDocumentDto>>>(this.base, {
        params: listParams(query, OPTIONS),
      })
      .pipe(
        timeout(TIMEOUT_MAC_DINH),
        map(unwrapData),
        map((page) => ({ ...page, items: page.items.map(mapStockDocument) })),
      );
  }

  get(id: string): Observable<StockDocument> {
    return this.http
      .get<ApiResult<StockDocumentDto>>(`${this.base}/${id}`)
      .pipe(timeout(TIMEOUT_MAC_DINH), map(unwrapData), map(mapStockDocument));
  }

  /** §4: `201 { id, docNo }`; phiếu `DRAFT`, tồn chưa đổi. */
  create(payload: object): Observable<{ readonly id: string; readonly docNo: string }> {
    return this.http
      .post<ApiResult<{ id: string; docNo: string }>>(this.base, payload, { context: this.ctx })
      .pipe(timeout(TIMEOUT_MAC_DINH), map(unwrapData));
  }

  /** §5: thay TOÀN BỘ dòng; `payload.version` từ lần `GET` gần nhất. */
  update(id: string, payload: object): Observable<void> {
    return this.http
      .put<ApiResult<null>>(`${this.base}/${id}`, payload, { context: this.ctx })
      .pipe(
        timeout(TIMEOUT_MAC_DINH),
        map(() => undefined),
      );
  }

  delete(id: string): Observable<void> {
    return this.http.delete<ApiResult<null>>(`${this.base}/${id}`, { context: this.ctx }).pipe(
      timeout(TIMEOUT_MAC_DINH),
      map(() => undefined),
    );
  }

  /** Duyệt kho nhận (card `produce-receipts.md` §9): ghi sổ cả phiếu `PENDING_RECEIPT`, tồn kho nhận tăng; thân rỗng. */
  approve(id: string): Observable<StockPostResult> {
    return this.http
      .post<ApiResult<StockPostResultDto>>(`${this.base}/${id}/approve`, {}, { context: this.ctx })
      .pipe(timeout(TIMEOUT_MAC_DINH), map(unwrapData), map(mapStockPostResult));
  }

  /** Từ chối nhận (§10): phiếu thành `REJECTED`, hàng về kho xuất bằng chứng từ ngược; `reason` bắt buộc ≤ 500. */
  reject(id: string, reason: string): Observable<StockPostResult> {
    return this.http
      .post<ApiResult<StockPostResultDto>>(`${this.base}/${id}/reject`, { reason }, { context: this.ctx })
      .pipe(timeout(TIMEOUT_MAC_DINH), map(unwrapData), map(mapStockPostResult));
  }

  /** §7: Ghi sổ trọn phiếu hoặc không gì cả; thân rỗng. */
  post(id: string): Observable<StockPostResult> {
    return this.http
      .post<ApiResult<StockPostResultDto>>(`${this.base}/${id}/post`, {}, { context: this.ctx })
      .pipe(timeout(TIMEOUT_MAC_DINH), map(unwrapData), map(mapStockPostResult));
  }
}
