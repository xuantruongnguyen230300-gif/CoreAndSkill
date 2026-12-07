import type { CoreTone } from '../../../../shared/components/tag/public-api';

/** Ba trạng thái điểm danh (DD-BR-01). Giá trị trùng mã trên dây. */
export type AttendanceStatus = 'present' | 'excused' | 'unexcused';

/** Thứ tự hiện của ba lựa chọn trong `Segmented` và của ba số đếm ở dải tóm tắt. */
export const ATTENDANCE_STATUSES: readonly AttendanceStatus[] = ['present', 'excused', 'unexcused'];

/** Trạng thái chọn sẵn cho học sinh chưa có dòng đã lưu (DD-BR-03). */
export const DEFAULT_ATTENDANCE_STATUS: AttendanceStatus = 'present';

export const ATTENDANCE_STATUS_LABEL_KEY: Readonly<Record<AttendanceStatus, string>> = {
  present: 'trungTam.attendance.status.present',
  excused: 'trungTam.attendance.status.excused',
  unexcused: 'trungTam.attendance.status.unexcused',
};

export const ATTENDANCE_SUMMARY_LABEL_KEY: Readonly<Record<AttendanceStatus, string>> = {
  present: 'trungTam.attendance.summary.present',
  excused: 'trungTam.attendance.summary.excused',
  unexcused: 'trungTam.attendance.summary.unexcused',
};

/** Bảng tông của spec màn: Có mặt `success`, Vắng có phép `warning`, Vắng không phép `danger` — chữ luôn đi cùng tông. */
export const ATTENDANCE_STATUS_TONE: Readonly<Record<AttendanceStatus, CoreTone>> = {
  present: 'success',
  excused: 'warning',
  unexcused: 'danger',
};

/** Một học sinh của bảng điểm danh. `status` là `null` khi chưa có dòng đã lưu (buổi mới, hay ghi danh thêm sau khi buổi được lưu). */
export interface AttendanceRow {
  readonly enrollmentId: string;
  readonly studentId: string;
  readonly studentName: string;
  /** `yyyy-MM-dd`. */
  readonly birthDate: string | null;
  readonly status: AttendanceStatus | null;
  readonly note: string | null;
}

/** Bảng điểm danh của một (lớp, ngày). Buổi chưa lưu thì `sessionId`, `version` là `null`. */
export interface AttendanceSheet {
  readonly classId: string;
  readonly className: string;
  readonly sessionDate: string;
  readonly sessionId: string | null;
  readonly version: string | null;
  readonly note: string | null;
  readonly rows: readonly AttendanceRow[];
}

/** Một dòng lịch học — giờ chuẩn `HH:mm`. `dayOfWeek` 1 = Thứ hai … 7 = Chủ nhật. */
export interface AttendanceScheduleLine {
  readonly dayOfWeek: number;
  readonly startTime: string;
  readonly endTime: string;
}

/** Mục của ô Lớp: `subjectName` là mô tả; `schedules` để gợi ý ngày (DD-BR-03). */
export interface AttendanceClassOption {
  readonly id: string;
  readonly name: string;
  readonly subjectName: string;
  readonly schedules: readonly AttendanceScheduleLine[];
}

/** Mã lỗi riêng của module (card Điểm danh) — câu ở `loi.<mã>` của `public/i18n-app/vi.json`. */
export const ATTENDANCE_ERROR = {
  classNotFound: 'TRUNGTAM.ATTENDANCE.CLASS_NOT_FOUND',
  notFound: 'TRUNGTAM.ATTENDANCE.NOT_FOUND',
  sessionDateFuture: 'TRUNGTAM.ATTENDANCE.SESSION_DATE_FUTURE',
  rosterChanged: 'TRUNGTAM.ATTENDANCE.ROSTER_CHANGED',
} as const;

export const CONCURRENCY_CONFLICT = 'CORE.CONCURRENCY.CONFLICT';
