import type { CatalogRecordDto } from '../../shared/models/catalog.dto';
import type { MaterialIngredientDto } from '../../shared/models/material-ingredient.dto';

/** Dòng đối tượng phòng trừ (`targets[]`, card `pesticides.md` §1). Các field tên chỉ có ở response. */
export interface PesticideTargetDto {
  readonly cropGroupId: string | null;
  readonly cropGroupCode?: string | null;
  readonly cropGroupName?: string | null;
  readonly cropSpeciesId: string | null;
  readonly cropSpeciesCode?: string | null;
  readonly cropSpeciesName?: string | null;
  readonly diseaseId: string;
  /** Tên hiện hành của dịch bệnh — có từ khi tài nguyên Dịch bệnh dựng xong (card `pesticides.md` §1: lượt Dịch bệnh thêm `diseaseName`). */
  readonly diseaseName?: string | null;
  readonly preHarvestDays: number | null;
  readonly reentryDays: number | null;
}

/**
 * Hình dạng trên dây của thuốc bảo vệ thực vật — card `pesticides.md` §1. Danh sách mang `ingredientNames`, chi tiết mang
 * `ingredients` và `targets`. Ô chọn cố định là MÃ ASCII. Chỉ `services/` được import tệp này (luật F10).
 */
export interface PesticideDto extends CatalogRecordDto {
  readonly class: string;
  readonly unit: string;
  readonly dosageForm: string | null;
  readonly packageForm: string | null;
  readonly distributionForm: string;
  readonly originCountry: string;
  /** `null` ở bản kế thừa từ thư viện mẫu (TBV §8); `PUT` buộc điền. */
  readonly supplierId: string | null;
  readonly supplierCode: string | null;
  readonly supplierName: string | null;
  readonly supplierIsActive: boolean | null;
  readonly citation: string | null;
  readonly description: string | null;
  readonly ingredientNames?: readonly string[];
  readonly ingredients?: readonly MaterialIngredientDto[];
  readonly targets?: readonly PesticideTargetDto[];
}
