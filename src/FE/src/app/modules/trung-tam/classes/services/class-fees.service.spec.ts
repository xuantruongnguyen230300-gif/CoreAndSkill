import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import { MAN_TU_HIEN_LOI } from '../../../../core/http/api-result.model';
import { ClassFeesService } from './class-fees.service';

const ok = (data: unknown): object => ({ success: true, data, error: null, traceId: 't' });

describe('ClassFeesService', () => {
  let service: ClassFeesService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideZonelessChangeDetection(),
        provideHttpClient(),
        provideHttpClientTesting(),
      ],
    });
    service = TestBed.inject(ClassFeesService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpMock.verify());

  it('list() đọc mảng trần các mức đã đặt và sắp theo tháng tăng dần', () => {
    let fees: unknown;
    service.list('c1').subscribe((f) => (fees = f));
    const req = httpMock.expectOne('/trung-tam/classes/c1/fees');
    expect(req.request.method).toBe('GET');
    expect(req.request.context.get(MAN_TU_HIEN_LOI)).toBe(true);
    req.flush(
      ok([
        { feeMonth: '2027-01-01', amount: 900000 },
        { feeMonth: '2026-09-01', amount: 800000 },
      ]),
    );
    expect(fees).toStrictEqual([
      { month: '2026-09-01', amount: 800000 },
      { month: '2027-01-01', amount: 900000 },
    ]);
  });

  it('effective() gửi month ngày đầu tháng; chưa có mức thì amount và from đều null (không phải lỗi)', () => {
    let result: unknown;
    service.effective('c1', '2026-08-01').subscribe((r) => (result = r));
    const req = httpMock.expectOne((r) => r.url === '/trung-tam/classes/c1/fees/effective');
    expect(req.request.params.get('month')).toBe('2026-08-01');
    req.flush(ok({ month: '2026-08-01', amount: null, effectiveFrom: null }));
    expect(result).toStrictEqual({ month: '2026-08-01', amount: null, from: null });
  });

  it('effective() có mức kế thừa: from là tháng của mức đang áp', () => {
    let result: unknown;
    service.effective('c1', '2026-11-01').subscribe((r) => (result = r));
    httpMock
      .expectOne((r) => r.url === '/trung-tam/classes/c1/fees/effective')
      .flush(ok({ month: '2026-11-01', amount: 800000, effectiveFrom: '2026-09-01' }));
    expect(result).toStrictEqual({ month: '2026-11-01', amount: 800000, from: '2026-09-01' });
  });

  it('set() PUT { feeMonth, amount }, mang cờ tự hiện lỗi', () => {
    let xong = false;
    service.set('c1', { feeMonth: '2027-01-01', amount: 900000 }).subscribe(() => (xong = true));
    const req = httpMock.expectOne('/trung-tam/classes/c1/fees');
    expect(req.request.method).toBe('PUT');
    expect(req.request.body).toStrictEqual({ feeMonth: '2027-01-01', amount: 900000 });
    expect(req.request.context.get(MAN_TU_HIEN_LOI)).toBe(true);
    req.flush(ok(null));
    expect(xong).toBe(true);
  });
});
