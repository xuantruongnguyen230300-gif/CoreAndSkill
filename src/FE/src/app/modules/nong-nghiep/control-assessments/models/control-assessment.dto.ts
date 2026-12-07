/**
 * Hình dạng trên dây của phiếu đánh giá — card `control-assessments.md` §1–§6. Chỉ `services/` được import tệp này (luật F10).
 */
export interface AssessmentRowDto {
  readonly id: string;
  readonly controlPlanId: string;
  readonly controlPlanCode: string;
  readonly controlPlanName: string;
  readonly controlPlanStatus: string;
  readonly householdId: string;
  readonly householdCode: string;
  readonly householdName: string;
  readonly productionGroupName: string | null;
  readonly plannedDate: string | null;
  /** `NOT_STARTED` · `IN_PROGRESS` · `COMPLETED`. */
  readonly status: string;
  readonly scorePercent: number | null;
  readonly passed: boolean | null;
  readonly startedAt: string | null;
  readonly completedAt: string | null;
}

export interface AssessmentOptionDto {
  readonly text: string;
  /** Chỉ trả khi phiếu đã hoàn thành — không lộ đáp án lúc làm. */
  readonly isCorrect: boolean | null;
}

export interface AssessmentQuestionDto {
  readonly questionId: string;
  readonly code: string;
  readonly content: string;
  readonly type: string;
  readonly scoringGuide: string | null;
  readonly level: string | null;
  /** Câu có vào điểm không (luôn trả, cả lúc đang làm) — FE chỉ hiện ô *Không áp dụng* khi `true`. */
  readonly isScorable: boolean;
  readonly options: readonly AssessmentOptionDto[];
  readonly isNotApplicable: boolean;
  /** Chỉ số từ 0 theo thứ tự `options`. */
  readonly selectedOptions: readonly number[] | null;
  readonly answerText: string | null;
  readonly answerNumber: number | null;
  readonly isCorrect: boolean | null;
  readonly credit: number | null;
}

export interface AssessmentGroupDto {
  readonly groupId: string;
  readonly groupName: string;
  readonly weight: number | null;
  readonly questions: readonly AssessmentQuestionDto[];
}

/** Một dòng bảng *Điểm theo nhóm* (card §2). */
export interface AssessmentGroupScoreDto {
  readonly groupId: string;
  readonly groupName: string;
  /** `null` khi nhóm không còn câu chấm nào. */
  readonly scorePercent: number | null;
  /** `null` khi bộ không tính theo nhóm. */
  readonly weight: number | null;
}

export interface AssessmentDto extends AssessmentRowDto {
  readonly scoringMethod: string;
  readonly passThreshold: number;
  readonly note: string | null;
  readonly isAssessor: boolean;
  /** Rỗng khi `NOT_STARTED`. */
  readonly groups: readonly AssessmentGroupDto[];
  /** Rỗng khi phiếu chưa `COMPLETED`. */
  readonly groupScores: readonly AssessmentGroupScoreDto[];
}

/** `GET …/summary?controlPlanId=` — theo phạm vi người xem. */
export interface AssessmentSummaryDto {
  readonly total: number;
  readonly notStarted: number;
  readonly inProgress: number;
  readonly completed: number;
  readonly passed: number;
  readonly failed: number;
  readonly averageScore: number | null;
}

/** Thân `PUT` (lưu nháp) và `POST …/complete` (card §5, §6). */
export interface AssessmentPayload {
  readonly note: string | null;
  readonly answers: readonly {
    readonly questionId: string;
    readonly notApplicable: boolean;
    readonly selectedOptions: readonly number[] | null;
    readonly text: string | null;
    readonly number: number | null;
  }[];
}
