import { TranslateService } from '@ngx-translate/core';

import { KhaiBaoTruong } from './nhap-tep.model';

/**
 * Khuôn ngày máy chủ nhận — allowlist của Core (docs/contracts/exports.md §2 *Phần trình bày*). Ngoài tập này là 400
 * `CORE.VALIDATION.FAILED` trên `Presentation`, nên kiểu chỉ cho đúng bốn chuỗi.
 */
export const DINH_DANG_NGAY_NHAP = [
  'dd/MM/yyyy',
  'MM/dd/yyyy',
  'dd.MM.yyyy',
  'dd-MM-yyyy',
] as const;
export type DinhDangNgayNhap = (typeof DINH_DANG_NGAY_NHAP)[number];

/** Khuôn của giao diện tiếng Việt (ADR-0158 quyết định 37) — ngôn ngữ duy nhất của Core hôm nay. */
export const DINH_DANG_NGAY_MAC_DINH: DinhDangNgayNhap = 'dd/MM/yyyy';

/**
 * Khoá dịch CHUNG của nhãn cột *Lỗi* cuối tệp dòng lỗi (ADR-0158 quyết định 43). Nguồn HTTP và mọi nguồn trong bộ nhớ dùng hằng
 * này — không nguồn nào khai khoá riêng, để nhãn cột lỗi ở mọi tệp dòng lỗi và nhãn bị bỏ qua im lặng khi nhập lại là một.
 */
export const KHOA_NHAN_COT_LOI = 'chung.nhapTep.cotLoi';

/** Phần trình bày — JSON gửi kèm mỗi request tệp mẫu, kiểm trước, thực hiện. Mọi khoá tuỳ chọn. */
export interface PhanTrinhBayNhap {
  /** Khoá cột → nhãn. */
  readonly labels: Readonly<Record<string, string>>;
  /** Khoá cột `choice`, `boolean` → mã → nhãn. */
  readonly options: Readonly<Record<string, Readonly<Record<string, string>>>>;
  readonly dateFormat: DinhDangNgayNhap;
  /** Nhãn cột cuối của tệp dòng lỗi; vắng thì máy chủ dùng khoá `errors`. Nhập lại tệp dòng lỗi: tiêu đề này bị bỏ qua im lặng. */
  readonly errorColumn?: string;
}

/**
 * Chữ đã dịch của một khoá; `null` khi chưa có bản dịch — `instant` trả lại chính khoá. Gửi khoá thô làm nhãn thì tệp mẫu
 * mang tiêu đề `hocSinh.truong.ma`, nên bỏ: máy chủ khớp bằng khoá cột, mã — điều ADR-0158 quyết định 7 cũng nói cho
 * trường hợp thiếu nhãn.
 */
function chuDaDich(translate: TranslateService, khoa: string): string | null {
  const chu = translate.instant(khoa);
  return typeof chu === 'string' && chu.trim() !== '' && chu !== khoa ? chu : null;
}

/**
 * Dựng phần trình bày từ khai báo trường và ngôn ngữ ĐANG DÙNG — gọi lúc gửi, không giữ bản dựng sẵn, vì người dùng đổi
 * ngôn ngữ giữa hai lần mở hộp. Máy chủ không giữ chữ hiển thị nào (ADR-0158 quyết định 7).
 */
export function dungPhanTrinhBay(
  truong: readonly KhaiBaoTruong[],
  translate: TranslateService,
  dateFormat: DinhDangNgayNhap = DINH_DANG_NGAY_MAC_DINH,
): PhanTrinhBayNhap {
  const labels: Record<string, string> = {};
  const options: Record<string, Record<string, string>> = {};
  for (const t of truong) {
    const nhan = chuDaDich(translate, t.labelKey);
    if (nhan !== null) {
      labels[t.key] = nhan;
    }
    if (t.type === 'choice' || t.type === 'boolean') {
      const nhanMa: Record<string, string> = {};
      for (const lc of t.options) {
        const nhanLc = chuDaDich(translate, lc.labelKey);
        if (nhanLc !== null) {
          nhanMa[lc.code] = nhanLc;
        }
      }
      if (Object.keys(nhanMa).length > 0) {
        options[t.key] = nhanMa;
      }
    }
  }
  const errorColumn = chuDaDich(translate, KHOA_NHAN_COT_LOI);
  return { labels, options, dateFormat, ...(errorColumn === null ? {} : { errorColumn }) };
}
