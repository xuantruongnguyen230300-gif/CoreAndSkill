import { mapCatalogRecord } from '../../shared/services/catalog.mapper';
import type { CropGroupDto } from '../models/crop-group.dto';
import type { CropGroup } from '../models/crop-group.model';

/** Tên trường theo card Nhóm nuôi trồng; lĩnh vực hạ chữ thường để ghép khoá dịch. */
export function mapCropGroup(dto: CropGroupDto): CropGroup {
  return {
    ...mapCatalogRecord(dto),
    field: dto.field.toLowerCase(),
    yieldUnit: dto.yieldUnit,
    baseUnit: dto.baseUnit,
    description: dto.description,
  };
}
