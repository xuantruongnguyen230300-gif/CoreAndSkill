import { mapCatalogRecord } from '../../shared/services/catalog.mapper';
import type { EquipmentDto } from '../models/equipment.dto';
import type { Equipment } from '../models/equipment.model';

/** Tên trường theo card Thiết bị – dụng cụ. */
export function mapEquipment(dto: EquipmentDto): Equipment {
  return {
    ...mapCatalogRecord(dto),
    equipmentClass: dto.equipmentClass,
    unit: dto.unit,
    description: dto.description,
  };
}
