import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { of, throwError } from 'rxjs';

import { AttendanceService } from '../services/attendance.service';
import { AttendanceClassOptionsStore } from './attendance-class-options.store';

describe('AttendanceClassOptionsStore', () => {
  let classOptions: ReturnType<typeof vi.fn>;
  let store: AttendanceClassOptionsStore;

  beforeEach(() => {
    classOptions = vi.fn().mockReturnValue(
      of([
        { id: 'c2', name: 'Văn 9B', subjectName: 'Văn', schedules: [] },
        {
          id: 'c1',
          name: 'Toán 9A',
          subjectName: 'Toán',
          schedules: [{ dayOfWeek: 2, startTime: '18:00', endTime: '19:30' }],
        },
      ]),
    );
    TestBed.configureTestingModule({
      providers: [
        provideZonelessChangeDetection(),
        AttendanceClassOptionsStore,
        { provide: AttendanceService, useValue: { classOptions } },
      ],
    });
    store = TestBed.inject(AttendanceClassOptionsStore);
  });

  it('load(): lựa chọn sắp theo tên, tên môn là mô tả, tìm lớp theo mã lấy được lịch', () => {
    store.load();
    expect(store.options()).toStrictEqual([
      { key: 'c1', label: 'Toán 9A', description: 'Toán' },
      { key: 'c2', label: 'Văn 9B', description: 'Văn' },
    ]);
    expect(store.find('c1')?.schedules).toHaveLength(1);
    expect(store.find('x')).toBeNull();
    expect(store.find(null)).toBeNull();
    expect(store.failed()).toBe(false);
  });

  it('load() hỏng: danh sách rỗng, failed bật; retry() nạp lại và gỡ failed', () => {
    classOptions.mockReturnValueOnce(throwError(() => new Error('mạng')));
    store.load();
    expect(store.options()).toStrictEqual([]);
    expect(store.failed()).toBe(true);
    expect(store.loading()).toBe(false);
    store.retry();
    expect(classOptions).toHaveBeenCalledTimes(2);
    expect(store.failed()).toBe(false);
    expect(store.options()).toHaveLength(2);
  });
});
