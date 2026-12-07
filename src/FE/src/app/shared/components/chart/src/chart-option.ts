import type { EChartsCoreOption } from 'echarts/core';
import { escapeHtml, toneOfPoint } from './chart-data';
import type { ChartMotion } from './chart-motion';
import type { ChartTokens } from './chart-tokens';
import type { ChartCategory, ChartSeries, ChartTooltipRow } from './chart.model';

// Dựng cấu hình ECharts từ dữ liệu của Core — tệp DUY NHẤT (cùng `echarts-nap.ts`) biết hình dạng cấu hình của thư viện
// (ADR-0174 quyết định 3). Mọi màu, nét, cỡ, phông, tỉ lệ vòng tròn, độ trong của vùng tô đến từ `ChartTokens`.

/** Tuỳ chọn dữ liệu lớn — giá trị khởi đầu của bản xem trước (ADR-0174 quyết định 9). */
const LARGE_THRESHOLD = 500;
const PROGRESSIVE = 4000;
const PROGRESSIVE_THRESHOLD = 3000;
/** Ký hiệu điểm theo thứ tự chuỗi — kênh phân biệt khác màu (Chart.md quy tắc (b)). */
const SYMBOLS = ['circle', 'rect', 'triangle', 'diamond', 'roundRect', 'pin'];

export interface ChartOptionInput {
  readonly categories: readonly ChartCategory[];
  /** Chuỗi đang hiện. */
  readonly series: readonly ChartSeries[];
  readonly stacked: boolean;
  readonly area: boolean;
  readonly horizontal: boolean;
  readonly valueFormat: (value: number) => string;
  readonly axisFormat: (value: number) => string;
  readonly tooltipRows: (categoryIndex: number) => readonly ChartTooltipRow[];
  /** Chỉ số gốc của từng nhóm đang hiện (`pie` ẩn bớt phần ở chú giải); thiếu thì chỉ số đã lọc là chỉ số gốc. */
  readonly sourceIndex?: readonly (number | undefined)[] | undefined;
  readonly highlightIndex: number | null;
  readonly highlightLabel: string | null;
  readonly nullText: string;
  readonly tokens: ChartTokens;
  readonly motion: ChartMotion;
}

/** Khoá cấu trúc: đổi nó thì thay toàn bộ cấu hình, không gộp (ADR-0174 quyết định 10). */
export function structureKey(input: ChartOptionInput): string {
  const { series, categories } = input;
  return [
    series.map((s) => `${s.id}:${s.kind}`).join(','),
    categories.map((c) => c.id).join(','),
    input.stacked,
    input.area,
    input.horizontal,
    highlightIndexOf(input) !== null,
  ].join('|');
}

export function buildOption(input: ChartOptionInput): EChartsCoreOption {
  const { tokens: t, motion } = input;
  const text = {
    color: t.axisText,
    fontFamily: t.font.family,
    fontSize: t.font.captionSize,
    fontWeight: t.font.captionWeight,
  };
  const base = {
    animation: motion.animation,
    animationDuration: motion.enterMs,
    animationDurationUpdate: motion.updateMs,
    animationEasing: motion.easing,
    animationEasingUpdate: motion.easing,
    textStyle: text,
    tooltip: tooltip(input),
  };
  const pie = input.series.find((s) => s.kind === 'pie');
  if (pie) return { ...base, series: [pieSeries(input, pie)] };

  const hasBar = input.series.some((s) => s.kind === 'bar');
  const labels = input.categories.map((c) => c.label);
  const category = {
    type: 'category',
    data: labels,
    inverse: input.horizontal,
    boundaryGap: true,
    axisTick: { show: false },
    axisLine: { lineStyle: { color: t.axisLine } },
    axisLabel: { ...text, hideOverlap: true },
  };
  const value = {
    type: 'value',
    min: hasBar ? 0 : undefined,
    axisLabel: { ...text, formatter: (v: number) => input.axisFormat(v) },
    splitLine: { lineStyle: { color: t.gridLine } },
  };
  const mark = highlightIndexOf(input);
  // Mốc nhấn là một chuỗi cột nền trên cặp trục ẩn riêng (xem `highlightSeries`).
  const hiddenCategory = { ...category, show: false };
  const hiddenValue = { type: 'value', min: 0, max: 1, show: false };
  const x = input.horizontal ? [value, hiddenValue] : [category, hiddenCategory];
  const y = input.horizontal ? [category, hiddenCategory] : [value, hiddenValue];
  return {
    ...base,
    grid: {
      top: t.padMd,
      right: t.padMd,
      bottom: t.padSm,
      left: t.padSm,
      outerBoundsMode: 'same',
      outerBoundsContain: 'axisLabel',
    },
    xAxis: mark === null ? x.slice(0, 1) : x,
    yAxis: mark === null ? y.slice(0, 1) : y,
    series: [
      ...(mark === null ? [] : [highlightSeries(input, mark)]),
      ...input.series.map((s, i) => cartesianSeries(input, s, i)),
    ],
  };
}

function seriesBase(input: ChartOptionInput, s: ChartSeries) {
  return {
    id: s.id,
    name: s.label,
    animationDelay: input.motion.delay,
    progressive: PROGRESSIVE,
    progressiveThreshold: PROGRESSIVE_THRESHOLD,
    // `null` là *chưa có dữ liệu*: đường đứt, cột không vẽ — không bao giờ là 0.
    data: s.values.map((v, i) => pointData(input, s, v, i)),
  };
}

function pointData(input: ChartOptionInput, s: ChartSeries, v: number | null, i: number) {
  if (v === null) return null;
  return s.pointTones?.[i]
    ? { value: v, itemStyle: { color: input.tokens.tones[s.pointTones[i]] } }
    : v;
}

function cartesianSeries(input: ChartOptionInput, s: ChartSeries, index: number) {
  const t = input.tokens;
  const color = t.tones[s.tone];
  const common = {
    ...seriesBase(input, s),
    stack: input.stacked ? 'total' : undefined,
  };
  if (s.kind === 'bar') {
    const r = t.barRadius;
    return {
      ...common,
      type: 'bar',
      large: s.values.length > LARGE_THRESHOLD,
      largeThreshold: LARGE_THRESHOLD,
      itemStyle: {
        color,
        borderRadius: input.horizontal ? [0, r, r, 0] : [r, r, 0, 0],
        borderColor: t.separator,
        borderWidth: input.stacked ? t.lineWidth : 0,
      },
    };
  }
  const dense = s.values.length > LARGE_THRESHOLD;
  return {
    ...common,
    type: 'line',
    connectNulls: false,
    sampling: 'lttb',
    showSymbol: !dense,
    symbol: SYMBOLS[index % SYMBOLS.length],
    symbolSize: t.lineWidth * 3,
    lineStyle: { color, width: t.lineWidth, type: index % 2 === 1 ? 'dashed' : 'solid' },
    itemStyle: { color },
    areaStyle: input.area ? { color, opacity: t.areaOpacity } : undefined,
  };
}

function pieSeries(input: ChartOptionInput, s: ChartSeries) {
  const t = input.tokens;
  const data = input.categories.flatMap((c, i) => {
    const v = s.values[i];
    if (v === null || v === undefined) return [];
    return [
      {
        id: c.id,
        name: c.label,
        value: v,
        categoryIndex: i,
        itemStyle: { color: t.tones[toneOfPoint(s, i)] },
      },
    ];
  });
  return {
    id: s.id,
    name: s.label,
    type: 'pie',
    radius: [t.pieInnerRadius, t.pieOuterRadius],
    data,
    label: { show: false },
    labelLine: { show: false },
    itemStyle: { borderColor: t.separator, borderWidth: t.lineWidth },
    animationDelay: input.motion.delay,
  };
}

function highlightIndexOf(input: ChartOptionInput): number | null {
  const i = input.highlightIndex;
  const valid = i !== null && i >= 0 && i < input.categories.length;
  return valid && !input.series.some((s) => s.kind === 'pie') ? i : null;
}

/**
 * Vùng tô nền sau mốc được nhấn, kèm nhãn chữ (không chỉ bằng màu — SC 1.4.1). Là chuỗi cột trải trọn dải của mốc trên
 * một cặp trục ẩn riêng (trục phân loại riêng nên không chen vào bố cục cột của chuỗi thật): `markArea` lệch nửa dải ở
 * cột ngang và không hiện ở đường, nên không dùng.
 */
function highlightSeries(input: ChartOptionInput, mark: number) {
  const t = input.tokens;
  return {
    id: 'core-chart-highlight',
    type: 'bar',
    xAxisIndex: 1,
    yAxisIndex: 1,
    silent: true,
    z: 1,
    animation: false,
    barWidth: '100%',
    barCategoryGap: '0%',
    itemStyle: { color: t.highlight },
    label: {
      show: !!input.highlightLabel,
      position: input.horizontal ? 'insideRight' : 'insideTop',
      formatter: () => input.highlightLabel ?? '',
      color: t.axisText,
      fontFamily: t.font.family,
      fontSize: t.font.captionSize,
      fontWeight: t.font.labelWeight,
    },
    data: input.categories.map((_, i) => (i === mark ? 1 : null)),
  };
}

interface TooltipParam {
  readonly dataIndex?: number;
  readonly data?: { readonly categoryIndex?: number };
}

/** Chú thích nổi: chỉ chữ, mọi chuỗi qua `escapeHtml`; nơi dùng không bao giờ truyền HTML. */
function tooltip(input: ChartOptionInput) {
  const t = input.tokens;
  const pie = input.series.some((s) => s.kind === 'pie');
  const gap = t.padSm;
  const row = (dot: string | null, label: string, value: string) =>
    `<div style="display:flex;justify-content:space-between;align-items:center;gap:${gap * 2}px">` +
    `<span style="color:${t.tooltipLabel}">` +
    (dot
      ? `<i style="display:inline-block;width:${t.font.captionSize / 2}px;height:${t.font.captionSize / 2}px;` +
        `border-radius:50%;margin-inline-end:${gap}px;background:${dot}"></i>`
      : '') +
    `${escapeHtml(label)}</span><b style="color:${t.tooltipText}">${escapeHtml(value)}</b></div>`;

  const html = (index: number): string => {
    const category = input.categories[index];
    if (!category) return '';
    const marked = index === input.highlightIndex && input.highlightLabel;
    const title = marked ? `${category.label} (${input.highlightLabel})` : category.label;
    const lines = input.series.map((s) => {
      const v = s.values[index];
      const dot = t.tones[toneOfPoint(s, index)];
      return row(
        dot,
        pie ? category.label : s.label,
        v === null || v === undefined ? input.nullText : input.valueFormat(v),
      );
    });
    const extra = input
      .tooltipRows(input.sourceIndex?.[index] ?? index)
      .map((r) => row(null, r.label, r.value));
    const head = pie
      ? ''
      : `<div style="font-weight:${t.font.labelWeight};font-size:${t.font.labelSize}px;color:${t.tooltipText};margin-bottom:${gap}px">${escapeHtml(title)}</div>`;
    return head + [...lines, ...extra].join('');
  };

  return {
    trigger: pie ? 'item' : 'axis',
    confine: true,
    borderWidth: 0,
    backgroundColor: t.tooltipBg,
    padding: [t.padSm, t.padMd],
    textStyle: { color: t.tooltipText, fontFamily: t.font.family, fontSize: t.font.captionSize },
    extraCssText: `box-shadow:${t.tooltipShadow};border-radius:${t.tooltipRadius}px;`,
    axisPointer: {
      type: input.series.some((s) => s.kind === 'bar') ? 'shadow' : 'line',
      shadowStyle: { color: t.highlight },
      lineStyle: { color: t.axisLine },
    },
    formatter: (params: TooltipParam | TooltipParam[]) => {
      const p = Array.isArray(params) ? params[0] : params;
      const index = p?.data?.categoryIndex ?? p?.dataIndex;
      return index === undefined ? '' : html(index);
    },
  };
}
