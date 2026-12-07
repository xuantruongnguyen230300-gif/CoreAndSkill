import { HttpClient, HttpContext, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, map, timeout } from 'rxjs';

import { ApiResult, MAN_TU_HIEN_LOI } from '../../../../core/http/api-result.model';
import { danhSachTrang, theoId } from '../../../../core/http/crud';
import type { PagedList, PageQuery } from '../../../../core/http/paged.model';
import { TIMEOUT_MAC_DINH } from '../../../../core/http/timeout';
import { unwrapData } from '../../../../core/http/unwrap';
import { nongNghiepApiPath } from '../../shared/models/nong-nghiep-resources';
import type {
  RecipientRoleDto,
  RecipientUserDto,
  SendNoticeResultDto,
  SystemNoticeDto,
  SystemNoticePayload,
} from '../models/system-notice.dto';
import type {
  RecipientOption,
  SendNoticeResult,
  SystemNotice,
} from '../models/system-notice.model';
import {
  mapRoleOption,
  mapSendResult,
  mapSystemNotice,
  mapUserOption,
} from './system-notices.mapper';

const BASE = nongNghiepApiPath('system-notices');
/** Một lượt đọc ô chọn người nhận; ô lọc tại chỗ trên số này (card §7 không nêu trần — giả định). */
const OPTION_PAGE_SIZE = 100;

/**
 * Card Thông báo hệ thống (`system-notices.md`, `Status: DRAFT`): CRUD, lệnh Gửi và hai ô chọn người nhận. `list`, `get`
 * KHÔNG mang `MAN_TU_HIEN_LOI` — hộp lỗi của interceptor là chỗ hiện lần tải hỏng (K12); mọi lệnh ghi và hai ô chọn mang cờ
 * vì lỗi vào ô hay hộp của màn (F43). Ghi không retry (F52), kể cả Gửi: mất kết nối khi gửi thì màn báo "không xác nhận được
 * kết quả", KHÔNG tự gửi lại; mỗi lời gọi có timeout (F42).
 */
@Injectable({ providedIn: 'root' })
export class SystemNoticesService {
  private readonly http = inject(HttpClient);
  private readonly ctx = new HttpContext().set(MAN_TU_HIEN_LOI, true);

  list(query: PageQuery): Observable<PagedList<SystemNotice>> {
    return danhSachTrang<SystemNoticeDto, SystemNotice>(
      this.http,
      BASE,
      query,
      mapSystemNotice,
    ).pipe(timeout(TIMEOUT_MAC_DINH));
  }

  get(id: string): Observable<SystemNotice> {
    return theoId<SystemNoticeDto, SystemNotice>(this.http, BASE, id, mapSystemNotice).pipe(
      timeout(TIMEOUT_MAC_DINH),
    );
  }

  create(payload: SystemNoticePayload): Observable<unknown> {
    return this.http
      .post<ApiResult<unknown>>(BASE, payload, { context: this.ctx })
      .pipe(timeout(TIMEOUT_MAC_DINH), map(unwrapData));
  }

  update(id: string, payload: SystemNoticePayload): Observable<void> {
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

  /** §6: gửi ngay, không thân; trả số người nhận và lúc gửi. */
  send(id: string): Observable<SendNoticeResult> {
    return this.http
      .post<ApiResult<SendNoticeResultDto>>(`${BASE}/${id}/send`, null, { context: this.ctx })
      .pipe(timeout(TIMEOUT_MAC_DINH), map(unwrapData), map(mapSendResult));
  }

  /** §7: vai trò của đơn vị cho ô *Vai trò* — người soạn không cần quyền xem màn Vai trò. */
  roleOptions(): Observable<readonly RecipientOption[]> {
    return this.options<RecipientRoleDto>('roles').pipe(map((xs) => xs.map(mapRoleOption)));
  }

  /** §7: người dùng Hoạt động của đơn vị cho ô *Người dùng*. */
  userOptions(): Observable<readonly RecipientOption[]> {
    return this.options<RecipientUserDto>('users').pipe(map((xs) => xs.map(mapUserOption)));
  }

  private options<T>(kind: 'roles' | 'users'): Observable<readonly T[]> {
    const params = new HttpParams().set('page', 1).set('pageSize', OPTION_PAGE_SIZE);
    return this.http
      .get<ApiResult<PagedList<T> | readonly T[]>>(`${BASE}/recipient-options/${kind}`, {
        params,
        context: this.ctx,
      })
      .pipe(
        timeout(TIMEOUT_MAC_DINH),
        map(unwrapData),
        map((data) =>
          Array.isArray(data) ? (data as readonly T[]) : (data as PagedList<T>).items,
        ),
      );
  }
}
