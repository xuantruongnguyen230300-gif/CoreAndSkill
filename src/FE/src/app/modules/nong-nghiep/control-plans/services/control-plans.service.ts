import { HttpClient, HttpContext, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { EMPTY, Observable, expand, map, reduce, timeout } from 'rxjs';

import { ApiResult, MAN_TU_HIEN_LOI } from '../../../../core/http/api-result.model';
import type { PagedList, PageQuery } from '../../../../core/http/paged.model';
import { TIMEOUT_MAC_DINH } from '../../../../core/http/timeout';
import { unwrapData } from '../../../../core/http/unwrap';
import { HouseholdsService } from '../../households/services/households.service';
import { nongNghiepApiPath } from '../../shared/models/nong-nghiep-resources';
import { listParams } from '../../shared/services/list-params';
import type {
  ControlPlanDto,
  ControlPlanPayload,
  StaffOptionDto,
} from '../models/control-plan.dto';
import type { ControlPlan, HouseholdOption, StaffOption } from '../models/control-plan.model';
import { mapControlPlan, mapHouseholdOption, mapStaffOption } from './control-plans.mapper';

const BASE = nongNghiepApiPath('control-plans');
/** Endpoint của module, không thuộc một tài nguyên nào của bảng khoá: đường dẫn ngắn, interceptor ghép base (F19). */
const STAFF_BASE = '/nong-nghiep/staff-options';
/** Mặc định sắp kế hoạch mới nhất trước (card §2: `startDate`). Trạng thái nhiều giá trị là tham số lặp. */
const OPTIONS = {
  multi: ['status'],
  defaultSort: { sortBy: 'startDate', descending: true },
} as const;
const HOUSEHOLD_PAGE_SIZE = 100;
const HOUSEHOLD_MAX_PAGES = 30;

/**
 * Card Kế hoạch kiểm soát nội bộ (`control-plans.md`, `Status: DRAFT`): CRUD, Chốt, Hủy, và hai ô chọn — nhân viên phụ trách
 * qua `staff-options.md` (KHÔNG gọi `/core/users`, tìm trên máy chủ, tối đa 20 dòng) và nông hộ qua màn Nông hộ. `list`, `get`
 * KHÔNG mang `MAN_TU_HIEN_LOI` — hộp lỗi của interceptor là chỗ hiện lần tải hỏng; mọi lệnh ghi và hai ô chọn mang cờ vì lỗi
 * vào ô hay hộp của màn (F43). Ghi không retry (F52); mỗi lời gọi có timeout (F42).
 */
@Injectable({ providedIn: 'root' })
export class ControlPlansService {
  private readonly http = inject(HttpClient);
  private readonly households = inject(HouseholdsService);
  private readonly ctx = new HttpContext().set(MAN_TU_HIEN_LOI, true);

  list(query: PageQuery): Observable<PagedList<ControlPlan>> {
    return this.http
      .get<ApiResult<PagedList<ControlPlanDto>>>(BASE, { params: listParams(query, OPTIONS) })
      .pipe(
        timeout(TIMEOUT_MAC_DINH),
        map(unwrapData),
        map((page) => ({ ...page, items: page.items.map(mapControlPlan) })),
      );
  }

  get(id: string): Observable<ControlPlan> {
    return this.http
      .get<ApiResult<ControlPlanDto>>(`${BASE}/${id}`)
      .pipe(timeout(TIMEOUT_MAC_DINH), map(unwrapData), map(mapControlPlan));
  }

  create(payload: ControlPlanPayload): Observable<unknown> {
    return this.http
      .post<ApiResult<unknown>>(BASE, payload, { context: this.ctx })
      .pipe(timeout(TIMEOUT_MAC_DINH), map(unwrapData));
  }

  update(id: string, payload: ControlPlanPayload): Observable<void> {
    return this.http.put<ApiResult<null>>(`${BASE}/${id}`, payload, { context: this.ctx }).pipe(
      timeout(TIMEOUT_MAC_DINH),
      map(() => undefined),
    );
  }

  delete(id: string): Observable<void> {
    return this.http.delete<ApiResult<null>>(`${BASE}/${id}`, { context: this.ctx }).pipe(
      timeout(TIMEOUT_MAC_DINH),
      map(() => undefined),
    );
  }

  /** §6: chốt kế hoạch Mới — sinh một phiếu mỗi nông hộ. Thân `{ version }`. */
  lock(id: string, version: string): Observable<void> {
    return this.transition(id, 'lock', version);
  }

  /** §7: hủy kế hoạch (Mới, Chờ đánh giá, Đang đánh giá); không hoàn tác. */
  cancel(id: string, version: string): Observable<void> {
    return this.transition(id, 'cancel', version);
  }

  /** `staff-options.md` §1: tìm trên máy chủ theo chữ (`search`, ≤ 100 ký tự), tối đa 20 dòng; `data` là mảng trần. */
  staffOptions(search: string): Observable<readonly StaffOption[]> {
    let params = new HttpParams();
    if (search.trim() !== '') params = params.set('search', search.trim().slice(0, 100));
    return this.http
      .get<ApiResult<readonly StaffOptionDto[]>>(STAFF_BASE, { params, context: this.ctx })
      .pipe(
        timeout(TIMEOUT_MAC_DINH),
        map(unwrapData),
        map((rows) => rows.map(mapStaffOption)),
      );
  }

  /** Nông hộ Hoạt động của đơn vị cho hộp chọn, đọc hết các trang của `GET /nong-nghiep/households`. */
  householdOptions(): Observable<readonly HouseholdOption[]> {
    const page = (n: number): Observable<PagedList<ReturnType<typeof mapHouseholdOption>>> =>
      this.households
        .list({
          page: n,
          pageSize: HOUSEHOLD_PAGE_SIZE,
          sortBy: 'code',
          filters: { isActive: 'true' },
        })
        .pipe(map((p) => ({ ...p, items: p.items.map(mapHouseholdOption) })));
    return page(1).pipe(
      expand((p) =>
        p.page * p.pageSize < p.totalCount && p.page < HOUSEHOLD_MAX_PAGES
          ? page(p.page + 1)
          : EMPTY,
      ),
      reduce((all, p) => [...all, ...p.items], [] as readonly HouseholdOption[]),
    );
  }

  private transition(id: string, verb: 'lock' | 'cancel', version: string): Observable<void> {
    return this.http
      .post<ApiResult<null>>(`${BASE}/${id}/${verb}`, { version }, { context: this.ctx })
      .pipe(
        timeout(TIMEOUT_MAC_DINH),
        map(() => undefined),
      );
  }
}
