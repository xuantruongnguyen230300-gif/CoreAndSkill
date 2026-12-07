import { Injectable, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NonNullableFormBuilder } from '@angular/forms';
import type { AbstractControl } from '@angular/forms';
import { TranslateService } from '@ngx-translate/core';

import { ToastService } from '../../../../core/toast/toast.service';
import { coreTodayIso } from '../../../../shared/components/calendar/public-api';
import { BangMaGocVaoO, applyFormFailure } from '../../../../shared/forms/apply-form-failure';
import { FORMAT_DEFAULTS } from '../../../../shared/pipes/format/format-pipes';
import type { PaymentForm, PaymentFormErrors } from '../models/receivable-form.model';
import {
  RECEIVABLE_ERROR,
  STATUS_LABEL_KEY,
  type PaymentRecorded,
  type Receivable,
} from '../models/receivable.model';
import { ReceivablesService } from '../services/receivables.service';
import { ReceivableDialogFlow, type ReceivableChangeHooks } from './receivable-dialog-flow';
import { buildPaymentForm, receivableErrorText } from './receivable-form-group';
import { moneyText, parseMoney, withReadableParams } from './receivable-format';

/** Mã gốc hiện dưới ô Số tiền: ghi nhận vượt phần còn lại (HP-TB-09). */
const MA_GOC_VAO_O: BangMaGocVaoO<PaymentForm> = {
  [RECEIVABLE_ERROR.amountExceedsRemaining]: 'amount',
};

/**
 * Hộp H2 — Ghi nhận thu tiền (Screens/42, màn Học phí; HP-US-02). Số tiền điền sẵn số còn nợ, ngày thu mặc định hôm nay,
 * nguồn chọn sẵn Tiền mặt. Nguồn `Điều chỉnh thủ công` không có ở đây — chỉ H4 sinh ra nó (HP-BR-06). Số vượt phần còn lại do
 * máy chủ phán (HP-TB-09) và hiện dưới ô Số tiền kèm số còn nợ tối đa; 409 (lượt ghi tiền đồng thời) làm khoản cũ — hộp báo,
 * đóng thì trang tải lại khoản. Cấp ở `providers` của trang (ADR-0049), chết cùng màn.
 */
@Injectable()
export class ReceivablePaymentStore {
  private readonly service = inject(ReceivablesService);
  private readonly translate = inject(TranslateService);
  private readonly toast = inject(ToastService);
  private readonly format = inject(FORMAT_DEFAULTS);

  readonly form = buildPaymentForm(inject(NonNullableFormBuilder));
  readonly flow = new ReceivableDialogFlow(this.form, this.translate);

  private readonly _target = signal<Receivable | null>(null);
  /** Khoản đang ghi nhận — nuôi các dòng chỉ đọc của hộp. */
  readonly target = this._target.asReadonly();

  private readonly amountText = toSignal(this.form.controls.amount.valueChanges, {
    initialValue: '',
  });
  /** Dòng gợi ý định dạng của ô Số tiền: "= 800.000 ₫" khi đã gõ số hợp lệ, `null` khi chưa. */
  readonly preview = computed(() => {
    const n = parseMoney(this.amountText());
    return n === null
      ? null
      : (this.translate.instant('trungTam.receivables.amountPreview', {
          formatted: moneyText(n, this.format),
        }) as string);
  });
  /** "Còn nợ tối đa 800.000 ₫". */
  readonly maxHint = computed(() => {
    const target = this._target();
    return target === null
      ? ''
      : (this.translate.instant('trungTam.receivables.payment.amountHint', {
          remaining: moneyText(target.remaining, this.format),
        }) as string);
  });

  private hooks: ReceivableChangeHooks | null = null;

  errors(): PaymentFormErrors {
    const text = (c: AbstractControl): string | null =>
      receivableErrorText(c, this.flow.submitted(), this.translate);
    const c = this.form.controls;
    return {
      amount: text(c.amount),
      paidDate: text(c.paidDate),
      source: text(c.source),
      note: text(c.note),
    };
  }

  open(receivable: Receivable, hooks: ReceivableChangeHooks): void {
    this.hooks = hooks;
    this._target.set(receivable);
    this.form.reset({
      amount: String(receivable.remaining),
      paidDate: coreTodayIso(),
      source: 'cash',
      note: '',
    });
    this.flow.begin(hooks.changed);
  }

  save(): void {
    const target = this._target();
    if (!target || !this.flow.submit()) return;
    const v = this.form.getRawValue();
    const note = v.note.trim();
    this.flow.run(
      this.service.recordPayment(target.id, {
        amount: parseMoney(v.amount) ?? 0,
        paidDate: v.paidDate ?? '',
        source: v.source,
        ...(note === '' ? {} : { note }),
      }),
      (result) => {
        this.toastRecorded(target, result, v.amount);
        this.hooks?.changed();
      },
      (err) =>
        applyFormFailure(
          this.form,
          withReadableParams(err, this.format),
          this.translate,
          MA_GOC_VAO_O,
        ),
    );
  }

  /** Toast HP-TB-05: số vừa ghi, tên học sinh, trạng thái mới của khoản và số còn nợ. */
  private toastRecorded(target: Receivable, result: PaymentRecorded, rawAmount: string): void {
    this.toast.thanhCong(
      this.translate.instant('trungTam.receivables.toast.paymentRecorded', {
        amount: moneyText(parseMoney(rawAmount) ?? 0, this.format),
        name: target.studentName,
        status: (this.translate.instant(STATUS_LABEL_KEY[result.status]) as string).toLowerCase(),
        remaining: moneyText(result.remaining, this.format),
      }) as string,
    );
  }
}
