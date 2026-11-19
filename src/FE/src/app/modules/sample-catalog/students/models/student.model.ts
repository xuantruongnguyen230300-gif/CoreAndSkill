import type { CoreTone } from '../../../../shared/components/tag/public-api';

/**
 * Model màn hình của học sinh — spec/sample-catalog/business-rules.md §3, §7.1. Ngày là chuỗi ISO `yyyy-MM-dd` (đúng
 * kiểu giá trị của `core-date-picker`). Không DTO: module ví dụ không có dây
 * (ADR-0155 quyết định 3, 12) — module thật thêm `student.dto.ts` cùng mapper ở `services/`.
 */
export type Gender = 'male' | 'female';

/** Ba trạng thái (BR-07). Thứ tự khai là thứ tự sắp xếp tăng của BR-18: Đang học, Bảo lưu, Đã nghỉ. */
export const STUDENT_STATUSES = ['studying', 'onHold', 'left'] as const;
export type StudentStatus = (typeof STUDENT_STATUSES)[number];

/** Trạng thái chọn được khi tắt công tắc *Đang theo học* (BR-07). */
export type InactiveStatus = Exclude<StudentStatus, 'studying'>;

export interface Student {
  readonly id: string;
  /** `HS` + 4 chữ số, chữ hoa; không đổi sau khi tạo (BR-02). */
  readonly code: string;
  readonly name: string;
  readonly birthDate: string;
  readonly gender: Gender;
  /** Một trong `STUDENT_CLASSES`. */
  readonly className: string;
  /** Suy từ lớp, chỉ để hiện (BR-06) — service điền, form không ghi. */
  readonly grade: number;
  readonly status: StudentStatus;
  readonly phone: string;
  readonly email: string | null;
  readonly address: string | null;
  readonly enrollmentDate: string;
  readonly consent: boolean;
  readonly note: string | null;
}

/** Dữ liệu ghi của Thêm và Sửa — `code` bị bỏ qua khi Sửa (BR-02); khối do service suy. */
export type StudentInput = Omit<Student, 'id' | 'grade'>;

/** Thao tác Xoá cần xác nhận trên một học sinh — hộp xác nhận một dòng (TB-05). */
export interface StudentActionRequest {
  readonly student: Student;
}

/** Khối 6–12 (BR-06). */
export const STUDENT_GRADES: readonly number[] = [6, 7, 8, 9, 10, 11, 12];

/** 21 lớp cố định, mỗi khối A1–A3 (BR-06). Thứ tự khai là thứ tự sắp xếp của BR-18: `9A3` trước `10A1`. */
export const STUDENT_CLASSES: readonly { readonly name: string; readonly grade: number }[] = [
  { name: '6A1', grade: 6 },
  { name: '6A2', grade: 6 },
  { name: '6A3', grade: 6 },
  { name: '7A1', grade: 7 },
  { name: '7A2', grade: 7 },
  { name: '7A3', grade: 7 },
  { name: '8A1', grade: 8 },
  { name: '8A2', grade: 8 },
  { name: '8A3', grade: 8 },
  { name: '9A1', grade: 9 },
  { name: '9A2', grade: 9 },
  { name: '9A3', grade: 9 },
  { name: '10A1', grade: 10 },
  { name: '10A2', grade: 10 },
  { name: '10A3', grade: 10 },
  { name: '11A1', grade: 11 },
  { name: '11A2', grade: 11 },
  { name: '11A3', grade: 11 },
  { name: '12A1', grade: 12 },
  { name: '12A2', grade: 12 },
  { name: '12A3', grade: 12 },
];

/** Khoá dịch của từng giá trị — spec màn `Screens/30-sample-catalog-students.md` mục *Câu chữ*. */
export const GENDER_LABEL_KEY: Readonly<Record<Gender, string>> = {
  male: 'sampleCatalog.students.gender.male',
  female: 'sampleCatalog.students.gender.female',
};

export const STATUS_LABEL_KEY: Readonly<Record<StudentStatus, string>> = {
  studying: 'sampleCatalog.students.status.studying',
  onHold: 'sampleCatalog.students.status.onHold',
  left: 'sampleCatalog.students.status.left',
};

/** Tông nhãn trạng thái — bảng tông của spec màn: nghỉ học là một trạng thái, không phải lỗi. */
export const STATUS_TONE: Readonly<Record<StudentStatus, CoreTone>> = {
  studying: 'success',
  onHold: 'warning',
  left: 'none',
};

/** Cột của danh sách (spec màn M-01) — khoá cột là tên trường của `Student`, cũng là tên `sortBy` trên dây. */
export type StudentColumnKey =
  | 'code'
  | 'name'
  | 'birthDate'
  | 'gender'
  | 'className'
  | 'grade'
  | 'status'
  | 'enrollmentDate'
  | 'phone'
  | 'email'
  | 'address';

/** Tiêu đề cột, kiêm nhãn của tab Thông tin ở chi tiết — `column.*` của spec màn. */
export const COLUMN_LABEL_KEY: Readonly<Record<StudentColumnKey, string>> = {
  code: 'sampleCatalog.students.column.code',
  name: 'sampleCatalog.students.column.name',
  birthDate: 'sampleCatalog.students.column.birthDate',
  gender: 'sampleCatalog.students.column.gender',
  className: 'sampleCatalog.students.column.class',
  grade: 'sampleCatalog.students.column.grade',
  status: 'sampleCatalog.students.column.status',
  enrollmentDate: 'sampleCatalog.students.column.enrollmentDate',
  phone: 'sampleCatalog.students.column.phone',
  email: 'sampleCatalog.students.column.email',
  address: 'sampleCatalog.students.column.address',
};

/** Tên bộ lọc trên URL — tên trên dây của hợp đồng giả (fe-architecture.md §2.8 luật 2; ADR-0155 quyết định 16). */
export const STUDENT_FILTER_KEYS = ['className', 'grade', 'status', 'gender'] as const;
export type StudentFilterKey = (typeof STUDENT_FILTER_KEYS)[number];

/** Mã lỗi của service giả — cùng hình mã BE; câu ở `loi.<mã>` của tệp dịch module (fe-ui-conventions.md §5.3). */
export const STUDENT_ERROR = {
  codeDuplicated: 'SAMPLE_CATALOG.STUDENT.CODE_DUPLICATED',
  notFound: 'SAMPLE_CATALOG.STUDENT.NOT_FOUND',
} as const;
