import type { StockDocument } from '../../shared/stock/models/stock.model';
import { mapDocumentAttachments } from '../../shared/services/document-attachment.mapper';
import { asItemType } from '../../shared/stock/services/stock.mapper';
import type {
  CarryForwardResultDto,
  CarryPreviewDto,
  OpeningCloseResultDto,
  OpeningLineDto,
  OpeningStockDto,
} from '../models/opening-stock.dto';
import type {
  CarryForwardPreview,
  CarryForwardResult,
  CarryOutcome,
  OpeningCloseResult,
  OpeningStock,
  OpeningStockLine,
} from '../models/opening-stock.model';

function mapLine(dto: OpeningLineDto): OpeningStockLine {
  return {
    id: dto.id,
    lineNo: dto.lineNo,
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
  };
}

export function mapOpeningStock(dto: OpeningStockDto): OpeningStock {
  return {
    id: dto.id,
    docNo: dto.docNo,
    warehouseId: dto.warehouseId,
    warehouseCode: dto.warehouseCode,
    warehouseName: dto.warehouseName,
    responsibleUserName: dto.responsibleUserName,
    fiscalYear: dto.fiscalYear,
    origin: dto.origin === 'CARRY_FORWARD' ? 'carryForward' : 'initial',
    status: dto.status === 'CLOSED' ? 'closed' : 'draft',
    declaredAt: dto.declaredAt,
    closedAt: dto.closedAt,
    closedBy: dto.closedBy,
    note: dto.note,
    lineCount: dto.lineCount,
    stockDocumentId: dto.stockDocumentId,
    createdAt: dto.createdAt,
    createdBy: dto.createdBy,
    updatedAt: dto.updatedAt,
    updatedBy: dto.updatedBy,
    version: dto.version,
    lines: (dto.lines ?? []).map(mapLine),
    attachments: mapDocumentAttachments(dto.attachments),
  };
}

export function mapOpeningCloseResult(dto: OpeningCloseResultDto): OpeningCloseResult {
  return { id: dto.id, stockDocumentId: dto.stockDocumentId, lineCount: dto.lineCount };
}

/**
 * Bản tồn đầu kỳ → mô hình chứng từ kho để dùng lại trang Thêm/Sửa/xem chung (spec màn 63: "một biến thể của phiếu chứng từ kho").
 * Ngày chứng từ là ngày khai báo; `Chốt sổ năm tài chính` do hệ thống sinh nên khoá như phiếu hệ thống sinh; phiếu nhập sinh khi
 * chốt hiện ở khối *Chứng từ sinh ra*.
 */
export function openingToDocument(o: OpeningStock): StockDocument {
  const carry = o.origin === 'carryForward';
  return {
    id: o.id,
    docType: 'OPENING',
    businessType: carry ? 'CARRY_FORWARD' : 'INITIAL',
    status: o.status === 'closed' ? 'posted' : 'draft',
    docNo: o.docNo,
    docDate: o.declaredAt.slice(0, 10),
    note: o.note,
    isSystemGenerated: carry,
    sourceDocumentId: null,
    sourceDocNo: null,
    originType: null,
    originId: null,
    recipientType: null,
    recipientId: null,
    recipientName: null,
    lineCount: o.lineCount,
    postedAt: o.closedAt,
    postedBy: o.closedBy,
    createdAt: o.createdAt,
    createdBy: o.createdBy,
    updatedAt: o.updatedAt,
    updatedBy: o.updatedBy,
    version: o.version,
    warehouseId: o.warehouseId,
    warehouseName: `${o.warehouseCode} · ${o.warehouseName}`,
    fiscalYear: o.fiscalYear,
    sourceParty: null,
    rejectReason: null,
    totalQuantity: null,
    totalUnit: null,
    isReceiveResponsible: false,
    warehouseResponsibleUserName: o.responsibleUserName,
    attachments: o.attachments,
    lines: o.lines.map((l) => ({
      id: l.id,
      lineNo: l.lineNo,
      warehouseId: o.warehouseId,
      warehouseName: o.warehouseName,
      counterWarehouseId: null,
      counterWarehouseName: null,
      itemType: l.itemType,
      itemId: l.itemId,
      itemCode: l.itemCode,
      itemName: l.itemName,
      baseUnit: l.baseUnit,
      unit: l.unit,
      quantity: l.quantity,
      lotNo: l.lotNo,
      expiryDate: l.expiryDate,
      seasonId: l.seasonId,
      gradeId: l.gradeId,
      gradeName: l.gradeName,
      gradeParentName: l.gradeParentName,
      reason: null,
      available: null,
    })),
    generatedDocuments:
      o.stockDocumentId === null
        ? []
        : [{ id: o.stockDocumentId, docType: 'RECEIPT', docNo: o.docNo, status: null }],
  };
}

export function mapCarryPreview(dto: CarryPreviewDto): CarryForwardPreview {
  return {
    eligibleCount: dto.eligible.length,
    ineligibleCount: dto.ineligibleCount,
    alreadyClosedCount: dto.alreadyClosedCount,
  };
}

const OUTCOME: Readonly<Record<string, CarryOutcome>> = {
  DONE: 'done',
  ALREADY_DONE: 'alreadyDone',
  FAILED: 'failed',
};

export function mapCarryResult(dto: CarryForwardResultDto): CarryForwardResult {
  return {
    doneCount: dto.doneCount,
    alreadyDoneCount: dto.alreadyDoneCount,
    failedCount: dto.failedCount,
    results: dto.results.map((r) => ({
      warehouseId: r.warehouseId,
      warehouseCode: r.warehouseCode,
      outcome: OUTCOME[r.outcome] ?? 'failed',
      errorCode: r.errorCode,
      messageParams: r.messageParams,
    })),
  };
}
