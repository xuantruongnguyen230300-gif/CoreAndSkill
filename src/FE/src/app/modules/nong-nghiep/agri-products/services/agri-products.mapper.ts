import { mapCatalogRecord } from '../../shared/services/catalog.mapper';
import type { AgriProductDto } from '../models/agri-product.dto';
import type { AgriProduct } from '../models/agri-product.model';

/** Tên trường theo card Sản phẩm nông nghiệp; lĩnh vực hạ chữ thường để ghép khoá dịch. */
export function mapAgriProduct(dto: AgriProductDto): AgriProduct {
  return {
    ...mapCatalogRecord(dto),
    unit: dto.unit,
    cropSpeciesId: dto.cropSpeciesId,
    cropSpeciesCode: dto.cropSpeciesCode,
    cropSpeciesName: dto.cropSpeciesName,
    cropSpeciesIsActive: dto.cropSpeciesIsActive,
    cropGroupId: dto.cropGroupId,
    cropGroupCode: dto.cropGroupCode,
    cropGroupName: dto.cropGroupName,
    cropGroupIsActive: dto.cropGroupIsActive,
    field: dto.field.toLowerCase(),
  };
}
