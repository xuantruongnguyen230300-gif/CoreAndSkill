import { mapCatalogRecord } from '../../shared/services/catalog.mapper';
import type { ActiveIngredientDto } from '../models/active-ingredient.dto';
import type { ActiveIngredient } from '../models/active-ingredient.model';

/** Tên trường theo card Hoạt chất / thành phần; lĩnh vực là hằng `crop` vì máy chủ không có trường (HC-BR-04). */
export function mapActiveIngredient(dto: ActiveIngredientDto): ActiveIngredient {
  return {
    ...mapCatalogRecord(dto),
    field: 'crop',
    materialGroup: dto.materialGroup,
    materialClass: dto.materialClass,
    citation: dto.citation,
    controlStatus: dto.controlStatus,
    description: dto.description,
  };
}
