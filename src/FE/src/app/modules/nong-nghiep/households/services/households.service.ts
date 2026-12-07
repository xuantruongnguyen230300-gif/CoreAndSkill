import { HttpClient, HttpContext, HttpParams, HttpResponse } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, map, switchMap, timeout } from 'rxjs';

import { ApiResult, MAN_TU_HIEN_LOI } from '../../../../core/http/api-result.model';
import type { PagedList, PageQuery } from '../../../../core/http/paged.model';
import { TIMEOUT_MAC_DINH } from '../../../../core/http/timeout';
import { unwrapData } from '../../../../core/http/unwrap';
import type { CatalogExportQuery } from '../../shared/catalog/models/catalog-screen.model';
import { CatalogApiService } from '../../shared/catalog/services/catalog-api.service';
import { nongNghiepApiPath } from '../../shared/models/nong-nghiep-resources';
import type { AccountCandidateDto, HouseholdDto, HouseholdPayload } from '../models/household.dto';
import type { AccountCandidate, Household } from '../models/household.model';
import {
  householdToFormValue,
  mapAccountCandidate,
  mapHousehold,
  toHouseholdPayload,
} from './households.mapper';

const RESOURCE = 'households';

/**
 * Card Nông hộ (`households.md`, chưa về lúc viết — hình dạng theo spec nghiệp vụ): endpoint `nong-nghiep/households`, CRUD
 * và xuất dùng chung của `CatalogApiService`. KHÔNG nhập tệp ở bản đầu. Ngừng hoạt động / kích hoạt lại làm bằng `PUT` đủ
 * thân (`isActive`). *Loại bỏ khỏi nhóm* là lệnh riêng `POST …/{id}/remove-from-group` (card §6, không thân). Ô *Tài khoản đăng
 * nhập* đọc `GET …/account-candidates` (card §3).
 */
@Injectable({ providedIn: 'root' })
export class HouseholdsService {
  private readonly api = inject(CatalogApiService);
  private readonly http = inject(HttpClient);
  private readonly ctx = new HttpContext().set(MAN_TU_HIEN_LOI, true);

  list(query: PageQuery): Observable<PagedList<Household>> {
    return this.api.list<HouseholdDto, Household>(RESOURCE, query, mapHousehold);
  }

  get(id: string): Observable<Household> {
    return this.api.get<HouseholdDto, Household>(RESOURCE, id, mapHousehold);
  }

  create(payload: HouseholdPayload): Observable<unknown> {
    return this.api.create(RESOURCE, payload);
  }

  update(id: string, payload: HouseholdPayload): Observable<void> {
    return this.api.update(RESOURCE, id, payload);
  }

  delete(id: string): Observable<void> {
    return this.api.delete(RESOURCE, id);
  }

  export(query: CatalogExportQuery): Observable<HttpResponse<Blob>> {
    return this.api.export(RESOURCE, query);
  }

  /** Đọc bản mới nhất (lấy `version`) rồi ghi lại với `isActive` đổi. */
  setActive(id: string, active: boolean): Observable<void> {
    return this.get(id).pipe(
      switchMap((h) =>
        this.update(
          id,
          toHouseholdPayload({ ...householdToFormValue(h), isActive: active }, h.version),
        ),
      ),
    );
  }

  /**
   * Ứng viên cho ô *Tài khoản đăng nhập* (card §3, quyền `update`): người dùng Hoạt động của đơn vị chưa liên kết nông hộ nào,
   * trừ hộ đang sửa (`excludeHouseholdId`) vẫn có mặt; tối đa 20, tìm trên máy chủ bằng `search`.
   */
  accountCandidates(
    search?: string,
    excludeHouseholdId?: string,
  ): Observable<readonly AccountCandidate[]> {
    let params = new HttpParams();
    if (search) params = params.set('search', search);
    if (excludeHouseholdId) params = params.set('excludeHouseholdId', excludeHouseholdId);
    return this.http
      .get<ApiResult<AccountCandidateDto[]>>(`${nongNghiepApiPath(RESOURCE)}/account-candidates`, {
        params,
        context: this.ctx,
      })
      .pipe(
        timeout(TIMEOUT_MAC_DINH),
        map(unwrapData),
        map((items) => items.map(mapAccountCandidate)),
      );
  }

  /** Loại bỏ khỏi nhóm (card §6, không thân): hộ và vườn của hộ không bị xoá (NH-US-04). */
  removeFromGroup(id: string): Observable<void> {
    return this.http
      .post<ApiResult<null>>(`${nongNghiepApiPath(RESOURCE)}/${id}/remove-from-group`, null, {
        context: this.ctx,
      })
      .pipe(
        timeout(TIMEOUT_MAC_DINH),
        map(() => undefined),
      );
  }
}
