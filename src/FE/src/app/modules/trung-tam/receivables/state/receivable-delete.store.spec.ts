import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { TranslateService } from '@ngx-translate/core';
import { of, throwError } from 'rxjs';
import type { Mock } from 'vitest';

import { ToastService } from '../../../../core/toast/toast.service';
import { DialogService } from '../../../../shared/components/dialog-host/dialog.service';
import { ReceivablesService } from '../services/receivables.service';
import { ReceivableDeleteStore } from './receivable-delete.store';
import { RECEIVABLE, apiError } from './receivable.testing';

describe('ReceivableDeleteStore', () => {
  let remove: ReturnType<typeof vi.fn>;
  let notify: ReturnType<typeof vi.fn>;
  let hooks: { deleted: Mock<() => void>; changed: Mock<() => void> };
  let toast: ToastService;
  let store: ReceivableDeleteStore;

  beforeEach(() => {
    remove = vi.fn().mockReturnValue(of(undefined));
    notify = vi.fn().mockReturnValue(of('ok'));
    hooks = { deleted: vi.fn<() => void>(), changed: vi.fn<() => void>() };
    const translate = {
      instant: (key: string, p?: object) => `[${key}${p ? JSON.stringify(p) : ''}]`,
    } as unknown as TranslateService;
    TestBed.configureTestingModule({
      providers: [
        provideZonelessChangeDetection(),
        ReceivableDeleteStore,
        { provide: ReceivablesService, useValue: { delete: remove } },
        { provide: DialogService, useValue: { notify } },
        { provide: TranslateService, useValue: translate },
      ],
    });
    store = TestBed.inject(ReceivableDeleteStore);
    toast = TestBed.inject(ToastService);
  });

  it('ask(): hộp mở; tiêu đề nêu học sinh và tháng, mô tả nêu mã tham chiếu không được cấp lại', () => {
    expect(store.target()).toBeNull();
    store.ask(RECEIVABLE, hooks);
    expect(store.target()).toBe(RECEIVABLE);
    expect(store.title()).toContain('Nguyễn Văn An');
    expect(store.title()).toContain('09/2026');
    expect(store.message()).toContain('K7M2PX9R');
  });

  it('confirm() xong: hộp đóng, toast, báo trang (xoá xong)', () => {
    const spy = vi.spyOn(toast, 'thanhCong');
    store.ask(RECEIVABLE, hooks);
    store.confirm();
    expect(remove).toHaveBeenCalledWith('r1');
    expect(store.target()).toBeNull();
    expect(spy.mock.calls[0][0]).toContain('trungTam.receivables.toast.deleted');
    expect(hooks.deleted).toHaveBeenCalledTimes(1);
  });

  it('khoản đã có giao dịch (HP-TB-07): hộp đóng, hộp thông báo warning nêu số giao dịch, trang tải lại', () => {
    remove.mockReturnValueOnce(
      throwError(() => apiError('TRUNGTAM.RECEIVABLE.HAS_PAYMENTS', 422, { PaymentCount: '2' })),
    );
    store.ask(RECEIVABLE, hooks);
    store.confirm();
    expect(store.target()).toBeNull();
    expect(notify).toHaveBeenCalledTimes(1);
    const config = notify.mock.calls[0][0] as { tone: string; message: string };
    expect(config.tone).toBe('warning');
    expect(config.message).toContain('byPayments');
    expect(config.message).toContain('"count":2');
    expect(hooks.changed).toHaveBeenCalledTimes(1);
    expect(hooks.deleted).not.toHaveBeenCalled();
  });

  it('khoản không còn (404): lỗi trong hộp; đóng hộp thì trang tải lại', () => {
    remove.mockReturnValueOnce(throwError(() => apiError('TRUNGTAM.RECEIVABLE.NOT_FOUND', 404)));
    store.ask(RECEIVABLE, hooks);
    store.confirm();
    expect(store.target()).not.toBeNull();
    expect(store.error()).toContain('TRUNGTAM.RECEIVABLE.NOT_FOUND');
    store.cancel();
    expect(store.target()).toBeNull();
    expect(hooks.changed).toHaveBeenCalledTimes(1);
  });

  it('cancel() khi chưa lỗi: chỉ đóng hộp, không tải lại', () => {
    store.ask(RECEIVABLE, hooks);
    store.cancel();
    expect(store.target()).toBeNull();
    expect(hooks.changed).not.toHaveBeenCalled();
  });
});
