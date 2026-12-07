import type { CatalogRecord } from '../../shared/models/catalog.model';
import type { MaterialIngredient } from '../../shared/models/material-ingredient.model';

/** Model màn hình của phân bón — spec màn 46, mục *Danh sách phân bón*. */
export interface Fertilizer extends CatalogRecord {
  /** Mã phân loại phân bón trên dây (`INORGANIC`, `ORGANIC`, `BIOLOGICAL`, `MICROBIAL`, `FOLIAR` — PB-BR-01). */
  readonly class: string;
  /** Mã đơn vị tính (bảy giá trị như thuốc). */
  readonly unit: string;
  readonly dosageForm: string | null;
  readonly color: string | null;
  /** `PUBLISHED` hay `INTERNAL`. */
  readonly distributionForm: string;
  readonly originCountry: string;
  /** `null` ở bản kế thừa chưa gắn doanh nghiệp: form Sửa buộc điền. */
  readonly supplierId: string | null;
  readonly supplierName: string | null;
  readonly supplierIsActive: boolean | null;
  readonly citation: string | null;
  readonly description: string | null;
  /** Chỉ chi tiết có; danh sách là mảng rỗng. */
  readonly ingredients: readonly MaterialIngredient[];
}
