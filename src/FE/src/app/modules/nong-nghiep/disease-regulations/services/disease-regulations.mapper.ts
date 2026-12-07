import { mapCatalogStatus } from '../../shared/services/catalog.mapper';
import type { DiseaseRegulationDto } from '../models/disease-regulation.dto';
import type { DiseaseRegulation } from '../models/disease-regulation.model';

/** Tên trường theo card `disease-regulations.md` §0. Ba trường khuôn danh mục không có thì điền giá trị trung tính. */
export function mapDiseaseRegulation(dto: DiseaseRegulationDto): DiseaseRegulation {
  return {
    id: dto.id,
    code: '',
    name: dto.name,
    source: 'enterprise',
    status: mapCatalogStatus(dto.isActive),
    libraryKey: null,
    createdAt: dto.createdAt,
    createdBy: dto.createdBy,
    updatedAt: dto.updatedAt,
    updatedBy: dto.updatedBy,
    version: dto.version,
    field: dto.field.toLowerCase(),
    cropSpeciesId: dto.cropSpeciesId,
    cropSpeciesName: dto.cropSpeciesName,
    cropSpeciesIsActive: dto.cropSpeciesIsActive,
    diseaseId: dto.diseaseId,
    diseaseName: dto.diseaseName,
    diseaseIsActive: dto.diseaseIsActive,
    standard: dto.standard,
    description: dto.description,
  };
}
