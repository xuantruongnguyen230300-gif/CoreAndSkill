import { HttpClient, HttpContext, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, map, timeout } from 'rxjs';

import { ApiResult, MAN_TU_HIEN_LOI } from '../../../../core/http/api-result.model';
import type { PagedList, PageQuery } from '../../../../core/http/paged.model';
import { TIMEOUT_MAC_DINH } from '../../../../core/http/timeout';
import { unwrapData } from '../../../../core/http/unwrap';
import { nongNghiepApiPath } from '../../shared/models/nong-nghiep-resources';
import { listParams } from '../../shared/services/list-params';
import type { WarehouseDto } from '../../shared/stock/models/stock.dto';
import type { UserChoice, Warehouse } from '../models/warehouse.model';
import { WAREHOUSE_SCREEN } from '../models/warehouse-screen.model';
import { type WarehousePayload, mapWarehouse } from './warehouses.mapper';


/** Một phần tử của `GET staff-options` (card `staff-options.md` §1) — chỉ ba field đủ để hiện và gửi lại id. */
interface StaffOptionDto {
  readonly userId: string;
  readonly userName: string;
  readonly fullName: string | null;
}

/**
 * Card Quản lý kho nguyên vật liệu (`material-warehouses.md`, `Status: DRAFT`): danh sách, chi tiết, Thêm, Sửa, Xoá. KHÔNG nhập
 * tệp, KHÔNG xuất. `list`, `get` KHÔNG mang `MAN_TU_HIEN_LOI`; lệnh ghi mang cờ vì lỗi vào ô hay hộp của màn (F43). Ghi không
 * retry (F52), mỗi lời gọi có timeout (F42). Ô *Người phụ trách* đọc nhân viên của đơn vị qua `GET staff-options` (card `staff-options.md`, cổng Thêm hoặc Sửa kho — không cần `core.user.read`).
 */
@Injectable()
export class WarehousesService {
  private readonly http = inject(HttpClient);
  /** Đường dẫn theo tài nguyên của màn (vật tư: `material-warehouses`; nông sản: `produce-warehouses`). */
  private readonly base = nongNghiepApiPath(inject(WAREHOUSE_SCREEN).resource);
  private readonly ctx = new HttpContext().set(MAN_TU_HIEN_LOI, true);

  list(query: PageQuery): Observable<PagedList<Warehouse>> {
    return this.http
      .get<ApiResult<PagedList<WarehouseDto>>>(this.base, {
        params: listParams(query, { defaultSort: { sortBy: 'code', descending: false } }),
      })
      .pipe(
        timeout(TIMEOUT_MAC_DINH),
        map(unwrapData),
        map((page) => ({ ...page, items: page.items.map(mapWarehouse) })),
      );
  }

  get(id: string): Observable<Warehouse> {
    return this.http
      .get<ApiResult<WarehouseDto>>(`${this.base}/${id}`)
      .pipe(timeout(TIMEOUT_MAC_DINH), map(unwrapData), map(mapWarehouse));
  }

  create(payload: WarehousePayload): Observable<{ readonly id: string }> {
    return this.http
      .post<ApiResult<{ id: string }>>(this.base, payload, { context: this.ctx })
      .pipe(timeout(TIMEOUT_MAC_DINH), map(unwrapData));
  }

  update(id: string, payload: WarehousePayload): Observable<void> {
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

  /** Nhân viên Hoạt động của đơn vị, tìm trên máy chủ, tối đa 20 (ô *Người phụ trách*, bộ lọc cùng tên). `data` là mảng trần. */
  users(search: string): Observable<readonly UserChoice[]> {
    let params = new HttpParams();
    if (search !== '') params = params.set('search', search);
    return this.http
      .get<ApiResult<StaffOptionDto[]>>('/nong-nghiep/staff-options', { params, context: this.ctx })
      .pipe(
        timeout(TIMEOUT_MAC_DINH),
        map(unwrapData),
        map((rows) =>
          rows.map((u) => ({ id: u.userId, userName: u.userName, fullName: u.fullName ?? '' })),
        ),
      );
  }
}
