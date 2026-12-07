import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { TranslateService } from '@ngx-translate/core';
import { of } from 'rxjs';
import type { Mocked } from 'vitest';

import { ToastService } from '../../../../core/toast/toast.service';
import { ClassFeesService } from '../services/class-fees.service';
import { ClassFeeDialogStore } from './class-fee-dialog.store';

describe('ClassFeeDialogStore', () => {
  let service: Mocked<Pick<ClassFeesService, 'set'>>;
  let store: ClassFeeDialogStore;
  let toast: ToastService;
  const hooks = { saved: vi.fn() };

  beforeEach(() => {
    hooks.saved.mockReset();
    service = { set: vi.fn<ClassFeesService['set']>() };
    const translate = { instant: (key: string) => `[${key}]` } as unknown as TranslateService;
    TestBed.configureTestingModule({
      providers: [
        provideZonelessChangeDetection(),
        ClassFeeDialogStore,
        { provide: ClassFeesService, useValue: service },
        { provide: TranslateService, useValue: translate },
      ],
    });
    store = TestBed.inject(ClassFeeDialogStore);
    toast = TestBed.inject(ToastService);
  });

  it('openFor(): hộp mở với Tháng, Năm điền sẵn, học phí trống', () => {
    store.openFor('c1', 10, 2026, hooks);
    expect(store.open()).toBe(true);
    expect(store.form.getRawValue()).toEqual({ month: 10, year: 2026, amount: '' });
  });

  it('save() để trống hay sai dạng: không gửi, câu CH-TB-07 ở ô học phí, tăng failedSubmits (LH-AC-02.4)', () => {
    store.openFor('c1', 10, 2026, hooks);
    store.save();
    expect(service.set).not.toHaveBeenCalled();
    expect(store.failedSubmits()).toBe(1);
    expect(store.errors().amount).toBe('[trungTam.classes.validation.fee.invalid]');
    store.form.controls.amount.setValue('-1');
    store.save();
    expect(service.set).not.toHaveBeenCalled();
  });

  it('save() hợp lệ: gửi feeMonth ngày đầu tháng và số tiền là số, toast, đóng hộp, gọi saved', () => {
    service.set.mockReturnValue(of(undefined));
    const toastSpy = vi.spyOn(toast, 'thanhCong');
    store.openFor('c1', 1, 2027, hooks);
    store.form.controls.amount.setValue('900000');

    store.save();

    expect(service.set).toHaveBeenCalledWith('c1', { feeMonth: '2027-01-01', amount: 900000 });
    expect(toastSpy).toHaveBeenCalledTimes(1);
    expect(store.open()).toBe(false);
    expect(hooks.saved).toHaveBeenCalledTimes(1);
  });

  it('số 0 là học phí hợp lệ (CH-BR-01)', () => {
    service.set.mockReturnValue(of(undefined));
    store.openFor('c1', 10, 2026, hooks);
    store.form.controls.amount.setValue('0');
    store.save();
    expect(service.set).toHaveBeenCalledWith('c1', { feeMonth: '2026-10-01', amount: 0 });
  });

  it('cancel(): form chưa đổi thì đóng ngay; đã đổi thì hỏi (CH-TB-08), discard() mới đóng', () => {
    store.openFor('c1', 10, 2026, hooks);
    store.cancel();
    expect(store.open()).toBe(false);

    store.openFor('c1', 10, 2026, hooks);
    store.form.controls.amount.setValue('1');
    store.form.markAsDirty();
    store.cancel();
    expect(store.open()).toBe(true);
    expect(store.confirmDiscard()).toBe(true);
    store.discard();
    expect(store.open()).toBe(false);
  });
});
