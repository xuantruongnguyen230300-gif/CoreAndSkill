/** Kiểu công khai của Design/Components/DataGrid.md mục *API* (ADR-0145 quyết định 1–3, 6–16). */

/** Một cột khai báo. Đúng một cột `grow`; cột `identifier` ghim sau cột chọn và là `<th scope="row">`. */
export interface DataGridColumn {
  /** Khoá cột — cũng là tên trường đọc mặc định của dòng và khoá của `coreDataGridCell`. */
  readonly key: string;
  readonly labelKey: string;
  /** Bề rộng CSS (vd. `12rem`); cột `grow` dùng nó làm bề rộng tối thiểu. */
  readonly width?: string;
  readonly align?: 'start' | 'end';
  /** Sắp xếp được — `key` là tên `sortBy` trên dây. */
  readonly sortable?: boolean;
  readonly identifier?: boolean;
  readonly grow?: boolean;
}

/** Trạng thái của thân lưới — bảng *state* ở mục *Trạng thái*. */
export type DataGridState =
  'loading-first' | 'loading' | 'ready' | 'empty' | 'empty-filtered' | 'error';

/** Một lần bấm sắp xếp: cả hai trường đổi cùng lúc (tăng → giảm → bỏ). */
export interface DataGridSort {
  readonly sortBy: string | null;
  readonly sortDescending: boolean;
}

/** Ngữ cảnh của `ng-template[coreDataGridCell]`. */
export interface DataGridCellContext<T> {
  readonly $implicit: T;
  readonly value: unknown;
}

/** Ngữ cảnh của `emptyTemplate`, `errorTemplate`. */
export interface DataGridStateContext {
  readonly state: DataGridState;
}

/** Ngữ cảnh của `rowActionsTemplate`. */
export interface DataGridRowContext<T> {
  readonly $implicit: T;
}
