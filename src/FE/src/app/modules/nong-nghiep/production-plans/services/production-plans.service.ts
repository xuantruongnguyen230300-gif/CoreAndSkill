import { HttpClient, HttpContext } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, map, timeout } from 'rxjs';

import { ApiResult, MAN_TU_HIEN_LOI } from '../../../../core/http/api-result.model';
import type { PagedList, PageQuery } from '../../../../core/http/paged.model';
import { TIMEOUT_MAC_DINH } from '../../../../core/http/timeout';
import { unwrapData } from '../../../../core/http/unwrap';
import { mapProductionProcess } from '../../production-processes/services/production-processes.mapper';
import { nongNghiepApiPath } from '../../shared/models/nong-nghiep-resources';
import { listParams } from '../../shared/services/list-params';
import { mapPlotChoice } from '../../shared/services/plot-choice.mapper';
import type { ProductionPlanDto, ProductionPlanSummaryDto } from '../models/production-plan.dto';
import type { ProductionPlan, ProductionPlanSummary } from '../models/production-plan.model';

const BASE = nongNghiepApiPath('production-plans');
/** Mặc định sắp xếp mới nhất trước (card §1: màn gửi `sortDescending=true`). */
const OPTIONS = { defaultSort: { sortBy: 'startDate', descending: true } } as const;

export function mapProductionPlan(dto: ProductionPlanDto): ProductionPlan {
  return {
    id: dto.id,
    name: dto.name,
    seasonId: dto.seasonId,
    seasonName: dto.seasonName,
    productionGroupId: dto.productionGroupId,
    productionGroupName: dto.productionGroupName,
    processId: dto.processId,
    processName: dto.processName,
    processVersionNo: dto.processVersionNo,
    startDate: dto.startDate,
    expectedEndDate: dto.expectedEndDate,
    householdCount: dto.householdCount,
    plotCount: dto.plotCount,
    areaHa: dto.areaHa,
    expectedYield: dto.expectedYield,
    yieldUnit: dto.yieldUnit,
    process: dto.process ? mapProductionProcess(dto.process) : null,
    plots: (dto.plots ?? []).map(mapPlotChoice),
    taskDates: new Map(
      (dto.taskDates ?? []).map((d) => [
        d.taskId,
        { from: d.plannedStartDate, to: d.plannedEndDate },
      ]),
    ),
  };
}

/**
 * Card Kế hoạch sản xuất (`production-plans.md`, `Status: DRAFT`): CHỈ ĐỌC — danh sách, dải tổng, chi tiết; không tạo, sửa, xoá
 * (`KHSX-BR-03`). `list`, `get` KHÔNG mang `MAN_TU_HIEN_LOI` (hộp lỗi của interceptor là chỗ hiện lần tải hỏng, K12); dải tổng
 * mang cờ vì lỗi vào dải. Mỗi lời gọi có timeout (F42).
 */
@Injectable({ providedIn: 'root' })
export class ProductionPlansService {
  private readonly http = inject(HttpClient);
  private readonly ctx = new HttpContext().set(MAN_TU_HIEN_LOI, true);

  list(query: PageQuery): Observable<PagedList<ProductionPlan>> {
    return this.http
      .get<ApiResult<PagedList<ProductionPlanDto>>>(BASE, { params: listParams(query, OPTIONS) })
      .pipe(
        timeout(TIMEOUT_MAC_DINH),
        map(unwrapData),
        map((page) => ({ ...page, items: page.items.map(mapProductionPlan) })),
      );
  }

  /** §2: cùng bộ lọc với danh sách, không phân trang, không sắp xếp. */
  summary(query: PageQuery): Observable<ProductionPlanSummary> {
    return this.http
      .get<ApiResult<ProductionPlanSummaryDto>>(`${BASE}/summary`, {
        params: listParams(query, OPTIONS, true),
        context: this.ctx,
      })
      .pipe(timeout(TIMEOUT_MAC_DINH), map(unwrapData));
  }

  get(id: string): Observable<ProductionPlan> {
    return this.http
      .get<ApiResult<ProductionPlanDto>>(`${BASE}/${id}`)
      .pipe(timeout(TIMEOUT_MAC_DINH), map(unwrapData), map(mapProductionPlan));
  }
}
