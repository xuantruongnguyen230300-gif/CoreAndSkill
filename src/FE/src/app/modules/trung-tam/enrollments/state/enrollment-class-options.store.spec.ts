import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { of, throwError } from 'rxjs';

import { AuthService } from '../../../../core/auth/auth.service';
import { EnrollmentOptionsService } from '../services/enrollment-options.service';
import { EnrollmentClassOptionsStore } from './enrollment-class-options.store';

describe('EnrollmentClassOptionsStore', () => {
  let classes: ReturnType<typeof vi.fn>;
  let canRead: boolean;
  let store: EnrollmentClassOptionsStore;

  beforeEach(() => {
    canRead = true;
    classes = vi.fn().mockReturnValue(of([{ id: 'c1', name: 'Toán 9A', subjectName: 'Toán' }]));
    TestBed.configureTestingModule({
      providers: [
        provideZonelessChangeDetection(),
        EnrollmentClassOptionsStore,
        { provide: EnrollmentOptionsService, useValue: { classes } },
        { provide: AuthService, useValue: { coQuyen: () => canRead } },
      ],
    });
    store = TestBed.inject(EnrollmentClassOptionsStore);
  });

  it('nạp một lần: tên lớp là nhãn, tên môn là mô tả; lần gọi sau không gọi lại', () => {
    store.ensureLoaded();
    store.ensureLoaded();
    expect(classes).toHaveBeenCalledTimes(1);
    expect(store.options()).toStrictEqual([{ key: 'c1', label: 'Toán 9A', description: 'Toán' }]);
  });

  it('thiếu khoá đọc danh mục lớp: không gửi lời gọi, ô không có lựa chọn', () => {
    canRead = false;
    store.ensureLoaded();
    expect(classes).not.toHaveBeenCalled();
    expect(store.options()).toStrictEqual([]);
  });

  it('nạp hỏng: danh sách rỗng và lần mở sau nạp lại', () => {
    classes.mockReturnValueOnce(throwError(() => new Error('mạng')));
    store.ensureLoaded();
    expect(store.options()).toStrictEqual([]);
    store.ensureLoaded();
    expect(classes).toHaveBeenCalledTimes(2);
    expect(store.options()).toHaveLength(1);
  });

  it('invalidate(): lần mở kế tiếp nạp lại', () => {
    store.ensureLoaded();
    store.invalidate();
    store.ensureLoaded();
    expect(classes).toHaveBeenCalledTimes(2);
  });
});
