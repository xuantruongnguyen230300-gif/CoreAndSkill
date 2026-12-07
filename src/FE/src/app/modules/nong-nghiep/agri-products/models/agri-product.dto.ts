import type { CatalogRecordDto } from '../../shared/models/catalog.dto';

/**
 * Hình dạng trên dây của sản phẩm nông nghiệp — card `agri-products.md` §1. Nhóm và lĩnh vực là của loài, không lưu riêng
 * (SPN-BR-01) — response đọc ghép ra. Chỉ `services/` được import tệp này (luật F10).
 */
export interface AgriProductDto extends CatalogRecordDto {
  /** `kg`·`ta`·`tan`·`yen`. */
  readonly unit: string;
  readonly cropSpeciesId: string;
  readonly cropSpeciesCode: string;
  readonly cropSpeciesName: string;
  readonly cropSpeciesIsActive: boolean;
  readonly cropGroupId: string;
  readonly cropGroupCode: string;
  readonly cropGroupName: string;
  readonly cropGroupIsActive: boolean;
  /** Lĩnh vực của nhóm — hiện luôn `CROP`. */
  readonly field: string;
}
