import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Subject, of, throwError } from 'rxjs';

import type { ReceivableTotals } from '../models/receivable.model';
import { ReceivablesService } from '../services/receivables.service';
import { ReceivableTotalsStore } from './receivable-totals.store';

const A: ReceivableTotals = { amount: 1600000, paid: 300000, remaining: 1300000 };
const B: ReceivableTotals = { amount: 800000, paid: 0, remaining: 800000 };

describe('ReceivableTotalsStore', () => {
  let totals: ReturnType<typeof vi.fn>;
  let store: ReceivableTotalsStore;

  beforeEach(() => {
    totals = vi.fn().mockReturnValue(of(A));
    TestBed.configureTestingModule({
      providers: [
        provideZonelessChangeDetection(),
        ReceivableTotalsStore,
        { provide: ReceivablesService, useValue: { totals } },
      ],
    });
    store = TestBed.inject(ReceivableTotalsStore);
  });

  it('chưa tải: đang chờ lần đầu, chưa có số', () => {
    expect(store.view()).toBe('loading');
    expect(store.totals()).toBeNull();
  });

  it('load(): gửi CHỈ từ khoá và bộ lọc (không trang, không sắp xếp), rồi có ba số', () => {
    store.load({ searchText: 'an', filters: { status: 'unpaid' } });
    expect(totals).toHaveBeenCalledWith({ searchText: 'an', filters: { status: 'unpaid' } });
    expect(store.totals()).toStrictEqual(A);
    expect(store.view()).toBe('ready');
  });

  it('lần tải sau GIỮ số cũ tới khi số mới về — không quay về thanh giữ chỗ', () => {
    store.load({ filters: {} });
    const next = new Subject<ReceivableTotals>();
    totals.mockReturnValueOnce(next);
    store.load({ filters: { status: 'unpaid' } });
    expect(store.view()).toBe('ready');
    expect(store.totals()).toStrictEqual(A);
    next.next(B);
    expect(store.totals()).toStrictEqual(B);
  });

  it('request mới HUỶ request cũ: bản cũ về muộn không ghi đè bản mới', () => {
    const slow = new Subject<ReceivableTotals>();
    totals.mockReturnValueOnce(slow).mockReturnValueOnce(of(B));
    store.load({ filters: {} });
    store.load({ filters: { status: 'partial' } });
    slow.next(A);
    expect(store.totals()).toStrictEqual(B);
  });

  it('tải hỏng: view là error, số cũ còn đó; Thử lại thành công thì về ready', () => {
    store.load({ filters: {} });
    totals.mockReturnValueOnce(throwError(() => new Error('mạng')));
    store.load({ filters: {} });
    expect(store.view()).toBe('error');
    expect(store.totals()).toStrictEqual(A);
    totals.mockReturnValueOnce(of(B));
    store.load({ filters: {} });
    expect(store.view()).toBe('ready');
    expect(store.totals()).toStrictEqual(B);
  });

  it('lỗi một lần không làm luồng chết: lần tải kế vẫn chạy', () => {
    totals.mockReturnValueOnce(throwError(() => new Error('mạng')));
    store.load({ filters: {} });
    expect(store.view()).toBe('error');
    store.load({ filters: {} });
    expect(store.view()).toBe('ready');
  });
});
