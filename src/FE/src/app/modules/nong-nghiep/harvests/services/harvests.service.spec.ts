import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import type { HarvestDto } from '../models/harvest.dto';
import { HarvestsService, mapHarvest, mapHarvestDetail } from './harvests.service';

const ok = (data: unknown): object => ({ success: true, data, error: null, traceId: 't' });

const DTO: HarvestDto = {
  mode: 'PLANNED',
  id: 'f1',
  productionGroupId: 'g1',
  productionGroupName: 'Nhóm 1',
  seasonId: 's1',
  seasonName: 'Tía tô vụ xuân',
  roundNo: 2,
  roundName: 'Tháng 05/2027',
  startDate: '2027-05-01',
  endDate: '2027-05-31',
  householdCount: 3,
  roundCount: 4,
  forecastQuantity: null,
  purchasedQuantity: 120.5,
  unit: 'kg',
  status: 'RUNNING',
};

describe('harvests.service — card harvests.md', () => {
  let http: HttpTestingController;
  let service: HarvestsService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideZonelessChangeDetection(),
        provideHttpClient(),
        provideHttpClientTesting(),
      ],
    });
    http = TestBed.inject(HttpTestingController);
    service = TestBed.inject(HarvestsService);
  });
  afterEach(() => http.verify());

  it('đổi mã dây sang giá trị model; chưa ai nhập dự báo thì forecastQuantity là null', () => {
    const h = mapHarvest(DTO);
    expect(h.mode).toBe('plan');
    expect(h.status).toBe('running');
    expect(h.forecastQuantity).toBeNull();
    expect(mapHarvest({ ...DTO, mode: 'OTHER', status: 'COMPLETED' })).toMatchObject({
      mode: 'other',
      status: 'completed',
    });
  });

  it('chế độ mặc định đi lên dây là mode=PLANNED; mặc định ngày bắt đầu giảm dần; bộ lọc khác đi nguyên', () => {
    service
      .list({
        page: 1,
        pageSize: 20,
        searchText: 'tía',
        filters: { from: '2027-05-01', status: 'RUNNING' },
      })
      .subscribe();
    const req = http.expectOne((r) => r.url === '/nong-nghiep/harvests');
    expect(req.request.params.get('mode')).toBe('PLANNED');
    expect(req.request.params.get('from')).toBe('2027-05-01');
    expect(req.request.params.get('status')).toBe('RUNNING');
    expect(req.request.params.get('sortBy')).toBe('startDate');
    expect(req.request.params.get('sortDescending')).toBe('true');
    req.flush(ok({ items: [DTO], page: 1, pageSize: 20, totalCount: 1 }));
  });

  it('chế độ `other` đi lên dây là mode=OTHER, đúng MỘT tham số mode', () => {
    service.list({ page: 1, pageSize: 20, filters: { mode: 'other' } }).subscribe();
    const req = http.expectOne((r) => r.url === '/nong-nghiep/harvests');
    expect(req.request.params.getAll('mode')).toEqual(['OTHER']);
    req.flush(ok({ items: [], page: 1, pageSize: 20, totalCount: 0 }));
  });

  it('trạng thái nhiều giá trị đi lên dây là tham số lặp', () => {
    service.list({ page: 1, pageSize: 20, filters: { status: 'UPCOMING,RUNNING' } }).subscribe();
    const req = http.expectOne((r) => r.url === '/nong-nghiep/harvests');
    expect(req.request.params.getAll('status')).toEqual(['UPCOMING', 'RUNNING']);
    req.flush(ok({ items: [], page: 1, pageSize: 20, totalCount: 0 }));
  });

  it('chi tiết: LUÔN kèm mode (id kỳ dự báo và id mùa vụ cùng dạng uuid); households[] được map, mã trống thành chữ rỗng', () => {
    let got: ReturnType<typeof mapHarvestDetail> | null = null;
    service.get('f1', 'other').subscribe((d) => (got = d));
    const req = http.expectOne((r) => r.url === '/nong-nghiep/harvests/f1');
    expect(req.request.params.get('mode')).toBe('OTHER');
    req.flush(
      ok({
        ...DTO,
        mode: 'OTHER',
        households: [
          {
            householdId: 'h1',
            householdCode: null,
            householdName: 'Hộ A',
            purchasedQuantity: 100,
            orderCount: 2,
          },
        ],
      }),
    );
    expect(got).toMatchObject({
      mode: 'other',
      households: [{ householdCode: '', householdName: 'Hộ A', orderCount: 2 }],
    });
  });

  it('chỉ đọc: service chỉ có hai lệnh đọc, không lệnh ghi nào (TH-AC-02.1)', () => {
    expect(Object.getOwnPropertyNames(Object.getPrototypeOf(service)).sort()).toEqual([
      'constructor',
      'get',
      'list',
    ]);
  });
});
