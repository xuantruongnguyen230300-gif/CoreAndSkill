import { HttpClient, HttpContext, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, map, timeout } from 'rxjs';

import { ApiResult, MAN_TU_HIEN_LOI, NEN_IM_LANG } from '../../../core/http/api-result.model';
import type { PagedList } from '../../../core/http/paged.model';
import { TIMEOUT_MAC_DINH } from '../../../core/http/timeout';
import { unwrapData } from '../../../core/http/unwrap';
import type { NotificationDto } from '../models/notification.dto';
import type { Notification, NotificationFilter } from '../models/notification.model';
import { mapNotification } from './notifications.mapper';

/**
 * Bốn endpoint của `contracts/notifications.md` §1–§4 — thông báo của CHÍNH người gọi, định danh lấy từ phiên. Đường dẫn
 * ngắn: interceptor ghép base (F19). Lỗi tải danh sách (`list()`) đi kênh của interceptor (hộp lỗi, không mang cờ nào);
 * hai lệnh đánh dấu mang `MAN_TU_HIEN_LOI` vì store tự hiện lỗi qua `HienLoiThaoTac`; hỏi số chưa đọc mang thêm
 * `NEN_IM_LANG` vì là lời gọi nền lặp theo chu kỳ — lỗi không hiện gì. Lệnh ghi không retry (F52), mỗi lời gọi có
 * timeout (F42).
 */
@Injectable({ providedIn: 'root' })
export class NotificationsService {
  private readonly http = inject(HttpClient);
  private readonly path = '/core/notifications';
  private readonly ctx = new HttpContext().set(MAN_TU_HIEN_LOI, true);
  private readonly ctxNen = new HttpContext().set(MAN_TU_HIEN_LOI, true).set(NEN_IM_LANG, true);

  list(
    page: number,
    pageSize: number,
    filter: NotificationFilter,
  ): Observable<PagedList<Notification>> {
    let params = new HttpParams().set('page', page).set('pageSize', pageSize);
    if (filter === 'unread') params = params.set('unreadOnly', 'true');
    return this.http.get<ApiResult<PagedList<NotificationDto>>>(this.path, { params }).pipe(
      timeout(TIMEOUT_MAC_DINH),
      map(unwrapData),
      map((trang) => ({ ...trang, items: trang.items.map(mapNotification) })),
    );
  }

  /** Endpoint rẻ, hỏi lặp theo chu kỳ (card §2): `data` là một số nguyên. */
  unreadCount(): Observable<number> {
    return this.http
      .get<ApiResult<number>>(`${this.path}/unread-count`, { context: this.ctxNen })
      .pipe(timeout(TIMEOUT_MAC_DINH), map(unwrapData));
  }

  markRead(id: string): Observable<void> {
    return this.http
      .put<ApiResult<null>>(`${this.path}/${id}/read`, null, { context: this.ctx })
      .pipe(
        timeout(TIMEOUT_MAC_DINH),
        map(() => undefined),
      );
  }

  markAllRead(): Observable<void> {
    return this.http
      .put<ApiResult<null>>(`${this.path}/read-all`, null, { context: this.ctx })
      .pipe(
        timeout(TIMEOUT_MAC_DINH),
        map(() => undefined),
      );
  }
}
