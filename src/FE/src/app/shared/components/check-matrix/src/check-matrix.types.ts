/** Kiểu công khai của Design/Components/CheckMatrix.md mục *API*. Trung tính nghiệp vụ: không biết "quyền" là gì. */

/** Cột chung — một cột cho mọi hàng; `key` khoá ô của hàng trong `CheckMatrixRow.cells`. */
export interface CheckMatrixColumn {
  readonly key: string;
  readonly label: string;
}

/** Một ô. `key` duy nhất trong cả bảng; `baseline` là giá trị mốc (lần tải gần nhất); `label` chỉ dùng cho ô riêng. */
export interface CheckMatrixCell {
  readonly key: string;
  readonly label: string;
  readonly baseline: boolean;
  /** Có thì ô là `readonly` kèm câu lý do này. */
  readonly lockedReason?: string;
}

/** Một hàng: ô ở cột chung khoá theo `CheckMatrixColumn.key` (cột không có khoá là ô vắng), cộng các ô riêng. */
export interface CheckMatrixRow {
  readonly key: string;
  readonly label: string;
  readonly hint?: string;
  readonly cells: Readonly<Record<string, CheckMatrixCell>>;
  readonly extras: readonly CheckMatrixCell[];
}

export interface CheckMatrixGroup {
  readonly key: string;
  readonly label: string;
  readonly rows: readonly CheckMatrixRow[];
}

/**
 * Câu đọc lên khi một lần bấm kéo theo ô khác, hay khi ô tổng đổi nhiều ô một lượt (vùng `role="status"`).
 * `phamVi` là nhãn của thứ ô tổng nói tới (cả bảng, một cột, một hàng, một nhóm); `soO` là số ô thật sự đổi.
 */
export type CheckMatrixAnnouncement =
  | { readonly kind: 'tuBat'; readonly cot: string; readonly hang: string }
  | { readonly kind: 'tuBoHang'; readonly hang: string }
  | { readonly kind: 'chonNhieu'; readonly phamVi: string; readonly soO: number }
  | { readonly kind: 'boNhieu'; readonly phamVi: string; readonly soO: number };

/** Một ô cùng hàng của nó — đơn vị mà ô tổng ("chọn tất cả") làm việc trên. */
export interface CheckMatrixEntry {
  readonly row: CheckMatrixRow;
  readonly cell: CheckMatrixCell;
}

/** Trạng thái hiển thị của một ô tổng; `none` là không có ô nào đổi được (ô tổng chỉ đọc). */
export type CheckMatrixBulkState = 'checked' | 'mixed' | 'unchecked' | 'none';
