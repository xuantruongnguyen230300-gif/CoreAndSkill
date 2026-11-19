import type { PageQuery, PagedList } from '../../../../core/http/paged.model';
import {
  STUDENT_CLASSES,
  STUDENT_STATUSES,
  type Gender,
  type Student,
} from '../models/student.model';

/**
 * Ngữ nghĩa danh sách của hợp đồng list (docs/contracts/README.md §8) chạy trên tập trong bộ nhớ — phần "máy chủ" của
 * service giả (ADR-0155 quyết định 12). Hàm thuần. Module thật xoá thư mục `in-memory/`: máy chủ làm việc này.
 */

/** Chữ thường, bỏ dấu, cắt hai đầu — tìm không phân biệt hoa thường và dấu (BR-16). `đ` không tách dấu nên đổi tay. */
export function normalizeText(s: string): string {
  return s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replace(/đ/g, 'd').trim();
}

/** Giá trị nhiều lựa chọn trên URL: các giá trị nối bằng dấu phẩy (ADR-0155 quyết định 16). */
export function splitList(value: string | undefined): string[] {
  return (value ?? '')
    .split(',')
    .map((v) => v.trim())
    .filter((v) => v !== '');
}

/** Tìm theo mã hoặc họ tên, khớp khi *chứa* (BR-16); lọc: trong một tiêu chí là HOẶC, giữa các tiêu chí là VÀ (BR-17). */
export function filterStudents(all: readonly Student[], q: PageQuery): Student[] {
  const text = normalizeText(q.searchText ?? '');
  const f = q.filters ?? {};
  const classes = splitList(f['className']);
  const grades = splitList(f['grade']).map(Number);
  const statuses = splitList(f['status']);
  const gender = f['gender'] ?? '';
  return all.filter(
    (s) =>
      (text === '' ||
        normalizeText(s.code).includes(text) ||
        normalizeText(s.name).includes(text)) &&
      (classes.length === 0 || classes.includes(s.className)) &&
      (grades.length === 0 || grades.includes(s.grade)) &&
      (statuses.length === 0 || statuses.includes(s.status)) &&
      (gender === '' || s.gender === gender),
  );
}

const GENDER_ORDER: Readonly<Record<Gender, number>> = { male: 0, female: 1 };
const CLASS_ORDER = new Map(STUDENT_CLASSES.map((c, i) => [c.name, i]));
const STATUS_ORDER = new Map<string, number>(STUDENT_STATUSES.map((s, i) => [s, i]));

const byText = (a: string, b: string): number => (a < b ? -1 : a > b ? 1 : 0);

/**
 * Cột sắp xếp được (spec màn, *Cần chốt* 8) và phép so của từng cột (BR-18). Họ tên theo bảng chữ cái tiếng Việt —
 * quy tắc so của dữ liệu, như collation của database, không phải định dạng hiển thị theo ngôn ngữ giao diện.
 */
const COMPARERS: Readonly<Record<string, (a: Student, b: Student) => number>> = {
  code: (a, b) => byText(a.code, b.code),
  name: (a, b) => a.name.localeCompare(b.name, 'vi'),
  birthDate: (a, b) => byText(a.birthDate, b.birthDate),
  gender: (a, b) => GENDER_ORDER[a.gender] - GENDER_ORDER[b.gender],
  className: (a, b) => (CLASS_ORDER.get(a.className) ?? 0) - (CLASS_ORDER.get(b.className) ?? 0),
  status: (a, b) => (STATUS_ORDER.get(a.status) ?? 0) - (STATUS_ORDER.get(b.status) ?? 0),
  email: (a, b) => byText(a.email ?? '', b.email ?? ''),
};

/** Cột có thể trống: giá trị trống luôn xếp cuối, ở cả hai chiều (BR-18). */
const isEmpty = (s: Student, key: string): boolean => key === 'email' && !s.email;

/** Một cột tại một thời điểm; bằng nhau thì theo mã tăng; mặc định mã tăng (BR-18). */
export function sortStudents(
  rows: readonly Student[],
  sortBy: string | undefined,
  sortDescending: boolean | undefined,
): Student[] {
  const key = sortBy && Object.hasOwn(COMPARERS, sortBy) ? sortBy : 'code';
  const dir = key === sortBy && sortDescending ? -1 : 1;
  return [...rows].sort((a, b) => {
    const emptyA = isEmpty(a, key);
    const emptyB = isEmpty(b, key);
    if (emptyA !== emptyB) return emptyA ? 1 : -1;
    const c = emptyA ? 0 : COMPARERS[key](a, b) * dir;
    return c !== 0 ? c : byText(a.code, b.code);
  });
}

/** Mọi dòng khớp tìm + lọc, theo sắp xếp đang xem — tập của danh sách và của tệp xuất theo bộ lọc (BR-24). */
export function matchStudents(all: readonly Student[], q: PageQuery): Student[] {
  return sortStudents(filterStudents(all, q), q.sortBy, q.sortDescending);
}

/** Một trang: `page` từ 1; trang vượt trang cuối trả `items` rỗng cùng `totalCount` — store tự lùi (§2.8 luật 2). */
export function pageOf<T>(rows: readonly T[], q: PageQuery): PagedList<T> {
  const start = (q.page - 1) * q.pageSize;
  return {
    items: rows.slice(start, start + q.pageSize),
    page: q.page,
    pageSize: q.pageSize,
    totalCount: rows.length,
  };
}
