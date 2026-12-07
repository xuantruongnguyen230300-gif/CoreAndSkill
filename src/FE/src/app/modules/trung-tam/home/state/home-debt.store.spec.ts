import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { of, throwError } from 'rxjs';

import type { HomeDebtor } from '../models/home.model';
import { HomeService } from '../services/home.service';
import { HomeDebtStore } from './home-debt.store';

const AN: HomeDebtor = {
  studentId: 'h1',
  studentName: 'Nguyễn Văn An',
  classCount: 1,
  className: 'Toán 9A',
  oldestMonth: '2026-09-01',
  monthCount: 2,
  remaining: 1400000,
};

describe('HomeDebtStore', () => {
  let topDebtors: ReturnType<typeof vi.fn>;
  let store: HomeDebtStore;

  beforeEach(() => {
    topDebtors = vi.fn().mockReturnValue(of([AN]));
    TestBed.configureTestingModule({
      providers: [
        provideZonelessChangeDetection(),
        HomeDebtStore,
        { provide: HomeService, useValue: { topDebtors } },
      ],
    });
    store = TestBed.inject(HomeDebtStore);
  });

  it('chưa tải: đang chờ lần đầu, chưa có dòng; không tự gọi API (trang quyết có quyền mới gọi)', () => {
    expect(store.view()).toBe('loading');
    expect(store.debtors()).toEqual([]);
    expect(topDebtors).not.toHaveBeenCalled();
  });

  it('load(): có dòng, view ready', () => {
    store.load();
    expect(store.debtors()).toStrictEqual([AN]);
    expect(store.view()).toBe('ready');
  });

  it('không ai nợ: ready với danh sách rỗng — trang vẽ trạng thái rỗng (TC-AC-06.5)', () => {
    topDebtors.mockReturnValueOnce(of([]));
    store.load();
    expect(store.view()).toBe('ready');
    expect(store.debtors()).toEqual([]);
  });

  it('tải hỏng: view là error; Thử lại thành công thì về ready, luồng không chết', () => {
    topDebtors.mockReturnValueOnce(throwError(() => new Error('mạng')));
    store.load();
    expect(store.view()).toBe('error');
    store.retry();
    expect(store.view()).toBe('ready');
    expect(store.debtors()).toStrictEqual([AN]);
  });
});
