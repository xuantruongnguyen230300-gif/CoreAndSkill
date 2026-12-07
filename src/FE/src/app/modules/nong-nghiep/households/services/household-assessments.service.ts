import { HttpClient, HttpContext, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, map, timeout } from 'rxjs';

import { ApiResult, MAN_TU_HIEN_LOI } from '../../../../core/http/api-result.model';
import type { PagedList } from '../../../../core/http/paged.model';
import { TIMEOUT_MAC_DINH } from '../../../../core/http/timeout';
import { unwrapData } from '../../../../core/http/unwrap';
import type { HouseholdAssessmentDto } from '../models/household-assessment.dto';
import type { HouseholdAssessment } from '../models/household-assessment.model';

/**
 * Các lần đánh giá của một nông hộ — KHÔNG có endpoint riêng (card `home.md`, *Ghi chú cho FE*): dùng danh sách phiếu của card
 * `control-assessments.md` §1 với `householdId`, chỉ phiếu `COMPLETED`, sắp `completedAt` giảm dần. Đường dẫn ngắn: interceptor
 * ghép base (luật F19). Mang `MAN_TU_HIEN_LOI`: lỗi hiện trong section kèm "Thử lại", không mở hộp chồng. Có timeout (F42).
 */
@Injectable({ providedIn: 'root' })
export class HouseholdAssessmentsService {
  private readonly http = inject(HttpClient);
  private readonly ctx = new HttpContext().set(MAN_TU_HIEN_LOI, true);

  list(
    householdId: string,
    page: number,
    pageSize: number,
  ): Observable<PagedList<HouseholdAssessment>> {
    const params = new HttpParams()
      .set('householdId', householdId)
      .set('status', 'COMPLETED')
      .set('sortBy', 'completedAt')
      .set('sortDescending', 'true')
      .set('page', page)
      .set('pageSize', pageSize);
    return this.http
      .get<ApiResult<PagedList<HouseholdAssessmentDto>>>('/nong-nghiep/control-assessments', {
        params,
        context: this.ctx,
      })
      .pipe(
        timeout(TIMEOUT_MAC_DINH),
        map(unwrapData),
        map((p) => ({ ...p, items: p.items.map(mapAssessment) })),
      );
  }
}

function mapAssessment(dto: HouseholdAssessmentDto): HouseholdAssessment {
  return {
    id: dto.id,
    controlPlanId: dto.controlPlanId,
    controlPlanName: dto.controlPlanName,
    completedAt: dto.completedAt,
    scorePercent: dto.scorePercent,
    passed: dto.passed,
  };
}
