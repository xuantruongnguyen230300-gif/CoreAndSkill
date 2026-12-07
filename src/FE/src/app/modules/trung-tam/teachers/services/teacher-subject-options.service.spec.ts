import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import { MAN_TU_HIEN_LOI } from '../../../../core/http/api-result.model';
import { TeacherSubjectOptionsService } from './teacher-subject-options.service';

const ok = (data: unknown): object => ({ success: true, data, error: null, traceId: 't' });

describe('TeacherSubjectOptionsService', () => {
  let service: TeacherSubjectOptionsService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideZonelessChangeDetection(),
        provideHttpClient(),
        provideHttpClientTesting(),
      ],
    });
    service = TestBed.inject(TeacherSubjectOptionsService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpMock.verify());

  it('list() xin một trang 200 môn theo tên, giữ id và tên, mang cờ tự hiện lỗi', () => {
    let ketQua: unknown;
    service.list().subscribe((d) => (ketQua = d));

    const req = httpMock.expectOne((r) => r.url === '/trung-tam/subjects');
    expect(req.request.method).toBe('GET');
    expect(req.request.params.get('pageSize')).toBe('200');
    expect(req.request.params.get('sortBy')).toBe('name');
    expect(req.request.context.get(MAN_TU_HIEN_LOI)).toBe(true);
    req.flush(
      ok({
        items: [{ id: 's1', name: 'Toán', createdAt: null, version: 'v-1' }],
        page: 1,
        pageSize: 200,
        totalCount: 1,
      }),
    );

    expect(ketQua).toStrictEqual([{ id: 's1', name: 'Toán' }]);
  });
});
