import { HttpClient, HttpContext, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { type Observable, map, timeout } from 'rxjs';

import { type ApiResult, MAN_TU_HIEN_LOI } from '../../../../core/http/api-result.model';
import { TIMEOUT_MAC_DINH } from '../../../../core/http/timeout';
import { unwrapData } from '../../../../core/http/unwrap';
import { nongNghiepApiPath } from '../../shared/models/nong-nghiep-resources';

import type { PagedList, PageQuery } from '../../../../core/http/paged.model';
import { CatalogApiService } from '../../shared/catalog/services/catalog-api.service';
import type {
  BoardCandidateDto,
  BoardMemberDto,
  BoardMemberPayload,
  BoardMemberUpdatePayload,
} from '../models/management-board.dto';
import type { BoardCandidate, BoardMember } from '../models/management-board.model';
import { mapBoardCandidate, mapBoardMember } from './management-boards.mapper';

const RESOURCE = 'management-boards';

/**
 * Card Ban quản lý (`management-boards.md`): endpoint `nong-nghiep/management-boards`, BẮT BUỘC lọc theo `productionGroupId`
 * (tab của chi tiết nhóm) — CRUD dùng chung của `CatalogApiService`. Thêm: `role-names` (ô lọc Vai trò) và
 * `household-candidates` (ô Nông hộ của hộp Thêm). Không có mục menu riêng, không xuất, không nhập. Gỡ thành viên là
 * `DELETE` (BQL-AC-02.6): nông hộ vẫn thuộc nhóm. `PUT` chỉ mang vai trò và `version` (card §6).
 */
@Injectable({ providedIn: 'root' })
export class ManagementBoardsService {
  private readonly api = inject(CatalogApiService);
  private readonly http = inject(HttpClient);
  private readonly ctx = new HttpContext().set(MAN_TU_HIEN_LOI, true);

  list(query: PageQuery): Observable<PagedList<BoardMember>> {
    return this.api.list<BoardMemberDto, BoardMember>(RESOURCE, query, mapBoardMember);
  }

  create(payload: BoardMemberPayload): Observable<unknown> {
    return this.api.create(RESOURCE, payload);
  }

  update(id: string, payload: BoardMemberUpdatePayload): Observable<void> {
    return this.api.update(RESOURCE, id, payload);
  }

  delete(id: string): Observable<void> {
    return this.api.delete(RESOURCE, id);
  }

  /** Các `roleName` đang có trong ban quản lý của nhóm, sắp theo chữ cái (card §3) — nạp ô lọc *Vai trò*. */
  roleNames(productionGroupId: string): Observable<readonly string[]> {
    const params = new HttpParams().set('productionGroupId', productionGroupId);
    return this.http
      .get<ApiResult<string[]>>(`${nongNghiepApiPath(RESOURCE)}/role-names`, {
        params,
        context: this.ctx,
      })
      .pipe(timeout(TIMEOUT_MAC_DINH), map(unwrapData));
  }

  /** Nông hộ gán được vào ban quản lý của nhóm (card §4, quyền `create`): tối đa 50, tìm theo tên hoặc mã. */
  householdCandidates(
    productionGroupId: string,
    searchText?: string,
  ): Observable<readonly BoardCandidate[]> {
    let params = new HttpParams().set('productionGroupId', productionGroupId);
    if (searchText) params = params.set('searchText', searchText);
    return this.http
      .get<ApiResult<BoardCandidateDto[]>>(`${nongNghiepApiPath(RESOURCE)}/household-candidates`, {
        params,
        context: this.ctx,
      })
      .pipe(
        timeout(TIMEOUT_MAC_DINH),
        map(unwrapData),
        map((items) => items.map(mapBoardCandidate)),
      );
  }
}
