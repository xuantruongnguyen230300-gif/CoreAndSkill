import type { ChartSeries } from '../../../../shared/components/chart/public-api';
import {
  displayCompact,
  displayMoney,
  displayPercent,
  type CompactLabels,
} from '../../../../shared/pipes/format/format-number';
import { monthLabel } from '../../classes/state/class-fee-lookup';
import type {
  HomeChartBlock,
  HomeChartBlocks,
  HomeLegendSubject,
} from '../models/home-chart.model';
import type { HomeMonth, HomeOverview } from '../models/home.model';
import { subjectToneMap, toneOfSubject } from './home-colors';
import { moneyParts, type StatFormat } from './home-stats';

/** Ngữ cảnh dựng biểu đồ: hàm dịch, bộ định dạng, nhãn số gọn của trục, tháng đang chọn. Hàm thuần không biết ngx-translate. */
export interface ChartContext {
  readonly t: (key: string, params?: Readonly<Record<string, string | number>>) => string;
  readonly stat: StatFormat;
  readonly compactLabels: CompactLabels;
  /** Ngày đầu tháng đang chọn — mốc được nhấn ở biểu đồ 12 tháng. */
  readonly month: string;
}

const K = 'trungTam.trangChu';

function indexOfMonth(months: readonly HomeMonth[], month: string): number | null {
  const i = months.findIndex((m) => m.month === month);
  return i < 0 ? null : i;
}

/** Biểu đồ cột đôi 12 tháng: Đã thu `series-1` cạnh Phải thu `neutral` (Chart.md quy tắc (d)); tháng đang chọn được nhấn. */
function revenue(o: HomeOverview, ctx: ChartContext): HomeChartBlock {
  const { t, stat } = ctx;
  const money = (n: number) => displayMoney(n, stat.defaults);
  const at = indexOfMonth(o.months, ctx.month);
  const chosen = o.months.at(at ?? -1);
  const best = o.months.reduce<HomeMonth | undefined>(
    (acc, m) => (acc === undefined || m.receivablePaid > acc.receivablePaid ? m : acc),
    undefined,
  );
  const series: ChartSeries[] = [
    {
      id: 'paid',
      label: t(`${K}.stat.paid`),
      kind: 'bar',
      tone: 'series-1',
      values: o.months.map((m) => m.receivablePaid),
    },
    {
      id: 'receivable',
      label: t(`${K}.stat.receivable`),
      kind: 'bar',
      tone: 'neutral',
      values: o.months.map((m) => m.receivableAmount),
    },
  ];
  return {
    id: 'revenue',
    label: t(`${K}.revenue.title`),
    summary:
      chosen && best
        ? t(`${K}.revenue.summary`, {
            thang: monthLabel(chosen.month),
            daThu: money(chosen.receivablePaid),
            phaiThu: money(chosen.receivableAmount),
            thangCao: monthLabel(best.month),
            cao: money(best.receivablePaid),
          })
        : '',
    categories: o.months.map((m) => ({ id: m.month, label: monthLabel(m.month) })),
    series,
    horizontal: false,
    legend: 'list',
    valueFormat: money,
    axisFormat: (n) =>
      displayCompact(n, { ...stat.defaults, display: 'short', labels: ctx.compactLabels }),
    legendValues: null,
    tooltipRows: () => [],
    highlightIndex: at,
    highlightLabel: at === null ? null : t(`${K}.chart.selectedMonth`),
    center: null,
    subjectLegend: [],
    // Tháng không có khoản nào vẫn vẽ, cao 0 (TC-AC-04.3) — khối này không có ca rỗng.
    empty: false,
    emptyText: '',
  };
}

/** Cơ cấu đã thu theo môn (`pie`, luôn vòng rỗng): mọi môn có đã thu > 0, giảm dần, không gộp "Khác" (Q-61). */
function bySubject(o: HomeOverview, ctx: ChartContext): HomeChartBlock {
  const { t, stat } = ctx;
  const money = (n: number) => displayMoney(n, stat.defaults);
  const tones = subjectToneMap(o.subjects);
  const items = o.paidBySubject;
  const total = items.reduce((sum, s) => sum + s.paid, 0);
  const legend = items.map(
    (s) => `${money(s.paid)} · ${total > 0 ? displayPercent(s.paid / total, stat.defaults) : ''}`,
  );
  const top = items[0];
  const parts = moneyParts(total, stat);
  return {
    id: 'by-subject',
    label: t(`${K}.bySubject.title`),
    summary:
      top && total > 0
        ? t(`${K}.bySubject.summary`, {
            thang: monthLabel(ctx.month),
            mon: top.subjectName,
            soTien: money(top.paid),
            phanTram: displayPercent(top.paid / total, stat.defaults),
            soMon: items.length,
          })
        : '',
    categories: items.map((s) => ({ id: s.subjectId, label: s.subjectName })),
    series: [
      {
        id: 'paid',
        label: t(`${K}.stat.paid`),
        kind: 'pie',
        tone: 'series-1',
        pointTones: items.map((s) => toneOfSubject(tones, s.subjectId)),
        values: items.map((s) => s.paid),
      },
    ],
    horizontal: false,
    legend: 'list',
    valueFormat: money,
    axisFormat: money,
    legendValues: (i) => legend[i] ?? null,
    tooltipRows: () => [],
    highlightIndex: null,
    highlightLabel: null,
    center: parts.unit ? `${parts.value} ${parts.unit}` : parts.value,
    subjectLegend: [],
    empty: items.length === 0,
    emptyText: t(`${K}.empty.revenue`),
  };
}

/** Môn có mặt trong các lớp đã hiện, mỗi TÊN một lần (hai môn trùng tên cùng màu — Q-72), theo thứ tự lớp xuất hiện. */
function subjectsOfClasses(
  items: HomeOverview['topClassesByPaid'],
  tones: ReturnType<typeof subjectToneMap>,
): HomeLegendSubject[] {
  const seen = new Set<string>();
  const out: HomeLegendSubject[] = [];
  for (const c of items) {
    const name = c.subjectName.trim();
    if (name === '' || seen.has(name)) continue;
    seen.add(name);
    out.push({ name, tone: toneOfSubject(tones, c.subjectId) });
  }
  return out;
}

/** Top lớp theo đã thu (`bar` ngang): cột của lớp mang tông của môn của lớp, cùng ánh xạ với khối cơ cấu (TC-AC-05.8). */
function byClass(o: HomeOverview, ctx: ChartContext): HomeChartBlock {
  const { t, stat } = ctx;
  const money = (n: number) => displayMoney(n, stat.defaults);
  const tones = subjectToneMap(o.subjects);
  const items = o.topClassesByPaid;
  const top = items[0];
  return {
    id: 'by-class',
    label: t(`${K}.byClass.title`),
    summary: top
      ? t(`${K}.byClass.summary`, {
          thang: monthLabel(ctx.month),
          lop: top.className,
          soTien: money(top.paid),
        })
      : '',
    categories: items.map((c) => ({ id: c.classId, label: c.className })),
    series: [
      {
        id: 'paid',
        label: t(`${K}.stat.paid`),
        kind: 'bar',
        tone: 'series-1',
        pointTones: items.map((c) => toneOfSubject(tones, c.subjectId)),
        values: items.map((c) => c.paid),
      },
    ],
    horizontal: true,
    // Chú giải của `core-chart` liệt kê chuỗi, không liệt kê môn — khối tự vẽ chú giải môn (`subjectLegend`).
    legend: 'none',
    valueFormat: money,
    axisFormat: (n) =>
      displayCompact(n, { ...stat.defaults, display: 'short', labels: ctx.compactLabels }),
    legendValues: null,
    tooltipRows: (i) => {
      const name = items[i]?.subjectName.trim() ?? '';
      return name === '' ? [] : [{ label: t(`${K}.byClass.subjectRow`), value: name }];
    },
    highlightIndex: null,
    highlightLabel: null,
    center: null,
    subjectLegend: subjectsOfClasses(items, tones),
    empty: items.length === 0,
    emptyText: t(`${K}.empty.revenue`),
  };
}

/** Tỉ lệ đi học theo tháng (`line` `series-3`): tháng chưa có lượt điểm danh là `null` — đường đứt, không về 0 (TC-AC-04.4). */
function attendance(o: HomeOverview, ctx: ChartContext): HomeChartBlock {
  const { t, stat } = ctx;
  const percent = (r: number) => displayPercent(r, stat.defaults);
  const at = indexOfMonth(o.months, ctx.month);
  const chosen = o.months.at(at ?? -1);
  const known = o.months.filter((m) => m.attendanceRate !== null);
  const lowest = known.reduce<HomeMonth | undefined>(
    (acc, m) =>
      acc === undefined || (m.attendanceRate ?? 1) < (acc.attendanceRate ?? 1) ? m : acc,
    undefined,
  );
  let summary = '';
  if (known.length > 0 && chosen) {
    summary =
      chosen.attendanceRate === null || !lowest
        ? t(`${K}.attendance.summaryNone`, { thang: monthLabel(chosen.month) })
        : t(`${K}.attendance.summary`, {
            thang: monthLabel(chosen.month),
            tyLe: percent(chosen.attendanceRate),
            thap: percent(lowest.attendanceRate ?? 0),
            thangThap: monthLabel(lowest.month),
          });
  }
  return {
    id: 'attendance',
    label: t(`${K}.attendance.title`),
    summary,
    categories: o.months.map((m) => ({ id: m.month, label: monthLabel(m.month) })),
    series: [
      {
        id: 'rate',
        label: t(`${K}.stat.attendance`),
        kind: 'line',
        tone: 'series-3',
        values: o.months.map((m) => m.attendanceRate),
      },
    ],
    horizontal: false,
    legend: 'none',
    valueFormat: percent,
    axisFormat: (r) => displayPercent(r, { ...stat.defaults, maximumFractionDigits: 0 }),
    legendValues: null,
    tooltipRows: () => [],
    highlightIndex: at,
    highlightLabel: at === null ? null : t(`${K}.chart.selectedMonth`),
    center: null,
    subjectLegend: [],
    // Cả 12 tháng chưa có lượt điểm danh nào (TC-AC-04.4); một vài tháng `null` không là rỗng.
    empty: known.length === 0,
    emptyText: t(`${K}.empty.attendance`),
  };
}

/** Bốn khối biểu đồ: 12 tháng, cơ cấu theo môn, theo lớp, đi học. */
export function buildChartBlocks(o: HomeOverview, ctx: ChartContext): HomeChartBlocks {
  return {
    revenue: revenue(o, ctx),
    bySubject: bySubject(o, ctx),
    byClass: byClass(o, ctx),
    attendance: attendance(o, ctx),
  };
}
