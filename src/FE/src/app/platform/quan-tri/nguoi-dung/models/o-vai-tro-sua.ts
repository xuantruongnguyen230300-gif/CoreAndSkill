import type { KieuOVaiTro, YeuCauVaiTroSua } from './nguoi-dung-hop.model';
import type { NguoiDung } from './nguoi-dung.model';

/**
 * Ca của ô "Vai trò" ở hộp sửa (Design/Screens/10-nguoi-dung.md): đích mang cờ quản trị đơn vị → `toan-quyen`; thiếu quyền
 * gán vai trò (`core.user.assign-role` và `core.role.read` — nguồn tìm cần `core.role.read`) → `chi-doc`, không ẩn; còn
 * lại → `sua`. Hàm thuần: màn truyền cờ quyền đã tính.
 */
export function kieuOVaiTroSua(nd: NguoiDung, coTheGanVaiTro: boolean): KieuOVaiTro {
  if (nd.hasPermissionBypass) return 'toan-quyen';
  return coTheGanVaiTro ? 'sua' : 'chi-doc';
}

/** Hộp nộp tập vai trò thế nào: chỉ ca `sua` gửi tập đang chọn; hai ca còn lại gửi lại ĐÚNG tập hiện có (users.md §6). */
export function yeuCauVaiTroSua(kieu: KieuOVaiTro, tapDich: readonly string[]): YeuCauVaiTroSua {
  return kieu === 'sua' ? { kieu: 'sua', tapDich } : { kieu: 'giu' };
}
