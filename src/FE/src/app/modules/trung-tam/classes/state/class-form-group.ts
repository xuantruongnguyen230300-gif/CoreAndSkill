import {
  FormArray,
  NonNullableFormBuilder,
  ValidationErrors,
  ValidatorFn,
  Validators,
} from '@angular/forms';
import type { AbstractControl } from '@angular/forms';
import type { TranslateService } from '@ngx-translate/core';

import { fieldErrorText } from '../../../../shared/forms/field-error-text';
import type { ClassForm, ScheduleRowForm } from '../models/class-form.model';
import { CLASS_MAX, type ScheduleLine } from '../models/class.model';

/** Khoá câu lỗi của validator phía client — spec màn, bảng *Câu chữ* (CH-TB-04, CH-TB-07, LH-TB-01…03). */
export const CLASS_MESSAGE = {
  nameRequired: 'trungTam.classes.validation.required.name',
  subjectRequired: 'trungTam.classes.validation.required.subject',
  startDateRequired: 'trungTam.classes.validation.required.startDate',
  initialFeeRequired: 'trungTam.classes.validation.required.initialFee',
  feeInvalid: 'trungTam.classes.validation.fee.invalid',
  endBeforeStart: 'trungTam.classes.validation.endBeforeStart',
  timeOrder: 'trungTam.classes.validation.timeOrder',
  scheduleDuplicate: 'trungTam.classes.validation.scheduleDuplicate',
} as const;

interface RuleError {
  readonly messageKey: string;
}

const isRuleError = (v: unknown): v is RuleError =>
  typeof v === 'object' && v !== null && typeof (v as RuleError).messageKey === 'string';

const rule = (messageKey: string): ValidationErrors => ({
  classRule: { messageKey } satisfies RuleError,
});

/** Ô chữ bắt buộc: chỉ khoảng trắng coi như trống. */
const textRequired =
  (messageKey: string): ValidatorFn =>
  (c) =>
    typeof c.value !== 'string' || c.value.trim() === '' ? rule(messageKey) : null;

/** Ô chọn / ngày bắt buộc: `null` hay chuỗi rỗng là trống. */
const valueRequired =
  (messageKey: string): ValidatorFn =>
  (c) =>
    c.value === null || c.value === undefined || c.value === '' ? rule(messageKey) : null;

/** Học phí: chữ số, số nguyên đồng không âm — số 0 hợp lệ (CH-BR-01). Trống dùng câu riêng của `requiredKey`. */
export const FEE_PATTERN = /^\d+$/;

export const feeRule =
  (requiredKey: string): ValidatorFn =>
  (c) => {
    const v = typeof c.value === 'string' ? c.value.trim() : '';
    if (v === '') return rule(requiredKey);
    return FEE_PATTERN.test(v) ? null : rule(CLASS_MESSAGE.feeInvalid);
  };

/** Ngày kết thúc (nếu có) không trước ngày bắt đầu (LH-BR-01); ngày ISO so chuỗi. */
const endNotBeforeStart: ValidatorFn = (c) => {
  const start: unknown = c.parent?.get('startDate')?.value;
  return typeof c.value === 'string' &&
    c.value !== '' &&
    typeof start === 'string' &&
    start !== '' &&
    c.value < start
    ? rule(CLASS_MESSAGE.endBeforeStart)
    : null;
};

/** Giờ kết thúc phải sau giờ bắt đầu của CÙNG dòng (LH-BR-02); `HH:mm` so chuỗi. */
const endAfterStart: ValidatorFn = (c) => {
  const start: unknown = c.parent?.get('startTime')?.value;
  return typeof c.value === 'string' &&
    c.value !== '' &&
    typeof start === 'string' &&
    start !== '' &&
    c.value <= start
    ? rule(CLASS_MESSAGE.timeOrder)
    : null;
};

/**
 * Hai dòng lịch cùng thứ và cùng giờ bắt đầu (LH-BR-02, LH-TB-03): lỗi ở dòng đến SAU. Đặt trên ô giờ bắt đầu, đọc
 * mảng cha — store gọi lại `updateValueAndValidity` của mọi ô giờ bắt đầu mỗi lần mảng đổi.
 */
const notDuplicateRow: ValidatorFn = (c) => {
  const rows: unknown = c.parent?.parent;
  if (!(rows instanceof FormArray)) return null;
  const list = rows.controls as ScheduleRowForm[];
  const day: unknown = c.parent?.get('dayOfWeek')?.value;
  if (day === null || day === undefined || c.value === '') return null;
  const index = list.indexOf(c.parent as ScheduleRowForm);
  const earlier = list
    .slice(0, index)
    .some((r) => r.controls.dayOfWeek.value === day && r.controls.startTime.value === c.value);
  return earlier ? rule(CLASS_MESSAGE.scheduleDuplicate) : null;
};

/** Một dòng lịch; ô giờ kết thúc đòi lại kiểm khi giờ bắt đầu đổi. */
export function buildScheduleRow(fb: NonNullableFormBuilder, line?: ScheduleLine): ScheduleRowForm {
  const row = fb.group({
    dayOfWeek: fb.control<number | null>(line?.dayOfWeek ?? null, [Validators.required]),
    startTime: fb.control(line?.startTime ?? '', [Validators.required, notDuplicateRow]),
    endTime: fb.control(line?.endTime ?? '', [Validators.required, endAfterStart]),
  });
  row.controls.startTime.valueChanges.subscribe(() =>
    row.controls.endTime.updateValueAndValidity(),
  );
  return row;
}

/** Dựng form Thêm / Sửa — mỗi ô chữ có trần độ dài của card (khởi điểm, Q-24). */
export function buildClassForm(fb: NonNullableFormBuilder): ClassForm {
  const form = fb.group({
    name: fb.control('', [
      textRequired(CLASS_MESSAGE.nameRequired),
      Validators.maxLength(CLASS_MAX.name),
    ]),
    subjectId: fb.control<string | null>(null, [valueRequired(CLASS_MESSAGE.subjectRequired)]),
    teacherId: fb.control<string | null>(null),
    startDate: fb.control<string | null>(null, [valueRequired(CLASS_MESSAGE.startDateRequired)]),
    endDate: fb.control<string | null>(null, [endNotBeforeStart]),
    note: fb.control('', [Validators.maxLength(CLASS_MAX.note)]),
    schedules: fb.array<ScheduleRowForm>([]),
    initialFee: fb.control('', [feeRule(CLASS_MESSAGE.initialFeeRequired)]),
  });
  // Ngày bắt đầu đổi thì ngày kết thúc đòi lại kiểm; mảng lịch đổi thì ô giờ bắt đầu đòi lại kiểm trùng dòng.
  form.controls.startDate.valueChanges.subscribe(() =>
    form.controls.endDate.updateValueAndValidity(),
  );
  form.controls.schedules.valueChanges.subscribe(() => {
    for (const row of form.controls.schedules.controls) {
      row.controls.startTime.updateValueAndValidity({ emitEvent: false });
    }
  });
  return form;
}

/**
 * Câu lỗi dưới một ô. LÚC NÀO hiện và câu của lỗi từ máy chủ do `fieldErrorText` quyết (fe-ui-conventions.md §6.5);
 * hàm này chỉ thay câu cho lỗi có câu nghiệp vụ (`classRule`) và hai lỗi của `core-date-picker` khi gõ tay: ngày trước
 * `min` (câu "ngày kết thúc phải sau ngày bắt đầu") và chữ không đọc được thành ngày.
 */
export function classErrorText(
  control: AbstractControl,
  submitted: boolean,
  translate: TranslateService,
): string | null {
  const errors: ValidationErrors | null = control.errors;
  if (errors === null || (!control.touched && !submitted) || 'server' in errors) {
    return fieldErrorText(control, submitted, translate);
  }
  const custom: unknown = errors['classRule'];
  if (isRuleError(custom)) return translate.instant(custom.messageKey) as string;
  if ('coreDateMin' in errors) return translate.instant(CLASS_MESSAGE.endBeforeStart) as string;
  const parse: unknown = errors['coreDateParse'];
  if (typeof parse === 'object' && parse !== null) {
    return translate.instant('loi.CORE.CLIENT.VALIDATION_DATEINVALID', parse) as string;
  }
  return fieldErrorText(control, submitted, translate);
}
