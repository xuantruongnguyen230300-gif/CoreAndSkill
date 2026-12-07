import { monthKey, monthLabel } from '../../classes/state/class-fee-lookup';
import type { MonthOption } from '../models/receivable-form.model';

/** Dải tháng của ô chọn: 24 tháng trước tháng hiện tại (spec màn Học phí, mục *Lựa chọn giao diện đã chốt*). */
export const MONTHS_BACK = 24;

/** Ngày đầu tháng của một ngày ISO; chuỗi không đúng dạng thì `''`. Nhận cả `yyyy-MM` và `yyyy-MM-dd` bất kỳ. */
export function firstOfMonth(raw: string | null | undefined): string {
  const m = /^(\d{4})-(\d{2})(?:-\d{2})?$/.exec(raw ?? '');
  if (!m) return '';
  const month = Number(m[2]);
  return month >= 1 && month <= 12 ? monthKey(Number(m[1]), month) : '';
}

/** Tháng kế tiếp của `todayIso` — tháng xa nhất tạo phiếu thu được (HP-BR, Q-06). */
export function nextMonthKey(todayIso: string): string {
  const [y, m] = todayIso.split('-').map(Number);
  return m === 12 ? monthKey(y + 1, 1) : monthKey(y, m + 1);
}

/**
 * Các tháng của ô chọn, MỚI NHẤT trước: tháng kế tiếp, tháng hiện tại, rồi lùi 24 tháng. `extra` (tháng đang chọn mà nằm
 * ngoài dải — liên kết cũ trên URL) được thêm vào đúng chỗ theo thứ tự thời gian để ô không hiện trống.
 */
export function monthOptions(todayIso: string, extra?: string | null): MonthOption[] {
  const [y, m] = todayIso.split('-').map(Number);
  const keys: string[] = [nextMonthKey(todayIso)];
  for (let i = 0; i <= MONTHS_BACK; i++) {
    const index = y * 12 + (m - 1) - i;
    keys.push(monthKey(Math.floor(index / 12), (index % 12) + 1));
  }
  const first = firstOfMonth(extra);
  if (first !== '' && !keys.includes(first)) keys.push(first);
  keys.sort((a, b) => (a < b ? 1 : a > b ? -1 : 0));
  return keys.map((value) => ({ value, label: monthLabel(value) }));
}
