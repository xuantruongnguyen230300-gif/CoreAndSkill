/**
 * Hình dạng DÂY của luồng nhập tệp — docs/contracts/exports.md §2. Chỉ service/mapper đọc (F10).
 */

/** `data` của `POST …/import` (§2.2). */
export interface KhoiTaoViecNhapDto {
  readonly jobId: string;
}

/** `result` của việc nhập khi `succeeded` (§2.2 *Kết quả việc nhập*). Không nhúng danh sách dòng lỗi. */
export interface KetQuaNhapDto {
  readonly totalRows: number;
  readonly succeeded: number;
  readonly failedCount: number;
  readonly ignoredColumns: readonly string[];
}
