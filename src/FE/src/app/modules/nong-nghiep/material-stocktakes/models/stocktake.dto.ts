import type { DocumentAttachmentDto } from '../../shared/models/document-attachment.dto';

/** Hình dạng TRÊN DÂY của kiểm kê — chỉ `services/` biết (card `material-stocktakes.md` §1–§7). */
export interface StocktakeLineDto {
  readonly id: string;
  readonly lineNo: number;
  readonly itemType: string;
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
  readonly actualQuantity: number;
  readonly difference: number;
  readonly reason: string | null;
}

export interface StocktakeDto {
  readonly id: string;
  readonly docNo: string;
  readonly name: string;
  readonly warehouseId: string;
  readonly warehouseCode: string;
  readonly warehouseName: string;
  readonly stocktakeAt: string;
  readonly note: string | null;
  readonly status: string;
  readonly lineCount: number;
  readonly balancedAt: string | null;
  readonly balancedBy: string | null;
  readonly createdAt: string | null;
  readonly createdBy: string | null;
  readonly updatedAt: string | null;
  readonly updatedBy: string | null;
  readonly version: string;
  readonly responsibleUserName?: string | null;
  readonly lines?: readonly StocktakeLineDto[] | null;
  readonly generatedDocuments?: readonly { id: string; docType: string; docNo: string }[] | null;
  /** Chỉ chi tiết (card `document-attachments.md` §4). */
  readonly attachments?: readonly DocumentAttachmentDto[] | null;
}

export interface BookRowDto {
  readonly itemType: string;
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
}

export interface StocktakeBalanceDto {
  readonly id: string;
  readonly status: string;
  readonly generatedDocuments?: readonly { id: string; docType: string; docNo: string }[];
}
