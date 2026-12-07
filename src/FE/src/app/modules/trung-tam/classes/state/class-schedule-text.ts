import { displayTimeRange } from '../../../../shared/pipes/format/format-date';
import type { ScheduleLine } from '../models/class.model';

/**
 * Giờ `HH:mm` thành một `Date` của ngày bất kỳ — các hàm hiển thị giờ của Core (`coreTimeRange`) nhận thời điểm, không nhận
 * chuỗi giờ trần. Chỉ phần giờ phút có nghĩa.
 */
export function timeOfDay(hhmm: string): Date {
  const [h, m] = hhmm.split(':').map(Number);
  return new Date(2000, 0, 3, h || 0, m || 0);
}

/** "18:00 – 19:30" — cùng khuôn với pipe `coreTimeRange` (giờ 24, gạch en). */
export function timeRangeText(line: ScheduleLine, locale: string): string {
  return displayTimeRange(timeOfDay(line.startTime), timeOfDay(line.endTime), { locale });
}

/** Một dòng lịch: "Thứ ba 18:00 – 19:30". `dayName` đổi số thứ thành tên đã dịch. */
export function scheduleLineText(
  line: ScheduleLine,
  dayName: (day: number) => string,
  locale: string,
): string {
  return `${dayName(line.dayOfWeek)} ${timeRangeText(line, locale)}`;
}

/** Mọi dòng lịch nối bằng dấu chấm phẩy (ô "Lịch học" của danh sách); chưa xếp lịch thì chuỗi rỗng (ô hiện "—"). */
export function scheduleSummary(
  lines: readonly ScheduleLine[],
  dayName: (day: number) => string,
  locale: string,
): string {
  return lines.map((l) => scheduleLineText(l, dayName, locale)).join('; ');
}
