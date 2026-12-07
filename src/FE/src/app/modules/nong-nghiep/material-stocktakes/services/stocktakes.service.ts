import { HttpClient, HttpContext, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, map, timeout } from 'rxjs';

import { ApiResult, MAN_TU_HIEN_LOI } from '../../../../core/http/api-result.model';
import type { PagedList, PageQuery } from '../../../../core/http/paged.model';
import { TIMEOUT_MAC_DINH } from '../../../../core/http/timeout';
import { unwrapData } from '../../../../core/http/unwrap';
import { nongNghiepApiPath } from '../../shared/models/nong-nghiep-resources';
import { listParams } from '../../shared/services/list-params';
import { STOCKTAKE_SCREEN } from '../models/stocktake-screen.model';
import type {
  BookRowDto,
  StocktakeBalanceDto,
  StocktakeDto,
} from '../models/stocktake.dto';
import type { BookRow, Stocktake, StocktakeBalanceResult } from '../models/stocktake.model';
import { mapBalanceResult, mapBookRow, mapStocktake } from './stocktakes.mapper';

const OPTIONS = {
  multi: ['warehouseId', 'status'],
  defaultSort: { sortBy: 'stocktakeAt', descending: true },
} as const;

/**
 * Card Kiểm kê kho nguyên vật liệu (`material-stocktakes.md`, `Status: DRAFT`): danh sách, chi tiết, Lưu, Sửa, Xoá, Lấy dữ liệu sổ
 * sách (`GET book-data`) và Cân bằng (`post`). KHÔNG tệp đính kèm ở bản đầu. `list`, `get` KHÔNG mang `MAN_TU_HIEN_LOI`; mọi lệnh
 * khác mang cờ vì lỗi vào ô, dải hay hộp của màn (F43). Ghi không retry (F52), mỗi lời gọi có timeout (F42).
 */
@Injectable()
export class StocktakesService {
  private readonly http = inject(HttpClient);
  /** Đường dẫn theo tài nguyên của màn (vật tư: `material-stocktakes`; nông sản: `produce-stocktakes`). */
  private readonly base = nongNghiepApiPath(inject(STOCKTAKE_SCREEN).resource);
  private readonly ctx = new HttpContext().set(MAN_TU_HIEN_LOI, true);

  list(query: PageQuery): Observable<PagedList<Stocktake>> {
    return this.http
      .get<ApiResult<PagedList<StocktakeDto>>>(this.base, { params: listParams(query, OPTIONS) })
      .pipe(
        timeout(TIMEOUT_MAC_DINH),
        map(unwrapData),
        map((page) => ({ ...page, items: page.items.map(mapStocktake) })),
      );
  }

  get(id: string): Observable<Stocktake> {
    return this.http
      .get<ApiResult<StocktakeDto>>(`${this.base}/${id}`)
      .pipe(timeout(TIMEOUT_MAC_DINH), map(unwrapData), map(mapStocktake));
  }

  /** §4: tồn sổ hiện hành của kho (mọi dòng tồn khác 0); `warehouseId` bắt buộc. */
  bookData(warehouseId: string): Observable<readonly BookRow[]> {
    const params = new HttpParams().set('warehouseId', warehouseId);
    return this.http
      .get<ApiResult<BookRowDto[]>>(`${this.base}/book-data`, { params, context: this.ctx })
      .pipe(
        timeout(TIMEOUT_MAC_DINH),
        map(unwrapData),
        map((rows) => rows.map(mapBookRow)),
      );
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

  /** §7: Cân bằng — sinh phiếu nhập, xuất kiểm kê (đã ghi sổ) trong một giao dịch; không đổi gì nếu hỏng. */
  balance(id: string, docNo: string): Observable<StocktakeBalanceResult> {
    return this.http
      .post<ApiResult<StocktakeBalanceDto>>(`${this.base}/${id}/post`, {}, { context: this.ctx })
      .pipe(
        timeout(TIMEOUT_MAC_DINH),
        map(unwrapData),
        map((dto) => mapBalanceResult(dto, docNo)),
      );
  }
}
