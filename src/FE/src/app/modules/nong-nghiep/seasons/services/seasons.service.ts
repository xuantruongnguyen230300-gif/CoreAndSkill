import { HttpClient, HttpContext, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, map, timeout } from 'rxjs';

import { ApiResult, MAN_TU_HIEN_LOI } from '../../../../core/http/api-result.model';
import type { PagedList, PageQuery } from '../../../../core/http/paged.model';
import { TIMEOUT_MAC_DINH } from '../../../../core/http/timeout';
import { unwrapData } from '../../../../core/http/unwrap';
import type { PlotChoiceDto } from '../../shared/models/plot-choice.dto';
import {
  PLOT_CHOICE_PAGE_SIZE,
  type PlotChoice,
  type PlotChoiceQuery,
} from '../../shared/models/plot-choice.model';
import { nongNghiepApiPath } from '../../shared/models/nong-nghiep-resources';
import { listParams } from '../../shared/services/list-params';
import { mapPlotChoice } from '../../shared/services/plot-choice.mapper';
import type {
  LaunchPreviewDto,
  LaunchResultDto,
  SeasonDto,
  SeasonPayload,
  SeasonSummaryDto,
} from '../models/season.dto';
import type { LaunchPreview, LaunchResult, Season, SeasonSummary } from '../models/season.model';
import { mapLaunchPreview, mapLaunchResult, mapSeason, mapSeasonSummary } from './seasons.mapper';

const BASE = nongNghiepApiPath('seasons');
/** Tham số lặp của bộ lọc Trạng thái; mặc định sắp xếp mới nhất trước (spec màn 55). */
const OPTIONS = {
  multi: ['status'],
  defaultSort: { sortBy: 'startDate', descending: true },
} as const;

/**
 * Card Mùa vụ (`seasons.md`, `Status: DRAFT`): CRUD, dải tổng, hộp chọn vườn, xem trước khởi chạy và ba lệnh chuyển trạng thái.
 * KHÔNG xoá (`P2-Q54`: bản đầu chỉ Huỷ), KHÔNG nhập tệp, KHÔNG xuất. `list`, `get` KHÔNG mang `MAN_TU_HIEN_LOI` — hộp lỗi của
 * interceptor là chỗ hiện lần tải hỏng (K12); dải tổng, hộp chọn vườn, xem trước và mọi lệnh ghi mang cờ vì lỗi vào dải, hộp hay
 * ô của màn (F43). Ghi không retry (F52); mỗi lời gọi có timeout (F42).
 */
@Injectable({ providedIn: 'root' })
export class SeasonsService {
  private readonly http = inject(HttpClient);
  private readonly ctx = new HttpContext().set(MAN_TU_HIEN_LOI, true);

  list(query: PageQuery): Observable<PagedList<Season>> {
    return this.http
      .get<ApiResult<PagedList<SeasonDto>>>(BASE, { params: listParams(query, OPTIONS) })
      .pipe(
        timeout(TIMEOUT_MAC_DINH),
        map(unwrapData),
        map((page) => ({ ...page, items: page.items.map(mapSeason) })),
      );
  }

  /** §3: cùng bộ lọc với danh sách, không phân trang, không sắp xếp. */
  summary(query: PageQuery): Observable<SeasonSummary> {
    return this.http
      .get<ApiResult<SeasonSummaryDto>>(`${BASE}/summary`, {
        params: listParams(query, OPTIONS, true),
        context: this.ctx,
      })
      .pipe(timeout(TIMEOUT_MAC_DINH), map(unwrapData), map(mapSeasonSummary));
  }

  get(id: string): Observable<Season> {
    return this.http
      .get<ApiResult<SeasonDto>>(`${BASE}/${id}`)
      .pipe(timeout(TIMEOUT_MAC_DINH), map(unwrapData), map(mapSeason));
  }

  /** §5: `201 { id }`; kèm `launch = true` thì Thêm rồi Khởi chạy trong một giao dịch. */
  create(payload: SeasonPayload): Observable<{ readonly id: string }> {
    return this.http
      .post<ApiResult<{ id: string }>>(BASE, payload, { context: this.ctx })
      .pipe(timeout(TIMEOUT_MAC_DINH), map(unwrapData));
  }

  /** §6: `payload` mang `version` từ lần `GET` gần nhất; lệch thì 409, không ghi gì. */
  update(id: string, payload: SeasonPayload): Observable<void> {
    return this.http.put<ApiResult<null>>(`${BASE}/${id}`, payload, { context: this.ctx }).pipe(
      timeout(TIMEOUT_MAC_DINH),
      map(() => undefined),
    );
  }

  /** §7: thay TOÀN BỘ tập vườn của mùa vụ `CREATED`. */
  assignPlots(id: string, plotIds: readonly string[], version: string): Observable<void> {
    return this.http
      .put<ApiResult<null>>(`${BASE}/${id}/plots`, { plotIds, version }, { context: this.ctx })
      .pipe(
        timeout(TIMEOUT_MAC_DINH),
        map(() => undefined),
      );
  }

  /** §8: nguồn của hộp chọn nhiều vườn (C7); `seasonId` — mùa vụ đang sửa, không tính là "đang giữ" vườn. */
  plotOptions(
    productionGroupId: string,
    window: {
      readonly seasonId: string | null;
      readonly startDate: string | null;
      readonly endDate: string | null;
    },
    query: PlotChoiceQuery,
  ): Observable<PagedList<PlotChoice>> {
    let params = new HttpParams()
      .set('productionGroupId', productionGroupId)
      .set('selectable', query.selectable)
      .set('page', query.page)
      .set('pageSize', Math.min(query.pageSize, PLOT_CHOICE_PAGE_SIZE));
    if (window.seasonId) params = params.set('seasonId', window.seasonId);
    if (window.startDate && window.endDate) {
      params = params.set('startDate', window.startDate).set('endDate', window.endDate);
    }
    if (query.search.trim() !== '') params = params.set('searchText', query.search.trim());
    return this.http
      .get<ApiResult<PagedList<PlotChoiceDto>>>(`${BASE}/plot-options`, {
        params,
        context: this.ctx,
      })
      .pipe(
        timeout(TIMEOUT_MAC_DINH),
        map(unwrapData),
        map((page) => ({ ...page, items: page.items.map(mapPlotChoice) })),
      );
  }

  /** §9: không ghi gì; số trong hộp Khởi chạy do máy chủ tính. */
  launchPreview(id: string): Observable<LaunchPreview> {
    return this.http
      .get<ApiResult<LaunchPreviewDto>>(`${BASE}/${id}/launch-preview`, { context: this.ctx })
      .pipe(timeout(TIMEOUT_MAC_DINH), map(unwrapData), map(mapLaunchPreview));
  }

  /** §10: MỘT giao dịch — đổi trạng thái, sinh công việc, sinh hai kế hoạch. */
  launch(id: string, version: string): Observable<LaunchResult> {
    return this.http
      .post<ApiResult<LaunchResultDto>>(`${BASE}/${id}/launch`, { version }, { context: this.ctx })
      .pipe(timeout(TIMEOUT_MAC_DINH), map(unwrapData), map(mapLaunchResult));
  }

  complete(id: string, version: string): Observable<void> {
    return this.http
      .post<ApiResult<null>>(`${BASE}/${id}/complete`, { version }, { context: this.ctx })
      .pipe(
        timeout(TIMEOUT_MAC_DINH),
        map(() => undefined),
      );
  }

  cancel(id: string, reason: string, version: string): Observable<void> {
    return this.http
      .post<ApiResult<null>>(`${BASE}/${id}/cancel`, { reason, version }, { context: this.ctx })
      .pipe(
        timeout(TIMEOUT_MAC_DINH),
        map(() => undefined),
      );
  }
}
