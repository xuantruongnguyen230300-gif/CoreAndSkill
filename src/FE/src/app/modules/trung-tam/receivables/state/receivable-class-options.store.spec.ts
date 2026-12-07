import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { of, throwError } from 'rxjs';

import { ReceivableOptionsService } from '../services/receivable-options.service';
import { ReceivableClassOptionsStore } from './receivable-class-options.store';

describe('ReceivableClassOptionsStore', () => {
  let classes: ReturnType<typeof vi.fn>;
  let store: ReceivableClassOptionsStore;

  beforeEach(() => {
    classes = vi.fn().mockReturnValue(of([{ id: 'c1', name: 'Toán 9A', subjectName: 'Toán' }]));
    TestBed.configureTestingModule({
      providers: [
        provideZonelessChangeDetection(),
        ReceivableClassOptionsStore,
        { provide: ReceivableOptionsService, useValue: { classes } },
      ],
    });
    store = TestBed.inject(ReceivableClassOptionsStore);
  });

  it('nạp một lần: tên lớp là nhãn, tên môn là mô tả; lần gọi sau không gọi lại', () => {
    store.ensureLoaded();
    store.ensureLoaded();
    expect(classes).toHaveBeenCalledTimes(1);
    expect(store.options()).toStrictEqual([{ key: 'c1', label: 'Toán 9A', description: 'Toán' }]);
    expect(store.loading()).toBe(false);
  });

  it('nạp hỏng: danh sách rỗng và lần mở sau nạp lại', () => {
    classes.mockReturnValueOnce(throwError(() => new Error('mạng')));
    store.ensureLoaded();
    expect(store.options()).toStrictEqual([]);
    store.ensureLoaded();
    expect(classes).toHaveBeenCalledTimes(2);
    expect(store.options()).toHaveLength(1);
  });
});
