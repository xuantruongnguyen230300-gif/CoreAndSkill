import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import { MAN_TU_HIEN_LOI } from '../../../../../core/http/api-result.model';
import type { CatalogParent } from '../../models/catalog.model';
import { mapCatalogParent } from './catalog-lookup.mapper';
import { CatalogLookupService } from './catalog-lookup.service';

const ok = (data: unknown): object => ({ success: true, data, error: null, traceId: 't' });
const trang = (items: object[]): object =>
  ok({ items, page: 1, pageSize: 200, totalCount: items.length });

describe('mapCatalogParent — trường phụ chỉ có khi dây có', () => {
  it('tác nhân mang nhóm; vật tư mang phân loại (mỗi tài nguyên một tên), đơn vị, doanh nghiệp', () => {
    expect(
      mapCatalogParent({
        id: 'a',
        code: 'A',
        name: 'Nấm',
        isActive: true,
        pathogenGroup: 'FUNGUS',
      }),
    ).toMatchObject({ pathogenGroup: 'FUNGUS' });
    const thuoc = mapCatalogParent({
      id: 'b',
      code: 'B',
      name: 'Thuốc',
      isActive: true,
      class: 'INSECTICIDE',
      unit: 'lit',
      supplierName: 'Công ty X',
    });
    expect(thuoc).toMatchObject({
      materialClass: 'INSECTICIDE',
      unit: 'lit',
      supplierName: 'Công ty X',
    });
    expect(
      mapCatalogParent({
        id: 'c',
        code: 'C',
        name: 'Hoạt chất',
        isActive: true,
        materialClass: 'FOLIAR',
      }).materialClass,
    ).toBe('FOLIAR');
    expect(
      mapCatalogParent({
        id: 'd',
        code: 'D',
        name: 'Máy',
        isActive: true,
        equipmentClass: 'EQUIPMENT_TOOL',
      }).materialClass,
    ).toBe('EQUIPMENT_TOOL');
    const giong = mapCatalogParent({ id: 'e', code: 'E', name: 'Giống', isActive: true });
    expect('materialClass' in giong).toBe(false);
    expect('unit' in giong).toBe(false);
  });
});

describe('CatalogLookupService — dịch bệnh, tác nhân, vị trí, vật tư của ngân hàng giá', () => {
  let service: CatalogLookupService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideZonelessChangeDetection(),
        provideHttpClient(),
        provideHttpClientTesting(),
      ],
    });
    service = TestBed.inject(CatalogLookupService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpMock.verify());

  it('diseases(): gọi endpoint thật `diseases` (không còn trả rỗng) với cờ tự hiện lỗi', () => {
    let kq: readonly CatalogParent[] = [];
    service.diseases().subscribe((d) => (kq = d));
    const req = httpMock.expectOne((r) => r.url === '/nong-nghiep/diseases');
    expect(req.request.params.get('pageSize')).toBe('200');
    expect(req.request.context.get(MAN_TU_HIEN_LOI)).toBe(true);
    req.flush(trang([{ id: 'd1', code: 'DB-1', name: 'Sâu tơ', isActive: true }]));
    expect(kq.map((p) => p.name)).toEqual(['Sâu tơ']);
  });

  it('pathogens(), diseaseLocations(): endpoint của chính tài nguyên; tác nhân mang nhóm', () => {
    let tn: readonly CatalogParent[] = [];
    service.pathogens().subscribe((d) => (tn = d));
    httpMock
      .expectOne((r) => r.url === '/nong-nghiep/pathogens')
      .flush(
        trang([{ id: 'p1', code: 'TN', name: 'Nấm', isActive: true, pathogenGroup: 'FUNGUS' }]),
      );
    expect(tn[0].pathogenGroup).toBe('FUNGUS');

    service.diseaseLocations().subscribe();
    httpMock.expectOne((r) => r.url === '/nong-nghiep/disease-locations').flush(trang([]));
  });

  it('materials(): gộp năm danh mục vật tư kèm nhóm; vật tư đã có giá đánh dấu priced', () => {
    let kq: readonly CatalogParent[] = [];
    service.materials().subscribe((d) => (kq = d));

    httpMock
      .expectOne((r) => r.url === '/nong-nghiep/crop-varieties')
      .flush(trang([{ id: 'v1', code: 'GCT', name: 'Giống', isActive: true, unit: 'kg' }]));
    httpMock
      .expectOne((r) => r.url === '/nong-nghiep/pesticides')
      .flush(
        trang([
          {
            id: 't1',
            code: 'T1',
            name: 'Thuốc',
            isActive: true,
            class: 'FUNGICIDE',
            unit: 'lit',
            supplierName: 'Công ty X',
          },
        ]),
      );
    httpMock
      .expectOne((r) => r.url === '/nong-nghiep/fertilizers')
      .flush(
        trang([
          { id: 'f1', code: 'PB', name: 'Phân', isActive: false, class: 'ORGANIC', unit: 'kg' },
        ]),
      );
    httpMock
      .expectOne((r) => r.url === '/nong-nghiep/active-ingredients')
      .flush(
        trang([
          { id: 'h1', code: 'HC', name: 'Hoạt chất', isActive: true, materialClass: 'FOLIAR' },
        ]),
      );
    httpMock
      .expectOne((r) => r.url === '/nong-nghiep/equipment')
      .flush(
        trang([
          {
            id: 'e1',
            code: 'TB',
            name: 'Máy',
            isActive: true,
            equipmentClass: 'EQUIPMENT_TOOL',
            unit: 'kg',
          },
        ]),
      );
    httpMock
      .expectOne((r) => r.url === '/nong-nghiep/price-bank')
      .flush(trang([{ materialId: 't1' }]));

    expect(kq.map((p) => [p.id, p.materialGroup])).toEqual([
      ['v1', 'CROP_VARIETY'],
      ['t1', 'PESTICIDE'],
      ['f1', 'FERTILIZER'],
      ['h1', 'ACTIVE_INGREDIENT'],
      ['e1', 'EQUIPMENT'],
    ]);
    expect(kq.find((p) => p.id === 't1')).toMatchObject({
      priced: true,
      materialClass: 'FUNGICIDE',
      unit: 'lit',
      supplierName: 'Công ty X',
    });
    expect(kq.find((p) => p.id === 'v1')?.priced).toBeUndefined();
  });

  it('materials(): một danh mục hỏng (thiếu quyền read) hay chưa đọc được bảng giá chỉ làm phần đó trống', () => {
    let kq: readonly CatalogParent[] | null = null;
    service.materials().subscribe((d) => (kq = d));
    const loi = { status: 403, statusText: 'Forbidden' };

    httpMock
      .expectOne((r) => r.url === '/nong-nghiep/crop-varieties')
      .flush(trang([{ id: 'v1', code: 'GCT', name: 'Giống', isActive: true }]));
    httpMock.expectOne((r) => r.url === '/nong-nghiep/pesticides').flush({}, loi);
    httpMock.expectOne((r) => r.url === '/nong-nghiep/fertilizers').flush(trang([]));
    httpMock.expectOne((r) => r.url === '/nong-nghiep/active-ingredients').flush(trang([]));
    httpMock.expectOne((r) => r.url === '/nong-nghiep/equipment').flush(trang([]));
    httpMock.expectOne((r) => r.url === '/nong-nghiep/price-bank').flush({}, loi);

    expect((kq as unknown as CatalogParent[]).map((p) => p.id)).toEqual(['v1']);
  });
});
