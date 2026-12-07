import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import { MAN_TU_HIEN_LOI } from '../../../../core/http/api-result.model';
import type { FarmerHomeDto, HomeOverviewDto } from '../models/home.dto';
import type { FarmerHome, HomeOverview } from '../models/home.model';
import { HomeService } from './home.service';

const ok = (data: unknown): object => ({ success: true, data, error: null, traceId: 't' });

const OVERVIEW: HomeOverviewDto = {
  asOf: '2026-11-28',
  seasonsRunning: 4,
  overdueTasks: 3,
  pendingTasks: 5,
  pendingRequisitions: 1,
  pendingProduceReceipts: 2,
  households: { active: 12, productionGroups: 3 },
  plotAreaHa: 8.5,
  tasksByStatus: { notStarted: 10, pending: 5, rework: 1, overdue: 3, completed: 20 },
  seasonsByStatus: { created: 1, inSeason: 4, completed: 2, cancelled: 0 },
  diaryMonths: [
    { month: '2025-12-01', count: 0 },
    { month: '2026-01-01', count: 3 },
  ],
  topOverdueTasks: [
    {
      id: 't1',
      name: 'Bón phân',
      seasonId: 's1',
      seasonName: 'Tía tô vụ xuân',
      plotId: 'p1',
      plotName: 'Vườn A',
      householdId: 'h1',
      householdName: 'Nguyễn Thị Xuân',
      plannedEndDate: '2026-11-20',
      daysOverdue: 8,
    },
  ],
};

const FARMER: FarmerHomeDto = {
  asOf: '2026-11-28',
  household: {
    householdId: 'h1',
    householdCode: 'NH-0001',
    householdName: 'Nguyễn Thị Xuân',
    isActive: true,
    productionGroupId: null,
    productionGroupName: null,
  },
  plots: { count: 1, areaHa: 1.9 },
  seasonsParticipating: 1,
  todoTasks: 2,
  overdueTasks: 1,
  pendingRequisitions: 0,
  todoList: [
    {
      id: 't1',
      name: 'Bón phân',
      seasonId: 's1',
      seasonName: 'Tía tô vụ xuân',
      plotId: 'p1',
      plotName: 'Vườn A',
      plannedEndDate: '2026-11-20',
      status: 'NOT_STARTED',
      displayStatus: 'OVERDUE',
    },
    {
      id: 't2',
      name: 'Tỉa cành',
      seasonId: 's1',
      seasonName: 'Tía tô vụ xuân',
      plotId: 'p1',
      plotName: 'Vườn A',
      plannedEndDate: '2026-12-01',
      status: 'REWORK',
      displayStatus: 'REWORK',
    },
    {
      id: 't3',
      name: 'Tưới nước',
      seasonId: 's1',
      seasonName: 'Tía tô vụ xuân',
      plotId: 'p1',
      plotName: 'Vườn A',
      plannedEndDate: '2026-12-02',
      status: 'NOT_STARTED',
      displayStatus: 'NOT_STARTED',
    },
  ],
  recentAssessments: [
    {
      id: 'a1',
      controlPlanId: 'cp1',
      controlPlanName: 'Kiểm tra vệ sinh vườn quý 4',
      completedAt: '2026-11-25T03:12:00+00:00',
      scorePercent: 82.5,
      passed: true,
    },
  ],
};

describe('HomeService — card home.md §1, §2', () => {
  let service: HomeService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideZonelessChangeDetection(),
        provideHttpClient(),
        provideHttpClientTesting(),
      ],
    });
    service = TestBed.inject(HomeService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('overview: GET không tham số (không chọn tháng, TC-BR-03), mang cờ tự hiện lỗi, map đủ mười một chỉ số', () => {
    let kq: HomeOverview | undefined;
    service.overview().subscribe((o) => (kq = o));
    const req = http.expectOne('/nong-nghiep/home/overview');
    expect(req.request.method).toBe('GET');
    expect(req.request.params.keys()).toEqual([]);
    expect(req.request.context.get(MAN_TU_HIEN_LOI)).toBe(true);
    req.flush(ok(OVERVIEW));
    expect(kq?.seasonsRunning).toBe(4);
    expect(kq?.households).toStrictEqual({ active: 12, productionGroups: 3 });
    expect(kq?.plotAreaHa).toBe(8.5);
    expect(kq?.tasksByStatus?.overdue).toBe(3);
    expect(kq?.diaryMonths).toHaveLength(2);
    expect(kq?.topOverdueTasks?.[0]).toStrictEqual({
      id: 't1',
      name: 'Bón phân',
      seasonName: 'Tía tô vụ xuân',
      plotName: 'Vườn A',
      householdName: 'Nguyễn Thị Xuân',
      plannedEndDate: '2026-11-20',
      daysOverdue: 8,
    });
  });

  it('overview: khối thiếu quyền là null và giữ null (không biến thành 0 hay mảng rỗng) — TC-AC-02.8', () => {
    let kq: HomeOverview | undefined;
    service.overview().subscribe((o) => (kq = o));
    http.expectOne('/nong-nghiep/home/overview').flush(
      ok({
        asOf: '2026-11-28',
        seasonsRunning: 4,
        overdueTasks: null,
        pendingTasks: null,
        pendingRequisitions: null,
        pendingProduceReceipts: null,
        households: null,
        plotAreaHa: null,
        tasksByStatus: null,
        seasonsByStatus: { created: 0, inSeason: 4, completed: 0, cancelled: 0 },
        diaryMonths: null,
        topOverdueTasks: null,
      }),
    );
    expect(kq?.seasonsRunning).toBe(4);
    expect(kq?.overdueTasks).toBeNull();
    expect(kq?.households).toBeNull();
    expect(kq?.plotAreaHa).toBeNull();
    expect(kq?.tasksByStatus).toBeNull();
    expect(kq?.diaryMonths).toBeNull();
    expect(kq?.topOverdueTasks).toBeNull();
  });

  it('overview: topOverdueTasks rỗng khác null — rỗng là có quyền mà không có việc quá hạn', () => {
    let kq: HomeOverview | undefined;
    service.overview().subscribe((o) => (kq = o));
    http.expectOne('/nong-nghiep/home/overview').flush(ok({ ...OVERVIEW, topOverdueTasks: [] }));
    expect(kq?.topOverdueTasks).toStrictEqual([]);
  });

  it('farmer: map hộ, ba nhãn dòng việc (quá hạn thắng trạng thái lưu) và phiếu đánh giá', () => {
    let kq: FarmerHome | null | undefined;
    service.farmer().subscribe((f) => (kq = f));
    const req = http.expectOne('/nong-nghiep/home/farmer');
    expect(req.request.method).toBe('GET');
    expect(req.request.context.get(MAN_TU_HIEN_LOI)).toBe(true);
    req.flush(ok(FARMER));
    expect(kq?.household).toStrictEqual({
      id: 'h1',
      name: 'Nguyễn Thị Xuân',
      isActive: true,
      productionGroupName: null,
    });
    expect(kq?.plots).toStrictEqual({ count: 1, areaHa: 1.9 });
    expect(kq?.todoList?.map((t) => t.status)).toStrictEqual(['overdue', 'rework', 'todo']);
    expect(kq?.recentAssessments?.[0].passed).toBe(true);
  });

  it('farmer: data null (liên kết bị gỡ giữa phiên) trả null, không phải lỗi', () => {
    let kq: FarmerHome | null | undefined;
    service.farmer().subscribe((f) => (kq = f));
    http.expectOne('/nong-nghiep/home/farmer').flush(ok(null));
    expect(kq).toBeNull();
  });
});
