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

/** Câu đọc lên khi một lần bấm kéo theo ô khác (vùng `role="status"`). */
export type CheckMatrixAnnouncement =
  | { readonly kind: 'tuBat'; readonly cot: string; readonly hang: string }
  | { readonly kind: 'tuBoHang'; readonly hang: string };
