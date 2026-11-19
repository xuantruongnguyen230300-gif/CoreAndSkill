import { HttpClient } from '@angular/common/http';
import { TranslateService } from '@ngx-translate/core';
import { Observable, map, timeout } from 'rxjs';

import { ApiError, ApiResult } from './api-result.model';
import { dichLoi } from './dich-loi';
import { unwrapData } from './unwrap';

/**
 * Khuôn hành động hàng loạt — định nghĩa gốc tạm: docs/contracts/users.md §13 (ADR-0147 quyết định 1–3, ADR-0154
 * quyết định 7). Response 200 KỂ CẢ KHI mọi mục hỏng: nơi gọi quên đọc `failedCount` thì lô hỏng trông như thành công,
 * nên FE đọc kết quả ở MỘT chỗ — tệp này (ADR-0147 quyết định 3); màn chỉ dựng giao diện từ `KetQuaHangLoat`.
 */

/** Trần số mục của một request — `items` từ 1 tới 100 (users.md §13); lưới đọc cùng hằng làm `bulkLimit`. */
export const TRAN_HANG_LOAT = 100;

/**
 * Timeout của nhóm endpoint hàng loạt (luật F42), không vượt `TIMEOUT_XUAT_FILE` (F53). Thời gian một lô 100 mục CHƯA ĐO
 * (ADR-0154 *Hệ quả*): mỗi mục một transaction, xoá còn gỡ vai trò và ghi hai dòng nhật ký — lấy trần cho phép.
 */
export const TIMEOUT_HANG_LOAT = 120_000;

/** Một mục gửi đi. `version` có ở khoá, mở khoá; vắng ở xoá (users.md §13 *Request*). */
export interface BulkItemRequest {
  readonly id: string;
  readonly version?: string;
}

/** Lỗi của một mục — cùng hình với khối `error` của envelope, không `fieldErrors`. */
export type BulkItemError = Pick<ApiError, 'code' | 'type' | 'message' | 'messageParams'>;

/** Đúng một phần tử cho mỗi mục gửi, cùng thứ tự; `error` là `null` khi mục thành công. */
export interface BulkItemResult {
  readonly id: string;
  readonly error: BulkItemError | null;
}

/** `data` của response 200. */
export interface BulkResult {
  readonly succeeded: number;
  readonly failedCount: number;
  readonly items: readonly BulkItemResult[];
}

/** Một mục hỏng. */
export interface MucHong {
  readonly id: string;
  readonly error: BulkItemError;
}

/** Kết quả đã đọc, màn dựng giao diện từ đây. */
export interface KetQuaHangLoat {
  /** Theo `failedCount`: `het` — không mục nào hỏng; `khong-muc` — mọi mục hỏng; còn lại `mot-phan`. */
  readonly loai: 'het' | 'mot-phan' | 'khong-muc';
  readonly tong: number;
  readonly soThanhCong: number;
  readonly soHong: number;
  /** Id đã xong — màn bỏ chúng khỏi lựa chọn. */
  readonly idThanhCong: readonly string[];
  /** Mục hỏng, đúng thứ tự gửi — màn giữ chúng trong lựa chọn. */
  readonly hong: readonly MucHong[];
  /** Mã theo dõi của request — vào phần chi tiết của hộp kết quả. */
  readonly traceId: string;
}

/**
 * Đọc `data` của một response hàng loạt. Phán quyết thành công hay hỏng đi theo `failedCount` — trường hợp đồng bắt FE
 * đọc (users.md §13) —, không suy từ `items`: `failedCount` khác 0 thì KHÔNG BAO GIỜ ra `het`, kể cả khi không mục nào
 * mang `error`. Id thành công chỉ là mục có `error` `null`.
 */
export function docKetQuaHangLoat(kq: BulkResult, traceId: string): KetQuaHangLoat {
  const tong = kq.items.length;
  const hong = kq.items.flatMap((m) => (m.error ? [{ id: m.id, error: m.error }] : []));
  const idThanhCong = kq.items.filter((m) => m.error === null).map((m) => m.id);
  const loai = kq.failedCount <= 0 ? 'het' : kq.failedCount >= tong ? 'khong-muc' : 'mot-phan';
  return {
    loai,
    tong,
    soThanhCong: kq.succeeded,
    soHong: kq.failedCount,
    idThanhCong,
    hong,
    traceId,
  };
}

/**
 * `POST` một lô `{ items }` rồi đọc kết quả. Request KHÔNG mang `MAN_TU_HIEN_LOI`: lỗi của cả request (400, 403, 429,
 * mất kết nối) đi hộp thông báo lỗi của interceptor, không mục nào chạy (users.md §13 *Lỗi của request*). Không
 * retry — `POST` (luật F52).
 */
export function guiHangLoat(
  http: HttpClient,
  duongDan: string,
  items: readonly BulkItemRequest[],
): Observable<KetQuaHangLoat> {
  return http.post<ApiResult<BulkResult>>(duongDan, { items }).pipe(
    timeout(TIMEOUT_HANG_LOAT),
    map((res) => docKetQuaHangLoat(unwrapData(res), res.traceId)),
  );
}

/**
 * Câu của lỗi một mục: `loi.<mã>` kèm `messageParams`, rồi câu BE, rồi câu dự phòng — đúng ba bậc của `dichLoi`
 * (08-i18n.md §5.4). Mục mang envelope nên `status` không được đọc.
 */
export function cauLoiMuc(translate: TranslateService, loi: BulkItemError): string {
  return dichLoi(
    translate,
    { success: false, data: null, traceId: '', error: { ...loi, fieldErrors: null } },
    0,
  );
}
