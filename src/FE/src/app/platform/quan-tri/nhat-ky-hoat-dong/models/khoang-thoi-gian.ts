import {
  coreAddDays,
  coreCompareDate,
  coreDateParts,
  type CoreDateRange,
  type CoreIsoDate,
} from '../../../../shared/components/calendar/public-api';

/**
 * Khoảng thời gian của màn Nhật ký hoạt động — luật chung cho panel, chip và URL (Design/Screens/13-nhat-ky-hoat-dong.md
 * mục *Khoảng thời gian*; ADR-0161 Q3). Hàm thuần: ngày lịch `yyyy-MM-dd`, tính cả hai đầu.
 */

/** Số ngày của khoảng mặc định, tính cả hôm nay. Đổi khoảng mặc định là đổi hằng này. */
export const SO_NGAY_MAC_DINH = 7;

/** Trần của API: `to − from` không quá 366 ngày ⇔ số ngày tính cả hai đầu không quá 366. */
export const SO_NGAY_TOI_DA = 366;

/** Lỗi của một khoảng: thiếu một đầu hay cả hai · dài quá trần. Đảo đầu không xảy ra — ô khoảng tự đảo. */
export type LoiKhoang = 'thieu' | 'qua-tran';

/** 7 ngày gần nhất tính cả hôm nay: hôm nay lùi 6 ngày → hôm nay. */
export function khoangMacDinh(homNay: CoreIsoDate): CoreDateRange {
  return { start: coreAddDays(homNay, -(SO_NGAY_MAC_DINH - 1)), end: homNay };
}

/** Số ngày lịch của khoảng, tính cả hai đầu (`2026-11-01`→`2026-11-01` là 1). */
export function demSoNgay(khoang: CoreDateRange): number {
  return Math.round((mocNgay(khoang.end) - mocNgay(khoang.start)) / 86_400_000) + 1;
}

function mocNgay(iso: CoreIsoDate): number {
  const p = coreDateParts(iso);
  if (!p) throw new Error(`[nhat-ky] không phải ngày ISO: ${iso}`);
  return Date.UTC(p.y, p.m - 1, p.d);
}

/** `null` khi hợp lệ. Hai đầu đã là ngày thật (ô khoảng không phát giá trị khác). */
export function kiemKhoang(khoang: CoreDateRange | null): LoiKhoang | null {
  if (!khoang || !coreDateParts(khoang.start) || !coreDateParts(khoang.end)) return 'thieu';
  return demSoNgay(khoang) > SO_NGAY_TOI_DA ? 'qua-tran' : null;
}

/**
 * Đọc `from`, `to` trên URL thành một khoảng hợp lệ. `null` khi thiếu một đầu, ngày không đọc được, đảo đầu hay quá
 * trần — màn dùng khoảng mặc định và thay URL tại chỗ (mục *Khoảng trên URL sai*).
 */
export function docKhoangTuUrl(
  from: string | null | undefined,
  to: string | null | undefined,
): CoreDateRange | null {
  if (!from || !to || !coreDateParts(from) || !coreDateParts(to)) return null;
  if (coreCompareDate(from, to) > 0) return null;
  const khoang = { start: from, end: to };
  return kiemKhoang(khoang) === null ? khoang : null;
}

/** Hai đầu giống nhau từng ngày. */
export function cungKhoang(a: CoreDateRange, b: CoreDateRange): boolean {
  return a.start === b.start && a.end === b.end;
}

/**
 * Đổi sang tham số API: `from` = 00:00 ngày đầu, `to` = 00:00 ngày SAU ngày cuối, theo giờ máy, ISO 8601 kèm độ lệch múi
 * giờ — khớp `from ≤ occurredAt < to` (ADR-0161 quyết định 1).
 */
export function sangThamSoApi(khoang: CoreDateRange): { from: string; to: string } {
  return {
    from: moc00hGioMay(khoang.start),
    to: moc00hGioMay(coreAddDays(khoang.end, 1)),
  };
}

function moc00hGioMay(iso: CoreIsoDate): string {
  const p = coreDateParts(iso);
  if (!p) throw new Error(`[nhat-ky] không phải ngày ISO: ${iso}`);
  const d = new Date(p.y, p.m - 1, p.d, 0, 0, 0, 0);
  const lech = -d.getTimezoneOffset();
  const dau = lech >= 0 ? '+' : '-';
  const hai = (n: number): string => String(Math.trunc(Math.abs(n))).padStart(2, '0');
  return `${iso}T00:00:00${dau}${hai(lech / 60)}:${hai(lech % 60)}`;
}
