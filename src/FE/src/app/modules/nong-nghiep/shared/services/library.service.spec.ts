import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import { MAN_TU_HIEN_LOI } from '../../../../core/http/api-result.model';
import type { LibraryQuery } from '../models/library.model';
import { toLibraryParams } from './library.mapper';
import { LibraryService } from './library.service';

const ok = (data: unknown): object => ({ success: true, data, error: null, traceId: 't' });

const QUERY: LibraryQuery = { search: '', added: false, filters: {}, page: 1, pageSize: 200 };

describe('toLibraryParams — tham số dây của card library.md §1', () => {
  it('luôn gửi added, page, pageSize; search rỗng và bộ lọc rỗng không lên dây', () => {
    expect(toLibraryParams(QUERY)).toStrictEqual({ added: 'false', page: '1', pageSize: '200' });
  });

  it('search được cắt khoảng trắng; bộ lọc riêng đi nguyên tên tham số của card', () => {
    expect(
      toLibraryParams({
        ...QUERY,
        search: '  toan ',
        added: true,
        filters: { cropGroupId: 'g1', empty: '' },
      }),
    ).toStrictEqual({
      added: 'true',
      page: '1',
      pageSize: '200',
      search: 'toan',
      cropGroupId: 'g1',
    });
  });
});

describe('LibraryService — hai endpoint dùng chung theo khoá tài nguyên', () => {
  let service: LibraryService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideZonelessChangeDetection(),
        provideHttpClient(),
        provideHttpClientTesting(),
      ],
    });
    service = TestBed.inject(LibraryService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpMock.verify());

  it('list() GET <tài-nguyên>/library với tham số, bóc envelope, map bản mẫu, mang cờ tự hiện lỗi', () => {
    let kq: unknown;
    service.list('crop-species', { ...QUERY, search: 'lua' }).subscribe((d) => (kq = d));

    const req = httpMock.expectOne((r) => r.url === '/nong-nghiep/crop-species/library');
    expect(req.request.method).toBe('GET');
    expect(req.request.params.get('added')).toBe('false');
    expect(req.request.params.get('search')).toBe('lua');
    expect(req.request.params.get('pageSize')).toBe('200');
    expect(req.request.context.get(MAN_TU_HIEN_LOI)).toBe(true);
    req.flush(
      ok({
        items: [
          {
            key: 'crop-species/lua-nuoc',
            code: 'LUA',
            name: 'Lúa nước',
            fields: { cropGroupName: 'Cây lương thực' },
            added: false,
          },
        ],
        page: 1,
        pageSize: 200,
        totalCount: 1,
      }),
    );

    expect(kq).toStrictEqual({
      items: [
        {
          key: 'crop-species/lua-nuoc',
          code: 'LUA',
          name: 'Lúa nước',
          fields: { cropGroupName: 'Cây lương thực' },
          added: false,
        },
      ],
      page: 1,
      pageSize: 200,
      totalCount: 1,
    });
  });

  it('copy() POST <tài-nguyên>/library/copy với { keys }, trả số bản đã thêm và id, mang cờ tự hiện lỗi', () => {
    let kq: unknown;
    service.copy('crop-groups', ['crop-groups/a', 'crop-groups/b']).subscribe((d) => (kq = d));

    const req = httpMock.expectOne('/nong-nghiep/crop-groups/library/copy');
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toStrictEqual({ keys: ['crop-groups/a', 'crop-groups/b'] });
    expect(req.request.context.get(MAN_TU_HIEN_LOI)).toBe(true);
    req.flush(
      ok({
        addedCount: 2,
        items: [
          { key: 'crop-groups/a', id: 'i1' },
          { key: 'crop-groups/b', id: 'i2' },
        ],
      }),
    );

    expect(kq).toStrictEqual({
      addedCount: 2,
      items: [
        { key: 'crop-groups/a', id: 'i1' },
        { key: 'crop-groups/b', id: 'i2' },
      ],
    });
  });
});
