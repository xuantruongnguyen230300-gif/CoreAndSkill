/*
 * Design/Components/Format.md — hàm hiển thị chữ và số: `displayText`, `displayList`, `displayNumber`,
 * `displayPercent`, `displayCompact`, `displayMoney`, `displayUnit`, `displayFileSize`, `displayDuration`.
 * Giá trị rỗng, không phải số, `NaN` → `empty` (mặc định "—"); không bao giờ "N/A", "null", "NaN".
 */
import {
  NBSP,
  emp,
  isVi,
  listFormat,
  loc,
  numberFormat,
  toFiniteNumber,
  type FormatOptions,
  type NumberInput,
} from './format-core';

export interface NumberOptions extends FormatOptions {
  minimumFractionDigits?: number;
  maximumFractionDigits?: number;
  /** Cố định số chữ số thập phân (cả tối thiểu lẫn tối đa) — một giá trị cho cả một cột hay một biểu đồ. */
  fractionDigits?: number;
}

export type CompactDisplay = 'long' | 'short';

export interface CompactLabels {
  thousand?: string;
  million?: string;
  billion?: string;
  trillion?: string;
  /** Dạng `short` của hàng triệu ("tr"). */
  millionShort?: string;
}

export interface CompactOptions extends FormatOptions {
  /** `long`: nghìn / triệu / tỷ (mặc định). `short`: nghìn / tr / tỷ — chỉ khi chỗ rất chật. */
  display?: CompactDisplay;
  /** Mặc định 1: "1,2 triệu". */
  maximumFractionDigits?: number;
  /** Nối sau số gọn: "1,2 nghìn người". */
  unit?: string;
  /**
   * Chữ của từng bậc, đã dịch. Chỉ `vi` dùng bảng riêng (nghìn, triệu, tỷ, nghìn tỷ); thiếu `labels`, hay thiếu
   * nhãn của bậc cần dùng, hay ngôn ngữ khác `vi` thì dùng cách viết gọn của `Intl`.
   */
  labels?: CompactLabels;
}

export type MoneyDisplay = 'symbol' | 'code' | 'none';

export interface MoneyOptions extends NumberOptions {
  /** ISO 4217. Mặc định `VND` ở `FORMAT_DEFAULTS.currency` (không số lẻ). */
  currency?: string;
  /** `symbol` "15.000.000 ₫" (mặc định), `code` "15.000.000 VND", `none` "15.000.000" (đơn vị ở tiêu đề cột). */
  display?: MoneyDisplay;
  /** Số gọn cho chỉ số tổng hợp: "1,2 tỷ ₫". `true` = `long`. */
  compact?: boolean | CompactDisplay;
  /** Nhãn của số gọn khi `compact` bật — xem {@link CompactOptions.labels}. */
  labels?: CompactLabels;
}

export interface PercentOptions extends NumberOptions {
  /** `true` (mặc định): giá trị là tỉ lệ, 0,25 → "25%". `false`: giá trị đã là phần trăm, 25 → "25%". */
  ratio?: boolean;
}

export interface DurationOptions extends FormatOptions {
  /** Nhãn "giờ" đã dịch; thiếu thì lấy từ `Intl`. */
  hourLabel?: string;
  /** Nhãn "phút" đã dịch; thiếu thì lấy từ `Intl`. */
  minuteLabel?: string;
}

export interface FileSizeOptions extends FormatOptions {
  maximumFractionDigits?: number;
}

export interface ListOptions extends FormatOptions {
  /** `conjunction` "A, B và C" (mặc định) · `disjunction` "A, B hoặc C". */
  type?: 'conjunction' | 'disjunction';
}

function fractionOptions(
  o: NumberOptions | undefined,
  fallbackMax?: number,
): Intl.NumberFormatOptions {
  if (o?.fractionDigits !== undefined) {
    return { minimumFractionDigits: o.fractionDigits, maximumFractionDigits: o.fractionDigits };
  }
  const max = o?.maximumFractionDigits ?? fallbackMax;
  const min = o?.minimumFractionDigits;
  return {
    ...(min !== undefined ? { minimumFractionDigits: min } : {}),
    ...(max !== undefined ? { maximumFractionDigits: Math.max(max, min ?? 0) } : {}),
  };
}

/** Chữ đã bỏ khoảng trắng hai đầu; rỗng → `empty`. */
export function displayText(
  value: string | null | undefined,
  options?: Pick<FormatOptions, 'empty'>,
): string {
  const t = typeof value === 'string' ? value.trim() : '';
  return t || emp(options);
}

/** "Hà Nội, Đà Nẵng và TP.HCM" — không nối bằng dấu phẩy tay. Phần tử rỗng bị bỏ; danh sách rỗng → `empty`. */
export function displayList(
  items: readonly (string | null | undefined)[] | null | undefined,
  options?: ListOptions,
): string {
  const clean = (items ?? []).map((i) => (typeof i === 'string' ? i.trim() : '')).filter(Boolean);
  if (!clean.length) return emp(options);
  return listFormat(loc(options), options?.type ?? 'conjunction').format(clean);
}

/** "1.590.000,99" — hàng nghìn dấu ".", thập phân dấu "," (ngôn ngữ `vi`). */
export function displayNumber(value: NumberInput, options?: NumberOptions): string {
  const n = toFiniteNumber(value);
  if (n === null) return emp(options);
  return numberFormat(loc(options), fractionOptions(options)).format(n);
}

/** "2,2%". Mặc định giá trị là tỉ lệ (0,022); `ratio: false` cho giá trị đã là phần trăm (2,2). */
export function displayPercent(value: NumberInput, options?: PercentOptions): string {
  const n = toFiniteNumber(value);
  if (n === null) return emp(options);
  const ratio = options?.ratio === false ? n / 100 : n;
  return numberFormat(loc(options), { style: 'percent', ...fractionOptions(options, 1) }).format(
    ratio,
  );
}

const VI_SCALE: readonly { size: number; key: keyof CompactLabels }[] = [
  { size: 1e12, key: 'trillion' },
  { size: 1e9, key: 'billion' },
  { size: 1e6, key: 'million' },
  { size: 1e3, key: 'thousand' },
];

function intlCompact(
  locale: string | undefined,
  n: number,
  display: CompactDisplay,
  digits: number,
): string {
  return numberFormat(locale, {
    notation: 'compact',
    compactDisplay: display,
    maximumFractionDigits: digits,
  }).format(n);
}

/** Số gọn cho chỉ số và trục biểu đồ: "1,6 triệu", "3,4 tỷ" (`short`: "1,6 tr"). Dưới 1.000 thì số đầy đủ. */
export function displayCompact(value: NumberInput, options?: CompactOptions): string {
  const n = toFiniteNumber(value);
  if (n === null) return emp(options);
  const locale = loc(options);
  const digits = options?.maximumFractionDigits ?? 1;
  const unit = options?.unit ? `${NBSP}${options.unit}` : '';
  const display = options?.display ?? 'long';
  const labels = options?.labels;
  if (!isVi(locale) || !labels) return intlCompact(locale, n, display, digits) + unit;
  const abs = Math.abs(n);
  const plain = numberFormat(locale, { maximumFractionDigits: digits });
  let i = VI_SCALE.findIndex((s) => abs >= s.size);
  if (i === -1) return plain.format(n) + unit;
  // 999.960 → "1 triệu", không phải "1.000 nghìn": nhích lên một bậc khi làm tròn chạm bậc kế.
  if (i > 0 && Number((abs / VI_SCALE[i].size).toFixed(digits)) >= 1000) i--;
  const step = VI_SCALE[i];
  const label =
    display === 'short' && step.key === 'million'
      ? (labels.millionShort ?? labels.million)
      : labels[step.key];
  if (!label) return intlCompact(locale, n, display, digits) + unit;
  return `${plain.format(Math.sign(n) * (abs / step.size))}${NBSP}${label}${unit}`;
}

/** Ký hiệu hay mã tiền như `Intl` viết cho ngôn ngữ này ("₫", "US$", "VND"). */
function currencyLabel(
  locale: string | undefined,
  currency: string,
  display: 'symbol' | 'code',
): string {
  const parts = numberFormat(locale, {
    style: 'currency',
    currency,
    currencyDisplay: display,
  }).formatToParts(0);
  return parts.find((p) => p.type === 'currency')?.value ?? currency;
}

/** "15.000.000 ₫" — VND không số lẻ, ký hiệu đứng sau số. `display: 'none'` cho ô bảng. */
export function displayMoney(value: NumberInput, options?: MoneyOptions): string {
  const n = toFiniteNumber(value);
  if (n === null) return emp(options);
  const locale = loc(options);
  const currency = options?.currency ?? 'VND';
  const display = options?.display ?? 'symbol';
  if (options?.compact) {
    const compact = displayCompact(n, {
      locale,
      labels: options.labels,
      display: options.compact === true ? 'long' : options.compact,
    });
    return display === 'none'
      ? compact
      : `${compact}${NBSP}${currencyLabel(locale, currency, display)}`;
  }
  const fraction = fractionOptions(options);
  if (display === 'none') {
    // Cùng số chữ số thập phân như kiểu tiền tệ (VND 0, USD 2) để ô bảng khớp số tiền hiện ở nơi khác.
    const r = numberFormat(locale, { style: 'currency', currency, ...fraction }).resolvedOptions();
    return numberFormat(locale, {
      minimumFractionDigits: r.minimumFractionDigits,
      maximumFractionDigits: r.maximumFractionDigits,
    }).format(n);
  }
  return numberFormat(locale, {
    style: 'currency',
    currency,
    currencyDisplay: display,
    ...fraction,
  }).format(n);
}

/** Số kèm đơn vị bằng khoảng trắng không ngắt: "12,5 kg", "1.200 ₫/kg". Đơn vị đến đã dịch, không từ `Intl`. */
export function displayUnit(value: NumberInput, unit: string, options?: NumberOptions): string {
  const n = toFiniteNumber(value);
  if (n === null) return emp(options);
  const u = unit.trim();
  return u ? `${displayNumber(n, options)}${NBSP}${u}` : displayNumber(n, options);
}

const FILE_UNITS = ['B', 'KB', 'MB', 'GB', 'TB'];

/** "1,2 MB" (cơ số 1024, như Windows Explorer). Số âm → `empty`. */
export function displayFileSize(bytes: NumberInput, options?: FileSizeOptions): string {
  const n = toFiniteNumber(bytes);
  if (n === null || n < 0) return emp(options);
  const digits = options?.maximumFractionDigits ?? 1;
  let i = 0;
  let size = n;
  while (i < FILE_UNITS.length - 1 && Number(size.toFixed(digits)) >= 1024) {
    size /= 1024;
    i++;
  }
  const text = numberFormat(loc(options), { maximumFractionDigits: i === 0 ? 0 : digits }).format(
    size,
  );
  return `${text}${NBSP}${FILE_UNITS[i]}`;
}

function durationPart(
  options: DurationOptions | undefined,
  value: number,
  unit: 'hour' | 'minute',
  label: string | undefined,
): string {
  if (label) return `${displayNumber(value, options)}${NBSP}${label}`;
  return numberFormat(loc(options), { style: 'unit', unit, unitDisplay: 'long' }).format(value);
}

/** Thời lượng đầu vào là SỐ PHÚT, viết đủ chữ: "8 giờ 30 phút", "45 phút". Không "8h30", không "PT8H30M". */
export function displayDuration(minutes: NumberInput, options?: DurationOptions): string {
  const n = toFiniteNumber(minutes);
  if (n === null) return emp(options);
  const total = Math.round(Math.abs(n));
  const h = Math.floor(total / 60);
  const m = total % 60;
  const parts: string[] = [];
  if (h) parts.push(durationPart(options, h, 'hour', options?.hourLabel));
  if (m || !h) parts.push(durationPart(options, m, 'minute', options?.minuteLabel));
  return (n < 0 && total ? '-' : '') + parts.join(' ');
}
