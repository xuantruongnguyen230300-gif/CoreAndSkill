/**
 * Hàm thuần của Design/Components/Pagination.md — dãy số trang và các hằng cỡ trang. Tách khỏi component để kiểm
 * bằng unit test (F26) và để `DataGrid` dùng chung số trang mà không đọc vào bên trong `Pagination`.
 */

/** Cỡ trang chọn được — ADR-0145 quyết định 3; trần 100 đo ở ADR-0146 quyết định 1. Hằng, không phải input. */
export const CORE_PAGE_SIZES = [20, 50, 100] as const;

export type CorePageSize = (typeof CORE_PAGE_SIZES)[number];

/** Cỡ trang mặc định. */
export const CORE_DEFAULT_PAGE_SIZE: CorePageSize = 20;

/** Một ô của dãy số trang: số trang, hay khoảng lược. */
export type CorePageItem = number | '…';

/** Số ô cố định khi danh sách từ tám trang trở lên — cụm không đổi bề rộng khi lật trang. */
const SO_O = 7;

/** Số trang FE tự tính từ tổng sau lọc — không có `totalPages` trên dây (11-grid-and-metadata.md §2.2). Tối thiểu 1. */
export function corePageCount(totalCount: number, pageSize: number): number {
  if (!(totalCount > 0) || !(pageSize > 0)) return 1;
  return Math.ceil(totalCount / pageSize);
}

/**
 * Dãy ô của thanh phân trang. `count` ≤ 7: mọi trang. Từ 8: đúng bảy ô — trang đầu, trang cuối, trang hiện hành
 * cùng hai trang kề, và khoảng lược `…`; khoảng lược luôn che ít nhất hai trang, không bao giờ đúng một.
 * `page` ngoài 1…count được kẹp lại.
 */
export function pageItems(page: number, count: number): CorePageItem[] {
  const n = Math.max(1, Math.floor(count));
  const p = Math.min(Math.max(1, Math.floor(page)), n);
  if (n <= SO_O) return day(1, n);
  if (p <= 4) return [...day(1, 5), '…', n];
  if (p >= n - 3) return [1, '…', ...day(n - 4, n)];
  return [1, '…', p - 1, p, p + 1, '…', n];
}

function day(tu: number, den: number): number[] {
  return Array.from({ length: den - tu + 1 }, (_, i) => tu + i);
}
