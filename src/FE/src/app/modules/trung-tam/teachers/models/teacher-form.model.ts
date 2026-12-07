import type { FormControl, FormGroup } from '@angular/forms';

import type { TeacherStatus } from './teacher.model';

/**
 * Hình dạng form hộp Thêm / Sửa giáo viên — MỘT nơi khai để page, store và component hộp cùng nói về nó mà component
 * không phải import store (ADR-0049 điều 4). Tên control trùng tên trường của request (fe-ui-conventions.md §6.1).
 * `status` chỉ có lúc Sửa; `subjectIds` là mảng `id` môn đã chọn.
 */
export type TeacherForm = FormGroup<{
  fullName: FormControl<string>;
  phone: FormControl<string>;
  status: FormControl<TeacherStatus>;
  subjectIds: FormControl<string[]>;
  note: FormControl<string>;
}>;

/** Câu lỗi dưới từng ô của hộp — `null` là chưa có lỗi để hiện. Khoá là tên control. */
export interface TeacherFormErrors {
  readonly fullName: string | null;
  readonly phone: string | null;
  readonly subjectIds: string | null;
  readonly note: string | null;
}

/** Một lựa chọn của ô "Môn dạy" — dạng của `core-combobox`, để component hộp không phải import Combobox ở model. */
export interface SubjectOption {
  readonly key: string;
  readonly label: string;
}
