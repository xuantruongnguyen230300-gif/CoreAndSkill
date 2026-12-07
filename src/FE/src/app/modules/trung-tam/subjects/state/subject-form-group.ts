import { NonNullableFormBuilder, ValidationErrors, ValidatorFn, Validators } from '@angular/forms';
import type { AbstractControl } from '@angular/forms';
import type { TranslateService } from '@ngx-translate/core';

import { fieldErrorText } from '../../../../shared/forms/field-error-text';
import type { SubjectForm } from '../models/subject-form.model';
import { SUBJECT_MAX } from '../models/subject.model';

/** Khoá câu lỗi của validator phía client — spec màn, bảng *Câu chữ* (CH-TB-04, MH-AC-01.3). */
const NAME_REQUIRED = 'trungTam.subjects.validation.required.name';

/** Tên bắt buộc: chỉ khoảng trắng coi như trống. Khoá riêng `subjectRule` để câu nghiệp vụ thay câu chung. */
const nameRequired: ValidatorFn = (c) =>
  typeof c.value !== 'string' || c.value.trim() === ''
    ? { subjectRule: { messageKey: NAME_REQUIRED } }
    : null;

export function buildSubjectForm(fb: NonNullableFormBuilder): SubjectForm {
  return fb.group({
    name: fb.control('', [nameRequired, Validators.maxLength(SUBJECT_MAX.name)]),
  });
}

/**
 * Câu lỗi dưới một ô. LÚC NÀO hiện và câu của lỗi từ máy chủ do `fieldErrorText` quyết (fe-ui-conventions.md §6.5);
 * hàm này chỉ thay câu của lỗi có câu nghiệp vụ (`subjectRule`).
 */
export function subjectErrorText(
  control: AbstractControl,
  submitted: boolean,
  translate: TranslateService,
): string | null {
  const errors: ValidationErrors | null = control.errors;
  if (errors === null || (!control.touched && !submitted) || 'server' in errors) {
    return fieldErrorText(control, submitted, translate);
  }
  const rule = errors['subjectRule'] as { messageKey?: unknown } | undefined;
  if (rule && typeof rule.messageKey === 'string') {
    return translate.instant(rule.messageKey) as string;
  }
  return fieldErrorText(control, submitted, translate);
}
