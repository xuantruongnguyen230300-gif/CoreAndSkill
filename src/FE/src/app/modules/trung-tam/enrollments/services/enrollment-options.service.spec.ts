import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import { MAN_TU_HIEN_LOI } from '../../../../core/http/api-result.model';
import { EnrollmentOptionsService } from './enrollment-options.service';

const ok = (data: unknown): object => ({ success: true, data, error: null, traceId: 't' });

describe('EnrollmentOptionsService', () => {
  let service: EnrollmentOptionsService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideZonelessChangeDetection(),
        provideHttpClient(),
        provideHttpClientTesting(),
      ],
    });
    service = TestBed.inject(EnrollmentOptionsService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpMock.verify());

  it('students() đọc mảng trần học sinh Đang học theo chữ gõ, có giới hạn, mang cờ tự hiện lỗi', () => {
    let list: unknown;
    service.students('an').subscribe((l) => (list = l));
    const req = httpMock.expectOne((r) => r.url === '/trung-tam/enrollments/student-options');
    expect(req.request.params.get('searchText')).toBe('an');
    expect(req.request.params.get('limit')).toBe('20');
    expect(req.request.context.get(MAN_TU_HIEN_LOI)).toBe(true);
    req.flush(
      ok([{ id: 's1', fullName: 'Nguyễn Văn An', birthDate: '2015-03-12', schoolClass: '9A2' }]),
    );
    expect(list).toStrictEqual([
      { id: 's1', fullName: 'Nguyễn Văn An', birthDate: '2015-03-12', schoolClass: '9A2' },
    ]);
  });

  it('allStudents() dùng danh sách Học sinh (mọi trạng thái), một trang theo họ tên', () => {
    let list: unknown;
    service.allStudents('an').subscribe((l) => (list = l));
    const req = httpMock.expectOne((r) => r.url === '/trung-tam/students');
    expect(req.request.params.get('searchText')).toBe('an');
    expect(req.request.params.get('sortBy')).toBe('fullName');
    expect(req.request.params.get('pageSize')).toBe('20');
    expect(req.request.context.get(MAN_TU_HIEN_LOI)).toBe(true);
    req.flush(
      ok({
        items: [
          {
            id: 's2',
            fullName: 'Lê Thị Bình',
            birthDate: null,
            schoolClass: null,
            status: 'left',
            version: 'v',
          },
        ],
        page: 1,
        pageSize: 20,
        totalCount: 1,
      }),
    );
    expect(list).toStrictEqual([
      { id: 's2', fullName: 'Lê Thị Bình', birthDate: null, schoolClass: null },
    ]);
  });

  it('classes() đọc đúng một trang cỡ lớn theo tên, chỉ giữ id, tên lớp và môn', () => {
    let list: unknown;
    service.classes().subscribe((l) => (list = l));
    const req = httpMock.expectOne((r) => r.url === '/trung-tam/classes');
    expect(req.request.params.get('pageSize')).toBe('200');
    expect(req.request.params.get('sortBy')).toBe('name');
    expect(req.request.context.get(MAN_TU_HIEN_LOI)).toBe(true);
    req.flush(
      ok({
        items: [{ id: 'c1', name: 'Toán 9A', subjectName: 'Toán', teacherName: null }],
        page: 1,
        pageSize: 200,
        totalCount: 1,
      }),
    );
    expect(list).toStrictEqual([{ id: 'c1', name: 'Toán 9A', subjectName: 'Toán' }]);
  });
});
