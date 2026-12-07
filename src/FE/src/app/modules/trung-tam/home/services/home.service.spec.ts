import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import { MAN_TU_HIEN_LOI } from '../../../../core/http/api-result.model';
import type { OverviewDto, TopDebtorDto } from '../models/home.dto';
import { HomeService } from './home.service';

const OVERVIEW: OverviewDto = {
  month: '2026-11-01',
  studyingStudents: 100,
  months: [
    {
      month: '2026-10-01',
      receivableAmount: 6000000,
      receivablePaid: 6000000,
      receivableRemaining: 0,
      attendancePresent: 0,
      attendanceTotal: 0,
      attendanceRate: null,
    },
    {
      month: '2026-11-01',
      receivableAmount: 10000000,
      receivablePaid: 7500000,
      receivableRemaining: 2500000,
      attendancePresent: 18,
      attendanceTotal: 20,
      attendanceRate: 0.9,
    },
  ],
  paidBySubject: [{ subjectId: 's1', subjectName: 'Toán', paid: 7500000 }],
  topClassesByPaid: [
    { classId: 'c1', className: 'Toán 9A', subjectId: 's1', subjectName: 'Toán', paid: 2000000 },
  ],
  subjects: [
    { subjectId: 's1', subjectName: 'Toán' },
    { subjectId: 's2', subjectName: 'Văn' },
  ],
};

const NO_HAI_LOP: TopDebtorDto = {
  studentId: 'h1',
  studentName: 'Nguyễn Văn An',
  classCount: 2,
  className: null,
  oldestMonth: '2026-09-01',
  monthCount: 2,
  remaining: 1400000,
};

describe('HomeService', () => {
  let service: HomeService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideZonelessChangeDetection(),
        provideHttpClient(),
        provideHttpClientTesting(),
      ],
    });
    service = TestBed.inject(HomeService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('overview(): gửi month, giải phong bì, mang MAN_TU_HIEN_LOI, giữ thứ tự mảng và attendanceRate null — KHÁC 0', () => {
    let kq:
      | {
          months: readonly { attendanceRate: number | null }[];
          subjects: readonly { subjectId: string }[];
        }
      | undefined;
    service.overview('2026-11-01').subscribe((o) => (kq = o));
    const req = http.expectOne((r) => r.url === '/trung-tam/reports/overview');
    expect(req.request.method).toBe('GET');
    expect(req.request.params.get('month')).toBe('2026-11-01');
    expect(req.request.context.get(MAN_TU_HIEN_LOI)).toBe(true);
    req.flush({ success: true, data: OVERVIEW, error: null, traceId: 't' });
    expect(kq).toStrictEqual(OVERVIEW);
    expect(kq!.months[0].attendanceRate).toBeNull();
    expect(kq!.subjects.map((s) => s.subjectId)).toEqual(['s1', 's2']);
  });

  it('topDebtors(): không tham số, mang MAN_TU_HIEN_LOI, className null khi nhiều lớp', () => {
    let kq: readonly { className: string | null }[] | undefined;
    service.topDebtors().subscribe((d) => (kq = d));
    const req = http.expectOne((r) => r.url === '/trung-tam/receivables/top-debtors');
    expect(req.request.params.keys()).toEqual([]);
    expect(req.request.context.get(MAN_TU_HIEN_LOI)).toBe(true);
    req.flush({ success: true, data: [NO_HAI_LOP], error: null, traceId: 't' });
    expect(kq).toStrictEqual([NO_HAI_LOP]);
    expect(kq![0].className).toBeNull();
  });

  it('topDebtors(): mảng rỗng là bình thường (không ai nợ)', () => {
    let kq: readonly unknown[] | undefined;
    service.topDebtors().subscribe((d) => (kq = d));
    http
      .expectOne((r) => r.url === '/trung-tam/receivables/top-debtors')
      .flush({ success: true, data: [], error: null, traceId: 't' });
    expect(kq).toEqual([]);
  });
});
