import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import type { PlotDto, PlotPayload } from '../models/plot.dto';
import { mapPlot, toPlotPayload } from './plots.mapper';
import { PlotsService } from './plots.service';

const ok = (data: unknown): object => ({ success: true, data, error: null, traceId: 't' });

const DTO: PlotDto = {
  id: 'p1',
  code: 'NH-0001.001',
  householdId: 'h1',
  householdName: 'Trần Văn A',
  productionGroupId: 'g1',
  name: 'Vườn rau',
  address: {
    provinceCode: '80',
    provinceName: 'Tỉnh Tây Ninh',
    wardCode: '28165',
    wardName: 'Xã Phước Lý',
    detail: 'Ấp Trong',
    inCatalog: false,
  },
  areaHa: 1.9,
  productionAreaHa: null,
  productionCapacity: 15,
  landTenure: 'Thuê lại',
  leaseExpiresOn: '2027-12-31',
  isActive: true,
  version: '3',
};

describe('mapPlot — hình dạng theo spec nghiệp vụ vuon-ao-chuong', () => {
  it('giữ mã do hệ thống cấp, cờ không còn trong danh mục và các trường quyền sở hữu', () => {
    expect(mapPlot(DTO)).toMatchObject({
      code: 'NH-0001.001',
      status: 'active',
      areaHa: 1.9,
      productionCapacity: 15,
      landTenure: 'Thuê lại',
      leaseExpiresOn: '2027-12-31',
      address: { inCatalog: false },
      createdAt: null,
    });
  });
});

describe('toPlotPayload', () => {
  it('không mang mã vườn; hình thức sở hữu trống thành null; địa chỉ chỉ mang mã', () => {
    const p = toPlotPayload({
      householdId: 'h1',
      name: ' Vườn A ',
      areaHa: 2,
      productionAreaHa: null,
      productionCapacity: null,
      address: { provinceCode: '80', wardCode: '28165', addressDetail: '' },
      landTenure: '  ',
      leaseExpiresOn: null,
      isActive: true,
    });
    expect(p).toMatchObject({
      householdId: 'h1',
      name: 'Vườn A',
      areaHa: 2,
      landTenure: null,
      addressDetail: null,
    });
    expect('code' in p).toBe(false);
  });
});

describe('PlotsService', () => {
  let service: PlotsService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideZonelessChangeDetection(),
        provideHttpClient(),
        provideHttpClientTesting(),
      ],
    });
    service = TestBed.inject(PlotsService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpMock.verify());

  it('list() lọc theo nông hộ và nhóm bằng tham số rời', () => {
    service
      .list({ page: 1, pageSize: 20, filters: { householdId: 'h1', productionGroupId: 'g1' } })
      .subscribe();
    const req = httpMock.expectOne((r) => r.url === '/nong-nghiep/plots');
    expect(req.request.params.get('householdId')).toBe('h1');
    expect(req.request.params.get('productionGroupId')).toBe('g1');
    req.flush(ok({ items: [DTO], page: 1, pageSize: 20, totalCount: 1 }));
  });

  it('setActive(): đọc bản mới nhất rồi PUT đủ thân với isActive đổi', () => {
    service.setActive('p1', false).subscribe();
    httpMock.expectOne('/nong-nghiep/plots/p1').flush(ok(DTO));
    const put = httpMock.expectOne((r) => r.method === 'PUT');
    expect(put.request.body as PlotPayload).toMatchObject({
      isActive: false,
      version: '3',
      householdId: 'h1',
      areaHa: 1.9,
    });
    put.flush(ok(null));
  });

  it('create và delete đi cùng đường dẫn tài nguyên', () => {
    service
      .create({
        householdId: 'h1',
        name: 'A',
        areaHa: 1,
        productionAreaHa: null,
        productionCapacity: null,
        provinceCode: '80',
        wardCode: '1',
        addressDetail: null,
        landTenure: null,
        leaseExpiresOn: null,
        isActive: true,
      })
      .subscribe();
    const post = httpMock.expectOne('/nong-nghiep/plots');
    expect(post.request.method).toBe('POST');
    post.flush(ok({ id: 'p2' }));
    service.delete('p1').subscribe();
    const del = httpMock.expectOne('/nong-nghiep/plots/p1');
    expect(del.request.method).toBe('DELETE');
    del.flush(ok(null));
  });
});
