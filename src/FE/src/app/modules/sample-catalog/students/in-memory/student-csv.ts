import { STUDENT_FIELDS, type StudentFieldKey } from '../models/student-fields';
import type { FileFormat } from './student-spreadsheet';
import type { Student } from '../models/student.model';

/**
 * Bảng của *Xuất* (BR-24) và tệp CSV — phần "máy chủ" của service giả: tệp do FE tạo, không qua hợp đồng xuất của
 * Core (spec màn, *Ngoại lệ so với khuôn danh sách* 1). Hàm thuần; câu chữ dịch qua hàm `translate` do nơi gọi truyền.
 * `.xlsx`, `.xls` ghi từ cùng bảng ở `student-spreadsheet.ts`.
 */

/** Dịch một khoá — `TranslateService.instant` của nơi gọi. */
export type CsvTranslate = (key: string) => string;

/** Dấu thứ tự byte U+FEFF — viết bằng mã số để tệp nguồn không mang ký tự vô hình. */
const BOM = String.fromCharCode(0xfeff);

/** `yyyy-MM-dd` → `dd/MM/yyyy` (BR-25): đổi chỗ chuỗi, không qua múi giờ. */
export function csvDate(iso: string): string {
  const [y, m, d] = iso.split('-');
  return `${d}/${m}/${y}`;
}

/** Giá trị có dấu phẩy, nháy kép hay xuống dòng nằm trọn một ô: bọc nháy kép, nhân đôi nháy kép bên trong (RFC 4180). */
export function csvCell(value: string): string {
  return /[",\r\n]/.test(value) ? `"${value.replace(/"/g, '""')}"` : value;
}

/** Ký tự đầu khiến bảng tính coi ô là công thức — wiki 15 §5.4: `=`, `+`, `-`, `@`, tab, xuống dòng CR. */
const FORMULA_START = /^[=+\-@\t\r]/;

/** CSV không có kiểu ô: thêm MỘT `'` phía trước giá trị bắt đầu bằng ký tự công thức (BR-24, wiki 15 §5.4). */
export function csvSafe(value: string): string {
  return FORMULA_START.test(value) ? `'${value}` : value;
}

function cellOf(s: Student, key: StudentFieldKey, t: CsvTranslate): string {
  const field = STUDENT_FIELDS.find((f) => f.key === key);
  const value = s[key];
  switch (field?.type) {
    case 'date':
      return csvDate(value as string);
    case 'choice':
    case 'boolean': {
      const code = String(value);
      const option = field.options.find((o) => o.code === code);
      return option ? t(option.labelKey) : code;
    }
    default:
      return (value as string | null) ?? '';
  }
}

/**
 * Bảng xuất: dòng tiêu đề là nhãn của các trường khai báo, rồi một dòng mỗi học sinh. Cột cố định, đúng thứ tự khai báo
 * — mười hai cột, có Lớp, không Khối — không theo cột đang hiện ở lưới (BR-24, AC-12.6). Giá trị CHƯA vô hiệu công thức.
 */
export function studentsTable(rows: readonly Student[], t: CsvTranslate): string[][] {
  return [
    STUDENT_FIELDS.map((f) => t(f.labelKey)),
    ...rows.map((s) => STUDENT_FIELDS.map((f) => cellOf(s, f.key, t))),
  ];
}

/**
 * Nội dung tệp CSV: BOM UTF-8 để bảng tính đọc đúng dấu tiếng Việt, xuống dòng CRLF (RFC 4180), ô bắt đầu bằng ký tự
 * công thức mang thêm một `'`.
 */
export function studentsCsv(rows: readonly Student[], t: CsvTranslate): string {
  const lines = studentsTable(rows, t).map((r) => r.map((c) => csvCell(csvSafe(c))).join(','));
  return `${BOM}${lines.join('\r\n')}\r\n`;
}

/** Tên tệp `hoc-sinh-<yyyyMMdd>` + đuôi của định dạng đã chọn (BR-24). */
export function studentsFileName(today: string, format: FileFormat): string {
  return `hoc-sinh-${today.replace(/-/g, '')}.${format}`;
}
