/**
 * Hình dạng trên dây của lớp học — card `trung-tam/classes` (backend-expert). Chỉ `services/` được import tệp này
 * (fe-api-client.md §4.1, luật F10). Không trường nào tên trơn `class` (ADR-0167): khoá lớp là `classId` ở nơi khác.
 */

/** Một dòng lịch học. `dayOfWeek` 1 = Thứ hai … 7 = Chủ nhật; giờ `HH:mm` 24 giờ, cả trong request lẫn response. */
export interface ScheduleLineDto {
  readonly dayOfWeek: number;
  readonly startTime: string;
  readonly endTime: string;
}

/** Một hình dạng cho mọi GET: dòng của danh sách và chi tiết. Ngày `yyyy-MM-dd`. */
export interface StudyClassDto {
  readonly id: string;
  readonly name: string;
  readonly subjectId: string;
  readonly subjectName: string;
  readonly teacherId: string | null;
  readonly teacherName: string | null;
  /** `active` | `inactive` của giáo viên (`null` khi không có giáo viên) — ô chọn khi Sửa giữ giáo viên đã nghỉ kèm chú thích (LH-AC-01.9). */
  readonly teacherStatus: string | null;
  readonly startDate: string;
  readonly endDate: string | null;
  readonly note: string | null;
  readonly schedules: readonly ScheduleLineDto[];
  readonly createdAt: string | null;
  /** Token đồng thời, chuỗi mờ — gửi lại nguyên văn trong body PUT. */
  readonly version: string;
}

/** Thân `POST`: trường tuỳ chọn trống thì vắng; `initialFee` là số nguyên đồng, không âm (LH-BR-01). */
export interface CreateClassPayload {
  readonly name: string;
  readonly subjectId: string;
  readonly teacherId?: string;
  readonly startDate: string;
  readonly endDate?: string;
  readonly note?: string;
  readonly schedules: readonly ScheduleLineDto[];
  readonly initialFee: number;
}

/** Thân `PUT` thay toàn bộ (không có học phí, LH-BR-07): trường tuỳ chọn trống là `null`; `schedules` thay cả tập. */
export interface UpdateClassPayload {
  readonly name: string;
  readonly subjectId: string;
  readonly teacherId: string | null;
  readonly startDate: string;
  readonly endDate: string | null;
  readonly note: string | null;
  readonly schedules: readonly ScheduleLineDto[];
  readonly version: string;
}

/** `data` của `POST` — chỉ có `id`. */
export interface CreatedClassDto {
  readonly id: string;
}

/** Một mức học phí có hiệu lực từ một tháng (LH-BR-05). `feeMonth` là ngày ĐẦU tháng, `yyyy-MM-01`. */
export interface ClassFeeDto {
  readonly feeMonth: string;
  readonly amount: number;
}

/** Mức học phí HIỆU LỰC của một tháng sau khi kế thừa (LH-BR-05): `amount` và `effectiveFrom` cùng `null` là chưa có mức. */
export interface ClassEffectiveFeeDto {
  readonly month: string;
  readonly amount: number | null;
  readonly effectiveFrom: string | null;
}

/** Thân đặt mức học phí — ghi đè mức của đúng tháng đó nếu đã có (LH-AC-02.2). */
export interface SetClassFeePayload {
  readonly feeMonth: string;
  readonly amount: number;
}

/** Phần của dòng môn học (`subjects.md` §1) mà ô chọn của form lớp cần. */
export interface LookupDto {
  readonly id: string;
  readonly name: string;
}

/** Phần của dòng giáo viên (`teachers.md` §1) mà ô chọn của form lớp cần — tên là `fullName`, không phải `name`. */
export interface TeacherLookupDto {
  readonly id: string;
  readonly fullName: string;
}
