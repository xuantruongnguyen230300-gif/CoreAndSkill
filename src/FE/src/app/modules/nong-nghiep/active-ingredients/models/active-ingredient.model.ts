import type { CatalogRecord } from '../../shared/models/catalog.model';

/** Model màn hình của hoạt chất / thành phần — spec màn 46, mục *Danh sách hoạt chất / thành phần*. */
export interface ActiveIngredient extends CatalogRecord {
  /** Lĩnh vực viết thường: một giá trị duy nhất `crop`, máy chủ không lưu (HC-BR-04) — chỉ để hộp xem hiện chữ cố định. */
  readonly field: string;
  /** Mã nhóm vật tư trên dây (`PESTICIDE`, `FERTILIZER`); `null` là chưa chọn (HC-BR-01). */
  readonly materialGroup: string | null;
  /** Mã phân loại vật tư, thuộc đúng nhóm đã chọn (HC-BR-02). */
  readonly materialClass: string | null;
  readonly citation: string | null;
  /** Mã tình trạng kiểm soát (`BANNED`, `RESTRICTED`); `null` là không có (HC-BR-03). */
  readonly controlStatus: string | null;
  readonly description: string | null;
}

/** Trần độ dài theo card `active-ingredients.md` §1, §3 (và `catalog.md` §3 cho mã, tên). */
export const ACTIVE_INGREDIENT_MAX = {
  code: 50,
  name: 200,
  citation: 500,
  description: 1000,
} as const;
