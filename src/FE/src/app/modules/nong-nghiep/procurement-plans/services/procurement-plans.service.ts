import { HttpClient, HttpContext, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, map, timeout } from 'rxjs';

import { ApiResult, MAN_TU_HIEN_LOI } from '../../../../core/http/api-result.model';
import type { PagedList, PageQuery } from '../../../../core/http/paged.model';
import { TIMEOUT_MAC_DINH } from '../../../../core/http/timeout';
import { unwrapData } from '../../../../core/http/unwrap';
import { nongNghiepApiPath } from '../../shared/models/nong-nghiep-resources';
import { listParams } from '../../shared/services/list-params';
import type { ProcurementPlanDto, ProcurementPlanPayload } from '../models/procurement-plan.dto';
import type { ProcurementPlan, ProcurementUserChoice } from '../models/procurement-plan.model';
import { mapProcurementPlan } from './procurement-plans.mapper';

const BASE = nongNghiepApiPath('procurement-plans');
/** Trạng thái lặp (card §2); mặc định ngày bắt đầu giảm dần. */
const OPTIONS = {
  multi: ['status'],
  defaultSort: { sortBy: 'startDate', descending: true },
} as const;

/** Đường dẫn tra cứu nhân viên của module (card `staff-options.md`) — đường dẫn ngắn, interceptor ghép base (F19). */
const STAFF_OPTIONS = '/nong-nghiep/staff-options';

/** Một dòng của `staff-options`: chỉ id và tên, đủ để hiện và gửi lại id. */
interface StaffOptionDto {
  readonly userId: string;
  readonly userName: string;
  readonly fullName: string;
}

/**
 * Card Kế hoạch thu mua (`procurement-plans.md`, `Status: DRAFT`): danh sách, chi tiết, Thêm, Sửa (chỉ Khởi tạo), Sửa ghi chú (mọi
 * trạng thái), Chốt, Hoàn thành, Xoá. `list`, `get` KHÔNG mang `MAN_TU_HIEN_LOI` (hộp lỗi của interceptor là chỗ hiện lần tải hỏng);
 * mọi lệnh ghi và ô *Người phụ trách* mang cờ vì lỗi vào ô hay hộp của màn (F43). Ghi không retry (F52); mỗi lời gọi có timeout
 * (F42). Phạm vi nông hộ do máy chủ quyết (hộ chỉ đọc kế hoạch nhóm mình). Xuất tệp đi qua `CatalogApiService.export`.
 */
@Injectable({ providedIn: 'root' })
export class ProcurementPlansService {
  private readonly http = inject(HttpClient);
  private readonly ctx = new HttpContext().set(MAN_TU_HIEN_LOI, true);

  list(query: PageQuery): Observable<PagedList<ProcurementPlan>> {
    return this.http
      .get<ApiResult<PagedList<ProcurementPlanDto>>>(BASE, { params: listParams(query, OPTIONS) })
      .pipe(
        timeout(TIMEOUT_MAC_DINH),
        map(unwrapData),
        map((page) => ({ ...page, items: page.items.map(mapProcurementPlan) })),
      );
  }

  get(id: string): Observable<ProcurementPlan> {
    return this.http
      .get<ApiResult<ProcurementPlanDto>>(`${BASE}/${id}`)
      .pipe(timeout(TIMEOUT_MAC_DINH), map(unwrapData), map(mapProcurementPlan));
  }

  /** §4: `201 { id }`; kế hoạch mới `CREATED`, tên do máy chủ sinh. */
  create(payload: ProcurementPlanPayload): Observable<{ readonly id: string }> {
    return this.http
      .post<ApiResult<{ id: string }>>(BASE, payload, { context: this.ctx })
      .pipe(timeout(TIMEOUT_MAC_DINH), map(unwrapData));
  }

  /** §5: thân mang `version` và TOÀN BỘ danh sách đợt; chỉ kế hoạch `CREATED`. */
  update(id: string, payload: ProcurementPlanPayload): Observable<void> {
    return this.http.put<ApiResult<null>>(`${BASE}/${id}`, payload, { context: this.ctx }).pipe(
      timeout(TIMEOUT_MAC_DINH),
      map(() => undefined),
    );
  }

  /** §6: sửa ghi chú ở mọi trạng thái; rỗng là xoá. */
  updateNote(id: string, note: string, version: string): Observable<void> {
    return this.http
      .put<ApiResult<null>>(`${BASE}/${id}/note`, { note, version }, { context: this.ctx })
      .pipe(
        timeout(TIMEOUT_MAC_DINH),
        map(() => undefined),
      );
  }

  /** §7: `CREATED` → `IN_PROGRESS`, cần ít nhất một đợt. */
  confirm(id: string, version: string): Observable<void> {
    return this.command(id, 'confirm', version);
  }

  /** §8: `IN_PROGRESS` → `COMPLETED`; kế hoạch không nhận phiếu thu mua mới. */
  complete(id: string, version: string): Observable<void> {
    return this.command(id, 'complete', version);
  }

  /** §9: xoá mềm kế hoạch và các đợt; đã có phiếu thu mua thì 422 `IN_USE`. */
  delete(id: string): Observable<void> {
    return this.http.delete<ApiResult<null>>(`${BASE}/${id}`, { context: this.ctx }).pipe(
      timeout(TIMEOUT_MAC_DINH),
      map(() => undefined),
    );
  }

  /**
   * Ô *Người phụ trách*: nhân viên Hoạt động của đơn vị qua `GET /nong-nghiep/staff-options?search=` (card `staff-options.md`),
   * tìm trên máy chủ, tối đa 20 dòng. Cổng là Thêm hoặc Sửa của màn, KHÔNG đòi `core.user.read`; tài khoản liên kết nông hộ nhận
   * mảng rỗng.
   */
  users(search: string): Observable<readonly ProcurementUserChoice[]> {
    let params = new HttpParams();
    if (search !== '') params = params.set('search', search);
    return this.http
      .get<ApiResult<StaffOptionDto[]>>(STAFF_OPTIONS, { params, context: this.ctx })
      .pipe(
        timeout(TIMEOUT_MAC_DINH),
        map(unwrapData),
        map((items) =>
          items.map((u) => ({ id: u.userId, userName: u.userName, fullName: u.fullName })),
        ),
      );
  }

  private command(id: string, name: 'confirm' | 'complete', version: string): Observable<void> {
    return this.http
      .post<ApiResult<null>>(`${BASE}/${id}/${name}`, { version }, { context: this.ctx })
      .pipe(
        timeout(TIMEOUT_MAC_DINH),
        map(() => undefined),
      );
  }
}
