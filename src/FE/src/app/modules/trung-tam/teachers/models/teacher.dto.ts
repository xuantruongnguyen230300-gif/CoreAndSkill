/**
 * Hình dạng trên dây của giáo viên — card `trung-tam/teachers` (backend-expert). Chỉ `services/` được import tệp này
 * (fe-api-client.md §4.1, luật F10).
 */
export type TeacherStatusDto = 'active' | 'inactive';

/** Một môn dạy trong dòng giáo viên. */
export interface TeacherSubjectDto {
  readonly id: string;
  readonly name: string;
}

/** Một hình dạng cho mọi GET: dòng của danh sách và chi tiết. `subjects` đã sắp theo tên, rỗng là `[]`. */
export interface TeacherDto {
  readonly id: string;
  readonly fullName: string;
  readonly phone: string | null;
  readonly status: TeacherStatusDto;
  readonly note: string | null;
  readonly subjects: readonly TeacherSubjectDto[];
  readonly createdAt: string | null;
  /** Token đồng thời, chuỗi mờ — gửi lại nguyên văn trong body PUT. */
  readonly version: string;
}

/** Thân `POST`: không có `status` — bản ghi mới luôn `active` (GV-BR-02). Trường tuỳ chọn vắng = không ghi. */
export interface CreateTeacherPayload {
  readonly fullName: string;
  readonly phone?: string;
  readonly note?: string;
  readonly subjectIds: readonly string[];
}

/** Thân `PUT` thay toàn bộ: `subjectIds` thay cả tập môn dạy; trường tuỳ chọn trống là `null`. */
export interface UpdateTeacherPayload {
  readonly fullName: string;
  readonly phone: string | null;
  readonly status: TeacherStatusDto;
  readonly note: string | null;
  readonly subjectIds: readonly string[];
  readonly version: string;
}

/** `data` của `POST` — chỉ có `id`. */
export interface CreatedTeacherDto {
  readonly id: string;
}
