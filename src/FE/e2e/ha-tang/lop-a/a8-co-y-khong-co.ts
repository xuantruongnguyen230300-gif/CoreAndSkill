import type { Page } from '@playwright/test';

import { choTrangYen, phepDo } from './chung';

/** Một dòng của bảng *Cố ý không có* mà gọi tên được phần tử — dòng chỉ tả một trạng thái thì không có ở đây. */
export interface PhanTuCoYKhongCo {
  /** Tên cho thông điệp đỏ. */
  readonly ten: string;
  /** Bộ chọn CSS của phần tử không được có mặt. */
  readonly boChon: string;
  /** Dòng spec, dạng `docs/Design/Screens/...:dòng`. */
  readonly nguon: string;
  /** Số phần tử TỐI ĐA được phép (mặc định 0). */
  readonly toiDa?: number;
}

/**
 * Bảng *Cố ý không có* của `Screens/01-dang-nhap.md` (dòng 129-139) — phần gọi tên được phần tử. MỘT form cho mọi tài
 * khoản (ADR-0162), nên một danh sách cho mọi trạng thái của màn: ô gõ mã đơn vị và liên kết *Quản trị hệ thống* đã gỡ,
 * ô Đơn vị là `Combobox` (ô gõ `autocomplete="off"`). Các dòng không đo: *giá trị chọn sẵn khác mã đã nhớ*, *mục đơn vị
 * đã ngưng*, *tên hay logo đơn vị làm thương hiệu*, *SSO* (trạng thái hay dữ liệu, không có phần tử nào gọi tên được
 * trước khi đăng nhập), đúng như quy định của 06-testing-strategy.md §6.1.
 */
export const KHONG_CO_DANG_NHAP: readonly PhanTuCoYKhongCo[] = [
  {
    ten: 'ô gõ mã đơn vị (thay bằng ô chọn Đơn vị)',
    boChon: 'input[autocomplete="organization"]',
    nguon: 'docs/Design/Screens/01-dang-nhap.md:131',
  },
  {
    // Spec: khung không có liên kết nào — liên kết Quản trị hệ thống / chuyển chế độ đã gỡ, liên kết quên mật khẩu bị cấm.
    ten: 'liên kết trong khung (Quản trị hệ thống đã gỡ; không liên kết quên mật khẩu)',
    boChon: 'main a',
    nguon: 'docs/Design/Screens/01-dang-nhap.md:131, 137',
  },
  {
    ten: 'ảnh logo trong khung',
    boChon: 'main img, main [role="img"]',
    nguon: 'docs/Design/Screens/01-dang-nhap.md:135',
  },
  {
    ten: 'ô ghi nhớ đăng nhập',
    boChon: 'main input[type="checkbox"], main [role="checkbox"], main [role="switch"]',
    nguon: 'docs/Design/Screens/01-dang-nhap.md:136',
  },
  {
    ten: 'LanguageSwitcher khi CORE_I18N.languages chỉ có một mục',
    boChon: 'app-language-switcher',
    nguon: 'docs/Design/Screens/01-dang-nhap.md:139',
  },
];

/**
 * A8 — phần tử ghi ở bảng *Cố ý không có* của spec màn thì không có trong DOM, ở mọi trạng thái được kiểm.
 * Người gọi truyền danh sách của màn (đọc từ bảng của spec màn) và gọi phép đo ở MỌI trạng thái của màn.
 */
export const a8CoYKhongCo = phepDo(
  {
    ma: 'A8',
    ten: 'phần tử ghi ở bảng "Cố ý không có" không có trong DOM',
    nguon: [
      'docs/Design/Screens/01-dang-nhap.md:129-139 (bảng Cố ý không có — căn cứ từng dòng ở thông điệp)',
    ],
  },
  async (page: Page, danhSach: readonly PhanTuCoYKhongCo[]) => {
    await choTrangYen(page);
    const viPham: string[] = [];
    for (const p of danhSach) {
      const so = await page.locator(p.boChon).count();
      if (so > (p.toiDa ?? 0))
        viPham.push(
          `${p.ten}: tìm thấy ${so} phần tử khớp "${p.boChon}", tối đa ${p.toiDa ?? 0} — ${p.nguon}`,
        );
    }
    return { viPham };
  },
);
