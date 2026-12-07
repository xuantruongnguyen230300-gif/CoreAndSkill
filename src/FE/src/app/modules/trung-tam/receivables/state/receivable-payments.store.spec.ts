import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Subject, of, throwError } from 'rxjs';

import { AuthService } from '../../../../core/auth/auth.service';
import type { Payment } from '../models/receivable.model';
import { ReceivablesService } from '../services/receivables.service';
import { ReceivablePaymentsStore } from './receivable-payments.store';
import { PAYMENT } from './receivable.testing';

describe('ReceivablePaymentsStore', () => {
  let payments: ReturnType<typeof vi.fn>;
  let canRead: boolean;
  let store: ReceivablePaymentsStore;

  beforeEach(() => {
    canRead = true;
    payments = vi.fn().mockReturnValue(of([PAYMENT]));
    TestBed.configureTestingModule({
      providers: [
        provideZonelessChangeDetection(),
        ReceivablePaymentsStore,
        { provide: ReceivablesService, useValue: { payments } },
        { provide: AuthService, useValue: { coQuyen: () => canRead } },
      ],
    });
    store = TestBed.inject(ReceivablePaymentsStore);
  });

  it('load(): đọc giao dịch của khoản, view ready', () => {
    store.load('r1');
    expect(payments).toHaveBeenCalledWith('r1');
    expect(store.payments()).toStrictEqual([PAYMENT]);
    expect(store.view()).toBe('ready');
  });

  it('thiếu quyền Xem giao dịch thu: không gửi lời gọi (khỏi nhận 403)', () => {
    canRead = false;
    store.load('r1');
    expect(payments).not.toHaveBeenCalled();
  });

  it('chưa có giao dịch: view ready với danh sách rỗng — thẻ chọn ca rỗng theo độ dài', () => {
    payments.mockReturnValueOnce(of([]));
    store.load('r1');
    expect(store.view()).toBe('ready');
    expect(store.payments()).toStrictEqual([]);
  });

  it('tải hỏng: view error riêng của thẻ; Thử lại thành công thì ready', () => {
    payments.mockReturnValueOnce(throwError(() => new Error('mạng')));
    store.load('r1');
    expect(store.view()).toBe('error');
    store.reload();
    expect(store.view()).toBe('ready');
  });

  it('tải lại sau thao tác giữ danh sách cũ tới khi bản mới về; lượt mới huỷ lượt cũ', () => {
    store.load('r1');
    const slow = new Subject<readonly Payment[]>();
    payments.mockReturnValueOnce(slow).mockReturnValueOnce(of([]));
    store.reload();
    expect(store.payments()).toStrictEqual([PAYMENT]);
    store.reload();
    slow.next([PAYMENT]);
    expect(store.payments()).toStrictEqual([]);
  });
});
