import { mapCatalogRecord } from '../../shared/services/catalog.mapper';
import type { CropVarietyDto } from '../models/crop-variety.dto';
import type { CropVariety } from '../models/crop-variety.model';

/** Tên trường theo card Giống cây trồng. */
export function mapCropVariety(dto: CropVarietyDto): CropVariety {
  return {
    ...mapCatalogRecord(dto),
    unit: dto.unit,
    description: dto.description,
    cropSpeciesId: dto.cropSpeciesId,
    cropSpeciesCode: dto.cropSpeciesCode,
    cropSpeciesName: dto.cropSpeciesName,
    cropSpeciesIsActive: dto.cropSpeciesIsActive,
    cropGroupId: dto.cropGroupId,
    cropGroupCode: dto.cropGroupCode,
    cropGroupName: dto.cropGroupName,
    cropGroupIsActive: dto.cropGroupIsActive,
  };
}
