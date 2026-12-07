import { Injectable, computed, inject, signal } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { finalize } from 'rxjs';

import { ApiFailureError } from '../../../../core/http/api-result.model';
import { dichLoiBatKy } from '../../../../core/http/dich-loi';
import { ToastService } from '../../../../core/toast/toast.service';
import { DialogService } from '../../../../shared/components/dialog-host/dialog.service';
import { fieldErrorsText } from '../../../../shared/forms/field-errors-text';
import { monthLabel } from '../../classes/state/class-fee-lookup';
import {
  CONCURRENCY_CONFLICT,
  RECEIVABLE_ERROR,
  type Receivable,
} from '../models/receivable.model';
import { ReceivablesService } from '../services/receivables.service';
import type { ReceivableChangeHooks } from './receivable-dialog-flow';

/** Việc nơi dùng làm sau khi xoá xong; `changed` khi khoản đã đổi hay mất dưới chân người dùng (tải lại, K5). */
export interface ReceivableDeleteHooks extends ReceivableChangeHooks {
  /** Xoá xong: danh sách tải lại; trang chi tiết về danh sách (khoản không còn để xem). */
  readonly deleted: () => void;
}

/**
 * Hộp H6 — Xoá khoản chưa có giao dịch (K4 của Screens/40, dùng chung cho danh sách và chi tiết): hộp xác nhận mức `danger`
 * (`CH-TB-05`); khoản đã có giao dịch mà vẫn bị gửi lệnh xoá (dữ liệu đổi giữa lúc mở và lúc bấm) thì máy chủ từ chối 422
 * `TRUNGTAM.RECEIVABLE.HAS_PAYMENTS` và hộp thông báo `warning` nêu số giao dịch (HP-TB-07, CH-TB-06). Cấp ở `providers`
 * của trang (ADR-0049).
 */
@Injectable()
export class ReceivableDeleteStore {
  private readonly service = inject(ReceivablesService);
  private readonly translate = inject(TranslateService);
  private readonly toast = inject(ToastService);
  private readonly dialogs = inject(DialogService);

  private readonly _target = signal<Receivable | null>(null);
  /** Khoản đang chờ xác nhận xoá; `null` là hộp đóng. */
  readonly target = this._target.asReadonly();
  private readonly _busy = signal(false);
  readonly busy = this._busy.asReadonly();
  private readonly _error = signal<string | null>(null);
  readonly error = this._error.asReadonly();
  private stale = false;
  private hooks: ReceivableDeleteHooks | null = null;

  /** Tiêu đề hộp: nêu học sinh và tháng. */
  readonly title = computed(() => this.text('trungTam.receivables.delete.confirmTitle'));
  /** Mô tả hậu quả: biến khỏi danh sách, mã tham chiếu không được cấp lại, không hoàn tác. */
  readonly message = computed(() => this.text('trungTam.receivables.delete.confirmMessage'));

  ask(target: Receivable, hooks: ReceivableDeleteHooks): void {
    this._error.set(null);
    this.stale = false;
    this.hooks = hooks;
    this._target.set(target);
  }

  cancel(): void {
    if (this._busy()) return;
    this._target.set(null);
    if (this.stale) {
      this.stale = false;
      this.hooks?.changed();
    }
  }

  confirm(): void {
    const target = this._target();
    if (!target || this._busy()) return;
    this._busy.set(true);
    this._error.set(null);
    this.service
      .delete(target.id)
      .pipe(finalize(() => this._busy.set(false)))
      .subscribe({
        next: () => {
          this._target.set(null);
          this.toast.thanhCong(
            this.translate.instant(
              'trungTam.receivables.toast.deleted',
              this.params(target),
            ) as string,
          );
          this.hooks?.deleted();
        },
        error: (err: unknown) => this.fail(target, err),
      });
  }

  private fail(target: Receivable, err: unknown): void {
    const code = err instanceof ApiFailureError ? err.body?.error.code : undefined;
    if (err instanceof ApiFailureError && code === RECEIVABLE_ERROR.hasPayments) {
      this._target.set(null);
      this.notifyInUse(target, err);
      this.hooks?.changed();
      return;
    }
    if (code === RECEIVABLE_ERROR.notFound || code === CONCURRENCY_CONFLICT) this.stale = true;
    this._error.set(dichLoiBatKy(this.translate, err, (l) => fieldErrorsText(this.translate, l)));
  }

  /** Hộp thông báo `warning` (HP-TB-07): câu nêu tên và tháng, dòng số giao dịch (từ `messageParams.PaymentCount`), gợi ý. */
  private notifyInUse(target: Receivable, err: ApiFailureError): void {
    const t = (key: string, p?: object): string => this.translate.instant(key, p) as string;
    const count = Number(err.body?.error.messageParams?.['PaymentCount'] ?? 0);
    const lines = [t('trungTam.receivables.inUse.message', this.params(target))];
    if (count > 0) lines.push(t('trungTam.receivables.inUse.byPayments', { count }));
    lines.push(t('trungTam.receivables.inUse.hint'));
    this.dialogs
      .notify({
        title: t('trungTam.receivables.inUse.title'),
        message: lines.join('\n'),
        tone: 'warning',
      })
      .subscribe();
  }

  private params(target: Receivable): { name: string; month: string; code: string } {
    return {
      name: target.studentName,
      month: monthLabel(target.billingMonth),
      code: target.referenceCode,
    };
  }

  private text(key: string): string {
    const target = this._target();
    return target === null ? '' : (this.translate.instant(key, this.params(target)) as string);
  }
}
