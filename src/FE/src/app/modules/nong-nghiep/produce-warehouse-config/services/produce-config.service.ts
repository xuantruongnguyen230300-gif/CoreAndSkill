import { HttpClient, HttpContext } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, map, switchMap, timeout } from 'rxjs';

import { ApiResult, MAN_TU_HIEN_LOI } from '../../../../core/http/api-result.model';
import { TIMEOUT_MAC_DINH } from '../../../../core/http/timeout';
import { unwrapData } from '../../../../core/http/unwrap';
import { nongNghiepApiPath } from '../../shared/models/nong-nghiep-resources';
import type { WarehouseConfigDto } from '../../shared/stock/models/stock.dto';
import type { ProduceWarehouseConfig } from '../models/produce-config.model';
import { mapProduceConfig } from './produce-config.mapper';

const BASE = nongNghiepApiPath('produce-warehouse-config');

/**
 * Card Cấu hình kho nông sản (`produce-warehouse-config.md`, `Status: DRAFT`): `GET` đọc bộ cấu hình của đơn vị (chưa lưu thì máy chủ
 * trả mặc định, `version = "0"`), `PUT` lưu cả bộ (trả `data: null`). Cây Phân loại sản phẩm KHÔNG ở đây — xem `ClassificationService`.
 * `GET` KHÔNG mang `MAN_TU_HIEN_LOI`; `PUT` mang cờ vì lỗi vào ô hay hộp của màn (F43). Ghi không retry (F52), mỗi lời gọi có timeout (F42).
 */
@Injectable()
export class ProduceConfigService {
  private readonly http = inject(HttpClient);
  private readonly ctx = new HttpContext().set(MAN_TU_HIEN_LOI, true);

  get(): Observable<ProduceWarehouseConfig> {
    return this.http
      .get<ApiResult<WarehouseConfigDto>>(BASE, { context: this.ctx })
      .pipe(timeout(TIMEOUT_MAC_DINH), map(unwrapData), map(mapProduceConfig));
  }

  /** `PUT` trả `data: null` (§3): đọc lại để lấy `version` mới và cờ khoá mới nhất. */
  save(payload: Record<string, unknown>): Observable<ProduceWarehouseConfig> {
    return this.http.put<ApiResult<null>>(BASE, payload, { context: this.ctx }).pipe(
      timeout(TIMEOUT_MAC_DINH),
      switchMap(() => this.get()),
    );
  }
}
