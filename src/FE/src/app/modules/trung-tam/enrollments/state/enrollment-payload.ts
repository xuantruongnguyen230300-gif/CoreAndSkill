import type { CreateEnrollmentPayload, UpdateEnrollmentPayload } from '../models/enrollment.dto';

/** Giá trị thô của form (`getRawValue()`) — kiểu đã chặn `null` ở ô bắt buộc nhờ kiểm hợp lệ trước khi gửi. */
export interface EnrollmentFormValue {
  readonly studentId: string | null;
  readonly classId: string | null;
  readonly startDate: string | null;
  readonly endDate: string | null;
  readonly note: string;
}

/** Ô tuỳ chọn trống (kể cả chỉ khoảng trắng) là `null` — máy chủ lưu `null` (card Ghi danh). */
const orNull = (v: string | null): string | null =>
  v === null || v.trim() === '' ? null : v.trim();

/** Thân `POST`: ngày ra, ghi chú trống thì vắng — ngày ra vắng là đang học. */
export function toCreatePayload(v: EnrollmentFormValue): CreateEnrollmentPayload {
  const endDate = orNull(v.endDate);
  const note = orNull(v.note);
  return {
    studentId: v.studentId ?? '',
    classId: v.classId ?? '',
    startDate: v.startDate ?? '',
    ...(endDate === null ? {} : { endDate }),
    ...(note === null ? {} : { note }),
  };
}

/** Thân `PUT`: không có học sinh, lớp (GD-BR-05); ô trống là `null`; `version` lấy từ ghi danh đang sửa. */
export function toUpdatePayload(v: EnrollmentFormValue, version: string): UpdateEnrollmentPayload {
  return {
    startDate: v.startDate ?? '',
    endDate: orNull(v.endDate),
    note: orNull(v.note),
    version,
  };
}
