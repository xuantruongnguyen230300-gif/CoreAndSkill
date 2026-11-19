import { AbstractControl, FormControl, FormGroup, type ValidatorFn } from '@angular/forms';

import type { KhaiBaoTruong } from '../../../../core/nhap-tep/nhap-tep.model';
import { coreTodayIso } from '../../../../shared/components/calendar/public-api';
import type { StudentFieldKey } from '../models/student-fields';
import type { Gender, InactiveStatus } from '../models/student.model';
import { FIELD_NAME_KEY, formatRules, requiredChoice, requiredText } from './student-validators';

/** Control của form Thêm/Sửa — mỗi trường khai báo một control cùng khoá, thêm công tắc *Đang theo học* (BR-07). */
export interface StudentFormControls {
  code: FormControl<string>;
  name: FormControl<string>;
  birthDate: FormControl<string | null>;
  gender: FormControl<Gender | null>;
  className: FormControl<string | null>;
  studying: FormControl<boolean>;
  status: FormControl<InactiveStatus | null>;
  enrollmentDate: FormControl<string | null>;
  phone: FormControl<string>;
  email: FormControl<string>;
  address: FormControl<string>;
  consent: FormControl<boolean>;
  note: FormControl<string>;
}

/**
 * Giá trị điền sẵn của ô có mặc định: ô đó bắt buộc trên form dù là cột tuỳ chọn của tệp (ADR-0158 quyết định 36).
 * Ngày nhập học: hôm nay (AC-08.1).
 */
const FORM_DEFAULT: Readonly<Partial<Record<StudentFieldKey, () => string>>> = {
  enrollmentDate: coreTodayIso,
};

/**
 * Ô khai kiểu `text` nhưng trên form là ô CHỌN (combobox 21 lớp, BR-06): khởi đầu chưa chọn, câu bắt buộc là "Vui lòng
 * chọn …" (TB-08).
 */
const PICKED_ON_FORM: ReadonlySet<StudentFieldKey> = new Set<StudentFieldKey>(['className']);

/** Tên trường (chữ thường) điền vào câu "bắt buộc" — chỉ trường có câu ở `form.fieldName.*`. */
const fieldNameOf = (key: StudentFieldKey): string | undefined =>
  (FIELD_NAME_KEY as Readonly<Record<string, string>>)[key];

function requiredRule(field: KhaiBaoTruong): ValidatorFn[] {
  const key = field.key as StudentFieldKey;
  const name = fieldNameOf(key);
  if (!name) return [];
  const needed = field.required || key in FORM_DEFAULT;
  if (!needed) return [];
  const picked = field.type === 'choice' || PICKED_ON_FORM.has(key);
  return [picked ? requiredChoice(name) : requiredText(name)];
}

/** Một control cho một trường: giá trị đầu theo kiểu, luật bắt buộc theo khai báo, luật định dạng theo khoá. */
function controlOf(field: KhaiBaoTruong): AbstractControl {
  const key = field.key as StudentFieldKey;
  const validators = [...requiredRule(field), ...formatRules(key, coreTodayIso)];
  if (PICKED_ON_FORM.has(key)) return new FormControl<string | null>(null, { validators });
  switch (field.type) {
    case 'boolean':
      return new FormControl(false, { nonNullable: true, validators });
    case 'date':
    case 'choice':
      return new FormControl<string | null>(FORM_DEFAULT[key]?.() ?? null, { validators });
    default:
      return new FormControl('', { nonNullable: true, validators });
  }
}

/**
 * Dựng FormGroup của form *Thêm/Sửa* từ danh sách trường (ADR-0158 quyết định 35): hàm của MODULE, không ở `shared/`.
 * Hai chỗ form khác khai báo, đều do công tắc *Đang theo học* (BR-07): thêm control `studying` (bật), và `status` chỉ
 * mở khi công tắc tắt — nên khởi đầu vô hiệu, bắt buộc chọn khi mở.
 */
export function buildStudentForm(fields: readonly KhaiBaoTruong[]): FormGroup<StudentFormControls> {
  const controls: Record<string, AbstractControl> = {};
  for (const field of fields) {
    controls[field.key] = controlOf(field);
    if (field.key === 'status') {
      controls['status'] = new FormControl<InactiveStatus | null>(
        { value: null, disabled: true },
        requiredChoice(FIELD_NAME_KEY.status),
      );
      controls['studying'] = new FormControl(true, { nonNullable: true });
    }
  }
  return new FormGroup(controls) as unknown as FormGroup<StudentFormControls>;
}
