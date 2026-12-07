import type { CoreTone } from '../../../../shared/components/tag/public-api';

/** Hai trạng thái (GV-BR-02). Giá trị trùng mã trên dây. */
export const TEACHER_STATUSES = ['active', 'inactive'] as const;
export type TeacherStatus = (typeof TEACHER_STATUSES)[number];

/** Một môn dạy — chỉ cần `id` (giá trị của ô chọn) và `name` (chữ hiện). */
export interface TeacherSubject {
  readonly id: string;
  readonly name: string;
}

/** Model màn hình của giáo viên — Screens/40-trung-tam-danh-muc-goc.md, mục *Danh sách giáo viên*. */
export interface Teacher {
  readonly id: string;
  readonly fullName: string;
  readonly phone: string | null;
  readonly status: TeacherStatus;
  readonly note: string | null;
  /** Sắp theo tên (collation tiếng Việt) từ máy chủ; rỗng khi chưa gán môn nào. */
  readonly subjects: readonly TeacherSubject[];
  /** ISO 8601 kèm múi giờ; `null` khi máy chủ không có. Chỉ hộp chi tiết dùng (K9). */
  readonly createdAt: string | null;
  /** Token đồng thời, chuỗi mờ — chỉ gửi lại khi sửa. */
  readonly version: string;
}

/** Trần độ dài theo card (khởi điểm, Q-24): chặn sớm, máy chủ vẫn phán quyết cuối. Tối đa 50 môn mỗi giáo viên. */
export const TEACHER_MAX = {
  fullName: 200,
  phone: 20,
  note: 1000,
  subjects: 50,
} as const;

export const STATUS_LABEL_KEY: Readonly<Record<TeacherStatus, string>> = {
  active: 'trungTam.teachers.status.active',
  inactive: 'trungTam.teachers.status.inactive',
};

/** Tông nhãn trạng thái — bảng tông của spec màn: nghỉ không phải lỗi, nên `none`. */
export const STATUS_TONE: Readonly<Record<TeacherStatus, CoreTone>> = {
  active: 'success',
  inactive: 'none',
};

/** Mã lỗi riêng của module (card Giáo viên) — câu ở `loi.<mã>` của `public/i18n-app/vi.json`. */
export const TEACHER_ERROR = {
  notFound: 'TRUNGTAM.TEACHER.NOT_FOUND',
  inUse: 'TRUNGTAM.TEACHER.IN_USE',
  subjectNotFound: 'TRUNGTAM.TEACHER.SUBJECT_NOT_FOUND',
} as const;

const VI_COLLATOR = new Intl.Collator('vi');

/** Tên các môn dạy nối bằng dấu phẩy, sắp theo `Intl.Collator('vi')`; không có môn thì chuỗi rỗng (màn hiện "—"). */
export function teacherSubjectsText(teacher: Pick<Teacher, 'subjects'>): string {
  return teacher.subjects
    .map((s) => s.name)
    .sort((a, b) => VI_COLLATOR.compare(a, b))
    .join(', ');
}
