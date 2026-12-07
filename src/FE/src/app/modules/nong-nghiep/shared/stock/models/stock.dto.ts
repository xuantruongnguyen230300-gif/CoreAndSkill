import type { DocumentAttachmentDto } from '../../models/document-attachment.dto';

/**
 * Hình dạng TRÊN DÂY của chứng từ kho vật tư — chỉ `services/` biết (ranh giới DTO ↔ model). Theo card
 * `material-receipts.md` §1 (khuôn dùng chung), `material-warehouse-config.md`, `material-warehouses.md` §7.
 */
export interface StockLineDto {
  readonly id: string;
  readonly lineNo: number;
  readonly warehouseId: string | null;
  readonly warehouseCode: string | null;
  readonly warehouseName: string | null;
  readonly counterWarehouseId?: string | null;
  readonly counterWarehouseCode?: string | null;
  readonly counterWarehouseName?: string | null;
  readonly itemType: string;
  readonly itemId: string;
  readonly itemCode: string;
  readonly itemName: string;
  readonly baseUnit: string;
  readonly unit: string | null;
  readonly quantity: number;
  readonly baseQuantity?: number;
  readonly lotNo: string | null;
  readonly expiryDate: string | null;
  readonly seasonId: string | null;
  readonly gradeId?: string | null;
  readonly gradeName?: string | null;
  readonly gradeParentName?: string | null;
  readonly reason?: string | null;
  readonly available?: number | null;
}

export interface GeneratedDocumentDto {
  readonly id: string;
  readonly docType: string;
  readonly docNo: string;
  readonly status?: string | null;
}

export interface StockDocumentDto {
  readonly id: string;
  readonly itemKind: string;
  readonly docType: string;
  readonly businessType: string;
  readonly status: string;
  readonly docNo: string;
  readonly docDate: string;
  readonly note: string | null;
  readonly isSystemGenerated: boolean;
  readonly sourceDocumentId: string | null;
  readonly sourceDocNo: string | null;
  readonly originType: string | null;
  readonly originId: string | null;
  readonly recipientType: string | null;
  readonly recipientId: string | null;
  readonly recipientName: string | null;
  readonly lineCount: number;
  readonly postedAt: string | null;
  readonly postedBy: string | null;
  readonly createdAt: string | null;
  readonly createdBy: string | null;
  readonly updatedAt: string | null;
  readonly updatedBy: string | null;
  readonly version: string;
  readonly lines?: readonly StockLineDto[] | null;
  readonly generatedDocuments?: readonly GeneratedDocumentDto[] | null;
  /** Chỉ kho nông sản (card `produce-receipts.md` §1). */
  readonly warehouseId?: string | null;
  readonly warehouseName?: string | null;
  readonly warehouseResponsibleUserName?: string | null;
  readonly isReceiveResponsible?: boolean;
  readonly sourceParty?: string | null;
  readonly rejectReason?: string | null;
  readonly totalQuantity?: number | null;
  readonly totalUnit?: string | null;
  /** Chỉ chi tiết `GET {id}` (card `document-attachments.md` §4); phiếu do hệ thống sinh luôn rỗng. */
  readonly attachments?: readonly DocumentAttachmentDto[] | null;
}

/** Dòng ghi — `lines[]` của thân Lưu (card §1.2). Ô công tắc tắt thì không gửi (`undefined`). */
export interface StockLinePayload {
  readonly warehouseId?: string | null;
  readonly counterWarehouseId?: string | null;
  readonly itemType: string;
  readonly itemId: string;
  readonly lotNo?: string | null;
  readonly expiryDate?: string | null;
  readonly seasonId?: string | null;
  readonly gradeId?: string | null;
  readonly quantity: number;
  readonly unit?: string | null;
  readonly reason?: string | null;
}

export interface StockDocumentPayload {
  readonly businessType?: string;
  readonly docDate: string;
  readonly note: string | null;
  readonly recipientType?: string;
  readonly recipientId?: string;
  /** Kho nông sản: kho ở đầu phiếu (mặc định cho mọi dòng), nguồn nhập, chứng từ nguồn thu mua. */
  readonly warehouseId?: string;
  readonly sourceParty?: string;
  readonly originType?: string;
  readonly originId?: string;
  readonly lines: readonly StockLinePayload[];
  /** `id` của TOÀN BỘ danh sách tệp sau lần Lưu; vắng ở `PUT` là giữ nguyên (card `document-attachments.md` §3). */
  readonly attachmentIds?: readonly string[];
  readonly version?: string;
}

export interface StockPostResultDto {
  readonly id: string;
  readonly docNo: string;
  readonly lineCount: number;
  readonly postedAt: string;
  readonly generatedDocuments?: readonly GeneratedDocumentDto[];
}

export interface WarehouseConfigNumberingItemDto {
  readonly docType: string;
  readonly displayName: string;
  readonly prefix: string;
  readonly preview?: string | null;
}

export interface WarehouseConfigNumberingDto {
  readonly resetEnabled: boolean;
  readonly resetPeriod: string | null;
  readonly cycleSeparator: string | null;
  readonly yearFormat: string | null;
  readonly separator: string;
  readonly digits: number;
  readonly maxLength: number;
  readonly items: readonly WarehouseConfigNumberingItemDto[];
}

export interface WarehouseConfigDto {
  readonly itemKind: string;
  readonly companyWarehouseType: string;
  readonly groupWarehouseType: string;
  readonly householdWarehouseType: string;
  readonly warehouseCodeMode: string;
  readonly warehouseCodePrefix: string | null;
  readonly warehouseCodeSeparator: string;
  readonly warehouseCodeDigits: number;
  readonly warehouseCodeMaxLength: number;
  readonly warehouseCodePreview?: string | null;
  readonly fiscalYearStartMonth: number;
  readonly fiscalYearStartDay: number;
  readonly allowNegativeStock: boolean;
  readonly trackByLot: boolean;
  readonly allowNegativeByLot: boolean;
  readonly trackExpiry: boolean;
  readonly expiryWarningDays: number | null;
  readonly trackBySeason: boolean;
  readonly allowNegativeBySeason: boolean;
  readonly trackByGrade?: boolean;
  readonly useGroupWarehouse?: boolean;
  readonly numbering: WarehouseConfigNumberingDto;
  readonly lockedSwitches: readonly string[];
  readonly version: string;
  readonly updatedAt?: string | null;
  readonly updatedBy?: string | null;
}

export interface StockBalanceDto {
  readonly warehouseId: string;
  readonly itemType: string;
  readonly itemId: string;
  readonly itemCode: string;
  readonly itemName: string;
  readonly baseUnit: string;
  readonly lotNo: string | null;
  readonly expiryDate: string | null;
  readonly isExpiringSoon: boolean;
  readonly seasonId: string | null;
  readonly gradeId?: string | null;
  readonly gradeName?: string | null;
  readonly gradeParentName?: string | null;
  readonly quantity: number;
}

export interface WarehouseAddressDto {
  readonly provinceCode: string | null;
  readonly provinceName: string | null;
  readonly wardCode: string | null;
  readonly wardName: string | null;
  readonly detail: string | null;
  readonly inCatalog?: boolean;
}

export interface WarehouseDto {
  readonly id: string;
  readonly itemKind: string;
  readonly code: string;
  readonly name: string;
  readonly warehouseType: string;
  readonly productionGroupId: string | null;
  readonly productionGroupName: string | null;
  readonly address: WarehouseAddressDto | null;
  readonly responsibleUserId: string | null;
  readonly responsibleUserName: string | null;
  readonly areaM2: number | null;
  readonly capacityTons: number | null;
  readonly description: string | null;
  readonly isActive: boolean;
  readonly hasStock: boolean;
  readonly createdAt: string | null;
  readonly createdBy: string | null;
  readonly updatedAt: string | null;
  readonly updatedBy: string | null;
  readonly version: string;
}
