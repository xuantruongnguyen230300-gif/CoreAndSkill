import type { DocumentAttachmentDto } from '../../shared/models/document-attachment.dto';
import type { StockLineDto } from '../../shared/stock/models/stock.dto';

/** Dòng của bản tồn đầu kỳ trên dây (card `material-opening-stocks.md` §1): không kho (kho ở đầu bản), không `reason`. */
export type OpeningLineDto = Omit<
  StockLineDto,
  'warehouseId' | 'warehouseCode' | 'warehouseName' | 'baseQuantity'
> & { readonly warehouseId?: string | null };

export interface OpeningStockDto {
  readonly id: string;
  readonly docNo: string;
  readonly warehouseId: string;
  readonly warehouseCode: string;
  readonly warehouseName: string;
  readonly responsibleUserId: string | null;
  readonly responsibleUserName: string | null;
  readonly fiscalYear: number;
  readonly origin: string;
  readonly status: string;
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
  readonly lines?: readonly OpeningLineDto[] | null;
  /** Chỉ chi tiết (card `document-attachments.md` §4). */
  readonly attachments?: readonly DocumentAttachmentDto[] | null;
}

export interface OpeningCloseResultDto {
  readonly id: string;
  readonly status: string;
  readonly stockDocumentId: string | null;
  readonly lineCount: number;
}

export interface CarryPreviewDto {
  readonly eligible: readonly { warehouseId: string; warehouseCode: string; warehouseName: string }[];
  readonly ineligibleCount: number;
  readonly alreadyClosedCount: number;
}

export interface CarryForwardResultDto {
  readonly doneCount: number;
  readonly alreadyDoneCount: number;
  readonly failedCount: number;
  readonly results: readonly {
    readonly warehouseId: string;
    readonly warehouseCode: string;
    readonly outcome: string;
    readonly errorCode: string | null;
    readonly messageParams: Readonly<Record<string, string>> | null;
  }[];
}
