import { mapCatalogStatus } from '../../shared/services/catalog.mapper';
import type { PriceItemDto } from '../models/price-item.dto';
import type { PriceItem } from '../models/price-item.model';

/**
 * Dòng giá → model. Mã và tên của dòng là của vật tư; dây không mang `source`, `libraryKey` nên model đặt `enterprise`, `null`
 * (màn không hiện nguồn).
 */
export function mapPriceItem(dto: PriceItemDto): PriceItem {
  return {
    id: dto.id,
    code: dto.materialCode,
    name: dto.materialName,
    source: 'enterprise',
    status: mapCatalogStatus(dto.isActive),
    libraryKey: null,
    createdAt: dto.createdAt,
    createdBy: dto.createdBy,
    updatedAt: dto.updatedAt,
    updatedBy: dto.updatedBy,
    version: dto.version,
    materialGroup: dto.materialGroup,
    materialId: dto.materialId,
    materialClass: dto.materialClass,
    unit: dto.unit,
    supplierName: dto.supplierName,
    materialIsActive: dto.materialIsActive,
    materialInactive: !dto.materialIsActive,
    unitPrice: dto.unitPrice,
    note: dto.note,
  };
}
