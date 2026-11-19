import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import { ApiFailureError, MAN_TU_HIEN_LOI } from '../http/api-result.model';
import { ListViewsService } from './list-views.service';

function envelope<T>(data: T) {
  return { success: true, data, error: null, traceId: 't' };
}

describe('ListViewsService (contracts/list-views.md)', () => {
  let service: ListViewsService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideZonelessChangeDetection(),
        provideHttpClient(),
        provideHttpClientTesting(),
      ],
    });
    service = TestBed.inject(ListViewsService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpMock.verify());

  it('load() — GET /core/list-views/{listKey}, bóc envelope, trả document nguyên văn', () => {
    const document = { views: [{ id: 'v-01' }], defaultId: 'standard' };
    let ketQua: unknown;
    service.load('core.users').subscribe((d) => (ketQua = d));

    const req = httpMock.expectOne('/core/list-views/core.users');
    expect(req.request.method).toBe('GET');
    req.flush(envelope({ listKey: 'core.users', document }));

    expect(ketQua).toEqual(document);
  });

  it('load() — chưa lưu gì: document null là 200, trả null', () => {
    let ketQua: unknown = 'chua-co';
    service.load('core.users').subscribe((d) => (ketQua = d));

    httpMock
      .expectOne('/core/list-views/core.users')
      .flush(envelope({ listKey: 'core.users', document: null }));

    expect(ketQua).toBeNull();
  });

  it('load() — tắt toast lỗi của đúng request này', () => {
    service.load('core.users').subscribe();

    const req = httpMock.expectOne('/core/list-views/core.users');
    expect(req.request.context.get(MAN_TU_HIEN_LOI)).toBe(true);
    req.flush(envelope({ listKey: 'core.users', document: null }));
  });

  it('load() — envelope success=false thì ném ApiFailureError', () => {
    let loi: unknown;
    service.load('core.users').subscribe({ error: (e: unknown) => (loi = e) });

    httpMock.expectOne('/core/list-views/core.users').flush({
      success: false,
      data: null,
      error: {
        code: 'CORE.VALIDATION.FAILED',
        type: 'Validation',
        message: 'm',
        messageParams: null,
        fieldErrors: null,
      },
      traceId: 't',
    });

    expect(loi).toBeInstanceOf(ApiFailureError);
  });

  it('save() — PUT thân { document }, tắt toast lỗi, hoàn tất không giá trị', () => {
    const document = { views: [], defaultId: null };
    let xong = false;
    let giaTri: unknown = 'x';
    service.save('core.users', document).subscribe({
      next: (v) => (giaTri = v),
      complete: () => (xong = true),
    });

    const req = httpMock.expectOne('/core/list-views/core.users');
    expect(req.request.method).toBe('PUT');
    expect(req.request.body).toEqual({ document });
    expect(req.request.context.get(MAN_TU_HIEN_LOI)).toBe(true);
    req.flush(envelope({ listKey: 'core.users', document }));

    expect(giaTri).toBeUndefined();
    expect(xong).toBe(true);
  });

  it('khoá danh sách được mã hoá trên đường dẫn', () => {
    service.load('a b').subscribe();
    httpMock
      .expectOne('/core/list-views/a%20b')
      .flush(envelope({ listKey: 'a b', document: null }));
  });
});
