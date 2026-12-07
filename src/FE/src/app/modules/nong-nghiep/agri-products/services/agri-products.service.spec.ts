import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { TranslateService } from '@ngx-translate/core';

import { AGRI_PRODUCT_IMPORT_FIELDS } from '../models/agri-product-import';
import type { AgriProductDto } from '../models/agri-product.dto';
import { mapAgriProduct } from './agri-products.mapper';
import { AgriProductsService } from './agri-products.service';

const ok = (data: unknown): object => ({ success: true, data, error: null, traceId: 't' });

const DTO: AgriProductDto = {
  id: 'p1',
  code: 'TT00070-01',
  name: 'Tía tô tươi',
  unit: 'kg',
  cropSpeciesId: 's1',
  cropSpeciesCode: '00221',
  cropSpeciesName: 'Tía tô',
  cropSpeciesIsActive: true,
  cropGroupId: 'g1',
  cropGroupCode: 'TT01.02',
  cropGroupName: 'Cây rau',
  cropGroupIsActive: true,
  field: 'CROP',
  isActive: true,
  source: 'INHERITED',
  libraryKey: 'agri-product.tt00070-01',
  createdAt: null,
  createdBy: null,
  updatedAt: null,
  updatedBy: null,
  version: 'v1',
};

describe('mapAgriProduct — card agri-products.md §1', () => {
  it('loài và nhóm đọc ghép đi cùng bản ghi; lĩnh vực hạ chữ thường', () => {
    expect(mapAgriProduct(DTO)).toMatchObject({
      unit: 'kg',
      cropSpeciesId: 's1',
      cropSpeciesName: 'Tía tô',
      cropGroupId: 'g1',
      cropGroupName: 'Cây rau',
      field: 'crop',
      source: 'inherited',
    });
  });
});

describe('AGRI_PRODUCT_IMPORT_FIELDS — cột tệp nhập (K11, card §7)', () => {
  it('mã loài, mã sản phẩm, tên, đơn vị tính — đều bắt buộc; nhóm suy từ loài nên không có cột', () => {
    expect(AGRI_PRODUCT_IMPORT_FIELDS.map((f) => f.key)).toEqual([
      'cropSpeciesCode',
      'code',
      'name',
      'unit',
    ]);
    expect(AGRI_PRODUCT_IMPORT_FIELDS.every((f) => f.required)).toBe(true);
  });
});

describe('AgriProductsService', () => {
  let service: AgriProductsService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideZonelessChangeDetection(),
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: TranslateService, useValue: { instant: (k: string) => k, currentLang: 'vi' } },
      ],
    });
    service = TestBed.inject(AgriProductsService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpMock.verify());

  it('create(): gửi nhiều dòng một lần ({ cropSpeciesId, items }) và trả { ids }', () => {
    let kq: unknown;
    service
      .create({ cropSpeciesId: 's1', items: [{ code: 'A', name: 'a', unit: 'kg' }] })
      .subscribe((d) => (kq = d));
    const req = httpMock.expectOne('/nong-nghiep/agri-products');
    expect(req.request.body).toEqual({
      cropSpeciesId: 's1',
      items: [{ code: 'A', name: 'a', unit: 'kg' }],
    });
    req.flush(ok({ ids: ['p1'] }));
    expect(kq).toEqual({ ids: ['p1'] });
  });

  it('list() map bản ghi; importSource() có hai hàm của luồng chung', () => {
    let trang: { items: { cropGroupName: string }[] } | undefined;
    service.list({ page: 1, pageSize: 20 }).subscribe((d) => (trang = d as never));
    httpMock
      .expectOne((r) => r.url === '/nong-nghiep/agri-products')
      .flush(ok({ items: [DTO], page: 1, pageSize: 20, totalCount: 1 }));
    expect(trang?.items[0].cropGroupName).toBe('Cây rau');
    expect(typeof service.importSource(TestBed.inject(TranslateService)).execute).toBe('function');
  });
});
