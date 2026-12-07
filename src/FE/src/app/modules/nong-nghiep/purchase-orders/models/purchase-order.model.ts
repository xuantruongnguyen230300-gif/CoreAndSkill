import type { DocumentAttachment } from '../../shared/models/document-attachment.model';

/** `PLANNED` Thu mua theo kế hoạch · `OTHER` Thu mua khác (card `purchase-orders.md` §0) — cũng là hai chế độ xem của danh sách. */
export type PurchaseKind = 'plan' | 'other';
/** `DRAFT` Lưu nháp · `COMPLETED` Hoàn thành (khoá). */
export type PurchaseStatus = 'draft' | 'completed';

export const PURCHASE_KINDS: readonly PurchaseKind[] = ['plan', 'other'];
export const DEFAULT_PURCHASE_KIND: PurchaseKind = 'plan';

/** Đọc hình thức từ URL (`mode=plan|other`); lạ hay vắng là *theo kế hoạch*. */
export function purchaseKindOf(raw: string | null | undefined): PurchaseKind {
  return PURCHASE_KINDS.find((m) => m === raw) ?? DEFAULT_PURCHASE_KIND;
}

export interface SubProduct {
  readonly id: string;
  readonly agriProductId: string;
  readonly agriProductName: string;
  readonly unit: string | null;
  readonly quantity: number;
  readonly unitPrice: number;
  readonly amount: number;
}

/** Phiếu thu mua — model màn hình (card §1). Danh sách không mang `subProducts`. */
export interface PurchaseOrder {
  readonly id: string;
  readonly code: string;
  readonly name: string;
  readonly kind: PurchaseKind;
  readonly status: PurchaseStatus;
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
  readonly subProducts: readonly SubProduct[];
  /** Tệp đính kèm (chỉ chi tiết; card `document-attachments.md` §4). */
  readonly attachments: readonly DocumentAttachment[];
}

/** Số đếm của hai nút chế độ xem (card §3). */
export interface PurchaseOrderCounts {
  readonly plan: number;
  readonly other: number;
}

/** Mã lỗi phiếu thu mua (card; câu ở `loi.<mã>`). */
export const PURCHASE_ORDER_ERROR = {
  notFound: 'NONGNGHIEP.PURCHASE_ORDER.NOT_FOUND',
  invalidStatus: 'NONGNGHIEP.PURCHASE_ORDER.INVALID_STATUS',
  debtExceedsTotal: 'NONGNGHIEP.PURCHASE_ORDER.DEBT_EXCEEDS_TOTAL',
  conflict: 'CORE.CONCURRENCY.CONFLICT',
} as const;

/** Trần độ dài và biên số của form (card §0, §5). */
export const PURCHASE_ORDER_MAX = {
  name: 200,
  note: 3000,
  quantityPlaces: 4,
  ratePlaces: 2,
  subProducts: 20,
} as const;
