import { HttpClient, HttpContext } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, map } from 'rxjs';

import { ApiResult, MAN_TU_HIEN_LOI } from '../http/api-result.model';
import { unwrapData } from '../http/unwrap';

/** Thân `data` của hai endpoint — hình dạng của `document` do adapter ở `shared/` quyết, BE không đọc. */
interface ListViewsData {
  readonly listKey: string;
  readonly document: unknown;
}

/**
 * Định nghĩa gốc: quy-uoc/fe-architecture.md §2.8 luật 12 (mục *Nơi lưu*); hợp đồng: contracts/list-views.md.
 * Gọi hai endpoint của chế độ xem đã lưu — endpoint của Core, không của danh sách nào. KHÔNG biết hình dạng
 * tài liệu và KHÔNG chạm `ListStateStore`. Cả hai lời gọi tắt hộp lỗi (fe-api-client.md §2.2): câu lỗi do
 * `ViewManager` báo ở vùng `role="status"` của nó.
 */
@Injectable({ providedIn: 'root' })
export class ListViewsService {
  private readonly http = inject(HttpClient);
  private readonly context = new HttpContext().set(MAN_TU_HIEN_LOI, true);

  /** `document` của người gọi cho danh sách; `null` khi chưa lưu gì (200, không phải 404). */
  load(listKey: string): Observable<unknown> {
    return this.http
      .get<ApiResult<ListViewsData>>(this.duongDan(listKey), { context: this.context })
      .pipe(
        map(unwrapData),
        map((data) => data.document ?? null),
      );
  }

  /** Thay cả tài liệu; chưa có thì tạo. Người ghi sau thắng — endpoint không nhận `version`. */
  save(listKey: string, document: unknown): Observable<void> {
    return this.http
      .put<ApiResult<ListViewsData>>(
        this.duongDan(listKey),
        { document },
        { context: this.context },
      )
      .pipe(
        map(unwrapData),
        map(() => undefined),
      );
  }

  private duongDan(listKey: string): string {
    return `/core/list-views/${encodeURIComponent(listKey)}`;
  }
}
