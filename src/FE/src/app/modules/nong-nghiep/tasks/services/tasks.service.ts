import { HttpClient, HttpContext } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, map, timeout } from 'rxjs';

import { ApiResult, MAN_TU_HIEN_LOI } from '../../../../core/http/api-result.model';
import type { PagedList, PageQuery } from '../../../../core/http/paged.model';
import { TIMEOUT_MAC_DINH } from '../../../../core/http/timeout';
import { unwrapData } from '../../../../core/http/unwrap';
import { nongNghiepApiPath } from '../../shared/models/nong-nghiep-resources';
import { listParams } from '../../shared/services/list-params';
import type { TaskDto, TaskPayload, TaskSummaryDto } from '../models/task.dto';
import type { Task, TaskSummary } from '../models/task.model';
import { mapTask, mapTaskSummary } from './tasks.mapper';

const BASE = nongNghiepApiPath('tasks');
/** Tham số lặp của bộ lọc Trạng thái (`status=PENDING&status=REWORK`); mặc định sắp theo ngày kết thúc dự kiến TĂNG dần (card §2). */
const OPTIONS = {
  multi: ['status'],
  defaultSort: { sortBy: 'plannedEndDate', descending: false },
} as const;

/**
 * Card Công việc (`tasks.md`, `Status: DRAFT`): danh sách, số đếm cho `Tabs`, chi tiết, Thêm công việc phát sinh, Sửa và ba lệnh
 * Báo hoàn thành, Duyệt, Yêu cầu làm lại. KHÔNG xoá (`CV-BR-14`), KHÔNG nhập/xuất, KHÔNG tệp đính kèm ở bản đầu. `list` và `get`
 * KHÔNG mang `MAN_TU_HIEN_LOI` — hộp lỗi của interceptor là chỗ hiện lần tải hỏng (K12); số đếm và mọi lệnh ghi mang cờ vì lỗi
 * vào tab, hộp hay ô của màn (F43). Ghi không retry (F52); mỗi lời gọi có timeout (F42).
 */
@Injectable({ providedIn: 'root' })
export class TasksService {
  private readonly http = inject(HttpClient);
  private readonly ctx = new HttpContext().set(MAN_TU_HIEN_LOI, true);

  list(query: PageQuery): Observable<PagedList<Task>> {
    return this.http
      .get<ApiResult<PagedList<TaskDto>>>(BASE, { params: listParams(query, OPTIONS) })
      .pipe(
        timeout(TIMEOUT_MAC_DINH),
        map(unwrapData),
        map((page) => ({ ...page, items: page.items.map(mapTask) })),
      );
  }

  /** §3: cùng bộ lọc với danh sách TRỪ `status`; nơi gọi bỏ `status` khỏi `filters` trước khi gọi. Không phân trang, không sắp xếp. */
  summary(query: PageQuery): Observable<TaskSummary> {
    return this.http
      .get<ApiResult<TaskSummaryDto>>(`${BASE}/summary`, {
        params: listParams(query, OPTIONS, true),
        context: this.ctx,
      })
      .pipe(timeout(TIMEOUT_MAC_DINH), map(unwrapData), map(mapTaskSummary));
  }

  get(id: string): Observable<Task> {
    return this.http
      .get<ApiResult<TaskDto>>(`${BASE}/${id}`)
      .pipe(timeout(TIMEOUT_MAC_DINH), map(unwrapData), map(mapTask));
  }

  /** §5: `201 { ids }` — một id cho mỗi vườn đã chọn. */
  create(payload: TaskPayload): Observable<{ readonly ids: readonly string[] }> {
    return this.http
      .post<ApiResult<{ ids: string[] }>>(BASE, payload, { context: this.ctx })
      .pipe(timeout(TIMEOUT_MAC_DINH), map(unwrapData));
  }

  /** §6: thân mang `version` từ lần `GET` gần nhất; lệch thì 409. */
  update(id: string, payload: TaskPayload): Observable<void> {
    return this.http.put<ApiResult<null>>(`${BASE}/${id}`, payload, { context: this.ctx }).pipe(
      timeout(TIMEOUT_MAC_DINH),
      map(() => undefined),
    );
  }

  /** §7: `doneDate` `yyyy-MM-dd`, không sau hôm nay. */
  report(
    id: string,
    body: { readonly doneDate: string; readonly note: string | null; readonly version: string },
  ): Observable<void> {
    return this.post(`${BASE}/${id}/report`, body);
  }

  /** §8: Chờ duyệt → Hoàn thành, hay Chờ duyệt phát sinh → Chưa thực hiện. */
  approve(id: string, version: string): Observable<void> {
    return this.post(`${BASE}/${id}/approve`, { version });
  }

  /** §9: `reason` bắt buộc ≤ 500. */
  rework(id: string, reason: string, version: string): Observable<void> {
    return this.post(`${BASE}/${id}/rework`, { reason, version });
  }

  private post(url: string, body: object): Observable<void> {
    return this.http.post<ApiResult<null>>(url, body, { context: this.ctx }).pipe(
      timeout(TIMEOUT_MAC_DINH),
      map(() => undefined),
    );
  }
}
