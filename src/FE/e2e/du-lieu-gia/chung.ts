// Mảnh dùng chung của dữ liệu giả: khuôn danh sách phân trang và các phản hồi lỗi chung.
// Card nguồn: docs/contracts/README.md §8 (danh sách: `items`, `page`, `pageSize`, `totalCount`) và
// docs/contracts/auth.md §11 (mã lỗi dùng chung — `type` và HTTP khai ở đó).
import type { PagedList } from '../../src/app/core/http/paged.model';
import type { CaGia } from '../ha-tang/api-gia';
import { thanhCong, thatBai } from '../ha-tang/envelope';
import type { PhanHoi } from '../ha-tang/envelope';

export interface TuyChonTrang {
  /** Tổng số bản ghi của cả danh sách. Mặc định bằng số phần tử của trang. */
  readonly totalCount?: number;
  readonly page?: number;
  readonly pageSize?: number;
}

/** Phản hồi 200 của một endpoint danh sách. */
export function trangDanhSach<T>(items: readonly T[], tuyChon: TuyChonTrang = {}): PhanHoi {
  const data: PagedList<T> = {
    items,
    page: tuyChon.page ?? 1,
    pageSize: tuyChon.pageSize ?? 20,
    totalCount: tuyChon.totalCount ?? items.length,
  };
  return thanhCong(data);
}

export interface TuyChonTheoTrang<T> {
  /** So sánh tăng dần theo `sortBy` (tên trên dây); `sortDescending=true` đảo chiều. Khoá lạ → giữ thứ tự gốc. */
  readonly soSanh?: Readonly<Record<string, (a: T, b: T) => number>>;
  /** Lọc theo `searchText` của query; không khai thì bỏ qua từ khoá. */
  readonly loc?: (dong: T, searchText: string) => boolean;
}

/** Cỡ trang mặc định của hợp đồng danh sách (docs/contracts/README.md §8). */
const CO_TRANG_MAC_DINH = 20;

/**
 * Trang của một danh sách giả theo query của request: `page` (từ 1), `pageSize` (mặc định 20), `sortBy`,
 * `sortDescending`, `searchText`. `totalCount` là tổng SAU lọc. Hàm thuần — dùng cho `phanHoiTheoQuery`.
 */
export function trangTheoQuery<T>(
  tatCa: readonly T[],
  query: URLSearchParams,
  tuyChon: TuyChonTheoTrang<T> = {},
): PhanHoi {
  const so = (khoa: string, macDinh: number): number => {
    const v = Number(query.get(khoa));
    return Number.isInteger(v) && v >= 1 ? v : macDinh;
  };
  const page = so('page', 1);
  const pageSize = so('pageSize', CO_TRANG_MAC_DINH);
  const tuKhoa = query.get('searchText') ?? '';
  let ds = tuKhoa && tuyChon.loc ? tatCa.filter((d) => tuyChon.loc!(d, tuKhoa)) : [...tatCa];
  const sortBy = query.get('sortBy');
  const soSanh = sortBy ? tuyChon.soSanh?.[sortBy] : undefined;
  if (soSanh) {
    const dau = query.get('sortDescending') === 'true' ? -1 : 1;
    ds = ds.sort((a, b) => dau * soSanh(a, b));
  }
  return trangDanhSach(ds.slice((page - 1) * pageSize, page * pageSize), {
    totalCount: ds.length,
    page,
    pageSize,
  });
}

/**
 * Ca giả của một endpoint danh sách THEO TRANG: mỗi request nhận đúng trang nó hỏi (xem `trangTheoQuery`). Dùng khi
 * ca kiểm đổi trang, đổi cỡ trang, sắp xếp — `trangDanhSach` cố định không đọc query. `phanHoi` của ca là trang 1,
 * cỡ 20, để kiểu thoả; hạ tầng phục vụ bằng `phanHoiTheoQuery`.
 */
export function caDanhSachTheoTrang<T>(
  duongDan: string,
  tatCa: readonly T[],
  tuyChon: TuyChonTheoTrang<T> = {},
): CaGia {
  return {
    phuongThuc: 'GET',
    duongDan,
    phanHoi: trangTheoQuery(tatCa, new URLSearchParams(), tuyChon),
    phanHoiTheoQuery: (q) => trangTheoQuery(tatCa, q, tuyChon),
  };
}

/** 500 `CORE.SYSTEM.UNEXPECTED` — lỗi tải có chủ ý của mọi màn. Ca dùng nó phải khai `loiCoChuY: true`. */
export function loiHeThongKhongLuong(): PhanHoi {
  return thatBai('CORE.SYSTEM.UNEXPECTED', { type: 'Unexpected', status: 500 });
}
