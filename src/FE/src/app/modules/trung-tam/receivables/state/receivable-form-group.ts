import { NonNullableFormBuilder, ValidationErrors, ValidatorFn, Validators } from '@angular/forms';
import type { AbstractControl } from '@angular/forms';
import type { TranslateService } from '@ngx-translate/core';

import { coreTodayIso } from '../../../../shared/components/calendar/public-api';
import { fieldErrorText } from '../../../../shared/forms/field-error-text';
import type {
  CreateMonthlyForm,
  EditAmountForm,
  PaymentForm,
  ReasonForm,
} from '../models/receivable-form.model';
import { RECEIVABLE_MAX } from '../models/receivable.model';
import { firstOfMonth } from './receivable-month';

/** Khoá câu lỗi của validator phía client — spec màn Học phí, bảng *Câu chữ* (CH-TB-04, CH-TB-07, HP-TB-04). */
export const RECEIVABLE_MESSAGE = {
  amountInvalid: 'trungTam.receivables.payment.validation.amountInvalid',
  paidAtRequired: 'trungTam.receivables.payment.validation.required.paidAt',
  reasonRequired: 'trungTam.receivables.validation.required.reason',
} as const;

/** Số tiền là chữ số thuần: số nguyên đồng không âm. */
export const MONEY_PATTERN = /^\d+$/;

interface RuleError {
  readonly messageKey: string;
}

const isRuleError = (v: unknown): v is RuleError =>
  typeof v === 'object' && v !== null && typeof (v as RuleError).messageKey === 'string';

/**
 * Khoá lỗi `receivableRule`: câu của nghiệp vụ thay câu chung `loi.CORE.CLIENT.*`. Khoá riêng (không `required`) để lỗi
 * của control Core cùng tên không đè câu nghiệp vụ.
 */
const rule = (messageKey: string): ValidationErrors => ({
  receivableRule: { messageKey } satisfies RuleError,
});

/** Số tiền thu (H2): trống, chữ, âm, số lẻ hay bằng 0 đều là một câu (CH-TB-07, HP-AC-02.3). */
const positiveAmount: ValidatorFn = (c) => {
  const v = typeof c.value === 'string' ? c.value.trim() : '';
  return MONEY_PATTERN.test(v) && Number(v) > 0 ? null : rule(RECEIVABLE_MESSAGE.amountInvalid);
};

/** Ô ngày bắt buộc: `null` hay chuỗi rỗng là trống. */
const dateRequired: ValidatorFn = (c) =>
  c.value === null || c.value === undefined || c.value === ''
    ? rule(RECEIVABLE_MESSAGE.paidAtRequired)
    : null;

/** Lý do bắt buộc: chỉ khoảng trắng coi như trống (HP-TB-04). */
const reasonRequired: ValidatorFn = (c) =>
  typeof c.value !== 'string' || c.value.trim() === ''
    ? rule(RECEIVABLE_MESSAGE.reasonRequired)
    : null;

const reasonRules = [reasonRequired, Validators.maxLength(RECEIVABLE_MAX.note)];

/** H1: tháng mặc định là tháng của `today`; Lớp trống là mọi lớp. */
export function buildCreateMonthlyForm(
  fb: NonNullableFormBuilder,
  today: () => string = coreTodayIso,
): CreateMonthlyForm {
  return fb.group({
    month: fb.control(firstOfMonth(today()), [Validators.required]),
    classId: fb.control<string | null>(null),
  });
}

/** H2: ngày thu mặc định hôm nay, nguồn chọn sẵn Tiền mặt. */
export function buildPaymentForm(
  fb: NonNullableFormBuilder,
  today: () => string = coreTodayIso,
): PaymentForm {
  return fb.group({
    amount: fb.control('', [positiveAmount]),
    paidDate: fb.control<string | null>(today(), [dateRequired]),
    source: fb.control<'cash' | 'bank_transfer'>('cash'),
    note: fb.control('', [Validators.maxLength(RECEIVABLE_MAX.note)]),
  });
}

/** H3: số phải thu 0 hợp lệ (CH-BR-01); chữ hay số âm ra câu chung của `pattern`. */
export function buildEditAmountForm(fb: NonNullableFormBuilder): EditAmountForm {
  return fb.group({
    amount: fb.control('', [Validators.required, Validators.pattern(MONEY_PATTERN)]),
    reason: fb.control('', reasonRules),
  });
}

/** H4, H5: một ô lý do. */
export function buildReasonForm(fb: NonNullableFormBuilder): ReasonForm {
  return fb.group({ reason: fb.control('', reasonRules) });
}

/**
 * Câu lỗi dưới một ô. LÚC NÀO hiện và câu của lỗi từ máy chủ do `fieldErrorText` quyết (fe-ui-conventions.md §6.5); hàm
 * này chỉ thay câu cho lỗi có câu nghiệp vụ (`receivableRule`) và lỗi chữ không đọc được thành ngày của `core-date-picker`.
 */
export function receivableErrorText(
  control: AbstractControl,
  submitted: boolean,
  translate: TranslateService,
): string | null {
  const errors: ValidationErrors | null = control.errors;
  if (errors === null || (!control.touched && !submitted) || 'server' in errors) {
    return fieldErrorText(control, submitted, translate);
  }
  const custom: unknown = errors['receivableRule'];
  if (isRuleError(custom)) return translate.instant(custom.messageKey) as string;
  const parse: unknown = errors['coreDateParse'];
  if (typeof parse === 'object' && parse !== null) {
    return translate.instant('loi.CORE.CLIENT.VALIDATION_DATEINVALID', parse) as string;
  }
  return fieldErrorText(control, submitted, translate);
}
