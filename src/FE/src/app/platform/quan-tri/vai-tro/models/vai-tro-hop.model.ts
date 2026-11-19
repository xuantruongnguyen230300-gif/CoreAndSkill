import type { FormControl, FormGroup } from '@angular/forms';

/**
 * Hình dạng form hộp "Thêm vai trò" / "Sửa vai trò" — MỘT nơi khai để page và component hộp cùng nói về nó mà
 * component không phải import store (ADR-0049 điều 4). Chỉ là kiểu.
 */
export type VaiTroHopForm = FormGroup<{
  name: FormControl<string>;
  description: FormControl<string>;
}>;
