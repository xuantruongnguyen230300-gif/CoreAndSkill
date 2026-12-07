import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import { StockLookupService } from './stock-lookup.service';

const ok = (data: unknown): object => ({ success: true, data, error: null, traceId: 't' });

describe('StockLookupService — nguồn ô chọn của chứng từ kho', () => {
  let service: StockLookupService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideZonelessChangeDetection(), provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(StockLookupService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('config đọc công tắc từ cấu hình kho', () => {
    let lot = false;
    let physical = false;
    service.config().subscribe((c) => {
      lot = c.trackByLot;
      physical = c.companyPhysical;
    });
    http.expectOne('/nong-nghiep/material-warehouse-config').flush(
      ok({
        trackByLot: true,
        trackExpiry: false,
        expiryWarningDays: null,
        trackBySeason: false,
        allowNegativeStock: false,
        companyWarehouseType: 'VIRTUAL',
        warehouseCodeMode: 'AUTO',
      }),
    );
    expect(lot).toBe(true);
    expect(physical).toBe(false);
  });

  it('warehouses chỉ lấy kho Hoạt động, trang 200', () => {
    service.warehouses().subscribe();
    const r = http.expectOne((x) => x.url === '/nong-nghiep/material-warehouses');
    expect(r.request.params.get('isActive')).toBe('true');
    expect(r.request.params.get('pageSize')).toBe('200');
    r.flush(ok({ items: [], page: 1, pageSize: 200, totalCount: 0 }));
  });

  it('balances gửi bộ lọc mặt hàng; positiveOnly chỉ gửi khi tắt', () => {
    service.balances('w1', { itemType: 'FERTILIZER', itemId: 'i1' }).subscribe();
    const a = http.expectOne((x) => x.url === '/nong-nghiep/material-warehouses/w1/balances');
    expect(a.request.params.get('itemType')).toBe('FERTILIZER');
    expect(a.request.params.has('positiveOnly')).toBe(false);
    a.flush(ok([]));
    service.balances('w1', { positiveOnly: false }).subscribe();
    const b = http.expectOne((x) => x.url === '/nong-nghiep/material-warehouses/w1/balances');
    expect(b.request.params.get('positiveOnly')).toBe('false');
    b.flush(ok([]));
  });

  it('items gộp bốn danh mục; một nguồn hỏng chỉ làm nhóm đó trống', () => {
    let keys: string[] = [];
    service.items().subscribe((items) => (keys = items.map((i) => i.key)));
    const page = (id: string): object =>
      ok({ items: [{ id, code: 'C', name: 'N', isActive: true, unit: 'kg' }], page: 1, pageSize: 200, totalCount: 1 });
    http.expectOne((x) => x.url === '/nong-nghiep/crop-varieties').flush(page('v1'));
    http.expectOne((x) => x.url === '/nong-nghiep/pesticides').flush(page('p1'));
    http
      .expectOne((x) => x.url === '/nong-nghiep/fertilizers')
      .flush({ success: false }, { status: 500, statusText: 'x' });
    http.expectOne((x) => x.url === '/nong-nghiep/equipment').flush(page('e1'));
    expect(keys.sort()).toEqual(['CROP_VARIETY|v1', 'EQUIPMENT|e1', 'PESTICIDE|p1']);
  });

  it('items tìm trên máy chủ: searchText cắt khoảng trắng và 100 ký tự, chỉ mặt hàng Hoạt động, hai mươi dòng mỗi danh mục', () => {
    service.items('material', { searchText: `  ${'x'.repeat(150)} ` }).subscribe();
    const reqs = http.match((x) => x.url.startsWith('/nong-nghiep/') && x.method === 'GET');
    expect(reqs.map((r) => r.request.url).sort()).toEqual([
      '/nong-nghiep/crop-varieties',
      '/nong-nghiep/equipment',
      '/nong-nghiep/fertilizers',
      '/nong-nghiep/pesticides',
    ]);
    for (const r of reqs) {
      expect(r.request.params.get('searchText')).toBe('x'.repeat(100));
      expect(r.request.params.get('pageSize')).toBe('20');
      expect(r.request.params.get('isActive')).toBe('true');
      r.flush(ok({ items: [], page: 1, pageSize: 20, totalCount: 0 }));
    }
  });

  it('items: chữ tìm trống thì không gửi searchText; chỉ hỏi các danh mục được chọn; class chỉ gửi cho thuốc và phân bón', () => {
    service
      .items('material', { searchText: '   ', types: ['PESTICIDE', 'EQUIPMENT'], materialClass: 'C1' })
      .subscribe();
    const pesticide = http.expectOne((x) => x.url === '/nong-nghiep/pesticides');
    const equipment = http.expectOne((x) => x.url === '/nong-nghiep/equipment');
    expect(pesticide.request.params.has('searchText')).toBe(false);
    expect(pesticide.request.params.get('class')).toBe('C1');
    expect(equipment.request.params.has('class')).toBe(false);
    pesticide.flush(ok({ items: [], page: 1, pageSize: 20, totalCount: 0 }));
    equipment.flush(ok({ items: [], page: 1, pageSize: 20, totalCount: 0 }));
  });

  it('items của kho nông sản chỉ hỏi sản phẩm nông nghiệp', () => {
    service.items('produce', { searchText: 'cà' }).subscribe();
    const r = http.expectOne((x) => x.url === '/nong-nghiep/agri-products');
    expect(r.request.params.get('searchText')).toBe('cà');
    r.flush(ok({ items: [], page: 1, pageSize: 20, totalCount: 0 }));
  });
});
