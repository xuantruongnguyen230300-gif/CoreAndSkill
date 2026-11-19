import { Directive, input } from '@angular/core';

import type { DataGridCellContext } from './data-grid.types';

/**
 * Ô theo khoá cột của `DataGrid` (DataGrid.md mục *API*, điểm mở rộng):
 *
 *   <ng-template coreDataGridCell="userName" let-row>…</ng-template>
 *
 * Directive chỉ mang khoá; lưới đọc `TemplateRef` bằng truy vấn nội dung (`read: TemplateRef`), không tiêm gì.
 */
@Directive({ selector: 'ng-template[coreDataGridCell]' })
export class CoreDataGridCell<T = unknown> {
  readonly key = input.required<string>({ alias: 'coreDataGridCell' });
  /** Kiểu của dòng cho kiểm kiểu template — truyền `[coreDataGridCellOf]="rows"`; không bắt buộc. */
  readonly coreDataGridCellOf = input<readonly T[] | null>(null);

  static ngTemplateContextGuard<T>(
    _dir: CoreDataGridCell<T>,
    ctx: unknown,
  ): ctx is DataGridCellContext<T> {
    return true;
  }
}
