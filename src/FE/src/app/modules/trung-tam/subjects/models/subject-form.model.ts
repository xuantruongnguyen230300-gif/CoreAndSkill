import type { FormControl, FormGroup } from '@angular/forms';

/**
 * Hình dạng form hộp Thêm / Sửa môn học — MỘT nơi khai để page, store và component hộp cùng nói về nó mà component
 * không phải import store (ADR-0049 điều 4). Tên control trùng tên trường của request (fe-ui-conventions.md §6.1).
 */
export type SubjectForm = FormGroup<{ name: FormControl<string> }>;

/** Câu lỗi dưới từng ô của hộp — `null` là chưa có lỗi để hiện. */
export interface SubjectFormErrors {
  readonly name: string | null;
}
