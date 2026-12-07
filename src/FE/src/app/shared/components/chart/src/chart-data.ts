import type { ChartCategory, ChartSeries, ChartTone } from './chart.model';

// Hàm thuần của `core-chart`: định dạng mặc định, thoát HTML, mô hình bảng số. Không import ECharts.

/** Trần số hàng bảng số (ADR-0174 quyết định 8, cùng lý do DOM với trần cỡ trang của ADR-0146). */
export const MAX_TABLE_ROWS = 100;

const SERIES_TONES: readonly ChartTone[] = [
  'series-1',
  'series-2',
  'series-3',
  'series-4',
  'series-5',
  'series-6',
];

/** Thoát HTML — mọi chuỗi vào chú thích nổi đi qua đây; nơi dùng không bao giờ truyền HTML. */
export function escapeHtml(text: string): string {
  return text
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

/** Số đầy đủ theo ngôn ngữ hiện hành — chú thích nổi, bảng số. */
export function defaultValueFormat(locale: string): (value: number) => string {
  const nf = new Intl.NumberFormat(locale);
  return (value) => nf.format(value);
}

/** Số rút gọn cho nhãn trục ("1,5 tr"). */
export function defaultAxisFormat(locale: string): (value: number) => string {
  const nf = new Intl.NumberFormat(locale, { notation: 'compact', maximumFractionDigits: 1 });
  return (value) => nf.format(value);
}

/** Tông của một điểm: `pointTones` thắng; `pie` không có thì quay vòng sáu tông chuỗi (Chart.md quy tắc (c)). */
export function toneOfPoint(series: ChartSeries, index: number): ChartTone {
  const own = series.pointTones?.[index];
  if (own) return own;
  if (series.kind === 'pie') return SERIES_TONES[index % SERIES_TONES.length] ?? series.tone;
  return series.tone;
}

/** Số điểm có giá trị — đầu vào của ngưỡng dữ liệu lớn và của ngưỡng tắt hoạt cảnh. */
export function countPoints(series: readonly ChartSeries[]): number {
  let total = 0;
  for (const s of series) for (const v of s.values) if (v !== null) total++;
  return total;
}

/** Không có chuỗi nào, hoặc mọi giá trị là `null`. Vài giá trị `null` không là rỗng. */
export function isEmptyData(series: readonly ChartSeries[]): boolean {
  return countPoints(series) === 0;
}

export interface ChartTableRow {
  /** Nhãn nhóm, kèm nhãn của mốc được nhấn khi có. */
  readonly header: string;
  readonly cells: readonly string[];
}

export interface ChartSeriesSummary {
  readonly label: string;
  readonly count: number;
  readonly min: string;
  readonly max: string;
  readonly first: string;
  readonly last: string;
}

/** Bảng số: một hàng mỗi nhóm khi ≤ 100 hàng; nhiều hơn thì tóm tắt mỗi chuỗi. */
export type ChartTableModel =
  | {
      readonly kind: 'rows';
      readonly columns: readonly string[];
      readonly rows: readonly ChartTableRow[];
    }
  | { readonly kind: 'summary'; readonly items: readonly ChartSeriesSummary[] };

export interface ChartTableInput {
  readonly categories: readonly ChartCategory[];
  /** Chuỗi đang hiện (chuỗi bị ẩn ở chú giải không có trong bảng). */
  readonly series: readonly ChartSeries[];
  readonly valueFormat: (value: number) => string;
  /** Câu ghi ở ô `null`. */
  readonly nullText: string;
  readonly highlightIndex: number | null;
  readonly highlightLabel: string | null;
}

export function buildTable(input: ChartTableInput): ChartTableModel {
  const { categories, series, valueFormat, nullText } = input;
  const cell = (v: number | null | undefined) =>
    v === null || v === undefined ? nullText : valueFormat(v);

  if (categories.length > MAX_TABLE_ROWS) {
    return {
      kind: 'summary',
      items: series.map((s) => {
        const present = s.values.filter((v): v is number => v !== null);
        // `reduce`, không `Math.min(...present)`: tới 50.000 điểm một chuỗi, trải mảng làm tràn ngăn xếp.
        const min = present.reduce((a, b) => Math.min(a, b), Number.POSITIVE_INFINITY);
        const max = present.reduce((a, b) => Math.max(a, b), Number.NEGATIVE_INFINITY);
        return {
          label: s.label,
          count: present.length,
          min: present.length ? valueFormat(min) : nullText,
          max: present.length ? valueFormat(max) : nullText,
          first: cell(present[0]),
          last: cell(present[present.length - 1]),
        };
      }),
    };
  }

  return {
    kind: 'rows',
    columns: series.map((s) => s.label),
    rows: categories.map((c, i) => ({
      header:
        input.highlightIndex === i && input.highlightLabel
          ? `${c.label} (${input.highlightLabel})`
          : c.label,
      cells: series.map((s) => cell(s.values[i])),
    })),
  };
}
