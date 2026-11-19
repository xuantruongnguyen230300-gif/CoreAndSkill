/**
 * Mã đơn vị đăng nhập gần nhất, nhớ THEO MÁY (ADR-0162 quyết định 5; Design/Screens/01-dang-nhap.md mục *Nhớ lựa chọn*):
 * một khoá `localStorage`, giá trị là mã đơn vị — mọi đơn vị, kể cả đơn vị hệ thống. Ghi SAU khi đăng nhập thành
 * công; đăng xuất không xoá (sở thích của máy, không phải danh tính). Mọi lần đọc, ghi, xoá bọc `try/catch` (chế
 * độ riêng tư, người dùng chặn lưu trữ): không dùng được thì coi như vắng (wiki-core/fe/14-security.md §6.3).
 * Không cookie, không `sessionStorage` — mất khi đóng trình duyệt là mất đúng thứ cần nhớ.
 */
export const KHOA_DON_VI_DA_NHO = 'core.last-tenant-code';

export function docDonViDaNho(): string | null {
  try {
    const ma = localStorage.getItem(KHOA_DON_VI_DA_NHO);
    return ma ? ma : null;
  } catch {
    return null;
  }
}

export function ghiDonViDaNho(ma: string): void {
  try {
    localStorage.setItem(KHOA_DON_VI_DA_NHO, ma);
  } catch {
    // Không lưu được thì lần sau chọn lại — không có gì để báo.
  }
}

/** Mã đã nhớ không còn trong danh sách (đơn vị đã ngưng) thì bỏ khoá. */
export function xoaDonViDaNho(): void {
  try {
    localStorage.removeItem(KHOA_DON_VI_DA_NHO);
  } catch {
    // Như `ghiDonViDaNho`.
  }
}
