import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import { toWarehousePayload } from './warehouses.mapper';
import { WarehousesService } from './warehouses.service';

const ok = (data: unknown): object => ({ success: true, data, error: null, traceId: 't' });

const DTO = {
  id: 'w1',
  itemKind: 'MATERIAL',
  code: 'K01',
  name: 'Kho trung tâm',
  warehouseType: 'PHYSICAL',
  productionGroupId: null,
  productionGroupName: null,
  address: { provinceCode: '80', provinceName: 'Tây Ninh', wardCode: '1', wardName: 'Xã A', detail: 'Ấp 1', inCatalog: true },
  responsibleUserId: 'u1',
  responsibleUserName: 'An',
  areaM2: 500,
  capacityTons: 120.5,
  description: null,
  isActive: true,
  hasStock: true,
  createdAt: null,
  createdBy: null,
  updatedAt: null,
  updatedBy: null,
  version: '2',
};

describe('WarehousesService — card material-warehouses.md', () => {
  let service: WarehousesService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideZonelessChangeDetection(), provideHttpClient(), provideHttpClientTesting(), WarehousesService],
    });
    service = TestBed.inject(WarehousesService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('list: mặc định sắp theo Mã tăng dần; kho vật lý map loại và địa chỉ', () => {
    let first: { physical: boolean; hasStock: boolean } | null = null;
    service.list({ page: 1, pageSize: 20, searchText: 'k0' }).subscribe((p) => (first = p.items[0]));
    const req = http.expectOne((r) => r.url === '/nong-nghiep/material-warehouses');
    expect(req.request.params.get('sortBy')).toBe('code');
    expect(req.request.params.has('sortDescending')).toBe(false);
    expect(req.request.params.get('searchText')).toBe('k0');
    req.flush(ok({ items: [DTO], page: 1, pageSize: 20, totalCount: 1 }));
    expect(first).toMatchObject({ physical: true, hasStock: true });
  });

  it('create, update, delete đúng động từ; users tìm nhân viên qua staff-options', () => {
    service.create({ name: 'A', responsibleUserId: null, areaM2: null, capacityTons: null, description: null, isActive: true }).subscribe();
    http.expectOne('/nong-nghiep/material-warehouses').flush(ok({ id: 'w2' }));
    service.update('w2', { name: 'B', responsibleUserId: null, areaM2: null, capacityTons: null, description: null, isActive: true, version: '1' }).subscribe();
    const put = http.expectOne('/nong-nghiep/material-warehouses/w2');
    expect(put.request.method).toBe('PUT');
    put.flush(ok(null));
    service.delete('w2').subscribe();
    http.expectOne('/nong-nghiep/material-warehouses/w2').flush(ok(null));

    let name = '';
    service.users('an').subscribe((u) => (name = u[0].userName));
    const users = http.expectOne((r) => r.url === '/nong-nghiep/staff-options');
    expect(users.request.params.get('search')).toBe('an');
    users.flush(ok([{ userId: 'u1', userName: 'an.nv', fullName: null }]));
    expect(name).toBe('an.nv');
  });
});

describe('toWarehousePayload — thân Thêm, Sửa kho (card §4, §5)', () => {
  const FORM = {
    code: ' K9 ',
    name: ' Kho 9 ',
    responsibleUserId: 'u1',
    areaM2: 10,
    capacityTons: 2,
    description: '  ',
    isActive: true,
    address: { provinceCode: '80', wardCode: '1', addressDetail: ' Ấp ' },
  };

  it('mã chỉ gửi khi cấu hình mã tay; địa chỉ chỉ gửi mã, chi tiết đã cắt; mô tả trống thành null', () => {
    const p = toWarehousePayload(FORM, { sendCode: true });
    expect(p).toMatchObject({ code: 'K9', name: 'Kho 9', provinceCode: '80', wardCode: '1', addressDetail: 'Ấp', description: null });
    expect('code' in toWarehousePayload(FORM, { sendCode: false })).toBe(false);
  });

  it('kho ảo không khai địa chỉ thì không gửi ba field địa chỉ; Sửa kèm version', () => {
    const p = toWarehousePayload(
      { ...FORM, address: { provinceCode: null, wardCode: null, addressDetail: '' } },
      { sendCode: false, version: '3' },
    );
    expect('provinceCode' in p).toBe(false);
    expect(p.version).toBe('3');
  });
});
