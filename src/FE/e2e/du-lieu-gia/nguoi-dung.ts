// Dữ liệu giả của màn người dùng. Card nguồn: docs/contracts/users.md §3 (`GET /core/users`) và §4
// (`GET /core/users/{id}` — cùng hình dạng một phần tử `items`). Mỗi hàm tạo một ca rõ tên.
import type {
  NguoiDungDto,
  VaiTroRutGonDto,
} from '../../src/app/platform/quan-tri/nguoi-dung/models/nguoi-dung.dto';
import type { CaGia } from '../ha-tang/api-gia';
import { thanhCong, thatBai } from '../ha-tang/envelope';
import { caDanhSachTheoTrang, loiHeThongKhongLuong, trangDanhSach } from './chung';
import { phienQuanTriDonVi } from './phien';

const DUONG_DAN = '/core/users';

export const VAI_TRO_QUAN_TRI: VaiTroRutGonDto = {
  id: '0192f3c2-1111-7000-8000-000000000001',
  name: 'Quản trị hệ thống',
  isSystem: true,
};
export const VAI_TRO_NHAN_VIEN: VaiTroRutGonDto = {
  id: '0192f3c2-1111-7000-8000-000000000002',
  name: 'Nhân viên',
  isSystem: false,
};
const VAI_TRO_DAI: VaiTroRutGonDto = {
  id: '0192f3c2-1111-7000-8000-000000000009',
  name: 'Chuyên viên phụ trách thẩm định hồ sơ đề nghị cấp phép hoạt động tại các cơ sở trực thuộc',
  isSystem: false,
};

const HO_TEN: readonly string[] = [
  'Nguyễn Văn An',
  'Trần Thị Bích Ngọc',
  'Lê Hoàng Đức',
  'Phạm Thị Thu Hằng',
  'Hoàng Quốc Việt',
  'Đặng Thị Mỹ Linh',
  'Vũ Đình Khôi',
  'Bùi Thị Ánh Tuyết',
  'Đỗ Ngọc Quỳnh Anh',
  'Ngô Thanh Sơn',
  'Dương Thị Hồng Nhung',
  'Lý Minh Triết',
  'Phan Thị Kim Oanh',
  'Trịnh Văn Phúc',
  'Mai Thị Xuân Đào',
  'Đinh Công Hậu',
  'Cao Thị Ngân Hà',
  'Tạ Quang Vinh',
  'Lương Thị Yến',
  'Võ Đăng Khoa',
];

/** Họ tên và email rất dài, để thử tràn ô bảng và tiêu đề trang chi tiết. */
const HO_TEN_DAI =
  'Nguyễn Thị Thuỳ Dương Phương Anh Bảo Châu Minh Khuê Thanh Tâm Hồng Ngọc Diễm Quỳnh Như Ý Lan Chi Hoa';
const EMAIL_DAI =
  'nguyen.thi.thuy.duong.phuong.anh.bao.chau.minh.khue.thanh.tam@phong-chuyen-mon-rat-dai.don-vi-mau.example';
const TEN_DANG_NHAP_DAI = 'ten.dang.nhap.rat.dai.de.thu.tran.o.bang';

function hau(chiSo: number): string {
  return String(chiSo).padStart(12, '0');
}

function nguoiDung(chiSo: number, rieng: Partial<NguoiDungDto> = {}): NguoiDungDto {
  const userName = `nguoi.dung.${chiSo + 1}`;
  return {
    id: `0192f3c1-8a4e-7d21-9f10-${hau(chiSo + 1)}`,
    userName,
    email: `${userName}@don-vi-mau.example`,
    fullName: HO_TEN[chiSo % HO_TEN.length]!,
    roles: chiSo % 3 === 0 ? [VAI_TRO_QUAN_TRI] : [VAI_TRO_NHAN_VIEN],
    isLocked: false,
    lockoutEnd: null,
    lockedByAdmin: false,
    mustChangePassword: false,
    hasPermissionBypass: false,
    createdAt: `2026-09-${String((chiSo % 28) + 1).padStart(2, '0')}T03:12:45.120Z`,
    version: `9d3b4c7e-2f10-4a8b-b1c5-${hau(chiSo + 1)}`,
    ...rieng,
  };
}

/** Hai mươi dòng, trong đó vài dòng mang biến thể ô: nhiều vai trò, khoá tay, khoá tự động, không email, tên dài. */
function trangMau(): readonly NguoiDungDto[] {
  const ds = Array.from({ length: 20 }, (_, i) => nguoiDung(i));
  ds[1] = nguoiDung(1, { roles: [VAI_TRO_NHAN_VIEN, VAI_TRO_DAI, VAI_TRO_QUAN_TRI] });
  ds[2] = nguoiDung(2, {
    isLocked: true,
    lockedByAdmin: true,
    lockoutEnd: '2126-01-01T00:00:00.000Z',
    roles: [],
  });
  ds[3] = nguoiDung(3, {
    isLocked: true,
    lockedByAdmin: false,
    lockoutEnd: '2026-10-06T08:30:00.000Z',
  });
  ds[4] = nguoiDung(4, { email: null, createdAt: null });
  ds[5] = nguoiDung(5, { mustChangePassword: true, roles: [] });
  ds[6] = nguoiDung(6, { fullName: HO_TEN_DAI, email: EMAIL_DAI, userName: TEN_DANG_NHAP_DAI });
  return ds;
}

/** Tổng số người của danh sách giả có dữ liệu. */
const TONG_NGUOI_DUNG = 137;

/**
 * Danh sách có dữ liệu: 137 người, ĐỌC `page`, `pageSize` của request (`caDanhSachTheoTrang`) — trang 1 cỡ 20 là trang
 * mẫu đủ biến thể ô; các trang sau là người khác nhau (id 21–137). Không lọc theo từ khoá, không sắp xếp: màn mở URL
 * mang điều kiện vẫn nhận dữ liệu, thứ tự giữ nguyên để ca đọc được dòng cụ thể.
 */
export function danhSachNguoiDungCoDuLieu(): CaGia {
  const tatCa = [
    ...trangMau(),
    ...Array.from({ length: TONG_NGUOI_DUNG - 20 }, (_, i) => nguoiDung(20 + i)),
  ];
  return caDanhSachTheoTrang(DUONG_DAN, tatCa);
}

/**
 * Danh sách có `tong` người (đọc `page`, `pageSize` như `danhSachNguoiDungCoDuLieu`), để dựng số trang tuỳ ý: cỡ 20 thì
 * 1980 người là 99 trang, 2000 người là 100 trang — hai bên ranh giới nút số trang tròn ↔ viên thuốc (Pagination.md
 * *Kích thước*).
 */
export function danhSachNguoiDungTheoTong(tong: number): CaGia {
  return caDanhSachTheoTrang(
    DUONG_DAN,
    Array.from({ length: tong }, (_, i) => nguoiDung(i)),
  );
}

/** Danh sách rỗng lần đầu dùng — chưa người dùng nào (ca `first-use` của EmptyState). */
export function danhSachNguoiDungRong(): CaGia {
  return {
    phuongThuc: 'GET',
    duongDan: DUONG_DAN,
    phanHoi: trangDanhSach<NguoiDungDto>([], { totalCount: 0 }),
  };
}

/** Tìm không ra: trên dây giống danh sách rỗng; khác ở URL có `searchText` — spec màn mở URL kèm tham số. */
export function danhSachNguoiDungTimKhongRa(): CaGia {
  return danhSachNguoiDungRong();
}

/** Lỗi tải danh sách có chủ ý: 500 `CORE.SYSTEM.UNEXPECTED`. */
export function danhSachNguoiDungLoiTai(): CaGia {
  return {
    phuongThuc: 'GET',
    duongDan: DUONG_DAN,
    phanHoi: loiHeThongKhongLuong(),
    loiCoChuY: true,
  };
}

/** `roleId` không tồn tại: 422 `CORE.USER.ROLE_NOT_FOUND` — màn hiện lỗi với nút "Xoá bộ lọc" (users.md §3). */
export function danhSachNguoiDungVaiTroKhongTonTai(roleId: string): CaGia {
  return {
    phuongThuc: 'GET',
    duongDan: DUONG_DAN,
    phanHoi: thatBai('CORE.USER.ROLE_NOT_FOUND', {
      type: 'BusinessRule',
      status: 422,
      messageParams: { RoleId: roleId },
    }),
    loiCoChuY: true,
  };
}

/** Id của người dùng bình thường (dòng đầu của trang mẫu). */
export const ID_NGUOI_DUNG_MAU = nguoiDung(0).id;
/** Id của người dùng bị quản trị khoá, chưa có vai trò. */
export const ID_NGUOI_DUNG_BI_KHOA = nguoiDung(2).id;
/** Id của người dùng có họ tên, email, tên đăng nhập rất dài. */
export const ID_NGUOI_DUNG_TEN_DAI = nguoiDung(6).id;

function chiTiet(dto: NguoiDungDto): CaGia {
  return { phuongThuc: 'GET', duongDan: `${DUONG_DAN}/${dto.id}`, phanHoi: thanhCong(dto) };
}

/** Chi tiết một người dùng bình thường (có vai trò hệ thống). Id: `ID_NGUOI_DUNG_MAU`. */
export function chiTietNguoiDungMau(): CaGia {
  return chiTiet(nguoiDung(0));
}

/** `PUT /core/users/{id}` 200 (users.md §6): sửa email, họ tên thành công, `data` là `null`. */
export function suaNguoiDungThanhCong(id: string): CaGia {
  return { phuongThuc: 'PUT', duongDan: `${DUONG_DAN}/${id}`, phanHoi: thanhCong(null) };
}

/** Chi tiết người dùng bị quản trị khoá. Id: `ID_NGUOI_DUNG_BI_KHOA`. */
export function chiTietNguoiDungBiKhoa(): CaGia {
  return chiTiet(trangMau()[2]!);
}

/** Chi tiết người dùng có chuỗi dài để thử tràn. Id: `ID_NGUOI_DUNG_TEN_DAI`. */
export function chiTietNguoiDungTenDai(): CaGia {
  return chiTiet(trangMau()[6]!);
}

/** Chi tiết không tồn tại: 404 `CORE.USER.NOT_FOUND` (users.md §4) — màn hiện `record-not-found`. */
export function chiTietNguoiDungKhongTimThay(id: string): CaGia {
  return {
    phuongThuc: 'GET',
    duongDan: `${DUONG_DAN}/${id}`,
    phanHoi: thatBai('CORE.USER.NOT_FOUND', { type: 'NotFound', status: 404 }),
    loiCoChuY: true,
  };
}

/** Lỗi tải chi tiết có chủ ý: 500 `CORE.SYSTEM.UNEXPECTED`. */
export function chiTietNguoiDungLoiTai(id: string): CaGia {
  return {
    phuongThuc: 'GET',
    duongDan: `${DUONG_DAN}/${id}`,
    phanHoi: loiHeThongKhongLuong(),
    loiCoChuY: true,
  };
}

/** Tên tệp mà BE đặt cho tệp xuất người dùng — đọc từ `Content-Disposition` (fe-api-client.md §6.4). */
export const TEN_TEP_XUAT_NGUOI_DUNG = 'nguoi-dung-2026-11-10.xlsx';

/**
 * `GET /core/users/export` 200 (users.md §12): thân là blob; màn chỉ cần `Content-Disposition` đọc được. API khác origin
 * nên header phải nằm trong `Access-Control-Expose-Headers` (be-api-controller.md §7.3) — ca này khai đúng như BE thật.
 * Thân JSON thay cho tệp xlsx: FE nhận blob và không mở nó.
 */
export function xuatNguoiDungThanhCong(): CaGia {
  const phanHoi = thanhCong(null);
  return {
    phuongThuc: 'GET',
    duongDan: `${DUONG_DAN}/export`,
    phanHoi: {
      ...phanHoi,
      headers: {
        'content-disposition': `attachment; filename="${TEN_TEP_XUAT_NGUOI_DUNG}"`,
        'access-control-expose-headers': 'Retry-After, Allow, Content-Disposition',
      },
    },
  };
}

/**
 * `GET /core/users/export` có `ids` mà không id nào còn tài khoản: 422 `CORE.EXPORT.NO_SELECTED_ROWS` (users.md §12,
 * exports.md §1) — màn bỏ chọn tất cả rồi tải lại giữ trang.
 */
export function xuatNguoiDungKhongConDongChon(): CaGia {
  return {
    phuongThuc: 'GET',
    duongDan: `${DUONG_DAN}/export`,
    phanHoi: thatBai('CORE.EXPORT.NO_SELECTED_ROWS', { type: 'BusinessRule', status: 422 }),
    loiCoChuY: true,
  };
}

/** `DELETE /core/users/{id}` 200 (users.md §10): xoá mềm, `data` là `null`. */
export function xoaNguoiDungThanhCong(id: string): CaGia {
  return { phuongThuc: 'DELETE', duongDan: `${DUONG_DAN}/${id}`, phanHoi: thanhCong(null) };
}

/** Ba endpoint hàng loạt (users.md §13). */
export type DuongHangLoat = 'bulk-lock' | 'bulk-unlock' | 'bulk-delete';

/**
 * `POST /core/users/bulk-*` 200 — KỂ CẢ khi mục hỏng (users.md §13). `ids` là các mục spec sẽ gửi, đúng thứ tự chọn;
 * `hong` ánh xạ id → mã lỗi của mục, mọi id khác thành công. Phản hồi cố định (API giả không đọc thân request):
 * spec kiểm thân request riêng.
 */
export function hangLoatNguoiDung(
  duong: DuongHangLoat,
  ids: readonly string[],
  hong: Readonly<Record<string, string>> = {},
): CaGia {
  const items = ids.map((id) => ({
    id,
    error: hong[id]
      ? { code: hong[id], type: 'BusinessRule', message: hong[id], messageParams: null }
      : null,
  }));
  const failedCount = items.filter((m) => m.error).length;
  return {
    phuongThuc: 'POST',
    duongDan: `${DUONG_DAN}/${duong}`,
    phanHoi: thanhCong({ succeeded: items.length - failedCount, failedCount, items }),
  };
}

/** Id của dòng thứ `chiSo` (đếm từ 0) của trang mẫu — dòng đọc được tên đăng nhập `nguoi.dung.<chiSo + 1>`. */
export function idNguoiDungThu(chiSo: number): string {
  return nguoiDung(chiSo).id;
}

/** Danh sách 403 `CORE.AUTH.FORBIDDEN` (auth.md §11): màn hiện `EmptyState` `no-permission`, không nút. */
export function danhSachNguoiDungKhongCoQuyen(): CaGia {
  return {
    phuongThuc: 'GET',
    duongDan: DUONG_DAN,
    phanHoi: thatBai('CORE.AUTH.FORBIDDEN', { type: 'Forbidden', status: 403 }),
    loiCoChuY: true,
  };
}

/** Chi tiết 403 `CORE.AUTH.FORBIDDEN`: thân trang là `EmptyState` `no-permission` (Screens/10 §Trạng thái). */
export function chiTietNguoiDungKhongCoQuyen(id: string): CaGia {
  return {
    phuongThuc: 'GET',
    duongDan: `${DUONG_DAN}/${id}`,
    phanHoi: thatBai('CORE.AUTH.FORBIDDEN', { type: 'Forbidden', status: 403 }),
    loiCoChuY: true,
  };
}

/** Chi tiết của CHÍNH người đang đăng nhập (id trùng `phienQuanTriDonVi().id`): không có Khoá, không có Đặt lại mật khẩu. */
export function chiTietNguoiDungChinhMinh(): CaGia {
  return chiTiet(nguoiDung(0, { id: phienQuanTriDonVi().id, userName: 'an.nv' }));
}

/** Id của chính người đăng nhập — dùng dựng URL cho `chiTietNguoiDungChinhMinh`. */
export const ID_NGUOI_DUNG_CHINH_MINH = phienQuanTriDonVi().id;

/** Id của người dùng bị buộc đổi mật khẩu, chưa có vai trò (dòng thứ sáu của trang mẫu). */
export const ID_NGUOI_DUNG_BUOC_DOI_MAT_KHAU = nguoiDung(5).id;

/** Chi tiết người dùng mang `mustChangePassword = true`, `roles` rỗng. Id: `ID_NGUOI_DUNG_BUOC_DOI_MAT_KHAU`. */
export function chiTietNguoiDungBuocDoiMatKhau(): CaGia {
  return chiTiet(trangMau()[5]!);
}
