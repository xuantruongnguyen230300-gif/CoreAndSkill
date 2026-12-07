import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import type { YieldPeriodDto } from '../models/yield-forecast.dto';
import {
  mapYieldPeriod,
  toYieldCreatePayload,
  toYieldUpdatePayload,
} from './yield-forecasts.mapper';
import { YieldForecastsService } from './yield-forecasts.service';

const ok = (data: unknown): object => ({ success: true, data, error: null, traceId: 't' });

const DTO: YieldPeriodDto = {
  id: 'f1',
  name: 'Tía tô vụ xuân – Tháng 01/05/2027 – 31/05/2027',
  seasonId: 's1',
  seasonName: 'Tía tô vụ xuân',
  seasonStatus: 'IN_SEASON',
  productionGroupId: 'g1',
  productionGroupName: 'Nhóm 1',
  periodType: 'MONTH',
  startDate: '2027-05-01',
  endDate: '2027-05-31',
  status: 'RUNNING',
  closedAt: null,
  forecast: 8.2,
  householdCount: 3,
  unit: 'tan',
  createdAt: null,
  createdBy: null,
  updatedAt: null,
  updatedBy: null,
  version: 'v1',
};

describe('yield-forecasts.mapper', () => {
  it('đổi mã dây sang giá trị model; chi tiết thiếu sáu ô thì null', () => {
    const p = mapYieldPeriod(DTO);
    expect(p.cycle).toBe('month');
    expect(p.status).toBe('running');
    expect(p.seasonStatus).toBe('running');
    expect(p.cropSpeciesName).toBeNull();
  });

  it('thân Thêm đủ bốn field; thân Sửa không có seasonId nhưng có version', () => {
    const v = {
      seasonId: 's1',
      cycle: 'quarter',
      startDate: '2027-04-01',
      endDate: '2027-06-30',
    } as const;
    expect(toYieldCreatePayload(v)).toEqual({
      seasonId: 's1',
      periodType: 'QUARTER',
      startDate: '2027-04-01',
      endDate: '2027-06-30',
    });
    const update = toYieldUpdatePayload(v, 'v9');
    expect('seasonId' in update).toBe(false);
    expect(update.version).toBe('v9');
  });
});

describe('YieldForecastsService — card yield-forecasts.md', () => {
  let http: HttpTestingController;
  let service: YieldForecastsService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideZonelessChangeDetection(),
        provideHttpClient(),
        provideHttpClientTesting(),
      ],
    });
    http = TestBed.inject(HttpTestingController);
    service = TestBed.inject(YieldForecastsService);
  });
  afterEach(() => http.verify());

  it('danh sách: Loại chu kỳ và Trạng thái là tham số lặp; mặc định ngày bắt đầu giảm dần', () => {
    service
      .list({
        page: 1,
        pageSize: 20,
        filters: { periodType: 'MONTH,WEEK', status: 'RUNNING', from: '2027-05-01' },
      })
      .subscribe();
    const req = http.expectOne((r) => r.url === '/nong-nghiep/yield-forecasts');
    expect(req.request.params.getAll('periodType')).toEqual(['MONTH', 'WEEK']);
    expect(req.request.params.get('from')).toBe('2027-05-01');
    expect(req.request.params.get('sortBy')).toBe('startDate');
    expect(req.request.params.get('sortDescending')).toBe('true');
    req.flush(ok({ items: [DTO], page: 1, pageSize: 20, totalCount: 1 }));
  });

  it('dải tổng: cờ hasMultipleUnits giữ nguyên, giá trị null khi khác đơn vị', () => {
    let got: { expectedYield: number | null; hasMultipleUnits: boolean } | undefined;
    service.summary({ page: 1, pageSize: 1 }).subscribe((s) => (got = s));
    http
      .expectOne((r) => r.url === '/nong-nghiep/yield-forecasts/summary')
      .flush(
        ok({
          periodCount: 2,
          householdCount: 3,
          expectedYield: null,
          expectedYieldUnit: null,
          currentForecast: null,
          currentForecastUnit: null,
          hasMultipleUnits: true,
        }),
      );
    expect(got?.expectedYield).toBeNull();
    expect(got?.hasMultipleUnits).toBe(true);
  });

  it('nhập số của một nông hộ: PUT …/entries/{householdId} với quantity; đóng kỳ gửi version', () => {
    service.saveEntry('f1', 'h1', 0).subscribe();
    const put = http.expectOne('/nong-nghiep/yield-forecasts/f1/entries/h1');
    expect(put.request.method).toBe('PUT');
    expect(put.request.body).toEqual({ quantity: 0 });
    put.flush(ok(null));
    service.close('f1', 'v1').subscribe();
    const close = http.expectOne('/nong-nghiep/yield-forecasts/f1/close');
    expect(close.request.body).toEqual({ version: 'v1' });
    close.flush(ok(null));
  });

  it('bảng theo nông hộ: page, pageSize, searchText; hộ chưa nhập có quantity null', () => {
    let got: { items: readonly { quantity: number | null }[] } | undefined;
    service.entries('f1', { page: 2, pageSize: 50, searchText: 'An' }).subscribe((p) => (got = p));
    const req = http.expectOne((r) => r.url === '/nong-nghiep/yield-forecasts/f1/entries');
    expect(req.request.params.get('page')).toBe('2');
    expect(req.request.params.get('searchText')).toBe('An');
    req.flush(
      ok({
        items: [
          {
            householdId: 'h1',
            householdCode: 'NH-1',
            householdName: 'An',
            householdIsActive: true,
            quantity: null,
            unit: 'kg',
            updatedAt: null,
            updatedBy: null,
          },
        ],
        page: 2,
        pageSize: 50,
        totalCount: 1,
      }),
    );
    expect(got?.items[0].quantity).toBeNull();
  });
});
