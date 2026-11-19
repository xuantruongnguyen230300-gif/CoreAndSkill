// Bộ ca khởi động theo kịch bản — gom những thứ MỌI màn sau đăng nhập đều cần (token XSRF, `me`, menu)
// để spec không phải nhớ từng ca. Dùng: `apiGia.khaiBao(...kichBanQuanTriDonVi(), danhSachNguoiDungCoDuLieu())`.
// Ca khai sau thay ca khai trước cùng phương thức + đường dẫn, nên spec đổi một ca chỉ cần khai lại nó.
import type { CaGia } from '../ha-tang/api-gia';
import { cheDoXemChuaLuu } from './che-do-xem';
import { danhSachDonViDangNhap } from './don-vi-dang-nhap';
import { baoLoiClient, meChuaDangNhap, tokenXsrf } from './khoi-dong';
import {
  menuQuanTriDonVi,
  menuVanHanhHeThong,
  meQuanTriBatBuocDoiMatKhau,
  meQuanTriDonVi,
  meVanHanhBatBuocDoiMatKhau,
  meVanHanhHeThong,
} from './phien';

/**
 * Quản trị đơn vị nghiệp vụ đã đăng nhập: token XSRF, `me` 200, menu đủ ba mục quản trị, và chế độ xem đã lưu của
 * danh sách vai trò (chưa lưu gì).
 */
export function kichBanQuanTriDonVi(): readonly CaGia[] {
  return [
    tokenXsrf,
    baoLoiClient,
    meQuanTriDonVi(),
    menuQuanTriDonVi(),
    cheDoXemChuaLuu('core.roles'),
  ];
}

/**
 * Tài khoản vận hành hệ thống đã đăng nhập: token XSRF, `me` 200 (`isSystemOperator`), menu chỉ có trang chủ, và
 * chế độ xem đã lưu của danh sách đơn vị (chưa lưu gì).
 */
export function kichBanVanHanhHeThong(): readonly CaGia[] {
  return [
    tokenXsrf,
    baoLoiClient,
    meVanHanhHeThong(),
    menuVanHanhHeThong(),
    cheDoXemChuaLuu('core.tenants'),
  ];
}

/**
 * Phiên mang mật khẩu tạm của quản trị đơn vị: token XSRF và `me` với `mustChangePassword = true`.
 * Không có menu: mọi endpoint có danh tính trừ bốn đường ở auth.md §1.2 trả 403 `PASSWORD_CHANGE_REQUIRED`.
 */
export function kichBanQuanTriBatBuocDoiMatKhau(): readonly CaGia[] {
  return [tokenXsrf, baoLoiClient, meQuanTriBatBuocDoiMatKhau()];
}

/** Như trên, cho tài khoản vận hành hệ thống. */
export function kichBanVanHanhBatBuocDoiMatKhau(): readonly CaGia[] {
  return [tokenXsrf, baoLoiClient, meVanHanhBatBuocDoiMatKhau()];
}

/**
 * Chưa đăng nhập, mở màn đăng nhập: token XSRF, `me` 401 (bình thường), và danh sách đơn vị của ô "Đơn vị" — màn gọi
 * `GET /core/auth/tenants` ngay khi vào (ADR-0162), thiếu ca này thì lưới đỏ vì request chưa khai báo. Danh sách mặc
 * định là bản cài bình thường (hai đơn vị nghiệp vụ + đơn vị hệ thống); đổi danh sách bằng cách khai ca khác sau đó.
 */
export function kichBanChuaDangNhap(): readonly CaGia[] {
  return [tokenXsrf, baoLoiClient, meChuaDangNhap, danhSachDonViDangNhap()];
}
