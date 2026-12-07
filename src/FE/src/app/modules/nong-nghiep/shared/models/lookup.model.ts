/** Một mục của ô chọn nạp từ danh sách của một tài nguyên (nhóm, nông hộ, loài, sản phẩm). */
export interface LookupItem {
  readonly id: string;
  readonly code: string;
  readonly name: string;
  /** `false` — *Ngừng hoạt động*: form Thêm không liệt kê, form Sửa vẫn giữ giá trị cũ kèm tag. */
  readonly active: boolean;
}
