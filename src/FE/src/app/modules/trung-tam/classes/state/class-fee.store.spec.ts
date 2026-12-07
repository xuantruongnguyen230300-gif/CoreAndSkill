import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { TranslateService } from '@ngx-translate/core';
import { Subject, of } from 'rxjs';
import type { Mocked } from 'vitest';

import type { ClassEffectiveFee } from '../models/class.model';
import { ClassFeesService } from '../services/class-fees.service';
import { ClassFeeStore } from './class-fee.store';

describe('ClassFeeStore', () => {
  let service: Mocked<Pick<ClassFeesService, 'list' | 'effective'>>;
  let store: ClassFeeStore;

  beforeEach(() => {
    service = {
      list: vi.fn<ClassFeesService['list']>(() => of([{ month: '2026-09-01', amount: 800000 }])),
      effective: vi.fn<ClassFeesService['effective']>(() =>
        of({ month: '2026-11-01', amount: 800000, from: '2026-09-01' }),
      ),
    };
    const translate = { instant: (key: string) => `[${key}]` } as unknown as TranslateService;
    TestBed.configureTestingModule({
      providers: [
        provideZonelessChangeDetection(),
        ClassFeeStore,
        { provide: ClassFeesService, useValue: service },
        { provide: TranslateService, useValue: translate },
      ],
    });
    store = TestBed.inject(ClassFeeStore);
  });

  it('init(): tải danh sách mức và tra tháng đang chọn; mức đặt cho tháng khác thì là kế thừa', () => {
    store.init('c1', '2026-09-01');
    expect(service.list).toHaveBeenCalledWith('c1');
    expect(service.effective).toHaveBeenCalledWith('c1', store.selectedMonth());
    expect(store.fees()).toEqual([{ month: '2026-09-01', amount: 800000 }]);
    expect(store.inherited()).toBe(true);
  });

  it('mức đặt đúng cho tháng đang tra thì không phải kế thừa', () => {
    service.effective.mockReturnValue(
      of({ month: '2026-09-01', amount: 800000, from: '2026-09-01' }),
    );
    store.init('c1', '2026-09-01');
    expect(store.inherited()).toBe(false);
  });

  it('chưa có mức (amount null): kết quả giữ amount null, không kế thừa (LH-AC-02.5)', () => {
    service.effective.mockReturnValue(of({ month: '2026-08-01', amount: null, from: null }));
    store.init('c1', '2026-09-01');
    expect(store.effective()?.amount).toBeNull();
    expect(store.inherited()).toBe(false);
  });

  it('setMonth(), setYear(): tra lại với tháng yyyy-MM-01 mới', () => {
    store.init('c1', '2000-01-01');
    store.setYear(2027);
    store.setMonth(1);
    expect(service.effective).toHaveBeenLastCalledWith('c1', '2027-01-01');
  });

  it('danh sách năm chạy từ năm bắt đầu của lớp tới năm hiện tại cộng một', () => {
    store.init('c1', '2025-09-01');
    const now = new Date().getFullYear();
    expect(store.years()[0]).toBe(2025);
    expect(store.years().at(-1)).toBe(now + 1);
  });

  it('kết quả của lượt tra cũ về muộn bị bỏ: chỉ lượt cuối được nhận', () => {
    const first = new Subject<ClassEffectiveFee>();
    service.effective.mockReturnValueOnce(first);
    store.init('c1', '2000-01-01');
    service.effective.mockReturnValueOnce(
      of({ month: '2027-01-01', amount: 900000, from: '2027-01-01' }),
    );
    store.setMonth(1);
    first.next({ month: 'cũ', amount: 1, from: null });
    expect(store.effective()?.amount).toBe(900000);
  });
});
