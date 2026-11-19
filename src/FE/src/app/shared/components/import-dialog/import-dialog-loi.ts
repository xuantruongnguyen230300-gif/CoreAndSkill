import { TranslateService } from '@ngx-translate/core';

import { ApiFailureError } from '../../../core/http/api-result.model';
import { dichLoi, dichLoiBatKy } from '../../../core/http/dich-loi';
import { ViecNenBiHuyError } from '../../../core/jobs/theo-doi-viec-nen';

/** Khoá câu của form — nhóm `chung.nhapTep.*` (ImportDialog.md mục *Khoá i18n*). */
export const KHOA_NHAP_TEP = {
  tieuDe: 'chung.nhapTep.tieuDe',
  nhanTep: 'chung.nhapTep.nhanTep',
  luatDuoi: 'chung.nhapTep.luatDuoi',
  luatGioiHan: 'chung.nhapTep.luatGioiHan',
  luatDungLuong: 'chung.nhapTep.luatDungLuong',
  luatSoDong: 'chung.nhapTep.luatSoDong',
  keoTha: 'chung.nhapTep.keoTha',
  chonTep: 'chung.nhapTep.chonTep',
  daChon: 'chung.nhapTep.daChon',
  boTep: 'chung.nhapTep.boTep',
  taiMau: 'chung.nhapTep.taiMau',
  nhap: 'chung.nhapTep.nhap',
  dangXuLy: 'chung.nhapTep.dangXuLy',
  chuaChonTep: 'chung.nhapTep.chuaChonTep',
  saiDuoi: 'chung.nhapTep.saiDuoi',
  loiTaiMau: 'chung.nhapTep.loiTaiMau',
  matTheoDoi: 'chung.nhapTep.matTheoDoi',
  viecHong: 'chung.nhapTep.viecHong',
} as const;

/** Việc nền `failed` thành `ApiFailureError` có envelope mà `status` 0 (`loiTuViecNen`) — không phải phản hồi HTTP lỗi. */
function laLoiCuaViec(e: unknown): e is ApiFailureError {
  return (
    e instanceof ApiFailureError &&
    e.status === 0 &&
    e.body !== null &&
    e.body.error.code.startsWith('CORE.JOB.')
  );
}

/**
 * Câu lỗi của bước nhập, hiện NGAY DƯỚI ô Tệp (ImportDialog.md mục *Luồng trong hộp*, ADR-0158 quyết định 23). Request của
 * nguồn mang `MAN_TU_HIEN_LOI`, nên interceptor không mở hộp: form tự hiện. `null` khi lỗi thuộc lớp xuyên suốt (5xx,
 * `CORE.AUTH.*`) — interceptor luôn mở hộp cho lớp đó (F41), form không hiện lần hai.
 *
 * - Việc `cancelled` → `viecHong`; việc `failed` (mã `CORE.JOB.*`) → câu của mã.
 * - Mọi lỗi khác SAU khi đã có việc (`coViec`) → `matTheoDoi`: việc có thể vẫn chạy trên máy chủ.
 * - Còn lại — lỗi cả tệp từ request — câu của mã (`COLUMNS_MISMATCH` theo khối tuỳ chọn của câu dịch), hay câu phía client.
 */
export function cauLoiNhap(
  translate: TranslateService,
  e: unknown,
  coViec: boolean,
): string | null {
  if (e instanceof ViecNenBiHuyError) return translate.instant(KHOA_NHAP_TEP.viecHong);
  if (laLoiCuaViec(e)) return dichLoi(translate, e.body, e.status);
  if (coViec) return translate.instant(KHOA_NHAP_TEP.matTheoDoi);
  return dichLoiBatKy(translate, e);
}

/** Câu lỗi tải tệp mẫu: có mã thì câu của mã, không có (không phản hồi HTTP) thì câu riêng của việc tải mẫu. */
export function cauLoiTaiMau(translate: TranslateService, e: unknown): string | null {
  return e instanceof ApiFailureError
    ? dichLoiBatKy(translate, e)
    : translate.instant(KHOA_NHAP_TEP.loiTaiMau);
}
