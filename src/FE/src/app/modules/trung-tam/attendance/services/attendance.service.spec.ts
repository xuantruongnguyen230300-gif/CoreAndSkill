import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import { MAN_TU_HIEN_LOI } from '../../../../core/http/api-result.model';
import { AttendanceService } from './attendance.service';

const ok = (data: unknown): object => ({ success: true, data, error: null, traceId: 't' });

describe('AttendanceService', () => {
  let service: AttendanceService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideZonelessChangeDetection(),
        provideHttpClient(),
        provideHttpClientTesting(),
      ],
    });
    service = TestBed.inject(AttendanceService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpMock.verify());

  it('sheet() gửi lớp và ngày, không mang cờ tự hiện lỗi, bỏ summary khi ánh xạ', () => {
    let sheet: unknown;
    service.sheet('c1', '2026-09-16').subscribe((s) => (sheet = s));
    const req = httpMock.expectOne((r) => r.url === '/trung-tam/attendance');
    expect(req.request.params.get('classId')).toBe('c1');
    expect(req.request.params.get('sessionDate')).toBe('2026-09-16');
    expect(req.request.context.get(MAN_TU_HIEN_LOI)).toBe(false);
    const row = {
      enrollmentId: 'e1',
      studentId: 's1',
      studentName: 'An',
      birthDate: null,
      status: null,
      note: null,
    };
    req.flush(
      ok({
        classId: 'c1',
        className: 'Toán 9A',
        sessionDate: '2026-09-16',
        sessionId: null,
        version: null,
        note: null,
        rows: [row],
        summary: { total: 1, present: 0, excused: 0, unexcused: 0, unmarked: 1 },
      }),
    );
    expect(sheet).toStrictEqual({
      classId: 'c1',
      className: 'Toán 9A',
      sessionDate: '2026-09-16',
      sessionId: null,
      version: null,
      note: null,
      rows: [row],
    });
  });

  it('classOptions() đọc mảng trần, cắt giây của giờ và sắp lịch theo thứ rồi giờ', () => {
    let list: unknown;
    service.classOptions().subscribe((l) => (list = l));
    const req = httpMock.expectOne('/trung-tam/attendance/class-options');
    expect(req.request.context.get(MAN_TU_HIEN_LOI)).toBe(false);
    req.flush(
      ok([
        {
          id: 'c1',
          name: 'Toán 9A',
          subjectName: 'Toán',
          startDate: '2026-09-01',
          endDate: null,
          schedules: [
            { dayOfWeek: 4, startTime: '18:00:00', endTime: '19:30:00' },
            { dayOfWeek: 2, startTime: '18:00:00', endTime: '19:30:00' },
          ],
        },
      ]),
    );
    expect(list).toStrictEqual([
      {
        id: 'c1',
        name: 'Toán 9A',
        subjectName: 'Toán',
        schedules: [
          { dayOfWeek: 2, startTime: '18:00', endTime: '19:30' },
          { dayOfWeek: 4, startTime: '18:00', endTime: '19:30' },
        ],
      },
    ]);
  });

  it('create() POST thân buổi mới, mang cờ tự hiện lỗi, trả id', () => {
    let created: unknown;
    const payload = {
      classId: 'c1',
      sessionDate: '2026-09-16',
      note: null,
      rows: [{ enrollmentId: 'e1', status: 'present' as const, note: null }],
    };
    service.create(payload).subscribe((c) => (created = c));
    const req = httpMock.expectOne('/trung-tam/attendance');
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toStrictEqual(payload);
    expect(req.request.context.get(MAN_TU_HIEN_LOI)).toBe(true);
    req.flush(ok({ id: 'ss1' }));
    expect(created).toStrictEqual({ id: 'ss1' });
  });

  it('update() PUT theo id buổi kèm version, mang cờ tự hiện lỗi', () => {
    let done = false;
    const payload = {
      note: null,
      rows: [{ enrollmentId: 'e1', status: 'excused' as const, note: null }],
      version: '7',
    };
    service.update('ss1', payload).subscribe(() => (done = true));
    const req = httpMock.expectOne('/trung-tam/attendance/ss1');
    expect(req.request.method).toBe('PUT');
    expect(req.request.body).toStrictEqual(payload);
    expect(req.request.context.get(MAN_TU_HIEN_LOI)).toBe(true);
    req.flush(ok(null));
    expect(done).toBe(true);
  });
});
