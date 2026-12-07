import type { KhaiBaoTruong } from '../../../../core/nhap-tep/nhap-tep.model';

/** Đuôi tệp nhận của hộp nhập (`CH-AC-03.3`, Q-49). */
export const SUBJECT_IMPORT_EXTENSIONS: readonly string[] = ['.xlsx', '.csv'];

/**
 * Cột duy nhất của tệp mẫu nhập môn học: Tên môn (Screens/40 K10, `CH-BR-10`); không cột Màu — máy chủ tự gán (MH-BR-05). Lần
 * khai DUY NHẤT phía FE của danh mục (ADR-0158 quyết định 35).
 */
export const SUBJECT_IMPORT_FIELDS: readonly KhaiBaoTruong[] = [
  { key: 'name', labelKey: 'trungTam.subjects.form.field.name', required: true, type: 'text' },
];
