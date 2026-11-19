import type { KhaiBaoTruong } from '../../../../core/nhap-tep/nhap-tep.model';
import { GENDER_LABEL_KEY, STATUS_LABEL_KEY, type StudentInput } from './student.model';

/**
 * Khai báo trường của học sinh — lần khai DUY NHẤT phía FE (ADR-0158 quyết định 35; spec màn 30, bảng *Khai báo trường*):
 * mười hai trường của form *Thêm*, đúng thứ tự §7.4 của business-rules.md, không có Khối. `key` là tên trường của
 * `StudentInput`; `labelKey` là cùng khoá nhãn ô của form. `required` là cột bắt buộc của tệp: cột có giá trị mặc định
 * (Trạng thái, Ngày nhập học, Đồng ý nhận thông báo) là tuỳ chọn trong tệp dù ô bắt buộc trên form (quyết định 36).
 *
 * Danh sách này nuôi nhãn ô của form, cột của tệp mẫu, cột của tệp xuất và (khi có hộp nhập) cấu hình `fields` của nó.
 */
export const STUDENT_FIELDS = [
  { key: 'code', labelKey: 'sampleCatalog.students.form.field.code', type: 'text', required: true },
  { key: 'name', labelKey: 'sampleCatalog.students.form.field.name', type: 'text', required: true },
  {
    key: 'birthDate',
    labelKey: 'sampleCatalog.students.form.field.birthDate',
    type: 'date',
    required: true,
  },
  {
    key: 'gender',
    labelKey: 'sampleCatalog.students.form.field.gender',
    type: 'choice',
    required: true,
    options: [
      { code: 'male', labelKey: GENDER_LABEL_KEY.male },
      { code: 'female', labelKey: GENDER_LABEL_KEY.female },
    ],
  },
  {
    key: 'className',
    labelKey: 'sampleCatalog.students.form.field.class',
    type: 'text',
    required: true,
  },
  {
    key: 'status',
    labelKey: 'sampleCatalog.students.form.field.status',
    type: 'choice',
    required: false,
    options: [
      { code: 'studying', labelKey: STATUS_LABEL_KEY.studying },
      { code: 'left', labelKey: STATUS_LABEL_KEY.left },
      { code: 'onHold', labelKey: STATUS_LABEL_KEY.onHold },
    ],
  },
  {
    key: 'phone',
    labelKey: 'sampleCatalog.students.form.field.phone',
    type: 'text',
    required: true,
  },
  {
    key: 'email',
    labelKey: 'sampleCatalog.students.form.field.email',
    type: 'text',
    required: false,
  },
  {
    key: 'address',
    labelKey: 'sampleCatalog.students.form.field.address',
    type: 'text',
    required: false,
  },
  {
    key: 'enrollmentDate',
    labelKey: 'sampleCatalog.students.form.field.enrollmentDate',
    type: 'date',
    required: false,
  },
  {
    key: 'consent',
    labelKey: 'sampleCatalog.students.form.field.consent',
    type: 'boolean',
    required: false,
    options: [
      { code: 'true', labelKey: 'sampleCatalog.students.detail.consentYes' },
      { code: 'false', labelKey: 'sampleCatalog.students.detail.consentNo' },
    ],
  },
  {
    key: 'note',
    labelKey: 'sampleCatalog.students.form.field.note',
    type: 'text',
    required: false,
  },
] as const satisfies readonly (KhaiBaoTruong & { readonly key: keyof StudentInput })[];

/** Khoá của một trường khai báo — tên trường của `StudentInput`. */
export type StudentFieldKey = (typeof STUDENT_FIELDS)[number]['key'];

/** Nhãn ô theo khoá — suy từ `STUDENT_FIELDS`; thêm `grade` chỉ để xem (không thuộc khai báo, spec màn M-02). */
export const FIELD_LABEL_KEY: Readonly<Record<StudentFieldKey | 'grade', string>> = {
  ...(Object.fromEntries(STUDENT_FIELDS.map((f) => [f.key, f.labelKey])) as Record<
    StudentFieldKey,
    string
  >),
  grade: 'sampleCatalog.students.form.field.grade',
};
