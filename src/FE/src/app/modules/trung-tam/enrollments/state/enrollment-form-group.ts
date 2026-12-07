import { NonNullableFormBuilder, ValidationErrors, ValidatorFn, Validators } from '@angular/forms';
import type { AbstractControl } from '@angular/forms';
import type { TranslateService } from '@ngx-translate/core';

import { coreTodayIso } from '../../../../shared/components/calendar/public-api';
import { fieldErrorText } from '../../../../shared/forms/field-error-text';
import type { EnrollmentForm } from '../models/enrollment-form.model';
import { ENROLLMENT_MAX } from '../models/enrollment.model';

/** Khoá câu lỗi của validator phía client — spec màn, bảng *Câu chữ* (CH-TB-04, GD-TB-02). */
export const ENROLLMENT_MESSAGE = {
  studentRequired: 'trungTam.enrollments.validation.required.student',
  classRequired: 'trungTam.enrollments.validation.required.class',
  startDateRequired: 'trungTam.enrollments.validation.required.startDate',
  endBeforeStart: 'trungTam.enrollments.validation.endBeforeStart',
} as const;

/**
 * Khoá lỗi `enrollmentRule`: câu của nghiệp vụ thay câu chung `loi.CORE.CLIENT.*`. Khoá riêng (không `required`) để lỗi
 * của control Core cùng tên không đè câu nghiệp vụ.
 */
interface RuleError {
  readonly messageKey: string;
}

const isRuleError = (v: unknown): v is RuleError =>
  typeof v === 'object' && v !== null && typeof (v as RuleError).messageKey === 'string';

const rule = (messageKey: string): ValidationErrors => ({
  enrollmentRule: { messageKey } satisfies RuleError,
});

/** Ô chọn / ngày bắt buộc: `null` hay chuỗi rỗng là trống (GD-BR-01). */
const valueRequired =
  (messageKey: string): ValidatorFn =>
  (c) =>
    c.value === null || c.value === undefined || c.value === '' ? rule(messageKey) : null;

/** Ngày ra (nếu có) không trước ngày vào (GD-BR-01, GD-TB-02); ngày ISO so chuỗi. */
const endNotBeforeStart: ValidatorFn = (c) => {
  const start: unknown = c.parent?.get('startDate')?.value;
  return typeof c.value === 'string' &&
    c.value !== '' &&
    typeof start === 'string' &&
    start !== '' &&
    c.value < start
    ? rule(ENROLLMENT_MESSAGE.endBeforeStart)
    : null;
};

/** Dựng form Ghi danh / Sửa — Ngày vào mặc định hôm nay (spec hộp Ghi danh). */
export function buildEnrollmentForm(
  fb: NonNullableFormBuilder,
  today: () => string = coreTodayIso,
): EnrollmentForm {
  const form = fb.group({
    studentId: fb.control<string | null>(null, [valueRequired(ENROLLMENT_MESSAGE.studentRequired)]),
    classId: fb.control<string | null>(null, [valueRequired(ENROLLMENT_MESSAGE.classRequired)]),
    startDate: fb.control<string | null>(today(), [
      valueRequired(ENROLLMENT_MESSAGE.startDateRequired),
    ]),
    endDate: fb.control<string | null>(null, [endNotBeforeStart]),
    note: fb.control('', [Validators.maxLength(ENROLLMENT_MAX.note)]),
  });
  // Ngày vào đổi thì ngày ra đòi lại kiểm.
  form.controls.startDate.valueChanges.subscribe(() =>
    form.controls.endDate.updateValueAndValidity(),
  );
  return form;
}

/**
 * Câu lỗi dưới một ô. LÚC NÀO hiện và câu của lỗi từ máy chủ do `fieldErrorText` quyết (fe-ui-conventions.md §6.5);
 * hàm này chỉ thay câu cho lỗi có câu nghiệp vụ (`enrollmentRule`) và hai lỗi của `core-date-picker` khi gõ tay: ngày
 * trước `min` (câu "ngày ra không trước ngày vào") và chữ không đọc được thành ngày.
 */
export function enrollmentErrorText(
  control: AbstractControl,
  submitted: boolean,
  translate: TranslateService,
): string | null {
  const errors: ValidationErrors | null = control.errors;
  if (errors === null || (!control.touched && !submitted) || 'server' in errors) {
    return fieldErrorText(control, submitted, translate);
  }
  const custom: unknown = errors['enrollmentRule'];
  if (isRuleError(custom)) return translate.instant(custom.messageKey) as string;
  if ('coreDateMin' in errors) {
    return translate.instant(ENROLLMENT_MESSAGE.endBeforeStart) as string;
  }
  const parse: unknown = errors['coreDateParse'];
  if (typeof parse === 'object' && parse !== null) {
    return translate.instant('loi.CORE.CLIENT.VALIDATION_DATEINVALID', parse) as string;
  }
  return fieldErrorText(control, submitted, translate);
}
