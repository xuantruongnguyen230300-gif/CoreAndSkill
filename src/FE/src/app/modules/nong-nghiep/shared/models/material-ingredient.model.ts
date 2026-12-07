/** Một dòng hoạt chất của thuốc hay thành phần của phân bón — spec màn 46, khối dòng lặp K5 (`PB-BR-03`, `TBV-BR-03`). */
export interface MaterialIngredient {
  readonly activeIngredientId: string;
  /** Tên hiện hành của hoạt chất; rỗng khi máy chủ không đọc ghép (danh sách không mang dòng). */
  readonly activeIngredientName: string;
  readonly content: number | null;
  readonly unit: string;
  /** Chất chính. */
  readonly isMain: boolean;
}

/** Số dòng tối đa của một thuốc, phân bón (card `pesticides.md` §3, mã `CORE.VALIDATION.MAX_ITEMS`). */
export const MATERIAL_ROWS_MAX = 50;

/** Trần độ dài đơn vị hàm lượng (card `pesticides.md` §1). */
export const INGREDIENT_UNIT_MAX = 20;
