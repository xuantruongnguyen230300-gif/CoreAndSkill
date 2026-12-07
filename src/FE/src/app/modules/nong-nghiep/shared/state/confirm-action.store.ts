import { Injectable, inject, signal } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { Observable, finalize } from 'rxjs';

import { ApiFailureError } from '../../../../core/http/api-result.model';
import { dichLoiBatKy } from '../../../../core/http/dich-loi';
import { ToastService } from '../../../../core/toast/toast.service';
import { DialogService } from '../../../../shared/components/dialog-host/dialog.service';
import { fieldErrorsText } from '../../../../shared/forms/field-errors-text';

/** Một dòng "nơi dùng" của hộp *đang được dùng*: số lấy từ `messageParams[param]`, bỏ dòng có số 0. */
export interface InUsePlace {
  readonly param: string;
  /** Khoá dịch của dòng, nhận `{{count}}`. */
  readonly key: string;
}

/** Cách xử lý mã lỗi *đang được dùng* của máy chủ (CH-TB-06): hộp thông báo `warning` nêu các nơi dùng. */
export interface InUseHandling {
  readonly code: string;
  readonly title: string;
  /** Câu nêu tên, đã dịch, nhận tên từ `messageParams.Name` nếu có. */
  readonly message: (name: string | null) => string;
  readonly places: readonly InUsePlace[];
  /** Dòng nơi dùng đọc từ `messageParams` theo cách riêng (danh sách tên mùa vụ cách nhau bằng dấu phẩy); thêm sau `places`. */
  readonly extraLines?: (
    params: Readonly<Record<string, string>> | null | undefined,
  ) => readonly string[];
  readonly hint: string;
}

/** Một việc cần xác nhận rồi gọi máy chủ: xoá, ngừng/kích hoạt lại, loại bỏ khỏi nhóm, gỡ thành viên. */
export interface ConfirmRequest {
  /** `ask` — việc không mất dữ liệu (Xuất bản, Duyệt); `warning` — đổi hiệu lực; `danger` — không hoàn tác (spec màn 52, C6). */
  readonly severity: 'ask' | 'danger' | 'warning';
  readonly title: string;
  readonly message: string;
  readonly confirmLabel: string;
  /** Lệnh gọi máy chủ; chỉ chạy khi người dùng xác nhận. */
  readonly run: () => Observable<unknown>;
  /** Câu toast sau khi xong, đã dịch. */
  readonly success: string;
  /** Việc của nơi dùng sau khi xong (tải lại lưới, về danh sách…). */
  readonly done: () => void;
  readonly inUse?: InUseHandling;
  /** Mã lỗi mà máy chủ từ chối vì luật nghiệp vụ: hộp thông báo `warning` với câu này (NH-AC-04.2). */
  readonly blocked?: { readonly code: string; readonly message: string };
  /** Mã lỗi "không tìm thấy": dòng đã mất dưới chân — nơi dùng tải lại sau khi hộp đóng. */
  readonly notFoundCode?: string;
  /**
   * Xử lý lỗi theo cách riêng của việc (xuất bản thiếu nội dung: hộp thông báo nêu chỗ thiếu). Trả `true` khi đã xử lý — hộp
   * xác nhận đóng, store không hiện lỗi trong hộp.
   */
  readonly handleFailure?: (err: unknown) => boolean;
}

/**
 * Hộp xác nhận chung của màn Tổ chức sản xuất (K9): một thực thể cho mỗi nơi dùng (cấp ở `providers` của trang hay
 * component, ADR-0049). Store giữ yêu cầu đang hỏi; hộp `core-dialog-confirm` ở template đọc `request`, `busy`, `error`.
 */
@Injectable()
export class ConfirmActionStore {
  private readonly translate = inject(TranslateService);
  private readonly toast = inject(ToastService);
  private readonly dialogs = inject(DialogService);

  private readonly _request = signal<ConfirmRequest | null>(null);
  readonly request = this._request.asReadonly();
  private readonly _busy = signal(false);
  readonly busy = this._busy.asReadonly();
  private readonly _error = signal<string | null>(null);
  readonly error = this._error.asReadonly();
  private stale = false;
  private staleHook: (() => void) | null = null;

  ask(request: ConfirmRequest): void {
    this._error.set(null);
    this.stale = false;
    this.staleHook = request.done;
    this._request.set(request);
  }

  cancel(): void {
    if (this._busy()) return;
    this._request.set(null);
    if (this.stale) {
      this.stale = false;
      this.staleHook?.();
    }
  }

  confirm(): void {
    const request = this._request();
    if (!request || this._busy()) return;
    this._busy.set(true);
    this._error.set(null);
    request
      .run()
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

  private failed(request: ConfirmRequest, err: unknown): void {
    const failure = err instanceof ApiFailureError ? err : null;
    const code = failure?.body?.error.code;
    if (request.handleFailure?.(err)) {
      this._request.set(null);
      return;
    }
    if (failure && request.inUse && code === request.inUse.code) {
      this._request.set(null);
      this.notifyInUse(request.inUse, failure);
      return;
    }
    if (request.blocked && code === request.blocked.code) {
      this._request.set(null);
      this.dialogs
        .notify({
          title: request.title,
          message: request.blocked.message,
          tone: 'warning',
        })
        .subscribe();
      return;
    }
    if (request.notFoundCode && code === request.notFoundCode) this.stale = true;
    this._error.set(dichLoiBatKy(this.translate, err, (l) => fieldErrorsText(this.translate, l)));
  }

  private notifyInUse(handling: InUseHandling, failure: ApiFailureError): void {
    const params = failure.body?.error.messageParams;
    const lines = [handling.message(params?.['Name'] ?? null)];
    for (const place of handling.places) {
      const count = Number(params?.[place.param] ?? 0);
      if (count > 0) lines.push(this.translate.instant(place.key, { count }) as string);
    }
    if (handling.extraLines) lines.push(...handling.extraLines(params));
    lines.push(handling.hint);
    this.dialogs
      .notify({ title: handling.title, message: lines.join('\n'), tone: 'warning' })
      .subscribe();
  }
}
