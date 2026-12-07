import { HttpClient, HttpContext } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, map, timeout } from 'rxjs';

import { ApiResult, MAN_TU_HIEN_LOI } from '../../../../core/http/api-result.model';
import { TIMEOUT_MAC_DINH } from '../../../../core/http/timeout';
import { unwrapData } from '../../../../core/http/unwrap';
import type { HouseholdScopeDto } from '../models/household-scope.dto';
import type { HouseholdScope } from '../models/household-scope.model';

/**
 * Card `me-household.md` §1: `GET nong-nghiep/me/household`, không có khoá quyền (endpoint của bản thân). `data: null` là
 * trả lời BÌNH THƯỜNG của tài khoản không liên kết nông hộ. Mang `MAN_TU_HIEN_LOI`: lỗi của lời gọi nền này không được mở
 * hộp thông báo chồng lên màn đang vào — store coi lỗi là "chưa biết" và để máy chủ quyết dữ liệu (lớp lỗi xuyên suốt vẫn
 * đi qua interceptor).
 */
@Injectable({ providedIn: 'root' })
export class HouseholdScopeService {
  private readonly http = inject(HttpClient);
  private readonly ctx = new HttpContext().set(MAN_TU_HIEN_LOI, true);

  get(): Observable<HouseholdScope | null> {
    return this.http
      .get<ApiResult<HouseholdScopeDto | null>>('/nong-nghiep/me/household', { context: this.ctx })
      .pipe(
        timeout(TIMEOUT_MAC_DINH),
        map(unwrapData),
        map((dto) => (dto === null ? null : mapHouseholdScope(dto))),
      );
  }
}

function mapHouseholdScope(dto: HouseholdScopeDto): HouseholdScope {
  return {
    householdId: dto.householdId,
    householdCode: dto.householdCode,
    householdName: dto.householdName,
    productionGroupId: dto.productionGroupId,
    productionGroupName: dto.productionGroupName,
  };
}
