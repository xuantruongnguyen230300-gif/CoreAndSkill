import type { GridQuery } from '../../../core/list/grid-query';
import type { ListStateStore } from '../../../core/list/list-state.store';
import { kepCoTrang } from '../../../core/list/list-paging';
import type { CoreColumnsValue, CoreSortState } from '../table/public-api';
import { CoreViews, type CoreViewStore, type CoreViewState } from '../view-manager/public-api';
import type { ListViewColumns } from './list-view-columns';

/** `filters` của màn danh sách Core: tên TRÊN DÂY → giá trị chuỗi (fe-architecture.md §2.8 luật 2). */
export type ListFilters = NonNullable<GridQuery['filters']>;

/**
 * Điểm nối chế độ xem ↔ `ListStateStore`. `current`, `apply` như `CoreViewsOptions` của mã sinh; thêm hai thứ mà
 * `CoreViews` không có, nên đi qua `taoCheDoXem`: `applyDefault` — áp chế độ xem mặc định LÚC MỞ TRANG (URL thắng
 * điều kiện dữ liệu, luật 12 mục *Mở trang*) — và `standardState` — trạng thái của chế độ xem *Tiêu chuẩn*.
 */
export interface ListViewTargets {
  current: () => CoreViewState<ListFilters>;
  apply: (state: CoreViewState<ListFilters>) => void;
  applyDefault?: (state: CoreViewState<ListFilters>) => void;
  standardState?: CoreViewState<ListFilters>;
}

export interface CheDoXemOptions extends ListViewTargets {
  store?: CoreViewStore<ListFilters>;
  /** Tên chế độ xem chuẩn, chuỗi đã dịch. */
  standardName?: string;
}

/**
 * Chế độ xem của một màn danh sách: `CoreViews` của mã sinh (UI là `core-view-manager`) cộng hai hành vi của màn.
 * Lần áp chế độ xem mặc định trong lúc nạp (trước `ready`) đi `applyDefault`; mọi lần chọn sau đó đi `apply`.
 * Chế độ xem chuẩn dựng từ `standardState` khi màn có — không lấy trạng thái trên màn lúc dựng (có thể đến từ URL).
 */
export function taoCheDoXem(options: CheDoXemOptions): CoreViews<ListFilters> {
  let dangNap = true;
  const { applyDefault, apply, standardState, standardName } = options;
  const views = new CoreViews<ListFilters>({
    current: options.current,
    apply: (state) => (dangNap && applyDefault ? applyDefault(state) : apply(state)),
    store: options.store,
    standardName,
    standard: standardState
      ? [{ id: 'standard', name: standardName ?? 'Tiêu chuẩn', state: standardState }]
      : undefined,
  });
  views.ready.then(
    () => (dangNap = false),
    () => (dangNap = false),
  );
  return views;
}

/** Sắp xếp của một truy vấn → `CoreSortState`; `sortBy` vắng là "không sắp xếp". */
function sortCua(q: GridQuery): CoreSortState {
  return q.sortBy
    ? { active: q.sortBy, direction: q.sortDescending ? 'desc' : 'asc' }
    : { active: '', direction: '' };
}

/**
 * Một truy vấn → `CoreViewState`, cộng `columns` khi màn có tuỳ biến cột. Mang `pageSize` — cỡ trang là phần của
 * chế độ xem (ADR-0145 quyết định 5); `page` thì không, đó là trạng thái phiên (ViewManager.md).
 */
function trangThaiCua(q: GridQuery, cot: CoreColumnsValue | undefined): CoreViewState<ListFilters> {
  return {
    query: q.searchText ?? '',
    filters: q.filters ?? {},
    sort: sortCua(q),
    pageSize: q.pageSize,
    ...(cot ? { columns: cot } : {}),
  };
}

/**
 * Design/Components/ViewManager.md, mục *Nối với `ListStateStore`* — fe-architecture.md §2.8 luật 12.
 * Nối `ViewSet` vào `ListStateStore` mà URL VẪN là nguồn sự thật: `current` đọc `query()` (không giữ bản
 * sao); `apply` là ĐÚNG MỘT lần `applyQuery` (một lần ghi URL, một lần tải) rồi `columns.set(...)` — cột
 * không nằm trên URL; `applyDefault` để URL thắng; `standardState` là trạng thái của URL không mang
 * truy vấn, để "Tiêu chuẩn" không hiện "Đã sửa" ngay lúc mở.
 *
 * Cỡ trang: `current`, `standardState` mang `pageSize`; `apply` đưa `pageSize` của chế độ xem vào `applyQuery`
 * sau khi kẹp về {20, 50, 100} — chế độ xem cũ có cỡ lạ không gây lỗi, chỉ dùng 20. Chế độ xem không mang
 * `pageSize` (tài liệu cũ) giữ cỡ đang dùng. Áp chế độ xem về trang 1. `applyDefault` khi URL mang truy vấn
 * chỉ áp cột, kể cả cỡ trang: URL thắng.
 *
 * `columns`: `CoreColumnsState` của mã sinh hoặc `columnLayoutSource(...)` cho màn dùng `DataGrid`.
 *
 * Chỉ `import type` từ `core/list/` (F1, F11) và không inject gì: màn truyền store vào. Màn cần lọc bớt
 * điều kiện khi áp — chẳng hạn bỏ một tiêu chí khi thiếu quyền — bọc `apply`, `applyDefault`.
 *
 *   taoCheDoXem({ ...listViewTargets(this.list, this.cot), store: listViewStore(this.listViews, 'core.users') });
 */
export function listViewTargets(
  list: ListStateStore<unknown>,
  columns?: ListViewColumns,
): ListViewTargets {
  const apply = (state: CoreViewState<ListFilters>): void => {
    list.applyQuery({
      searchText: state.query,
      filters: state.filters,
      sort: {
        sortBy: state.sort.direction ? state.sort.active : null,
        sortDescending: state.sort.direction === 'desc',
      },
      ...(state.pageSize === undefined ? {} : { pageSize: kepCoTrang(state.pageSize) }),
    });
    columns?.set(state.columns ?? null);
  };
  return {
    current: () => trangThaiCua(list.query(), columns?.value()),
    apply,
    applyDefault: (state) => {
      // URL mang truy vấn (Back từ chi tiết, liên kết có sẵn điều kiện): URL thắng điều kiện dữ liệu;
      // cột là sở thích hiển thị nên vẫn theo chế độ xem mặc định.
      if (list.isDefaultQuery()) apply(state);
      else columns?.set(state.columns ?? null);
    },
    standardState: trangThaiCua(list.defaultQuery, columns?.defaults),
  };
}
