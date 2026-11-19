/*
 * Design/Components/Format.md — hàm hiển thị ngày và giờ: `displayDate`, `displayTime`, `displayDateRange`,
 * `displayTimeRange`, `displayRelative`. Ghép tay từ hai lần định dạng `Intl`: không `dateStyle: 'short'` (vi cho
 * "17/8/23"), không `formatRange` (bỏ số 0 đầu). Giờ luôn 24 giờ. Giờ đứng TRƯỚC ngày theo mặc định
 * (`timeFirst`) — khuôn `HH:mm dd/MM/y` người dùng chốt ngày 2026-11-06 cho `vi`.
 */
import {
  RANGE_SEP,
  dateFormat,
  emp,
  loc,
  relativeFormat,
  toValidDate,
  type DateInput,
  type FormatOptions,
} from './format-core';

export type DateStyle = 'numeric' | 'text' | 'weekday';

export interface TimeOptions extends FormatOptions {
  /** Thêm giây: "14:05:09". */
  seconds?: boolean;
  /** Múi giờ IANA, ví dụ `Asia/Ho_Chi_Minh`. Mặc định: giờ máy. */
  timeZone?: string;
}

export interface DateOptions extends TimeOptions {
  /** `numeric` "17/08/2023" (mặc định) · `text` "17 tháng 8, 2023" · `weekday` "Thứ Năm, 17/08/2023". */
  style?: DateStyle;
  /** Thêm giờ cạnh ngày. */
  time?: boolean;
  /** `true` (mặc định): giờ đứng trước ngày — "14:05 17/08/2023". `false`: ngày trước giờ. */
  timeFirst?: boolean;
}

export interface DateRangeOptions extends DateOptions {
  /** Chỉ có đầu: "Từ 17/08/2023". Thiếu thì chỉ còn dấu gạch. */
  fromLabel?: string;
  /** Chỉ có cuối: "Đến 19/08/2023". Thiếu thì chỉ còn dấu gạch. */
  toLabel?: string;
}

export interface RelativeOptions extends FormatOptions {
  /** Mốc so sánh. Mặc định `new Date()`; truyền cố định trong test và ví dụ. */
  now?: DateInput;
  /** Ngoài ± số ngày lịch này thì trả ngày tuyệt đối. Mặc định 6. */
  maxDays?: number;
  /** Dưới một phút ở quá khứ. Mặc định theo `Intl` ("bây giờ"); pipe cấp "Vừa xong" đã dịch. */
  justNow?: string;
  /**
   * `time` (mặc định): phút và giờ cho hôm nay. `day`: chỉ theo ngày lịch ("Hôm nay", "Ngày mai") cho giá trị chỉ có
   * ngày — sinh nhật, hạn.
   */
  precision?: 'time' | 'day';
}

function timePart(d: Date, o: TimeOptions | undefined): string {
  return dateFormat(loc(o), {
    hour: '2-digit',
    minute: '2-digit',
    ...(o?.seconds ? { second: '2-digit' } : {}),
    hourCycle: 'h23',
    ...(o?.timeZone ? { timeZone: o.timeZone } : {}),
  }).format(d);
}

function datePart(d: Date, o: DateOptions | undefined): string {
  const locale = loc(o);
  const tz = o?.timeZone ? { timeZone: o.timeZone } : {};
  const numeric = () =>
    dateFormat(locale, { day: '2-digit', month: '2-digit', year: 'numeric', ...tz }).format(d);
  switch (o?.style) {
    case 'text':
      return dateFormat(locale, { day: 'numeric', month: 'long', year: 'numeric', ...tz }).format(
        d,
      );
    case 'weekday':
      return `${dateFormat(locale, { weekday: 'long', ...tz }).format(d)}, ${numeric()}`;
    default:
      return numeric();
  }
}

/** Ghép giờ và ngày theo `timeFirst`. */
const join = (date: string, time: string, o: DateOptions | undefined): string =>
  o?.timeFirst === false ? `${date} ${time}` : `${time} ${date}`;

/** "17/08/2023" — có `time`: "14:05 17/08/2023" (giờ trước ngày). Không bao giờ "Invalid Date". */
export function displayDate(value: DateInput, options?: DateOptions): string {
  const d = toValidDate(value);
  if (!d) return emp(options);
  const date = datePart(d, options);
  return options?.time ? join(date, timePart(d, options), options) : date;
}

/** "14:05" — luôn 24 giờ. */
export function displayTime(value: DateInput, options?: TimeOptions): string {
  const d = toValidDate(value);
  return d ? timePart(d, options) : emp(options);
}

/**
 * "17/08/2023 – 19/08/2023" (gạch ngang en, hai đầu đầy đủ). Cùng một ngày → một ngày; có `time` thì ghép khoảng
 * giờ cạnh ngày: "08:00 – 17:30 06/11/2026" (giờ trước) hay "06/11/2026 08:00 – 17:30". Chỉ một đầu: "Từ …" / "Đến …".
 */
export function displayDateRange(
  start: DateInput,
  end: DateInput,
  options?: DateRangeOptions,
): string {
  const s = toValidDate(start);
  const e = toValidDate(end);
  if (!s && !e) return emp(options);
  if (s && !e) {
    const date = displayDate(s, options);
    return options?.fromLabel ? `${options.fromLabel} ${date}` : `${date}${RANGE_SEP.trimEnd()}`;
  }
  if (!s && e) {
    const date = displayDate(e, options);
    return options?.toLabel ? `${options.toLabel} ${date}` : `${RANGE_SEP.trimStart()}${date}`;
  }
  // Cùng ngày lịch trong múi giờ đang hiển thị: so chuỗi ngày đã định dạng nên `timeZone` được tôn trọng.
  const sameDay =
    datePart(s!, { ...options, style: 'numeric' }) ===
    datePart(e!, { ...options, style: 'numeric' });
  if (sameDay) {
    if (!options?.time) return displayDate(s, options);
    const range = `${timePart(s!, options)}${RANGE_SEP}${timePart(e!, options)}`;
    return join(datePart(s!, options), range, options);
  }
  return `${displayDate(s, options)}${RANGE_SEP}${displayDate(e, options)}`;
}

/** "08:00 – 17:30". */
export function displayTimeRange(start: DateInput, end: DateInput, options?: TimeOptions): string {
  const s = toValidDate(start);
  const e = toValidDate(end);
  if (!s || !e) return s ? displayTime(s, options) : e ? displayTime(e, options) : emp(options);
  return `${timePart(s, options)}${RANGE_SEP}${timePart(e, options)}`;
}

const MINUTE = 60_000;
const HOUR = 3_600_000;
const DAY = 86_400_000;
const startOfDay = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();

/**
 * Thời gian tương đối cho hoạt động gần đây: "Vừa xong", "3 phút trước", "2 giờ trước", "Hôm qua", "3 ngày trước",
 * "sau 2 ngày nữa". Ngoài ± `maxDays` (6) ngày lịch: ngày tuyệt đối. `numeric: 'auto'` chỉ cho 0 và ±1 ngày — ở ±2
 * ICU đọc "Hôm kia", không phải ai cũng biết. Hiện kèm ngày tuyệt đối ở `title`. So ngày theo giờ máy.
 */
export function displayRelative(value: DateInput, options?: RelativeOptions): string {
  const d = toValidDate(value);
  if (!d) return emp(options);
  const now = toValidDate(options?.now) ?? new Date();
  const locale = loc(options);
  const always = relativeFormat(locale, 'always');
  const days = Math.round((startOfDay(d) - startOfDay(now)) / DAY);
  if (options?.precision !== 'day') {
    const diff = d.getTime() - now.getTime();
    const abs = Math.abs(diff);
    if (abs < MINUTE) {
      if (diff > 0) return always.format(1, 'minute');
      return options?.justNow ?? relativeFormat(locale, 'auto').format(0, 'second');
    }
    if (abs < HOUR) return always.format(Math.trunc(diff / MINUTE), 'minute');
    if (days === 0) return always.format(Math.trunc(diff / HOUR), 'hour');
  }
  if (Math.abs(days) <= 1) return relativeFormat(locale, 'auto').format(days, 'day');
  if (Math.abs(days) <= (options?.maxDays ?? 6)) return always.format(days, 'day');
  return displayDate(d, { locale, empty: options?.empty });
}
