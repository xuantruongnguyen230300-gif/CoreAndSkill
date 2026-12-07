import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import { MAN_TU_HIEN_LOI } from '../../../../core/http/api-result.model';
import type { EnrollmentDto } from '../models/enrollment.dto';
import { EnrollmentsService } from './enrollments.service';

const DTO: EnrollmentDto = {
  id: 'e1',
  studentId: 's1',
  studentName: 'Nguyễn Văn An',
  classId: 'c1',
  className: 'Toán 9A',
  startDate: '2026-09-15',
  endDate: null,
  note: null,
  status: 'open',
  createdAt: '2026-11-21T03:12:44.000Z',
  version: 'v-1',
};

const ok = (data: unknown): object => ({ success: true, data, error: null, traceId: 't' });

describe('EnrollmentsService', () => {
  let service: EnrollmentsService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideZonelessChangeDetection(),
        provideHttpClient(),
        provideHttpClientTesting(),
      ],
    });
    service = TestBed.inject(EnrollmentsService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpMock.verify());

  it('list() trải bộ lọc thành tham số rời, ánh xạ dòng và bỏ createdAt; KHÔNG mang cờ tự hiện lỗi', () => {
    let page: unknown;
    service
      .list({
        page: 2,
        pageSize: 20,
        sortBy: 'className',
        sortDescending: false,
        searchText: 'toán',
        filters: { classId: 'c1', studentId: 's1' },
      })
      .subscribe((p) => (page = p));

    const req = httpMock.expectOne((r) => r.url === '/trung-tam/enrollments');
    expect(req.request.method).toBe('GET');
    expect(req.request.params.get('classId')).toBe('c1');
    expect(req.request.params.get('studentId')).toBe('s1');
    expect(req.request.params.get('searchText')).toBe('toán');
    expect(req.request.params.get('sortBy')).toBe('className');
    expect(req.request.context.get(MAN_TU_HIEN_LOI)).toBe(false);
    req.flush(ok({ items: [DTO], page: 2, pageSize: 20, totalCount: 21 }));

    expect(page).toStrictEqual({
      items: [
        {
          id: 'e1',
          studentId: 's1',
          studentName: 'Nguyễn Văn An',
          classId: 'c1',
          className: 'Toán 9A',
          startDate: '2026-09-15',
          endDate: null,
          note: null,
          status: 'open',
          version: 'v-1',
        },
      ],
      page: 2,
      pageSize: 20,
      totalCount: 21,
    });
  });

  it('list() khi URL chưa chọn cột sắp xếp: gửi ngày vào giảm dần — thứ tự mặc định của màn', () => {
    service.list({ page: 1, pageSize: 20 }).subscribe();
    const req = httpMock.expectOne((r) => r.url === '/trung-tam/enrollments');
    expect(req.request.params.get('sortBy')).toBe('startDate');
    expect(req.request.params.get('sortDescending')).toBe('true');
    req.flush(ok({ items: [], page: 1, pageSize: 20, totalCount: 0 }));
  });

  it('create() POST thân đúng, trả { id }, mang cờ tự hiện lỗi', () => {
    let created: unknown;
    service
      .create({ studentId: 's1', classId: 'c1', startDate: '2026-09-15' })
      .subscribe((c) => (created = c));
    const req = httpMock.expectOne('/trung-tam/enrollments');
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toStrictEqual({
      studentId: 's1',
      classId: 'c1',
      startDate: '2026-09-15',
    });
    expect(req.request.context.get(MAN_TU_HIEN_LOI)).toBe(true);
    req.flush(ok({ id: 'new' }));
    expect(created).toStrictEqual({ id: 'new' });
  });

  it('update() PUT kèm version tới đúng id, mang cờ tự hiện lỗi', () => {
    let done = false;
    service
      .update('e1', { startDate: '2026-09-15', endDate: '2026-12-31', note: null, version: 'v-1' })
      .subscribe(() => (done = true));
    const req = httpMock.expectOne('/trung-tam/enrollments/e1');
    expect(req.request.method).toBe('PUT');
    expect(req.request.body).toStrictEqual({
      startDate: '2026-09-15',
      endDate: '2026-12-31',
      note: null,
      version: 'v-1',
    });
    expect(req.request.context.get(MAN_TU_HIEN_LOI)).toBe(true);
    req.flush(ok(null));
    expect(done).toBe(true);
  });

  it('delete() gọi DELETE tới đúng id, mang cờ tự hiện lỗi', () => {
    let done = false;
    service.delete('e1').subscribe(() => (done = true));
    const req = httpMock.expectOne('/trung-tam/enrollments/e1');
    expect(req.request.method).toBe('DELETE');
    expect(req.request.context.get(MAN_TU_HIEN_LOI)).toBe(true);
    req.flush(ok(null));
    expect(done).toBe(true);
  });
});
