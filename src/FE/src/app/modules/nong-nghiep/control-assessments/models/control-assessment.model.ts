import type { QuestionLevel } from '../../question-sets/models/question-set.model';
import type { QuestionType } from '../../questions/models/question.model';
import type {
  AssessmentStatus,
  ControlPlanStatus,
} from '../../control-plans/models/control-plan.model';

/** Một dòng của khối phiếu ở chi tiết kế hoạch. */
export interface AssessmentRow {
  readonly id: string;
  readonly controlPlanId: string;
  readonly controlPlanName: string;
  readonly controlPlanStatus: ControlPlanStatus;
  readonly householdId: string;
  readonly householdCode: string;
  readonly householdName: string;
  readonly groupName: string | null;
  readonly plannedDate: string | null;
  readonly status: AssessmentStatus;
  readonly scorePercent: number | null;
  readonly passed: boolean | null;
  readonly completedAt: string | null;
}

export interface AssessmentOption {
  readonly text: string;
  /** `null` lúc đang làm; `true`/`false` sau khi hoàn thành. */
  readonly isCorrect: boolean | null;
}

export interface AssessmentQuestion {
  readonly questionId: string;
  readonly code: string;
  readonly content: string;
  readonly type: QuestionType;
  readonly scoringGuide: string | null;
  readonly level: QuestionLevel;
  /** Câu có vào điểm không — chỉ câu chấm được mới có ô *Không áp dụng*. */
  readonly scorable: boolean;
  readonly options: readonly AssessmentOption[];
  readonly notApplicable: boolean;
  readonly selected: readonly number[];
  readonly text: string;
  readonly number: number | null;
  /** Đúng/sai của câu — chỉ có sau khi hoàn thành và chỉ với câu chấm được. */
  readonly correct: boolean | null;
}

export interface AssessmentGroup {
  readonly groupId: string;
  readonly name: string;
  readonly weight: number | null;
  readonly questions: readonly AssessmentQuestion[];
}

/** Một dòng bảng *Điểm theo nhóm* của khối Kết quả. */
export interface AssessmentGroupScore {
  readonly groupId: string;
  readonly name: string;
  /** Tỷ lệ đạt của nhóm; `null` khi nhóm không còn câu chấm nào. */
  readonly scorePercent: number | null;
  /** `null` khi bộ không tính theo nhóm. */
  readonly weight: number | null;
}

/** Phiếu đánh giá đầy đủ — spec màn 76, mục *Phiếu đánh giá của một nông hộ*. */
export interface Assessment extends AssessmentRow {
  readonly planCode: string;
  readonly scoringMethod: 'none' | 'byGroup' | 'byLevel';
  readonly passThreshold: number;
  readonly note: string;
  readonly isAssessor: boolean;
  readonly groups: readonly AssessmentGroup[];
  /** Rỗng khi phiếu chưa hoàn thành. */
  readonly groupScores: readonly AssessmentGroupScore[];
}

/** Ba thẻ kết quả của chi tiết kế hoạch: số do máy chủ tính trên toàn bộ phiếu, không cộng từ trang. */
export interface AssessmentSummary {
  readonly total: number;
  readonly completed: number;
  readonly passed: number;
  readonly failed: number;
}

/** Dòng bảng *Điểm theo nhóm* cần vẽ: spec màn 76 chỉ có bảng khi bộ tính theo nhóm; cách tính khác → không bảng. */
export const visibleGroupScores = (
  a: Pick<Assessment, 'scoringMethod' | 'groupScores'>,
): readonly AssessmentGroupScore[] => (a.scoringMethod === 'byGroup' ? a.groupScores : []);

export const ASSESSMENT_NOTE_MAX = 1000;
export const SCALE_VALUES = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10] as const;

/** Mã lỗi riêng (card §2–§6). */
export const ASSESSMENT_ERROR = {
  notFound: 'NONGNGHIEP.CONTROL_ASSESSMENT.NOT_FOUND',
  invalidStatus: 'NONGNGHIEP.CONTROL_ASSESSMENT.INVALID_STATUS',
  planNotOpen: 'NONGNGHIEP.CONTROL_ASSESSMENT.PLAN_NOT_OPEN',
  notAssessor: 'NONGNGHIEP.CONTROL_ASSESSMENT.NOT_ASSESSOR',
  noQuestion: 'NONGNGHIEP.CONTROL_ASSESSMENT.NO_QUESTION',
  answerRequired: 'NONGNGHIEP.CONTROL_ASSESSMENT.ANSWER_REQUIRED',
} as const;
