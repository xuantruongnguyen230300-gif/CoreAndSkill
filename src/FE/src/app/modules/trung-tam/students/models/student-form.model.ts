import type { FormControl, FormGroup } from '@angular/forms';

import type { StudentStatus } from './student.model';

/**
 * Hình dạng form hộp Thêm / Sửa học sinh — MỘT nơi khai để page, store và component hộp cùng nói về nó mà component
 * không phải import store (ADR-0049 điều 4). Tên control trùng tên trường của request (fe-ui-conventions.md §6.1).
 * `birthDate` rỗng là `null`; ô chữ rỗng là `''`; `status` chỉ có lúc Sửa.
 */
export type StudentForm = FormGroup<{
  fullName: FormControl<string>;
  birthDate: FormControl<string | null>;
  schoolClass: FormControl<string>;
  status: FormControl<StudentStatus>;
  parentName: FormControl<string>;
  parentPhone: FormControl<string>;
  note: FormControl<string>;
  closeChoice: FormControl<CloseEnrollmentChoice | null>;
  exitDate: FormControl<string | null>;
}>;

/**
 * Câu trả lời của khối "ghi danh đang mở" (HS-BR-04): đóng các ghi danh hay giữ nguyên. `null` là chưa trả lời — không
 * chọn sẵn, buộc người dùng trả lời; control bị vô hiệu khi khối không hiện.
 */
export type CloseEnrollmentChoice = 'close' | 'keep';

/** Câu lỗi dưới từng ô của hộp — `null` là chưa có lỗi để hiện. Khoá là tên control. */
export interface StudentFormErrors {
  readonly fullName: string | null;
  readonly birthDate: string | null;
  readonly schoolClass: string | null;
  readonly parentName: string | null;
  readonly parentPhone: string | null;
  readonly note: string | null;
  readonly closeChoice: string | null;
  readonly exitDate: string | null;
}
