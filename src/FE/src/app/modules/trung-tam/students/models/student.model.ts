import type { CoreTone } from '../../../../shared/components/tag/public-api';

/**
 * Ba trạng thái (HS-BR-01). Giá trị trùng mã trên dây — cũng là giá trị của tham số lọc `status` trên URL (tên trên
 * URL = tên trên dây, fe-architecture.md §2.8 luật 2). Khoá dịch của `on_hold` là `onHold`.
 */
export const STUDENT_STATUSES = ['studying', 'on_hold', 'left'] as const;
export type StudentStatus = (typeof STUDENT_STATUSES)[number];

/** Model màn hình của học sinh — Screens/40-trung-tam-danh-muc-goc.md, mục *Danh sách học sinh*. */
export interface Student {
  readonly id: string;
  readonly fullName: string;
  /** `yyyy-MM-dd` — đúng kiểu giá trị của `core-date-picker`. */
  readonly birthDate: string | null;
  readonly schoolClass: string | null;
  readonly parentName: string | null;
  readonly parentPhone: string | null;
  readonly note: string | null;
  readonly status: StudentStatus;
  /** ISO 8601 kèm múi giờ; `null` khi máy chủ không có. Chỉ hộp chi tiết dùng (K9). */
  readonly createdAt: string | null;
  /** Token đồng thời, chuỗi mờ — chỉ gửi lại khi sửa. */
  readonly version: string;
}

/** Một ghi danh chưa có ngày ra của học sinh — nguồn của khối đóng ghi danh ở hộp Sửa (HS-BR-04). */
export interface OpenEnrollment {
  readonly id: string;
  readonly classId: string;
  readonly className: string;
  /** `yyyy-MM-dd`. */
  readonly startDate: string;
}

/** Trần độ dài theo card (khởi điểm, chốt khi thi công — Q-24): chặn sớm, máy chủ vẫn phán quyết cuối. */
export const STUDENT_MAX = {
  fullName: 200,
  schoolClass: 50,
  parentName: 200,
  parentPhone: 20,
  note: 1000,
} as const;

export const STATUS_LABEL_KEY: Readonly<Record<StudentStatus, string>> = {
  studying: 'trungTam.students.status.studying',
  on_hold: 'trungTam.students.status.onHold',
  left: 'trungTam.students.status.left',
};

/** Tông nhãn trạng thái — bảng tông của spec màn: nghỉ học là một trạng thái, không phải lỗi. */
export const STATUS_TONE: Readonly<Record<StudentStatus, CoreTone>> = {
  studying: 'success',
  on_hold: 'warning',
  left: 'none',
};

/** Mã lỗi riêng của module (card Học sinh) — câu ở `loi.<mã>` của `public/i18n-app/vi.json`. */
export const STUDENT_ERROR = {
  notFound: 'TRUNGTAM.STUDENT.NOT_FOUND',
  inUse: 'TRUNGTAM.STUDENT.IN_USE',
  birthDateFuture: 'TRUNGTAM.STUDENT.BIRTH_DATE_FUTURE',
  /** Mã gốc của lệnh Sửa khi ngày ra đóng ghi danh trước ngày vào của một ghi danh đang mở (GD-TB-02) — hiện ở ô Ngày ra. */
  enrollmentEndBeforeStart: 'TRUNGTAM.ENROLLMENT.END_DATE_BEFORE_START',
} as const;
