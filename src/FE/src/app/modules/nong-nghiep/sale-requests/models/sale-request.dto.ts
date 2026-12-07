/** Hình dạng TRÊN DÂY của phiếu yêu cầu bán hàng — chỉ `services/` biết (card `sale-requests.md` §1–§6). */
export interface SaleRequestDto {
  readonly id: string;
  readonly code: string;
  readonly name: string;
  /** `PENDING` · `CONFIRMED` · `REJECTED`. */
  readonly status: string;
  readonly seasonId: string;
  readonly seasonName: string;
  readonly productionGroupId: string;
  readonly productionGroupName: string;
  readonly householdId: string;
  readonly householdCode: string;
  readonly householdName: string;
  readonly plotId: string;
  readonly plotCode: string;
  readonly plotName: string;
  readonly agriProductId: string;
  readonly agriProductName: string;
  readonly unit: string | null;
  readonly quantity: number;
  readonly expectedHarvestDate: string | null;
  readonly note: string | null;
  readonly submittedDate: string;
  readonly handledBy: string | null;
  readonly handledAt: string | null;
  readonly rejectReason: string | null;
  readonly createdAt: string | null;
  readonly createdBy: string | null;
  readonly updatedAt: string | null;
  readonly updatedBy: string | null;
  readonly version: string;
}

/** Thân `POST` (card §4): nông hộ liên kết để trống `householdId`; `expectedHarvestDate`, `note` tuỳ chọn. */
export interface SaleRequestPayload {
  readonly seasonId: string;
  readonly householdId: string | null;
  readonly plotId: string;
  readonly quantity: number;
  readonly expectedHarvestDate: string | null;
  readonly note: string | null;
}
