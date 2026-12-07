import { HttpHeaders, provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import { CO_TAC_DUNG_PHU, MAN_TU_HIEN_LOI } from '../../../../../core/http/api-result.model';
import { CatalogApiService } from './catalog-api.service';

const ok = (data: unknown): object => ({ success: true, data, error: null, traceId: 't' });

describe('CatalogApiService — năm endpoint CRUD, xuất và nhập dùng chung theo khoá tài nguyên (card catalog.md)', () => {
  let service: CatalogApiService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideZonelessChangeDetection(),
        provideHttpClient(),
        provideHttpClientTesting(),
      ],
    });
    service = TestBed.inject(CatalogApiService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpMock.verify());

  it('list(): GET <tài-nguyên> với tham số danh sách và bộ lọc rời, bóc envelope, map từng dòng; KHÔNG mang cờ tự hiện lỗi', () => {
    let kq: unknown;
    service
      .list<{ id: string }, string>(
        'crop-species',
        {
          page: 2,
          pageSize: 50,
          sortBy: 'name',
          searchText: 'lua',
          filters: { cropGroupId: 'g1' },
        },
        (d) => d.id,
      )
      .subscribe((d) => (kq = d));

    const req = httpMock.expectOne((r) => r.url === '/nong-nghiep/crop-species');
    expect(req.request.method).toBe('GET');
    expect(req.request.params.get('cropGroupId')).toBe('g1');
    expect(req.request.params.get('page')).toBe('2');
    expect(req.request.params.get('sortBy')).toBe('name');
    expect(req.request.context.get(MAN_TU_HIEN_LOI)).toBe(false);
    req.flush(ok({ items: [{ id: 'a' }], page: 2, pageSize: 50, totalCount: 51 }));

    expect(kq).toEqual({ items: ['a'], page: 2, pageSize: 50, totalCount: 51 });
  });

  it('get(): GET <tài-nguyên>/<id> rồi map; lỗi đi đường chung của interceptor (không cờ)', () => {
    let kq: unknown;
    service
      .get<{ id: string }, string>('crop-groups', 'x1', (d) => d.id)
      .subscribe((d) => (kq = d));

    const req = httpMock.expectOne('/nong-nghiep/crop-groups/x1');
    expect(req.request.context.get(MAN_TU_HIEN_LOI)).toBe(false);
    req.flush(ok({ id: 'x1' }));
    expect(kq).toBe('x1');
  });

  it('create(): POST thân đúng như truyền, mang cờ tự hiện lỗi, trả data (id hay ids)', () => {
    let kq: unknown;
    service.create('agri-products', { cropSpeciesId: 's', items: [] }).subscribe((d) => (kq = d));

    const req = httpMock.expectOne('/nong-nghiep/agri-products');
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual({ cropSpeciesId: 's', items: [] });
    expect(req.request.context.get(MAN_TU_HIEN_LOI)).toBe(true);
    req.flush(ok({ ids: ['1', '2'] }));
    expect(kq).toEqual({ ids: ['1', '2'] });
  });

  it('update(): PUT <tài-nguyên>/<id> mang version trong thân, cờ tự hiện lỗi, data null', () => {
    let xong = false;
    service
      .update('crop-groups', 'x1', { name: 'A', version: 'v1' })
      .subscribe(() => (xong = true));

    const req = httpMock.expectOne('/nong-nghiep/crop-groups/x1');
    expect(req.request.method).toBe('PUT');
    expect(req.request.body).toEqual({ name: 'A', version: 'v1' });
    expect(req.request.context.get(MAN_TU_HIEN_LOI)).toBe(true);
    req.flush(ok(null));
    expect(xong).toBe(true);
  });

  it('delete(): DELETE <tài-nguyên>/<id> không thân, mang cờ tự hiện lỗi', () => {
    let xong = false;
    service.delete('crop-varieties', 'x1').subscribe(() => (xong = true));

    const req = httpMock.expectOne('/nong-nghiep/crop-varieties/x1');
    expect(req.request.method).toBe('DELETE');
    expect(req.request.context.get(MAN_TU_HIEN_LOI)).toBe(true);
    req.flush(ok(null));
    expect(xong).toBe(true);
  });

  it('export(): GET <tài-nguyên>/export theo cùng tìm, lọc, sắp xếp, cộng format=xlsx, KHÔNG page/pageSize; blob; có dấu tác dụng phụ để gắn CSRF', () => {
    service
      .export('crop-species', {
        searchText: 'lua',
        sortBy: 'code',
        sortDescending: true,
        filters: { cropGroupId: 'g1', isActive: '' },
      })
      .subscribe();

    const req = httpMock.expectOne((r) => r.url === '/nong-nghiep/crop-species/export');
    expect(req.request.method).toBe('GET');
    expect(req.request.responseType).toBe('blob');
    expect(req.request.params.get('format')).toBe('xlsx');
    expect(req.request.params.get('cropGroupId')).toBe('g1');
    expect(req.request.params.get('searchText')).toBe('lua');
    expect(req.request.params.get('sortDescending')).toBe('true');
    expect(req.request.params.has('isActive')).toBe(false);
    expect(req.request.params.has('page')).toBe(false);
    expect(req.request.context.get(CO_TAC_DUNG_PHU)).toBe(true);
    req.flush(new Blob(['x']), {
      headers: new HttpHeaders({ 'Content-Type': 'application/octet-stream' }),
    });
  });
});
