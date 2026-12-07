import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import type { ProductionGroupDto, ProductionGroupPayload } from '../models/production-group.dto';
import { mapProductionGroup, toProductionGroupPayload } from './production-groups.mapper';
import { ProductionGroupsService } from './production-groups.service';

const ok = (data: unknown): object => ({ success: true, data, error: null, traceId: 't' });

const DTO: ProductionGroupDto = {
  id: 'g1',
  code: 'NSX-PL06',
  name: 'Nhóm SX Rau tía tô',
  field: 'CROP',
  standard: 'VIETGAP',
  cropSpeciesId: 's1',
  cropSpeciesName: 'Tía tô',
  mainProductId: 'p1',
  mainProductName: 'Tía tô tươi',
  plantingAreaCode: null,
  isPublic: true,
  isActive: true,
  address: {
    provinceCode: '80',
    provinceName: 'Tỉnh Tây Ninh',
    wardCode: '28165',
    wardName: 'Xã Phước Lý',
    detail: 'Ấp Trong',
    inCatalog: true,
  },
  longitude: 106.1,
  latitude: 11.3,
  householdCount: 5,
  totalAreaHa: 5.7,
  productionCapacity: 15,
  version: '7',
};

describe('mapProductionGroup — hình dạng theo spec nghiệp vụ nhom-san-xuat', () => {
  it('giữ ba số tính ra của máy chủ; lĩnh vực hạ chữ thường; trạng thái theo isActive', () => {
    expect(mapProductionGroup(DTO)).toMatchObject({
      id: 'g1',
      field: 'crop',
      standard: 'VIETGAP',
      status: 'active',
      householdCount: 5,
      totalAreaHa: 5.7,
      productionCapacity: 15,
      address: { wardName: 'Xã Phước Lý' },
    });
    expect(mapProductionGroup({ ...DTO, isActive: false, productionCapacity: null })).toMatchObject(
      { status: 'inactive', productionCapacity: null },
    );
  });
});

describe('toProductionGroupPayload', () => {
  const form = {
    code: ' NSX-PL20 ',
    name: ' Nhóm SX Rau mầm ',
    standard: 'VIETGAP',
    cropSpeciesId: 's1',
    mainProductId: 'p1',
    plantingAreaCode: '   ',
    isPublic: false,
    isActive: true,
    address: { provinceCode: '80', wardCode: '28165', addressDetail: ' Ấp Trong ' },
    longitude: 106.1,
    latitude: 11.3,
  };

  it('cắt khoảng trắng, mã số vùng trồng trống thành null, địa chỉ chỉ mang mã', () => {
    const p = toProductionGroupPayload(form);
    expect(p).toMatchObject({
      code: 'NSX-PL20',
      name: 'Nhóm SX Rau mầm',
      field: 'CROP',
      plantingAreaCode: null,
      isPublic: false,
      provinceCode: '80',
      wardCode: '28165',
      addressDetail: 'Ấp Trong',
      longitude: 106.1,
      latitude: 11.3,
    });
    expect('version' in p).toBe(false);
    expect('provinceName' in p).toBe(false);
  });

  it('thân PUT mang version', () => {
    expect(toProductionGroupPayload(form, '9').version).toBe('9');
  });
});

describe('ProductionGroupsService', () => {
  let service: ProductionGroupsService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideZonelessChangeDetection(),
        provideHttpClient(),
        provideHttpClientTesting(),
      ],
    });
    service = TestBed.inject(ProductionGroupsService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpMock.verify());

  it('list() và get() đọc `nong-nghiep/production-groups` và map bản ghi', () => {
    let trang: { items: { field: string }[] } | undefined;
    let mot: { id: string } | undefined;
    service.list({ page: 1, pageSize: 20 }).subscribe((d) => (trang = d as never));
    httpMock
      .expectOne((r) => r.url === '/nong-nghiep/production-groups')
      .flush(ok({ items: [DTO], page: 1, pageSize: 20, totalCount: 1 }));
    service.get('g1').subscribe((d) => (mot = d));
    httpMock.expectOne('/nong-nghiep/production-groups/g1').flush(ok(DTO));
    expect(trang?.items[0].field).toBe('crop');
    expect(mot?.id).toBe('g1');
  });

  it('ghi và xoá đi cùng đường dẫn tài nguyên', () => {
    const payload = toProductionGroupPayload({
      code: 'A',
      name: 'B',
      standard: 'VIETGAP',
      cropSpeciesId: 's',
      mainProductId: null,
      plantingAreaCode: '',
      isPublic: true,
      isActive: true,
      address: { provinceCode: '80', wardCode: '1', addressDetail: '' },
      longitude: 1,
      latitude: 1,
    });
    service.create(payload).subscribe();
    const post = httpMock.expectOne('/nong-nghiep/production-groups');
    expect(post.request.method).toBe('POST');
    post.flush(ok({ id: 'g2' }));
    service.update('g1', payload).subscribe();
    const put = httpMock.expectOne('/nong-nghiep/production-groups/g1');
    expect(put.request.method).toBe('PUT');
    put.flush(ok(null));
    service.delete('g1').subscribe();
    const del = httpMock.expectOne('/nong-nghiep/production-groups/g1');
    expect(del.request.method).toBe('DELETE');
    del.flush(ok(null));
  });

  it('setActive(): đọc bản mới nhất rồi PUT đủ thân với isActive đổi và version vừa đọc', () => {
    service.setActive('g1', false).subscribe();
    httpMock.expectOne('/nong-nghiep/production-groups/g1').flush(ok(DTO));
    const put = httpMock.expectOne(
      (r) => r.method === 'PUT' && r.url === '/nong-nghiep/production-groups/g1',
    );
    const body = put.request.body as ProductionGroupPayload;
    expect(body.isActive).toBe(false);
    expect(body.version).toBe('7');
    expect(body.code).toBe('NSX-PL06');
    expect(body.wardCode).toBe('28165');
    put.flush(ok(null));
  });
});
