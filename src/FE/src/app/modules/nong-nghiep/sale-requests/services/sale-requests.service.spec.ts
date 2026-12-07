import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import type { SaleRequestDto } from '../models/sale-request.dto';
import { SaleRequestsService, mapSaleRequest } from './sale-requests.service';

const ok = (data: unknown): object => ({ success: true, data, error: null, traceId: 't' });

const DTO: SaleRequestDto = {
  id: 'r1',
  code: 'YCBH-2027-0001',
  name: 'NH-01 – Tía tô vụ xuân',
  status: 'REJECTED',
  seasonId: 's1',
  seasonName: 'Tía tô vụ xuân',
  productionGroupId: 'g1',
  productionGroupName: 'Nhóm 1',
  householdId: 'h1',
  householdCode: 'NH-01',
  householdName: 'Hộ A',
  plotId: 'v1',
  plotCode: 'NH-01.001',
  plotName: 'Vườn 1',
  agriProductId: 'p1',
  agriProductName: 'Tía tô',
  unit: 'kg',
  quantity: 200,
  expectedHarvestDate: null,
  note: null,
  submittedDate: '2027-05-01',
  handledBy: 'quản lý',
  handledAt: '2027-05-02T01:00:00+00:00',
  rejectReason: 'Chưa đến vụ thu',
  createdAt: null,
  createdBy: null,
  updatedAt: null,
  updatedBy: null,
  version: 'v2',
};

describe('SaleRequestsService — card sale-requests.md', () => {
  let http: HttpTestingController;
  let service: SaleRequestsService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideZonelessChangeDetection(),
        provideHttpClient(),
        provideHttpClientTesting(),
        SaleRequestsService,
      ],
    });
    http = TestBed.inject(HttpTestingController);
    service = TestBed.inject(SaleRequestsService);
  });
  afterEach(() => http.verify());

  it('đổi mã trạng thái; lý do từ chối đi cùng phiếu', () => {
    const r = mapSaleRequest(DTO);
    expect(r.status).toBe('rejected');
    expect(r.rejectReason).toBe('Chưa đến vụ thu');
    expect(mapSaleRequest({ ...DTO, status: 'CONFIRMED' }).status).toBe('confirmed');
    expect(mapSaleRequest({ ...DTO, status: 'PENDING' }).status).toBe('pending');
  });

  it('danh sách: trạng thái là tham số lặp, khoảng ngày gửi đi nguyên, mặc định ngày gửi giảm dần', () => {
    service
      .list({
        page: 1,
        pageSize: 20,
        filters: { status: 'PENDING,CONFIRMED', submittedFrom: '2027-05-01', seasonId: 's1' },
      })
      .subscribe();
    const req = http.expectOne((r) => r.url === '/nong-nghiep/sale-requests');
    expect(req.request.params.getAll('status')).toEqual(['PENDING', 'CONFIRMED']);
    expect(req.request.params.get('submittedFrom')).toBe('2027-05-01');
    expect(req.request.params.get('sortBy')).toBe('submittedDate');
    expect(req.request.params.get('sortDescending')).toBe('true');
    req.flush(ok({ items: [DTO], page: 1, pageSize: 20, totalCount: 1 }));
  });

  it('Gửi → POST; nông hộ liên kết gửi householdId null để máy chủ ghi hộ của phiên', () => {
    service
      .create({
        seasonId: 's1',
        householdId: null,
        plotId: 'v1',
        quantity: 200,
        expectedHarvestDate: null,
        note: null,
      })
      .subscribe();
    const req = http.expectOne({ method: 'POST', url: '/nong-nghiep/sale-requests' });
    expect((req.request.body as { householdId: string | null }).householdId).toBeNull();
    req.flush(ok({ id: 'r1' }));
  });

  it('Xác nhận và Từ chối là hai lệnh POST riêng mang version; Từ chối mang lý do', () => {
    service.confirm('r1', 'v1').subscribe();
    const confirm = http.expectOne({
      method: 'POST',
      url: '/nong-nghiep/sale-requests/r1/confirm',
    });
    expect(confirm.request.body).toEqual({ version: 'v1' });
    confirm.flush(ok(null));
    service.reject('r1', 'Chưa đến vụ thu', 'v2').subscribe();
    const reject = http.expectOne({ method: 'POST', url: '/nong-nghiep/sale-requests/r1/reject' });
    expect(reject.request.body).toEqual({ reason: 'Chưa đến vụ thu', version: 'v2' });
    reject.flush(ok(null));
  });

  it('không có sửa và không có xoá (YCBH-AC-01.11)', () => {
    expect('update' in service).toBe(false);
    expect('delete' in service).toBe(false);
  });
});
