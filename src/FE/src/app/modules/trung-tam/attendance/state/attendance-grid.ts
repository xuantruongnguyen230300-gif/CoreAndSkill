import { coreMatches } from '../../../../shared/components/search/public-api';
import { displayTimeRange } from '../../../../shared/pipes/format/format-date';
import type { AttendanceRowPayload } from '../models/attendance.dto';
import {
  DEFAULT_ATTENDANCE_STATUS,
  type AttendanceRow,
  type AttendanceScheduleLine,
  type AttendanceStatus,
} from '../models/attendance.model';

/**
 * Lựa chọn đang sửa, theo khoá ghi danh — CHỈ giữ những học sinh khác giá trị đã lưu (hay giá trị chọn sẵn). Nên `size === 0`
 * là "không có thay đổi chưa lưu", và đổi một ô về đúng giá trị cũ thì ô đó rời khỏi map. Giữ theo khoá nên đổi trang hay
 * sắp xếp không làm mất lựa chọn (spec màn, *Rời màn khi có thay đổi chưa lưu*).
 */
export type AttendanceEdits = ReadonlyMap<string, AttendanceStatus>;

/** Giá trị đã lưu của một học sinh; chưa có dòng đã lưu thì "Có mặt" chọn sẵn (DD-BR-03). */
export function savedStatus(row: AttendanceRow): AttendanceStatus {
  return row.status ?? DEFAULT_ATTENDANCE_STATUS;
}

/** Giá trị đang hiện của một học sinh: lựa chọn đang sửa, nếu không thì giá trị đã lưu. */
export function currentStatus(row: AttendanceRow, edits: AttendanceEdits): AttendanceStatus {
  return edits.get(row.enrollmentId) ?? savedStatus(row);
}

/** Map mới sau khi đổi một học sinh sang `status`; về đúng giá trị đã lưu thì gỡ khỏi map. */
export function withStatus(
  edits: AttendanceEdits,
  row: AttendanceRow,
  status: AttendanceStatus,
): AttendanceEdits {
  const next = new Map(edits);
  if (status === savedStatus(row)) next.delete(row.enrollmentId);
  else next.set(row.enrollmentId, status);
  return next;
}

/** Số đếm theo ba trạng thái trên CẢ danh sách (kể cả trang khác), tính cả thay đổi chưa lưu. */
export function countStatuses(
  rows: readonly AttendanceRow[],
  edits: AttendanceEdits,
): Readonly<Record<AttendanceStatus, number>> {
  const count: Record<AttendanceStatus, number> = { present: 0, excused: 0, unexcused: 0 };
  for (const row of rows) count[currentStatus(row, edits)] += 1;
  return count;
}

/** Số học sinh buổi đã lưu chưa có dòng điểm danh (ghi danh thêm sau khi lưu) — lưu lần nữa để có dòng cho họ. */
export function countUnmarked(rows: readonly AttendanceRow[]): number {
  return rows.filter((r) => r.status === null).length;
}

/** Tìm theo tên học sinh, không phân biệt hoa thường và dấu; từ khoá rỗng thì giữ nguyên. */
export function searchRows(rows: readonly AttendanceRow[], text: string): readonly AttendanceRow[] {
  return text.trim() === '' ? rows : rows.filter((r) => coreMatches(text, r.studentName));
}

const VI_COLLATOR = new Intl.Collator('vi');

/** Sắp theo tên học sinh (collation tiếng Việt); ổn định theo khoá ghi danh khi trùng tên. */
export function sortRowsByStudent(
  rows: readonly AttendanceRow[],
  descending: boolean,
): readonly AttendanceRow[] {
  const sign = descending ? -1 : 1;
  return [...rows].sort(
    (a, b) =>
      sign * VI_COLLATOR.compare(a.studentName, b.studentName) ||
      a.enrollmentId.localeCompare(b.enrollmentId),
  );
}

/** Trang `page` (từ 1) của danh sách; trang vượt cuối thì kẹp về trang cuối có dữ liệu. */
export function pageOf<T>(rows: readonly T[], page: number, pageSize: number): readonly T[] {
  const last = Math.max(1, Math.ceil(rows.length / pageSize));
  const p = Math.min(Math.max(1, page), last);
  return rows.slice((p - 1) * pageSize, p * pageSize);
}

/** Trang hiệu lực sau khi kẹp — để `Pagination` hiện đúng số. */
export function clampPage(total: number, page: number, pageSize: number): number {
  return Math.min(Math.max(1, page), Math.max(1, Math.ceil(total / pageSize)));
}

/** Thân lưu: đủ MỌI học sinh của danh sách, kể cả ở trang khác; ghi chú đã lưu giữ nguyên (màn không có ô ghi chú). */
export function payloadRows(
  rows: readonly AttendanceRow[],
  edits: AttendanceEdits,
): readonly AttendanceRowPayload[] {
  return rows.map((r) => ({
    enrollmentId: r.enrollmentId,
    status: currentStatus(r, edits),
    note: r.note,
  }));
}

/** "Thứ ba 18:00 – 19:30; Thứ năm 18:00 – 19:30" — gợi ý ngày điểm danh (DD-BR-03); lớp chưa xếp lịch thì chuỗi rỗng. */
export function scheduleText(lines: readonly AttendanceScheduleLine[], locale: string): string {
  const at = (hhmm: string): Date => {
    const [h, m] = hhmm.split(':').map(Number);
    return new Date(2000, 0, 3, h || 0, m || 0);
  };
  return lines
    .map(
      (l) =>
        `${weekdayName(l.dayOfWeek, locale)} ${displayTimeRange(at(l.startTime), at(l.endTime), { locale })}`,
    )
    .join('; ');
}

/** Tên thứ từ số `dayOfWeek` (1 = Thứ hai … 7 = Chủ nhật) bằng `Intl` — không qua khoá dịch (spec màn, ô Ngày). */
export function weekdayName(dayOfWeek: number, locale: string): string {
  // 2000-01-03 là Thứ hai; dùng UTC để múi giờ máy không đổi thứ.
  const date = new Date(Date.UTC(2000, 0, 2 + dayOfWeek));
  return new Intl.DateTimeFormat(locale, { weekday: 'long', timeZone: 'UTC' }).format(date);
}
