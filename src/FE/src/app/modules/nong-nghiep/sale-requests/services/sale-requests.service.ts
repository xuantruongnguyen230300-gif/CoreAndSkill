import { HttpClient, HttpContext } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, map, timeout } from 'rxjs';

import { ApiResult, MAN_TU_HIEN_LOI } from '../../../../core/http/api-result.model';
import type { PagedList, PageQuery } from '../../../../core/http/paged.model';
import { TIMEOUT_MAC_DINH } from '../../../../core/http/timeout';
import { unwrapData } from '../../../../core/http/unwrap';
import { nongNghiepApiPath } from '../../shared/models/nong-nghiep-resources';
import { listParams } from '../../shared/services/list-params';
import type { SaleRequestDto, SaleRequestPayload } from '../models/sale-request.dto';
import type { SaleRequest, SaleRequestStatus } from '../models/sale-request.model';

const BASE = nongNghiepApiPath('sale-requests');
/** Trạng thái lặp (card §2); mặc định ngày gửi giảm dần. */
const OPTIONS = {
  multi: ['status'],
  defaultSort: { sortBy: 'submittedDate', descending: true },
} as const;
const STATUS: Readonly<Record<string, SaleRequestStatus>> = {
  PENDING: 'pending',
  CONFIRMED: 'confirmed',
  REJECTED: 'rejected',
};

export function mapSaleRequest(dto: SaleRequestDto): SaleRequest {
  return { ...dto, status: STATUS[dto.status] ?? 'pending' };
}

/**
 * Card Phiếu yêu cầu bán hàng (`sale-requests.md`, `Status: DRAFT`): danh sách, chi tiết, Gửi phiếu, Xác nhận, Từ chối. KHÔNG sửa,
 * KHÔNG xoá (`YCBH-AC-01.11`: phiếu đã gửi chỉ xem; bị từ chối thì nông hộ gửi phiếu MỚI). Xác nhận chỉ đổi trạng thái, không tự tạo
 * phiếu thu mua (`YCBH-BR-03`). `list` KHÔNG mang `MAN_TU_HIEN_LOI` (hộp lỗi của interceptor là chỗ hiện lần tải hỏng); `get` và mọi lệnh
 * khác mang cờ vì lỗi vào ô, hộp hay hộp thông báo của màn (F43). Ghi không retry (F52); mỗi lời gọi có timeout (F42). Phạm vi nông hộ
 * do máy chủ quyết (hộ chỉ đọc phiếu của mình; xử lý phiếu là 403 kể cả khi vai trò có `confirm`).
 */
@Injectable()
export class SaleRequestsService {
  private readonly http = inject(HttpClient);
  private readonly ctx = new HttpContext().set(MAN_TU_HIEN_LOI, true);

  list(query: PageQuery): Observable<PagedList<SaleRequest>> {
    return this.http
      .get<ApiResult<PagedList<SaleRequestDto>>>(BASE, { params: listParams(query, OPTIONS) })
      .pipe(
        timeout(TIMEOUT_MAC_DINH),
        map(unwrapData),
        map((page) => ({ ...page, items: page.items.map(mapSaleRequest) })),
      );
  }

  get(id: string): Observable<SaleRequest> {
    return this.http
      .get<ApiResult<SaleRequestDto>>(`${BASE}/${id}`, { context: this.ctx })
      .pipe(timeout(TIMEOUT_MAC_DINH), map(unwrapData), map(mapSaleRequest));
  }

  /** §4: `201 { id }`; phiếu mới `PENDING`, mã `YCBH-<năm>-<số thứ tự>` do máy chủ sinh. */
  create(payload: SaleRequestPayload): Observable<{ readonly id: string }> {
    return this.http
      .post<ApiResult<{ id: string }>>(BASE, payload, { context: this.ctx })
      .pipe(timeout(TIMEOUT_MAC_DINH), map(unwrapData));
  }

  /** §5: `PENDING` → `CONFIRMED`; chỉ đổi trạng thái. Đã xử lý thì 422 `ALREADY_HANDLED`. */
  confirm(id: string, version: string): Observable<void> {
    return this.http
      .post<ApiResult<null>>(`${BASE}/${id}/confirm`, { version }, { context: this.ctx })
      .pipe(
        timeout(TIMEOUT_MAC_DINH),
        map(() => undefined),
      );
  }

  /** §6: `reason` bắt buộc (≤ 500), nông hộ thấy lý do; `PENDING` → `REJECTED`. */
  reject(id: string, reason: string, version: string): Observable<void> {
    return this.http
      .post<ApiResult<null>>(`${BASE}/${id}/reject`, { reason, version }, { context: this.ctx })
      .pipe(
        timeout(TIMEOUT_MAC_DINH),
        map(() => undefined),
      );
  }
}
