/**
 * Cột của `DataGrid` — Design/Components/DataGrid.md mục *Biến thể* (vai cột) và *Accessibility* (sắp xếp). Hàm thuần.
 */
import {
  type ToolbarColumn,
  type ToolbarColumnState,
  type ToolbarConfig,
  resolveColumnLayout,
} from '../toolbar/public-api';
import type { DataGridColumn } from './data-grid.types';

/**
 * Lưới có cột chọn không: chỉ khi (a) `toolbarConfig.bulk` có ít nhất một mục không `hidden`, hoặc (b) `export` hiện
 * (không `hidden`) kèm `bySelection: true` — Xuất theo dòng chọn (DataGrid.md mục *Chọn nhiều dòng*, ADR-0152 quyết
 * định 7; người dùng chốt 2026-11-17). Không input riêng: hành động và cột chọn cùng một nguồn khai.
 */
export function coCotChon(config: ToolbarConfig | null): boolean {
  if (!config) return false;
  const hangLoat = config.bulk?.some((b) => !b.hidden) ?? false;
  const xuatTheoChon =
    !!config.export && !config.export.hidden && config.export.bySelection === true;
  return hangLoat || xuatTheoChon;
}

/** Kiểm cột khai: đúng một `grow`, khoá không trùng. Ném lỗi lập trình — như `rowLabel` thiếu ở bảng cũ. */
export function kiemCot(columns: readonly DataGridColumn[]): readonly DataGridColumn[] {
  const grow = columns.filter((c) => c.grow).length;
  if (columns.length > 0 && grow !== 1) {
    throw new Error(`DataGrid: cần đúng một cột grow, đang có ${grow} (DataGrid.md, columns).`);
  }
  if (new Set(columns.map((c) => c.key)).size !== columns.length) {
    throw new Error('DataGrid: khoá cột trùng (DataGrid.md, columns).');
  }
  return columns;
}

/**
 * Cột vẽ theo bố cục: thứ tự và hiện/ẩn của `columnLayout`, cột định danh luôn hiện và đứng đầu (ghim sau cột
 * chọn — thứ tự DOM = thứ tự nhìn thấy).
 */
export function cotHien(
  columns: readonly DataGridColumn[],
  layout: readonly ToolbarColumnState[],
): DataGridColumn[] {
  const theoKhoa = new Map(columns.map((c) => [c.key, c]));
  const hien = resolveColumnLayout(cotChoToolbar(columns), layout)
    .filter((l) => l.visible)
    .map((l) => theoKhoa.get(l.key))
    .filter((c): c is DataGridColumn => c !== undefined);
  const dinhDanh = hien.filter((c) => c.identifier);
  return [...dinhDanh, ...hien.filter((c) => !c.identifier)];
}

/** Cột cho hộp Cài đặt cột của `Toolbar`: cột định danh khoá — luôn hiện. */
export function cotChoToolbar(columns: readonly DataGridColumn[]): ToolbarColumn[] {
  return columns.map((c) => ({ key: c.key, labelKey: c.labelKey, locked: !!c.identifier }));
}

/** Bề rộng đã đổi cỡ của từng cột (px) — `model` `columnWidths` của lưới. */
export type DataGridColumnWidths = Readonly<Record<string, number>>;

/**
 * Bề rộng CSS của một cột: bề rộng đã kéo (px) kẹp trong hai giới hạn token — kể cả giá trị nơi dùng đặt —, nếu
 * không thì bề rộng khai. Cột `grow` không có bề rộng (lấp phần dư) và không đổi cỡ được (DataGrid.md *Đổi cỡ cột*).
 */
export function beRongCot(c: DataGridColumn, widths: DataGridColumnWidths): string | null {
  if (c.grow) return null;
  const da = widths[c.key];
  if (da === undefined) return c.width ?? null;
  return `clamp(var(--dg-col-min), ${da}px, var(--dg-col-max))`;
}

/** Tổng bề rộng các cột (cột `grow` tính bề rộng khai làm tối thiểu) — sàn bề rộng của bảng. */
export function tongBeRong(
  columns: readonly DataGridColumn[],
  widths: DataGridColumnWidths = {},
): string {
  const w = columns
    .map((c) => (c.grow ? c.width : beRongCot(c, widths)))
    .filter((x): x is string => !!x);
  return w.length ? `calc(${w.join(' + ')})` : '0rem';
}

/** `aria-sort` của một cột sắp xếp được. */
export function ariaSort(
  col: DataGridColumn,
  sortBy: string | null,
  desc: boolean,
): 'ascending' | 'descending' | 'none' | null {
  if (!col.sortable) return null;
  if (sortBy !== col.key) return 'none';
  return desc ? 'descending' : 'ascending';
}

/** Bấm tiêu đề lần lượt: tăng → giảm → bỏ sắp xếp. */
export function sapXepKe(
  key: string,
  sortBy: string | null,
  desc: boolean,
): { sortBy: string | null; sortDescending: boolean } {
  if (sortBy !== key) return { sortBy: key, sortDescending: false };
  if (!desc) return { sortBy: key, sortDescending: true };
  return { sortBy: null, sortDescending: false };
}

/** Giá trị mặc định của ô khi cột không có `coreDataGridCell`: trường cùng tên của dòng. */
export function giaTriO(row: unknown, key: string): unknown {
  return row !== null && typeof row === 'object'
    ? (row as Record<string, unknown>)[key]
    : undefined;
}

/** Một cột của thân bảng kèm mẫu ô (nếu nơi dùng khai `coreDataGridCell`) — tra một lần mỗi lần cột đổi. */
export interface OThan<M> {
  readonly c: DataGridColumn;
  readonly m: M | null;
}

/**
 * Tách cột vẽ thành cột định danh (luôn đứng đầu — `cotHien`) và các cột còn lại, kèm mẫu ô. Thân bảng vẽ ô định
 * danh ngoài vòng lặp cột, nên mỗi ô thường bớt một nhánh `@if` khi dựng 100 hàng (đo F82, 2026-11-16).
 */
export function chiaOThan<M>(
  cot: readonly DataGridColumn[],
  mau: ReadonlyMap<string, M>,
): { dinhDanh: OThan<M> | null; khac: OThan<M>[] } {
  const ve = cot.map((c) => ({ c, m: mau.get(c.key) ?? null }));
  const dau = ve[0]?.c.identifier ? ve[0] : null;
  return { dinhDanh: dau, khac: dau ? ve.slice(1) : ve };
}
