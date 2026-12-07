import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import { MAN_TU_HIEN_LOI } from '../../../../core/http/api-result.model';
import type { PaymentDto, ReceivableDto } from '../models/receivable.dto';
import { ReceivablesService } from './receivables.service';

const DTO: ReceivableDto = {
  id: 'r1',
  enrollmentId: 'e1',
  studentId: 's1',
  studentName: 'Nguyễn Văn An',
  classId: 'c1',
  className: 'Toán 9A',
  billingMonth: '2026-09-01',
  amount: 800000,
  paid: 300000,
  remaining: 500000,
  status: 'partial',
  referenceCode: 'K7M2PX9R',
  paymentCount: 1,
  note: null,
  createdAt: '2026-11-21T03:12:44.000Z',
  version: '12345',
};

const PAYMENT: PaymentDto = {
  id: 'p1',
  amount: 300000,
  paidAt: '2026-09-15T17:00:00+00:00',
  paidDate: '2026-09-16',
  source: 'cash',
  externalTxnId: null,
  note: 'đợt 1',
  recordedBy: 'ketoan.lan',
  createdAt: null,
};

const ok = (data: unknown): object => ({ success: true, data, error: null, traceId: 't' });

describe('ReceivablesService', () => {
  let service: ReceivablesService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideZonelessChangeDetection(),
        provideHttpClient(),
        provideHttpClientTesting(),
      ],
    });
    service = TestBed.inject(ReceivablesService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpMock.verify());

  it('list() trải bộ lọc thành tham số rời, ánh xạ dòng, bỏ enrollmentId và createdAt; KHÔNG mang cờ tự hiện lỗi', () => {
    let page: unknown;
    service
      .list({
        page: 2,
        pageSize: 20,
        sortBy: 'amount',
        sortDescending: false,
        searchText: 'an',
        filters: { month: '2026-09-01', classId: 'c1', studentId: 's1', status: 'unpaid,partial' },
      })
      .subscribe((p) => (page = p));

    const req = httpMock.expectOne((r) => r.url === '/trung-tam/receivables');
    expect(req.request.method).toBe('GET');
    expect(req.request.params.get('month')).toBe('2026-09-01');
    expect(req.request.params.get('status')).toBe('unpaid,partial');
    expect(req.request.params.get('searchText')).toBe('an');
    expect(req.request.params.get('sortBy')).toBe('amount');
    expect(req.request.context.get(MAN_TU_HIEN_LOI)).toBe(false);
    req.flush(ok({ items: [DTO], page: 2, pageSize: 20, totalCount: 21 }));

    expect(page).toStrictEqual({
      items: [
        {
          id: 'r1',
          studentId: 's1',
          studentName: 'Nguyễn Văn An',
          classId: 'c1',
          className: 'Toán 9A',
          billingMonth: '2026-09-01',
          amount: 800000,
          paid: 300000,
          remaining: 500000,
          status: 'partial',
          referenceCode: 'K7M2PX9R',
          paymentCount: 1,
          note: null,
          version: '12345',
        },
      ],
      page: 2,
      pageSize: 20,
      totalCount: 21,
    });
  });

  it('list() khi URL chưa chọn cột sắp xếp: gửi tháng giảm dần — thứ tự mặc định của màn', () => {
    service.list({ page: 1, pageSize: 20 }).subscribe();
    const req = httpMock.expectOne((r) => r.url === '/trung-tam/receivables');
    expect(req.request.params.get('sortBy')).toBe('billingMonth');
    expect(req.request.params.get('sortDescending')).toBe('true');
    req.flush(ok({ items: [], page: 1, pageSize: 20, totalCount: 0 }));
  });

  it('totals() gửi CÙNG từ khoá và bộ lọc, không phân trang, bỏ ô trống; không mang cờ', () => {
    let totals: unknown;
    service
      .totals({ searchText: 'an', filters: { month: '', status: 'unpaid' } })
      .subscribe((t) => (totals = t));
    const req = httpMock.expectOne((r) => r.url === '/trung-tam/receivables/totals');
    expect(req.request.params.get('searchText')).toBe('an');
    expect(req.request.params.get('status')).toBe('unpaid');
    expect(req.request.params.has('month')).toBe(false);
    expect(req.request.params.has('page')).toBe(false);
    expect(req.request.context.get(MAN_TU_HIEN_LOI)).toBe(false);
    req.flush(ok({ count: 2, amount: 1600000, paid: 300000, remaining: 1300000 }));
    expect(totals).toStrictEqual({ amount: 1600000, paid: 300000, remaining: 1300000 });
  });

  it('get() đọc một khoản và mang cờ tự hiện lỗi (màn tự dựng khối lỗi và record-not-found)', () => {
    let got: unknown;
    service.get('r1').subscribe((r) => (got = r));
    const req = httpMock.expectOne('/trung-tam/receivables/r1');
    expect(req.request.context.get(MAN_TU_HIEN_LOI)).toBe(true);
    req.flush(ok(DTO));
    expect(got).toMatchObject({ id: 'r1', remaining: 500000, status: 'partial' });
  });

  it('payments() ánh xạ giao dịch: giữ paidDate, bỏ paidAt và createdAt', () => {
    let list: unknown;
    service.payments('r1').subscribe((l) => (list = l));
    const req = httpMock.expectOne('/trung-tam/receivables/r1/payments');
    expect(req.request.context.get(MAN_TU_HIEN_LOI)).toBe(true);
    req.flush(ok([PAYMENT]));
    expect(list).toStrictEqual([
      {
        id: 'p1',
        amount: 300000,
        paidDate: '2026-09-16',
        source: 'cash',
        externalTxnId: null,
        note: 'đợt 1',
        recordedBy: 'ketoan.lan',
      },
    ]);
  });

  it('createMonthly() POST tháng và lớp, trả kết quả kèm lớp bị bỏ qua, mang cờ', () => {
    let result: unknown;
    service.createMonthly({ month: '2026-09-01', classId: 'c1' }).subscribe((r) => (result = r));
    const req = httpMock.expectOne('/trung-tam/receivables/monthly');
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toStrictEqual({ month: '2026-09-01', classId: 'c1' });
    expect(req.request.context.get(MAN_TU_HIEN_LOI)).toBe(true);
    req.flush(
      ok({
        month: '2026-09-01',
        createdCount: 3,
        existingCount: 0,
        skippedClasses: [{ classId: 'c2', className: 'Văn 9A', reason: 'no_fee' }],
      }),
    );
    expect(result).toStrictEqual({
      month: '2026-09-01',
      createdCount: 3,
      existingCount: 0,
      skippedClasses: [{ classId: 'c2', className: 'Văn 9A' }],
    });
  });

  it('updateAmount() PUT kèm version tới đúng id, mang cờ', () => {
    let done = false;
    service
      .updateAmount('r1', { amount: 600000, reason: 'giảm', version: '12345' })
      .subscribe(() => (done = true));
    const req = httpMock.expectOne('/trung-tam/receivables/r1');
    expect(req.request.method).toBe('PUT');
    expect(req.request.body).toStrictEqual({ amount: 600000, reason: 'giảm', version: '12345' });
    expect(req.request.context.get(MAN_TU_HIEN_LOI)).toBe(true);
    req.flush(ok(null));
    expect(done).toBe(true);
  });

  it('delete() DELETE đúng id, mang cờ', () => {
    service.delete('r1').subscribe();
    const req = httpMock.expectOne('/trung-tam/receivables/r1');
    expect(req.request.method).toBe('DELETE');
    expect(req.request.context.get(MAN_TU_HIEN_LOI)).toBe(true);
    req.flush(ok(null));
  });

  it('recordPayment() POST số tiền, ngày, nguồn, trả trạng thái mới của khoản', () => {
    let result: unknown;
    service
      .recordPayment('r1', { amount: 300000, paidDate: '2026-09-16', source: 'cash' })
      .subscribe((r) => (result = r));
    const req = httpMock.expectOne('/trung-tam/receivables/r1/payments');
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toStrictEqual({
      amount: 300000,
      paidDate: '2026-09-16',
      source: 'cash',
    });
    expect(req.request.context.get(MAN_TU_HIEN_LOI)).toBe(true);
    req.flush(ok({ paymentId: 'p9', status: 'partial', paid: 300000, remaining: 500000 }));
    expect(result).toStrictEqual({ status: 'partial', paid: 300000, remaining: 500000 });
  });

  it('markPaid() POST lý do tới mark-paid, mang cờ', () => {
    service.markPaid('r1', 'sổ cũ').subscribe();
    const req = httpMock.expectOne('/trung-tam/receivables/r1/mark-paid');
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toStrictEqual({ reason: 'sổ cũ' });
    expect(req.request.context.get(MAN_TU_HIEN_LOI)).toBe(true);
    req.flush(ok({ paymentId: 'p9', status: 'paid', paid: 800000, remaining: 0 }));
  });

  it('cancelPayment() POST lý do tới .../payments/{id}/cancel, mang cờ', () => {
    service.cancelPayment('r1', 'p1', 'ghi nhầm').subscribe();
    const req = httpMock.expectOne('/trung-tam/receivables/r1/payments/p1/cancel');
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toStrictEqual({ reason: 'ghi nhầm' });
    expect(req.request.context.get(MAN_TU_HIEN_LOI)).toBe(true);
    req.flush(ok(null));
  });
});
