/** `PENDING` Chờ tiếp nhận · `CONFIRMED` Đã xác nhận · `REJECTED` Đã từ chối (card `sale-requests.md` §0). Đã xử lý thì không đổi lại. */
export type SaleRequestStatus = 'pending' | 'confirmed' | 'rejected';

/** Phiếu yêu cầu bán hàng — model màn hình (card §1). Không sửa, không xoá nên `version` chỉ để Xác nhận, Từ chối. */
export interface SaleRequest {
  readonly id: string;
  readonly code: string;
  readonly name: string;
  readonly status: SaleRequestStatus;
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

/** Mã lỗi phiếu yêu cầu bán hàng (card; câu ở `loi.<mã>`). */
export const SALE_REQUEST_ERROR = {
  notFound: 'NONGNGHIEP.SALE_REQUEST.NOT_FOUND',
  alreadyHandled: 'NONGNGHIEP.SALE_REQUEST.ALREADY_HANDLED',
  conflict: 'CORE.CONCURRENCY.CONFLICT',
} as const;

/** Trần độ dài và biên số của form (card §1, §4, §6). */
export const SALE_REQUEST_MAX = { note: 1000, quantityPlaces: 4 } as const;
