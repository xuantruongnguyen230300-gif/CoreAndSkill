import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import { LookupOptionsService, mapLookupItem } from './lookup-options.service';

const ok = (data: unknown): object => ({ success: true, data, error: null, traceId: 't' });

describe('LookupOptionsService', () => {
  let service: LookupOptionsService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideZonelessChangeDetection(),
        provideHttpClient(),
        provideHttpClientTesting(),
      ],
    });
    service = TestBed.inject(LookupOptionsService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpMock.verify());

  it('items() đọc danh sách của tài nguyên, 200 mục theo tên, kèm bộ lọc, và map ra mục chọn', () => {
    let items: unknown;
    service
      .items('agri-products', { cropSpeciesId: 's1', isActive: 'true' })
      .subscribe((i) => (items = i));
    const req = httpMock.expectOne((r) => r.url === '/nong-nghiep/agri-products');
    expect(req.request.params.get('pageSize')).toBe('200');
    expect(req.request.params.get('sortBy')).toBe('name');
    expect(req.request.params.get('cropSpeciesId')).toBe('s1');
    expect(req.request.params.get('isActive')).toBe('true');
    req.flush(
      ok({
        items: [{ id: 'p1', code: 'TT', name: 'Tía tô tươi', isActive: false }],
        page: 1,
        pageSize: 200,
        totalCount: 1,
      }),
    );
    expect(items).toEqual([{ id: 'p1', code: 'TT', name: 'Tía tô tươi', active: false }]);
  });
});

describe('mapLookupItem', () => {
  it('thiếu isActive coi như Hoạt động; thiếu mã thành chữ rỗng', () => {
    expect(mapLookupItem({ id: 'a', name: 'A' })).toEqual({
      id: 'a',
      code: '',
      name: 'A',
      active: true,
    });
  });
});
