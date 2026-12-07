/**
 * Hình dạng trên dây của ghi danh — Contract Card Ghi danh (backend-expert, endpoint `trung-tam/enrollments`). Chỉ
 * `services/` được import tệp này (fe-api-client.md §4.1, luật F10).
 */
export type EnrollmentStatusDto = 'open' | 'closed';

/** Một hình dạng cho mọi GET: dòng của danh sách và chi tiết. Ngày `yyyy-MM-dd`. */
export interface EnrollmentDto {
  readonly id: string;
  readonly studentId: string;
  readonly studentName: string;
  readonly classId: string;
  readonly className: string;
  readonly startDate: string;
  readonly endDate: string | null;
  readonly note: string | null;
  /** `open` = chưa có ngày ra. */
  readonly status: EnrollmentStatusDto;
  readonly createdAt: string | null;
  /** Token đồng thời, chuỗi mờ — gửi lại nguyên văn trong body PUT. */
  readonly version: string;
}

/** Thân `POST`: `endDate` vắng = đang học; `note` trống thì vắng. */
export interface CreateEnrollmentPayload {
  readonly studentId: string;
  readonly classId: string;
  readonly startDate: string;
  readonly endDate?: string;
  readonly note?: string;
}

/** Thân `PUT` — học sinh, lớp không đổi được (GD-BR-05). Ô trống là `null`. */
export interface UpdateEnrollmentPayload {
  readonly startDate: string;
  readonly endDate: string | null;
  readonly note: string | null;
  readonly version: string;
}

/** `data` của `POST`. */
export interface CreatedEnrollmentDto {
  readonly id: string;
}

/** Một mục của ô chọn Học sinh — `GET enrollments/student-options`, mảng trần; chỉ học sinh Đang học. */
export interface StudentOptionDto {
  readonly id: string;
  readonly fullName: string;
  readonly birthDate: string | null;
  readonly schoolClass: string | null;
}

/** Phần của dòng lớp học mà ô chọn Lớp cần — `GET classes` (card Lớp học). */
export interface ClassOptionDto {
  readonly id: string;
  readonly name: string;
  readonly subjectName: string;
}
