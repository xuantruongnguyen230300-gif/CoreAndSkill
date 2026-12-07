import type { FormArray, FormControl, FormGroup } from '@angular/forms';

/**
 * Hình dạng form trang Thêm / Sửa lớp — MỘT nơi khai để page, store và component dòng lịch cùng nói về nó mà component
 * không phải import store (ADR-0049 điều 4). Tên control trùng tên trường của request (fe-ui-conventions.md §6.1).
 * Ô chọn rỗng là `null`; ô chữ rỗng là `''`; `initialFee` là chữ số dạng chuỗi (ô nhập), chỉ gửi khi Thêm.
 */
export type ScheduleRowForm = FormGroup<{
  dayOfWeek: FormControl<number | null>;
  startTime: FormControl<string>;
  endTime: FormControl<string>;
}>;

export type ClassForm = FormGroup<{
  name: FormControl<string>;
  subjectId: FormControl<string | null>;
  teacherId: FormControl<string | null>;
  startDate: FormControl<string | null>;
  endDate: FormControl<string | null>;
  note: FormControl<string>;
  schedules: FormArray<ScheduleRowForm>;
  initialFee: FormControl<string>;
}>;

/** Câu lỗi dưới ba ô của một dòng lịch — `null` là chưa có lỗi để hiện. */
export interface ScheduleRowErrors {
  readonly dayOfWeek: string | null;
  readonly startTime: string | null;
  readonly endTime: string | null;
}

/** Câu lỗi dưới từng ô của form — khoá là tên control; `schedules` theo thứ tự dòng. */
export interface ClassFormErrors {
  readonly name: string | null;
  readonly subjectId: string | null;
  readonly teacherId: string | null;
  readonly startDate: string | null;
  readonly endDate: string | null;
  readonly note: string | null;
  readonly initialFee: string | null;
  readonly schedules: readonly ScheduleRowErrors[];
}

/** `id` của ô trong DOM — đích của tin trong nút thông báo ở thanh chân (bấm một tin là tới ô). */
export const CLASS_FIELD_ID = {
  name: 'class-form-name',
  subjectId: 'class-form-subject',
  teacherId: 'class-form-teacher',
  startDate: 'class-form-startDate',
  endDate: 'class-form-endDate',
  note: 'class-form-note',
  initialFee: 'class-form-initialFee',
} as const;

/** Tiền tố `id` ô trong dòng lịch: `<tiền tố>-<số dòng đếm từ 0>-<tên ô>`, ví dụ `class-form-schedule-0-startTime`. */
export const CLASS_SCHEDULE_ID_PREFIX = 'class-form-schedule';

/** Một mục của ô chọn môn / giáo viên (đúng hình của `CoreComboboxOption`, khai ở đây để model không import UI). */
export interface ClassOption {
  readonly key: string;
  readonly label: string;
  readonly description?: string;
}

/** Hộp "Đặt mức học phí": tháng và năm là số (ô `select`), học phí là chữ số dạng chuỗi. */
export type ClassFeeForm = FormGroup<{
  month: FormControl<number>;
  year: FormControl<number>;
  amount: FormControl<string>;
}>;

export interface ClassFeeFormErrors {
  readonly month: string | null;
  readonly year: string | null;
  readonly amount: string | null;
}
