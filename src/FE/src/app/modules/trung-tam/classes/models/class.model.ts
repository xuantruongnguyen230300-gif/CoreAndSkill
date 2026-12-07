/** Số thứ trong tuần theo cột `day_of_week`: 1 = Thứ hai … 7 = Chủ nhật. Khoá dịch là `trungTam.classes.day.<n>`. */
export const CLASS_DAYS = [1, 2, 3, 4, 5, 6, 7] as const;

/** Một dòng lịch học — giờ chuẩn `HH:mm` (mapper cắt giây). */
export interface ScheduleLine {
  readonly dayOfWeek: number;
  readonly startTime: string;
  readonly endTime: string;
}

/**
 * Model màn hình của lớp học — Screens/41-trung-tam-lop-hoc-ghi-danh.md. Tên kiểu không trùng từ khoá `class`
 * (ADR-0167). Ngày `yyyy-MM-dd` — đúng kiểu giá trị của `core-date-picker`; `schedules` đã sắp theo thứ rồi giờ bắt đầu.
 */
export interface StudyClass {
  readonly id: string;
  readonly name: string;
  readonly subjectId: string;
  readonly subjectName: string;
  readonly teacherId: string | null;
  readonly teacherName: string | null;
  /** Giáo viên của lớp đã Đã nghỉ (LH-AC-01.9) — ô chọn khi Sửa vẫn có mục đó, kèm chú thích. */
  readonly teacherInactive: boolean;
  readonly startDate: string;
  readonly endDate: string | null;
  readonly note: string | null;
  readonly schedules: readonly ScheduleLine[];
  /** Token đồng thời, chuỗi mờ — chỉ gửi lại khi sửa. */
  readonly version: string;
}

/** Một mức học phí có hiệu lực từ tháng `month` (`yyyy-MM-01`) trở đi, tiền đồng, số nguyên không âm (CH-BR-01). */
export interface ClassFee {
  readonly month: string;
  readonly amount: number;
}

/** Mức học phí hiệu lực của tháng `month` (`yyyy-MM-01`); `amount` `null` là chưa có mức. `from` là tháng của mức đang áp (khác `month` khi kế thừa). */
export interface ClassEffectiveFee {
  readonly month: string;
  readonly amount: number | null;
  readonly from: string | null;
}

/** Một mục của ô chọn môn / giáo viên. */
export interface ClassLookup {
  readonly id: string;
  readonly name: string;
}

/** Trần độ dài theo card (khởi điểm, Q-24): chặn sớm, máy chủ vẫn phán quyết cuối. Học phí tối đa 15 chữ số (an toàn trong số JS). */
export const CLASS_MAX = {
  name: 200,
  note: 1000,
  fee: 15,
} as const;

/** Mã lỗi riêng của module (card Lớp học) — câu ở `loi.<mã>` của `public/i18n-app/vi.json`. */
export const CLASS_ERROR = {
  notFound: 'TRUNGTAM.CLASS.NOT_FOUND',
  inUse: 'TRUNGTAM.CLASS.IN_USE',
} as const;
