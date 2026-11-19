/**
 * Ghi nhớ lựa chọn thu gọn dải điều hướng THEO MÁY (Design/Components/AppShell.md hành vi 6, 27;
 * wiki-core/fe/14-security.md §6.3): mọi lần đọc, ghi bọc `try/catch` (chế độ riêng tư, người dùng chặn lưu trữ);
 * giá trị lạ suy giảm êm về mặc định (dải đầy đủ). Đăng xuất KHÔNG dọn khoá này: nó thuộc về máy, không thuộc
 * về người dùng. Dải điều hướng không đụng `localStorage` — việc này của tầng smart.
 */
const KHOA_THU_GON = 'sidenav.collapsed';

export function docThuGon(): boolean {
  try {
    return localStorage.getItem(KHOA_THU_GON) === 'true';
  } catch {
    return false;
  }
}

export function ghiThuGon(thuGon: boolean): void {
  try {
    localStorage.setItem(KHOA_THU_GON, String(thuGon));
  } catch {
    // Không lưu được thì lựa chọn chỉ có hiệu lực trong phiên này — không có gì để báo.
  }
}
