import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import type { CostLineDto, CostPlanDto } from '../models/cost-plan.dto';
import type { CostLine } from '../models/cost-plan.model';
import { CostPlansService, mapCostLine, mapCostPlan } from './cost-plans.service';

const ok = (data: unknown): object => ({ success: true, data, error: null, traceId: 't' });

const PLAN: CostPlanDto = {
  id: 'cp1',
  name: 'Tía tô vụ xuân',
  seasonId: 's1',
  seasonName: 'Tía tô vụ xuân',
  seasonStatus: 'IN_SEASON',
  productionGroupId: 'g1',
  productionGroupName: 'Nhóm SX Rau tía tô',
  startDate: '2027-03-01',
  expectedEndDate: '2027-06-30',
  totalEstimate: 15000000,
  laborEstimate: 5000000,
  materialEstimate: 10000000,
  missingPriceItemCount: 3,
  missingLaborRateCount: 14,
  householdCount: 2,
  plotCount: 3,
  areaHa: 2.5,
  createdAt: null,
  createdBy: null,
  updatedAt: null,
  updatedBy: null,
};

const LINE: CostLineDto = {
  id: 'l1',
  taskTemplateId: 't1',
  taskName: 'Cày xới đất',
  plotId: 'pl1',
  plotCode: 'NH-0001.001',
  plotName: 'Vườn trước nhà',
  householdId: 'h1',
  householdName: 'Nguyễn Thị Xuân',
  kind: 'LABOR',
  quantity: 4,
  amount: 0,
  missingPrice: true,
  missingPriceCount: 0,
};

describe('mapCostPlan, mapCostLine', () => {
  it('số tiền giữ nguyên như máy chủ đã chốt — FE không cộng lại', () => {
    const p = mapCostPlan(PLAN);
    expect(p.totalEstimate).toBe(15000000);
    expect(p.laborEstimate + p.materialEstimate).toBe(p.totalEstimate);
    expect(p.missingPriceItemCount).toBe(3);
  });

  it('loại dòng LABOR/MATERIAL đổi sang labor/material; dòng thiếu đơn giá giữ cờ', () => {
    expect(mapCostLine(LINE)).toMatchObject({ kind: 'labor', missingPrice: true, quantity: 4 });
    expect(mapCostLine({ ...LINE, kind: 'MATERIAL' }).kind).toBe('material');
  });
});

describe('CostPlansService', () => {
  let service: CostPlansService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideZonelessChangeDetection(),
        provideHttpClient(),
        provideHttpClientTesting(),
      ],
    });
    service = TestBed.inject(CostPlansService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpMock.verify());

  it('list(): mặc định startDate giảm dần; lọc nhóm, mùa vụ, khoảng ngày thành tham số rời', () => {
    service
      .list({
        page: 1,
        pageSize: 20,
        filters: { productionGroupId: 'g1', seasonId: 's1', from: '2027-06-01', to: '2027-08-31' },
      })
      .subscribe();
    const req = httpMock.expectOne((r) => r.url === '/nong-nghiep/cost-plans');
    const p = req.request.params;
    expect(p.get('productionGroupId')).toBe('g1');
    expect(p.get('seasonId')).toBe('s1');
    expect(p.get('from')).toBe('2027-06-01');
    expect(p.get('sortBy')).toBe('startDate');
    expect(p.get('sortDescending')).toBe('true');
    req.flush(ok({ items: [PLAN], page: 1, pageSize: 20, totalCount: 1 }));
  });

  it('summary(): không phân trang; tổng dự toán là số máy chủ tính', () => {
    let total = 0;
    service.summary({ page: 1, pageSize: 1 }).subscribe((s) => (total = s.totalEstimate));
    const req = httpMock.expectOne((r) => r.url === '/nong-nghiep/cost-plans/summary');
    expect(req.request.params.has('page')).toBe(false);
    req.flush(ok({ planCount: 2, totalEstimate: 15000000, householdCount: 5, plotCount: 8 }));
    expect(total).toBe(15000000);
  });

  it('lines(): phân trang, sắp xếp, tìm kiếm; loại chi phí gửi kind, rỗng thì không gửi', () => {
    let lines: readonly CostLine[] = [];
    service
      .lines('cp1', {
        page: 2,
        pageSize: 50,
        sortBy: 'amount',
        sortDescending: true,
        searchText: 'cày',
        filters: { kind: 'LABOR' },
      })
      .subscribe((p) => (lines = p.items));
    const req = httpMock.expectOne((r) => r.url === '/nong-nghiep/cost-plans/cp1/lines');
    const p = req.request.params;
    expect(p.get('page')).toBe('2');
    expect(p.get('sortBy')).toBe('amount');
    expect(p.get('sortDescending')).toBe('true');
    expect(p.get('searchText')).toBe('cày');
    expect(p.get('kind')).toBe('LABOR');
    req.flush(ok({ items: [LINE], page: 2, pageSize: 50, totalCount: 1 }));
    expect(lines[0].taskName).toBe('Cày xới đất');

    service.lines('cp1', { page: 1, pageSize: 20, filters: { kind: '' } }).subscribe();
    const all = httpMock.expectOne((r) => r.url === '/nong-nghiep/cost-plans/cp1/lines');
    expect(all.request.params.has('kind')).toBe(false);
    all.flush(ok({ items: [], page: 1, pageSize: 20, totalCount: 0 }));
  });

  it('get(): GET theo id', () => {
    service.get('cp1').subscribe();
    const req = httpMock.expectOne('/nong-nghiep/cost-plans/cp1');
    expect(req.request.method).toBe('GET');
    req.flush(ok(PLAN));
  });
});
