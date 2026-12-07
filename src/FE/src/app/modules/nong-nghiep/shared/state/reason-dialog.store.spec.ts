import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { TranslateService } from '@ngx-translate/core';
import { type Observable, of, throwError } from 'rxjs';

import { ApiFailure, ApiFailureError } from '../../../../core/http/api-result.model';
import { ToastService } from '../../../../core/toast/toast.service';
import { REASON_MAX, ReasonDialogStore, type ReasonRequest } from './reason-dialog.store';

function apiError(code: string): ApiFailureError {
  const body: ApiFailure = {
    success: false,
    data: null,
    error: { code, type: 'BusinessRule', message: code, messageParams: null, fieldErrors: null },
    traceId: 't',
  };
  return new ApiFailureError(body, 422);
}

describe('ReasonDialogStore — hộp nhập lý do (spec màn 52, C6)', () => {
  let store: ReasonDialogStore;
  let toast: ToastService;
  const done = vi.fn();

  const request = (
    run: (reason: string) => Observable<unknown>,
    extra: Partial<ReasonRequest> = {},
  ): ReasonRequest => ({
    title: 'Huỷ mùa vụ A?',
    message: 'Không hoàn tác',
    label: 'Lý do',
    confirmLabel: 'Huỷ mùa vụ',
    closeLabel: 'Đóng',
    run,
    success: 'Đã huỷ',
    done,
    notFoundCode: 'X.NOT_FOUND',
    ...extra,
  });

  beforeEach(() => {
    done.mockReset();
    const translate = {
      instant: (key: string, p?: { tenTruong?: string; max?: number }) =>
        `${key}:${p?.tenTruong ?? p?.max ?? ''}`,
    } as unknown as TranslateService;
    TestBed.configureTestingModule({
      providers: [
        provideZonelessChangeDetection(),
        ReasonDialogStore,
        { provide: TranslateService, useValue: translate },
      ],
    });
    store = TestBed.inject(ReasonDialogStore);
    toast = TestBed.inject(ToastService);
  });

  it('mở hộp: ô lý do trống, chưa lỗi; bấm hành động khi trống thì không gửi, lỗi dưới ô và báo trang đưa focus về ô', () => {
    const run = vi.fn(() => of(undefined));
    store.ask(request(run));
    expect(store.open()).toBe(true);
    expect(store.fieldError()).toBeNull();
    store.submit();
    expect(run).not.toHaveBeenCalled();
    expect(store.fieldError()).toBe('nongNghiep.chung.validation.required:lý do');
    expect(store.failedSubmits()).toBe(1);
  });

  it('lý do chỉ khoảng trắng coi như trống; quá 500 ký tự là lỗi độ dài', () => {
    store.ask(request(() => of(undefined)));
    store.control.setValue('   ');
    store.submit();
    expect(store.fieldError()).toContain('required');
    store.control.setValue('x'.repeat(REASON_MAX + 1));
    store.touched();
    expect(store.fieldError()).toBe('nongNghiep.chung.validation.maxLength:500');
  });

  it('có lý do: gửi lý do đã cắt khoảng trắng, xong thì đóng hộp, toast thành công, gọi done', () => {
    const run = vi.fn(() => of(undefined));
    store.ask(request(run));
    store.control.setValue('  Mất mùa do úng  ');
    store.submit();
    expect(run).toHaveBeenCalledWith('Mất mùa do úng');
    expect(store.open()).toBe(false);
    expect(done).toHaveBeenCalledTimes(1);
    toast.clear();
  });

  it('hộp mở lại là hộp mới: ô lý do về trống, không còn lỗi cũ', () => {
    store.ask(request(() => of(undefined)));
    store.control.setValue('abc');
    store.close();
    store.ask(request(() => of(undefined)));
    expect(store.control.value).toBe('');
    expect(store.fieldError()).toBeNull();
  });

  it('lỗi máy chủ: hộp ở lại với câu lỗi; mã không-tìm-thấy thì đóng hộp xong nơi dùng tải lại', () => {
    store.ask(request(() => throwError(() => apiError('X.NOT_FOUND'))));
    store.control.setValue('lý do');
    store.submit();
    expect(store.open()).toBe(true);
    expect(store.error()).not.toBeNull();
    expect(done).not.toHaveBeenCalled();
    store.close();
    expect(store.open()).toBe(false);
    expect(done).toHaveBeenCalledTimes(1);
  });

  it('lỗi do nơi dùng tự xử lý (trạng thái đã đổi): hộp đóng và done chạy đúng một lần', () => {
    const handleFailure = vi.fn(() => true);
    store.ask(request(() => throwError(() => apiError('X.INVALID_STATUS')), { handleFailure }));
    store.control.setValue('lý do');
    store.submit();
    expect(handleFailure).toHaveBeenCalledTimes(1);
    expect(store.open()).toBe(false);
    expect(done).toHaveBeenCalledTimes(1);
  });
});
