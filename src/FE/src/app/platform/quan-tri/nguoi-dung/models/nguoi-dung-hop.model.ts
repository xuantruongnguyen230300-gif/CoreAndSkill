import type { FormControl, FormGroup } from '@angular/forms';

import type { CoreComboboxOption } from '../../../../shared/components/combobox/public-api';

/**
 * Hình dạng form và giá trị các hộp thoại khu người dùng — MỘT nơi khai để page và các component
 * hộp (`components/`) cùng nói về nó mà component không phải import store (ADR-0049 điều 4).
 * Chỉ là kiểu: không logic, không DTO.
 */

export type SuaNguoiDungForm = FormGroup<{
  email: FormControl<string>;
  fullName: FormControl<string>;
  /** Chỉ nhận lỗi máy chủ của ô "Vai trò" — tập đang chọn do `GanVaiTroChonStore` giữ (xem store). */
  roleIds: FormControl<readonly string[]>;
}>;
export interface LoiTruongSuaNguoiDung {
  readonly email: string | null;
  readonly fullName: string | null;
  readonly roleIds: string | null;
}

/** Cách hộp sửa nộp tập vai trò (Screens/10): sửa được ô chọn, hay giữ đúng tập hiện có. */
export type YeuCauVaiTroSua =
  { readonly kieu: 'sua'; readonly tapDich: readonly string[] } | { readonly kieu: 'giu' };

/**
 * Ba ca của ô "Vai trò" (Design/Screens/10-nguoi-dung.md, hộp "Sửa người dùng"): `sua` — chọn nhiều, bắt buộc ít nhất một;
 * `chi-doc` — thiếu quyền gán vai trò: hình chỉ đọc, token là vai trò hiện có; `toan-quyen` — đích mang cờ quản trị đơn
 * vị: chữ chỉ đọc "Toàn quyền — quản trị đơn vị".
 */
export type KieuOVaiTro = 'sua' | 'chi-doc' | 'toan-quyen';

/** Hộp thoại nào đang mở ở màn chi tiết — `null` là không hộp nào. */
export type LoaiHopChiTiet = 'sua' | 'dat-lai' | null;

export type DatLaiMatKhauForm = FormGroup<{ tempPassword: FormControl<string> }>;

export type TenTruongTaoNguoiDung = 'userName' | 'email' | 'fullName' | 'tempPassword';
export type TaoNguoiDungForm = FormGroup<
  Record<TenTruongTaoNguoiDung, FormControl<string>> & { roleIds: FormControl<readonly string[]> }
>;
/** Câu lỗi từng ô của hộp tạo — gồm cả ô "Vai trò" (`fieldErrors["RoleIds"]`, users.md §5). */
export type LoiTruongTaoNguoiDung = Readonly<
  Record<TenTruongTaoNguoiDung | 'roleIds', string | null>
>;

/** Trạng thái một ô chọn vai trò, gói thành MỘT giá trị để `input()` của component hộp nhận. */
export interface VaiTroChon {
  readonly options: readonly CoreComboboxOption[];
  readonly loading: boolean;
  /** Câu lỗi của lần tìm gần nhất (`TraCuuVaiTroStore.error`) — hộp hiện nó thay cho danh sách; `null` khi không lỗi. */
  readonly error: string | null;
  readonly selected: readonly string[];
}
