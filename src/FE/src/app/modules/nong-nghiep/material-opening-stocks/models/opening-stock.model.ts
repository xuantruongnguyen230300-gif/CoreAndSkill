import type { DocumentAttachment } from '../../shared/models/document-attachment.model';
import type { StockItemType } from '../../shared/stock/models/stock.model';

/** `INITIAL` Khai báo lần đầu · `CARRY_FORWARD` Chốt sổ năm tài chính (do kết chuyển sinh — card `material-opening-stocks.md` §0). */
export type OpeningOrigin = 'initial' | 'carryForward';

/** `DRAFT` Chưa chốt sổ · `CLOSED` Đã chốt sổ. */
export type OpeningStatus = 'draft' | 'closed';

export interface OpeningStockLine {
  readonly id: string;
  readonly lineNo: number;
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
  /** Phân loại sản phẩm (kho nông sản); `null` ở vật tư. */
  readonly gradeId: string | null;
  readonly gradeName: string | null;
  readonly gradeParentName: string | null;
}

/** Bản tồn đầu kỳ — model màn hình (card §1). Danh sách không mang `lines`. */
export interface OpeningStock {
  readonly id: string;
  readonly docNo: string;
  readonly warehouseId: string;
  readonly warehouseCode: string;
  readonly warehouseName: string;
  readonly responsibleUserName: string | null;
  readonly fiscalYear: number;
  readonly origin: OpeningOrigin;
  readonly status: OpeningStatus;
  readonly declaredAt: string;
  readonly closedAt: string | null;
  readonly closedBy: string | null;
  readonly note: string | null;
  readonly lineCount: number;
  readonly stockDocumentId: string | null;
  readonly createdAt: string | null;
  readonly createdBy: string | null;
  readonly updatedAt: string | null;
  readonly updatedBy: string | null;
  readonly version: string;
  readonly lines: readonly OpeningStockLine[];
  /** Tệp đính kèm (chỉ chi tiết; card `document-attachments.md` §4). */
  readonly attachments: readonly DocumentAttachment[];
}

export interface OpeningCloseResult {
  readonly id: string;
  readonly stockDocumentId: string | null;
  readonly lineCount: number;
}

/** Số liệu của khối *Trạng thái dữ liệu* của hộp Kết chuyển (card §7): do máy chủ đếm, không cộng ở trình duyệt. */
export interface CarryForwardPreview {
  readonly eligibleCount: number;
  readonly ineligibleCount: number;
  readonly alreadyClosedCount: number;
}

export type CarryOutcome = 'done' | 'alreadyDone' | 'failed';

export interface CarryForwardKho {
  readonly warehouseId: string;
  readonly warehouseCode: string;
  readonly outcome: CarryOutcome;
  readonly errorCode: string | null;
  readonly messageParams: Readonly<Record<string, string>> | null;
}

export interface CarryForwardResult {
  readonly doneCount: number;
  readonly alreadyDoneCount: number;
  readonly failedCount: number;
  readonly results: readonly CarryForwardKho[];
}

/** Mã lỗi tồn đầu kỳ (card; câu ở `loi.<mã>`). */
export const OPENING_ERROR = {
  notFound: 'NONGNGHIEP.OPENING_STOCK.NOT_FOUND',
  alreadyClosed: 'NONGNGHIEP.OPENING_STOCK.ALREADY_CLOSED',
  alreadyDeclared: 'NONGNGHIEP.OPENING_STOCK.ALREADY_DECLARED',
  warehouseHasActivity: 'NONGNGHIEP.OPENING_STOCK.WAREHOUSE_HAS_ACTIVITY',
  yearRange: 'NONGNGHIEP.OPENING_STOCK.YEAR_RANGE_INVALID',
  noEligible: 'NONGNGHIEP.OPENING_STOCK.NO_ELIGIBLE_WAREHOUSE',
} as const;
