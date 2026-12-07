import type { DocumentAttachmentDto } from '../../shared/models/document-attachment.dto';

/** Hình dạng TRÊN DÂY của phiếu thu mua — chỉ `services/` biết (card `purchase-orders.md` §1–§7). */
export interface SubProductDto {
  readonly id: string;
  readonly agriProductId: string;
  readonly agriProductName: string;
  readonly unit: string | null;
  readonly quantity: number;
  readonly unitPrice: number;
  readonly amount: number;
}

export interface PurchaseOrderDto {
  readonly id: string;
  readonly code: string;
  readonly name: string;
  /** `PLANNED` · `OTHER`. */
  readonly kind: string;
  /** `DRAFT` · `COMPLETED`. */
  readonly status: string;
  readonly seasonId: string;
  readonly seasonName: string;
  readonly productionGroupId: string;
  readonly productionGroupName: string;
  readonly householdId: string;
  readonly householdCode: string;
  readonly householdName: string;
  readonly householdPhone: string | null;
  readonly householdEmail: string | null;
  readonly householdAddress: string | null;
  readonly procurementPlanId: string | null;
  readonly procurementPlanName: string | null;
  readonly procurementPeriodId: string | null;
  readonly procurementPeriodName: string | null;
  readonly harvestRound: number;
  readonly plotId: string | null;
  readonly plotName: string | null;
  readonly agriProductId: string;
  readonly agriProductName: string;
  readonly unit: string | null;
  readonly quantity: number;
  readonly unitPrice: number;
  readonly totalAmount: number;
  readonly debtAmount: number;
  readonly paidAmount: number;
  readonly expiryDate: string;
  readonly purchaseDate: string;
  readonly completedDate: string | null;
  readonly completedAt: string | null;
  readonly qualityPassRate: number | null;
  readonly note: string | null;
  readonly createdAt: string | null;
  readonly createdBy: string | null;
  readonly updatedAt: string | null;
  readonly updatedBy: string | null;
  readonly version: string;
  /** Chỉ chi tiết. */
  readonly subProducts?: readonly SubProductDto[] | null;
  /** Chỉ chi tiết (card `document-attachments.md` §4). */
  readonly attachments?: readonly DocumentAttachmentDto[] | null;
}

export interface SubProductPayload {
  readonly agriProductId: string;
  readonly quantity: number;
  readonly unitPrice: number;
}

/** Thân `POST` (Lưu nháp) và `PUT` (có `version`) — card §5, §6. */
export interface PurchaseOrderPayload {
  readonly seasonId: string;
  readonly householdId: string;
  readonly procurementPlanId: string | null;
  readonly procurementPeriodId: string | null;
  readonly harvestRound: number;
  readonly plotId: string | null;
  readonly name: string;
  readonly quantity: number;
  readonly unitPrice: number;
  readonly debtAmount: number;
  readonly expiryDate: string;
  readonly qualityPassRate: number | null;
  readonly note: string | null;
  readonly subProducts: readonly SubProductPayload[];
  /** `id` của TOÀN BỘ danh sách tệp sau lần Lưu; vắng ở `PUT` là giữ nguyên (card `document-attachments.md` §3). */
  readonly attachmentIds?: readonly string[];
  readonly version?: string;
}

/** `GET …/counts` (card §3). */
export interface PurchaseOrderCountsDto {
  readonly planned: number;
  readonly other: number;
}
