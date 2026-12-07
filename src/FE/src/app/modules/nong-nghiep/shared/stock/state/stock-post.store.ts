import { Injectable, inject, signal } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { type Observable, finalize } from 'rxjs';

import { ApiFailureError } from '../../../../../core/http/api-result.model';
import { dichLoi, dichLoiBatKy } from '../../../../../core/http/dich-loi';
import { ToastService } from '../../../../../core/toast/toast.service';
import { DialogService } from '../../../../../shared/components/dialog-host/dialog.service';
import { fieldErrorsText } from '../../../../../shared/forms/field-errors-text';
import { STOCK_BLOCKED_CODES } from '../models/stock.model';

/** Một lần Ghi sổ (hay Điều chuyển, Cân bằng, Chốt sổ) cần người dùng xác nhận (khuôn `61-…` CT6). */
export interface StockPostRequest<R> {
  readonly title: string;
  readonly message: string;
  readonly confirmLabel: string;
  /** Mức hộp: mặc định `warning` (Ghi sổ đổi tồn); phê duyệt không mất dữ liệu thì `ask`. */
  readonly severity?: 'ask' | 'warning';
  /** Tiêu đề hộp thông báo khi bị chặn: "Chưa ghi sổ được phiếu {{soPhieu}}". */
  readonly blockedTitle: string;
  readonly run: () => Observable<R>;
  /** Câu toast thành công theo kết quả thật (số phiếu, số dòng). */
  readonly success: (result: R) => string;
  readonly done: (result: R) => void;
  /** Lỗi theo cách riêng của việc (lỗi theo ô của bước Lưu); trả `true` khi đã xử lý — hộp đóng. */
  readonly handleFailure?: (err: unknown) => boolean;
  /** Việc của nơi dùng sau khi hộp thông báo "bị chặn" đóng (tải lại, về trang xem). */
  readonly afterBlocked?: () => void;
  /** Mã lỗi bị chặn của riêng việc, cộng với mã chung của kho. */
  readonly blockedCodes?: readonly string[];
}

/**
 * Hộp xác nhận Ghi sổ của chứng từ kho — một thực thể cho mỗi nơi dùng (cấp ở `providers`, ADR-0049). Khác `ConfirmActionStore`
 * ở hai điểm: câu toast dựng từ KẾT QUẢ (số phiếu chỉ có sau khi lưu lần đầu) và lỗi "bị chặn" (vượt tồn, kỳ đã chốt, cùng lô
 * khác hạn, người khác vừa ghi sổ) mở hộp thông báo `warning` thay vì chữ trong hộp xác nhận (CT6).
 */
@Injectable()
export class StockPostStore {
  private readonly translate = inject(TranslateService);
  private readonly toast = inject(ToastService);
  private readonly dialogs = inject(DialogService);

  private readonly _request = signal<StockPostRequest<never> | null>(null);
  readonly request = this._request.asReadonly();
  private readonly _busy = signal(false);
  readonly busy = this._busy.asReadonly();
  private readonly _error = signal<string | null>(null);
  readonly error = this._error.asReadonly();

  ask<R>(request: StockPostRequest<R>): void {
    this._error.set(null);
    this._request.set(request as unknown as StockPostRequest<never>);
  }

  cancel(): void {
    if (!this._busy()) this._request.set(null);
  }

  confirm(): void {
    const request = this._request();
    if (request === null || this._busy()) return;
    this._busy.set(true);
    this._error.set(null);
    request
      .run()
      .pipe(finalize(() => this._busy.set(false)))
      .subscribe({
        next: (result) => {
          this._request.set(null);
          this.toast.thanhCong(request.success(result));
          request.done(result);
        },
        error: (err: unknown) => this.failed(request, err),
      });
  }

  private failed(request: StockPostRequest<never>, err: unknown): void {
    if (request.handleFailure?.(err)) {
      this._request.set(null);
      return;
    }
    if (err instanceof ApiFailureError) {
      const code = err.body?.error.code ?? '';
      if (STOCK_BLOCKED_CODES.includes(code) || request.blockedCodes?.includes(code)) {
        this._request.set(null);
        this.dialogs
          .notify({
            title: request.blockedTitle,
            message: dichLoi(this.translate, err.body, err.status),
            tone: 'warning',
          })
          .subscribe(() => request.afterBlocked?.());
        return;
      }
    }
    this._error.set(dichLoiBatKy(this.translate, err, (l) => fieldErrorsText(this.translate, l)));
  }
}
