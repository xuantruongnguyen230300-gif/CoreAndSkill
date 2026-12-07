import type { CatalogParentDto } from '../../models/catalog.dto';
import type { CatalogParent } from '../../models/catalog.model';

/**
 * Dòng của danh mục cha → bản ghi nguồn cho ô chọn. `isActive` của dây thành `active` của model. Các trường phụ (nhóm tác
 * nhân, phân loại, đơn vị, doanh nghiệp) chỉ có mặt khi dây có — danh mục thường không mang chúng.
 */
export function mapCatalogParent(dto: CatalogParentDto): CatalogParent {
  const materialClass = dto.materialClass ?? dto.class ?? dto.equipmentClass ?? null;
  return {
    id: dto.id,
    code: dto.code,
    name: dto.name,
    active: dto.isActive,
    cropGroupId: dto.cropGroupId ?? null,
    ...(dto.pathogenGroup === undefined ? {} : { pathogenGroup: dto.pathogenGroup }),
    ...(materialClass === null ? {} : { materialClass }),
    ...(dto.unit ? { unit: dto.unit } : {}),
    ...(dto.supplierName ? { supplierName: dto.supplierName } : {}),
    ...(dto.baseUnit ? { baseUnit: dto.baseUnit } : {}),
  };
}
