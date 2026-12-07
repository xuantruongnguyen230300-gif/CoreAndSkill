import { Injectable, inject, signal } from '@angular/core';
import { AbstractControl, NonNullableFormBuilder, Validators } from '@angular/forms';
import { TranslateService } from '@ngx-translate/core';
import { finalize } from 'rxjs';

import { ApiFailureError } from '../../../../core/http/api-result.model';
import { injectCoreLocale } from '../../../../core/config/core-i18n';
import { cauLoiKhongPhaiApi } from '../../../../core/http/dich-loi';
import { ToastService } from '../../../../core/toast/toast.service';
import { applyFormFailure } from '../../../../shared/forms/apply-form-failure';
import { displayMoney } from '../../../../shared/pipes/format/format-number';
import type { ClassFeeForm, ClassFeeFormErrors } from '../models/class-form.model';
import { ClassFeesService } from '../services/class-fees.service';
import { CLASS_MESSAGE, classErrorText, feeRule } from './class-form-group';
import { monthKey, monthLabel } from './class-fee-lookup';

/** Việc trang làm sau khi hộp ghi xong: tải lại các mức và khối tra cứu. */
export interface ClassFeeDialogHooks {
  readonly saved: () => void;
}

/**
 * Hộp "Đặt mức học phí" (Screens/41, chi tiết lớp): `Dialog` cỡ `md`, ba ô — Tháng, Năm, Học phí mỗi tháng. Ghi đè mức của
 * đúng tháng đó nếu đã có (LH-AC-02.2); khoản phải thu đã tạo giữ nguyên số cũ (LH-BR-06) — câu ghi chú ở hộp. Cấp ở
 * `providers` của trang (ADR-0049), store là chủ ghi DUY NHẤT của các tín hiệu dưới.
 */
@Injectable()
export class ClassFeeDialogStore {
  private readonly service = inject(ClassFeesService);
  private readonly translate = inject(TranslateService);
  private readonly toast = inject(ToastService);
  private readonly locale = injectCoreLocale();

  readonly form: ClassFeeForm = inject(NonNullableFormBuilder).group({
    month: [1, [Validators.required]],
    year: [new Date().getFullYear(), [Validators.required]],
    amount: ['', [feeRule(CLASS_MESSAGE.feeInvalid)]],
  });

  private readonly _open = signal(false);
  readonly open = this._open.asReadonly();
  private readonly _saving = signal(false);
  readonly saving = this._saving.asReadonly();
  private readonly _submitted = signal(false);
  private readonly _failedSubmits = signal(0);
  /** Tăng mỗi lần bấm Lưu mà form không hợp lệ — hộp đưa focus về ô sai đầu tiên. */
  readonly failedSubmits = this._failedSubmits.asReadonly();
  private readonly _error = signal<string | null>(null);
  /** Lỗi không gắn được vào ô nào — `Alert` `danger` đầu thân hộp. */
  readonly error = this._error.asReadonly();
  private readonly _confirmDiscard = signal(false);
  /** `Dialog` chỉ phát `dismissAttempted` khi `dirty`; nó KHÔNG tự đóng — hộp hỏi "ở lại hay bỏ" (CH-TB-08). */
  readonly confirmDiscard = this._confirmDiscard.asReadonly();

  private classId = '';
  private hooks: ClassFeeDialogHooks | null = null;

  /** Mở hộp cho một lớp; Tháng, Năm điền sẵn theo khối tra cứu đang xem. */
  openFor(classId: string, month: number, year: number, hooks: ClassFeeDialogHooks): void {
    this.classId = classId;
    this.hooks = hooks;
    this.form.reset({ month, year, amount: '' });
    this._submitted.set(false);
    this._error.set(null);
    this._confirmDiscard.set(false);
    this._open.set(true);
  }

  errors(): ClassFeeFormErrors {
    const text = (c: AbstractControl): string | null =>
      classErrorText(c, this._submitted(), this.translate);
    const c = this.form.controls;
    return { month: text(c.month), year: text(c.year), amount: text(c.amount) };
  }

  /** Đóng hộp. Bị chặn khi đang lưu. */
  close(): void {
    if (this._saving()) return;
    this._open.set(false);
    this._confirmDiscard.set(false);
  }

  /** Nút [Huỷ] và `Esc` khi form đã đổi: đang lưu thì không gì xảy ra; chưa đổi thì đóng; còn lại hỏi (CH-TB-08). */
  cancel(): void {
    if (this._saving()) return;
    if (!this.form.dirty) this.close();
    else this._confirmDiscard.set(true);
  }

  keepEditing(): void {
    this._confirmDiscard.set(false);
  }

  discard(): void {
    this._confirmDiscard.set(false);
    this.close();
  }

  /** [Lưu] / Enter: không hợp lệ thì không gửi; hợp lệ thì đặt mức, đóng hộp, báo trang tải lại. */
  save(): void {
    if (this._saving()) return;
    this._submitted.set(true);
    this._error.set(null);
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      this._failedSubmits.update((n) => n + 1);
      return;
    }
    const v = this.form.getRawValue();
    const feeMonth = monthKey(v.year, v.month);
    const amount = Number(v.amount.trim());
    this._saving.set(true);
    this.service
      .set(this.classId, { feeMonth, amount })
      .pipe(finalize(() => this._saving.set(false)))
      .subscribe({
        next: () => {
          this._open.set(false);
          this.toast.thanhCong(
            this.translate.instant('trungTam.classes.fee.toast.saved', {
              amount: displayMoney(amount, { locale: this.locale }),
              month: monthLabel(feeMonth),
            }) as string,
          );
          this.hooks?.saved();
        },
        error: (err: unknown) => this.fail(err),
      });
  }

  /** Mọi `ApiFailureError` đi qua `applyFormFailure` (fe-ui-conventions.md §6.2); 403 thiếu `set-fee` đi đường chung. */
  private fail(err: unknown): void {
    this._error.set(
      err instanceof ApiFailureError
        ? applyFormFailure(this.form, err, this.translate)
        : cauLoiKhongPhaiApi(this.translate),
    );
  }
}
