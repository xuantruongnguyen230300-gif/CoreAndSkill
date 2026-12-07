import type { CreateTeacherPayload, UpdateTeacherPayload } from '../models/teacher.dto';
import type { TeacherStatus } from '../models/teacher.model';

/** Giá trị thô của form (`getRawValue()`). */
export interface TeacherFormValue {
  readonly fullName: string;
  readonly phone: string;
  readonly status: TeacherStatus;
  readonly subjectIds: readonly string[];
  readonly note: string;
}

/** Ô tuỳ chọn trống (kể cả chỉ khoảng trắng) là `null` — máy chủ lưu `null` (card Giáo viên). */
const orNull = (v: string): string | null => (v.trim() === '' ? null : v.trim());

/** Thân `POST`: ô tuỳ chọn trống thì vắng; không có `status` — bản ghi mới luôn `active` (GV-BR-02). */
export function toCreatePayload(v: TeacherFormValue): CreateTeacherPayload {
  const phone = orNull(v.phone);
  const note = orNull(v.note);
  return {
    fullName: v.fullName.trim(),
    ...(phone === null ? {} : { phone }),
    ...(note === null ? {} : { note }),
    subjectIds: [...v.subjectIds],
  };
}

/** Thân `PUT` thay toàn bộ: ô trống là `null`, `subjectIds` thay cả tập môn dạy; `version` lấy từ giáo viên đang sửa. */
export function toUpdatePayload(v: TeacherFormValue, version: string): UpdateTeacherPayload {
  return {
    fullName: v.fullName.trim(),
    phone: orNull(v.phone),
    status: v.status,
    note: orNull(v.note),
    subjectIds: [...v.subjectIds],
    version,
  };
}
