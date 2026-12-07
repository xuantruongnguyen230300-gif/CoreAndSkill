/**
 * Hình dạng trên dây của điểm danh — Contract Card Điểm danh (backend-expert, endpoint `trung-tam/attendance`). Chỉ
 * `services/` được import tệp này (fe-api-client.md §4.1, luật F10).
 */
export type AttendanceStatusDto = 'present' | 'excused' | 'unexcused';

/** Một học sinh của bảng điểm danh. `status` là `null` khi chưa có dòng điểm danh đã lưu. */
export interface AttendanceRowDto {
  readonly enrollmentId: string;
  readonly studentId: string;
  readonly studentName: string;
  readonly birthDate: string | null;
  readonly status: AttendanceStatusDto | null;
  readonly note: string | null;
}

/** Số đếm theo trạng thái ĐÃ LƯU trên cả danh sách. Màn tự đếm lại theo lựa chọn đang sửa nên không dùng. */
export interface AttendanceSummaryDto {
  readonly total: number;
  readonly present: number;
  readonly excused: number;
  readonly unexcused: number;
  readonly unmarked: number;
}

/** `GET attendance?classId&sessionDate`. `sessionId`, `version`, `note` là `null` khi buổi chưa lưu. */
export interface AttendanceSheetDto {
  readonly classId: string;
  readonly className: string;
  readonly sessionDate: string;
  readonly sessionId: string | null;
  /** Token đồng thời, chuỗi mờ — gửi lại nguyên văn trong body PUT. */
  readonly version: string | null;
  readonly note: string | null;
  readonly rows: readonly AttendanceRowDto[];
  readonly summary: AttendanceSummaryDto;
}

export interface AttendanceScheduleDto {
  readonly dayOfWeek: number;
  readonly startTime: string;
  readonly endTime: string;
}

/** Một mục của ô Lớp — `GET attendance/class-options`, mảng trần. */
export interface AttendanceClassOptionDto {
  readonly id: string;
  readonly name: string;
  readonly subjectName: string;
  readonly startDate: string;
  readonly endDate: string | null;
  readonly schedules: readonly AttendanceScheduleDto[];
}

/** Một dòng của thân lưu — gửi đủ MỌI học sinh của danh sách. */
export interface AttendanceRowPayload {
  readonly enrollmentId: string;
  readonly status: AttendanceStatusDto;
  readonly note: string | null;
}

/** Thân `POST` — buổi mới của (lớp, ngày). */
export interface CreateAttendancePayload {
  readonly classId: string;
  readonly sessionDate: string;
  readonly note: string | null;
  readonly rows: readonly AttendanceRowPayload[];
}

/** Thân `PUT /{sessionId}` — lớp và ngày không đổi được. */
export interface UpdateAttendancePayload {
  readonly note: string | null;
  readonly rows: readonly AttendanceRowPayload[];
  readonly version: string;
}

/** `data` của `POST`. */
export interface CreatedAttendanceDto {
  readonly id: string;
}
