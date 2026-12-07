import { NonNullableFormBuilder, ValidationErrors, ValidatorFn, Validators } from '@angular/forms';
import type { AbstractControl } from '@angular/forms';
import type { TranslateService } from '@ngx-translate/core';

import { fieldErrorText } from '../../../../shared/forms/field-error-text';
import type { TeacherForm } from '../models/teacher-form.model';
import { TEACHER_MAX, type TeacherStatus } from '../models/teacher.model';

/** Khoá câu lỗi của validator phía client — spec màn, bảng *Câu chữ* (CH-TB-04, GV-AC-01.2). */
const FULL_NAME_REQUIRED = 'trungTam.teachers.validation.required.fullName';

/** Họ tên bắt buộc: chỉ khoảng trắng coi như trống. Khoá riêng `teacherRule` để câu nghiệp vụ thay câu chung. */
const fullNameRequired: ValidatorFn = (c) =>
  typeof c.value !== 'string' || c.value.trim() === ''
    ? { teacherRule: { messageKey: FULL_NAME_REQUIRED } }
    : null;

/** Dựng form Thêm / Sửa — mỗi ô chữ có trần độ dài của card (khởi điểm, Q-24). */
export function buildTeacherForm(fb: NonNullableFormBuilder): TeacherForm {
  return fb.group({
    fullName: fb.control('', [fullNameRequired, Validators.maxLength(TEACHER_MAX.fullName)]),
    phone: fb.control('', [Validators.maxLength(TEACHER_MAX.phone)]),
    status: fb.control<TeacherStatus>('active', [Validators.required]),
    subjectIds: fb.control<string[]>([]),
    note: fb.control('', [Validators.maxLength(TEACHER_MAX.note)]),
  });
}

/**
 * Câu lỗi dưới một ô. LÚC NÀO hiện và câu của lỗi từ máy chủ do `fieldErrorText` quyết (fe-ui-conventions.md §6.5);
 * hàm này chỉ thay câu của lỗi có câu nghiệp vụ (`teacherRule`).
 */
export function teacherErrorText(
  control: AbstractControl,
  submitted: boolean,
  translate: TranslateService,
): string | null {
  const errors: ValidationErrors | null = control.errors;
  if (errors === null || (!control.touched && !submitted) || 'server' in errors) {
    return fieldErrorText(control, submitted, translate);
  }
  const rule = errors['teacherRule'] as { messageKey?: unknown } | undefined;
  if (rule && typeof rule.messageKey === 'string') {
    return translate.instant(rule.messageKey) as string;
  }
  return fieldErrorText(control, submitted, translate);
}
