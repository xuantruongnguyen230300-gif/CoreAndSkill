import { signal } from '@angular/core';
import type { AbstractControl } from '@angular/forms';
import type { TranslateService } from '@ngx-translate/core';
import { Observable, finalize } from 'rxjs';

import { ApiFailureError } from '../../../../core/http/api-result.model';
import { cauLoiKhongPhaiApi } from '../../../../core/http/dich-loi';
import { CONCURRENCY_CONFLICT, RECEIVABLE_ERROR } from '../models/receivable.model';

/** Mã làm khoản hay giao dịch đã cũ: gửi lại vô ích, màn tải lại khi hộp đóng (K5). */
const STALE_CODES: readonly string[] = [
  CONCURRENCY_CONFLICT,
  RECEIVABLE_ERROR.notFound,
  RECEIVABLE_ERROR.paymentNotFound,
];

/** Việc trang làm sau khi hộp ghi xong hoặc đóng sau một bản ghi đã cũ: tải lại khoản (và dải tổng, danh sách). */
export interface ReceivableChangeHooks {
  readonly changed: () => void;
}

/**
 * Luồng chung của một hộp form Học phí (K3 của Screens/40): mở, lưu, đóng, hỏi trước khi bỏ thay đổi, bản ghi đã cũ. Lớp
 * thuần, KHÔNG phải `@Injectable` — mỗi store hộp giữ một thể hiện (cùng khuôn `StudentSearch`) để năm hộp không viết lại
 * cùng ~100 dòng tín hiệu. Store chủ vẫn là chủ ghi DUY NHẤT của nội dung hộp; lớp này chỉ giữ phần vòng đời.
 */
export class ReceivableDialogFlow {
  private readonly _open = signal(false);
  readonly open = this._open.asReadonly();
  private readonly _saving = signal(false);
  readonly saving = this._saving.asReadonly();
  private readonly _submitted = signal(false);
  /** Đã bấm nút chính ít nhất một lần — lỗi dưới ô hiện cả ô chưa chạm. */
  readonly submitted = this._submitted.asReadonly();
  private readonly _failedSubmits = signal(0);
  /** Tăng mỗi lần bấm nút chính mà form không hợp lệ — hộp đưa focus về ô sai đầu tiên (fe-ui-conventions.md §6.2). */
  readonly failedSubmits = this._failedSubmits.asReadonly();
  private readonly _error = signal<string | null>(null);
  /** Câu cho khu lỗi chung đầu thân hộp: lỗi không gắn được vào ô nào (409, 404, mất kết nối). */
  readonly error = this._error.asReadonly();
  private readonly _stale = signal(false);
  /** Bản ghi đã cũ (409, 404): nút chính vô hiệu; người dùng đọc rồi đóng. */
  readonly stale = this._stale.asReadonly();
  private readonly _confirmDiscard = signal(false);
  /** `Dialog` chỉ phát `dismissAttempted` khi `dirty`; nó KHÔNG tự đóng — hộp hỏi "ở lại hay bỏ" (CH-TB-08). */
  readonly confirmDiscard = this._confirmDiscard.asReadonly();

  private onStale: (() => void) | null = null;

  constructor(
    private readonly form: AbstractControl,
    private readonly translate: TranslateService,
  ) {}

  /** Mở hộp; `onStale` chạy khi hộp đóng sau một bản ghi đã cũ. Store đã đặt lại form trước đó. */
  begin(onStale: () => void): void {
    this.onStale = onStale;
    this._submitted.set(false);
    this._error.set(null);
    this._stale.set(false);
    this._confirmDiscard.set(false);
    this._open.set(true);
  }

  /** Đóng hộp; bản ghi đã cũ thì báo trang tải lại (K5). Bị chặn khi đang lưu. */
  close(): void {
    if (this._saving()) return;
    this._open.set(false);
    this._confirmDiscard.set(false);
    if (this._stale()) {
      this._stale.set(false);
      this.onStale?.();
    }
  }

  /** Nút [Huỷ] / [Đóng] và `Esc` khi form đã đổi: đang lưu thì không gì xảy ra; cũ hay chưa đổi thì đóng; còn lại hỏi. */
  cancel(): void {
    if (this._saving()) return;
    if (this._stale() || !this.form.dirty) this.close();
    else this._confirmDiscard.set(true);
  }

  keepEditing(): void {
    this._confirmDiscard.set(false);
  }

  discard(): void {
    this._confirmDiscard.set(false);
    this.close();
  }

  /** Cổng của nút chính: `false` khi đang lưu, bản ghi đã cũ, hay form không hợp lệ (đã đánh dấu, đếm lần hỏng). */
  submit(): boolean {
    if (this._saving() || this._stale()) return false;
    this._submitted.set(true);
    this._error.set(null);
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      this._failedSubmits.update((n) => n + 1);
      return false;
    }
    return true;
  }

  /**
   * Chạy lệnh ghi: xong thì đóng hộp rồi gọi `done`; hỏng thì `onFail` gắn lỗi vào ô và trả câu cho khu chung. 409, 404 làm
   * bản ghi cũ. `keepOpen`: hộp ở lại để đổi sang chế độ kết quả (H1). Lỗi không phải `ApiFailureError` (timeout, lỗi JS) là
   * câu mất kết nối chung.
   */
  run<T>(
    call: Observable<T>,
    done: (result: T) => void,
    onFail: (err: ApiFailureError) => string | null,
    keepOpen = false,
  ): void {
    this._saving.set(true);
    call.pipe(finalize(() => this._saving.set(false))).subscribe({
      next: (result) => {
        if (!keepOpen) this._open.set(false);
        done(result);
      },
      error: (err: unknown) => {
        if (!(err instanceof ApiFailureError)) {
          this._error.set(cauLoiKhongPhaiApi(this.translate));
          return;
        }
        const code = err.body?.error.code;
        if (code !== undefined && STALE_CODES.includes(code)) this._stale.set(true);
        this._error.set(onFail(err));
      },
    });
  }

  /** Đóng hộp ngay, không hỏi, không báo bản ghi cũ — chỗ hộp đã làm xong việc dù lệnh bị từ chối (đánh dấu khoản đã đóng đủ). */
  dismiss(): void {
    this._open.set(false);
    this._confirmDiscard.set(false);
  }

  /** Đặt câu cho khu lỗi chung — chỗ hộp cần báo một lỗi mà luồng không tự gắn. */
  fail(message: string | null): void {
    this._error.set(message);
  }
}
