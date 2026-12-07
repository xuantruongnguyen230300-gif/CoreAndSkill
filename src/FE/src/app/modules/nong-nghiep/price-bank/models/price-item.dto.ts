/**
 * Hình dạng trên dây của một dòng ngân hàng giá — card `price-bank.md` §0. KHÔNG mang `source`, `libraryKey` (không *Nguồn dữ
 * liệu*, không *Thêm từ hệ thống*); mã, tên, phân loại, đơn vị, doanh nghiệp là của VẬT TƯ (NHG-BR-04) và đọc ghép lúc truy
 * vấn. Nhóm vật tư là MÃ ASCII (`CROP_VARIETY`, `PESTICIDE`, `FERTILIZER`, `ACTIVE_INGREDIENT`, `EQUIPMENT`). Đơn giá là số
 * nguyên đồng. Chỉ `services/` được import tệp này (luật F10).
 */
export interface PriceItemDto {
  readonly id: string;
  readonly materialGroup: string;
  readonly materialId: string;
  readonly materialCode: string;
  readonly materialName: string;
  readonly materialClass: string | null;
  readonly unit: string | null;
  readonly supplierId?: string | null;
  readonly supplierCode?: string | null;
  readonly supplierName: string | null;
  /** Vật tư gốc còn *Hoạt động* (NHG-AC-03.5); `false` thì lưới kèm thẻ "Vật tư đã ngừng". */
  readonly materialIsActive: boolean;
  readonly unitPrice: number;
  readonly note: string | null;
  readonly isActive: boolean;
  readonly createdAt: string | null;
  readonly createdBy: string | null;
  readonly updatedAt: string | null;
  readonly updatedBy: string | null;
  readonly version: string;
}
