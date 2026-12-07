import { monthKey } from '../../classes/state/class-fee-lookup';

/** Số tháng được lùi từ tháng hiện tại (Q-59, TC-AC-02.3): tháng cũ nhất là 24 tháng trước tháng hiện tại. */
export const HOME_MONTHS_BACK = 24;

/** Ngày đầu tháng của `yyyy-MM-dd` — chuỗi không đúng dạng thì `''`. */
export function firstOfMonthOf(iso: string): string {
  const m = /^(\d{4})-(\d{2})/.exec(iso);
  if (!m) return '';
  const month = Number(m[2]);
  return month >= 1 && month <= 12 ? monthKey(Number(m[1]), month) : '';
}

/** Dời tháng (`yyyy-MM-01`) đi `delta` tháng; `delta` âm là lùi. */
export function shiftMonth(month: string, delta: number): string {
  const [y, m] = month.split('-').map(Number);
  const index = y * 12 + (m - 1) + delta;
  return monthKey(Math.floor(index / 12), (index % 12) + 1);
}

/** Tháng mặc định khi mở trang: tháng của `todayIso` (TC-AC-02.1). */
export function currentMonth(todayIso: string): string {
  return firstOfMonthOf(todayIso);
}

/** Tháng cũ nhất chọn được: 24 tháng trước tháng hiện tại. */
export function oldestMonth(todayIso: string): string {
  return shiftMonth(currentMonth(todayIso), -HOME_MONTHS_BACK);
}

/** "Tháng trước" bấm được khi chưa tới tháng cũ nhất (TC-AC-02.3). So chuỗi `yyyy-MM-01` đúng thứ tự thời gian. */
export function canGoPrev(month: string, todayIso: string): boolean {
  return month > oldestMonth(todayIso);
}

/** "Tháng sau" bấm được khi chưa tới tháng hiện tại (TC-AC-02.4). */
export function canGoNext(month: string, todayIso: string): boolean {
  return month < currentMonth(todayIso);
}
