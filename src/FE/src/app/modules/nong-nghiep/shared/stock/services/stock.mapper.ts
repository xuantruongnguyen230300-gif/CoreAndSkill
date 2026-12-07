import { parseDecimal } from '../../models/production-numbers';
import { mapDocumentAttachments } from '../../services/document-attachment.mapper';
import type {
  GeneratedDocumentDto,
  StockBalanceDto,
  StockDocumentDto,
  StockDocumentPayload,
  StockLineDto,
  StockLinePayload,
  StockPostResultDto,
  WarehouseConfigDto,
  WarehouseDto,
} from '../models/stock.dto';
import {
  AGRI_ITEM_TYPE,
  type GeneratedDocument,
  STOCK_ITEM_TYPES,
  type StockBalance,
  type StockConfig,
  type StockDocStatus,
  type StockDocument,
  type StockItemType,
  type StockLine,
  type StockPostResult,
  type WarehouseChoice,
  splitItemKey,
} from '../models/stock.model';

export const asItemType = (v: string): StockItemType =>
  v === AGRI_ITEM_TYPE || (STOCK_ITEM_TYPES as readonly string[]).includes(v)
    ? (v as StockItemType)
    : 'FERTILIZER';

export function mapStockLine(dto: StockLineDto): StockLine {
  return {
    id: dto.id,
    lineNo: dto.lineNo,
    warehouseId: dto.warehouseId,
    warehouseName: dto.warehouseName,
    counterWarehouseId: dto.counterWarehouseId ?? null,
    counterWarehouseName: dto.counterWarehouseName ?? null,
    itemType: asItemType(dto.itemType),
    itemId: dto.itemId,
    itemCode: dto.itemCode,
    itemName: dto.itemName,
    baseUnit: dto.baseUnit,
    unit: dto.unit ?? dto.baseUnit,
    quantity: dto.quantity,
    lotNo: dto.lotNo,
    expiryDate: dto.expiryDate,
    seasonId: dto.seasonId,
    gradeId: dto.gradeId ?? null,
    gradeName: dto.gradeName ?? null,
    gradeParentName: dto.gradeParentName ?? null,
    reason: dto.reason ?? null,
    available: dto.available ?? null,
  };
}

const mapGenerated = (dto: GeneratedDocumentDto): GeneratedDocument => ({
  id: dto.id,
  docType: dto.docType,
  docNo: dto.docNo,
  status: dto.status ?? null,
});

export function mapStockDocument(dto: StockDocumentDto): StockDocument {
  const status: StockDocStatus =
    dto.status === 'POSTED'
      ? 'posted'
      : dto.status === 'PENDING_RECEIPT'
        ? 'pendingReceipt'
        : dto.status === 'REJECTED'
          ? 'rejected'
          : 'draft';
  return {
    id: dto.id,
    docType: dto.docType,
    businessType: dto.businessType,
    status,
    docNo: dto.docNo,
    docDate: dto.docDate,
    note: dto.note,
    isSystemGenerated: dto.isSystemGenerated,
    sourceDocumentId: dto.sourceDocumentId,
    sourceDocNo: dto.sourceDocNo,
    originType: dto.originType,
    originId: dto.originId,
    recipientType: dto.recipientType,
    recipientId: dto.recipientId,
    recipientName: dto.recipientName,
    lineCount: dto.lineCount,
    postedAt: dto.postedAt,
    postedBy: dto.postedBy,
    createdAt: dto.createdAt,
    createdBy: dto.createdBy,
    updatedAt: dto.updatedAt,
    updatedBy: dto.updatedBy,
    version: dto.version,
    lines: (dto.lines ?? []).map(mapStockLine),
    generatedDocuments: (dto.generatedDocuments ?? []).map(mapGenerated),
    warehouseId: dto.warehouseId ?? null,
    warehouseName: dto.warehouseName ?? null,
    fiscalYear: null,
    sourceParty: dto.sourceParty ?? null,
    rejectReason: dto.rejectReason ?? null,
    totalQuantity: dto.totalQuantity ?? null,
    totalUnit: dto.totalUnit ?? null,
    isReceiveResponsible: dto.isReceiveResponsible === true,
    warehouseResponsibleUserName: dto.warehouseResponsibleUserName ?? null,
    attachments: mapDocumentAttachments(dto.attachments),
  };
}

export function mapStockPostResult(dto: StockPostResultDto): StockPostResult {
  return {
    id: dto.id,
    docNo: dto.docNo,
    lineCount: dto.lineCount,
    generatedDocuments: (dto.generatedDocuments ?? []).map(mapGenerated),
  };
}

export function mapStockBalance(dto: StockBalanceDto): StockBalance {
  return {
    warehouseId: dto.warehouseId,
    itemType: asItemType(dto.itemType),
    itemId: dto.itemId,
    itemCode: dto.itemCode,
    itemName: dto.itemName,
    baseUnit: dto.baseUnit,
    lotNo: dto.lotNo,
    expiryDate: dto.expiryDate,
    expiringSoon: dto.isExpiringSoon,
    seasonId: dto.seasonId,
    gradeId: dto.gradeId ?? null,
    quantity: dto.quantity,
  };
}

export function mapStockConfig(dto: WarehouseConfigDto): StockConfig {
  return {
    trackByLot: dto.trackByLot,
    trackExpiry: dto.trackExpiry,
    expiryWarningDays: dto.expiryWarningDays,
    trackBySeason: dto.trackBySeason,
    trackByGrade: dto.trackByGrade === true,
    useGroupWarehouse: dto.useGroupWarehouse === true,
    allowNegativeStock: dto.allowNegativeStock,
    companyPhysical: dto.companyWarehouseType !== 'VIRTUAL',
    warehouseCodeAuto: dto.warehouseCodeMode !== 'MANUAL',
  };
}

export function mapWarehouseChoice(dto: WarehouseDto): WarehouseChoice {
  return {
    id: dto.id,
    code: dto.code,
    name: dto.name,
    active: dto.isActive,
    physical: dto.warehouseType === 'PHYSICAL',
  };
}

/** Giá trị một dòng của form chứng từ (control `quantity` giữ chữ để người dùng gõ dấu phẩy). */
export interface StockLineFormValue {
  readonly warehouseId: string | null;
  readonly counterWarehouseId: string | null;
  readonly itemKey: string | null;
  readonly lotNo: string;
  readonly expiryDate: string | null;
  readonly seasonId: string | null;
  readonly quantity: string;
  readonly reason: string;
  /** Phân loại sản phẩm (kho nông sản). */
  readonly gradeId?: string | null;
}

export interface StockFormValue {
  readonly businessType: string | null;
  readonly docDate: string | null;
  readonly recipientId: string | null;
  readonly note: string;
  readonly lines: readonly StockLineFormValue[];
  /** Kho nông sản: kho ở đầu phiếu nhập, xuất; nguồn nhập của phiếu nhập; phiếu thu mua nguồn. */
  readonly warehouseId?: string | null;
  readonly sourceParty?: string | null;
  readonly originId?: string | null;
  /** `id` của toàn bộ danh sách tệp; `undefined` là không gửi (`PUT` giữ nguyên danh sách) — `DocumentAttachmentsStore.field`. */
  readonly attachmentIds?: readonly string[];
}

/** Dòng ghi theo công tắc: ô của công tắc tắt KHÔNG gửi (card §0: máy chủ bỏ qua, lưu `null`). */
export interface StockPayloadMode {
  readonly kind: 'receipt' | 'issue' | 'transfer' | 'opening';
  readonly trackByLot: boolean;
  readonly trackExpiry: boolean;
  readonly trackBySeason: boolean;
  /** Loại nghiệp vụ buộc đối tượng nhận (`TO_GROUP`). */
  readonly recipientRequired: boolean;
  /** Phiếu `TO_HOUSEHOLD` sinh từ yêu cầu cấp phát: không gửi lại loại và đối tượng nhận. */
  readonly keepOrigin: boolean;
  /** Kho nông sản: kho ở đầu phiếu nhập, xuất (dòng không mang kho). */
  readonly headerWarehouse?: boolean;
  /** Công tắc Quản lý theo Phân loại sản phẩm bật: dòng gửi `gradeId`. */
  readonly trackByGrade?: boolean;
  /** `false` thì dòng không gửi `reason` (mặc định gửi; kho nông sản chỉ gửi ở xuất hủy). */
  readonly sendReason?: boolean;
  /** Phiếu nhập nông sản tạo tay: gửi `sourceParty`. */
  readonly sendSourceParty?: boolean;
}

export function toStockLinePayload(l: StockLineFormValue, mode: StockPayloadMode): StockLinePayload {
  const item = l.itemKey ? splitItemKey(l.itemKey) : { type: 'FERTILIZER' as const, id: '' };
  const lot = l.lotNo.trim();
  return {
    // Tồn đầu kỳ: kho ở đầu bản, dòng không mang kho.
    ...(mode.kind === 'opening' || mode.headerWarehouse === true
      ? {}
      : { warehouseId: l.warehouseId }),
    ...(mode.kind === 'transfer' ? { counterWarehouseId: l.counterWarehouseId } : {}),
    itemType: item.type,
    itemId: item.id,
    ...(mode.trackByLot ? { lotNo: lot === '' ? null : lot } : {}),
    ...(mode.trackExpiry && (mode.kind === 'receipt' || mode.kind === 'opening')
      ? { expiryDate: l.expiryDate }
      : {}),
    ...(mode.trackBySeason ? { seasonId: l.seasonId } : {}),
    ...(mode.trackByGrade === true ? { gradeId: l.gradeId ?? null } : {}),
    quantity: parseDecimal(l.quantity) ?? 0,
    ...(mode.sendReason !== false && l.reason.trim() !== '' ? { reason: l.reason.trim() } : {}),
  };
}

export function toStockPayload(
  v: StockFormValue,
  mode: StockPayloadMode,
  version?: string,
): StockDocumentPayload {
  const note = v.note.trim();
  return {
    ...(v.businessType !== null && !mode.keepOrigin ? { businessType: v.businessType } : {}),
    docDate: v.docDate ?? '',
    note: note === '' ? null : note,
    ...(mode.recipientRequired && v.recipientId
      ? { recipientType: 'PRODUCTION_GROUP', recipientId: v.recipientId }
      : {}),
    ...(mode.headerWarehouse === true && v.warehouseId ? { warehouseId: v.warehouseId } : {}),
    ...(mode.sendSourceParty === true && v.sourceParty ? { sourceParty: v.sourceParty } : {}),
    ...(v.originId ? { originType: 'PURCHASE_ORDER', originId: v.originId } : {}),
    lines: v.lines.map((l) => toStockLinePayload(l, mode)),
    ...(v.attachmentIds === undefined ? {} : { attachmentIds: v.attachmentIds }),
    ...(version === undefined ? {} : { version }),
  };
}

/** Thân Khai báo, Lưu nháp tồn đầu kỳ (card `material-opening-stocks.md` §4, §5): kho và năm chỉ gửi khi Thêm (khoá sau khi tạo). */
export interface OpeningStockPayload {
  readonly warehouseId?: string;
  readonly fiscalYear?: number;
  readonly note: string | null;
  readonly lines: readonly StockLinePayload[];
  readonly attachmentIds?: readonly string[];
  readonly version?: string;
}

export function toOpeningPayload(
  v: StockFormValue,
  mode: StockPayloadMode,
  create: { readonly warehouseId: string | null; readonly fiscalYear: string } | null,
  version?: string,
): OpeningStockPayload {
  const note = v.note.trim();
  return {
    ...(create === null
      ? {}
      : { warehouseId: create.warehouseId ?? '', fiscalYear: Number(create.fiscalYear) }),
    note: note === '' ? null : note,
    lines: v.lines.map((l) => toStockLinePayload(l, mode)),
    ...(v.attachmentIds === undefined ? {} : { attachmentIds: v.attachmentIds }),
    ...(version === undefined ? {} : { version }),
  };
}
