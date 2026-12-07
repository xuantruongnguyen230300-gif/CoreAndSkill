import { mapCatalogRecord } from '../../shared/services/catalog.mapper';
import type { PathogenDto } from '../models/pathogen.dto';
import type { Pathogen } from '../models/pathogen.model';

/** Tên trường theo card Tác nhân gây hại; lĩnh vực hạ chữ thường để ghép khoá dịch. */
export function mapPathogen(dto: PathogenDto): Pathogen {
  return {
    ...mapCatalogRecord(dto),
    field: dto.field.toLowerCase(),
    scientificName: dto.scientificName,
    pathogenGroup: dto.pathogenGroup,
    citation: dto.citation,
    description: dto.description,
  };
}
