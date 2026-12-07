import type { ChartTone } from './chart.model';

// Cầu nối token của `core-chart` (ADR-0174 quyết định 6). ECharts không hiểu `var()`, `color-mix()` và nhận số điểm ảnh,
// nên mọi giá trị hình đọc LÚC CHẠY từ một phần tử dò `.core-chart__probe` — stylesheet `chart.do-token.scss` gán mỗi khoá
// `data-probe` một token; mặc định của token tầng component chỉ nằm ở `_token.scss` (F73). Tệp này không mang literal
// hình nào. Màu đi qua canvas 1×1 ra chuỗi hex 8 chữ số mà ECharts (zrender) hiểu.

export interface ChartTokens {
  readonly tones: Readonly<Record<ChartTone, string>>;
  readonly axisText: string;
  readonly axisLine: string;
  readonly gridLine: string;
  readonly separator: string;
  readonly highlight: string;
  readonly tooltipBg: string;
  readonly tooltipText: string;
  readonly tooltipLabel: string;
  readonly tooltipShadow: string;
  readonly tooltipRadius: number;
  readonly lineWidth: number;
  readonly barRadius: number;
  readonly padSm: number;
  readonly padMd: number;
  /** Tỉ lệ bán kính trong, ngoài của vòng `pie`, nguyên văn (ví dụ `58%`). */
  readonly pieInnerRadius: string;
  readonly pieOuterRadius: string;
  readonly areaOpacity: number;
  readonly font: {
    readonly family: string;
    readonly captionSize: number;
    readonly captionWeight: number;
    readonly labelSize: number;
    readonly labelWeight: number;
  };
  readonly motion: {
    readonly enterMs: number;
    readonly updateMs: number;
    readonly staggerMs: number;
    /** Giá trị đã tính của `--core-motion-ease-chart-enter`, ví dụ `cubic-bezier(…)`. */
    readonly easing: string;
  };
}

const TONES: readonly ChartTone[] = [
  'series-1',
  'series-2',
  'series-3',
  'series-4',
  'series-5',
  'series-6',
  'positive',
  'warning',
  'negative',
  'info',
  'neutral',
];

let colorContext: CanvasRenderingContext2D | null | undefined;

const hex2 = (n: number) => n.toString(16).padStart(2, '0');

/** Màu CSS đã tính → hex 8 chữ số, qua một canvas 1×1 (`copy` ghi đè điểm ảnh, không phụ thuộc giá trị trước). */
export function toChartColor(css: string): string {
  if (colorContext === undefined) {
    const canvas = document.createElement('canvas');
    canvas.width = 1;
    canvas.height = 1;
    colorContext = canvas.getContext('2d', { willReadFrequently: true });
    if (colorContext) colorContext.globalCompositeOperation = 'copy';
  }
  const ctx = colorContext;
  if (!ctx) return css;
  ctx.fillStyle = css;
  ctx.fillRect(0, 0, 1, 1);
  const [r = 0, g = 0, b = 0, a = 0] = ctx.getImageData(0, 0, 1, 1).data;
  return `#${hex2(r)}${hex2(g)}${hex2(b)}${hex2(a)}`;
}

/** `0.28s` → 280; `280ms` → 280. */
export function parseDuration(css: string): number {
  const n = Number.parseFloat(css);
  if (Number.isNaN(n)) return 0;
  return css.trim().endsWith('ms') ? n : n * 1000;
}

/** Đọc toàn bộ token hình của biểu đồ từ phần tử dò. */
export function readChartTokens(probe: HTMLElement): ChartTokens {
  const style = getComputedStyle(probe);
  const at = (key: string) => {
    probe.setAttribute('data-probe', key);
    return style;
  };
  const readColor = (key: string) => toChartColor(at(key).color);
  const raw = (key: string) => at(key).getPropertyValue('--_raw').trim();
  const length = (key: string) => Number.parseFloat(at(key).inlineSize) || 0;
  const tones = Object.fromEntries(TONES.map((t) => [t, readColor(t)])) as Record<
    ChartTone,
    string
  >;
  const caption = at('caption');
  const font = {
    family: caption.fontFamily,
    captionSize: Number.parseFloat(caption.fontSize),
    captionWeight: Number(caption.fontWeight),
    labelSize: 0,
    labelWeight: 0,
  };
  const label = at('label');
  font.labelSize = Number.parseFloat(label.fontSize);
  font.labelWeight = Number(label.fontWeight);

  const tokens: ChartTokens = {
    tones,
    axisText: readColor('axis-text'),
    axisLine: readColor('axis-line'),
    gridLine: readColor('grid-line'),
    separator: readColor('separator'),
    highlight: readColor('highlight'),
    tooltipBg: readColor('tooltip-bg'),
    tooltipText: readColor('tooltip-text'),
    tooltipLabel: readColor('tooltip-label'),
    tooltipShadow: at('tooltip-shadow').boxShadow,
    tooltipRadius: length('tooltip-radius'),
    lineWidth: length('line-width'),
    barRadius: length('bar-radius'),
    padSm: length('pad-sm'),
    padMd: length('pad-md'),
    pieInnerRadius: raw('pie-inner'),
    pieOuterRadius: raw('pie-outer'),
    areaOpacity: Number.parseFloat(at('area-opacity').opacity),
    font,
    motion: {
      enterMs: parseDuration(raw('motion-enter')),
      updateMs: parseDuration(raw('motion-update')),
      staggerMs: parseDuration(raw('motion-stagger')),
      easing: raw('motion-ease'),
    },
  };
  probe.removeAttribute('data-probe');
  return tokens;
}

/**
 * Nghe bốn nguồn làm token đổi giá trị: thuộc tính `data-core-color` của phần tử gốc, `prefers-color-scheme`,
 * `forced-colors`, `prefers-reduced-motion` (ADR-0174 quyết định 6). Không inject `ThemeService`. Trả hàm gỡ.
 */
export function watchTokenSources(doc: Document, onChange: () => void): () => void {
  const root = doc.documentElement;
  const observer = new MutationObserver(onChange);
  observer.observe(root, { attributes: true, attributeFilter: ['data-core-color'] });
  const queries = [
    '(prefers-color-scheme: dark)',
    '(forced-colors: active)',
    '(prefers-reduced-motion: reduce)',
  ]
    .map((q) => doc.defaultView?.matchMedia(q))
    .filter((q): q is MediaQueryList => !!q);
  for (const q of queries) q.addEventListener('change', onChange);
  return () => {
    observer.disconnect();
    for (const q of queries) q.removeEventListener('change', onChange);
  };
}
