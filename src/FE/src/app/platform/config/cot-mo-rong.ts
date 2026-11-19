import type { DataGridColumn } from '../../shared/components/data-grid/public-api';
import type { CoreScreenExtensions, ScreenExtColumn } from './core-screen-ext';

/**
 * Cột Core của một màn danh sách, `key` thuộc tập khoá màn đó đưa vào `kiemCotMoRong`. Màn khai cột
 * Core qua kiểu này nên thêm một cột Core mà quên đưa khoá vào tập kiểm là lỗi biên dịch — đường
 * "Core nâng cấp thêm một cột" của ADR-0084 không lọt qua phép kiểm. Kiểu cột là `DataGridColumn`
 * (ADR-0152 quyết định 5).
 */
export type CotCore<K extends string> = DataGridColumn & { readonly key: K };

/**
 * Định nghĩa gốc của phép kiểm: fe-architecture.md §2.7 luật 6 (ADR-0084). MỘT chỗ cho mọi màn danh
 * sách Core. Cột dự án trùng khoá cột Core, hoặc hai cột dự án trùng khoá nhau ⇒ ném `Error` nêu mã
 * màn và MỌI khoá trùng — ở dev lẫn production: không có nhánh `isDevMode()`, không bỏ qua cột,
 * không đè cột Core.
 *
 * Màn gọi lúc DỰNG (khởi tạo trường), không trong `computed` cột: `computed` tính lại mỗi lần cột
 * đổi, và lỗi ném trong đó chỉ nổ khi có thứ đọc cột. Trả lại chính danh sách cột (rỗng khi không
 * khai) để màn giữ, nối qua `sangCotDataGrid` và vẽ ô bằng MỘT mẫu `coreDataGridCell` lặp theo danh
 * sách đó (`value(row)` của từng cột).
 */
export function kiemCotMoRong<T>(
  maMan: keyof CoreScreenExtensions,
  khoaCotCore: readonly string[],
  cot: readonly ScreenExtColumn<T>[] | undefined,
): readonly ScreenExtColumn<T>[] {
  const cuaCore = new Set(khoaCotCore);
  const daGap = new Set<string>();
  const trungCore: string[] = [];
  const trungNhau: string[] = [];
  for (const c of cot ?? []) {
    if (cuaCore.has(c.key)) {
      trungCore.push(c.key);
    } else if (daGap.has(c.key)) {
      trungNhau.push(c.key);
    }
    daGap.add(c.key);
  }
  if (trungCore.length > 0 || trungNhau.length > 0) {
    const lyDo = [
      trungCore.length > 0 ? `trùng khoá cột Core: ${danhSachKhoa(trungCore)}` : null,
      trungNhau.length > 0 ? `hai cột dự án cùng khoá: ${danhSachKhoa(trungNhau)}` : null,
    ].filter((d) => d !== null);
    throw new Error(
      `CORE_SCREEN_EXT — màn "${maMan}": ${lyDo.join('; ')}. Đổi khoá cột của dự án ` +
        '(fe-architecture.md §2.7 luật 6, ADR-0084).',
    );
  }
  return cot ?? [];
}

/**
 * Màn Core đổi mỗi `ScreenExtColumn` thành một `DataGridColumn` (fe-architecture.md §2.7; ADR-0152 quyết định 5).
 * Hàm thuần, một chỗ cho ba màn danh sách. `labelKey` là CHÍNH `headerKey` — lưới tự dịch tiêu đề. Ô KHÔNG đi theo cột: dòng không có trường cùng khoá, màn khai một mẫu
 * `coreDataGridCell` lặp theo danh sách `ScreenExtColumn` gốc, ghim khoá mẫu vào `key` và in `value(row)`.
 * Cột của seam KHÔNG có `sortable`: `sortBy` chỉ nhận allowlist của endpoint Core. `hideBelow`, `priority` còn
 * nhận ở hợp đồng nhưng lưới không ẩn cột (DataGrid.md mục *Responsive*) nên không đi tiếp. Khoá đã qua
 * `kiemCotMoRong` lúc dựng màn — hàm này không kiểm lại.
 */
export function sangCotDataGrid<T>(
  cot: readonly ScreenExtColumn<T>[] | undefined,
): DataGridColumn[] {
  return (cot ?? []).map((c) => ({
    key: c.key,
    labelKey: c.headerKey,
    width: c.width,
    align: c.align,
  }));
}

/** Mỗi khoá một lần, trong ngoặc kép — khoá trùng ba lần không in ba lần. */
function danhSachKhoa(khoa: readonly string[]): string {
  return [...new Set(khoa)].map((k) => `"${k}"`).join(', ');
}
