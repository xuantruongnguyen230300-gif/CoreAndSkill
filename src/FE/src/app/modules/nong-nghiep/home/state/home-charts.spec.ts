import type { DiaryMonth, HomeOverview } from '../models/home.model';
import { buildChartBlocks, monthLabel } from './home-charts';
import type { HomeStatContext } from './home-stats';

const ctx: HomeStatContext = {
  t: (key, params) =>
    params
      ? `${key}|${Object.entries(params)
          .map(([k, v]) => `${k}=${v}`)
          .join(',')}`
      : key,
  defaults: { locale: 'vi-VN' },
};

const NONE: HomeOverview = {
  asOf: '2026-11-28',
  seasonsRunning: null,
  overdueTasks: null,
  pendingTasks: null,
  pendingRequisitions: null,
  pendingProduceReceipts: null,
  households: null,
  plotAreaHa: null,
  tasksByStatus: null,
  seasonsByStatus: null,
  diaryMonths: null,
  topOverdueTasks: null,
};

/** 12 tháng từ 12/2025 tới 11/2026 (TC-AC-02.6), mỗi tháng `count` cho trước. */
function months(counts: Record<string, number> = {}): DiaryMonth[] {
  const list: DiaryMonth[] = [];
  for (let i = 0; i < 12; i++) {
    const y = 2025 + Math.floor((11 + i) / 12);
    const m = ((11 + i) % 12) + 1;
    const month = `${y}-${String(m).padStart(2, '0')}-01`;
    list.push({ month, count: counts[month] ?? 0 });
  }
  return list;
}

describe('monthLabel', () => {
  it('2025-12-01 → 12/2025', () => {
    expect(monthLabel('2025-12-01')).toBe('12/2025');
  });
});

describe('buildChartBlocks — ba biểu đồ của dashboard (chỉ số 8–10)', () => {
  it('thiếu quyền Xem nguồn (null) thì không dựng khối nào', () => {
    expect(buildChartBlocks(NONE, ctx)).toStrictEqual([]);
  });

  it('chỉ có quyền Mùa vụ: chỉ biểu đồ 9, bốn cột, mỗi cột một tông (TC-AC-02.1, 02.8)', () => {
    const blocks = buildChartBlocks(
      { ...NONE, seasonsByStatus: { created: 0, inSeason: 4, completed: 2, cancelled: 0 } },
      ctx,
    );
    expect(blocks.map((b) => b.id)).toStrictEqual(['seasons']);
    const [seasons] = blocks;
    expect(seasons.series[0].kind).toBe('bar');
    expect(seasons.series[0].values).toStrictEqual([0, 4, 2, 0]);
    expect(new Set(seasons.series[0].pointTones).size).toBe(4);
    expect(seasons.empty).toBe(false);
  });

  it('công việc: vòng rỗng năm phần, tổng bằng số công việc, năm tông khác nhau (TC-AC-02.2)', () => {
    const [tasks] = buildChartBlocks(
      {
        ...NONE,
        tasksByStatus: { notStarted: 10, pending: 5, rework: 1, overdue: 3, completed: 20 },
      },
      ctx,
    );
    expect(tasks.id).toBe('tasks');
    expect(tasks.series[0].kind).toBe('pie');
    const values = tasks.series[0].values as number[];
    expect(values).toHaveLength(5);
    expect(values.reduce((a, b) => a + b, 0)).toBe(39);
    expect(new Set(tasks.series[0].pointTones).size).toBe(5);
    expect(tasks.summary).toContain('total=39');
    expect(tasks.legendValues?.(3)).toBe('3');
  });

  it('tổng bằng 0 thì rỗng, kèm câu chưa có dữ liệu — không biểu đồ rỗng không giải thích (TC-AC-02.9)', () => {
    const blocks = buildChartBlocks(
      {
        ...NONE,
        tasksByStatus: { notStarted: 0, pending: 0, rework: 0, overdue: 0, completed: 0 },
        seasonsByStatus: { created: 0, inSeason: 0, completed: 0, cancelled: 0 },
        diaryMonths: months(),
      },
      ctx,
    );
    expect(blocks.map((b) => b.empty)).toStrictEqual([true, true, true]);
    expect(blocks.every((b) => b.emptyText === 'nongNghiep.trangChu.empty.chart')).toBe(true);
    expect(blocks.every((b) => b.summary === '')).toBe(true);
  });

  it('nhật ký 12 tháng: đúng 12 điểm 12/2025 → 11/2026, tháng trống là 0 chứ không bỏ hay null (TC-AC-02.6)', () => {
    const blocks = buildChartBlocks(
      { ...NONE, diaryMonths: months({ '2026-01-01': 3, '2026-11-01': 1 }) },
      ctx,
    );
    const [diary] = blocks;
    expect(diary.id).toBe('diary');
    expect(diary.series[0].kind).toBe('line');
    expect(diary.categories.map((c) => c.label)).toStrictEqual([
      '12/2025',
      '01/2026',
      '02/2026',
      '03/2026',
      '04/2026',
      '05/2026',
      '06/2026',
      '07/2026',
      '08/2026',
      '09/2026',
      '10/2026',
      '11/2026',
    ]);
    const values = diary.series[0].values;
    expect(values).toHaveLength(12);
    expect(values.every((v) => typeof v === 'number')).toBe(true);
    expect(values[0]).toBe(0);
    expect(values[1]).toBe(3);
    expect(diary.empty).toBe(false);
    expect(diary.summary).toContain('thang=11/2026');
    expect(diary.summary).toContain('thangCao=01/2026');
  });
});
