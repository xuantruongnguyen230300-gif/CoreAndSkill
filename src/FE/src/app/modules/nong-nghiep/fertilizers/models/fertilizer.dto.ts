import type { CatalogRecordDto } from '../../shared/models/catalog.dto';
import type { MaterialIngredientDto } from '../../shared/models/material-ingredient.dto';

/**
 * Hình dạng trên dây của phân bón — card `fertilizers.md` §1: như thuốc về doanh nghiệp, hình thức lưu hành, xuất xứ, dòng
 * thành phần; KHÔNG có đối tượng phòng trừ và dạng đóng gói. Danh sách mang `ingredientNames`, chi tiết mang `ingredients`.
 * Chỉ `services/` được import tệp này (luật F10).
 */
export interface FertilizerDto extends CatalogRecordDto {
  readonly class: string;
  readonly unit: string;
  readonly dosageForm: string | null;
  readonly color: string | null;
  readonly distributionForm: string;
  readonly originCountry: string;
  readonly supplierId: string | null;
  readonly supplierCode: string | null;
  readonly supplierName: string | null;
  readonly supplierIsActive: boolean | null;
  readonly citation: string | null;
  readonly description: string | null;
  readonly ingredientNames?: readonly string[];
  readonly ingredients?: readonly MaterialIngredientDto[];
}
