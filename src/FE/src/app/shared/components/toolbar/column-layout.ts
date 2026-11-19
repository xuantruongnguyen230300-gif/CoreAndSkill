/**
 * Bố cục cột — hiện/ẩn và thứ tự (Design/Components/Toolbar.md, `columnLayout`; 11-grid-and-metadata.md §6). Hàm
 * thuần dùng chung cho hộp Cài đặt cột của `Toolbar` và cột vẽ của `DataGrid`.
 */
import type { ToolbarColumnState } from './toolbar.types';

interface CotKhai {
  readonly key: string;
  readonly locked?: boolean;
}

/**
 * Bố cục đầy đủ, đúng một mục mỗi cột khai: thứ tự theo `layout`; khoá lạ (cột đã bỏ) bị bỏ qua; cột chưa có trong
 * `layout` (cột mới) đứng đúng chỗ mặc định — ngay sau cột khai liền trước nó; cột `locked` luôn hiện.
 */
export function resolveColumnLayout(
  columns: readonly CotKhai[],
  layout: readonly ToolbarColumnState[],
): ToolbarColumnState[] {
  const khai = new Map(columns.map((c) => [c.key, c]));
  const out: ToolbarColumnState[] = [];
  const daCo = new Set<string>();
  for (const l of layout) {
    const c = khai.get(l.key);
    if (!c || daCo.has(l.key)) continue;
    daCo.add(l.key);
    out.push({ key: l.key, visible: c.locked ? true : l.visible });
  }
  columns.forEach((c, i) => {
    if (daCo.has(c.key)) return;
    daCo.add(c.key);
    const truoc = i > 0 ? out.findIndex((x) => x.key === columns[i - 1].key) : -1;
    out.splice(truoc + 1, 0, { key: c.key, visible: true });
  });
  return out;
}

/** Đổi hiện/ẩn một cột, giữ thứ tự; cột `locked` không ẩn được. */
export function toggleColumn(
  columns: readonly CotKhai[],
  layout: readonly ToolbarColumnState[],
  key: string,
  visible: boolean,
): ToolbarColumnState[] {
  const locked = columns.find((c) => c.key === key)?.locked ?? false;
  return resolveColumnLayout(columns, layout).map((l) =>
    l.key === key ? { key, visible: locked || visible } : l,
  );
}
