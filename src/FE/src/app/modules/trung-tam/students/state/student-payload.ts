import type { CreateStudentPayload, UpdateStudentPayload } from '../models/student.dto';
import type { Student } from '../models/student.model';

/** Giá trị thô của form (`getRawValue()`). */
export interface StudentFormValue {
  readonly fullName: string;
  readonly birthDate: string | null;
  readonly schoolClass: string;
  readonly status: Student['status'];
  readonly parentName: string;
  readonly parentPhone: string;
  readonly note: string;
  /** `'close'` chỉ khi khối đóng ghi danh đang hiện và người dùng chọn đóng; mọi trường hợp khác là `null`. */
  readonly closeChoice: string | null;
  readonly exitDate: string | null;
}

/** Ô tuỳ chọn trống (kể cả chỉ khoảng trắng) là `null` — máy chủ lưu `null` (card Học sinh). */
const orNull = (v: string | null): string | null =>
  v === null || v.trim() === '' ? null : v.trim();

/** Thân `POST`: ô tuỳ chọn trống thì vắng; không có `status` — bản ghi mới luôn `studying` (HS-BR-01). */
export function toCreatePayload(v: StudentFormValue): CreateStudentPayload {
  const opt = (key: keyof CreateStudentPayload, value: string | null): Record<string, string> => {
    const t = orNull(value);
    return t === null ? {} : { [key]: t };
  };
  return {
    fullName: v.fullName.trim(),
    ...opt('birthDate', v.birthDate),
    ...opt('schoolClass', v.schoolClass),
    ...opt('parentName', v.parentName),
    ...opt('parentPhone', v.parentPhone),
    ...opt('note', v.note),
  };
}

/**
 * Thân `PUT` thay toàn bộ: ô trống là `null`; `version` lấy từ học sinh đang sửa. Chọn "Đóng các ghi danh đang mở" thì
 * thêm `closeEnrollments: true` và `enrollmentEndDate`; "Giữ nguyên" và khối ẩn thì không gửi hai trường đó (HS-BR-04).
 */
export function toUpdatePayload(v: StudentFormValue, version: string): UpdateStudentPayload {
  return {
    fullName: v.fullName.trim(),
    birthDate: orNull(v.birthDate),
    schoolClass: orNull(v.schoolClass),
    parentName: orNull(v.parentName),
    parentPhone: orNull(v.parentPhone),
    note: orNull(v.note),
    status: v.status,
    version,
    ...(v.closeChoice === 'close'
      ? {
          closeEnrollments: true,
          ...(v.exitDate ? { enrollmentEndDate: v.exitDate } : {}),
        }
      : {}),
  };
}
