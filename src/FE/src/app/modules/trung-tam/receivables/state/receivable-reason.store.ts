import { Injectable, computed, inject, signal } from '@angular/core';
import { NonNullableFormBuilder } from '@angular/forms';
import type { AbstractControl } from '@angular/forms';
import { TranslateService } from '@ngx-translate/core';

import { ApiFailureError } from '../../../../core/http/api-result.model';
import { ToastService } from '../../../../core/toast/toast.service';
import { BangMaGocVaoO, applyFormFailure } from '../../../../shared/forms/apply-form-failure';
import { FORMAT_DEFAULTS } from '../../../../shared/pipes/format/format-pipes';
import { monthLabel } from '../../classes/state/class-fee-lookup';
import type { ReasonForm, ReasonFormErrors } from '../models/receivable-form.model';
import { RECEIVABLE_ERROR, type Payment, type Receivable } from '../models/receivable.model';
import { ReceivablesService } from '../services/receivables.service';
import { ReceivableDialogFlow, type ReceivableChangeHooks } from './receivable-dialog-flow';
import { buildReasonForm, receivableErrorText } from './receivable-form-group';
import { moneyText, withReadableParams } from './receivable-format';

/** Hộp nào đang mở: H4 Đánh dấu đã thanh toán hay H5 Huỷ giao dịch thu. */
export type ReasonMode = 'markPaid' | 'cancel';

/** Mã gốc hiện dưới ô Lý do: máy chủ báo thiếu lý do (HP-TB-04). */
const MA_GOC_VAO_O: BangMaGocVaoO<ReasonForm> = {
  [RECEIVABLE_ERROR.reasonRequired]: 'reason',
};

/**
 * Hai hộp chỉ có một ô lý do (Screens/42, màn Học phí): H4 Đánh dấu đã thanh toán (HP-US-03 phần b, HP-BR-06) và H5 Huỷ giao
 * dịch thu (HP-BR-09). Chung form và vòng đời nên chung một store; `mode` quyết hộp nào hiện, và hai hộp không bao giờ mở cùng
 * lúc. H4 gặp khoản đã đóng đủ (HP-TB-06) thì hộp đóng, hiện toast thông tin và trang tải lại — việc cần làm đã xong. H5 chỉ mở
 * từ trang chi tiết, từ một giao dịch không mang mã ngoài. Cấp ở `providers` của trang (ADR-0049), chết cùng màn.
 */
@Injectable()
export class ReceivableReasonStore {
  private readonly service = inject(ReceivablesService);
  private readonly translate = inject(TranslateService);
  private readonly toast = inject(ToastService);
  private readonly format = inject(FORMAT_DEFAULTS);

  readonly form = buildReasonForm(inject(NonNullableFormBuilder));
  readonly flow = new ReceivableDialogFlow(this.form, this.translate);

  private readonly _mode = signal<ReasonMode | null>(null);
  readonly mode = this._mode.asReadonly();
  /** Hộp H4 đang mở. */
  readonly markPaidOpen = computed(() => this.flow.open() && this._mode() === 'markPaid');
  /** Hộp H5 đang mở. */
  readonly cancelOpen = computed(() => this.flow.open() && this._mode() === 'cancel');

  private readonly _target = signal<Receivable | null>(null);
  readonly target = this._target.asReadonly();
  private readonly _payment = signal<Payment | null>(null);
  /** Giao dịch đang huỷ (chỉ ở H5). */
  readonly payment = this._payment.asReadonly();

  /** Dòng mô tả hậu quả của H4, nêu số còn nợ sẽ được ghi thành MỘT giao dịch Điều chỉnh thủ công. */
  readonly markPaidMessage = computed(() => {
    const target = this._target();
    return target === null
      ? ''
      : (this.translate.instant('trungTam.receivables.markPaid.message', {
          remaining: moneyText(target.remaining, this.format),
        }) as string);
  });

  private hooks: ReceivableChangeHooks | null = null;

  errors(): ReasonFormErrors {
    const text = (c: AbstractControl): string | null =>
      receivableErrorText(c, this.flow.submitted(), this.translate);
    return { reason: text(this.form.controls.reason) };
  }

  openMarkPaid(receivable: Receivable, hooks: ReceivableChangeHooks): void {
    this.begin('markPaid', receivable, null, hooks);
  }

  openCancel(receivable: Receivable, payment: Payment, hooks: ReceivableChangeHooks): void {
    this.begin('cancel', receivable, payment, hooks);
  }

  private begin(
    mode: ReasonMode,
    receivable: Receivable,
    payment: Payment | null,
    hooks: ReceivableChangeHooks,
  ): void {
    this.hooks = hooks;
    this._mode.set(mode);
    this._target.set(receivable);
    this._payment.set(payment);
    this.form.reset({ reason: '' });
    this.flow.begin(hooks.changed);
  }

  save(): void {
    const target = this._target();
    const mode = this._mode();
    if (!target || mode === null || !this.flow.submit()) return;
    const reason = this.form.getRawValue().reason.trim();
    const fail = (err: ApiFailureError): string | null =>
      applyFormFailure(
        this.form,
        withReadableParams(err, this.format),
        this.translate,
        MA_GOC_VAO_O,
      );
    if (mode === 'markPaid') {
      this.flow.run(
        this.service.markPaid(target.id, reason),
        () => {
          this.toast.thanhCong(
            this.translate.instant('trungTam.receivables.toast.markedPaid', {
              name: target.studentName,
              month: monthLabel(target.billingMonth),
            }) as string,
          );
          this.hooks?.changed();
        },
        (err) => this.failMarkPaid(err, fail),
      );
      return;
    }
    const payment = this._payment();
    if (!payment) return;
    this.flow.run(
      this.service.cancelPayment(target.id, payment.id, reason),
      () => {
        this.toast.thanhCong(
          this.translate.instant('trungTam.receivables.toast.paymentCancelled', {
            amount: moneyText(payment.amount, this.format),
          }) as string,
        );
        this.hooks?.changed();
      },
      fail,
    );
  }

  /** Khoản đã đóng đủ giữa lúc mở và lúc bấm (HP-TB-06): hộp đóng, toast thông tin, trang tải lại. */
  private failMarkPaid(
    err: ApiFailureError,
    fail: (err: ApiFailureError) => string | null,
  ): string | null {
    if (err.body?.error.code !== RECEIVABLE_ERROR.alreadyPaid) return fail(err);
    this.flow.dismiss();
    this.toast.thongTin(
      this.translate.instant('trungTam.receivables.toast.nothingToMark') as string,
    );
    this.hooks?.changed();
    return null;
  }
}
