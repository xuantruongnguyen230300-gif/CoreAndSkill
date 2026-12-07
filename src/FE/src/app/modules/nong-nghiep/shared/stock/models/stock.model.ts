import type { DocumentAttachment } from '../../models/document-attachment.model';
import type { NongNghiepResource } from '../../models/nong-nghiep-resources';

/** Bốn danh mục vật tư trồng trọt của ô Mặt hàng (khuôn `61-…` CT4; card `material-receipts.md` §0). */
export const STOCK_ITEM_TYPES = ['CROP_VARIETY', 'PESTICIDE', 'FERTILIZER', 'EQUIPMENT'] as const;
export type MaterialItemType = (typeof STOCK_ITEM_TYPES)[number];

/** Mặt hàng của kho nông sản là sản phẩm nông nghiệp (card `produce-receipts.md` §0: `itemType` luôn `AGRI_PRODUCT`). */
export const AGRI_ITEM_TYPE = 'AGRI_PRODUCT' as const;
export type StockItemType = MaterialItemType | typeof AGRI_ITEM_TYPE;

/** Tài nguyên danh mục cấp mặt hàng cho từng loại. */
export const STOCK_ITEM_SOURCES: Readonly<Record<StockItemType, NongNghiepResource>> = {
  AGRI_PRODUCT: 'agri-products',
  CROP_VARIETY: 'crop-varieties',
  PESTICIDE: 'pesticides',
  FERTILIZER: 'fertilizers',
  EQUIPMENT: 'equipment',
};

/** Loại hàng của chứng từ kho: lõi dùng chung hai loại (ADR-0180); mỗi loại có cấu hình, kho, mặt hàng riêng. */
export type StockKind = 'material' | 'produce';

/** Tài nguyên cấu hình kho và danh sách kho theo loại hàng (ô chọn của chứng từ, hộp kho của form). */
export const STOCK_KIND_RESOURCES: Readonly<
  Record<StockKind, { readonly config: NongNghiepResource; readonly warehouses: NongNghiepResource }>
> = {
  material: { config: 'material-warehouse-config', warehouses: 'material-warehouses' },
  produce: { config: 'produce-warehouse-config', warehouses: 'produce-warehouses' },
};

/** Trạng thái của chứng từ nhập, xuất, điều chuyển: `DRAFT` Khởi tạo, `POSTED` Đã ghi sổ (card §0). */
export type StockDocStatus = 'draft' | 'pendingReceipt' | 'posted' | 'rejected';

/** Dòng hàng của chứng từ — model màn hình. `unit` đã mặc định về đơn vị gốc. */
export interface StockLine {
  readonly id: string;
  readonly lineNo: number;
  readonly warehouseId: string | null;
  readonly warehouseName: string | null;
  readonly counterWarehouseId: string | null;
  readonly counterWarehouseName: string | null;
  readonly itemType: StockItemType;
  readonly itemId: string;
  readonly itemCode: string;
  readonly itemName: string;
  readonly baseUnit: string;
  readonly unit: string;
  readonly quantity: number;
  readonly lotNo: string | null;
  readonly expiryDate: string | null;
  readonly seasonId: string | null;
  /** Phân loại sản phẩm (kho nông sản): mục lá và tên mục cha để ghép "Loại 1 › Hạng A"; `null` khi công tắc tắt. */
  readonly gradeId: string | null;
  readonly gradeName: string | null;
  readonly gradeParentName: string | null;
  readonly reason: string | null;
  /** Tồn hiện có của (kho, mặt hàng, lô, mùa vụ) — chỉ ở chi tiết phiếu xuất, điều chuyển `DRAFT`. */
  readonly available: number | null;
}

export interface GeneratedDocument {
  readonly id: string;
  readonly docType: string;
  readonly docNo: string;
  /** Trạng thái chứng từ sinh kèm (kho nông sản: `POSTED`, `PENDING_RECEIPT`, `REJECTED`); vật tư không trả. */
  readonly status: string | null;
}

/** Chứng từ kho — model màn hình. Danh sách không mang `lines`. */
export interface StockDocument {
  readonly id: string;
  readonly docType: string;
  readonly businessType: string;
  readonly status: StockDocStatus;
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
  readonly lines: readonly StockLine[];
  readonly generatedDocuments: readonly GeneratedDocument[];
  /** Chỉ ở bản tồn đầu kỳ: kho và năm tài chính của bản (định danh). */
  readonly warehouseId: string | null;
  readonly warehouseName: string | null;
  readonly fiscalYear: number | null;
  /** Chỉ kho nông sản: nguồn nhập, lý do từ chối, tổng khối lượng, cờ người phụ trách kho nhận (card `produce-receipts.md` §1). */
  readonly sourceParty: string | null;
  readonly rejectReason: string | null;
  readonly totalQuantity: number | null;
  readonly totalUnit: string | null;
  readonly isReceiveResponsible: boolean;
  readonly warehouseResponsibleUserName: string | null;
  /** Tệp đính kèm (chỉ chi tiết); rỗng khi loại phiếu không có tệp hay phiếu do hệ thống sinh. */
  readonly attachments: readonly DocumentAttachment[];
}

export interface StockPostResult {
  readonly id: string;
  readonly docNo: string;
  readonly lineCount: number;
  readonly generatedDocuments: readonly GeneratedDocument[];
}

/** Một mặt hàng chọn được ở ô Mặt hàng (đã gộp bốn danh mục). `key` = `<loại>|<id>`. */
export interface StockItemChoice {
  readonly key: string;
  readonly type: StockItemType;
  readonly id: string;
  readonly code: string;
  readonly name: string;
  readonly unit: string;
  readonly materialClass: string | null;
  readonly active: boolean;
}

export const itemKey = (type: string, id: string): string => `${type}|${id}`;
export const splitItemKey = (key: string): { type: StockItemType; id: string } => {
  const i = key.indexOf('|');
  return { type: key.slice(0, i) as StockItemType, id: key.slice(i + 1) };
};

/** Cấu hình kho đọc cho phiếu: công tắc quyết ô nào hiện (CT4). */
export interface StockConfig {
  readonly trackByLot: boolean;
  readonly trackExpiry: boolean;
  readonly expiryWarningDays: number | null;
  readonly trackBySeason: boolean;
  /** Quản lý theo Phân loại sản phẩm (chỉ kho nông sản). */
  readonly trackByGrade: boolean;
  /** Sử dụng kho nhóm sản xuất (chỉ kho nông sản). */
  readonly useGroupWarehouse: boolean;
  readonly allowNegativeStock: boolean;
  /** Kho công ty là kho vật lý (ô địa chỉ, diện tích, sức chứa, người phụ trách bắt buộc — `VTKH-BR-05`). */
  readonly companyPhysical: boolean;
  /** Mã kho do máy chủ sinh (`AUTO`) — ô Mã kho không gõ được. */
  readonly warehouseCodeAuto: boolean;
}

/** Cấu hình khi chưa tải được: mọi công tắc tắt (mặc định `KHO-BR-18`). */
export const STOCK_CONFIG_OFF: StockConfig = {
  trackByLot: false,
  trackExpiry: false,
  expiryWarningDays: null,
  trackBySeason: false,
  trackByGrade: false,
  useGroupWarehouse: false,
  allowNegativeStock: false,
  companyPhysical: true,
  warehouseCodeAuto: true,
};

export interface WarehouseChoice {
  readonly id: string;
  readonly code: string;
  readonly name: string;
  readonly active: boolean;
  readonly physical: boolean;
}

/** Một dòng tồn của kho (ô chọn lô, cột Tồn kho, số sổ của kiểm kê). */
export interface StockBalance {
  readonly warehouseId: string;
  readonly itemType: StockItemType;
  readonly itemId: string;
  readonly itemCode: string;
  readonly itemName: string;
  readonly baseUnit: string;
  readonly lotNo: string | null;
  readonly expiryDate: string | null;
  readonly expiringSoon: boolean;
  readonly seasonId: string | null;
  readonly gradeId: string | null;
  readonly quantity: number;
}

/** Một mục lá của cây Phân loại sản phẩm ở ô chọn: nhãn là đường dẫn đầy đủ "Loại 1 › Hạng A". */
export interface GradeChoice {
  readonly id: string;
  readonly label: string;
  readonly active: boolean;
}

/** Điều kiện lập điều chuyển nông sản (card `produce-transfers.md` §1). */
export interface TransferAvailability {
  readonly companyPhysical: boolean;
  readonly activePhysicalCount: number;
  readonly minRequired: number;
  readonly available: boolean;
}

/** Phiếu thu mua hoàn thành làm chứng từ nguồn của phiếu nhập thu mua (card `produce-receipts.md` §8). */
export interface PurchaseSource {
  readonly id: string;
  readonly code: string;
  readonly name: string;
  readonly householdName: string | null;
  readonly expiryDate: string | null;
  readonly lines: readonly {
    readonly itemId: string;
    readonly itemCode: string;
    readonly itemName: string;
    readonly unit: string;
    readonly quantity: number;
    readonly receivedQuantity: number;
    readonly remainingQuantity: number;
  }[];
}

/** Trần độ dài khởi điểm (card `material-receipts.md` §1, §1.2). */
export const STOCK_MAX = { note: 1000, lotNo: 50, reason: 200 } as const;

/** Trần số chữ số lẻ của số lượng (card §1.1: `numeric(18,4)`). */
export const STOCK_QUANTITY_PLACES = 4;

/** Mã lỗi kho (card `material-receipts.md`; câu ở `loi.<mã>`). */
export const STOCK_ERROR = {
  docNotFound: 'NONGNGHIEP.STOCK_DOCUMENT.NOT_FOUND',
  alreadyPosted: 'NONGNGHIEP.STOCK_DOCUMENT.ALREADY_POSTED',
  systemGenerated: 'NONGNGHIEP.STOCK_DOCUMENT.SYSTEM_GENERATED',
  noLines: 'NONGNGHIEP.STOCK_DOCUMENT.NO_LINES',
  warehouseRequired: 'NONGNGHIEP.STOCK_DOCUMENT.WAREHOUSE_REQUIRED',
  warehouseRequiredStock: 'NONGNGHIEP.STOCK.WAREHOUSE_REQUIRED',
  insufficient: 'NONGNGHIEP.STOCK.INSUFFICIENT',
  periodClosed: 'NONGNGHIEP.STOCK.PERIOD_CLOSED',
  lotExpiryMismatch: 'NONGNGHIEP.STOCK.LOT_EXPIRY_MISMATCH',
  warehouseInactive: 'NONGNGHIEP.STOCK.WAREHOUSE_INACTIVE',
  receiveNotPending: 'NONGNGHIEP.STOCK_DOCUMENT.RECEIVE_NOT_PENDING',
  receiveNotAssigned: 'NONGNGHIEP.STOCK_DOCUMENT.RECEIVE_NOT_ASSIGNED',
  transferNotAvailable: 'NONGNGHIEP.STOCK_DOCUMENT.TRANSFER_NOT_AVAILABLE',
  sourceQuantityExceeded: 'NONGNGHIEP.STOCK_DOCUMENT.SOURCE_QUANTITY_EXCEEDED',
  itemInactive: 'NONGNGHIEP.STOCK.ITEM_INACTIVE',
  conflict: 'CORE.CONCURRENCY.CONFLICT',
} as const;

/** Mã lỗi "bị chặn" của Ghi sổ — hộp thông báo `warning` thay vì lỗi trong hộp xác nhận (khuôn `61-…` CT6). */
export const STOCK_BLOCKED_CODES: readonly string[] = [
  STOCK_ERROR.insufficient,
  STOCK_ERROR.periodClosed,
  STOCK_ERROR.lotExpiryMismatch,
  STOCK_ERROR.warehouseInactive,
  STOCK_ERROR.itemInactive,
  STOCK_ERROR.alreadyPosted,
  STOCK_ERROR.systemGenerated,
  STOCK_ERROR.noLines,
  STOCK_ERROR.warehouseRequired,
  STOCK_ERROR.warehouseRequiredStock,
  STOCK_ERROR.receiveNotPending,
  STOCK_ERROR.receiveNotAssigned,
  STOCK_ERROR.transferNotAvailable,
  STOCK_ERROR.sourceQuantityExceeded,
];
