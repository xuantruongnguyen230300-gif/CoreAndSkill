import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import type { PurchaseOrderDto } from '../models/purchase-order.dto';
import { mapPurchaseOrder, toPurchasePayload } from './purchase-orders.mapper';
import { PurchaseOrdersService } from './purchase-orders.service';

const ok = (data: unknown): object => ({ success: true, data, error: null, traceId: 't' });

const DTO: PurchaseOrderDto = {
  id: 'o1',
  code: 'PTM-2027-0001',
  name: 'Thu mua đợt 1 — hộ A',
  kind: 'PLANNED',
  status: 'COMPLETED',
  seasonId: 's1',
  seasonName: 'Tía tô vụ xuân',
  productionGroupId: 'g1',
  productionGroupName: 'Nhóm 1',
  householdId: 'h1',
  householdCode: 'NH-01',
  householdName: 'Hộ A',
  householdPhone: null,
  householdEmail: null,
  householdAddress: null,
  procurementPlanId: 'k1',
  procurementPlanName: 'KHTM 1',
  procurementPeriodId: 'd1',
  procurementPeriodName: 'Đợt 1',
  harvestRound: 1,
  plotId: null,
  plotName: null,
  agriProductId: 'p1',
  agriProductName: 'Tía tô',
  unit: 'kg',
  quantity: 120,
  unitPrice: 8500,
  totalAmount: 1020000,
  debtAmount: 420000,
  paidAmount: 600000,
  expiryDate: '2027-12-31',
  purchaseDate: '2027-05-02',
  completedDate: '2027-05-03',
  completedAt: null,
  qualityPassRate: null,
  note: null,
  createdAt: null,
  createdBy: null,
  updatedAt: null,
  updatedBy: null,
  version: 'v3',
};

const FORM = {
  seasonId: 's1',
  householdId: 'h1',
  procurementPlanId: 'k1',
  procurementPeriodId: 'd1',
  harvestRound: 1,
  plotId: 'v1',
  name: ' Thu mua ',
  quantity: 120,
  unitPrice: 8500,
  debtAmount: 420000,
  expiryDate: '2027-12-31',
  qualityPassRate: null,
  note: '  ',
  subProducts: [],
} as const;

describe('purchase-orders.mapper', () => {
  it('đổi mã hình thức, trạng thái; danh sách không có sản phẩm phụ thì mảng rỗng', () => {
    const o = mapPurchaseOrder(DTO);
    expect(o.kind).toBe('plan');
    expect(o.status).toBe('completed');
    expect(o.subProducts).toEqual([]);
    expect(mapPurchaseOrder({ ...DTO, kind: 'OTHER', status: 'DRAFT' })).toMatchObject({
      kind: 'other',
      status: 'draft',
    });
  });

  it('hình thức theo kế hoạch gửi kế hoạch và đợt, bỏ vườn; hình thức khác gửi vườn, bỏ kế hoạch và đợt (một nửa là lỗi)', () => {
    const plan = toPurchasePayload({ ...FORM, kind: 'plan' });
    expect(plan.procurementPlanId).toBe('k1');
    expect(plan.procurementPeriodId).toBe('d1');
    expect(plan.plotId).toBeNull();
    expect(plan.name).toBe('Thu mua');
    expect(plan.note).toBeNull();
    const other = toPurchasePayload({ ...FORM, kind: 'other' }, 'v7');
    expect(other.procurementPlanId).toBeNull();
    expect(other.procurementPeriodId).toBeNull();
    expect(other.plotId).toBe('v1');
    expect(other.version).toBe('v7');
  });
});

describe('PurchaseOrdersService — card purchase-orders.md', () => {
  let http: HttpTestingController;
  let service: PurchaseOrdersService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideZonelessChangeDetection(),
        provideHttpClient(),
        provideHttpClientTesting(),
      ],
    });
    http = TestBed.inject(HttpTestingController);
    service = TestBed.inject(PurchaseOrdersService);
  });
  afterEach(() => http.verify());

  it('chế độ `plan` đi lên dây là kind=PLANNED; mode không lọt vào tham số; khoảng ngày thu mua đi nguyên', () => {
    service
      .list({
        page: 1,
        pageSize: 20,
        filters: { mode: 'plan', purchaseFrom: '2027-05-01', status: 'DRAFT' },
      })
      .subscribe();
    const req = http.expectOne((r) => r.url === '/nong-nghiep/purchase-orders');
    expect(req.request.params.get('kind')).toBe('PLANNED');
    expect(req.request.params.has('mode')).toBe(false);
    expect(req.request.params.get('purchaseFrom')).toBe('2027-05-01');
    expect(req.request.params.get('sortBy')).toBe('purchaseDate');
    expect(req.request.params.get('sortDescending')).toBe('true');
    req.flush(ok({ items: [DTO], page: 1, pageSize: 20, totalCount: 1 }));
  });

  it('trạng thái nhiều giá trị đi lên dây là tham số lặp ở danh sách và số đếm', () => {
    service.list({ page: 1, pageSize: 20, filters: { status: 'DRAFT,COMPLETED' } }).subscribe();
    const list = http.expectOne((r) => r.url === '/nong-nghiep/purchase-orders');
    expect(list.request.params.getAll('status')).toEqual(['DRAFT', 'COMPLETED']);
    list.flush(ok({ items: [], page: 1, pageSize: 20, totalCount: 0 }));
    service.counts({ page: 1, pageSize: 1, filters: { status: 'DRAFT,COMPLETED' } }).subscribe();
    const counts = http.expectOne((r) => r.url === '/nong-nghiep/purchase-orders/counts');
    expect(counts.request.params.getAll('status')).toEqual(['DRAFT', 'COMPLETED']);
    counts.flush(ok({ planned: 0, other: 0 }));
  });

  it('chế độ `other` đi lên dây là kind=OTHER', () => {
    service.list({ page: 1, pageSize: 20, filters: { mode: 'other' } }).subscribe();
    const req = http.expectOne((r) => r.url === '/nong-nghiep/purchase-orders');
    expect(req.request.params.get('kind')).toBe('OTHER');
    req.flush(ok({ items: [], page: 1, pageSize: 20, totalCount: 0 }));
  });

  it('số đếm hai nút: GET counts cùng bộ lọc TRỪ chế độ, không phân trang', () => {
    let counts = { plan: -1, other: -1 };
    service
      .counts({
        page: 1,
        pageSize: 1,
        searchText: 'hộ',
        filters: { mode: 'other', seasonId: 's1' },
      })
      .subscribe((c) => (counts = c));
    const req = http.expectOne((r) => r.url === '/nong-nghiep/purchase-orders/counts');
    expect(req.request.params.has('mode')).toBe(false);
    expect(req.request.params.has('kind')).toBe(false);
    expect(req.request.params.has('page')).toBe(false);
    expect(req.request.params.get('seasonId')).toBe('s1');
    expect(req.request.params.get('searchText')).toBe('hộ');
    req.flush(ok({ planned: 12, other: 3 }));
    expect(counts).toEqual({ plan: 12, other: 3 });
  });

  it('Lưu nháp → POST; Sửa → PUT {id}; Hoàn thành là lệnh RIÊNG POST {id}/complete mang version; Xoá → DELETE', () => {
    const payload = toPurchasePayload({ ...FORM, kind: 'plan' });
    service.create(payload).subscribe();
    http.expectOne({ method: 'POST', url: '/nong-nghiep/purchase-orders' }).flush(ok({ id: 'o1' }));
    service.update('o1', payload).subscribe();
    http.expectOne({ method: 'PUT', url: '/nong-nghiep/purchase-orders/o1' }).flush(ok(null));
    service.complete('o1', 'v3').subscribe();
    const complete = http.expectOne({
      method: 'POST',
      url: '/nong-nghiep/purchase-orders/o1/complete',
    });
    expect(complete.request.body).toEqual({ version: 'v3' });
    complete.flush(ok(null));
    service.delete('o1').subscribe();
    http.expectOne({ method: 'DELETE', url: '/nong-nghiep/purchase-orders/o1' }).flush(ok(null));
  });
});
