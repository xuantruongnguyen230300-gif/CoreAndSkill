/** Hình dạng TRÊN DÂY của phiếu yêu cầu cấp phát — chỉ `services/` biết (card `material-requisitions.md` §1–§6). */
export interface RequisitionLineDto {
  readonly id: string;
  readonly lineNo: number;
  readonly itemType: string;
  readonly itemId: string;
  readonly itemCode: string;
  readonly itemName: string;
  readonly unit: string | null;
  readonly quantity: number;
}

export interface RequisitionDto {
  readonly id: string;
  readonly docNo: string;
  readonly householdId: string;
  readonly householdCode: string;
  readonly householdName: string;
  readonly requestDate: string;
  readonly status: string;
  readonly note: string | null;
  readonly diseaseDiaryId: string | null;
  readonly lineCount: number;
  readonly approvedBy: string | null;
  readonly approvedAt: string | null;
  readonly rejectReason: string | null;
  readonly issueDocumentId: string | null;
  readonly issueDocNo: string | null;
  readonly createdAt: string | null;
  readonly createdBy: string | null;
  readonly lines?: readonly RequisitionLineDto[] | null;
}

export interface RequisitionApproveDto {
  readonly id: string;
  readonly status: string;
  readonly issueDocumentId: string | null;
  readonly issueDocNo: string | null;
}

/** Nhật ký dịch bệnh (card `disease-diaries.md` §1) — chỉ các field cần để hiện dải "Phiếu gắn với nhật ký…". */
export interface DiaryRefDto {
  readonly id: string;
  readonly householdId: string;
  readonly householdName: string;
  readonly recordedDate: string;
  readonly plotName: string;
  readonly seasonName: string;
}

export interface RequisitionPayload {
  readonly householdId: string | null;
  readonly diseaseDiaryId?: string;
  readonly note?: string | null;
  readonly lines: readonly { itemType: string; itemId: string; quantity: number }[];
}
