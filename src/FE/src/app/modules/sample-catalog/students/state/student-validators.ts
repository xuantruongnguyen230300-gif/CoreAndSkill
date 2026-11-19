import type { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';
import type { TranslateService } from '@ngx-translate/core';

import { fieldErrorText } from '../../../../shared/forms/field-error-text';
import type { StudentFieldKey } from '../models/student-fields';

/**
 * Luật kiểm phía client của form học sinh — business-rules.md §5 (BR-02 … BR-26). Mỗi lỗi mang khoá câu của spec màn
 * (`Screens/30-sample-catalog-students.md`, *Câu chữ* của M-02) và tên trường điền vào câu, nên câu dưới ô là câu của
 * nghiệp vụ, không phải câu chung `loi.CORE.CLIENT.*`. Luật *lỗi hiện lúc nào* vẫn là của `fieldErrorText`.
 */
export interface StudentRuleError {
  readonly messageKey: string;
  /** Khoá tên trường (chữ thường) điền vào `{{field}}` của câu bắt buộc (TB-08). */
  readonly fieldKey?: string;
}

/** Khoá tên trường dạng chữ thường — `form.fieldName.*` (TB-08). */
export const FIELD_NAME_KEY = {
  code: 'sampleCatalog.students.form.fieldName.code',
  name: 'sampleCatalog.students.form.fieldName.name',
  birthDate: 'sampleCatalog.students.form.fieldName.birthDate',
  gender: 'sampleCatalog.students.form.fieldName.gender',
  className: 'sampleCatalog.students.form.fieldName.class',
  status: 'sampleCatalog.students.form.fieldName.status',
  phone: 'sampleCatalog.students.form.fieldName.phone',
  enrollmentDate: 'sampleCatalog.students.form.fieldName.enrollmentDate',
} as const;

export const MESSAGE = {
  enter: 'sampleCatalog.students.validation.required.enter',
  choose: 'sampleCatalog.students.validation.required.choose',
  code: 'sampleCatalog.students.validation.format.code',
  name: 'sampleCatalog.students.validation.format.name',
  email: 'sampleCatalog.students.validation.format.email',
  phone: 'sampleCatalog.students.validation.format.phone',
  birthDate: 'sampleCatalog.students.validation.range.birthDate',
  enrollmentDate: 'sampleCatalog.students.validation.range.enrollmentDate',
  note: 'sampleCatalog.students.validation.maxLength.note',
  address: 'sampleCatalog.students.validation.maxLength.address',
} as const;

/** Trần độ dài (BR-03, BR-10, BR-15, BR-26). */
export const NAME_MAX = 100;
export const EMAIL_MAX = 100;
export const ADDRESS_MAX = 200;
export const NOTE_MAX = 500;
/** Khoảng tuổi tính đến hôm nay, gồm cả hai đầu (BR-04); số năm tối thiểu từ ngày sinh tới ngày nhập học (BR-11). */
export const AGE_MIN = 5;
export const AGE_MAX = 20;

const CODE_PATTERN = /^HS\d{4}$/;
/** Chữ cái (kể cả dấu tiếng Việt), khoảng trắng, `'`, `-`, `.` (BR-03). */
const NAME_PATTERN = /^[\p{L}\p{M}' .-]+$/u;
const PHONE_PATTERN = /^0\d{9}$/;
/** Một `@`, hai phía không rỗng, sau `@` có dấu chấm nằm giữa hai ký tự, không khoảng trắng (BR-10). */
const EMAIL_PATTERN = /^[^\s@]+@[^\s@.]+(\.[^\s@.]+)+$/;

/**
 * Khoá lỗi mang tiền tố `student`: control của Core cũng tự kiểm (`RadioGroup` có `required` thêm lỗi `required`), và hai
 * lỗi cùng khoá thì lỗi sau đè lỗi trước — câu nghiệp vụ mất. Khác khoá thì lỗi của form đứng trước, câu nghiệp vụ thắng.
 */
const rule = (messageKey: string, fieldKey?: string): StudentRuleError => ({
  messageKey,
  fieldKey,
});
const text = (c: AbstractControl): string => (typeof c.value === 'string' ? c.value.trim() : '');

/** Ô nhập bắt buộc: chỉ khoảng trắng coi như trống (AC-08.9) — "Vui lòng nhập …". */
export function requiredText(fieldKey: string): ValidatorFn {
  return (c) => (text(c) === '' ? { studentRequired: rule(MESSAGE.enter, fieldKey) } : null);
}

/** Ô chọn bắt buộc — "Vui lòng chọn …". */
export function requiredChoice(fieldKey: string): ValidatorFn {
  return (c) =>
    c.value === null || c.value === '' ? { studentRequired: rule(MESSAGE.choose, fieldKey) } : null;
}

/** `HS` + 4 chữ số sau khi cắt khoảng trắng hai đầu và đổi chữ hoa (BR-02). */
export const codeFormat: ValidatorFn = (c) => {
  const v = text(c);
  return v !== '' && !CODE_PATTERN.test(v.toUpperCase())
    ? { studentFormat: rule(MESSAGE.code) }
    : null;
};

/** Sau khi gộp khoảng trắng: 1–100 ký tự, chỉ chữ cái và `' - .` (BR-03). */
export const nameFormat: ValidatorFn = (c) => {
  const v = text(c).replace(/\s+/g, ' ');
  return v !== '' && (v.length > NAME_MAX || !NAME_PATTERN.test(v))
    ? { studentFormat: rule(MESSAGE.name) }
    : null;
};

/** Đúng 10 chữ số, bắt đầu bằng 0 (BR-09). */
export const phoneFormat: ValidatorFn = (c) => {
  const v = text(c);
  return v !== '' && !PHONE_PATTERN.test(v) ? { studentFormat: rule(MESSAGE.phone) } : null;
};

/** Không bắt buộc; có thì đúng dạng và tối đa 100 ký tự (BR-10). */
export const emailFormat: ValidatorFn = (c) => {
  const v = text(c);
  return v !== '' && (v.length > EMAIL_MAX || !EMAIL_PATTERN.test(v))
    ? { studentFormat: rule(MESSAGE.email) }
    : null;
};

/** Trần độ dài của ô chữ tuỳ chọn — Địa chỉ (TB-23), Ghi chú (TB-13). */
export function maxLength(max: number, field: 'address' | 'note'): ValidatorFn {
  return (c) =>
    typeof c.value === 'string' && c.value.length > max
      ? { studentMaxLength: rule(MESSAGE[field]) }
      : null;
}

/** Tuổi tròn tại ngày `today` — hai ngày ISO `yyyy-MM-dd`, so chuỗi, không qua múi giờ. */
export function ageOn(birthDate: string, today: string): number {
  const years = Number(today.slice(0, 4)) - Number(birthDate.slice(0, 4));
  return today.slice(5) < birthDate.slice(5) ? years - 1 : years;
}

/** Cộng năm cho một ngày ISO; 29/02 sang năm không nhuận vẫn so đúng vì so chuỗi. */
function plusYears(iso: string, years: number): string {
  return `${Number(iso.slice(0, 4)) + years}${iso.slice(4)}`;
}

/** Không ở tương lai, tuổi 5–20 (BR-04). */
export function birthDateRange(today: () => string): ValidatorFn {
  return (c) => {
    const v = typeof c.value === 'string' ? c.value : '';
    if (v === '') return null;
    const age = ageOn(v, today());
    return v > today() || age < AGE_MIN || age > AGE_MAX
      ? { studentRange: rule(MESSAGE.birthDate) }
      : null;
  };
}

/** Không ở tương lai, không sớm hơn ngày sinh + 5 năm (BR-11). Đọc ô `birthDate` cùng nhóm. */
export function enrollmentDateRange(today: () => string): ValidatorFn {
  return (c) => {
    const v = typeof c.value === 'string' ? c.value : '';
    if (v === '') return null;
    const birth: unknown = c.parent?.get('birthDate')?.value;
    const tooEarly = typeof birth === 'string' && birth !== '' && v < plusYears(birth, AGE_MIN);
    return v > today() || tooEarly ? { studentRange: rule(MESSAGE.enrollmentDate) } : null;
  };
}

/**
 * Luật định dạng, độ dài, khoảng ngày của từng trường — business-rules.md §5 (BR-02 … BR-26). MỘT nơi cho form và cho
 * tệp nhập: BR-30 đòi dòng nhập kiểm bằng đúng luật trường của form. Luật bắt buộc không ở đây (form và tệp khác
 * nhau ở ô có giá trị mặc định). `today` là ngày so — form truyền hôm nay, tệp nhập truyền hôm nay lúc nhập.
 */
export function formatRules(key: StudentFieldKey, today: () => string): readonly ValidatorFn[] {
  switch (key) {
    case 'code':
      return [codeFormat];
    case 'name':
      return [nameFormat];
    case 'birthDate':
      return [birthDateRange(today)];
    case 'phone':
      return [phoneFormat];
    case 'email':
      return [emailFormat];
    case 'address':
      return [maxLength(ADDRESS_MAX, 'address')];
    case 'enrollmentDate':
      return [enrollmentDateRange(today)];
    case 'note':
      return [maxLength(NOTE_MAX, 'note')];
    default:
      return [];
  }
}

function isRuleError(v: unknown): v is StudentRuleError {
  return (
    typeof v === 'object' && v !== null && typeof (v as StudentRuleError).messageKey === 'string'
  );
}

/** Lỗi đọc ngày của `core-date-picker` mang sẵn câu đã dịch. */
function parseErrorText(v: unknown): string | null {
  const t: unknown = typeof v === 'object' && v !== null ? (v as { text?: unknown }).text : null;
  return typeof t === 'string' ? t : null;
}

/**
 * Câu lỗi dưới một ô: LÚC NÀO hiện và câu của lỗi từ service do `fieldErrorText` quyết (fe-ui-conventions.md §6.5);
 * hàm này chỉ thay câu chung của validator bằng câu nghiệp vụ khi lỗi đầu tiên là một `StudentRuleError`.
 */
export function studentErrorText(
  control: AbstractControl,
  submitted: boolean,
  translate: TranslateService,
): string | null {
  const shown = fieldErrorText(control, submitted, translate);
  const errors: ValidationErrors | null = control.errors;
  if (shown === null || errors === null || 'server' in errors) return shown;
  const first = Object.entries(errors).find(([k]) => k !== 'server')?.[1];
  if (isRuleError(first)) {
    const params = first.fieldKey ? { field: translate.instant(first.fieldKey) as string } : {};
    return translate.instant(first.messageKey, params) as string;
  }
  return parseErrorText(first) ?? shown;
}
