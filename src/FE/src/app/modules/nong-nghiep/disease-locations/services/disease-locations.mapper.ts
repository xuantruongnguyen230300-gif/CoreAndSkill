import { mapCatalogRecord } from '../../shared/services/catalog.mapper';
import type { DiseaseLocationDto } from '../models/disease-location.dto';
import type { DiseaseLocation } from '../models/disease-location.model';

/** Tên trường theo card Vị trí gây bệnh; lĩnh vực là hằng `crop` vì máy chủ không có trường (VTG-BR-01). */
export function mapDiseaseLocation(dto: DiseaseLocationDto): DiseaseLocation {
  return {
    ...mapCatalogRecord(dto),
    field: 'crop',
    description: dto.description,
  };
}
