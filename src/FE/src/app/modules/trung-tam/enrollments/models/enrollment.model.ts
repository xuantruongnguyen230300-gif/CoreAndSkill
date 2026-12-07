import type { CoreTone } from '../../../../shared/components/tag/public-api';

/** Hai tình trạng của một ghi danh: mở (chưa có ngày ra) và đã ra (GD-BR-01). Giá trị trùng mã trên dây. */
export type EnrollmentStatus = 'open' | 'closed';

/** Model màn hình của ghi danh — Screens/41-trung-tam-lop-hoc-ghi-danh.md, mục *Danh sách ghi danh*. */
export interface Enrollment {
  readonly id: string;
  readonly studentId: string;
  readonly studentName: string;
  readonly classId: string;
  readonly className: string;
  /** `yyyy-MM-dd` — đúng kiểu giá trị của `core-date-picker`. */
  readonly startDate: string;
  readonly endDate: string | null;
  readonly note: string | null;
  readonly status: EnrollmentStatus;
  /** Token đồng thời, chuỗi mờ — chỉ gửi lại khi sửa. */
  readonly version: string;
}

/** Mục của ô chọn Học sinh: `birthDate`, `schoolClass` là mô tả phân biệt trùng họ tên. */
export interface StudentOption {
  readonly id: string;
  readonly fullName: string;
  readonly birthDate: string | null;
  readonly schoolClass: string | null;
}

/** Mục của ô chọn Lớp: `subjectName` là mô tả. */
export interface ClassOption {
  readonly id: string;
  readonly name: string;
  readonly subjectName: string;
}

/** Trần độ dài theo card (`varchar(500)`): chặn sớm, máy chủ vẫn phán quyết cuối. */
export const ENROLLMENT_MAX = { note: 500 } as const;

export const STATUS_LABEL_KEY: Readonly<Record<EnrollmentStatus, string>> = {
  open: 'trungTam.enrollments.status.open',
  closed: 'trungTam.enrollments.status.closed',
};

/** Tông nhãn tình trạng — bảng tông của spec màn: Đang học `success`, Đã ra `none` (đã ra không phải lỗi). */
export const STATUS_TONE: Readonly<Record<EnrollmentStatus, CoreTone>> = {
  open: 'success',
  closed: 'none',
};

/**
 * Tên tham số lọc trên URL và trên dây (card danh sách ghi danh) — `classId` khớp `ENROLLMENTS_CLASS_FILTER` mà chi
 * tiết lớp dùng làm liên kết (fe-architecture.md §2.8 luật 2: tên trên URL = tên trên dây).
 */
export const ENROLLMENT_FILTER = { classId: 'classId', studentId: 'studentId' } as const;

/** Mã lỗi riêng của module (card Ghi danh) — câu ở `loi.<mã>` của `public/i18n-app/vi.json`. */
export const ENROLLMENT_ERROR = {
  notFound: 'TRUNGTAM.ENROLLMENT.NOT_FOUND',
  studentNotFound: 'TRUNGTAM.ENROLLMENT.STUDENT_NOT_FOUND',
  studentNotStudying: 'TRUNGTAM.ENROLLMENT.STUDENT_NOT_STUDYING',
  classNotFound: 'TRUNGTAM.ENROLLMENT.CLASS_NOT_FOUND',
  duplicateOpen: 'TRUNGTAM.ENROLLMENT.DUPLICATE_OPEN',
  startDateOverlap: 'TRUNGTAM.ENROLLMENT.START_DATE_OVERLAP',
  endDateBeforeStart: 'TRUNGTAM.ENROLLMENT.END_DATE_BEFORE_START',
  inUse: 'TRUNGTAM.ENROLLMENT.IN_USE',
} as const;
