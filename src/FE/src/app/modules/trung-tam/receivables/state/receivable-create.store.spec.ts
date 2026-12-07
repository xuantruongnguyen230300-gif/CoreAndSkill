import { provideZonelessChangeDetection, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { TranslateService } from '@ngx-translate/core';
import { of, throwError } from 'rxjs';

import type { MonthlyResult } from '../models/receivable.model';
import { ReceivablesService } from '../services/receivables.service';
import { ReceivableClassOptionsStore } from './receivable-class-options.store';
import { ReceivableCreateHooks, ReceivableCreateStore } from './receivable-create.store';
import { apiError } from './receivable.testing';

const RESULT: MonthlyResult = {
  month: '2026-09-01',
  createdCount: 3,
  existingCount: 1,
  skippedClasses: [{ classId: 'c2', className: 'Văn 9A' }],
};

describe('ReceivableCreateStore', () => {
  let createMonthly: ReturnType<typeof vi.fn>;
  let ensureLoaded: ReturnType<typeof vi.fn>;
  let hooks: { created: ReturnType<typeof vi.fn>; stale: ReturnType<typeof vi.fn> };
  let store: ReceivableCreateStore;

  beforeEach(() => {
    createMonthly = vi.fn().mockReturnValue(of(RESULT));
    ensureLoaded = vi.fn();
    hooks = { created: vi.fn(), stale: vi.fn() };
    const translate = {
      instant: (key: string, p?: object) => `[${key}${p ? JSON.stringify(p) : ''}]`,
    } as unknown as TranslateService;
    TestBed.configureTestingModule({
      providers: [
        provideZonelessChangeDetection(),
        ReceivableCreateStore,
        { provide: ReceivablesService, useValue: { createMonthly } },
        {
          provide: ReceivableClassOptionsStore,
          useValue: { options: signal([]), loading: signal(false), ensureLoaded },
        },
        { provide: TranslateService, useValue: translate },
      ],
    });
    store = TestBed.inject(ReceivableCreateStore);
    store.open(hooks as ReceivableCreateHooks);
  });

  it('open(): hộp mở ở chế độ nhập, Tháng là ngày đầu tháng hiện tại, Lớp trống, nạp danh mục lớp', () => {
    expect(store.flow.open()).toBe(true);
    expect(store.result()).toBeNull();
    expect(store.form.getRawValue().month).toMatch(/^\d{4}-\d{2}-01$/);
    expect(store.form.getRawValue().classId).toBeNull();
    expect(ensureLoaded).toHaveBeenCalled();
    expect(store.months().length).toBeGreaterThan(24);
  });

  it('save() để trống Lớp: gửi chỉ tháng (mọi lớp); xong thì CÙNG hộp đổi sang chế độ kết quả, chưa báo trang', () => {
    store.form.controls.month.setValue('2026-09-01');
    store.save();
    expect(createMonthly).toHaveBeenCalledWith({ month: '2026-09-01' });
    expect(store.flow.open()).toBe(true);
    expect(store.result()).toStrictEqual(RESULT);
    expect(store.form.dirty).toBe(false);
    expect(hooks.created).not.toHaveBeenCalled();
  });

  it('save() chọn một lớp: gửi kèm classId', () => {
    store.form.controls.month.setValue('2026-09-01');
    store.form.controls.classId.setValue('c1');
    store.save();
    expect(createMonthly).toHaveBeenCalledWith({ month: '2026-09-01', classId: 'c1' });
  });

  it('đóng ở chế độ kết quả: danh sách tải lại về trang 1; hộp mở lần sau lại ở chế độ nhập', () => {
    store.save();
    store.close();
    expect(store.flow.open()).toBe(false);
    expect(hooks.created).toHaveBeenCalledTimes(1);
    store.open(hooks as ReceivableCreateHooks);
    expect(store.result()).toBeNull();
  });

  it('cancel() ở chế độ kết quả đóng ngay, không hỏi bỏ thay đổi', () => {
    store.form.controls.classId.setValue('c1');
    store.form.markAsDirty();
    store.save();
    store.cancel();
    expect(store.flow.confirmDiscard()).toBe(false);
    expect(store.flow.open()).toBe(false);
  });

  it('tháng xa hơn tháng kế tiếp (HP-TB-10): lỗi hiện dưới ô Tháng, MaxMonth đọc là MM/yyyy; hộp ở lại', () => {
    createMonthly.mockReturnValueOnce(
      throwError(() =>
        apiError('TRUNGTAM.RECEIVABLE.MONTH_TOO_FAR', 422, { MaxMonth: '2026-12-01' }),
      ),
    );
    store.save();
    expect(store.flow.open()).toBe(true);
    expect(store.result()).toBeNull();
    expect(store.errors().month).toBe(
      '[loi.TRUNGTAM.RECEIVABLE.MONTH_TOO_FAR{"MaxMonth":"12/2026"}]',
    );
    expect(store.flow.error()).toBeNull();
  });

  it('409 CORE.CONCURRENCY.CONFLICT (thua lượt tạo đồng thời): câu ở khu lỗi chung, hộp cũ; đóng hộp thì trang tải lại', () => {
    createMonthly.mockReturnValueOnce(throwError(() => apiError('CORE.CONCURRENCY.CONFLICT', 409)));
    store.save();
    expect(store.flow.open()).toBe(true);
    expect(store.result()).toBeNull();
    expect(store.flow.stale()).toBe(true);
    expect(store.flow.error()).toBe('[loi.CORE.CONCURRENCY.CONFLICT{}]');
    store.save();
    expect(createMonthly).toHaveBeenCalledTimes(1);
    store.cancel();
    expect(store.flow.open()).toBe(false);
    expect(hooks.stale).toHaveBeenCalledTimes(1);
  });

  it('lớp không còn (CLASS_NOT_FOUND): lỗi hiện dưới ô Lớp', () => {
    createMonthly.mockReturnValueOnce(
      throwError(() => apiError('TRUNGTAM.RECEIVABLE.CLASS_NOT_FOUND')),
    );
    store.form.controls.classId.setValue('c9');
    store.save();
    expect(store.errors().classId).toBe('[loi.TRUNGTAM.RECEIVABLE.CLASS_NOT_FOUND{}]');
  });
});
