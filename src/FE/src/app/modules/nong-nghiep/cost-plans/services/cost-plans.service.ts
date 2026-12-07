import { HttpClient, HttpContext, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, map, timeout } from 'rxjs';

import { ApiResult, MAN_TU_HIEN_LOI } from '../../../../core/http/api-result.model';
import type { PagedList, PageQuery } from '../../../../core/http/paged.model';
import { TIMEOUT_MAC_DINH } from '../../../../core/http/timeout';
import { unwrapData } from '../../../../core/http/unwrap';
import { nongNghiepApiPath } from '../../shared/models/nong-nghiep-resources';
import { listParams } from '../../shared/services/list-params';
import type { CostLineDto, CostPlanDto, CostPlanSummaryDto } from '../models/cost-plan.dto';
import type { CostLine, CostLineKind, CostPlan, CostPlanSummary } from '../models/cost-plan.model';

const BASE = nongNghiepApiPath('cost-plans');
/** Mặc định sắp xếp mới nhất trước (card §2: màn gửi `sortDescending=true`). */
const OPTIONS = { defaultSort: { sortBy: 'startDate', descending: true } } as const;
const KIND: Readonly<Record<string, CostLineKind>> = { LABOR: 'labor', MATERIAL: 'material' };

export function mapCostPlan(dto: CostPlanDto): CostPlan {
  return {
    id: dto.id,
    name: dto.name,
    seasonId: dto.seasonId,
    seasonName: dto.seasonName,
    productionGroupId: dto.productionGroupId,
    productionGroupName: dto.productionGroupName,
    startDate: dto.startDate,
    expectedEndDate: dto.expectedEndDate,
    totalEstimate: dto.totalEstimate,
    laborEstimate: dto.laborEstimate,
    materialEstimate: dto.materialEstimate,
    missingPriceItemCount: dto.missingPriceItemCount,
    missingLaborRateCount: dto.missingLaborRateCount,
    householdCount: dto.householdCount,
    plotCount: dto.plotCount,
    areaHa: dto.areaHa,
  };
}

export function mapCostLine(dto: CostLineDto): CostLine {
  return {
    id: dto.id,
    taskName: dto.taskName,
    plotName: dto.plotName,
    householdName: dto.householdName,
    kind: KIND[dto.kind] ?? 'material',
    quantity: dto.quantity,
    amount: dto.amount,
    missingPrice: dto.missingPrice,
  };
}

/**
 * Card Kế hoạch chi phí (`cost-plans.md`, `Status: DRAFT`): CHỈ ĐỌC — danh sách, dải tổng, chi tiết và các dòng dự toán; không
 * tạo, sửa, xoá. Quyền xem RIÊNG (`nong-nghiep.cost-plans.read`). `list`, `get`, `lines` KHÔNG mang `MAN_TU_HIEN_LOI` (hộp lỗi của
 * interceptor là chỗ hiện lần tải hỏng, K12); dải tổng mang cờ vì lỗi vào dải. Mỗi lời gọi có timeout (F42).
 */
@Injectable({ providedIn: 'root' })
export class CostPlansService {
  private readonly http = inject(HttpClient);
  private readonly ctx = new HttpContext().set(MAN_TU_HIEN_LOI, true);

  list(query: PageQuery): Observable<PagedList<CostPlan>> {
    return this.http
      .get<ApiResult<PagedList<CostPlanDto>>>(BASE, { params: listParams(query, OPTIONS) })
      .pipe(
        timeout(TIMEOUT_MAC_DINH),
        map(unwrapData),
        map((page) => ({ ...page, items: page.items.map(mapCostPlan) })),
      );
  }

  /** §3: cùng bộ lọc với danh sách, không phân trang, không sắp xếp. */
  summary(query: PageQuery): Observable<CostPlanSummary> {
    return this.http
      .get<ApiResult<CostPlanSummaryDto>>(`${BASE}/summary`, {
        params: listParams(query, OPTIONS, true),
        context: this.ctx,
      })
      .pipe(timeout(TIMEOUT_MAC_DINH), map(unwrapData));
  }

  get(id: string): Observable<CostPlan> {
    return this.http
      .get<ApiResult<CostPlanDto>>(`${BASE}/${id}`)
      .pipe(timeout(TIMEOUT_MAC_DINH), map(unwrapData), map(mapCostPlan));
  }

  /** §5: các dòng dự toán, phân trang phía máy chủ; `kind` lọc nhân công hay vật tư (rỗng là tất cả). */
  lines(id: string, query: PageQuery): Observable<PagedList<CostLine>> {
    let params = new HttpParams().set('page', query.page).set('pageSize', query.pageSize);
    if (query.sortBy) {
      params = params.set('sortBy', query.sortBy);
      if (query.sortDescending) params = params.set('sortDescending', true);
    }
    if (query.searchText) params = params.set('searchText', query.searchText);
    const kind = query.filters?.['kind'];
    if (kind) params = params.set('kind', kind);
    return this.http.get<ApiResult<PagedList<CostLineDto>>>(`${BASE}/${id}/lines`, { params }).pipe(
      timeout(TIMEOUT_MAC_DINH),
      map(unwrapData),
      map((page) => ({ ...page, items: page.items.map(mapCostLine) })),
    );
  }
}
