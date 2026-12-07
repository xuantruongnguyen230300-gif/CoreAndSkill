import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import { MAN_TU_HIEN_LOI } from '../../../../core/http/api-result.model';
import { ClassOptionsService } from './class-options.service';

const ok = (data: unknown): object => ({ success: true, data, error: null, traceId: 't' });
const page = (items: object[]): object =>
  ok({ items, page: 1, pageSize: 200, totalCount: items.length });

describe('ClassOptionsService', () => {
  let service: ClassOptionsService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideZonelessChangeDetection(),
        provideHttpClient(),
        provideHttpClientTesting(),
      ],
    });
    service = TestBed.inject(ClassOptionsService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpMock.verify());

  it('subjects() lấy một trang cỡ lớn theo tên, chỉ giữ id và name, mang cờ tự hiện lỗi', () => {
    let items: unknown;
    service.subjects().subscribe((i) => (items = i));
    const req = httpMock.expectOne((r) => r.url === '/trung-tam/subjects');
    expect(req.request.params.get('pageSize')).toBe('200');
    expect(req.request.params.get('sortBy')).toBe('name');
    expect(req.request.context.get(MAN_TU_HIEN_LOI)).toBe(true);
    req.flush(page([{ id: 's1', name: 'Toán', version: 'v' }]));
    expect(items).toStrictEqual([{ id: 's1', name: 'Toán' }]);
  });

  it('teachers() chỉ lấy giáo viên Đang dạy (status=active) và sắp theo fullName (teachers.md §1)', () => {
    let items: unknown;
    service.teachers().subscribe((i) => (items = i));
    const req = httpMock.expectOne((r) => r.url === '/trung-tam/teachers');
    expect(req.request.params.get('status')).toBe('active');
    expect(req.request.params.get('sortBy')).toBe('fullName');
    expect(req.request.params.get('pageSize')).toBe('200');
    req.flush(page([{ id: 't1', fullName: 'Trần Văn Bình' }]));
    expect(items).toStrictEqual([{ id: 't1', name: 'Trần Văn Bình' }]);
  });

  it('teachers() map fullName sang name và bỏ các trường thừa của phần tử', () => {
    let items: unknown;
    service.teachers().subscribe((i) => (items = i));
    const req = httpMock.expectOne((r) => r.url === '/trung-tam/teachers');
    req.flush(page([{ id: 't1', fullName: 'Trần Văn Bình', phone: '0900000000', version: 'v' }]));
    expect(items).toStrictEqual([{ id: 't1', name: 'Trần Văn Bình' }]);
  });

  it('teachers() trả mảng rỗng khi chưa có giáo viên Đang dạy nào', () => {
    let items: unknown;
    service.teachers().subscribe((i) => (items = i));
    httpMock.expectOne((r) => r.url === '/trung-tam/teachers').flush(page([]));
    expect(items).toStrictEqual([]);
  });
});
