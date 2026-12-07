import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { TranslateService } from '@ngx-translate/core';
import { of, throwError } from 'rxjs';
import type { Mocked } from 'vitest';

import { ApiFailure, ApiFailureError } from '../../../../core/http/api-result.model';
import { ToastService } from '../../../../core/toast/toast.service';
import { DialogService } from '../../../../shared/components/dialog-host/dialog.service';
import { CLASS_ERROR } from '../models/class.model';
import { ClassesService } from '../services/classes.service';
import { ClassDeleteStore } from './class-delete.store';

function apiError(
  code: string,
  messageParams: Record<string, string> | null = null,
): ApiFailureError {
  const body: ApiFailure = {
    success: false,
    data: null,
    error: { code, type: 'BusinessRule', message: code, messageParams, fieldErrors: null },
    traceId: 't',
  };
  return new ApiFailureError(body, code === CLASS_ERROR.notFound ? 404 : 422);
}

describe('ClassDeleteStore', () => {
  let service: Mocked<Pick<ClassesService, 'delete'>>;
  let dialogs: { notify: ReturnType<typeof vi.fn> };
  let store: ClassDeleteStore;
  let toast: ToastService;
  const hooks = { deleted: vi.fn(), stale: vi.fn() };

  beforeEach(() => {
    hooks.deleted.mockReset();
    hooks.stale.mockReset();
    service = { delete: vi.fn<ClassesService['delete']>() };
    dialogs = { notify: vi.fn(() => of(undefined)) };
    const translate = { instant: (key: string) => `[${key}]` } as unknown as TranslateService;
    TestBed.configureTestingModule({
      providers: [
        provideZonelessChangeDetection(),
        ClassDeleteStore,
        { provide: ClassesService, useValue: service },
        { provide: DialogService, useValue: dialogs },
        { provide: TranslateService, useValue: translate },
      ],
    });
    store = TestBed.inject(ClassDeleteStore);
    toast = TestBed.inject(ToastService);
  });

  it('xoá xong: đóng hộp, toast, gọi deleted', () => {
    service.delete.mockReturnValue(of(undefined));
    const toastSpy = vi.spyOn(toast, 'thanhCong');
    store.ask({ id: 'c1', name: 'Toán 9A' });
    store.confirm(hooks);
    expect(service.delete).toHaveBeenCalledWith('c1');
    expect(store.target()).toBeNull();
    expect(toastSpy).toHaveBeenCalledWith('[trungTam.classes.toast.deleted]');
    expect(hooks.deleted).toHaveBeenCalledTimes(1);
  });

  it('IN_USE: đóng hộp xác nhận, mở hộp thông báo warning nêu số lượt ghi danh và gợi ý (CH-TB-06)', () => {
    service.delete.mockReturnValue(
      throwError(() => apiError(CLASS_ERROR.inUse, { Name: 'Toán 9A', EnrollmentCount: '3' })),
    );
    store.ask({ id: 'c1', name: 'Toán 9A' });
    store.confirm(hooks);
    expect(store.target()).toBeNull();
    expect(hooks.deleted).not.toHaveBeenCalled();
    const arg = dialogs.notify.mock.calls[0][0] as { tone: string; message: string };
    expect(arg.tone).toBe('warning');
    expect(arg.message).toContain('[trungTam.classes.inUse.byEnrollments]');
    expect(arg.message).toContain('[trungTam.classes.inUse.hint]');
  });

  it('404: hộp ở lại với câu lỗi; đóng hộp thì báo nơi dùng tải lại (K5)', () => {
    service.delete.mockReturnValue(throwError(() => apiError(CLASS_ERROR.notFound)));
    store.ask({ id: 'c1', name: 'Toán 9A' });
    store.confirm(hooks);
    expect(store.target()).not.toBeNull();
    expect(store.error()).not.toBeNull();
    store.cancel(hooks);
    expect(store.target()).toBeNull();
    expect(hooks.stale).toHaveBeenCalledTimes(1);
  });
});
