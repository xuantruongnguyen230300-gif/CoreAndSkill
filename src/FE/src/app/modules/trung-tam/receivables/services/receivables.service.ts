import { HttpClient, HttpContext, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, map, timeout } from 'rxjs';

import { ApiResult, MAN_TU_HIEN_LOI } from '../../../../core/http/api-result.model';
import { danhSachTrang } from '../../../../core/http/crud';
import type { PageQuery, PagedList } from '../../../../core/http/paged.model';
import { TIMEOUT_MAC_DINH } from '../../../../core/http/timeout';
import { unwrapData } from '../../../../core/http/unwrap';
import type {
  CreateMonthlyPayload,
  MonthlyResultDto,
  PaymentDto,
  PaymentRecordedDto,
  ReceivableDto,
  ReceivableTotalsDto,
  RecordPaymentPayload,
  UpdateAmountPayload,
} from '../models/receivable.dto';
import type {
  MonthlyResult,
  Payment,
  PaymentRecorded,
  Receivable,
  ReceivableTotals,
} from '../models/receivable.model';
import {
  mapMonthlyResult,
  mapPayment,
  mapPaymentRecorded,
  mapReceivable,
  mapTotals,
} from './receivables.mapper';

/** Thứ tự mặc định của màn: tháng giảm dần (spec màn Học phí) — FE gửi rõ khi URL không chọn cột. */
const DEFAULT_SORT = { sortBy: 'billingMonth', sortDescending: true } as const;

/**
 * Hợp đồng Học phí — endpoint `trung-tam/receivables` (đường dẫn ngắn: interceptor ghép base, luật F19). `list` và
 * `totals` KHÔNG mang `MAN_TU_HIEN_LOI` (spec màn: lỗi tải đi đường chung). Đọc một khoản và giao dịch của nó mang cờ: màn
 * tự dựng khối lỗi và `record-not-found`. Mọi lệnh ghi mang cờ (F43) — màn tự hiện lỗi theo bảng *Mã lỗi → chỗ hiện*, và
 * không retry (F52); mỗi lời gọi có timeout (F42). `PUT` trả `null`: `version` do cơ sở dữ liệu sinh lúc commit nên màn tải
 * lại khoản sau khi sửa.
 */
@Injectable({ providedIn: 'root' })
export class ReceivablesService {
  private readonly http = inject(HttpClient);
  private readonly duongDan = '/trung-tam/receivables';
  private readonly ctx = new HttpContext().set(MAN_TU_HIEN_LOI, true);

  list(q: PageQuery): Observable<PagedList<Receivable>> {
    const query: PageQuery = q.sortBy === undefined ? { ...q, ...DEFAULT_SORT } : q;
    return danhSachTrang<ReceivableDto, Receivable>(
      this.http,
      this.duongDan,
      query,
      mapReceivable,
    ).pipe(timeout(TIMEOUT_MAC_DINH));
  }

  /** Ba tổng của mọi khoản khớp CÙNG từ khoá và bộ lọc với danh sách — không phân trang, không sắp xếp. */
  totals(q: Pick<PageQuery, 'searchText' | 'filters'>): Observable<ReceivableTotals> {
    let params = new HttpParams();
    const all: Record<string, string | undefined> = { ...q.filters, searchText: q.searchText };
    for (const [ten, giaTri] of Object.entries(all)) {
      if (giaTri !== undefined && giaTri !== '') params = params.set(ten, giaTri);
    }
    return this.http
      .get<ApiResult<ReceivableTotalsDto>>(`${this.duongDan}/totals`, { params })
      .pipe(timeout(TIMEOUT_MAC_DINH), map(unwrapData), map(mapTotals));
  }

  get(id: string): Observable<Receivable> {
    return this.http
      .get<ApiResult<ReceivableDto>>(`${this.duongDan}/${id}`, { context: this.ctx })
      .pipe(timeout(TIMEOUT_MAC_DINH), map(unwrapData), map(mapReceivable));
  }

  /** Giao dịch thu chưa huỷ của khoản, mới nhất trước; cần quyền Xem giao dịch thu. */
  payments(id: string): Observable<readonly Payment[]> {
    return this.http
      .get<ApiResult<readonly PaymentDto[]>>(`${this.duongDan}/${id}/payments`, {
        context: this.ctx,
      })
      .pipe(
        timeout(TIMEOUT_MAC_DINH),
        map(unwrapData),
        map((ds) => ds.map(mapPayment)),
      );
  }

  /** Tạo phiếu thu tháng: HP-TB-01 KHÔNG phải lỗi — lớp bị bỏ qua nằm trong thân đáp ứng. */
  createMonthly(payload: CreateMonthlyPayload): Observable<MonthlyResult> {
    return this.http
      .post<ApiResult<MonthlyResultDto>>(`${this.duongDan}/monthly`, payload, {
        context: this.ctx,
      })
      .pipe(timeout(TIMEOUT_MAC_DINH), map(unwrapData), map(mapMonthlyResult));
  }

  /** `version` từ lần đọc khoản gần nhất; lệch thì 409 `CORE.CONCURRENCY.CONFLICT`, không ghi gì. */
  updateAmount(id: string, payload: UpdateAmountPayload): Observable<void> {
    return this.http
      .put<ApiResult<null>>(`${this.duongDan}/${id}`, payload, { context: this.ctx })
      .pipe(
        timeout(TIMEOUT_MAC_DINH),
        map(() => undefined),
      );
  }

  /** Xoá khoản chưa có giao dịch (HP-BR-12); đã có thì 422 `TRUNGTAM.RECEIVABLE.HAS_PAYMENTS`. */
  delete(id: string): Observable<void> {
    return this.http.delete<ApiResult<null>>(`${this.duongDan}/${id}`, { context: this.ctx }).pipe(
      timeout(TIMEOUT_MAC_DINH),
      map(() => undefined),
    );
  }

  recordPayment(id: string, payload: RecordPaymentPayload): Observable<PaymentRecorded> {
    return this.http
      .post<ApiResult<PaymentRecordedDto>>(`${this.duongDan}/${id}/payments`, payload, {
        context: this.ctx,
      })
      .pipe(timeout(TIMEOUT_MAC_DINH), map(unwrapData), map(mapPaymentRecorded));
  }

  /** Đánh dấu đã thanh toán = MỘT giao dịch `adjustment` cho đúng phần còn lại (HP-BR-06). */
  markPaid(id: string, reason: string): Observable<PaymentRecorded> {
    return this.http
      .post<ApiResult<PaymentRecordedDto>>(
        `${this.duongDan}/${id}/mark-paid`,
        { reason },
        { context: this.ctx },
      )
      .pipe(timeout(TIMEOUT_MAC_DINH), map(unwrapData), map(mapPaymentRecorded));
  }

  /** Huỷ giao dịch (xoá mềm, bắt buộc lý do); `POST .../cancel` vì thao tác mang thân. */
  cancelPayment(id: string, paymentId: string, reason: string): Observable<void> {
    return this.http
      .post<ApiResult<null>>(
        `${this.duongDan}/${id}/payments/${paymentId}/cancel`,
        { reason },
        { context: this.ctx },
      )
      .pipe(
        timeout(TIMEOUT_MAC_DINH),
        map(() => undefined),
      );
  }
}
