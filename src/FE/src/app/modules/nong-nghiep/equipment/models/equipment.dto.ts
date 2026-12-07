import type { CatalogRecordDto } from '../../shared/models/catalog.dto';

/** Hình dạng trên dây của thiết bị – dụng cụ — card `equipment.md` §1. Ô chọn cố định là MÃ ASCII. Chỉ `services/` được import tệp này (luật F10). */
export interface EquipmentDto extends CatalogRecordDto {
  readonly equipmentClass: string;
  readonly unit: string;
  readonly description: string | null;
}
