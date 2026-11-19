import { TranslateService } from '@ngx-translate/core';

import { ApiFailureError, MessageParams } from '../http/api-result.model';
import { KhaiBaoTruong } from './nhap-tep.model';

/** Mã lỗi cả tệp mang danh sách cột trong `messageParams` — exports.md §2.2 bảng *Lỗi*. */
const MA_LECH_COT = 'CORE.IMPORT.COLUMNS_MISMATCH';
/** Hai khoá của `messageParams` mang danh sách cột nối bằng dấu phẩy. */
const KHOA_DANH_SACH_COT = ['MissingColumns', 'DuplicateColumns'] as const;

/**
 * Khoá cột → nhãn đã dịch của khai báo trường, khoá viết thường để so không phân biệt hoa thường (cùng luật khớp tiêu đề).
 * Nhãn chưa có bản dịch (`instant` trả lại chính khoá dịch) bị bỏ — khoá cột giữ nguyên, không hiện khoá dịch thô.
 */
function bangNhan(
  truong: readonly KhaiBaoTruong[],
  translate: TranslateService,
): Map<string, string> {
  const bang = new Map<string, string>();
  for (const t of truong) {
    const nhan = translate.instant(t.labelKey);
    if (typeof nhan === 'string' && nhan.trim() !== '' && nhan !== t.labelKey) {
      bang.set(t.key.trim().toLowerCase(), nhan);
    }
  }
  return bang;
}

/** Đổi từng phần tử của danh sách nối bằng dấu phẩy: khoá có trong bảng thành nhãn, còn lại giữ NGUYÊN. */
function doiDanhSach(danhSach: string, bang: ReadonlyMap<string, string>): string {
  return danhSach
    .split(',')
    .map((p) => p.trim())
    .filter((p) => p !== '')
    .map((p) => bang.get(p.toLowerCase()) ?? p)
    .join(', ');
}

/**
 * Câu `CORE.IMPORT.COLUMNS_MISMATCH` phải nêu NHÃN cột người dùng thấy ("Họ tên"), không khoá kỹ thuật ("name"): máy chủ
 * và nguồn trong bộ nhớ trả khoá, nơi biết nhãn là FE — khai báo trường cùng ngôn ngữ đang dùng (ADR-0158 quyết định 7, 35).
 * Đổi `MissingColumns`, `DuplicateColumns`; khoá không có trong khai báo trường giữ nguyên; tham số khác không đụng tới.
 */
export function nhanHoaThamSoLechCot(
  messageParams: MessageParams | null,
  truong: readonly KhaiBaoTruong[],
  translate: TranslateService,
): MessageParams | null {
  if (messageParams === null) return null;
  const bang = bangNhan(truong, translate);
  const moi: Record<string, string> = { ...messageParams };
  for (const khoa of KHOA_DANH_SACH_COT) {
    const gt = messageParams[khoa];
    if (typeof gt === 'string') moi[khoa] = doiDanhSach(gt, bang);
  }
  return moi;
}

/**
 * Lỗi `COLUMNS_MISMATCH` của request nhập với danh sách cột đã đổi sang nhãn; lỗi khác trả nguyên. Giữ `status`, `type`,
 * `traceId` — chỉ `messageParams` đổi.
 */
export function nhanHoaLoiLechCot(
  loi: unknown,
  truong: readonly KhaiBaoTruong[],
  translate: TranslateService,
): unknown {
  if (
    !(loi instanceof ApiFailureError) ||
    loi.body === null ||
    loi.body.error.code !== MA_LECH_COT
  ) {
    return loi;
  }
  const { body } = loi;
  return new ApiFailureError(
    {
      ...body,
      error: {
        ...body.error,
        messageParams: nhanHoaThamSoLechCot(body.error.messageParams, truong, translate),
      },
    },
    loi.status,
  );
}
