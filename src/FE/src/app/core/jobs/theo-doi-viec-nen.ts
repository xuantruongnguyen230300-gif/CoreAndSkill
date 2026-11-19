import { HttpClient, HttpContext } from '@angular/common/http';
import { Observable, map, repeat, takeWhile, timeout } from 'rxjs';

import { ApiFailureError, ApiResult, MAN_TU_HIEN_LOI } from '../http/api-result.model';
import { TIMEOUT_MAC_DINH } from '../http/timeout';
import { unwrapData } from '../http/unwrap';
import { ViecNenDto } from './viec-nen.dto';
import { sangViecNen } from './viec-nen.mapper';
import { ViecNen, laTrangThaiCuoi } from './viec-nen.model';

/**
 * Hỏi việc chạy nền — CHỖ DUY NHẤT trong FE gọi `GET /core/jobs/{id}` (ADR-0158 quyết định 19). Việc nền khác dùng lại
 * hàm ở đây, không viết vòng hỏi thứ hai. Hợp đồng: docs/contracts/jobs.md §1.
 */

/** Khoảng nghỉ giữa hai lần hỏi — ADR-0158 quyết định 19. Mỗi hộp đang chạy là một request mỗi khoảng này, tính vào giới hạn tần suất. */
export const KHOANG_HOI_VIEC_NEN_MS = 2_000;

/**
 * Một lần `GET`, mang `MAN_TU_HIEN_LOI`: nơi theo dõi việc (form nhập) hiện lỗi của lần hỏi trong chính nó (F43 — request nối
 * tiếp trong cùng luồng). Lớp lỗi xuyên suốt vẫn mở hộp (F41).
 * Không retry — F52 chưa có hàm dùng chung `thuLaiKhiLoiMang`; lỗi mạng một lần là lỗi của luồng.
 */
const NGU_CANH = new HttpContext().set(MAN_TU_HIEN_LOI, true);

export function hoiViecNen<TKetQuaDto, TKetQua>(
  http: HttpClient,
  id: string,
  docKetQua: (ketQua: TKetQuaDto) => TKetQua,
): Observable<ViecNen<TKetQua>> {
  return http
    .get<ApiResult<ViecNenDto<TKetQuaDto>>>(`/core/jobs/${encodeURIComponent(id)}`, {
      context: NGU_CANH,
    })
    .pipe(
      timeout(TIMEOUT_MAC_DINH),
      map((res) => sangViecNen(unwrapData(res), res.traceId, docKetQua)),
    );
}

/**
 * Hỏi theo chu kỳ tới trạng thái cuối: phát MỌI lần đọc, kể cả lần cuối (`succeeded`, `failed` hay `cancelled`) rồi
 * hoàn tất. Lần đầu hỏi ngay; các lần sau nghỉ `khoang` SAU khi lần trước trả về — không chồng request khi máy chủ chậm.
 * Hủy đăng ký là dừng hỏi; việc KHÔNG bị huỷ (không có endpoint huỷ việc, jobs.md §1). Lỗi của một lần hỏi kết thúc luồng.
 */
export function theoDoiViecNen<TKetQuaDto, TKetQua>(
  http: HttpClient,
  id: string,
  docKetQua: (ketQua: TKetQuaDto) => TKetQua,
  khoang: number = KHOANG_HOI_VIEC_NEN_MS,
): Observable<ViecNen<TKetQua>> {
  return hoiViecNen(http, id, docKetQua).pipe(
    repeat({ delay: khoang }),
    takeWhile((viec) => !laTrangThaiCuoi(viec.status), true),
  );
}

/**
 * Việc `failed` thành lỗi cùng loại với mọi lỗi khác (jobs.md §1: *FE dựng câu từ ba mã này đúng như mọi mã khác*),
 * để nơi hiện lỗi dùng một đường `dichLoiBatKy`. Phần bọc tạm: BE không gửi `type` cho lỗi của việc — đặt `Job`,
 * trường dev-facing, không ai rẽ nhánh theo nó. `status` 0 vì đây không phải một phản hồi HTTP lỗi. `error` vắng ở việc
 * `failed` là phản hồi sai hợp đồng — không envelope kèm status 200 ra mã phía client `INVALID_RESPONSE` (F45), không tự chế mã `CORE.JOB.*`.
 */
export function loiTuViecNen(viec: ViecNen<unknown>): ApiFailureError {
  if (viec.error === null) {
    return new ApiFailureError(null, 200);
  }
  return new ApiFailureError({
    success: false,
    data: null,
    traceId: viec.traceId,
    error: {
      code: viec.error.code,
      type: 'Job',
      message: viec.error.message,
      messageParams: viec.error.messageParams,
      fieldErrors: null,
    },
  });
}

/** Việc kết thúc `cancelled` — v1 không đường nào đặt nó (jobs.md §1); không có mã BE để dịch nên không tự chế mã. */
export class ViecNenBiHuyError extends Error {
  constructor() {
    super('Việc nền đã bị huỷ trước khi xong.');
    this.name = 'ViecNenBiHuyError';
  }
}
