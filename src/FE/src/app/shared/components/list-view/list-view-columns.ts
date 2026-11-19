import type { WritableSignal } from '@angular/core';

import { resolveColumnLayout } from '../toolbar/column-layout';
import type { ToolbarColumn, ToolbarColumnState } from '../toolbar/public-api';
import type { CoreColumnsValue } from '../table/public-api';

/**
 * Nơi chế độ xem đọc và áp bố cục cột (`listViewTargets`, tham số `columns`). `CoreColumnsState` của mã sinh khớp
 * cấu trúc này; màn dùng `DataGrid` dựng một bộ bằng `columnLayoutSource`.
 */
export interface ListViewColumns {
  readonly defaults: CoreColumnsValue;
  readonly value: () => CoreColumnsValue;
  set(value: CoreColumnsValue | null): void;
}

/**
 * Bố cục của `Toolbar`/`DataGrid` (`{ key, visible }` theo thứ tự) → giá trị chế độ xem lưu (`{ order, hidden }`).
 * Thứ tự cột là thứ tự của `layout`; cột ẩn vào `hidden`.
 */
export function layoutToColumnsValue(layout: readonly ToolbarColumnState[]): CoreColumnsValue {
  return {
    order: layout.map((l) => l.key),
    hidden: layout.filter((l) => !l.visible).map((l) => l.key),
  };
}

/**
 * Giá trị chế độ xem → bố cục. Khoá có trong `hidden` mà vắng trong `order` (tài liệu lạ) vẫn thành một mục ẩn ở
 * cuối, không mất; khoá lặp bị bỏ.
 */
export function columnsValueToLayout(value: CoreColumnsValue): ToolbarColumnState[] {
  const an = new Set(value.hidden);
  const thuTu = [...new Set([...value.order, ...value.hidden])];
  return thuTu.map((key) => ({ key, visible: !an.has(key) }));
}

/**
 * Nối bố cục cột của một `DataGrid` (signal `columnLayout` của màn) vào chế độ xem. `columns` là các cột khai cho
 * hộp Cài đặt cột — dùng để chuẩn hoá (khoá lạ bị bỏ, cột mới đứng chỗ mặc định, cột `locked` luôn hiện) nên một
 * `layout` còn rỗng vẫn đọc ra bố cục mặc định, và chế độ xem *Tiêu chuẩn* không hiện "Đã sửa" lúc mở.
 *
 *   listViewTargets(this.list, columnLayoutSource(this.columnLayout, this.columns))
 */
export function columnLayoutSource(
  layout: WritableSignal<readonly ToolbarColumnState[]>,
  columns: readonly ToolbarColumn[],
): ListViewColumns {
  const macDinh = resolveColumnLayout(columns, []);
  return {
    defaults: layoutToColumnsValue(macDinh),
    value: () => layoutToColumnsValue(resolveColumnLayout(columns, layout())),
    set: (value) =>
      layout.set(value ? resolveColumnLayout(columns, columnsValueToLayout(value)) : macDinh),
  };
}
