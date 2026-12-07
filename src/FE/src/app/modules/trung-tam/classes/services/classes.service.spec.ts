import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import { MAN_TU_HIEN_LOI } from '../../../../core/http/api-result.model';
import type { StudyClassDto } from '../models/class.dto';
import { ClassesService } from './classes.service';

const DTO: StudyClassDto = {
  id: 'c1',
  name: 'Toán 9A',
  subjectId: 's1',
  subjectName: 'Toán',
  teacherId: 't1',
  teacherName: 'Trần Văn Bình',
  teacherStatus: 'inactive',
  startDate: '2026-09-01',
  endDate: null,
  note: null,
  schedules: [
    { dayOfWeek: 5, startTime: '18:00', endTime: '19:30' },
    { dayOfWeek: 2, startTime: '18:00', endTime: '19:30' },
  ],
  createdAt: '2026-11-21T03:12:44.000Z',
  version: 'v-1',
};

const ok = (data: unknown): object => ({ success: true, data, error: null, traceId: 't' });

describe('ClassesService', () => {
  let service: ClassesService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideZonelessChangeDetection(),
        provideHttpClient(),
        provideHttpClientTesting(),
      ],
    });
    service = TestBed.inject(ClassesService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpMock.verify());

  it('list() gửi tên dây của truy vấn, map DTO → model (lịch sắp theo thứ, giáo viên nghỉ) và không mang cờ tự hiện lỗi', () => {
    let ketQua: { items: readonly unknown[] } | undefined;
    service
      .list({
        page: 1,
        pageSize: 20,
        sortBy: 'startDate',
        sortDescending: true,
        searchText: 'toan',
      })
      .subscribe((d) => (ketQua = d));

    const req = httpMock.expectOne((r) => r.url === '/trung-tam/classes');
    expect(req.request.method).toBe('GET');
    expect(req.request.params.get('sortBy')).toBe('startDate');
    expect(req.request.params.get('searchText')).toBe('toan');
    expect(req.request.context.get(MAN_TU_HIEN_LOI)).toBe(false);
    req.flush(ok({ items: [DTO], page: 1, pageSize: 20, totalCount: 1 }));

    expect(ketQua?.items[0]).toMatchObject({
      id: 'c1',
      teacherInactive: true,
      schedules: [
        { dayOfWeek: 2, startTime: '18:00', endTime: '19:30' },
        { dayOfWeek: 5, startTime: '18:00', endTime: '19:30' },
      ],
    });
  });

  it('get() đọc một lớp và mang cờ tự hiện lỗi (màn tự hiện "không tìm thấy")', () => {
    let name = '';
    service.get('c1').subscribe((c) => (name = c.name));
    const req = httpMock.expectOne('/trung-tam/classes/c1');
    expect(req.request.method).toBe('GET');
    expect(req.request.context.get(MAN_TU_HIEN_LOI)).toBe(true);
    req.flush(ok(DTO));
    expect(name).toBe('Toán 9A');
  });

  it('create() POST thân kèm lịch và học phí ban đầu, trả { id }', () => {
    let id: string | undefined;
    const body = {
      name: 'Toán 9A',
      subjectId: 's1',
      startDate: '2026-09-01',
      schedules: [{ dayOfWeek: 2, startTime: '18:00', endTime: '19:30' }],
      initialFee: 800000,
    };
    service.create(body).subscribe((d) => (id = d.id));

    const req = httpMock.expectOne('/trung-tam/classes');
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toStrictEqual(body);
    expect(req.request.context.get(MAN_TU_HIEN_LOI)).toBe(true);
    req.flush(ok({ id: 'new-1' }));
    expect(id).toBe('new-1');
  });

  it('update() PUT thay toàn bộ kèm version, không có học phí, nhận data null', () => {
    let xong = false;
    const body = {
      name: 'Toán 9A1',
      subjectId: 's1',
      teacherId: null,
      startDate: '2026-09-01',
      endDate: null,
      note: null,
      schedules: [],
      version: 'v-1',
    };
    service.update('c1', body).subscribe(() => (xong = true));

    const req = httpMock.expectOne('/trung-tam/classes/c1');
    expect(req.request.method).toBe('PUT');
    expect(req.request.body).toStrictEqual(body);
    expect(req.request.body).not.toHaveProperty('initialFee');
    req.flush(ok(null));
    expect(xong).toBe(true);
  });

  it('delete() gọi DELETE theo id, mang cờ tự hiện lỗi', () => {
    let xong = false;
    service.delete('c1').subscribe(() => (xong = true));

    const req = httpMock.expectOne('/trung-tam/classes/c1');
    expect(req.request.method).toBe('DELETE');
    expect(req.request.context.get(MAN_TU_HIEN_LOI)).toBe(true);
    req.flush(ok(null));
    expect(xong).toBe(true);
  });
});
