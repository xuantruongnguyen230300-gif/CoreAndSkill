// Dữ liệu giả của màn vai trò. Card nguồn: docs/contracts/roles.md §1 (`GET /core/roles`) và §5
// (`GET /core/roles/{id}` — cùng hình dạng một phần tử `items`). Cùng đường dẫn `/core/roles` còn phục
// vụ ô chọn vai trò ở màn người dùng (tìm theo `searchText`), nên các hàm danh sách dùng được cho cả hai.
import type { VaiTroDto } from '../../src/app/platform/quan-tri/vai-tro/models/vai-tro.dto';
import type { CaGia } from '../ha-tang/api-gia';
import { thanhCong, thatBai } from '../ha-tang/envelope';
import { caDanhSachTheoTrang, loiHeThongKhongLuong, trangDanhSach } from './chung';

const DUONG_DAN = '/core/roles';

const TEN: readonly string[] = [
  'Quản trị hệ thống',
  'Nhân viên',
  'Kế toán trưởng',
  'Văn thư lưu trữ',
  'Chuyên viên tổng hợp',
  'Lãnh đạo đơn vị',
  'Thanh tra viên',
  'Cán bộ tiếp nhận một cửa',
  'Kiểm soát viên nội bộ',
  'Trưởng phòng',
];

const TEN_DAI =
  'Chuyên viên phụ trách thẩm định hồ sơ đề nghị cấp phép hoạt động tại các cơ sở trực thuộc đơn vị';

function hau(chiSo: number): string {
  return String(chiSo + 1).padStart(12, '0');
}

function vaiTro(chiSo: number, rieng: Partial<VaiTroDto> = {}): VaiTroDto {
  return {
    id: `0192f3c2-1111-7000-8000-${hau(chiSo)}`,
    name: TEN[chiSo % TEN.length]!,
    description: null,
    isSystem: chiSo === 0,
    userCount: chiSo === 0 ? 3 : chiSo * 4,
    createdAt: `2026-09-${String((chiSo % 28) + 1).padStart(2, '0')}T03:12:44Z`,
    version: `4b1f0c2e-7a3d-4e59-9c86-${hau(chiSo)}`,
    ...rieng,
  };
}

function trangMau(): readonly VaiTroDto[] {
  const ds = Array.from({ length: 10 }, (_, i) => vaiTro(i));
  ds[3] = vaiTro(3, { userCount: 0 });
  ds[4] = vaiTro(4, { name: TEN_DAI });
  ds[5] = vaiTro(5, { createdAt: null });
  return ds;
}

/** Token đồng thời của vai trò thứ N — hai lời đọc của trang chi tiết phải trả CÙNG token này. */
export function versionVaiTro(chiSo: number): string {
  return vaiTro(chiSo).version;
}

/** Danh sách có dữ liệu: mười vai trò (một vai trò hệ thống, một chưa ai mang, một tên dài, một không ngày tạo). */
export function danhSachVaiTroCoDuLieu(): CaGia {
  return { phuongThuc: 'GET', duongDan: DUONG_DAN, phanHoi: trangDanhSach(trangMau()) };
}

/** Số vai trò của danh sách theo trang — ba trang ở cỡ 20, để ca đổi trang đủ dữ liệu. */
const TONG_THEO_TRANG = 45;

/**
 * Danh sách vai trò THEO TRANG: mỗi request nhận đúng trang nó hỏi (`page`, `pageSize`), có sắp xếp theo `name`,
 * `createdAt` (allowlist của roles.md §1) và tìm theo tên. Dùng cho ca đổi trang, đổi cỡ trang của màn.
 */
export function danhSachVaiTroTheoTrang(): CaGia {
  const tatCa = Array.from({ length: TONG_THEO_TRANG }, (_, i) =>
    vaiTro(i, { name: `${TEN[i % TEN.length]!} ${String(i + 1).padStart(2, '0')}` }),
  );
  return caDanhSachTheoTrang<VaiTroDto>(DUONG_DAN, tatCa, {
    soSanh: {
      name: (a, b) => a.name.localeCompare(b.name, 'vi'),
      createdAt: (a, b) => (a.createdAt ?? '').localeCompare(b.createdAt ?? ''),
    },
    loc: (d, tuKhoa) => d.name.toLowerCase().includes(tuKhoa.toLowerCase()),
  });
}

/** Danh sách rỗng lần đầu dùng. */
export function danhSachVaiTroRong(): CaGia {
  return { phuongThuc: 'GET', duongDan: DUONG_DAN, phanHoi: trangDanhSach<VaiTroDto>([]) };
}

/** Tìm không ra: trên dây giống danh sách rỗng; khác ở URL có `searchText`. */
export function danhSachVaiTroTimKhongRa(): CaGia {
  return danhSachVaiTroRong();
}

/** Lỗi tải danh sách có chủ ý: 500 `CORE.SYSTEM.UNEXPECTED`. */
export function danhSachVaiTroLoiTai(): CaGia {
  return {
    phuongThuc: 'GET',
    duongDan: DUONG_DAN,
    phanHoi: loiHeThongKhongLuong(),
    loiCoChuY: true,
  };
}

/** Id vai trò hệ thống đầu tiên của trang mẫu. */
export const ID_VAI_TRO_HE_THONG = vaiTro(0).id;

/** `GET /core/roles/{id}` của vai trò hệ thống đầu tiên (màn người dùng dùng để dựng chip lọc `roleId`). */
export function chiTietVaiTroHeThong(): CaGia {
  const dto = vaiTro(0);
  return { phuongThuc: 'GET', duongDan: `${DUONG_DAN}/${dto.id}`, phanHoi: thanhCong(dto) };
}

/** Id vai trò THƯỜNG đầu tiên của trang mẫu ("Nhân viên", không phải vai trò hệ thống, đã có người mang). */
export const ID_VAI_TRO_THUONG = vaiTro(1).id;

/** `GET /core/roles/{id}` của vai trò thường ("Nhân viên") — trang chi tiết đọc kèm bảng quyền (quyen-vai-tro.ts). */
export function chiTietVaiTroThuong(): CaGia {
  const dto = vaiTro(1);
  return { phuongThuc: 'GET', duongDan: `${DUONG_DAN}/${dto.id}`, phanHoi: thanhCong(dto) };
}

/** 404 `CORE.ROLE.NOT_FOUND` (roles.md §5). */
export function chiTietVaiTroKhongTimThay(id: string): CaGia {
  return {
    phuongThuc: 'GET',
    duongDan: `${DUONG_DAN}/${id}`,
    phanHoi: thatBai('CORE.ROLE.NOT_FOUND', { type: 'NotFound', status: 404 }),
    loiCoChuY: true,
  };
}
