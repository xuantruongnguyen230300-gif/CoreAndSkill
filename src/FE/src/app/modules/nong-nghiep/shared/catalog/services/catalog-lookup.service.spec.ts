import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import { MAN_TU_HIEN_LOI } from '../../../../../core/http/api-result.model';
import { mapCatalogParent } from './catalog-lookup.mapper';
import { CatalogLookupService } from './catalog-lookup.service';

const ok = (data: unknown): object => ({ success: true, data, error: null, traceId: 't' });

describe('mapCatalogParent', () => {
  it('isActive của dây thành active; cropGroupId vắng thành null', () => {
    expect(mapCatalogParent({ id: 'a', code: 'A', name: 'Nhóm', isActive: false })).toEqual({
      id: 'a',
      code: 'A',
      name: 'Nhóm',
      active: false,
      cropGroupId: null,
    });
    expect(
      mapCatalogParent({ id: 'b', code: 'B', name: 'Loài', isActive: true, cropGroupId: 'g' })
        .cropGroupId,
    ).toBe('g');
  });
});

describe('CatalogLookupService — nguồn của ô chọn nhóm, loài (K7)', () => {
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

  it('cropGroups(): đọc chính endpoint danh sách của nhóm, một trang tối đa 200 mục xếp theo tên, cả bản ngừng hoạt động; mang cờ tự hiện lỗi', () => {
    let kq: unknown;
    service.cropGroups().subscribe((d) => (kq = d));

    const req = httpMock.expectOne((r) => r.url === '/nong-nghiep/crop-groups');
    expect(req.request.params.get('pageSize')).toBe('200');
    expect(req.request.params.get('sortBy')).toBe('name');
    expect(req.request.params.has('isActive')).toBe(false);
    expect(req.request.context.get(MAN_TU_HIEN_LOI)).toBe(true);
    req.flush(
      ok({
        items: [{ id: 'g1', code: 'TT', name: 'Cây rau', isActive: true }],
        page: 1,
        pageSize: 200,
        totalCount: 1,
      }),
    );
    expect(kq).toEqual([
      { id: 'g1', code: 'TT', name: 'Cây rau', active: true, cropGroupId: null },
    ]);
  });

  it('cropSpecies(): đọc endpoint loài; mỗi dòng mang cropGroupId để lọc loài theo nhóm', () => {
    let kq: unknown;
    service.cropSpecies().subscribe((d) => (kq = d));

    httpMock
      .expectOne((r) => r.url === '/nong-nghiep/crop-species')
      .flush(
        ok({
          items: [{ id: 's1', code: 'L', name: 'Lúa', isActive: true, cropGroupId: 'g1' }],
          page: 1,
          pageSize: 200,
          totalCount: 1,
        }),
      );
    expect(kq).toEqual([{ id: 's1', code: 'L', name: 'Lúa', active: true, cropGroupId: 'g1' }]);
  });
});
