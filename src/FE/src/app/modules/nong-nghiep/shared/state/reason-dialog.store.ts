import { Injectable, computed, inject, signal } from '@angular/core';
import { FormControl, Validators } from '@angular/forms';
import { TranslateService } from '@ngx-translate/core';
import { type Observable, finalize } from 'rxjs';

import { ApiFailureError } from '../../../../core/http/api-result.model';
import { dichLoiBatKy } from '../../../../core/http/dich-loi';
import { ToastService } from '../../../../core/toast/toast.service';
import { fieldErrorsText } from '../../../../shared/forms/field-errors-text';
import { textRequired } from './form-rules';

/** Trần độ dài lý do — khởi điểm của spec màn 52 (C6; *Cần chốt chung* 7), máy chủ phán quyết cuối (card: 500). */
export const REASON_MAX = 500;

/** Một việc cần lý do: Huỷ mùa vụ, Yêu cầu làm lại. Câu đã dịch do nơi dùng đưa vào. */
export interface ReasonRequest {
  /** "Huỷ mùa vụ {{name}}?" — nêu hành động và tên đối tượng. */
  readonly title: string;
  /** Hậu quả cụ thể, không "Bạn có chắc?". */
  readonly message: string;
  /** Nhãn ô — "Lý do". */
  readonly label: string;
  /** Nhãn nút hành động: chính hành động ("Huỷ mùa vụ"), không "Xác nhận". */
  readonly confirmLabel: string;
  /** Nút đóng hộp — "Đóng" (để không lẫn "Huỷ" với "Huỷ mùa vụ"). */
  readonly closeLabel: string;
  readonly run: (reason: string) => Observable<unknown>;
  /** Câu toast thành công, đã dịch. */
  readonly success: string;
  /** Việc của nơi dùng sau khi xong (tải lại bản ghi, về danh sách). */
  readonly done: () => void;
  /** Mã "không tìm thấy" — bản ghi đã mất dưới chân: hộp đóng rồi nơi dùng tải lại. */
  readonly notFoundCode?: string;
  /** Xử lý lỗi theo cách riêng (trạng thái đã đổi: hộp thông báo). Trả `true` khi đã xử lý — hộp đóng. */
  readonly handleFailure?: (err: unknown) => boolean;
}

/**
 * Hộp nhập lý do dùng chung của Pha 2 (spec màn 52, C6): một ô nhiều dòng bắt buộc kèm bộ đếm, nút hành động mang tên chính hành
 * động, thành công thì toast và `done`. Dùng lại cho Huỷ mùa vụ (spec màn 55) và Yêu cầu làm lại (spec màn 57). Cấp ở
 * `providers` của trang (ADR-0049); store là chủ ghi duy nhất của các tín hiệu.
 */
@Injectable()
export class ReasonDialogStore {
  private readonly translate = inject(TranslateService);
  private readonly toast = inject(ToastService);

  readonly control = new FormControl('', {
    nonNullable: true,
    validators: [textRequired, Validators.maxLength(REASON_MAX)],
  });
  readonly max = REASON_MAX;

  private readonly _request = signal<ReasonRequest | null>(null);
  readonly request = this._request.asReadonly();
  readonly open = computed(() => this._request() !== null);
  private readonly _busy = signal(false);
  readonly busy = this._busy.asReadonly();
  private readonly _error = signal<string | null>(null);
  readonly error = this._error.asReadonly();
  private readonly _submitted = signal(false);
  private readonly _failedSubmits = signal(0);
  /** Tăng mỗi lần bấm hành động mà ô không hợp lệ — hộp đưa focus về ô lý do. */
  readonly failedSubmits = this._failedSubmits.asReadonly();
  /** Nhịp đánh thức `fieldError` (điều khiển của Angular không phải signal). */
  private readonly tick = signal(0);
  private stale = false;

  /** Câu dưới ô: trống → "Vui lòng nhập lý do."; quá dài → "Tối đa 500 ký tự." */
  readonly fieldError = computed<string | null>(() => {
    const request = this._request();
    this.tick();
    const errors = this.control.errors;
    if (request === null || errors === null) return null;
    if (!this.control.touched && !this._submitted()) return null;
    if (errors['required']) {
      return this.translate.instant('nongNghiep.chung.validation.required', {
        tenTruong: request.label.toLowerCase(),
      }) as string;
    }
    return this.translate.instant('nongNghiep.chung.validation.maxLength', {
      max: REASON_MAX,
    }) as string;
  });

  ask(request: ReasonRequest): void {
    this.control.reset('');
    this._submitted.set(false);
    this._error.set(null);
    this.stale = false;
    this._request.set(request);
  }

  /** Template gọi khi gõ hay rời ô để `fieldError` tính lại. */
  touched(): void {
    this.tick.update((n) => n + 1);
  }

  /** [Đóng], Esc: đang gửi thì không đóng. Bản ghi đã mất thì nơi dùng tải lại sau khi hộp đóng. */
  close(): void {
    if (this._busy()) return;
    const request = this._request();
    this._request.set(null);
    if (this.stale) {
      this.stale = false;
      request?.done();
    }
  }

  submit(): void {
    const request = this._request();
    if (request === null || this._busy()) return;
    this._submitted.set(true);
    this.control.markAsTouched();
    this.touched();
    if (this.control.invalid) {
      this._failedSubmits.update((n) => n + 1);
      return;
    }
    this._busy.set(true);
    this._error.set(null);
    request
      .run(this.control.value.trim())
      .pipe(finalize(() => this._busy.set(false)))
      .subscribe({
        next: () => {
          this._request.set(null);
          this.toast.thanhCong(request.success);
          request.done();
        },
        error: (err: unknown) => this.failed(request, err),
      });
  }

  private failed(request: ReasonRequest, err: unknown): void {
    if (request.handleFailure?.(err)) {
      this._request.set(null);
      request.done();
      return;
    }
    const code = err instanceof ApiFailureError ? err.body?.error.code : undefined;
    if (request.notFoundCode && code === request.notFoundCode) this.stale = true;
    this._error.set(dichLoiBatKy(this.translate, err, (l) => fieldErrorsText(this.translate, l)));
  }
}
