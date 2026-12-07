import { mapDocumentAttachments } from '../../shared/services/document-attachment.mapper';
import type {
  PurchaseOrderDto,
  PurchaseOrderPayload,
  SubProductDto,
  SubProductPayload,
} from '../models/purchase-order.dto';
import type {
  PurchaseKind,
  PurchaseOrder,
  PurchaseStatus,
  SubProduct,
} from '../models/purchase-order.model';

const STATUS: Readonly<Record<string, PurchaseStatus>> = { DRAFT: 'draft', COMPLETED: 'completed' };

export const PURCHASE_KIND_WIRE: Readonly<Record<PurchaseKind, string>> = {
  plan: 'PLANNED',
  other: 'OTHER',
};

function mapSubProduct(dto: SubProductDto): SubProduct {
  return {
    id: dto.id,
    agriProductId: dto.agriProductId,
    agriProductName: dto.agriProductName,
    unit: dto.unit,
    quantity: dto.quantity,
    unitPrice: dto.unitPrice,
    amount: dto.amount,
  };
}

export function mapPurchaseOrder(dto: PurchaseOrderDto): PurchaseOrder {
  return {
    id: dto.id,
    code: dto.code,
    name: dto.name,
    kind: dto.kind === 'OTHER' ? 'other' : 'plan',
    status: STATUS[dto.status] ?? 'draft',
    seasonId: dto.seasonId,
    seasonName: dto.seasonName,
    productionGroupId: dto.productionGroupId,
    productionGroupName: dto.productionGroupName,
    householdId: dto.householdId,
    householdCode: dto.householdCode,
    householdName: dto.householdName,
    householdPhone: dto.householdPhone,
    householdEmail: dto.householdEmail,
    householdAddress: dto.householdAddress,
    procurementPlanId: dto.procurementPlanId,
    procurementPlanName: dto.procurementPlanName,
    procurementPeriodId: dto.procurementPeriodId,
    procurementPeriodName: dto.procurementPeriodName,
    harvestRound: dto.harvestRound,
    plotId: dto.plotId,
    plotName: dto.plotName,
    agriProductId: dto.agriProductId,
    agriProductName: dto.agriProductName,
    unit: dto.unit,
    quantity: dto.quantity,
    unitPrice: dto.unitPrice,
    totalAmount: dto.totalAmount,
    debtAmount: dto.debtAmount,
    paidAmount: dto.paidAmount,
    expiryDate: dto.expiryDate,
    purchaseDate: dto.purchaseDate,
    completedDate: dto.completedDate,
    completedAt: dto.completedAt,
    qualityPassRate: dto.qualityPassRate,
    note: dto.note,
    createdAt: dto.createdAt,
    createdBy: dto.createdBy,
    updatedAt: dto.updatedAt,
    updatedBy: dto.updatedBy,
    version: dto.version,
    subProducts: (dto.subProducts ?? []).map(mapSubProduct),
    attachments: mapDocumentAttachments(dto.attachments),
  };
}

/** Giá trị form → thân ghi: số đã đọc; hình thức *Khác* không mang kế hoạch, đợt (một nửa là lỗi — card §0). */
export interface PurchaseFormValue {
  readonly kind: PurchaseKind;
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
  readonly note: string;
  readonly subProducts: readonly SubProductPayload[];
  /** `id` của toàn bộ danh sách tệp; `undefined` là không gửi (`PUT` giữ nguyên) — `DocumentAttachmentsStore.field`. */
  readonly attachmentIds?: readonly string[];
}

export function toPurchasePayload(v: PurchaseFormValue, version?: string): PurchaseOrderPayload {
  const plan = v.kind === 'plan';
  const note = v.note.trim();
  return {
    seasonId: v.seasonId,
    householdId: v.householdId,
    procurementPlanId: plan ? v.procurementPlanId : null,
    procurementPeriodId: plan ? v.procurementPeriodId : null,
    harvestRound: v.harvestRound,
    plotId: plan ? null : v.plotId,
    name: v.name.trim(),
    quantity: v.quantity,
    unitPrice: v.unitPrice,
    debtAmount: v.debtAmount,
    expiryDate: v.expiryDate,
    qualityPassRate: v.qualityPassRate,
    note: note === '' ? null : note,
    subProducts: v.subProducts,
    ...(v.attachmentIds === undefined ? {} : { attachmentIds: v.attachmentIds }),
    ...(version === undefined ? {} : { version }),
  };
}
