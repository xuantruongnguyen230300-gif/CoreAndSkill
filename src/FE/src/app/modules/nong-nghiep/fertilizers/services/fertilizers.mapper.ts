import { mapCatalogRecord } from '../../shared/services/catalog.mapper';
import { mapMaterialIngredient } from '../../shared/services/material-ingredient.mapper';
import type { FertilizerDto } from '../models/fertilizer.dto';
import type { Fertilizer } from '../models/fertilizer.model';

/** Tên trường theo card Phân bón; chi tiết mang `ingredients` (thành phần). */
export function mapFertilizer(dto: FertilizerDto): Fertilizer {
  return {
    ...mapCatalogRecord(dto),
    class: dto.class,
    unit: dto.unit,
    dosageForm: dto.dosageForm,
    color: dto.color,
    distributionForm: dto.distributionForm,
    originCountry: dto.originCountry,
    supplierId: dto.supplierId,
    supplierName: dto.supplierName,
    supplierIsActive: dto.supplierIsActive,
    citation: dto.citation,
    description: dto.description,
    ingredients: (dto.ingredients ?? []).map(mapMaterialIngredient),
  };
}
