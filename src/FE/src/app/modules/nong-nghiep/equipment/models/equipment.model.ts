import type { CatalogRecord } from '../../shared/models/catalog.model';

/** Model màn hình của thiết bị – dụng cụ — spec màn 46, mục *Danh sách thiết bị – dụng cụ*. */
export interface Equipment extends CatalogRecord {
  /** Mã phân loại: hiện chỉ `EQUIPMENT_TOOL` (TDC-BR-01). */
  readonly equipmentClass: string;
  /** Mã đơn vị tính, mười hai giá trị (TDC-BR-02). */
  readonly unit: string;
  readonly description: string | null;
}

/** Trần độ dài theo card `equipment.md` §3 và `catalog.md` §3. */
export const EQUIPMENT_MAX = { code: 50, name: 200, description: 1000 } as const;
