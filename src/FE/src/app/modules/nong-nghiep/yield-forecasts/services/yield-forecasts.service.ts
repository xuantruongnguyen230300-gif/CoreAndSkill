import { HttpClient, HttpContext, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, map, timeout } from 'rxjs';

import { ApiResult, MAN_TU_HIEN_LOI } from '../../../../core/http/api-result.model';
import type { PagedList, PageQuery } from '../../../../core/http/paged.model';
import { TIMEOUT_MAC_DINH } from '../../../../core/http/timeout';
import { unwrapData } from '../../../../core/http/unwrap';
import { nongNghiepApiPath } from '../../shared/models/nong-nghiep-resources';
import { listParams } from '../../shared/services/list-params';
import type {
  YieldEntryDto,
  YieldPeriodDto,
  YieldPeriodPayload,
  YieldSummaryDto,
} from '../models/yield-forecast.dto';
import type { YieldEntry, YieldPeriod, YieldSummary } from '../models/yield-forecast.model';
import { mapYieldEntry, mapYieldPeriod, mapYieldSummary } from './yield-forecasts.mapper';

const BASE = nongNghiepApiPath('yield-forecasts');
/** Tham số lặp của hai bộ lọc Loại chu kỳ và Trạng thái; mặc định ngày bắt đầu giảm dần (card §2). */
const OPTIONS = {
  multi: ['periodType', 'status'],
  defaultSort: { sortBy: 'startDate', descending: true },
} as const;

/**
 * Card Dự báo sản lượng (`yield-forecasts.md`, `Status: DRAFT`): danh sách kỳ, dải bốn thẻ, chi tiết, bảng dự báo theo nông hộ,
 * Thêm, Sửa, Đóng kỳ và Nhập số của một nông hộ. KHÔNG xoá kỳ (`DBSL-BR-07`). `list`, `get` và `entries` KHÔNG mang
 * `MAN_TU_HIEN_LOI` — hộp lỗi của interceptor là chỗ hiện lần tải hỏng (K12); dải tổng và mọi lệnh ghi mang cờ vì lỗi vào dải,
 * hộp hay ô của màn (F43). Ghi không retry (F52); mỗi lời gọi có timeout (F42).
 */
@Injectable({ providedIn: 'root' })
export class YieldForecastsService {
  private readonly http = inject(HttpClient);
  private readonly ctx = new HttpContext().set(MAN_TU_HIEN_LOI, true);

  list(query: PageQuery): Observable<PagedList<YieldPeriod>> {
    return this.http
      .get<ApiResult<PagedList<YieldPeriodDto>>>(BASE, { params: listParams(query, OPTIONS) })
      .pipe(
        timeout(TIMEOUT_MAC_DINH),
        map(unwrapData),
        map((page) => ({ ...page, items: page.items.map(mapYieldPeriod) })),
      );
  }

  /** §3: cùng bộ lọc với danh sách, không phân trang, không sắp xếp. */
  summary(query: PageQuery): Observable<YieldSummary> {
    return this.http
      .get<ApiResult<YieldSummaryDto>>(`${BASE}/summary`, {
        params: listParams(query, OPTIONS, true),
        context: this.ctx,
      })
      .pipe(timeout(TIMEOUT_MAC_DINH), map(unwrapData), map(mapYieldSummary));
  }

  get(id: string): Observable<YieldPeriod> {
    return this.http
      .get<ApiResult<YieldPeriodDto>>(`${BASE}/${id}`)
      .pipe(timeout(TIMEOUT_MAC_DINH), map(unwrapData), map(mapYieldPeriod));
  }

  /** §5: mọi nông hộ có vườn trong mùa vụ của kỳ (kể cả hộ chưa nhập); tham số `page`, `pageSize`, `searchText` (tên nông hộ). */
  entries(id: string, query: PageQuery): Observable<PagedList<YieldEntry>> {
    let params = new HttpParams().set('page', query.page).set('pageSize', query.pageSize);
    if (query.searchText) params = params.set('searchText', query.searchText);
    return this.http
      .get<ApiResult<PagedList<YieldEntryDto>>>(`${BASE}/${id}/entries`, { params })
      .pipe(
        timeout(TIMEOUT_MAC_DINH),
        map(unwrapData),
        map((page) => ({ ...page, items: page.items.map(mapYieldEntry) })),
      );
  }

  /** §6: `201 { id }`. */
  create(payload: YieldPeriodPayload): Observable<{ readonly id: string }> {
    return this.http
      .post<ApiResult<{ id: string }>>(BASE, payload, { context: this.ctx })
      .pipe(timeout(TIMEOUT_MAC_DINH), map(unwrapData));
  }

  /** §7: thân mang `version` từ lần `GET` gần nhất; lệch thì 409. */
  update(id: string, payload: YieldPeriodPayload): Observable<void> {
    return this.http.put<ApiResult<null>>(`${BASE}/${id}`, payload, { context: this.ctx }).pipe(
      timeout(TIMEOUT_MAC_DINH),
      map(() => undefined),
    );
  }

  /** §8: đóng kỳ Chưa diễn ra hay Đang diễn ra; không mở lại. */
  close(id: string, version: string): Observable<void> {
    return this.http
      .post<ApiResult<null>>(`${BASE}/${id}/close`, { version }, { context: this.ctx })
      .pipe(
        timeout(TIMEOUT_MAC_DINH),
        map(() => undefined),
      );
  }

  /** §9: tạo hoặc GHI ĐÈ số dự báo của một nông hộ trong kỳ; `quantity` ≥ 0, tối đa 4 chữ số thập phân. */
  saveEntry(id: string, householdId: string, quantity: number): Observable<void> {
    return this.http
      .put<ApiResult<null>>(
        `${BASE}/${id}/entries/${householdId}`,
        { quantity },
        { context: this.ctx },
      )
      .pipe(
        timeout(TIMEOUT_MAC_DINH),
        map(() => undefined),
      );
  }
}
