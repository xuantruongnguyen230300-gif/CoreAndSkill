/** `NONE` → `none`, `PENDING` → `pending`, `APPROVED` → `approved`, `REJECTED` → `rejected` (khoá dịch `…requisition.<giá-trị>`). */
export type RequisitionStatus = 'none' | 'pending' | 'approved' | 'rejected';

/** Quy định xử lý của mùa vụ khớp với bệnh của nhật ký — để tham khảo, không tự sinh việc (`P2-Q25`). */
export interface DiaryRegulation {
  readonly id: string;
  readonly name: string;
  readonly description: string | null;
}

/** Nhật ký dịch bệnh — model màn hình (spec màn 58, card `disease-diaries.md` §1). */
export interface DiseaseDiary {
  readonly id: string;
  readonly seasonId: string;
  readonly seasonName: string;
  readonly householdId: string;
  readonly householdName: string;
  readonly plotId: string;
  readonly plotName: string;
  readonly diseaseId: string;
  readonly diseaseName: string;
  /** Ngày ghi nhận `yyyy-MM-dd` (chỉ ngày, `P2-Q45`). */
  readonly recordedDate: string;
  readonly description: string | null;
  readonly requisitionStatus: RequisitionStatus;
  readonly requisitionRequestedBy: string | null;
  readonly requisitionRequestedAt: string | null;
  readonly createdAt: string | null;
  readonly createdBy: string | null;
  /** Chỉ chi tiết: quy định của mùa vụ cùng bệnh (hay không gắn bệnh); `null` khi không có. */
  readonly regulation: DiaryRegulation | null;
}

/** Trần độ dài khởi điểm theo card §4 (máy chủ phán quyết cuối). */
export const DIARY_MAX = { description: 1000 } as const;

/** Mã lỗi riêng của nhật ký (card §3–§5); câu ở `loi.<mã>`. */
export const DIARY_ERROR = {
  notFound: 'NONGNGHIEP.DISEASE_DIARY.NOT_FOUND',
  householdInactive: 'NONGNGHIEP.DISEASE_DIARY.HOUSEHOLD_INACTIVE',
  invalidRequisitionStatus: 'NONGNGHIEP.DISEASE_DIARY.INVALID_REQUISITION_STATUS',
  seasonNotInSeason: 'NONGNGHIEP.DISEASE_DIARY.SEASON_NOT_IN_SEASON',
  conflict: 'CORE.CONCURRENCY.CONFLICT',
} as const;
