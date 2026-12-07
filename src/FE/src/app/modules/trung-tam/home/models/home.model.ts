/** Model màn hình của trang chủ doanh thu — Screens/43-trung-tam-trang-chu-doanh-thu.md. */

/** Số của một tháng học phí trên chuỗi 12 tháng. */
export interface HomeMonth {
  /** Ngày đầu tháng `yyyy-MM-01`. */
  readonly month: string;
  readonly receivableAmount: number;
  readonly receivablePaid: number;
  readonly receivableRemaining: number;
  readonly attendancePresent: number;
  readonly attendanceTotal: number;
  /** Tỉ lệ `0..1`; `null` là *chưa có dữ liệu* (BC-BR-05) — KHÁC `0`. */
  readonly attendanceRate: number | null;
}

export interface HomeSubjectPaid {
  readonly subjectId: string;
  readonly subjectName: string;
  readonly paid: number;
}

export interface HomeClassPaid {
  readonly classId: string;
  readonly className: string;
  readonly subjectId: string;
  readonly subjectName: string;
  readonly paid: number;
}

export interface HomeSubject {
  readonly subjectId: string;
  readonly subjectName: string;
}

/** Mọi khối "theo tháng" của trang, một lượt (card `reports.md` §1). */
export interface HomeOverview {
  /** Ngày đầu tháng đã dùng. */
  readonly month: string;
  /** Số hiện tại, không đổi theo tháng (Q-56). */
  readonly studyingStudents: number;
  readonly months: readonly HomeMonth[];
  readonly paidBySubject: readonly HomeSubjectPaid[];
  readonly topClassesByPaid: readonly HomeClassPaid[];
  /** Mọi môn chưa xoá, theo thứ tự máy chủ — gán màu môn theo đúng thứ tự này. */
  readonly subjects: readonly HomeSubject[];
}

/** Một học sinh còn nợ của bảng *Học sinh còn nợ nhiều nhất*. */
export interface HomeDebtor {
  readonly studentId: string;
  readonly studentName: string;
  readonly classCount: number;
  /** `null` khi còn nợ ở hai lớp trở lên — màn hiện "Nhiều lớp" (TC-AC-06.9). */
  readonly className: string | null;
  /** Ngày đầu tháng sớm nhất còn nợ. */
  readonly oldestMonth: string;
  readonly monthCount: number;
  readonly remaining: number;
}

/** Trạng thái của một khối tải riêng: lần đầu chưa có số, có số (kể cả khi đang tải lại), rỗng hay hỏng. */
export type HomeBlockView = 'loading' | 'ready' | 'error';
