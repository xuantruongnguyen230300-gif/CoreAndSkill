import type { CatalogRecordDto } from '../../shared/models/catalog.dto';

/**
 * Hình dạng trên dây của giống cây trồng — card `crop-varieties.md` §1. Nhóm là của loài, không lưu riêng (GCT-BR-01) —
 * response đọc ghép ra, request không nhận nhóm. Chưa có field ảnh: hợp đồng tải tệp chưa có. Chỉ `services/` được import
 * tệp này (luật F10).
 */
export interface CropVarietyDto extends CatalogRecordDto {
  /** `kg`·`ta`·`tan`·`yen`. */
  readonly unit: string;
  readonly description: string | null;
  readonly cropSpeciesId: string;
  readonly cropSpeciesCode: string;
  readonly cropSpeciesName: string;
  readonly cropSpeciesIsActive: boolean;
  readonly cropGroupId: string;
  readonly cropGroupCode: string;
  readonly cropGroupName: string;
  readonly cropGroupIsActive: boolean;
}
