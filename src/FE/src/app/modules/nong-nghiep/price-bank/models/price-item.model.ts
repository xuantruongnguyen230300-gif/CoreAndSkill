import type { CatalogRecord } from '../../shared/models/catalog.model';

/**
 * Model màn hình của một dòng ngân hàng giá — spec màn 48. `code`, `name` là mã và tên của VẬT TƯ (cột *Mã*, *Tên nguyên vật
 * liệu*, sắp xếp được). `source` luôn `enterprise` và không hiện: màn không có *Nguồn dữ liệu*.
 */
export interface PriceItem extends CatalogRecord {
  /** Mã nhóm vật tư trên dây (`PESTICIDE`…); nhãn là khoá dịch `nongNghiep.priceBank.group.<mã>`. */
  readonly materialGroup: string;
  readonly materialId: string;
  /** Mã phân loại của vật tư; `null` ở giống (hiện "—"). */
  readonly materialClass: string | null;
  /** Mã đơn vị tính của vật tư. */
  readonly unit: string | null;
  /** Doanh nghiệp vật tư đầu vào; `null` ở giống, hoạt chất, thiết bị (NHG-BR-07: hiện "—"). */
  readonly supplierName: string | null;
  readonly materialIsActive: boolean;
  /** `true` khi vật tư gốc đã ngừng hay đã xoá — cột tên kèm thẻ "Vật tư đã ngừng" (NHG-AC-03.5). */
  readonly materialInactive: boolean;
  /** Số nguyên đồng, không âm (NHG-BR-03). */
  readonly unitPrice: number;
  readonly note: string | null;
}

/** Trần độ dài khởi điểm (`NHG-BR` §5): ghi chú 500 ký tự. */
export const PRICE_ITEM_MAX = { note: 500 } as const;
