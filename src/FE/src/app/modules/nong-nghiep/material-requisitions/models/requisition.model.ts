import type { StockItemType } from '../../shared/stock/models/stock.model';

/** `PENDING` Chờ phê duyệt · `APPROVED` Đã phê duyệt · `REJECTED` Từ chối (card `material-requisitions.md` §0). */
export type RequisitionStatus = 'pending' | 'approved' | 'rejected';

export interface RequisitionLine {
  readonly id: string;
  readonly lineNo: number;
  readonly itemType: StockItemType;
  readonly itemId: string;
  readonly itemCode: string;
  readonly itemName: string;
  readonly unit: string;
  readonly quantity: number;
}

/** Phiếu yêu cầu cấp phát — model màn hình (card §1). Không có `version` (không sửa). Danh sách không mang `lines`. */
export interface Requisition {
  readonly id: string;
  readonly docNo: string;
  readonly householdId: string;
  readonly householdCode: string;
  readonly householdName: string;
  readonly requestDate: string;
  readonly status: RequisitionStatus;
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
  readonly lines: readonly RequisitionLine[];
}

/** Nhật ký dịch bệnh gắn vào phiếu khi mở từ màn Nhật ký (`?diary=`; spec màn 65): chỉ các ô để hiện. */
export interface DiaryRef {
  readonly id: string;
  readonly householdId: string;
  readonly householdName: string;
  readonly recordedDate: string;
  readonly plotName: string;
  readonly seasonName: string;
}

export interface RequisitionApproveResult {
  readonly id: string;
  readonly issueDocumentId: string | null;
  readonly issueDocNo: string | null;
}

/** Mã lỗi phiếu yêu cầu cấp phát (card; câu ở `loi.<mã>`). */
export const REQUISITION_ERROR = {
  notFound: 'NONGNGHIEP.MATERIAL_REQUISITION.NOT_FOUND',
  alreadyProcessed: 'NONGNGHIEP.MATERIAL_REQUISITION.ALREADY_PROCESSED',
  householdInactive: 'NONGNGHIEP.MATERIAL_REQUISITION.HOUSEHOLD_INACTIVE',
  diaryAlreadyApproved: 'NONGNGHIEP.MATERIAL_REQUISITION.DIARY_ALREADY_APPROVED',
  linkedReadOnly: 'NONGNGHIEP.SCOPE.LINKED_ACCOUNT_READ_ONLY',
} as const;
