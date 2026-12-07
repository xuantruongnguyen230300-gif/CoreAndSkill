import type { CatalogRecord } from '../../shared/models/catalog.model';
import type { MaterialIngredient } from '../../shared/models/material-ingredient.model';

/** Một đối tượng phòng trừ: nhóm, loài (tuỳ chọn), dịch bệnh, thời gian cách ly và tái nhập (ngày). */
export interface PesticideTarget {
  readonly cropGroupId: string | null;
  readonly cropGroupName: string | null;
  readonly cropSpeciesId: string | null;
  readonly cropSpeciesName: string | null;
  readonly diseaseId: string;
  /** `null` khi máy chủ chưa trả tên (hiện "—"). */
  readonly diseaseName: string | null;
  readonly preHarvestDays: number | null;
  readonly reentryDays: number | null;
}

/** Model màn hình của thuốc bảo vệ thực vật — spec màn 46, mục *Danh sách thuốc bảo vệ thực vật*. */
export interface Pesticide extends CatalogRecord {
  /** Mã phân loại thuốc trên dây (`INSECTICIDE`…, TBV-BR-01). */
  readonly class: string;
  /** Mã đơn vị tính (`yen`, `ta`, `ml`, `lit`, `m3`, `kg`, `tan`). */
  readonly unit: string;
  readonly dosageForm: string | null;
  /** Mã dạng đóng gói (`bao`, `thung`, `chai`, `lo`, `ong`) hay `null`. */
  readonly packageForm: string | null;
  /** `PUBLISHED` hay `INTERNAL`. */
  readonly distributionForm: string;
  readonly originCountry: string;
  /** `null` ở bản kế thừa chưa gắn doanh nghiệp: form Sửa buộc điền. */
  readonly supplierId: string | null;
  readonly supplierName: string | null;
  readonly supplierIsActive: boolean | null;
  readonly citation: string | null;
  readonly description: string | null;
  /** Tên các hoạt chất nối bằng dấu phẩy cho cột *Hoạt chất* của lưới; `null` (hiện "—") khi chưa có. */
  readonly ingredientsText: string | null;
  /** Chỉ chi tiết có; danh sách là mảng rỗng. */
  readonly ingredients: readonly MaterialIngredient[];
  readonly targets: readonly PesticideTarget[];
}

/** Trần số dòng đối tượng phòng trừ (card `pesticides.md` §3). */
export const PESTICIDE_TARGETS_MAX = 50;
