import { displayNumber } from '../../../../shared/pipes/format/format-number';
import type { HomeChartBlock } from '../models/home-chart.model';
import type {
  DiaryMonth,
  HomeOverview,
  SeasonsByStatus,
  TasksByStatus,
} from '../models/home.model';
import type { HomeStatContext } from './home-stats';

const K = 'nongNghiep.trangChu';

/** `2025-12-01` → `12/2025` — nhãn trục của biểu đồ 12 tháng. */
export function monthLabel(isoMonth: string): string {
  return `${isoMonth.slice(5, 7)}/${isoMonth.slice(0, 4)}`;
}

function sum(values: readonly number[]): number {
  return values.reduce((total, v) => total + v, 0);
}

/** Số đếm: nguyên, không phần thập phân (cả ở trục lẫn chú thích nổi). */
function counter(ctx: HomeStatContext): (n: number) => string {
  return (n) => displayNumber(n, { ...ctx.defaults, maximumFractionDigits: 0 });
}

/** Chỉ số 8 — công việc theo trạng thái (`pie` vòng rỗng): năm phần, mỗi phần một tông của nhãn trạng thái (C3), tổng bằng số công việc. */
function tasksChart(s: TasksByStatus, ctx: HomeStatContext): HomeChartBlock {
  const { t } = ctx;
  const fmt = counter(ctx);
  const parts = [
    {
      id: 'notStarted',
      label: t('nongNghiep.tasks.status.todo'),
      value: s.notStarted,
      tone: 'neutral',
    },
    { id: 'pending', label: t('nongNghiep.tasks.status.pending'), value: s.pending, tone: 'info' },
    { id: 'rework', label: t('nongNghiep.tasks.status.rework'), value: s.rework, tone: 'warning' },
    {
      id: 'overdue',
      label: t('nongNghiep.tasks.status.overdue'),
      value: s.overdue,
      tone: 'negative',
    },
    {
      id: 'completed',
      label: t('nongNghiep.tasks.status.done'),
      value: s.completed,
      tone: 'positive',
    },
  ] as const;
  const total = sum(parts.map((p) => p.value));
  const label = t(`${K}.tasksChart.title`);
  return {
    id: 'tasks',
    title: label,
    subtitle: t(`${K}.tasksChart.subtitle`),
    label,
    summary:
      total > 0
        ? t(`${K}.tasksChart.summary`, {
            total: fmt(total),
            done: fmt(s.completed),
            overdue: fmt(s.overdue),
            waiting: fmt(s.pending),
          })
        : '',
    categories: parts.map((p) => ({ id: p.id, label: p.label })),
    series: [
      {
        id: 'tasks',
        label,
        kind: 'pie',
        tone: 'series-1',
        pointTones: parts.map((p) => p.tone),
        values: parts.map((p) => p.value),
      },
    ],
    legend: 'list',
    valueFormat: fmt,
    axisFormat: fmt,
    legendValues: (i) => (parts[i] ? fmt(parts[i].value) : null),
    empty: total === 0,
    emptyText: t(`${K}.empty.chart`),
  };
}

/** Chỉ số 9 — mùa vụ theo trạng thái (`bar`): bốn cột Khởi tạo · Trong mùa vụ · Hoàn thành · Đã huỷ, tông theo C3. */
function seasonsChart(s: SeasonsByStatus, ctx: HomeStatContext): HomeChartBlock {
  const { t } = ctx;
  const fmt = counter(ctx);
  const parts = [
    {
      id: 'created',
      label: t('nongNghiep.seasons.status.created'),
      value: s.created,
      tone: 'info',
    },
    {
      id: 'inSeason',
      label: t('nongNghiep.seasons.status.running'),
      value: s.inSeason,
      tone: 'positive',
    },
    {
      id: 'completed',
      label: t('nongNghiep.seasons.status.completed'),
      value: s.completed,
      tone: 'neutral',
    },
    {
      id: 'cancelled',
      label: t('nongNghiep.seasons.status.cancelled'),
      value: s.cancelled,
      tone: 'negative',
    },
  ] as const;
  const total = sum(parts.map((p) => p.value));
  const label = t(`${K}.seasonsChart.title`);
  return {
    id: 'seasons',
    title: label,
    subtitle: t(`${K}.seasonsChart.subtitle`),
    label,
    summary:
      total > 0
        ? t(`${K}.seasonsChart.summary`, {
            total: fmt(total),
            running: fmt(s.inSeason),
            done: fmt(s.completed),
            cancelled: fmt(s.cancelled),
          })
        : '',
    categories: parts.map((p) => ({ id: p.id, label: p.label })),
    series: [
      {
        id: 'seasons',
        label,
        kind: 'bar',
        tone: 'series-1',
        pointTones: parts.map((p) => p.tone),
        values: parts.map((p) => p.value),
      },
    ],
    legend: 'none',
    valueFormat: fmt,
    axisFormat: fmt,
    legendValues: null,
    empty: total === 0,
    emptyText: t(`${K}.empty.chart`),
  };
}

/**
 * Chỉ số 10 — nhật ký dịch bệnh 12 tháng (`line` `series-3`): mười hai điểm cố định kết thúc ở tháng hiện tại; tháng không có
 * nhật ký là `0` (số đếm, TC-AC-02.6) — KHÁC biểu đồ doanh thu: không có điểm `null`. Cả 12 tháng bằng 0 thì rỗng.
 */
function diaryChart(months: readonly DiaryMonth[], ctx: HomeStatContext): HomeChartBlock {
  const { t } = ctx;
  const fmt = counter(ctx);
  const total = sum(months.map((m) => m.count));
  const current = months.at(-1);
  const best = months.reduce<DiaryMonth | undefined>(
    (acc, m) => (acc === undefined || m.count > acc.count ? m : acc),
    undefined,
  );
  const label = t(`${K}.diaryChart.title`);
  return {
    id: 'diary',
    title: label,
    subtitle: t(`${K}.diaryChart.subtitle`),
    label,
    summary:
      total > 0 && current && best
        ? t(`${K}.diaryChart.summary`, {
            thang: monthLabel(current.month),
            count: fmt(current.count),
            thangCao: monthLabel(best.month),
            cao: fmt(best.count),
          })
        : '',
    categories: months.map((m) => ({ id: m.month, label: monthLabel(m.month) })),
    series: [
      { id: 'diary', label, kind: 'line', tone: 'series-3', values: months.map((m) => m.count) },
    ],
    legend: 'none',
    valueFormat: fmt,
    axisFormat: fmt,
    legendValues: null,
    empty: total === 0,
    emptyText: t(`${K}.empty.chart`),
  };
}

/** Ba biểu đồ của dashboard theo thứ tự màn; khối thiếu quyền Xem nguồn (`null`) bị bỏ — không vẽ khối. */
export function buildChartBlocks(o: HomeOverview, ctx: HomeStatContext): HomeChartBlock[] {
  const out: HomeChartBlock[] = [];
  if (o.tasksByStatus !== null) out.push(tasksChart(o.tasksByStatus, ctx));
  if (o.seasonsByStatus !== null) out.push(seasonsChart(o.seasonsByStatus, ctx));
  if (o.diaryMonths !== null) out.push(diaryChart(o.diaryMonths, ctx));
  return out;
}
