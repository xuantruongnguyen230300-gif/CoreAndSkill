import { Injectable, computed, inject, signal } from '@angular/core';
import { NonNullableFormBuilder } from '@angular/forms';
import type { AbstractControl } from '@angular/forms';
import { TranslateService } from '@ngx-translate/core';

import { coreTodayIso } from '../../../../shared/components/calendar/public-api';
import { BangMaGocVaoO, applyFormFailure } from '../../../../shared/forms/apply-form-failure';
import { FORMAT_DEFAULTS } from '../../../../shared/pipes/format/format-pipes';
import type {
  CreateMonthlyForm,
  CreateMonthlyFormErrors,
  ReceivableOption,
} from '../models/receivable-form.model';
import { RECEIVABLE_ERROR, type MonthlyResult } from '../models/receivable.model';
import { ReceivablesService } from '../services/receivables.service';
import { ReceivableClassOptionsStore } from './receivable-class-options.store';
import { ReceivableDialogFlow } from './receivable-dialog-flow';
import { buildCreateMonthlyForm, receivableErrorText } from './receivable-form-group';
import { withReadableParams } from './receivable-format';
import { firstOfMonth, monthOptions } from './receivable-month';

/** Việc trang làm sau khi hộp đóng: danh sách về trang 1 (có khoản mới) hay tải lại (bản ghi cũ). */
export interface ReceivableCreateHooks {
  readonly created: () => void;
  readonly stale: () => void;
}

/**
 * Mã gốc hiện dưới ô — spec màn Học phí, bảng *Mã lỗi → chỗ hiện*: tháng xa hơn tháng kế tiếp ở ô Tháng (HP-TB-10), lớp
 * không còn ở ô Lớp.
 */
const MA_GOC_VAO_O: BangMaGocVaoO<CreateMonthlyForm> = {
  [RECEIVABLE_ERROR.monthTooFar]: 'month',
  [RECEIVABLE_ERROR.classNotFound]: 'classId',
};

/**
 * Hộp H1 — Tạo phiếu thu tháng (Screens/42, màn Học phí; HP-US-01). Chạy xong thì CÙNG hộp đổi sang chế độ kết quả
 * (`result()` khác `null`): nút chính biến mất, chân chỉ còn [Đóng]; không đóng rồi mở hộp thứ hai (Dialog.md cấm hộp trong
 * hộp). Chế độ kết quả không còn `dirty`, nên `Esc` đóng ngay. Đóng xong báo trang tải danh sách về trang 1. Cấp ở
 * `providers` của trang (ADR-0049), chết cùng màn.
 */
@Injectable()
export class ReceivableCreateStore {
  private readonly service = inject(ReceivablesService);
  private readonly translate = inject(TranslateService);
  private readonly format = inject(FORMAT_DEFAULTS);
  private readonly classes = inject(ReceivableClassOptionsStore);

  readonly form = buildCreateMonthlyForm(inject(NonNullableFormBuilder));
  readonly flow = new ReceivableDialogFlow(this.form, this.translate);

  private readonly _result = signal<MonthlyResult | null>(null);
  /** Kết quả của lần chạy vừa xong; `null` là chế độ nhập. */
  readonly result = this._result.asReadonly();

  private hooks: ReceivableCreateHooks | null = null;

  /** Lựa chọn của ô Tháng: 24 tháng trước tới tháng kế tiếp, mới nhất trước. */
  readonly months = computed(() => monthOptions(coreTodayIso()));
  readonly classOptions = computed<readonly ReceivableOption[]>(() => this.classes.options());
  readonly classesLoading = this.classes.loading;

  /** Câu lỗi dưới từng ô — LÚC NÀO hiện do `receivableErrorText` quyết (fe-ui-conventions.md §6.5). */
  errors(): CreateMonthlyFormErrors {
    const text = (c: AbstractControl): string | null =>
      receivableErrorText(c, this.flow.submitted(), this.translate);
    const c = this.form.controls;
    return { month: text(c.month), classId: text(c.classId) };
  }

  open(hooks: ReceivableCreateHooks): void {
    this.hooks = hooks;
    this.form.reset({ month: firstOfMonth(coreTodayIso()), classId: null });
    this._result.set(null);
    this.classes.ensureLoaded();
    this.flow.begin(hooks.stale);
  }

  /** Đóng hộp; có kết quả thì danh sách về trang 1 để thấy khoản vừa tạo. */
  close(): void {
    const had = this._result() !== null;
    this.flow.close();
    if (!this.flow.open() && had) {
      this._result.set(null);
      this.hooks?.created();
    }
  }

  cancel(): void {
    if (this._result() !== null) this.close();
    else this.flow.cancel();
  }

  discard(): void {
    this.flow.discard();
  }

  save(): void {
    if (!this.flow.submit()) return;
    const v = this.form.getRawValue();
    this.flow.run(
      this.service.createMonthly({ month: v.month, ...(v.classId ? { classId: v.classId } : {}) }),
      (result) => {
        this._result.set(result);
        this.form.markAsPristine();
      },
      (err) =>
        applyFormFailure(
          this.form,
          withReadableParams(err, this.format),
          this.translate,
          MA_GOC_VAO_O,
        ),
      true,
    );
  }
}
