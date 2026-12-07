import type { CreateClassPayload, ScheduleLineDto, UpdateClassPayload } from '../models/class.dto';

/** Giá trị thô của form (`getRawValue()`); ô chọn và ngày trống là `null`. Đã qua kiểm tra nên `dayOfWeek` có giá trị. */
export interface ClassFormValue {
  readonly name: string;
  readonly subjectId: string | null;
  readonly teacherId: string | null;
  readonly startDate: string | null;
  readonly endDate: string | null;
  readonly note: string;
  readonly schedules: readonly {
    readonly dayOfWeek: number | null;
    readonly startTime: string;
    readonly endTime: string;
  }[];
  readonly initialFee: string;
}

/** Ô tuỳ chọn trống (kể cả chỉ khoảng trắng) là `null` — máy chủ lưu `null` (card Lớp học). */
const orNull = (v: string | null): string | null =>
  v === null || v.trim() === '' ? null : v.trim();

function toSchedules(value: ClassFormValue): ScheduleLineDto[] {
  return value.schedules.map((s) => ({
    dayOfWeek: s.dayOfWeek ?? 0,
    startTime: s.startTime,
    endTime: s.endTime,
  }));
}

/** Thân `POST`: ô tuỳ chọn trống thì vắng; học phí ban đầu là số nguyên đồng (LH-BR-01). Form đã hợp lệ nên Môn, ngày có giá trị. */
export function toCreatePayload(v: ClassFormValue): CreateClassPayload {
  const teacherId = orNull(v.teacherId);
  const endDate = orNull(v.endDate);
  const note = orNull(v.note);
  return {
    name: v.name.trim(),
    subjectId: v.subjectId ?? '',
    ...(teacherId === null ? {} : { teacherId }),
    startDate: v.startDate ?? '',
    ...(endDate === null ? {} : { endDate }),
    ...(note === null ? {} : { note }),
    schedules: toSchedules(v),
    initialFee: Number(v.initialFee.trim()),
  };
}

/** Thân `PUT` thay toàn bộ, không có học phí (LH-BR-07): ô trống là `null`; `version` lấy từ lớp đang sửa. */
export function toUpdatePayload(v: ClassFormValue, version: string): UpdateClassPayload {
  return {
    name: v.name.trim(),
    subjectId: v.subjectId ?? '',
    teacherId: orNull(v.teacherId),
    startDate: v.startDate ?? '',
    endDate: orNull(v.endDate),
    note: orNull(v.note),
    schedules: toSchedules(v),
    version,
  };
}
