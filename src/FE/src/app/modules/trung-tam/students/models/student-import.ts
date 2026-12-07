import type { KhaiBaoTruong } from '../../../../core/nhap-tep/nhap-tep.model';

/** Đuôi tệp nhận của hộp nhập (`CH-AC-03.3`, Q-49). */
export const STUDENT_IMPORT_EXTENSIONS: readonly string[] = ['.xlsx', '.csv'];

/**
 * Cột của tệp mẫu nhập học sinh = các ô của form Thêm, đúng thứ tự (Screens/40 K10, `CH-BR-10`); không cột Trạng thái (luôn
 * `Đang học`) và không cột Trường (HS-BR-05). `key` là tên cột trên dây (card Học sinh §8), `labelKey` là nhãn ô của form —
 * tiêu đề cột của tệp (Q-48). Đây là lần khai DUY NHẤT phía FE của danh mục (ADR-0158 quyết định 35).
 */
export const STUDENT_IMPORT_FIELDS: readonly KhaiBaoTruong[] = [
  {
    key: 'fullName',
    labelKey: 'trungTam.students.form.field.fullName',
    required: true,
    type: 'text',
  },
  {
    key: 'birthDate',
    labelKey: 'trungTam.students.form.field.birthDate',
    required: false,
    type: 'date',
  },
  {
    key: 'schoolClass',
    labelKey: 'trungTam.students.form.field.schoolClass',
    required: false,
    type: 'text',
  },
  {
    key: 'parentName',
    labelKey: 'trungTam.students.form.field.parentName',
    required: false,
    type: 'text',
  },
  {
    key: 'parentPhone',
    labelKey: 'trungTam.students.form.field.parentPhone',
    required: false,
    type: 'text',
  },
  { key: 'note', labelKey: 'trungTam.students.form.field.note', required: false, type: 'text' },
];
