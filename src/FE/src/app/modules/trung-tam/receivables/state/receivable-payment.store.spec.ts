import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { TranslateService } from '@ngx-translate/core';
import { of, throwError } from 'rxjs';
import type { Mock } from 'vitest';

import { ToastService } from '../../../../core/toast/toast.service';
import { ReceivablesService } from '../services/receivables.service';
import { ReceivablePaymentStore } from './receivable-payment.store';
import { RECEIVABLE, apiError } from './receivable.testing';

describe('ReceivablePaymentStore', () => {
  let recordPayment: ReturnType<typeof vi.fn>;
  let changed: Mock<() => void>;
  let toast: ToastService;
  let store: ReceivablePaymentStore;

  beforeEach(() => {
    recordPayment = vi.fn().mockReturnValue(of({ status: 'paid', paid: 800000, remaining: 0 }));
    changed = vi.fn<() => void>();
    const translate = {
      instant: (key: string, p?: object) => `[${key}${p ? JSON.stringify(p) : ''}]`,
    } as unknown as TranslateService;
    TestBed.configureTestingModule({
      providers: [
        provideZonelessChangeDetection(),
        ReceivablePaymentStore,
        { provide: ReceivablesService, useValue: { recordPayment } },
        { provide: TranslateService, useValue: translate },
      ],
    });
    store = TestBed.inject(ReceivablePaymentStore);
    toast = TestBed.inject(ToastService);
    store.open(RECEIVABLE, { changed });
  });

  it('open(): số tiền điền sẵn số còn nợ, ngày thu hôm nay, nguồn Tiền mặt, ghi chú trống', () => {
    const v = store.form.getRawValue();
    expect(v.amount).toBe('500000');
    expect(v.paidDate).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    expect(v.source).toBe('cash');
    expect(v.note).toBe('');
    expect(store.target()).toBe(RECEIVABLE);
    expect(store.flow.open()).toBe(true);
  });

  it('gợi ý: số vừa gõ đã định dạng khi hợp lệ, null khi chưa; hint nêu số còn nợ tối đa', () => {
    store.form.controls.amount.setValue('300000');
    expect(store.preview()).toContain('trungTam.receivables.amountPreview');
    expect(store.preview()).toContain('300');
    store.form.controls.amount.setValue('abc');
    expect(store.preview()).toBeNull();
    expect(store.maxHint()).toContain('trungTam.receivables.payment.amountHint');
  });

  it('số tiền sai — trống, 0, âm, chữ, lẻ — không gửi, một câu dưới ô (HP-AC-02.3, CH-TB-07)', () => {
    for (const bad of ['', '0', '-5', 'abc', '1.5']) {
      store.form.controls.amount.setValue(bad);
      store.save();
      expect(store.errors().amount).toBe('[trungTam.receivables.payment.validation.amountInvalid]');
    }
    expect(recordPayment).not.toHaveBeenCalled();
    expect(store.flow.failedSubmits()).toBe(5);
  });

  it('ngày thu trống: không gửi, câu bắt buộc dưới ô Ngày thu', () => {
    store.form.controls.paidDate.setValue(null);
    store.save();
    expect(store.errors().paidDate).toBe(
      '[trungTam.receivables.payment.validation.required.paidAt]',
    );
    expect(recordPayment).not.toHaveBeenCalled();
  });

  it('save() hợp lệ: gửi số, ngày, nguồn (ghi chú trống thì vắng); đóng hộp, toast, báo trang tải lại', () => {
    store.form.controls.amount.setValue('300000');
    store.form.controls.paidDate.setValue('2026-09-16');
    store.form.controls.source.setValue('bank_transfer');
    const spy = vi.spyOn(toast, 'thanhCong');
    store.save();
    expect(recordPayment).toHaveBeenCalledWith('r1', {
      amount: 300000,
      paidDate: '2026-09-16',
      source: 'bank_transfer',
    });
    expect(store.flow.open()).toBe(false);
    expect(spy).toHaveBeenCalledTimes(1);
    expect(spy.mock.calls[0][0]).toContain('trungTam.receivables.toast.paymentRecorded');
    expect(spy.mock.calls[0][0]).toContain('Nguyễn Văn An');
    expect(changed).toHaveBeenCalledTimes(1);
  });

  it('ghi chú có chữ thì gửi đã cắt khoảng trắng', () => {
    store.form.controls.note.setValue('  đợt 1  ');
    store.save();
    expect(recordPayment.mock.calls[0][1]).toMatchObject({ note: 'đợt 1' });
  });

  it('vượt phần còn lại (HP-TB-09): lỗi dưới ô Số tiền kèm số còn nợ đã định dạng; hộp ở lại, không báo trang', () => {
    recordPayment.mockReturnValueOnce(
      throwError(() =>
        apiError('TRUNGTAM.PAYMENT.AMOUNT_EXCEEDS_REMAINING', 422, { Remaining: '500000' }),
      ),
    );
    store.form.controls.amount.setValue('600000');
    store.save();
    expect(store.flow.open()).toBe(true);
    expect(store.errors().amount).toContain('AMOUNT_EXCEEDS_REMAINING');
    expect(store.errors().amount).toContain('500');
    expect(store.errors().amount).not.toContain('"500000"');
    expect(changed).not.toHaveBeenCalled();
  });

  it('409: hộp báo khoản đã cũ, nút ghi nhận bị chặn; đóng hộp thì trang tải lại khoản', () => {
    recordPayment.mockReturnValueOnce(throwError(() => apiError('CORE.CONCURRENCY.CONFLICT', 409)));
    store.save();
    expect(store.flow.stale()).toBe(true);
    expect(store.flow.error()).toContain('CORE.CONCURRENCY.CONFLICT');
    store.save();
    expect(recordPayment).toHaveBeenCalledTimes(1);
    store.flow.close();
    expect(changed).toHaveBeenCalledTimes(1);
  });
});
