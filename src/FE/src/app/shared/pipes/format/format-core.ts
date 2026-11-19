/*
 * Design/Components/Format.md — nền của hàm hiển thị: kiểu đầu vào, tuỳ chọn chung, bộ nhớ đệm `Intl`,
 * đổi giá trị thô thành số hay ngày hợp lệ. Thư mục này là ngoại lệ có tên của luật F36 (fe-ui-conventions.md
 * §5.5): nơi duy nhất ngoài `core-i18n.ts` gọi `Intl.DateTimeFormat`, `Intl.NumberFormat`. Hàm thuần, không
 * Angular, không ngx-translate — nhãn chữ do pipe cấp (đã dịch), ngôn ngữ do pipe cấp từ seam `CORE_I18N`.
 */

/** Hiển thị cho giá trị rỗng — cùng ký hiệu với bảng và `Descriptions`. */
export const EMPTY_DISPLAY = '—';

/** Khoảng trắng không ngắt: giữ số với đơn vị, và dấu gạch của khoảng với giá trị đầu. */
export const NBSP = ' ';
export const RANGE_SEP = `${NBSP}– `;

export type NumberInput = number | string | null | undefined;
export type DateInput = Date | number | string | null | undefined;

export interface FormatOptions {
  /**
   * Ngôn ngữ của `Intl`. Pipe cấp mã của seam `CORE_I18N`; gọi hàm trực tiếp mà không nêu thì `Intl` dùng ngôn ngữ của
   * trình duyệt — Core không giữ mã ngôn ngữ thứ hai (luật F36).
   */
  locale?: string;
  /** Chữ thay cho giá trị rỗng. Mặc định {@link EMPTY_DISPLAY}. */
  empty?: string;
}

const cache = new Map<string, unknown>();

function cached<T>(kind: string, locale: string | undefined, options: object, create: () => T): T {
  const key = `${kind}|${locale ?? ''}|${JSON.stringify(options)}`;
  let found = cache.get(key) as T | undefined;
  if (!found) {
    found = create();
    cache.set(key, found);
  }
  return found;
}

export const numberFormat = (locale: string | undefined, options: Intl.NumberFormatOptions) =>
  cached('n', locale, options, () => new Intl.NumberFormat(locale, options));

export const dateFormat = (locale: string | undefined, options: Intl.DateTimeFormatOptions) =>
  cached('d', locale, options, () => new Intl.DateTimeFormat(locale, options));

export const relativeFormat = (locale: string | undefined, numeric: 'auto' | 'always') =>
  cached('r', locale, { numeric }, () => new Intl.RelativeTimeFormat(locale, { numeric }));

export const listFormat = (locale: string | undefined, type: 'conjunction' | 'disjunction') =>
  cached('l', locale, { type }, () => new Intl.ListFormat(locale, { type }));

export const loc = (o: FormatOptions | undefined): string | undefined => o?.locale;
export const emp = (o: FormatOptions | undefined): string => o?.empty ?? EMPTY_DISPLAY;
export const isVi = (locale: string | undefined): boolean =>
  locale?.toLowerCase().startsWith('vi') ?? false;

/** Số hữu hạn, hoặc `null` cho mọi thứ phải hiện là rỗng. Chuỗi đã định dạng (`"1.250"`) không phải số. */
export function toFiniteNumber(value: NumberInput): number | null {
  if (typeof value === 'number') return Number.isFinite(value) ? value : null;
  if (typeof value === 'string') {
    const t = value.trim();
    if (!t) return null;
    const n = Number(t);
    return Number.isFinite(n) ? n : null;
  }
  return null;
}

const DATE_ONLY = /^(\d{4})-(\d{2})-(\d{2})$/;

/**
 * `Date` hợp lệ, hoặc `null`. Chuỗi chỉ có ngày `yyyy-MM-dd` là ngày theo giờ máy (không lệch một ngày ở múi
 * giờ âm); ngày không có thật (`2026-13-45`) là rỗng, không tràn sang năm sau.
 */
export function toValidDate(value: DateInput): Date | null {
  if (value instanceof Date) return Number.isNaN(value.getTime()) ? null : value;
  if (typeof value === 'number') return Number.isFinite(value) ? new Date(value) : null;
  if (typeof value === 'string') {
    const t = value.trim();
    if (!t) return null;
    const m = DATE_ONLY.exec(t);
    if (m) {
      const [y, mo, day] = [Number(m[1]), Number(m[2]) - 1, Number(m[3])];
      const d = new Date(y, mo, day);
      return d.getFullYear() === y && d.getMonth() === mo && d.getDate() === day ? d : null;
    }
    const d = new Date(t);
    return Number.isNaN(d.getTime()) ? null : d;
  }
  return null;
}
