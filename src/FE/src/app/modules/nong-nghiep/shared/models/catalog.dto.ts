/**
 * Hình dạng trên dây của phần chung mọi dòng danh mục — card `catalog.md` §0: phần tử `items` của danh sách và `data` của
 * chi tiết mang các field này, field riêng của tài nguyên nối vào cùng object. Chỉ `services/` được import tệp này (luật F10).
 */
export type CatalogSourceDto = 'ENTERPRISE' | 'INHERITED';

export interface CatalogRecordDto {
  readonly id: string;
  readonly code: string;
  readonly name: string;
  /** `true` — *Hoạt động*, `false` — *Ngừng hoạt động* (`CH-BR-02`). */
  readonly isActive: boolean;
  readonly source: CatalogSourceDto;
  readonly libraryKey: string | null;
  readonly createdAt: string | null;
  readonly createdBy: string | null;
  readonly updatedAt: string | null;
  readonly updatedBy: string | null;
  readonly version: string;
}

/**
 * Một dòng của danh mục cha dùng làm nguồn cho ô chọn (nhóm, loài) — đọc từ chính endpoint danh sách của tài nguyên cha
 * (card `catalog.md` §1, ghi chú *Ô chọn của form tài nguyên con*). Chỉ có `cropGroupId` ở danh sách loài.
 */
export interface CatalogParentDto {
  readonly id: string;
  readonly code: string;
  readonly name: string;
  readonly isActive: boolean;
  readonly cropGroupId?: string;
  /** Chỉ ở tác nhân gây bệnh (card `pathogens`). */
  readonly pathogenGroup?: string;
  /** Vật tư làm nguồn cho ngân hàng giá: phân loại ở mỗi tài nguyên một tên (`materialClass` hoạt chất, `class` thuốc, phân bón, `equipmentClass` thiết bị). */
  readonly materialClass?: string | null;
  readonly class?: string | null;
  readonly equipmentClass?: string | null;
  readonly unit?: string | null;
  readonly supplierName?: string | null;
  /** Đơn vị cơ sở — chỉ ở loài cây trồng (card `crop-species.md`): quy trình hiện lại ở ô chỉ đọc. */
  readonly baseUnit?: string | null;
}

/** Một dòng giá làm nguồn cho phép loại trừ: vật tư nào đã có giá (card `price-bank` §1). */
export interface CatalogPricedDto {
  readonly materialId: string;
}
