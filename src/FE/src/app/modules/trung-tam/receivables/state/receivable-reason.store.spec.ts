import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { TranslateService } from '@ngx-translate/core';
import { of, throwError } from 'rxjs';
import type { Mock } from 'vitest';

import { ToastService } from '../../../../core/toast/toast.service';
import { ReceivablesService } from '../services/receivables.service';
import { ReceivableReasonStore } from './receivable-reason.store';
import { PAYMENT, RECEIVABLE, apiError } from './receivable.testing';

describe('ReceivableReasonStore', () => {
  let markPaid: ReturnType<typeof vi.fn>;
  let cancelPayment: ReturnType<typeof vi.fn>;
  let changed: Mock<() => void>;
  let toast: ToastService;
  let store: ReceivableReasonStore;

  beforeEach(() => {
    markPaid = vi.fn().mockReturnValue(of({ status: 'paid', paid: 800000, remaining: 0 }));
    cancelPayment = vi.fn().mockReturnValue(of(undefined));
    changed = vi.fn<() => void>();
    const translate = {
      instant: (key: string, p?: object) => `[${key}${p ? JSON.stringify(p) : ''}]`,
    } as unknown as TranslateService;
    TestBed.configureTestingModule({
      providers: [
        provideZonelessChangeDetection(),
        ReceivableReasonStore,
        { provide: ReceivablesService, useValue: { markPaid, cancelPayment } },
        { provide: TranslateService, useValue: translate },
      ],
    });
    store = TestBed.inject(ReceivableReasonStore);
    toast = TestBed.inject(ToastService);
  });

  it('chỉ một hộp mở tại một thời điểm: H4 mở thì H5 đóng và ngược lại', () => {
    store.openMarkPaid(RECEIVABLE, { changed });
    expect(store.markPaidOpen()).toBe(true);
    expect(store.cancelOpen()).toBe(false);
    store.flow.close();
    store.openCancel(RECEIVABLE, PAYMENT, { changed });
    expect(store.markPaidOpen()).toBe(false);
    expect(store.cancelOpen()).toBe(true);
    expect(store.payment()).toBe(PAYMENT);
  });

  it('H4: mô tả hậu quả nêu số còn nợ; thiếu lý do thì không gửi (HP-TB-04)', () => {
    store.openMarkPaid(RECEIVABLE, { changed });
    expect(store.markPaidMessage()).toContain('trungTam.receivables.markPaid.message');
    expect(store.markPaidMessage()).toContain('500');
    store.save();
    expect(markPaid).not.toHaveBeenCalled();
    expect(store.errors().reason).toBe('[trungTam.receivables.validation.required.reason]');
  });

  it('H4 save(): gửi lý do đã cắt khoảng trắng; đóng hộp, toast, báo trang tải lại', () => {
    store.openMarkPaid(RECEIVABLE, { changed });
    store.form.controls.reason.setValue('  phụ huynh nộp ở sổ cũ ');
    const spy = vi.spyOn(toast, 'thanhCong');
    store.save();
    expect(markPaid).toHaveBeenCalledWith('r1', 'phụ huynh nộp ở sổ cũ');
    expect(store.flow.open()).toBe(false);
    expect(spy.mock.calls[0][0]).toContain('trungTam.receivables.toast.markedPaid');
    expect(changed).toHaveBeenCalledTimes(1);
  });

  it('H4 khoản đã đóng đủ giữa lúc mở và lúc bấm (HP-TB-06): hộp đóng, toast thông tin, trang tải lại; không còn lỗi trong hộp', () => {
    markPaid.mockReturnValueOnce(throwError(() => apiError('TRUNGTAM.RECEIVABLE.ALREADY_PAID')));
    store.openMarkPaid(RECEIVABLE, { changed });
    store.form.controls.reason.setValue('sổ cũ');
    const info = vi.spyOn(toast, 'thongTin');
    store.save();
    expect(store.flow.open()).toBe(false);
    expect(info).toHaveBeenCalledTimes(1);
    expect(info.mock.calls[0][0]).toContain('trungTam.receivables.toast.nothingToMark');
    expect(changed).toHaveBeenCalledTimes(1);
    expect(store.flow.error()).toBeNull();
  });

  it('H5 save(): gửi lý do huỷ cho đúng giao dịch; toast nêu số tiền; báo trang tải lại', () => {
    store.openCancel(RECEIVABLE, PAYMENT, { changed });
    store.form.controls.reason.setValue('ghi nhầm');
    const spy = vi.spyOn(toast, 'thanhCong');
    store.save();
    expect(cancelPayment).toHaveBeenCalledWith('r1', 'p1', 'ghi nhầm');
    expect(spy.mock.calls[0][0]).toContain('trungTam.receivables.toast.paymentCancelled');
    expect(changed).toHaveBeenCalledTimes(1);
  });

  it('H5 thiếu lý do: không gửi (HP-AC-02.7)', () => {
    store.openCancel(RECEIVABLE, PAYMENT, { changed });
    store.save();
    expect(cancelPayment).not.toHaveBeenCalled();
    expect(store.flow.failedSubmits()).toBe(1);
  });

  it('H5 giao dịch đã mất (404) hay khoản đổi (409): khoản cũ — đóng hộp thì trang tải lại', () => {
    cancelPayment.mockReturnValueOnce(
      throwError(() => apiError('TRUNGTAM.PAYMENT.NOT_FOUND', 404)),
    );
    store.openCancel(RECEIVABLE, PAYMENT, { changed });
    store.form.controls.reason.setValue('ghi nhầm');
    store.save();
    expect(store.flow.stale()).toBe(true);
    expect(store.flow.error()).toContain('TRUNGTAM.PAYMENT.NOT_FOUND');
    store.flow.close();
    expect(changed).toHaveBeenCalledTimes(1);
  });

  it('H5 lỗi theo ô: máy chủ báo thiếu lý do thì hiện dưới ô Lý do', () => {
    cancelPayment.mockReturnValueOnce(
      throwError(() => apiError('TRUNGTAM.RECEIVABLE.REASON_REQUIRED')),
    );
    store.openCancel(RECEIVABLE, PAYMENT, { changed });
    store.form.controls.reason.setValue('x');
    store.save();
    expect(store.errors().reason).toContain('REASON_REQUIRED');
    expect(store.flow.error()).toBeNull();
  });
});
