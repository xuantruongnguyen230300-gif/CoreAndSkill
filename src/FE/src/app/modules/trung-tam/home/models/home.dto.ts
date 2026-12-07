/**
 * Hình dạng trên dây của trang chủ doanh thu — card `docs/contracts/du-an/reports.md` §1 (`GET reports/overview`) và
 * `docs/contracts/du-an/receivables.md` §12 (`GET receivables/top-debtors`). Chỉ `services/` được import tệp này
 * (fe-api-client.md §4.1, luật F10). Tiền là số đồng nguyên; ngày `yyyy-MM-dd`; tỉ lệ đi học là `0..1`.
 */

/** Một phần tử của `months` — số của MỘT tháng học phí. `attendanceRate` là `null` khi tháng chưa có lượt điểm danh. */
export interface OverviewMonthDto {
  readonly month: string;
  readonly receivableAmount: number;
  readonly receivablePaid: number;
  readonly receivableRemaining: number;
  readonly attendancePresent: number;
  readonly attendanceTotal: number;
  readonly attendanceRate: number | null;
}

/** Một phần của cơ cấu đã thu theo môn — chỉ môn có `paid > 0`, giảm dần. */
export interface PaidBySubjectDto {
  readonly subjectId: string;
  readonly subjectName: string;
  readonly paid: number;
}

/** Một lớp của top lớp theo đã thu — tối đa 10, `paid > 0`, giảm dần. */
export interface TopClassDto {
  readonly classId: string;
  readonly className: string;
  readonly subjectId: string;
  readonly subjectName: string;
  readonly paid: number;
}

/** Một môn chưa xoá của đơn vị — đã sắp theo tên rồi id; FE gán màu theo đúng thứ tự này. */
export interface OverviewSubjectDto {
  readonly subjectId: string;
  readonly subjectName: string;
}

/** `GET reports/overview` — đúng 12 phần tử `months`, phần tử cuối là tháng đang xem. */
export interface OverviewDto {
  readonly month: string;
  readonly studyingStudents: number;
  readonly months: readonly OverviewMonthDto[];
  readonly paidBySubject: readonly PaidBySubjectDto[];
  readonly topClassesByPaid: readonly TopClassDto[];
  readonly subjects: readonly OverviewSubjectDto[];
}

/** Một dòng của `GET receivables/top-debtors`. `className` là `null` khi `classCount ≠ 1`. */
export interface TopDebtorDto {
  readonly studentId: string;
  readonly studentName: string;
  readonly classCount: number;
  readonly className: string | null;
  readonly oldestMonth: string;
  readonly monthCount: number;
  readonly remaining: number;
}
