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
  AssessmentDto,
  AssessmentPayload,
  AssessmentRowDto,
  AssessmentSummaryDto,
} from '../models/control-assessment.dto';
import type {
  Assessment,
  AssessmentRow,
  AssessmentSummary,
} from '../models/control-assessment.model';
import {
  mapAssessment,
  mapAssessmentRow,
  mapAssessmentSummary,
} from './control-assessments.mapper';

const BASE = nongNghiepApiPath('control-assessments');

/**
 * Card Phiếu đánh giá (`control-assessments.md`, `Status: DRAFT`): danh sách theo kế hoạch, chi tiết, thẻ kết quả, và ba lệnh —
 * Bắt đầu, Lưu nháp, Hoàn thành. `GET` luôn KHÔNG ghi: chỉ lệnh `start` đổi Chưa làm → Đang làm (`DG-AC-02.1b`). `list`, `get`
 * KHÔNG mang `MAN_TU_HIEN_LOI` (hộp lỗi của interceptor là chỗ hiện lần tải hỏng); thẻ kết quả và ba lệnh ghi mang cờ vì lỗi vào
 * khối hay trang của màn (F43). Ghi không retry (F52); mỗi lời gọi có timeout (F42).
 */
@Injectable({ providedIn: 'root' })
export class ControlAssessmentsService {
  private readonly http = inject(HttpClient);
  private readonly ctx = new HttpContext().set(MAN_TU_HIEN_LOI, true);

  /** §1: phiếu của MỘT kế hoạch (`controlPlanId`); sắp mặc định theo mã nông hộ. */
  listByPlan(planId: string, query: PageQuery): Observable<PagedList<AssessmentRow>> {
    const params = listParams({ ...query, filters: { ...query.filters, controlPlanId: planId } });
    return this.http.get<ApiResult<PagedList<AssessmentRowDto>>>(BASE, { params }).pipe(
      timeout(TIMEOUT_MAC_DINH),
      map(unwrapData),
      map((page) => ({ ...page, items: page.items.map(mapAssessmentRow) })),
    );
  }

  get(id: string): Observable<Assessment> {
    return this.http
      .get<ApiResult<AssessmentDto>>(`${BASE}/${id}`)
      .pipe(timeout(TIMEOUT_MAC_DINH), map(unwrapData), map(mapAssessment));
  }

  /** §3: ba thẻ, số theo phạm vi người xem; `controlPlanId` bắt buộc. */
  summary(planId: string): Observable<AssessmentSummary> {
    return this.http
      .get<ApiResult<AssessmentSummaryDto>>(`${BASE}/summary`, {
        params: new HttpParams().set('controlPlanId', planId),
        context: this.ctx,
      })
      .pipe(timeout(TIMEOUT_MAC_DINH), map(unwrapData), map(mapAssessmentSummary));
  }

  /** §4: bắt đầu phiếu — dựng bản chụp câu hỏi. Không thân. Phiếu đã `IN_PROGRESS` thì máy chủ không làm gì. */
  start(id: string): Observable<void> {
    return this.http.post<ApiResult<null>>(`${BASE}/${id}/start`, null, { context: this.ctx }).pipe(
      timeout(TIMEOUT_MAC_DINH),
      map(() => undefined),
    );
  }

  /** §5: lưu nháp — ghi đè câu có trong `answers`, thay ghi chú phiếu. */
  saveDraft(id: string, payload: AssessmentPayload): Observable<void> {
    return this.http.put<ApiResult<null>>(`${BASE}/${id}`, payload, { context: this.ctx }).pipe(
      timeout(TIMEOUT_MAC_DINH),
      map(() => undefined),
    );
  }

  /** §6: lưu rồi hoàn thành trong một giao dịch; còn câu chưa trả lời thì 400 kèm `Answers[<questionId>]`. */
  complete(id: string, payload: AssessmentPayload): Observable<void> {
    return this.http
      .post<ApiResult<null>>(`${BASE}/${id}/complete`, payload, { context: this.ctx })
      .pipe(
        timeout(TIMEOUT_MAC_DINH),
        map(() => undefined),
      );
  }
}
