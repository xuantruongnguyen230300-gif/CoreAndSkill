import { HttpClient, HttpContext, HttpResponse } from '@angular/common/http';
import { TranslateService } from '@ngx-translate/core';
import { Observable, catchError, map, switchMap, throwError, timeout } from 'rxjs';

import { ApiFailureError, ApiResult, MAN_TU_HIEN_LOI } from '../http/api-result.model';
import { TIMEOUT_MAC_DINH, TIMEOUT_XUAT_FILE } from '../http/timeout';
import { unwrapData } from '../http/unwrap';
import { ViecNenBiHuyError, loiTuViecNen, theoDoiViecNen } from '../jobs/theo-doi-viec-nen';
import { ViecNen } from '../jobs/viec-nen.model';
import { KetQuaNhapDto, KhoiTaoViecNhapDto } from './nhap-tep.dto';
import { nhanHoaLoiLechCot } from './nhan-cot';
import { sangKetQuaNhap } from './nhap-tep.mapper';
import { KhaiBaoTruong, NguonNhapTep, SuKienNhap } from './nhap-tep.model';
import {
  DINH_DANG_NGAY_MAC_DINH,
  DinhDangNgayNhap,
  PhanTrinhBayNhap,
  dungPhanTrinhBay,
} from './phan-trinh-bay';

/**
 * Nguồn nhập theo khuôn HTTP — nối hai bước của docs/contracts/exports.md §2: tệp mẫu (§2.1) → nhập (§2.2, luôn chạy nền), rồi
 * hỏi `GET /core/jobs/{id}` tới trạng thái cuối (ADR-0158 quyết định 19, 32). Không bước kiểm trước.
 */

/**
 * Timeout của request gửi tệp: máy chủ kiểm cả tệp (tiêu đề, trần số dòng) NGAY trong request rồi mới tạo việc, và tệp lên tới
 * `Core:File:MaxUploadMb`. Không vượt `TIMEOUT_XUAT_FILE` (F53); việc xong lâu hơn thì đi đường mã việc, không nâng hằng này.
 */
export const TIMEOUT_NHAP_TEP = 120_000;

/**
 * Request của form nhập (tệp mẫu, gửi tệp) mang `MAN_TU_HIEN_LOI`: form hiện lỗi cả tệp ngay dưới ô chọn tệp, không mở hộp lỗi riêng
 * (ADR-0158 quyết định 23, sửa theo luồng form). Lớp lỗi xuyên suốt vẫn mở hộp (F41). Tải tệp dòng lỗi KHÔNG mang cờ: nó chạy
 * sau khi form đã đóng, lỗi đi đường chuẩn.
 */
const NGU_CANH_FORM = new HttpContext().set(MAN_TU_HIEN_LOI, true);

/** Đường tải tệp kết quả (files.md §2) — không phụ thuộc tài nguyên đang nhập. */
const DUONG_DAN_TEP = '/core/files';

/**
 * `POST` multipart: phần `file` và phần `presentation` — chuỗi JSON của phần trình bày (exports.md §2.2). Không retry
 * (F52); `Content-Type` do trình duyệt đặt kèm boundary.
 */
function guiTep<T>(
  http: HttpClient,
  duongDan: string,
  tep: File,
  phanTrinhBay: PhanTrinhBayNhap,
): Observable<T> {
  const form = new FormData();
  form.append('file', tep, tep.name);
  form.append('presentation', JSON.stringify(phanTrinhBay));
  return http
    .post<ApiResult<T>>(duongDan, form, { context: NGU_CANH_FORM })
    .pipe(timeout(TIMEOUT_NHAP_TEP), map(unwrapData));
}

/**
 * Tệp mẫu: `POST` JSON `{ presentation }` (exports.md §2.1) — `POST` nên `authInterceptor` gắn `X-XSRF-TOKEN`, không cần
 * dấu `CO_TAC_DUNG_PHU`. Tên tệp do nơi gọi đọc từ `Content-Disposition` qua `luuTepXuat`.
 */
function taiTepMau(
  http: HttpClient,
  duongDan: string,
  phanTrinhBay: PhanTrinhBayNhap,
): Observable<HttpResponse<Blob>> {
  return http
    .post(
      duongDan,
      { presentation: phanTrinhBay },
      { responseType: 'blob', observe: 'response', context: NGU_CANH_FORM },
    )
    .pipe(timeout(TIMEOUT_MAC_DINH));
}

/** Tệp kết quả: `GET /core/files/{id}` (files.md §2) — không endpoint đòi token. */
function taiTepKetQua(http: HttpClient, fileId: string): Observable<HttpResponse<Blob>> {
  return http
    .get(`${DUONG_DAN_TEP}/${encodeURIComponent(fileId)}`, {
      responseType: 'blob',
      observe: 'response',
    })
    .pipe(timeout(TIMEOUT_XUAT_FILE));
}

/** Bối cảnh dựng phần trình bày: ngôn ngữ ĐANG DÙNG (qua `translate`) và khuôn ngày thuộc allowlist của Core. */
export interface BoiCanhNhapHttp {
  readonly translate: TranslateService;
  /** Mặc định `dd/MM/yyyy` — khuôn của giao diện tiếng Việt. */
  readonly dateFormat?: DinhDangNgayNhap;
}

/**
 * Một lần đọc việc → một sự kiện. Việc chưa kết thúc là tiến độ; `succeeded` là kết quả; `failed` thành lỗi có mã;
 * `cancelled` — v1 không đường nào đặt — thành lỗi thường (không có mã BE để dịch, không tự chế mã). Ném trong `map`
 * thì luồng kết thúc bằng lỗi, nên `result` luôn là sự kiện cuối.
 */
function sangSuKien(viec: ViecNen<KetQuaNhapDto>): SuKienNhap {
  switch (viec.status) {
    case 'succeeded':
      if (viec.result === null) {
        // Việc thành công mà không có kết quả là phản hồi sai hợp đồng jobs.md §1.
        throw new ApiFailureError(null, 200);
      }
      return { type: 'result', result: sangKetQuaNhap(viec.result, viec.resultFileId) };
    case 'failed':
      throw loiTuViecNen(viec);
    case 'cancelled':
      throw new ViecNenBiHuyError();
    default:
      return { type: 'progress', status: viec.status, percent: viec.progress };
  }
}

/**
 * Dựng nguồn nhập cho một tài nguyên. `duongDan` là đường dẫn gốc của tài nguyên, viết ngắn như mọi lời gọi HTTP (F19),
 * ví dụ `/core/users`; hai bước nối thêm `/import/template`, `/import`. `truong` là khai báo trường của danh mục (quyết
 * định 35); mỗi request mang phần trình bày dựng từ đó LÚC GỬI (quyết định 7, 19). Tệp mẫu và gửi tệp mang `MAN_TU_HIEN_LOI` (form hiện lỗi); tải tệp
 * dòng lỗi thì không.
 *
 * Không cấp `limits`: FE không giữ bản sao khoá cấu hình BE (quyết định 43).
 */
export function dungNguonNhapHttp(
  http: HttpClient,
  duongDan: string,
  truong: readonly KhaiBaoTruong[],
  boiCanh: BoiCanhNhapHttp,
): NguonNhapTep {
  const trinhBay = (): PhanTrinhBayNhap =>
    dungPhanTrinhBay(truong, boiCanh.translate, boiCanh.dateFormat ?? DINH_DANG_NGAY_MAC_DINH);
  return {
    downloadTemplate: () => taiTepMau(http, `${duongDan}/import/template`, trinhBay()),
    execute: (file): Observable<SuKienNhap> =>
      guiTep<KhoiTaoViecNhapDto>(http, `${duongDan}/import`, file, trinhBay()).pipe(
        switchMap(({ jobId }) =>
          theoDoiViecNen<KetQuaNhapDto, KetQuaNhapDto>(http, jobId, (r) => r),
        ),
        map(sangSuKien),
        // `COLUMNS_MISMATCH` nêu NHÃN cột, không khoá kỹ thuật (máy chủ trả khoá; nơi biết nhãn là FE).
        catchError((e: unknown) =>
          throwError(() => nhanHoaLoiLechCot(e, truong, boiCanh.translate)),
        ),
      ),
    downloadResultFile: (fileId) => taiTepKetQua(http, fileId),
  };
}
