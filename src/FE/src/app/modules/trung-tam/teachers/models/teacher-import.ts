import type { KhaiBaoTruong } from '../../../../core/nhap-tep/nhap-tep.model';

/** Đuôi tệp nhận của hộp nhập (`CH-AC-03.3`, Q-49). */
export const TEACHER_IMPORT_EXTENSIONS: readonly string[] = ['.xlsx', '.csv'];

/**
 * Cột của tệp mẫu nhập giáo viên = các ô của form Thêm, đúng thứ tự (Screens/40 K10, `CH-BR-10`); không cột Trạng thái (luôn
 * `Đang dạy`). Cột `subjectNames` ghi TÊN các môn ngăn bằng dấu phẩy (GV-BR-07, card Giáo viên §6), không phải `subjectIds`
 * của form; nhãn vẫn là nhãn ô "Môn dạy". Lần khai DUY NHẤT phía FE của danh mục (ADR-0158 quyết định 35).
 */
export const TEACHER_IMPORT_FIELDS: readonly KhaiBaoTruong[] = [
  {
    key: 'fullName',
    labelKey: 'trungTam.teachers.form.field.fullName',
    required: true,
    type: 'text',
  },
  { key: 'phone', labelKey: 'trungTam.teachers.form.field.phone', required: false, type: 'text' },
  {
    key: 'subjectNames',
    labelKey: 'trungTam.teachers.form.field.subjects',
    required: false,
    type: 'text',
  },
  { key: 'note', labelKey: 'trungTam.teachers.form.field.note', required: false, type: 'text' },
];
