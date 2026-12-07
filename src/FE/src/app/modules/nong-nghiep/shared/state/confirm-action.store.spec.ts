import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { TranslateService } from '@ngx-translate/core';
import { Observable, of, throwError } from 'rxjs';

import { ApiFailure, ApiFailureError } from '../../../../core/http/api-result.model';
import { ToastService } from '../../../../core/toast/toast.service';
import { DialogService } from '../../../../shared/components/dialog-host/dialog.service';
import { ConfirmActionStore, type ConfirmRequest } from './confirm-action.store';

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
  return new ApiFailureError(body, 422);
}

describe('ConfirmActionStore', () => {
  let dialogs: { notify: ReturnType<typeof vi.fn> };
  let store: ConfirmActionStore;
  let toast: ToastService;
  const done = vi.fn();

  const request = (run: () => Observable<unknown>): ConfirmRequest => ({
    severity: 'danger',
    title: 'Xoá?',
    message: 'Không hoàn tác',
    confirmLabel: 'Xoá',
    run,
    success: 'Đã xoá',
    done,
    notFoundCode: 'X.NOT_FOUND',
    inUse: {
      code: 'X.IN_USE',
      title: 'Không xoá được',
      message: (name) => `${name ?? '?'} đang được dùng`,
      places: [
        { param: 'PlotCount', key: 'k.plots' },
        { param: 'BoardCount', key: 'k.board' },
      ],
      hint: 'Hãy ngừng hoạt động',
    },
    blocked: { code: 'X.BLOCKED', message: 'Còn mùa vụ' },
  });

  beforeEach(() => {
    done.mockReset();
    dialogs = { notify: vi.fn(() => of(undefined)) };
    const translate = {
      instant: (key: string, p?: { count?: number }) => `${key}:${p?.count ?? ''}`,
    } as unknown as TranslateService;
    TestBed.configureTestingModule({
      providers: [
        provideZonelessChangeDetection(),
        ConfirmActionStore,
        { provide: DialogService, useValue: dialogs },
        { provide: TranslateService, useValue: translate },
      ],
    });
    store = TestBed.inject(ConfirmActionStore);
    toast = TestBed.inject(ToastService);
  });

  it('xác nhận xong: đóng hộp, toast câu thành công, gọi done; chưa xác nhận thì lệnh không chạy', () => {
    const run = vi.fn(() => of(undefined));
    const toastSpy = vi.spyOn(toast, 'thanhCong');
    store.ask(request(run));
    expect(run).not.toHaveBeenCalled();
    expect(store.request()).not.toBeNull();
    store.confirm();
    expect(run).toHaveBeenCalledTimes(1);
    expect(store.request()).toBeNull();
    expect(toastSpy).toHaveBeenCalledWith('Đã xoá');
    expect(done).toHaveBeenCalledTimes(1);
  });

  it('IN_USE: đóng hộp, mở hộp thông báo warning nêu các nơi dùng (bỏ số 0) và gợi ý', () => {
    store.ask(
      request(() =>
        throwError(() => apiError('X.IN_USE', { Name: 'Hộ A', PlotCount: '2', BoardCount: '0' })),
      ),
    );
    store.confirm();
    expect(store.request()).toBeNull();
    expect(done).not.toHaveBeenCalled();
    const arg = dialogs.notify.mock.calls[0][0] as { tone: string; message: string };
    expect(arg.tone).toBe('warning');
    expect(arg.message).toContain('Hộ A đang được dùng');
    expect(arg.message).toContain('k.plots:2');
    expect(arg.message).not.toContain('k.board');
    expect(arg.message).toContain('Hãy ngừng hoạt động');
  });

  it('mã bị chặn bởi luật nghiệp vụ (còn mùa vụ): hộp thông báo warning với câu của màn, không toast', () => {
    const toastSpy = vi.spyOn(toast, 'thanhCong');
    store.ask(request(() => throwError(() => apiError('X.BLOCKED'))));
    store.confirm();
    expect(store.request()).toBeNull();
    expect((dialogs.notify.mock.calls[0][0] as { message: string }).message).toBe('Còn mùa vụ');
    expect(toastSpy).not.toHaveBeenCalled();
  });

  it('404: hộp ở lại với câu lỗi; đóng hộp thì nơi dùng tải lại', () => {
    store.ask(request(() => throwError(() => apiError('X.NOT_FOUND'))));
    store.confirm();
    expect(store.request()).not.toBeNull();
    expect(store.error()).not.toBeNull();
    store.cancel();
    expect(store.request()).toBeNull();
    expect(done).toHaveBeenCalledTimes(1);
  });
});
