// Dữ liệu giả của ô "Đơn vị" ở màn đăng nhập. Card nguồn: docs/contracts/auth.md §12 (`GET /core/auth/tenants`, ẩn danh,
// không phân trang): mọi đơn vị đang hoạt động, đơn vị hệ thống CUỐI và là mục duy nhất mang `isSystem = true`.
// Mọi kịch bản mở `/dang-nhap` (kể cả về đó sau đăng xuất) phải khai ca này — màn gọi nó ngay khi vào (ADR-0162).
import type { DonViDangNhapDto } from '../../src/app/platform/xac-thuc/models/don-vi-dang-nhap.dto';
import type { CaGia } from '../ha-tang/api-gia';
import { thanhCong } from '../ha-tang/envelope';
import { loiHeThongKhongLuong } from './chung';

const DUONG_DAN = '/core/auth/tenants';

export const DON_VI_SO_GD: DonViDangNhapDto = {
  code: 'SO-GD',
  name: 'Sở Giáo dục và Đào tạo',
  isSystem: false,
};

export const DON_VI_SO_YT: DonViDangNhapDto = {
  code: 'SO-YT',
  name: 'Sở Y tế',
  isSystem: false,
};

export const DON_VI_HE_THONG: DonViDangNhapDto = {
  code: 'HE-THONG',
  name: 'Đơn vị hệ thống',
  isSystem: true,
};

/** Bản cài bình thường: hai đơn vị nghiệp vụ (đã theo `name`) rồi đơn vị hệ thống ở cuối. */
export const DON_VI_DANG_NHAP_MAU: readonly DonViDangNhapDto[] = [
  DON_VI_SO_GD,
  DON_VI_SO_YT,
  DON_VI_HE_THONG,
];

/** `GET /core/auth/tenants` 200 với danh sách cho trước (mặc định: bản cài bình thường). */
export function danhSachDonViDangNhap(
  ds: readonly DonViDangNhapDto[] = DON_VI_DANG_NHAP_MAU,
): CaGia {
  return { phuongThuc: 'GET', duongDan: DUONG_DAN, phanHoi: thanhCong(ds) };
}

/** Đúng một mục — chỉ khi mọi đơn vị nghiệp vụ đã ngưng: ô Đơn vị không có trong DOM (Screens/01 mục *Trạng thái*). */
export function danhSachDonViDangNhapMotMuc(): CaGia {
  return danhSachDonViDangNhap([DON_VI_HE_THONG]);
}

/** Không mục nào — database chưa chạy lệnh cài đặt. */
export function danhSachDonViDangNhapRong(): CaGia {
  return danhSachDonViDangNhap([]);
}

/** Tải hỏng có chủ ý: 500 `CORE.SYSTEM.UNEXPECTED` (lớp lỗi xuyên suốt — hộp thông báo hiện kèm khu lỗi của màn). */
export function danhSachDonViDangNhapLoi(): CaGia {
  return {
    phuongThuc: 'GET',
    duongDan: DUONG_DAN,
    phanHoi: loiHeThongKhongLuong(),
    loiCoChuY: true,
  };
}
