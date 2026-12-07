import { mapCatalogRecord } from '../../shared/services/catalog.mapper';
import type { DiseaseDto, DiseaseSpeciesDto } from '../models/disease.dto';
import type { Disease, DiseaseSpecies } from '../models/disease.model';

function mapSpecies(dto: DiseaseSpeciesDto): DiseaseSpecies {
  return {
    id: dto.cropSpeciesId,
    code: dto.cropSpeciesCode,
    name: dto.cropSpeciesName,
    isActive: dto.cropSpeciesIsActive,
  };
}

/** Tên các loài cho cột của lưới: danh sách mang `speciesNames`, chi tiết mang `species`; không có thì `null`. */
function speciesText(names: readonly string[] | undefined, items: readonly DiseaseSpecies[]) {
  const list = names ?? items.map((s) => s.name);
  return list.length === 0 ? null : list.join(', ');
}

/** Tên trường theo card Dịch bệnh, dịch hại; lĩnh vực hạ chữ thường để ghép khoá dịch. */
export function mapDisease(dto: DiseaseDto): Disease {
  const species = (dto.species ?? []).map(mapSpecies);
  return {
    ...mapCatalogRecord(dto),
    field: dto.field.toLowerCase(),
    scientificName: dto.scientificName,
    pathogenId: dto.pathogenId,
    pathogenName: dto.pathogenName,
    pathogenIsActive: dto.pathogenIsActive,
    diseaseLocationId: dto.diseaseLocationId,
    diseaseLocationName: dto.diseaseLocationName,
    diseaseLocationIsActive: dto.diseaseLocationIsActive,
    legalCategory: dto.legalCategory,
    citation: dto.citation,
    description: dto.description,
    speciesText: speciesText(dto.speciesNames, species),
    species,
    speciesIds: species.map((s) => s.id),
  };
}
