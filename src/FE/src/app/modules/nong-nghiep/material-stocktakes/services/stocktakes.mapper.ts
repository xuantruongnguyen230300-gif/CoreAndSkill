import { parseDecimal } from '../../shared/models/production-numbers';
import { mapDocumentAttachments } from '../../shared/services/document-attachment.mapper';
import type { StockItemType } from '../../shared/stock/models/stock.model';
import { asItemType } from '../../shared/stock/services/stock.mapper';
import type {
  BookRowDto,
  StocktakeBalanceDto,
  StocktakeDto,
  StocktakeLineDto,
} from '../models/stocktake.dto';
import type {
  BookRow,
  Stocktake,
  StocktakeBalanceResult,
  StocktakeLine,
} from '../models/stocktake.model';

const mapLine = (dto: StocktakeLineDto): StocktakeLine => ({
  id: dto.id,
  lineNo: dto.lineNo,
  itemType: asItemType(dto.itemType),
  itemId: dto.itemId,
  itemCode: dto.itemCode,
  itemName: dto.itemName,
  baseUnit: dto.baseUnit,
  lotNo: dto.lotNo,
  expiryDate: dto.expiryDate,
  seasonId: dto.seasonId,
  gradeId: dto.gradeId ?? null,
  gradeName: dto.gradeName ?? null,
  gradeParentName: dto.gradeParentName ?? null,
  bookQuantity: dto.bookQuantity,
  actualQuantity: dto.actualQuantity,
  difference: dto.difference,
  reason: dto.reason,
});

export function mapStocktake(dto: StocktakeDto): Stocktake {
  return {
    id: dto.id,
    docNo: dto.docNo,
    name: dto.name,
    warehouseId: dto.warehouseId,
    warehouseCode: dto.warehouseCode,
    warehouseName: dto.warehouseName,
    stocktakeAt: dto.stocktakeAt,
    note: dto.note,
    status: dto.status === 'BALANCED' ? 'balanced' : 'counting',
    lineCount: dto.lineCount,
    balancedAt: dto.balancedAt,
    balancedBy: dto.balancedBy,
    createdAt: dto.createdAt,
    createdBy: dto.createdBy,
    updatedAt: dto.updatedAt,
    updatedBy: dto.updatedBy,
    version: dto.version,
    responsibleUserName: dto.responsibleUserName ?? null,
    lines: (dto.lines ?? []).map(mapLine),
    generatedDocuments: (dto.generatedDocuments ?? []).map((g) => ({
      id: g.id,
      docType: g.docType,
      docNo: g.docNo,
      status: null,
    })),
    attachments: mapDocumentAttachments(dto.attachments),
  };
}

export function mapBookRow(dto: BookRowDto): BookRow {
  return {
    itemType: asItemType(dto.itemType),
    itemId: dto.itemId,
    itemCode: dto.itemCode,
    itemName: dto.itemName,
    baseUnit: dto.baseUnit,
    lotNo: dto.lotNo,
    expiryDate: dto.expiryDate,
    seasonId: dto.seasonId,
    gradeId: dto.gradeId ?? null,
    gradeName: dto.gradeName ?? null,
    gradeParentName: dto.gradeParentName ?? null,
    bookQuantity: dto.bookQuantity,
  };
}

export function mapBalanceResult(dto: StocktakeBalanceDto, docNo: string): StocktakeBalanceResult {
  return {
    id: dto.id,
    docNo,
    lineCount: 0,
    generatedDocuments: (dto.generatedDocuments ?? []).map((g) => ({
      id: g.id,
      docType: g.docType,
      docNo: g.docNo,
      status: null,
    })),
  };
}

/** Một dòng của bảng nhập: sổ sách cộng số đã nhập; `extra` là dòng người dùng thêm cho mặt hàng chưa có tồn. */
export interface StocktakeRowValue {
  readonly itemType: StockItemType;
  readonly itemId: string;
  readonly itemCode: string;
  readonly itemName: string;
  readonly baseUnit: string;
  readonly lotNo: string | null;
  readonly expiryDate: string | null;
  readonly seasonId: string | null;
  readonly gradeId?: string | null;
  readonly gradeName?: string | null;
  readonly gradeParentName?: string | null;
  readonly bookQuantity: number;
  readonly actual: string;
  readonly reason: string;
}

export interface StocktakeFormValue {
  readonly warehouseId: string | null;
  readonly name: string;
  readonly takenAt: string | null;
  readonly note: string;
  readonly rows: readonly StocktakeRowValue[];
}

/** Ngày chọn → thời gian ISO (giờ Việt Nam) của `stocktakeAt` (card §5). */
export function toStocktakeAt(date: string | null): string {
  return `${date ?? ''}T00:00:00+07:00`;
}

export function toStocktakePayload(
  v: StocktakeFormValue,
  opts: {
    readonly create: boolean;
    readonly version?: string;
    /** Danh sách `id` tệp sau lần Lưu; `undefined` là không gửi (`PUT` giữ nguyên) — `DocumentAttachmentsStore.field`. */
    readonly attachmentIds?: readonly string[];
  },
): Record<string, unknown> {
  const note = v.note.trim();
  return {
    ...(opts.create ? { warehouseId: v.warehouseId } : {}),
    name: v.name.trim(),
    stocktakeAt: toStocktakeAt(v.takenAt),
    note: note === '' ? null : note,
    lines: v.rows.map((r) => ({
      itemType: r.itemType,
      itemId: r.itemId,
      lotNo: r.lotNo,
      seasonId: r.seasonId,
      ...(r.gradeId ? { gradeId: r.gradeId } : {}),
      bookQuantity: r.bookQuantity,
      actualQuantity: parseDecimal(r.actual) ?? 0,
      ...(r.reason.trim() !== '' ? { reason: r.reason.trim() } : {}),
    })),
    ...(opts.attachmentIds === undefined ? {} : { attachmentIds: opts.attachmentIds }),
    ...(opts.version === undefined ? {} : { version: opts.version }),
  };
}
