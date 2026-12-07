import type { CatalogRecordDto } from '../../shared/models/catalog.dto';

/**
 * Hình dạng trên dây của vị trí gây bệnh — card `disease-locations.md` §1. Response có `field` luôn `CROP` nhưng request không
 * nhận nó (VTG-BR-01: form không có ô). Chỉ `services/` được import tệp này (luật F10).
 */
export interface DiseaseLocationDto extends CatalogRecordDto {
  readonly description: string | null;
}
