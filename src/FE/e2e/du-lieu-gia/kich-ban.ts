// Bộ ca khởi động theo kịch bản — gom những thứ MỌI màn sau đăng nhập đều cần (token XSRF, `me`, menu)
// để spec không phải nhớ từng ca. Dùng: `apiGia.khaiBao(...kichBanQuanTriDonVi(), danhSachNguoiDungCoDuLieu())`.
// Ca khai sau thay ca khai trước cùng phương thức + đường dẫn, nên spec đổi một ca chỉ cần khai lại nó.
import type { CaGia } from '../ha-tang/api-gia';
import { cheDoXemChuaLuu } from './che-do-xem';
import { danhSachDonViDangNhap } from './don-vi-dang-nhap';
import { baoLoiClient, chuongKhongCoThongBao, meChuaDangNhap, tokenXsrf } from './khoi-dong';
import {
  meDaDangNhap,
  menuQuanTriDonVi,
  menuVanHanhHeThong,
  meQuanTriBatBuocDoiMatKhau,
  meQuanTriDonVi,
  meVanHanhBatBuocDoiMatKhau,
  meVanHanhHeThong,
  phienVanHanhHeThong,
  QUYEN_QUAN_TRI_DON_VI,
} from './phien';
import { phamViNongHoKhongCo, tongQuanNongNghiep } from './trang-chu-nong-nghiep';

/**
 * Quản trị đơn vị nghiệp vụ đã đăng nhập: token XSRF, `me` 200, menu đủ ba mục quản trị, và chế độ xem đã lưu của
 * danh sách vai trò (chưa lưu gì). Có sẵn hai ca của trang chủ Nông nghiệp (`NongNghiepHomePage`, Screens/79): `/trang-chu`
 * của người dùng đơn vị gọi `me/household` (không liên kết nông hộ → dashboard đơn vị) rồi `home/overview` ngay khi vào —
 * thiếu hai ca này thì mọi spec đáp ở trang chủ đỏ vì request chưa khai. Spec cần trang Nông hộ thì khai
 * `kichBanTrangNongHo()` sau bộ kịch bản.
 */
export function kichBanQuanTriDonVi(): readonly CaGia[] {
  return [
    tokenXsrf,
    baoLoiClient,
    chuongKhongCoThongBao(),
    meQuanTriDonVi(),
    menuQuanTriDonVi(),
    cheDoXemChuaLuu('core.roles'),
    phamViNongHoKhongCo(),
    tongQuanNongNghiep(),
  ];
}

/**
 * Phiên mà `/trang-chu` hiện TRANG CHÀO CỦA CORE (Screens/04): tài khoản vận hành chưa vào đơn vị nào (`isSystemOperator`,
 * `workingTenant` tắt — ADR-0175 quyết định 3), mang họ tên, tên đơn vị, menu VÀ quyền của quản trị đơn vị mẫu: lối tắt có gì mà hiện, và bấm vào thì guard của màn đích
 * (`/quan-tri/vai-tro`…) cho qua — thiếu quyền thì bị chuyển sang `/khong-co-quyen`, các ca chuyển trang đo trên lối tắt đỏ. Thay cho `kichBanQuanTriDonVi` ở mọi ca của trang chào: người dùng đơn vị nay thấy trang chủ Nông nghiệp (Screens/79), không còn
 * thấy trang chào.
 */
export function kichBanChaoCore(): readonly CaGia[] {
  return [
    tokenXsrf,
    baoLoiClient,
    chuongKhongCoThongBao(),
    meDaDangNhap(
      phienVanHanhHeThong({
        fullName: 'Nguyễn Văn An',
        tenantName: 'Đơn vị mẫu',
        permissions: QUYEN_QUAN_TRI_DON_VI,
      }),
    ),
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
    chuongKhongCoThongBao(),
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
