/** Quy định xử lý để tham khảo của chi tiết nhật ký (card `disease-diaries.md` §1, field `regulation`). */
export interface DiaryRegulationDto {
  readonly id: string;
  readonly name: string;
  readonly description: string | null;
  readonly isActive: boolean | null;
}

/**
 * Hình dạng trên dây của nhật ký dịch bệnh — card `disease-diaries.md` §1 (cùng shape cho `items[]` và `data` của chi tiết;
 * danh sách không có `regulation`). Chỉ `services/` được import tệp này (luật F10).
 */
export interface DiseaseDiaryDto {
  readonly id: string;
  readonly seasonId: string;
  readonly seasonName: string;
  readonly householdId: string;
  readonly householdCode: string | null;
  readonly householdName: string;
  readonly plotId: string;
  readonly plotCode: string | null;
  readonly plotName: string;
  readonly diseaseId: string;
  readonly diseaseCode: string | null;
  readonly diseaseName: string;
  readonly recordedDate: string;
  readonly description: string | null;
  /** `NONE` · `PENDING` · `APPROVED` · `REJECTED`. */
  readonly requisitionStatus: string;
  readonly requisitionRequestedBy: string | null;
  readonly requisitionRequestedAt: string | null;
  readonly createdAt: string | null;
  readonly createdBy: string | null;
  readonly updatedAt: string | null;
  readonly updatedBy: string | null;
  readonly regulation?: DiaryRegulationDto | null;
}

/** Thân `POST …/disease-diaries` (card §4). Tài khoản liên kết bỏ qua `householdId`. */
export interface DiseaseDiaryPayload {
  readonly seasonId: string;
  readonly householdId: string;
  readonly plotId: string;
  readonly diseaseId: string;
  readonly recordedDate: string;
  readonly description: string | null;
}
