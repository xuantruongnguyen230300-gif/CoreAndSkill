/**
 * Điều kiện của panel lọc — khoá là tên TRÊN URL và trên dây (card `catalog.md` §1). `source`, `isActive` là danh sách giá
 * trị (HOẶC trong cùng tiêu chí); bộ lọc theo dữ liệu (`cropGroupId`…) là một id hay rỗng.
 */
export type CatalogFilters = Record<string, string | readonly string[]>;

/** Giá trị của hai bộ lọc chung trên dây: `source` nhận hai mã, `isActive` nhận `true`/`false`. */
export const SOURCE_VALUES = ['ENTERPRISE', 'INHERITED'] as const;
export const ACTIVE_VALUES = ['true', 'false'] as const;

/** Khoá dịch nhãn của từng giá trị — `nongNghiep.chung.nguon.*`, `nongNghiep.chung.trangThai.*` (spec màn 44, K15). */
export const SOURCE_LABEL: Readonly<Record<string, string>> = {
  ENTERPRISE: 'nongNghiep.chung.nguon.enterprise',
  INHERITED: 'nongNghiep.chung.nguon.inherited',
};
export const ACTIVE_LABEL: Readonly<Record<string, string>> = {
  true: 'nongNghiep.chung.trangThai.active',
  false: 'nongNghiep.chung.trangThai.inactive',
};
