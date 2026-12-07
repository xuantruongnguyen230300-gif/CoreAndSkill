/** Model màn hình của môn học — Screens/40-trung-tam-danh-muc-goc.md, mục *Danh sách môn học*. */
export interface Subject {
  readonly id: string;
  readonly name: string;
  /** ISO 8601 kèm múi giờ; `null` khi máy chủ không có. Chỉ hộp chi tiết dùng (K9). */
  readonly createdAt: string | null;
  /** Token đồng thời, chuỗi mờ — chỉ gửi lại khi sửa. */
  readonly version: string;
}

/** Trần độ dài theo card (`varchar(100)`): chặn sớm, máy chủ vẫn phán quyết cuối. */
export const SUBJECT_MAX = { name: 100 } as const;

/** Mã lỗi riêng của module (card Môn học) — câu ở `loi.<mã>` của `public/i18n-app/vi.json`. */
export const SUBJECT_ERROR = {
  notFound: 'TRUNGTAM.SUBJECT.NOT_FOUND',
  inUse: 'TRUNGTAM.SUBJECT.IN_USE',
} as const;
