import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import type { ProcurementPlanDto } from '../models/procurement-plan.dto';
import { mapProcurementPlan, toPlanPayload } from './procurement-plans.mapper';
import { ProcurementPlansService } from './procurement-plans.service';

const ok = (data: unknown): object => ({ success: true, data, error: null, traceId: 't' });

const DTO: ProcurementPlanDto = {
  id: 'k1',
  name: 'Tía tô vụ xuân – KHTM 01/04/2027 – 30/06/2027',
  seasonId: 's1',
  seasonName: 'Tía tô vụ xuân',
  productionGroupId: 'g1',
  productionGroupName: 'Nhóm 1',
  agriProductId: 'p1',
  agriProductName: 'Tía tô',
  unit: 'kg',
  forecastPeriodId: null,
  forecastPeriodName: null,
  startDate: '2027-04-01',
  endDate: '2027-06-30',
  delayDays: 3,
  note: null,
  status: 'IN_PROGRESS',
  confirmedAt: null,
  completedAt: null,
  periodCount: 1,
  missingPriceCount: 1,
  createdAt: null,
  createdBy: null,
  updatedAt: null,
  updatedBy: null,
  version: 'v1',
  periods: [
    {
      id: 'd1',
      name: 'Đợt 1',
      startDate: '2027-04-01',
      endDate: '2027-04-30',
      forecastQuantity: 1000,
      plannedQuantity: 800,
      unitPrice: null,
      responsibleUserId: 'u1',
      responsibleName: null,
    },
  ],
};

describe('procurement-plans.mapper', () => {
  it('đổi mã trạng thái; người phụ trách trống thành chữ rỗng; danh sách không có đợt thì mảng rỗng', () => {
    const p = mapProcurementPlan(DTO);
    expect(p.status).toBe('inProgress');
    expect(p.periods[0]?.responsibleName).toBe('');
    expect(p.periods[0]?.unitPrice).toBeNull();
    expect(mapProcurementPlan({ ...DTO, periods: undefined }).periods).toEqual([]);
  });

  it('thân Thêm mang seasonId, thân Sửa mang version và không seasonId; đợt đã lưu giữ id, đợt mới không có id', () => {
    const v = {
      seasonId: 's1',
      startDate: '2027-04-01',
      endDate: '2027-06-30',
      delayDays: null,
      note: '  ',
      periods: [
        {
          id: 'd1',
          name: ' Đợt 1 ',
          startDate: '2027-04-01',
          endDate: '2027-04-30',
          forecastQuantity: null,
          plannedQuantity: 800,
          unitPrice: 9000,
          responsibleUserId: 'u1',
        },
        {
          id: null,
          name: 'Đợt 2',
          startDate: '2027-05-01',
          endDate: '2027-05-31',
          forecastQuantity: null,
          plannedQuantity: null,
          unitPrice: null,
          responsibleUserId: 'u1',
        },
      ],
    };
    const create = toPlanPayload(v, { create: true });
    expect(create.seasonId).toBe('s1');
    expect(create.note).toBeNull();
    expect(create.periods[0]?.name).toBe('Đợt 1');
    expect('id' in (create.periods[1] ?? {})).toBe(false);
    const update = toPlanPayload(v, { version: 'v7' });
    expect('seasonId' in update).toBe(false);
    expect(update.version).toBe('v7');
    expect(update.periods[0]?.id).toBe('d1');
  });

  // Giá 0 và giá trống cùng là "chưa có giá" (chốt 2026-12-04) nhưng là HAI giá trị khác nhau trên dây: gộp chúng (`|| null`, `?? 0`) làm đợt đã lưu 0 hiện lại thành ô trống và ngược lại.
  it('đơn giá 0 từ máy chủ giữ là 0, đơn giá null giữ null; đi lên máy chủ cũng giữ nguyên hai giá trị đó', () => {
    const dtoPeriod = (unitPrice: number | null) => ({
      id: 'd1',
      name: 'Đợt 1',
      startDate: '2027-04-01',
      endDate: '2027-04-30',
      forecastQuantity: null,
      plannedQuantity: null,
      unitPrice,
      responsibleUserId: 'u1',
      responsibleName: null,
    });
    expect(mapProcurementPlan({ ...DTO, periods: [dtoPeriod(0)] }).periods[0]?.unitPrice).toBe(0);
    expect(
      mapProcurementPlan({ ...DTO, periods: [dtoPeriod(null)] }).periods[0]?.unitPrice,
    ).toBeNull();

    const row = (unitPrice: number | null) => ({
      id: null,
      name: 'Đợt',
      startDate: '2027-04-01',
      endDate: '2027-04-30',
      forecastQuantity: null,
      plannedQuantity: null,
      unitPrice,
      responsibleUserId: 'u1',
    });
    const body = toPlanPayload(
      {
        seasonId: 's1',
        startDate: '2027-04-01',
        endDate: '2027-06-30',
        delayDays: null,
        note: '',
        periods: [row(0), row(null), row(9000)],
      },
      { create: true },
    );
    expect(body.periods.map((p) => p.unitPrice)).toEqual([0, null, 9000]);
    expect(JSON.parse(JSON.stringify(body.periods[0])).unitPrice).toBe(0);
    expect(JSON.parse(JSON.stringify(body.periods[1])).unitPrice).toBeNull();
  });
});

describe('ProcurementPlansService — card procurement-plans.md', () => {
  let http: HttpTestingController;
  let service: ProcurementPlansService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideZonelessChangeDetection(),
        provideHttpClient(),
        provideHttpClientTesting(),
      ],
    });
    http = TestBed.inject(HttpTestingController);
    service = TestBed.inject(ProcurementPlansService);
  });
  afterEach(() => http.verify());

  it('danh sách: trạng thái là tham số lặp, mặc định ngày bắt đầu giảm dần, khoảng from/to đi nguyên', () => {
    service
      .list({
        page: 1,
        pageSize: 20,
        searchText: 'tía',
        filters: { status: 'CREATED,IN_PROGRESS', from: '2027-04-01', seasonId: 's1' },
      })
      .subscribe();
    const req = http.expectOne((r) => r.url === '/nong-nghiep/procurement-plans');
    expect(req.request.params.getAll('status')).toEqual(['CREATED', 'IN_PROGRESS']);
    expect(req.request.params.get('from')).toBe('2027-04-01');
    expect(req.request.params.get('seasonId')).toBe('s1');
    expect(req.request.params.get('sortBy')).toBe('startDate');
    expect(req.request.params.get('sortDescending')).toBe('true');
    req.flush(ok({ items: [DTO], page: 1, pageSize: 20, totalCount: 1 }));
  });

  it('Thêm → POST; Sửa → PUT {id} với version; ghi chú → PUT {id}/note', () => {
    service
      .create({
        seasonId: 's1',
        startDate: '2027-04-01',
        endDate: '2027-06-30',
        delayDays: null,
        note: null,
        periods: [],
      })
      .subscribe();
    http
      .expectOne({ method: 'POST', url: '/nong-nghiep/procurement-plans' })
      .flush(ok({ id: 'k1' }));
    service
      .update('k1', {
        startDate: '2027-04-01',
        endDate: '2027-06-30',
        delayDays: null,
        note: null,
        periods: [],
        version: 'v1',
      })
      .subscribe();
    http.expectOne({ method: 'PUT', url: '/nong-nghiep/procurement-plans/k1' }).flush(ok(null));
    service.updateNote('k1', 'ghi chú', 'v2').subscribe();
    const req = http.expectOne({ method: 'PUT', url: '/nong-nghiep/procurement-plans/k1/note' });
    expect(req.request.body).toEqual({ note: 'ghi chú', version: 'v2' });
    req.flush(ok(null));
  });

  it('Chốt và Hoàn thành là hai lệnh POST riêng mang version; Xoá là DELETE', () => {
    service.confirm('k1', 'v1').subscribe();
    const confirm = http.expectOne({
      method: 'POST',
      url: '/nong-nghiep/procurement-plans/k1/confirm',
    });
    expect(confirm.request.body).toEqual({ version: 'v1' });
    confirm.flush(ok(null));
    service.complete('k1', 'v2').subscribe();
    http
      .expectOne({ method: 'POST', url: '/nong-nghiep/procurement-plans/k1/complete' })
      .flush(ok(null));
    service.delete('k1').subscribe();
    http.expectOne({ method: 'DELETE', url: '/nong-nghiep/procurement-plans/k1' }).flush(ok(null));
  });

  it('ô Người phụ trách: gọi staff-options của module (không đòi core.user.read), tìm theo search, không gọi /core/users', () => {
    let got: readonly { id: string; userName: string; fullName: string }[] = [];
    service.users('an').subscribe((u) => (got = u));
    const req = http.expectOne((r) => r.url === '/nong-nghiep/staff-options');
    expect(req.request.params.get('search')).toBe('an');
    expect(req.request.params.has('searchText')).toBe(false);
    req.flush(ok([{ userId: 'u1', userName: 'an', fullName: 'Nguyễn An' }]));
    expect(got).toEqual([{ id: 'u1', userName: 'an', fullName: 'Nguyễn An' }]);
    http.expectNone('/core/users');
  });

  it('chưa gõ chữ thì không gửi search; tài khoản liên kết nông hộ nhận mảng rỗng', () => {
    let got: readonly unknown[] = [{ x: 1 }];
    service.users('').subscribe((u) => (got = u));
    const req = http.expectOne('/nong-nghiep/staff-options');
    expect(req.request.params.has('search')).toBe(false);
    req.flush(ok([]));
    expect(got).toEqual([]);
  });
});
