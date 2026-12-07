import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { TranslateService } from '@ngx-translate/core';
import { of, throwError } from 'rxjs';
import type { Mock } from 'vitest';

import { ToastService } from '../../../../core/toast/toast.service';
import { ReceivablesService } from '../services/receivables.service';
import { ReceivableEditStore } from './receivable-edit.store';
import { RECEIVABLE, apiError } from './receivable.testing';

describe('ReceivableEditStore', () => {
  let updateAmount: ReturnType<typeof vi.fn>;
  let changed: Mock<() => void>;
  let toast: ToastService;
  let store: ReceivableEditStore;

  beforeEach(() => {
    updateAmount = vi.fn().mockReturnValue(of(undefined));
    changed = vi.fn<() => void>();
    const translate = {
      instant: (key: string, p?: object) => `[${key}${p ? JSON.stringify(p) : ''}]`,
    } as unknown as TranslateService;
    TestBed.configureTestingModule({
      providers: [
        provideZonelessChangeDetection(),
        ReceivableEditStore,
        { provide: ReceivablesService, useValue: { updateAmount } },
        { provide: TranslateService, useValue: translate },
      ],
    });
    store = TestBed.inject(ReceivableEditStore);
    toast = TestBed.inject(ToastService);
    store.open(RECEIVABLE, { changed });
  });

  it('open(): số phải thu điền sẵn số hiện tại, lý do trống, hộp mở', () => {
    expect(store.form.getRawValue()).toStrictEqual({ amount: '800000', reason: '' });
    expect(store.flow.open()).toBe(true);
    expect(store.target()).toBe(RECEIVABLE);
  });

  it('thiếu lý do: không gửi, câu bắt buộc dưới ô Lý do (HP-AC-03.2, HP-TB-04); chỉ khoảng trắng cũng là thiếu', () => {
    store.save();
    expect(updateAmount).not.toHaveBeenCalled();
    expect(store.errors().reason).toBe('[trungTam.receivables.validation.required.reason]');
    store.form.controls.reason.setValue('   ');
    store.save();
    expect(updateAmount).not.toHaveBeenCalled();
  });

  it('số phải thu trống hay không phải chữ số: không gửi; số 0 hợp lệ (CH-BR-01)', () => {
    store.form.controls.reason.setValue('giảm');
    store.form.controls.amount.setValue('');
    store.save();
    expect(store.errors().amount).toBe('[loi.CORE.CLIENT.VALIDATION_REQUIRED]');
    store.form.controls.amount.setValue('6e5');
    store.save();
    expect(store.errors().amount).toContain('VALIDATION_PATTERN');
    expect(updateAmount).not.toHaveBeenCalled();
    store.form.controls.amount.setValue('0');
    store.save();
    expect(updateAmount).toHaveBeenCalledWith('r1', {
      amount: 0,
      reason: 'giảm',
      version: '12345',
    });
  });

  it('save() hợp lệ: gửi số mới, lý do đã cắt khoảng trắng và version của khoản; đóng hộp, toast, báo trang tải lại', () => {
    store.form.controls.amount.setValue('600000');
    store.form.controls.reason.setValue('  giảm cho vào giữa tháng ');
    const spy = vi.spyOn(toast, 'thanhCong');
    store.save();
    expect(updateAmount).toHaveBeenCalledWith('r1', {
      amount: 600000,
      reason: 'giảm cho vào giữa tháng',
      version: '12345',
    });
    expect(store.flow.open()).toBe(false);
    expect(spy.mock.calls[0][0]).toContain('trungTam.receivables.toast.amountUpdated');
    expect(spy.mock.calls[0][0]).toContain('09/2026');
    expect(changed).toHaveBeenCalledTimes(1);
  });

  it('thấp hơn đã thu (HP-TB-03): lỗi dưới ô Số phải thu nêu số đã thu đã định dạng; hộp ở lại', () => {
    updateAmount.mockReturnValueOnce(
      throwError(() => apiError('TRUNGTAM.RECEIVABLE.AMOUNT_BELOW_PAID', 422, { Paid: '500000' })),
    );
    store.form.controls.amount.setValue('400000');
    store.form.controls.reason.setValue('sửa');
    store.save();
    expect(store.flow.open()).toBe(true);
    expect(store.errors().amount).toContain('AMOUNT_BELOW_PAID');
    expect(store.errors().amount).not.toContain('"500000"');
    expect(changed).not.toHaveBeenCalled();
  });

  it('409 (lượt ghi tiền đồng thời đổi version): hộp báo khoản cũ, [Lưu] bị chặn, đóng hộp thì tải lại khoản', () => {
    updateAmount.mockReturnValueOnce(throwError(() => apiError('CORE.CONCURRENCY.CONFLICT', 409)));
    store.form.controls.reason.setValue('sửa');
    store.save();
    expect(store.flow.stale()).toBe(true);
    store.save();
    expect(updateAmount).toHaveBeenCalledTimes(1);
    store.flow.close();
    expect(changed).toHaveBeenCalledTimes(1);
  });
});
