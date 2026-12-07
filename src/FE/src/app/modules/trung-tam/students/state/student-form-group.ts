import { NonNullableFormBuilder, ValidationErrors, ValidatorFn, Validators } from '@angular/forms';
import type { AbstractControl } from '@angular/forms';
import type { TranslateService } from '@ngx-translate/core';

import { coreTodayIso } from '../../../../shared/components/calendar/public-api';
import { fieldErrorText } from '../../../../shared/forms/field-error-text';
import type { CloseEnrollmentChoice, StudentForm } from '../models/student-form.model';
import { STUDENT_MAX, type StudentStatus } from '../models/student.model';

/** Khoá câu lỗi của validator phía client — spec màn, bảng *Câu chữ* (CH-TB-04, HS-BR-02). */
const MESSAGE = {
  fullNameRequired: 'trungTam.students.validation.required.fullName',
  birthDateFuture: 'trungTam.students.validation.birthDateFuture',
  closeRequired: 'trungTam.students.validation.required.closeEnrollment',
  /** Câu của màn Ghi danh dùng chung cho ô Ngày ra của khối đóng ghi danh (GD-TB-02). */
  exitBeforeStart: 'trungTam.enrollments.validation.endBeforeStart',
} as const;

/**
 * Khoá lỗi `studentRule`: câu của nghiệp vụ thay câu chung `loi.CORE.CLIENT.*`. Khoá riêng (không `required`) để lỗi
 * của control Core cùng tên không đè câu nghiệp vụ.
 */
interface RuleError {
  readonly messageKey: string;
}

const isRuleError = (v: unknown): v is RuleError =>
  typeof v === 'object' && v !== null && typeof (v as RuleError).messageKey === 'string';

/** Họ tên bắt buộc: chỉ khoảng trắng coi như trống (HS-AC-01.2). */
const fullNameRequired: ValidatorFn = (c) =>
  typeof c.value !== 'string' || c.value.trim() === ''
    ? { studentRule: { messageKey: MESSAGE.fullNameRequired } satisfies RuleError }
    : null;

/** Khối đóng ghi danh: phải trả lời đóng hay giữ (HS-TB-01); chỉ chạy khi control được bật. */
const closeChoiceRequired: ValidatorFn = (c) =>
  c.value === null || c.value === undefined || c.value === ''
    ? { studentRule: { messageKey: MESSAGE.closeRequired } satisfies RuleError }
    : null;

/** Ngày sinh không ở tương lai; đúng hôm nay thì hợp lệ (HS-BR-02, HS-AC-01.12). Ngày ISO so chuỗi. */
export function birthDateNotFuture(today: () => string): ValidatorFn {
  return (c) =>
    typeof c.value === 'string' && c.value > today()
      ? { studentRule: { messageKey: MESSAGE.birthDateFuture } satisfies RuleError }
      : null;
}

/** Dựng form Thêm / Sửa — mỗi ô chữ có trần độ dài của card (khởi điểm, Q-24). */
export function buildStudentForm(fb: NonNullableFormBuilder): StudentForm {
  const text = (max: number, rules: readonly ValidatorFn[] = []) =>
    fb.control('', [...rules, Validators.maxLength(max)]);
  return fb.group({
    fullName: text(STUDENT_MAX.fullName, [fullNameRequired]),
    birthDate: fb.control<string | null>(null, [birthDateNotFuture(coreTodayIso)]),
    schoolClass: text(STUDENT_MAX.schoolClass),
    status: fb.control<StudentStatus>('studying', [Validators.required]),
    parentName: text(STUDENT_MAX.parentName),
    parentPhone: text(STUDENT_MAX.parentPhone),
    note: text(STUDENT_MAX.note),
    // Khối "ghi danh đang mở" (HS-BR-04): hai control chỉ được bật khi khối hiện — store bật, tắt chúng.
    closeChoice: fb.control<CloseEnrollmentChoice | null>(
      { value: null, disabled: true },
      closeChoiceRequired,
    ),
    exitDate: fb.control<string | null>({ value: null, disabled: true }),
  });
}

/**
 * Câu lỗi dưới một ô. LÚC NÀO hiện và câu của lỗi từ máy chủ do `fieldErrorText` quyết (fe-ui-conventions.md §6.5);
 * hàm này chỉ thay câu cho ba lỗi có câu nghiệp vụ: `studentRule`, và hai lỗi của `core-date-picker` khi gõ tay —
 * ngày sau `max` (câu "không ở tương lai") và chữ không đọc được thành ngày.
 */
export function studentErrorText(
  control: AbstractControl,
  submitted: boolean,
  translate: TranslateService,
): string | null {
  const errors: ValidationErrors | null = control.errors;
  if (errors === null || (!control.touched && !submitted) || 'server' in errors) {
    return fieldErrorText(control, submitted, translate);
  }
  const rule: unknown = errors['studentRule'];
  if (isRuleError(rule)) return translate.instant(rule.messageKey) as string;
  if ('coreDateMax' in errors) return translate.instant(MESSAGE.birthDateFuture) as string;
  // Ngày trước `min` chỉ có ở ô Ngày ra của khối đóng ghi danh (min = ngày vào muộn nhất, GD-BR-01).
  if ('coreDateMin' in errors) return translate.instant(MESSAGE.exitBeforeStart) as string;
  const parse: unknown = errors['coreDateParse'];
  if (typeof parse === 'object' && parse !== null) {
    return translate.instant('loi.CORE.CLIENT.VALIDATION_DATEINVALID', parse) as string;
  }
  return fieldErrorText(control, submitted, translate);
}
