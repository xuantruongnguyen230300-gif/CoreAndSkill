import type { DocumentAttachment } from '../../shared/models/document-attachment.model';
import type { GeneratedDocument, StockItemType } from '../../shared/stock/models/stock.model';

/** `IN_PROGRESS` Đang kiểm kê · `BALANCED` Đã cân bằng (card `material-stocktakes.md` §0). */
export type StocktakeStatus = 'counting' | 'balanced';

export interface StocktakeLine {
  readonly id: string;
  readonly lineNo: number;
  readonly itemType: StockItemType;
  readonly itemId: string;
  readonly itemCode: string;
  readonly itemName: string;
  readonly baseUnit: string;
  readonly lotNo: string | null;
  readonly expiryDate: string | null;
  readonly seasonId: string | null;
  /** Phân loại sản phẩm (kho nông sản): đếm riêng từng phân loại (`NSKK-AC-01.4`). */
  readonly gradeId: string | null;
  readonly gradeName: string | null;
  readonly gradeParentName: string | null;
  readonly bookQuantity: number;
  readonly actualQuantity: number;
  readonly difference: number;
  readonly reason: string | null;
}

/** Đợt kiểm kê — model màn hình (card §1). Danh sách không mang `lines`, `generatedDocuments`. */
export interface Stocktake {
  readonly id: string;
  readonly docNo: string;
  readonly name: string;
  readonly warehouseId: string;
  readonly warehouseCode: string;
  readonly warehouseName: string;
  readonly stocktakeAt: string;
  readonly note: string | null;
  readonly status: StocktakeStatus;
  readonly lineCount: number;
  readonly balancedAt: string | null;
  readonly balancedBy: string | null;
  readonly createdAt: string | null;
  readonly createdBy: string | null;
  readonly updatedAt: string | null;
  readonly updatedBy: string | null;
  readonly version: string;
  /** Người phụ trách hiện tại của kho kiểm kê (kho nông sản). */
  readonly responsibleUserName: string | null;
  readonly lines: readonly StocktakeLine[];
  readonly generatedDocuments: readonly GeneratedDocument[];
  /** Tệp đính kèm (chỉ chi tiết; card `document-attachments.md` §4). */
  readonly attachments: readonly DocumentAttachment[];
}

/** Một dòng tồn sổ sách của kho (`GET book-data`, card §4). */
export interface BookRow {
  readonly itemType: StockItemType;
  readonly itemId: string;
  readonly itemCode: string;
  readonly itemName: string;
  readonly baseUnit: string;
  readonly lotNo: string | null;
  readonly expiryDate: string | null;
  readonly seasonId: string | null;
  readonly gradeId: string | null;
  readonly gradeName: string | null;
  readonly gradeParentName: string | null;
  readonly bookQuantity: number;
}

export interface StocktakeBalanceResult {
  readonly id: string;
  readonly docNo: string;
  readonly lineCount: number;
  readonly generatedDocuments: readonly GeneratedDocument[];
}

/** Trần độ dài khởi điểm (card §1, §5). */
export const STOCKTAKE_MAX = { name: 200, note: 1000, reason: 200 } as const;

/** Từ bấy nhiêu dòng bảng nhập phân trang cục bộ (spec màn 64, mục 4). */
export const STOCKTAKE_PAGE_FROM = 100;

/** Mã lỗi kiểm kê (card; câu ở `loi.<mã>`). */
export const STOCKTAKE_ERROR = {
  notFound: 'NONGNGHIEP.STOCKTAKE.NOT_FOUND',
  activeExists: 'NONGNGHIEP.STOCKTAKE.ACTIVE_EXISTS',
  alreadyBalanced: 'NONGNGHIEP.STOCKTAKE.ALREADY_BALANCED',
  staleBook: 'NONGNGHIEP.STOCKTAKE.STALE_BOOK',
  reasonRequired: 'NONGNGHIEP.STOCKTAKE.REASON_REQUIRED',
} as const;
