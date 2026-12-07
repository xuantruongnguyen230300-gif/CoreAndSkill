import type { MaterialIngredientDto } from '../models/material-ingredient.dto';
import type { MaterialIngredient } from '../models/material-ingredient.model';

/** Dòng hoạt chất / thành phần: cờ vắng là `false`, tên vắng là chuỗi rỗng. */
export function mapMaterialIngredient(dto: MaterialIngredientDto): MaterialIngredient {
  return {
    activeIngredientId: dto.activeIngredientId,
    activeIngredientName: dto.activeIngredientName ?? '',
    content: dto.content,
    unit: dto.unit,
    isMain: dto.isMain === true,
  };
}

/**
 * Chữ của cột *Hoạt chất* ở lưới thuốc: tên các hoạt chất nối bằng dấu phẩy; `null` (hiện "—") khi chưa có. Danh sách mang
 * `ingredientNames`, chi tiết mang `ingredients` — lấy cái nào có.
 */
export function ingredientNamesText(
  names: readonly string[] | undefined,
  rows: readonly MaterialIngredient[],
): string | null {
  const list = names ?? rows.map((r) => r.activeIngredientName).filter((n) => n !== '');
  return list.length === 0 ? null : list.join(', ');
}
