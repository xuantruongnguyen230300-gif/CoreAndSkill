// Thanh phân trang số phía máy chủ — Design/Components/Pagination.md (ADR-0145 quyết định 3, 4; ADR-0149).
export { CorePagination } from './pagination.component';
export type { CorePageState } from './pagination.component';
// Harness không đi qua tệp này — spec import thẳng `./pagination.harness` như mọi harness của shared/components.
export { CORE_DEFAULT_PAGE_SIZE, CORE_PAGE_SIZES, corePageCount, pageItems } from './page-items';
export type { CorePageItem, CorePageSize } from './page-items';
