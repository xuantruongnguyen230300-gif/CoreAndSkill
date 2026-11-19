import type { ApiFailure } from '../http/api-result.model';
import { laLoiXuyenSuot } from '../http/loi-xuyen-suot';

/**
 * Chỗ hiện của một lỗi mà màn KHÔNG tự hiện tại chỗ:
 * - `hop` — hộp thông báo lỗi qua cổng `BEN_HIEN_LOI` (ADR-0142): lớp lỗi xuyên suốt, mất kết nối;
 * - `toast-canh-bao` — toast `canhBao`: xung đột ghi (`CORE.CONCURRENCY.*`), siết tần suất (`CORE.RATE_LIMIT.*`, 429);
 * - `toast-loi` — toast `loi`: mọi lỗi thường còn lại, kể cả 4xx nghiệp vụ.
 */
export type KenhHienLoi = 'hop' | 'toast-canh-bao' | 'toast-loi';

/**
 * Hàm DUY NHẤT chọn kênh cho một lỗi HTTP không tự hiện — cho cả `errorInterceptor` lẫn các màn tự hiện lỗi của thao tác
 * bằng cổng `HienLoiThaoTac`. Lớp lỗi xuyên suốt (`laLoiXuyenSuot`) và mất kết nối (`status` 0, không envelope) cần hộp: người dùng phải
 * thấy, đọc được `traceId`, và quyết bước tiếp theo.
 */
export function kenhHienLoi(status: number, body: ApiFailure | null): KenhHienLoi {
  if (laLoiXuyenSuot(status, body) || (status === 0 && body === null)) {
    return 'hop';
  }
  const ma = body?.error.code ?? '';
  if (status === 429 || ma.startsWith('CORE.CONCURRENCY.') || ma.startsWith('CORE.RATE_LIMIT.')) {
    return 'toast-canh-bao';
  }
  return 'toast-loi';
}
