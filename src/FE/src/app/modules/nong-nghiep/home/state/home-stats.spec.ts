import type { FarmerHome, HomeOverview } from '../models/home.model';
import { buildFarmerStats, buildOverviewStats, type HomeStatContext } from './home-stats';

const ctx: HomeStatContext = {
  t: (key, params) =>
    params
      ? `${key}|${Object.entries(params)
          .map(([k, v]) => `${k}=${v}`)
          .join(',')}`
      : key,
  defaults: { locale: 'vi-VN' },
};

const FULL: HomeOverview = {
  asOf: '2026-11-28',
  seasonsRunning: 4,
  overdueTasks: 3,
  pendingTasks: 5,
  pendingRequisitions: 1,
  pendingProduceReceipts: 2,
  households: { active: 12, productionGroups: 3 },
  plotAreaHa: 8.5,
  tasksByStatus: null,
  seasonsByStatus: null,
  diaryMonths: null,
  topOverdueTasks: null,
};

describe('buildOverviewStats — bảy thẻ số của dashboard đơn vị (TC-US-02, chỉ số 1–7)', () => {
  it('đủ quyền: bảy thẻ theo thứ tự màn, số đã định dạng, thẻ nông hộ kèm chữ phụ số nhóm', () => {
    const items = buildOverviewStats(FULL, ctx);
    expect(items.map((i) => i.key)).toStrictEqual([
      'seasons',
      'overdueTasks',
      'pendingTasks',
      'pendingRequisitions',
      'pendingReceipts',
      'households',
      'plotArea',
    ]);
    expect(items.map((i) => i.value)).toStrictEqual(['4', '3', '5', '1', '2', '12', '8,5']);
    const households = items.find((i) => i.key === 'households');
    expect(households?.caption).toBe('nongNghiep.trangChu.stat.householdsNote|count=3');
    expect(items.find((i) => i.key === 'plotArea')?.unit).toBe('nongNghiep.trangChu.stat.areaUnit');
  });

  it('chỉ có quyền Mùa vụ: chỉ thẻ 1, không thẻ nào của công việc, cấp phát… (TC-AC-02.8)', () => {
    const only = {
      ...FULL,
      overdueTasks: null,
      pendingTasks: null,
      pendingRequisitions: null,
      pendingProduceReceipts: null,
      households: null,
      plotAreaHa: null,
    };
    expect(buildOverviewStats(only, ctx).map((i) => i.key)).toStrictEqual(['seasons']);
  });

  it('chưa có dữ liệu: thẻ hiện 0 (không "-", không bị bỏ) — TC-AC-02.9', () => {
    const zero: HomeOverview = {
      ...FULL,
      seasonsRunning: 0,
      overdueTasks: 0,
      pendingTasks: 0,
      pendingRequisitions: 0,
      pendingProduceReceipts: 0,
      households: { active: 0, productionGroups: 0 },
      plotAreaHa: 0,
    };
    expect(buildOverviewStats(zero, ctx).map((i) => i.value)).toStrictEqual([
      '0',
      '0',
      '0',
      '0',
      '0',
      '0',
      '0',
    ]);
  });

  it('thẻ công việc quá hạn bấm tới danh sách công việc lọc Quá hạn (TC-AC-02.10); không có bộ lọc thời gian', () => {
    const overdue = buildOverviewStats(FULL, ctx).find((i) => i.key === 'overdueTasks');
    expect(overdue?.link).toBe('/nong-nghiep/tasks');
    expect(overdue?.queryParams).toStrictEqual({ status: 'overdue' });
    expect(overdue?.tone).toBe('danger');
  });
});

const FARMER: FarmerHome = {
  asOf: '2026-11-28',
  household: { id: 'h1', name: 'Nguyễn Thị Xuân', isActive: true, productionGroupName: null },
  plots: { count: 1, areaHa: 1.9 },
  seasonsParticipating: 1,
  todoTasks: 2,
  overdueTasks: 1,
  pendingRequisitions: 0,
  todoList: null,
  recentAssessments: null,
};

describe('buildFarmerStats — thẻ số của trang Nông hộ (TC-US-03)', () => {
  it('năm thẻ của đúng hộ mình; thẻ vườn kèm tổng ha (TC-AC-03.1)', () => {
    const items = buildFarmerStats(FARMER, ctx);
    expect(items.map((i) => [i.key, i.value])).toStrictEqual([
      ['plots', '1'],
      ['seasons', '1'],
      ['todoTasks', '2'],
      ['overdueTasks', '1'],
      ['pendingRequisitions', '0'],
    ]);
    expect(items[0].caption).toBe('nongNghiep.trangChu.farmer.stat.plotsNote|ha=1,9');
  });

  it('không có quyền Xem công việc: không thẻ công việc (TC-AC-03.3)', () => {
    const items = buildFarmerStats({ ...FARMER, todoTasks: null, overdueTasks: null }, ctx);
    expect(items.map((i) => i.key)).toStrictEqual(['plots', 'seasons', 'pendingRequisitions']);
  });
});
