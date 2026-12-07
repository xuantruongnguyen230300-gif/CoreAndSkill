import { HttpClient, HttpContext } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, map, timeout } from 'rxjs';

import { ApiResult, MAN_TU_HIEN_LOI } from '../../../../core/http/api-result.model';
import { TIMEOUT_MAC_DINH } from '../../../../core/http/timeout';
import { unwrapData } from '../../../../core/http/unwrap';
import type { AdministrativeUnitDto } from '../models/address.dto';
import type { AdministrativeUnit } from '../models/address.model';
import { mapAdministrativeUnit } from './address.mapper';

/**
 * Card `administrative-units.md` §1–§2: hai endpoint đọc, không có khoá quyền (mọi người dùng đã xác thực), không phân
 * trang, dữ liệu đổi theo bản phát hành của module nên tải một lần mỗi phiên (store giữ). Mang `MAN_TU_HIEN_LOI`: ô chọn
 * tự hiện dòng lỗi và nút thử lại cạnh ô, không mở hộp thông báo chồng lên hộp form (lớp lỗi xuyên suốt vẫn đi qua
 * interceptor).
 */
@Injectable({ providedIn: 'root' })
export class AdministrativeUnitsService {
  private readonly http = inject(HttpClient);
  private readonly duongDan = '/nong-nghiep/administrative-units/provinces';
  private readonly ctx = new HttpContext().set(MAN_TU_HIEN_LOI, true);

  provinces(): Observable<readonly AdministrativeUnit[]> {
    return this.http
      .get<ApiResult<readonly AdministrativeUnitDto[]>>(this.duongDan, { context: this.ctx })
      .pipe(
        timeout(TIMEOUT_MAC_DINH),
        map(unwrapData),
        map((ds) => ds.map(mapAdministrativeUnit)),
      );
  }

  /** Mã tỉnh là chuỗi tuỳ ý (không ràng buộc guid) nên được mã hoá đường dẫn; mã lạ → 404 `…PROVINCE_NOT_FOUND`. */
  wards(provinceCode: string): Observable<readonly AdministrativeUnit[]> {
    return this.http
      .get<ApiResult<readonly AdministrativeUnitDto[]>>(
        `${this.duongDan}/${encodeURIComponent(provinceCode)}/wards`,
        { context: this.ctx },
      )
      .pipe(
        timeout(TIMEOUT_MAC_DINH),
        map(unwrapData),
        map((ds) => ds.map(mapAdministrativeUnit)),
      );
  }
}
