import { coreFormatDate } from '../../../../shared/components/calendar/public-api';

/** Ngày `yyyy-MM-dd` → `dd/MM/yyyy`; trống hay không đọc được là chữ rỗng (`coreText` thay bằng "—"). Không đi qua `Date` nên không lệch múi giờ. */
export function dateText(iso: string | null | undefined): string {
  return coreFormatDate(iso ?? null);
}

/** Hôm nay `yyyy-MM-dd` theo giờ máy (so với ngày cuối được khởi chạy). */
export function todayIso(): string {
  const d = new Date();
  const pad = (n: number): string => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}
