import { mapCatalogRecord } from '../../shared/services/catalog.mapper';
import {
  ingredientNamesText,
  mapMaterialIngredient,
} from '../../shared/services/material-ingredient.mapper';
import type { PesticideDto, PesticideTargetDto } from '../models/pesticide.dto';
import type { Pesticide, PesticideTarget } from '../models/pesticide.model';

function mapTarget(dto: PesticideTargetDto): PesticideTarget {
  return {
    cropGroupId: dto.cropGroupId,
    cropGroupName: dto.cropGroupName ?? null,
    cropSpeciesId: dto.cropSpeciesId,
    cropSpeciesName: dto.cropSpeciesName ?? null,
    diseaseId: dto.diseaseId,
    diseaseName: dto.diseaseName ?? null,
    preHarvestDays: dto.preHarvestDays,
    reentryDays: dto.reentryDays,
  };
}

/** Tên trường theo card Thuốc bảo vệ thực vật; chi tiết mang `ingredients`, `targets`, danh sách mang `ingredientNames`. */
export function mapPesticide(dto: PesticideDto): Pesticide {
  const ingredients = (dto.ingredients ?? []).map(mapMaterialIngredient);
  return {
    ...mapCatalogRecord(dto),
    class: dto.class,
    unit: dto.unit,
    dosageForm: dto.dosageForm,
    packageForm: dto.packageForm,
    distributionForm: dto.distributionForm,
    originCountry: dto.originCountry,
    supplierId: dto.supplierId,
    supplierName: dto.supplierName,
    supplierIsActive: dto.supplierIsActive,
    citation: dto.citation,
    description: dto.description,
    ingredientsText: ingredientNamesText(dto.ingredientNames, ingredients),
    ingredients,
    targets: (dto.targets ?? []).map(mapTarget),
  };
}
