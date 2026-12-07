import type { FormControl, FormGroup } from '@angular/forms';

/**
 * Hình dạng form hộp Ghi danh / Sửa ghi danh — MỘT nơi khai để page, store và component hộp cùng nói về nó mà component
 * không phải import store (ADR-0049 điều 4). Tên control trùng tên trường của request (fe-ui-conventions.md §6.1).
 * Ô chọn và ngày rỗng là `null`; `note` rỗng là `''`. Khi Sửa, `studentId`, `classId` chỉ đọc.
 */
export type EnrollmentForm = FormGroup<{
  studentId: FormControl<string | null>;
  classId: FormControl<string | null>;
  startDate: FormControl<string | null>;
  endDate: FormControl<string | null>;
  note: FormControl<string>;
}>;

/** Câu lỗi dưới từng ô của hộp — `null` là chưa có lỗi để hiện. Khoá là tên control. */
export interface EnrollmentFormErrors {
  readonly studentId: string | null;
  readonly classId: string | null;
  readonly startDate: string | null;
  readonly endDate: string | null;
  readonly note: string | null;
}

/** Một lựa chọn của ô `core-combobox`. */
export interface EnrollmentOption {
  readonly key: string;
  readonly label: string;
  readonly description?: string;
}
