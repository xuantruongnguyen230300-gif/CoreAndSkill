import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import type { ProductionPlanDto } from '../models/production-plan.dto';
import { ProductionPlansService, mapProductionPlan } from './production-plans.service';

const ok = (data: unknown): object => ({ success: true, data, error: null, traceId: 't' });

const LIST_DTO: ProductionPlanDto = {
  id: 'kh1',
  name: 'Tía tô vụ xuân',
  seasonId: 's1',
  seasonName: 'Tía tô vụ xuân',
  seasonStatus: 'IN_SEASON',
  productionGroupId: 'g1',
  productionGroupName: 'Nhóm SX Rau tía tô',
  processId: 'p1',
  processName: 'Quy trình tía tô',
  processVersionNo: 2,
  startDate: '2027-03-01',
  expectedEndDate: '2027-06-30',
  householdCount: 2,
  plotCount: 3,
  areaHa: 2.5,
  expectedYield: 37.5,
  yieldUnit: 'tan',
  createdAt: null,
  createdBy: null,
  updatedAt: null,
  updatedBy: null,
};

describe('mapProductionPlan — card production-plans.md §0', () => {
  it('danh sách không mang cây, vườn, ngày: process null, plots rỗng, taskDates rỗng', () => {
    expect(mapProductionPlan(LIST_DTO)).toMatchObject({
      name: 'Tía tô vụ xuân',
      process: null,
      plots: [],
    });
    expect(mapProductionPlan(LIST_DTO).taskDates.size).toBe(0);
  });

  it('ngày dự kiến theo công việc mẫu gom vào bảng tra theo taskId', () => {
    const plan = mapProductionPlan({
      ...LIST_DTO,
      taskDates: [{ taskId: 't1', plannedStartDate: '2027-03-01', plannedEndDate: '2027-03-07' }],
    });
    expect(plan.taskDates.get('t1')).toEqual({ from: '2027-03-01', to: '2027-03-07' });
  });
});

describe('ProductionPlansService', () => {
  let service: ProductionPlansService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideZonelessChangeDetection(),
        provideHttpClient(),
        provideHttpClientTesting(),
      ],
    });
    service = TestBed.inject(ProductionPlansService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpMock.verify());

  it('list(): mặc định startDate giảm dần; khoảng ngày là from, to; tìm theo searchText', () => {
    service
      .list({
        page: 1,
        pageSize: 20,
        searchText: 'xuân',
        filters: { from: '2027-06-01', to: '2027-08-31' },
      })
      .subscribe();
    const req = httpMock.expectOne((r) => r.url === '/nong-nghiep/production-plans');
    expect(req.request.params.get('from')).toBe('2027-06-01');
    expect(req.request.params.get('to')).toBe('2027-08-31');
    expect(req.request.params.get('searchText')).toBe('xuân');
    expect(req.request.params.get('sortBy')).toBe('startDate');
    expect(req.request.params.get('sortDescending')).toBe('true');
    req.flush(ok({ items: [LIST_DTO], page: 1, pageSize: 20, totalCount: 1 }));
  });

  it('summary(): không phân trang, không sắp xếp; trả nguyên số máy chủ tính', () => {
    let planCount = -1;
    service
      .summary({ page: 1, pageSize: 1, filters: { from: '2027-01-01' } })
      .subscribe((s) => (planCount = s.planCount));
    const req = httpMock.expectOne((r) => r.url === '/nong-nghiep/production-plans/summary');
    expect(req.request.params.has('page')).toBe(false);
    expect(req.request.params.has('sortBy')).toBe(false);
    expect(req.request.params.get('from')).toBe('2027-01-01');
    req.flush(
      ok({
        planCount: 4,
        householdCount: 11,
        plotCount: 17,
        expectedYield: null,
        yieldUnit: null,
        hasMultipleYieldUnits: true,
      }),
    );
    expect(planCount).toBe(4);
  });

  it('get(): GET theo id, không tạo, sửa, xoá', () => {
    service.get('kh1').subscribe();
    const req = httpMock.expectOne('/nong-nghiep/production-plans/kh1');
    expect(req.request.method).toBe('GET');
    req.flush(ok(LIST_DTO));
  });
});
