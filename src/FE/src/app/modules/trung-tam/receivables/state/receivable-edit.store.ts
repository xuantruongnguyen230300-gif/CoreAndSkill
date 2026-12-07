import { Injectable, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NonNullableFormBuilder } from '@angular/forms';
import type { AbstractControl } from '@angular/forms';
import { TranslateService } from '@ngx-translate/core';

import { ToastService } from '../../../../core/toast/toast.service';
import { BangMaGocVaoO, applyFormFailure } from '../../../../shared/forms/apply-form-failure';
import { FORMAT_DEFAULTS } from '../../../../shared/pipes/format/format-pipes';
import { monthLabel } from '../../classes/state/class-fee-lookup';
import type { EditAmountForm, EditAmountFormErrors } from '../models/receivable-form.model';
import { RECEIVABLE_ERROR, type Receivable } from '../models/receivable.model';
import { ReceivablesService } from '../services/receivables.service';
import { ReceivableDialogFlow, type ReceivableChangeHooks } from './receivable-dialog-flow';
import { buildEditAmountForm, receivableErrorText } from './receivable-form-group';
import { moneyText, parseMoney, withReadableParams } from './receivable-format';

/** Mã gốc hiện dưới ô: số phải thu thấp hơn đã thu ở ô Số phải thu (HP-TB-03), thiếu lý do ở ô Lý do (HP-TB-04). */
const MA_GOC_VAO_O: BangMaGocVaoO<EditAmountForm> = {
  [RECEIVABLE_ERROR.amountBelowPaid]: 'amount',
  [RECEIVABLE_ERROR.reasonRequired]: 'reason',
};

/**
 * Hộp H3 — Sửa số phải thu (Screens/42, màn Học phí; HP-US-03 phần a): chỉ đổi khoản này, mức học phí của lớp và khoản khác
 * không đổi; bắt buộc lý do; số 0 hợp lệ (CH-BR-01). Số mới thấp hơn đã thu thì máy chủ từ chối kèm số đã thu. Gửi `version`
 * của khoản đang mở — lệch thì 409 và khoản cũ. `PUT` không trả `version` mới nên xong thì trang tải lại khoản. Cấp ở
 * `providers` của trang (ADR-0049), chết cùng màn.
 */
@Injectable()
export class ReceivableEditStore {
  private readonly service = inject(ReceivablesService);
  private readonly translate = inject(TranslateService);
  private readonly toast = inject(ToastService);
  private readonly format = inject(FORMAT_DEFAULTS);

  readonly form = buildEditAmountForm(inject(NonNullableFormBuilder));
  readonly flow = new ReceivableDialogFlow(this.form, this.translate);

  private readonly _target = signal<Receivable | null>(null);
  readonly target = this._target.asReadonly();

  private readonly amountText = toSignal(this.form.controls.amount.valueChanges, {
    initialValue: '',
  });
  /** Dòng gợi ý định dạng của ô số phải thu: "= 600.000 ₫" khi đã gõ số hợp lệ, `null` khi chưa. */
  readonly preview = computed(() => {
    const n = parseMoney(this.amountText());
    return n === null
      ? null
      : (this.translate.instant('trungTam.receivables.amountPreview', {
          formatted: moneyText(n, this.format),
        }) as string);
  });

  private hooks: ReceivableChangeHooks | null = null;

  errors(): EditAmountFormErrors {
    const text = (c: AbstractControl): string | null =>
      receivableErrorText(c, this.flow.submitted(), this.translate);
    const c = this.form.controls;
    return { amount: text(c.amount), reason: text(c.reason) };
  }

  open(receivable: Receivable, hooks: ReceivableChangeHooks): void {
    this.hooks = hooks;
    this._target.set(receivable);
    this.form.reset({ amount: String(receivable.amount), reason: '' });
    this.flow.begin(hooks.changed);
  }

  save(): void {
    const target = this._target();
    if (!target || !this.flow.submit()) return;
    const v = this.form.getRawValue();
    this.flow.run(
      this.service.updateAmount(target.id, {
        amount: parseMoney(v.amount) ?? 0,
        reason: v.reason.trim(),
        version: target.version,
      }),
      () => {
        this.toast.thanhCong(
          this.translate.instant('trungTam.receivables.toast.amountUpdated', {
            name: target.studentName,
            month: monthLabel(target.billingMonth),
          }) as string,
        );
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
}
