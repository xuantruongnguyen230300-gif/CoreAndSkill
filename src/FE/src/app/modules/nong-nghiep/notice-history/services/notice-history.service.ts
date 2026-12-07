import { HttpClient, HttpContext, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, map, timeout } from 'rxjs';

import { ApiResult, MAN_TU_HIEN_LOI } from '../../../../core/http/api-result.model';
import type { PagedList, PageQuery } from '../../../../core/http/paged.model';
import { TIMEOUT_MAC_DINH } from '../../../../core/http/timeout';
import { unwrapData } from '../../../../core/http/unwrap';
import { nongNghiepApiPath } from '../../shared/models/nong-nghiep-resources';
import { listParams } from '../../shared/services/list-params';
import type { NoticeLogDto, NoticeLogSummaryDto } from '../models/notice-log.dto';
import type { NoticeLog, NoticeLogSummary } from '../models/notice-log.model';
import { mapNoticeLog, mapNoticeLogSummary } from './notice-history.mapper';

const BASE = nongNghiepApiPath('notice-history');
/** Mặc định sắp mới gửi nhất trước (card §1: `sentAt`, giảm dần). */
const OPTIONS = { defaultSort: { sortBy: 'sentAt', descending: true } } as const;
/** Ba thẻ chỉ theo khoảng thời gian, loại và kênh — không `status`, không `searchText` (card §2, `LSTB-AC-01.4`). */
const SUMMARY_KEYS = ['from', 'to', 'channel', 'noticeType'] as const;

/**
 * Card Lịch sử thông báo (`notice-history.md`, `Status: DRAFT`): danh sách chỉ đọc và ba thẻ. `list` KHÔNG mang
 * `MAN_TU_HIEN_LOI` — hộp lỗi của interceptor là chỗ hiện lần tải hỏng; dải tổng mang cờ vì lỗi vào thẻ của màn (F43).
 */
@Injectable({ providedIn: 'root' })
export class NoticeHistoryService {
  private readonly http = inject(HttpClient);
  private readonly ctx = new HttpContext().set(MAN_TU_HIEN_LOI, true);

  list(query: PageQuery): Observable<PagedList<NoticeLog>> {
    return this.http
      .get<ApiResult<PagedList<NoticeLogDto>>>(BASE, { params: listParams(query, OPTIONS) })
      .pipe(
        timeout(TIMEOUT_MAC_DINH),
        map(unwrapData),
        map((page) => ({ ...page, items: page.items.map(mapNoticeLog) })),
      );
  }

  /** §2: chỉ các tham số của thẻ; bỏ tham số khác của truy vấn danh sách. */
  summary(query: PageQuery): Observable<NoticeLogSummary> {
    let params = new HttpParams();
    for (const key of SUMMARY_KEYS) {
      const value = query.filters?.[key];
      if (value) params = params.set(key, value);
    }
    return this.http
      .get<ApiResult<NoticeLogSummaryDto>>(`${BASE}/summary`, { params, context: this.ctx })
      .pipe(timeout(TIMEOUT_MAC_DINH), map(unwrapData), map(mapNoticeLogSummary));
  }
}
