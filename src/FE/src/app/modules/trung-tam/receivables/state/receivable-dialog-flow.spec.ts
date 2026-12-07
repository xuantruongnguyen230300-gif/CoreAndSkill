import { FormControl, FormGroup, Validators } from '@angular/forms';
import type { TranslateService } from '@ngx-translate/core';
import { Subject, of, throwError } from 'rxjs';
import type { Mock } from 'vitest';

import { ReceivableDialogFlow } from './receivable-dialog-flow';
import { apiError } from './receivable.testing';

describe('ReceivableDialogFlow', () => {
  const translate = { instant: (key: string) => `[${key}]` } as unknown as TranslateService;
  let form: FormGroup<{ reason: FormControl<string> }>;
  let flow: ReceivableDialogFlow;
  let onStale: Mock<() => void>;

  beforeEach(() => {
    form = new FormGroup({
      reason: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
    });
    flow = new ReceivableDialogFlow(form, translate);
    onStale = vi.fn<() => void>();
    flow.begin(onStale);
  });

  it('begin(): hộp mở, sạch lỗi, chưa bấm nút chính', () => {
    expect(flow.open()).toBe(true);
    expect(flow.error()).toBeNull();
    expect(flow.stale()).toBe(false);
    expect(flow.submitted()).toBe(false);
  });

  it('submit() khi form không hợp lệ: không cho gửi, đánh dấu chạm mọi ô, tăng failedSubmits', () => {
    expect(flow.submit()).toBe(false);
    expect(flow.failedSubmits()).toBe(1);
    expect(flow.submitted()).toBe(true);
    expect(form.controls.reason.touched).toBe(true);
  });

  it('submit() khi hợp lệ cho gửi', () => {
    form.controls.reason.setValue('sổ cũ');
    expect(flow.submit()).toBe(true);
    expect(flow.failedSubmits()).toBe(0);
  });

  it('cancel(): form chưa đổi thì đóng ngay; đã đổi thì hỏi trước; discard() bỏ thay đổi và đóng', () => {
    flow.cancel();
    expect(flow.open()).toBe(false);

    flow.begin(onStale);
    form.controls.reason.setValue('x');
    form.markAsDirty();
    flow.cancel();
    expect(flow.open()).toBe(true);
    expect(flow.confirmDiscard()).toBe(true);
    flow.keepEditing();
    expect(flow.confirmDiscard()).toBe(false);
    flow.cancel();
    flow.discard();
    expect(flow.open()).toBe(false);
  });

  it('run() thành công: hộp đóng rồi gọi done với kết quả; keepOpen thì hộp ở lại', () => {
    const done = vi.fn();
    flow.run(of(7), done, () => null);
    expect(flow.open()).toBe(false);
    expect(done).toHaveBeenCalledWith(7);
    expect(flow.saving()).toBe(false);

    flow.begin(onStale);
    flow.run(of(8), done, () => null, true);
    expect(flow.open()).toBe(true);
  });

  it('run() đang chạy: saving bật, đóng bị chặn', () => {
    const pending = new Subject<number>();
    flow.run(pending, vi.fn(), () => null);
    expect(flow.saving()).toBe(true);
    flow.close();
    expect(flow.open()).toBe(true);
    pending.complete();
    expect(flow.saving()).toBe(false);
  });

  it('run() lỗi 409 hay 404: khoản cũ, nút chính bị chặn, câu lỗi do onFail trả; đóng hộp thì báo trang tải lại', () => {
    flow.run(
      throwError(() => apiError('CORE.CONCURRENCY.CONFLICT', 409)),
      vi.fn(),
      (err) => `câu:${err.body?.error.code}`,
    );
    expect(flow.stale()).toBe(true);
    expect(flow.error()).toBe('câu:CORE.CONCURRENCY.CONFLICT');
    expect(flow.submit()).toBe(false);
    expect(flow.open()).toBe(true);
    flow.close();
    expect(onStale).toHaveBeenCalledTimes(1);
    expect(flow.open()).toBe(false);
    expect(flow.stale()).toBe(false);

    flow.begin(onStale);
    flow.run(
      throwError(() => apiError('TRUNGTAM.PAYMENT.NOT_FOUND', 404)),
      vi.fn(),
      () => null,
    );
    expect(flow.stale()).toBe(true);
  });

  it('run() lỗi khác: hộp ở lại, KHÔNG cũ; lỗi không phải ApiFailureError là câu mất kết nối', () => {
    flow.run(
      throwError(() => apiError('TRUNGTAM.RECEIVABLE.AMOUNT_BELOW_PAID')),
      vi.fn(),
      () => 'dưới ô',
    );
    expect(flow.stale()).toBe(false);
    expect(flow.error()).toBe('dưới ô');
    flow.run(
      throwError(() => new Error('timeout')),
      vi.fn(),
      () => 'không dùng',
    );
    expect(flow.error()).toBe('[loi.CORE.CLIENT.NO_CONNECTION]');
  });

  it('dismiss(): đóng ngay không báo bản ghi cũ', () => {
    flow.dismiss();
    expect(flow.open()).toBe(false);
    expect(onStale).not.toHaveBeenCalled();
  });
});
