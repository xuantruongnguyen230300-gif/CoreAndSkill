import type { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';
import type { TranslateService } from '@ngx-translate/core';

import { fieldErrorText } from '../../../../shared/forms/field-error-text';
import { decimalPlaces, parseDecimal } from '../models/production-numbers';

interface RuleError {
  readonly messageKey: string;
  /** Tham số của câu (`{{date}}`…) — tuỳ chọn. */
  readonly params?: Readonly<Record<string, string | number>>;
}

const isRuleError = (v: unknown): v is RuleError =>
  typeof v === 'object' && v !== null && typeof (v as RuleError).messageKey === 'string';

const rule = (messageKey: string): ValidationErrors => ({
  nnRule: { messageKey } satisfies RuleError,
});

/** Ô chữ bắt buộc: chỉ khoảng trắng coi như trống (câu của `loi.CORE.CLIENT.VALIDATION_REQUIRED`). */
export const textRequired: ValidatorFn = (c) =>
  typeof c.value !== 'string' || c.value.trim() === '' ? { required: true } : null;

/**
 * Số thập phân trong khoảng `[min, max]` (ô bắt buộc nếu `required`): trống thì bỏ qua khi không bắt buộc; chữ không đọc
 * được hay ngoài khoảng là câu `messageKey`. `maxPlaces` — tối đa số chữ số thập phân. `exclusiveMin` — `min` không được
 * nhận (diện tích phải > 0).
 */
export function decimalRule(opts: {
  readonly messageKey: string;
  readonly required: boolean;
  readonly min?: number;
  readonly max?: number;
  readonly exclusiveMin?: boolean;
  readonly maxPlaces?: number;
}): ValidatorFn {
  return (c) => {
    const raw = typeof c.value === 'string' ? c.value.trim() : '';
    if (raw === '') return opts.required ? { required: true } : null;
    const n = parseDecimal(raw);
    if (n === null) return rule(opts.messageKey);
    if (opts.min !== undefined && (opts.exclusiveMin ? n <= opts.min : n < opts.min)) {
      return rule(opts.messageKey);
    }
    if (opts.max !== undefined && n > opts.max) return rule(opts.messageKey);
    if (opts.maxPlaces !== undefined && decimalPlaces(raw) > opts.maxPlaces) {
      return rule(opts.messageKey);
    }
    return null;
  };
}

/** Ô chữ khớp một mẫu khi có giá trị (số điện thoại). Trống thì bỏ qua. */
export function patternRule(pattern: RegExp, messageKey: string): ValidatorFn {
  return (c) => {
    const raw = typeof c.value === 'string' ? c.value.trim() : '';
    return raw === '' || pattern.test(raw) ? null : rule(messageKey);
  };
}

/**
 * Câu lỗi dưới một ô: lỗi quy tắc riêng (`nnRule`) có câu của màn; mọi lỗi khác (bắt buộc, độ dài, lỗi máy chủ) đi qua
 * `fieldErrorText` (fe-ui-conventions.md §6.5) — LÚC NÀO hiện do hàm đó quyết.
 */
export function ruleErrorText(
  control: AbstractControl,
  submitted: boolean,
  translate: TranslateService,
): string | null {
  const errors = control.errors;
  if (errors !== null && (control.touched || submitted) && !('server' in errors)) {
    const custom: unknown = errors['nnRule'];
    if (isRuleError(custom)) return translate.instant(custom.messageKey, custom.params) as string;
    const parse: unknown = errors['coreDateParse'];
    if (typeof parse === 'object' && parse !== null) {
      return translate.instant('loi.CORE.CLIENT.VALIDATION_DATEINVALID', parse) as string;
    }
  }
  return fieldErrorText(control, submitted, translate);
}
