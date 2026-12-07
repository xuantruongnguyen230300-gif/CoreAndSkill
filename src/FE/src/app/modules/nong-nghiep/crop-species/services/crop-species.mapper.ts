import { mapCatalogRecord } from '../../shared/services/catalog.mapper';
import type { CropSpeciesDto } from '../models/crop-species.dto';
import type { CropSpecies } from '../models/crop-species.model';

/** Tên trường theo card Loài cây trồng; chi tiết mang `stages`, danh sách mang `stageCount`. */
export function mapCropSpecies(dto: CropSpeciesDto): CropSpecies {
  const stages = (dto.stages ?? []).map((s) => ({ name: s.name, description: s.description }));
  return {
    ...mapCatalogRecord(dto),
    cropGroupId: dto.cropGroupId,
    cropGroupCode: dto.cropGroupCode,
    cropGroupName: dto.cropGroupName,
    cropGroupIsActive: dto.cropGroupIsActive,
    scientificName: dto.scientificName,
    yieldUnit: dto.yieldUnit,
    baseUnit: dto.baseUnit,
    growthDays: dto.growthDays,
    harvestDays: dto.harvestDays,
    restDays: dto.restDays,
    citation: dto.citation,
    description: dto.description,
    stageCount: dto.stageCount ?? stages.length,
    stages,
  };
}
