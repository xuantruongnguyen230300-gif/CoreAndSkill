import type { CatalogRecordDto } from '../../shared/models/catalog.dto';

/**
 * Hình dạng trên dây của tác nhân gây hại — card `pathogens.md` §1. Nhóm tác nhân là MÃ ASCII (`FUNGUS`…); `field` là `CROP`.
 * Chỉ `services/` được import tệp này (luật F10).
 */
export interface PathogenDto extends CatalogRecordDto {
  readonly field: string;
  readonly scientificName: string | null;
  readonly pathogenGroup: string;
  readonly citation: string | null;
  readonly description: string | null;
}
