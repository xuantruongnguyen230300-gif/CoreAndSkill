const pad = (n: number): string => String(n).padStart(2, '0');

/** Ngày ĐẦU tháng `yyyy-MM-01` — dạng của `fee_month` (`ck_class_fee_month_first_day`) và của tham số `month`. */
export function monthKey(year: number, month: number): string {
  return `${year}-${pad(month)}-01`;
}

/** "MM/yyyy" cho câu hiển thị ("Từ tháng 09/2026"). Chuỗi không đúng dạng ngày thì chuỗi rỗng. */
export function monthLabel(dateIso: string | null): string {
  const m = /^(\d{4})-(\d{2})/.exec(dateIso ?? '');
  return m ? `${m[2]}/${m[1]}` : '';
}

/**
 * Các năm của ô "Năm": từ năm bắt đầu của lớp tới năm hiện tại cộng một (Screens/41, *Cần chốt* 1 của chi tiết lớp) — đủ
 * cho việc đổi mức sang tháng đầu năm sau. Lớp bắt đầu sau khoảng đó thì chỉ còn năm bắt đầu và năm kế.
 */
export function yearOptions(startDate: string, currentYear: number): number[] {
  const start = Number(startDate.slice(0, 4)) || currentYear;
  const last = Math.max(currentYear + 1, start + 1);
  return Array.from({ length: last - start + 1 }, (_, i) => start + i);
}
