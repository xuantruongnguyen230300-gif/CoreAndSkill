import { ApiFailure, ApiFailureError } from '../../../../core/http/api-result.model';
import type { Payment, Receivable } from '../models/receivable.model';

/** Dữ liệu dùng chung của spec store Học phí — không có `vi`, `describe`: tệp này nằm trong bản dựng ứng dụng. */
export const RECEIVABLE: Receivable = {
  id: 'r1',
  studentId: 's1',
  studentName: 'Nguyễn Văn An',
  classId: 'c1',
  className: 'Toán 9A',
  billingMonth: '2026-09-01',
  amount: 800000,
  paid: 300000,
  remaining: 500000,
  status: 'partial',
  referenceCode: 'K7M2PX9R',
  paymentCount: 1,
  note: null,
  version: '12345',
};

export const PAYMENT: Payment = {
  id: 'p1',
  amount: 300000,
  paidDate: '2026-09-16',
  source: 'cash',
  externalTxnId: null,
  note: null,
  recordedBy: 'ketoan.lan',
};

/** Một lỗi envelope của máy chủ: mã, HTTP status, tham số câu và lỗi theo ô tuỳ chọn. */
export function apiError(
  code: string,
  status = 422,
  messageParams: Record<string, string> | null = null,
  fieldErrors: ApiFailure['error']['fieldErrors'] = null,
): ApiFailureError {
  const body: ApiFailure = {
    success: false,
    data: null,
    error: { code, type: 'BusinessRule', message: `msg:${code}`, messageParams, fieldErrors },
    traceId: 't',
  };
  return new ApiFailureError(body, status);
}
