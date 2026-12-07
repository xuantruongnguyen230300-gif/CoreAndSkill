import { resolveMotion } from './chart-motion';
import { type ChartOptionInput, buildOption, structureKey } from './chart-option';
import type { ChartTokens } from './chart-tokens';
import type { ChartCategory, ChartSeries } from './chart.model';

// Cấu hình ECharts là mảng/đối tượng thường — kiểm không cần thư viện, không cần DOM.

const tones = Object.fromEntries(
  [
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
  ].map((t, i) => [t, `tone-${i}`]),
);

const tokens = {
  tones,
  axisText: 'axis-text',
  axisLine: 'axis-line',
  gridLine: 'grid-line',
  separator: 'separator',
  highlight: 'highlight',
  tooltipBg: 'tooltip-bg',
  tooltipText: 'tooltip-text',
  tooltipLabel: 'tooltip-label',
  tooltipShadow: 'shadow',
  tooltipRadius: 8,
  lineWidth: 2,
  barRadius: 4,
  padSm: 8,
  padMd: 12,
  pieInnerRadius: '58%',
  pieOuterRadius: '86%',
  areaOpacity: 0.16,
  font: { family: 'Inter', captionSize: 12, captionWeight: 400, labelSize: 13, labelWeight: 600 },
  motion: {
    enterMs: 280,
    updateMs: 200,
    staggerMs: 25,
    easing: 'cubic-bezier(0.34, 1.3, 0.64, 1)',
  },
} as unknown as ChartTokens;

const cats = (n: number): ChartCategory[] =>
  Array.from({ length: n }, (_, i) => ({ id: `c${i}`, label: `T${i + 1}` }));

const bar = (over: Partial<ChartSeries> = {}): ChartSeries => ({
  id: 'a',
  label: 'Đã thu',
  kind: 'bar',
  tone: 'series-1',
  values: [10, null, 30],
  ...over,
});

function input(over: Partial<ChartOptionInput> = {}): ChartOptionInput {
  const series = over.series ?? [bar()];
  return {
    categories: cats(3),
    series,
    stacked: false,
    area: false,
    horizontal: false,
    valueFormat: (v) => `${v}đ`,
    axisFormat: (v) => `${v}k`,
    tooltipRows: () => [],
    highlightIndex: null,
    highlightLabel: null,
    nullText: 'Chưa có dữ liệu',
    tokens,
    motion: resolveMotion(tokens, {
      reducedMotion: false,
      points: series.reduce((n, s) => n + s.values.length, 0),
    }),
    ...over,
  };
}

/** Đọc theo đường dẫn trong cấu hình ECharts (đối tượng và mảng thường), không cần kiểu của thư viện. */
function at<T = unknown>(root: unknown, ...path: (string | number)[]): T {
  return path.reduce<unknown>((o, k) => (o as Record<string | number, unknown>)[k], root) as T;
}
const opt = (i: ChartOptionInput) => buildOption(i);
type Fn = (params: unknown) => string;

describe('buildOption', () => {
  it('null là "chưa có dữ liệu": dữ liệu giữ null, đường không nối qua, không bao giờ về 0', () => {
    const o = opt(input({ series: [bar(), bar({ id: 'l', kind: 'line' })] }));
    expect(at(o, 'series', 0, 'data')).toEqual([10, null, 30]);
    expect(at(o, 'series', 1, 'data', 1)).toBeNull();
    expect(at(o, 'series', 1, 'connectNulls')).toBe(false);
  });

  it('màu, nét, bo góc đến từ token — không literal trong mã dựng cấu hình', () => {
    const o = opt(input({ series: [bar(), bar({ id: 'l', kind: 'line', tone: 'neutral' })] }));
    expect(at(o, 'series', 0, 'itemStyle', 'color')).toBe('tone-0');
    expect(at(o, 'series', 0, 'itemStyle', 'borderRadius')).toEqual([4, 4, 0, 0]);
    expect(at(o, 'series', 1, 'lineStyle', 'color')).toBe('tone-10');
    expect(at(o, 'series', 1, 'lineStyle', 'width')).toBe(2);
  });

  it('cột ngang đổi trục và bo góc; trục giá trị của cột bắt đầu từ 0; đường thuần không ép 0', () => {
    const h = opt(input({ horizontal: true }));
    expect(at(h, 'yAxis', 0, 'type')).toBe('category');
    expect(at(h, 'xAxis', 0, 'min')).toBe(0);
    expect(at(h, 'series', 0, 'itemStyle', 'borderRadius')).toEqual([0, 4, 4, 0]);
    const l = opt(input({ series: [bar({ kind: 'line' })] }));
    expect(at(l, 'yAxis', 0, 'min')).toBeUndefined();
  });

  it('cột chồng gộp một ngăn; có viền tách', () => {
    const o = opt(input({ stacked: true, series: [bar(), bar({ id: 'b' })] }));
    expect(at(o, 'series', 0, 'stack')).toBe('total');
    expect(at(o, 'series', 1, 'stack')).toBe('total');
    expect(at(o, 'series', 0, 'itemStyle', 'borderColor')).toBe('separator');
  });

  it('pie: vòng rỗng, lát null không có lát, màu theo điểm, viền tách', () => {
    const pie = bar({
      kind: 'pie',
      values: [40, null, 60],
      pointTones: ['info', 'warning', 'negative'],
    });
    const o = opt(input({ series: [pie] }));
    expect(at(o, 'series', 0, 'type')).toBe('pie');
    expect(at(o, 'series', 0, 'radius')).toEqual(['58%', '86%']);
    expect(at<{ name: string }[]>(o, 'series', 0, 'data').map((d) => d.name)).toEqual(['T1', 'T3']);
    expect(at(o, 'series', 0, 'data', 1, 'itemStyle', 'color')).toBe('tone-8');
    expect(at(o, 'series', 0, 'itemStyle', 'borderColor')).toBe('separator');
    expect(at(o, 'xAxis')).toBeUndefined();
  });

  it('mốc được nhấn: một chuỗi cột nền trên cặp trục ẩn riêng, kèm nhãn chữ; không mốc thì không có', () => {
    const none = opt(input());
    expect(at<unknown[]>(none, 'series').length).toBe(1);
    expect(at<unknown[]>(none, 'xAxis').length).toBe(1);

    const o = opt(input({ highlightIndex: 2, highlightLabel: 'Tháng đang chọn' }));
    expect(at(o, 'series', 0, 'id')).toBe('core-chart-highlight');
    expect(at(o, 'series', 0, 'data')).toEqual([null, null, 1]);
    expect(at(o, 'series', 0, 'label', 'show')).toBe(true);
    expect(at<unknown[]>(o, 'xAxis').length).toBe(2);
    expect(at(o, 'xAxis', 1, 'show')).toBe(false);
  });

  it('dữ liệu lớn: cột bật large quá ngưỡng, đường lấy mẫu lttb và bỏ ký hiệu điểm, hoạt cảnh tắt', () => {
    const big = Array.from({ length: 600 }, (_, i) => i);
    const o = opt(
      input({
        categories: cats(600),
        series: [bar({ values: big }), bar({ id: 'l', kind: 'line', values: big })],
      }),
    );
    expect(at(o, 'series', 0, 'large')).toBe(true);
    expect(at(o, 'series', 1, 'sampling')).toBe('lttb');
    expect(at(o, 'series', 1, 'showSymbol')).toBe(false);
    expect(at(o, 'animation')).toBe(false);
  });

  it('chú thích nổi chỉ là chữ: nhãn, giá trị, hàng phụ đều bị thoát HTML', () => {
    const o = opt(
      input({
        categories: [{ id: 'x', label: '<b>Lớp A</b>' }, ...cats(2)],
        series: [bar({ label: '<i>Thu</i>', values: [1, 2, 3] })],
        tooltipRows: () => [{ label: 'Môn <script>', value: '"Toán" & Lý' }],
      }),
    );
    const html = at<Fn>(o, 'tooltip', 'formatter')([{ dataIndex: 0 }]);
    expect(html).not.toContain('<b>');
    expect(html).not.toContain('<i>');
    expect(html).not.toContain('<script>');
    expect(html).toContain('&lt;b&gt;Lớp A&lt;/b&gt;');
    expect(html).toContain('&quot;Toán&quot; &amp; Lý');
  });

  it('chú thích nổi ghi "chưa có dữ liệu" ở điểm null', () => {
    const o = opt(input());
    expect(at<Fn>(o, 'tooltip', 'formatter')([{ dataIndex: 1 }])).toContain('Chưa có dữ liệu');
  });
});

describe('structureKey', () => {
  it('đổi chỉ giá trị hay mốc nhấn (đã có mốc) thì khoá giữ nguyên — gộp để có hoạt cảnh cập nhật', () => {
    const a = structureKey(input({ highlightIndex: 1 }));
    const b = structureKey(
      input({ highlightIndex: 2, series: [bar({ values: [1, 2, 3] })], highlightLabel: 'x' }),
    );
    expect(b).toBe(a);
  });

  it('đổi số chuỗi, loại, hình dạng, nhóm hay có/không mốc nhấn thì khoá đổi — thay toàn bộ', () => {
    const base = structureKey(input());
    expect(structureKey(input({ series: [bar(), bar({ id: 'b' })] }))).not.toBe(base);
    expect(structureKey(input({ series: [bar({ kind: 'line' })] }))).not.toBe(base);
    expect(structureKey(input({ stacked: true }))).not.toBe(base);
    expect(structureKey(input({ categories: cats(4) }))).not.toBe(base);
    expect(structureKey(input({ highlightIndex: 0 }))).not.toBe(base);
  });
});
