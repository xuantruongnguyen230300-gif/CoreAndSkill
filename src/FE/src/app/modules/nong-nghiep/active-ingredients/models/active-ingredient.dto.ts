import type { CatalogRecordDto } from '../../shared/models/catalog.dto';

/**
 * Hình dạng trên dây của hoạt chất / thành phần — card `active-ingredients.md` §1. Ô chọn cố định là MÃ ASCII
 * (`PESTICIDE`, `INSECTICIDE`, `BANNED`…). Lĩnh vực không có trường (HC-BR-04). Chỉ `services/` được import tệp này (luật F10).
 */
export interface ActiveIngredientDto extends CatalogRecordDto {
  readonly materialGroup: string | null;
  readonly materialClass: string | null;
  readonly citation: string | null;
  readonly controlStatus: string | null;
  readonly description: string | null;
}
