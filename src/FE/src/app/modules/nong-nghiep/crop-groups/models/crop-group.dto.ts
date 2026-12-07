import type { CatalogRecordDto } from '../../shared/models/catalog.dto';

/**
 * Hình dạng trên dây của nhóm nuôi trồng — card `crop-groups.md` §1: phần chung `catalog.md` §0 cộng bốn field riêng. Chỉ
 * `services/` được import tệp này (luật F10).
 */
export interface CropGroupDto extends CatalogRecordDto {
  /** Lĩnh vực — bản đầu chỉ `CROP`. */
  readonly field: string;
  /** `kg`·`ta`·`tan`·`yen`. */
  readonly yieldUnit: string;
  /** `cay`·`cong`·`goc`·`ha`·`m2`. */
  readonly baseUnit: string;
  readonly description: string | null;
}
