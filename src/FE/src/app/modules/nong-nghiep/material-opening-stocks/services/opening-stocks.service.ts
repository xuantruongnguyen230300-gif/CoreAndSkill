import { HttpClient, HttpContext, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, map, timeout } from 'rxjs';

import { ApiResult, MAN_TU_HIEN_LOI } from '../../../../core/http/api-result.model';
import type { PagedList, PageQuery } from '../../../../core/http/paged.model';
import { TIMEOUT_MAC_DINH } from '../../../../core/http/timeout';
import { unwrapData } from '../../../../core/http/unwrap';
import { nongNghiepApiPath } from '../../shared/models/nong-nghiep-resources';
import { listParams } from '../../shared/services/list-params';
import type { StockDocument, StockPostResult } from '../../shared/stock/models/stock.model';
import { STOCK_DOC_SCREEN } from '../../shared/stock/models/stock-doc-screen.model';
import { StockDocumentService } from '../../shared/stock/services/stock-document.service';
import type {
  CarryForwardResultDto,
  CarryPreviewDto,
  OpeningCloseResultDto,
  OpeningStockDto,
} from '../models/opening-stock.dto';
import type {
  CarryForwardPreview,
  CarryForwardResult,
  OpeningCloseResult,
  OpeningStock,
} from '../models/opening-stock.model';
import {
  mapCarryPreview,
  mapCarryResult,
  mapOpeningCloseResult,
  mapOpeningStock,
  openingToDocument,
} from './opening-stocks.mapper';

const OPTIONS = {
  multi: ['origin', 'status'],
  defaultSort: { sortBy: 'fiscalYear', descending: true },
} as const;

/**
 * Card Tồn kho vật tư đầu kỳ và kết chuyển năm (`material-opening-stocks.md`, `Status: DRAFT`): danh sách, chi tiết, Khai báo (Lưu
 * nháp), Sửa, Xoá, Chốt sổ, xem trước và chạy Kết chuyển kho. `list`, `get` KHÔNG mang `MAN_TU_HIEN_LOI`; lệnh ghi, xem trước mang
 * cờ vì lỗi vào ô hay hộp của màn (F43). Ghi không retry (F52), mỗi lời gọi có timeout (F42).
 */
@Injectable()
export class OpeningStocksService {
  private readonly http = inject(HttpClient);
  /** Đường dẫn theo tài nguyên của `STOCK_DOC_SCREEN` (vật tư: `material-opening-stocks`; nông sản: `produce-opening-stocks`). */
  private readonly base = nongNghiepApiPath(
    inject(STOCK_DOC_SCREEN, { optional: true })?.resource ?? 'material-opening-stocks',
  );
  private readonly ctx = new HttpContext().set(MAN_TU_HIEN_LOI, true);

  list(query: PageQuery): Observable<PagedList<OpeningStock>> {
    return this.http
      .get<ApiResult<PagedList<OpeningStockDto>>>(this.base, { params: listParams(query, OPTIONS) })
      .pipe(
        timeout(TIMEOUT_MAC_DINH),
        map(unwrapData),
        map((page) => ({ ...page, items: page.items.map(mapOpeningStock) })),
      );
  }

  get(id: string): Observable<OpeningStock> {
    return this.http
      .get<ApiResult<OpeningStockDto>>(`${this.base}/${id}`)
      .pipe(timeout(TIMEOUT_MAC_DINH), map(unwrapData), map(mapOpeningStock));
  }

  create(payload: object): Observable<{ readonly id: string; readonly docNo: string }> {
    return this.http
      .post<ApiResult<{ id: string; docNo: string }>>(this.base, payload, { context: this.ctx })
      .pipe(timeout(TIMEOUT_MAC_DINH), map(unwrapData));
  }

  update(id: string, payload: object): Observable<void> {
    return this.http.put<ApiResult<null>>(`${this.base}/${id}`, payload, { context: this.ctx }).pipe(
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

  /** §6: Chốt sổ một chiều — sinh và ghi sổ phiếu nhập `OPENING` trong một giao dịch. */
  close(id: string): Observable<OpeningCloseResult> {
    return this.http
      .post<ApiResult<OpeningCloseResultDto>>(`${this.base}/${id}/close`, {}, { context: this.ctx })
      .pipe(timeout(TIMEOUT_MAC_DINH), map(unwrapData), map(mapOpeningCloseResult));
  }

  /** §7: số kho đủ, chưa đủ điều kiện kết chuyển — máy chủ đếm theo `fromYear`. */
  carryPreview(fromYear: number): Observable<CarryForwardPreview> {
    const params = new HttpParams().set('fromYear', fromYear).set('toYear', fromYear + 1);
    return this.http
      .get<ApiResult<CarryPreviewDto>>(`${this.base}/carry-forward/preview`, {
        params,
        context: this.ctx,
      })
      .pipe(timeout(TIMEOUT_MAC_DINH), map(unwrapData), map(mapCarryPreview));
  }

  /** §8: mỗi kho một giao dịch; `warehouseIds` `null` là mọi kho đủ điều kiện. Kho hỏng không làm hỏng kho khác. */
  carryForward(fromYear: number): Observable<CarryForwardResult> {
    return this.http
      .post<ApiResult<CarryForwardResultDto>>(
        `${this.base}/carry-forward`,
        { fromYear, toYear: fromYear + 1, warehouseIds: null },
        { context: this.ctx },
      )
      .pipe(timeout(TIMEOUT_MAC_DINH), map(unwrapData), map(mapCarryResult));
  }
}

/**
 * Cầu nối để trang Thêm/Sửa/xem chứng từ kho chung dùng được cho bản tồn đầu kỳ (spec màn 63: "một biến thể của phiếu chứng từ
 * kho"): cấp ở tuyến thay cho `StockDocumentService` — `get` đổi bản tồn đầu kỳ sang mô hình chứng từ, `post` là Chốt sổ.
 */
@Injectable()
export class OpeningStockDocService extends StockDocumentService {
  private readonly opening = inject(OpeningStocksService);

  override get(id: string): Observable<StockDocument> {
    return this.opening.get(id).pipe(map(openingToDocument));
  }

  override create(payload: object): Observable<{ readonly id: string; readonly docNo: string }> {
    return this.opening.create(payload);
  }

  override update(id: string, payload: object): Observable<void> {
    return this.opening.update(id, payload);
  }

  override delete(id: string): Observable<void> {
    return this.opening.delete(id);
  }

  override post(id: string): Observable<StockPostResult> {
    return this.opening.close(id).pipe(
      map((r) => ({ id: r.id, docNo: '', lineCount: r.lineCount, generatedDocuments: [] })),
    );
  }
}
