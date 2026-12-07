import { HttpClient, HttpContext } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, map, timeout } from 'rxjs';

import { ApiResult, MAN_TU_HIEN_LOI } from '../../../../core/http/api-result.model';
import type { PagedList, PageQuery } from '../../../../core/http/paged.model';
import { TIMEOUT_MAC_DINH } from '../../../../core/http/timeout';
import { unwrapData } from '../../../../core/http/unwrap';
import { nongNghiepApiPath } from '../../shared/models/nong-nghiep-resources';
import { listParams } from '../../shared/services/list-params';
import type { DiseaseDiaryDto, DiseaseDiaryPayload } from '../models/disease-diary.dto';
import type { DiseaseDiary } from '../models/disease-diary.model';
import { mapDiseaseDiary } from './disease-diaries.mapper';

const BASE = nongNghiepApiPath('disease-diaries');
/** Tham số lặp của bộ lọc Trạng thái yêu cầu cấp phát; mặc định mới nhất trước (card §2). */
const OPTIONS = {
  multi: ['requisitionStatus'],
  defaultSort: { sortBy: 'recordedDate', descending: true },
} as const;

/**
 * Card Nhật ký dịch bệnh (`disease-diaries.md`, `Status: DRAFT`): danh sách, chi tiết, Ghi nhật ký và Yêu cầu cấp phát vật tư.
 * KHÔNG sửa, KHÔNG xoá (`NKDB-BR-06`), KHÔNG nhập/xuất, KHÔNG tệp đính kèm ở bản đầu. `list` và `get` KHÔNG mang
 * `MAN_TU_HIEN_LOI` — hộp lỗi của interceptor là chỗ hiện lần tải hỏng (K12); mọi lệnh ghi mang cờ vì lỗi vào ô hay hộp của màn
 * (F43). Ghi không retry (F52); mỗi lời gọi có timeout (F42).
 */
@Injectable({ providedIn: 'root' })
export class DiseaseDiariesService {
  private readonly http = inject(HttpClient);
  private readonly ctx = new HttpContext().set(MAN_TU_HIEN_LOI, true);

  list(query: PageQuery): Observable<PagedList<DiseaseDiary>> {
    return this.http
      .get<ApiResult<PagedList<DiseaseDiaryDto>>>(BASE, { params: listParams(query, OPTIONS) })
      .pipe(
        timeout(TIMEOUT_MAC_DINH),
        map(unwrapData),
        map((page) => ({ ...page, items: page.items.map(mapDiseaseDiary) })),
      );
  }

  /** Chi tiết kèm `regulation` (quy định của mùa vụ cùng bệnh). */
  get(id: string): Observable<DiseaseDiary> {
    return this.http
      .get<ApiResult<DiseaseDiaryDto>>(`${BASE}/${id}`)
      .pipe(timeout(TIMEOUT_MAC_DINH), map(unwrapData), map(mapDiseaseDiary));
  }

  /** §4: `201 { id }`; trạng thái yêu cầu cấp phát ban đầu luôn là Không yêu cầu. */
  create(payload: DiseaseDiaryPayload): Observable<{ readonly id: string }> {
    return this.http
      .post<ApiResult<{ id: string }>>(BASE, payload, { context: this.ctx })
      .pipe(timeout(TIMEOUT_MAC_DINH), map(unwrapData));
  }

  /** §5: Không yêu cầu / Từ chối → Chờ phê duyệt. Bản này chỉ ghi trạng thái, không sinh phiếu (Pha 3). */
  requestRequisition(id: string): Observable<void> {
    return this.http
      .post<ApiResult<null>>(`${BASE}/${id}/request-requisition`, {}, { context: this.ctx })
      .pipe(
        timeout(TIMEOUT_MAC_DINH),
        map(() => undefined),
      );
  }
}
