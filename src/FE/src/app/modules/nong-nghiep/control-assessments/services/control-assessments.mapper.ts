import { ASSESSMENT_STATUS_FROM_WIRE } from '../../control-plans/services/control-plans.mapper';
import type { ControlPlanStatus } from '../../control-plans/models/control-plan.model';
import type { QuestionType } from '../../questions/models/question.model';
import type {
  AssessmentDto,
  AssessmentPayload,
  AssessmentQuestionDto,
  AssessmentRowDto,
  AssessmentSummaryDto,
} from '../models/control-assessment.dto';
import type {
  Assessment,
  AssessmentQuestion,
  AssessmentRow,
  AssessmentSummary,
} from '../models/control-assessment.model';

const PLAN_STATUS_FROM_WIRE: Readonly<Record<string, ControlPlanStatus>> = {
  NEW: 'new',
  PENDING: 'pending',
  IN_PROGRESS: 'inProgress',
  COMPLETED: 'completed',
  CANCELLED: 'cancelled',
};
const TYPE_FROM_WIRE: Readonly<Record<string, QuestionType>> = {
  SINGLE_CHOICE: 'single',
  MULTI_CHOICE: 'multiple',
  FREE_TEXT: 'freeText',
  SCALE: 'scale',
};
const SCORING_FROM_WIRE: Readonly<Record<string, Assessment['scoringMethod']>> = {
  NONE: 'none',
  BY_GROUP: 'byGroup',
  BY_LEVEL: 'byLevel',
};

export function mapAssessmentRow(dto: AssessmentRowDto): AssessmentRow {
  return {
    id: dto.id,
    controlPlanId: dto.controlPlanId,
    controlPlanName: dto.controlPlanName,
    controlPlanStatus: PLAN_STATUS_FROM_WIRE[dto.controlPlanStatus] ?? 'new',
    householdId: dto.householdId,
    householdCode: dto.householdCode,
    householdName: dto.householdName,
    groupName: dto.productionGroupName,
    plannedDate: dto.plannedDate,
    status: ASSESSMENT_STATUS_FROM_WIRE[dto.status] ?? 'notStarted',
    scorePercent: dto.scorePercent,
    passed: dto.passed,
    completedAt: dto.completedAt,
  };
}

function mapQuestion(dto: AssessmentQuestionDto): AssessmentQuestion {
  return {
    questionId: dto.questionId,
    code: dto.code,
    content: dto.content,
    type: TYPE_FROM_WIRE[dto.type] ?? 'single',
    scoringGuide: dto.scoringGuide,
    level: dto.level === 'PRIMARY' ? 'primary' : 'secondary',
    scorable: dto.isScorable,
    options: dto.options.map((o) => ({ text: o.text, isCorrect: o.isCorrect })),
    notApplicable: dto.isNotApplicable,
    selected: dto.selectedOptions ?? [],
    text: dto.answerText ?? '',
    number: dto.answerNumber,
    correct: dto.isCorrect,
  };
}

export function mapAssessment(dto: AssessmentDto): Assessment {
  return {
    ...mapAssessmentRow(dto),
    planCode: dto.controlPlanCode,
    scoringMethod: SCORING_FROM_WIRE[dto.scoringMethod] ?? 'none',
    passThreshold: dto.passThreshold,
    note: dto.note ?? '',
    isAssessor: dto.isAssessor,
    groups: dto.groups.map((g) => ({
      groupId: g.groupId,
      name: g.groupName,
      weight: g.weight,
      questions: g.questions.map(mapQuestion),
    })),
    groupScores: dto.groupScores.map((s) => ({
      groupId: s.groupId,
      name: s.groupName,
      scorePercent: s.scorePercent,
      weight: s.weight,
    })),
  };
}

export const mapAssessmentSummary = (dto: AssessmentSummaryDto): AssessmentSummary => ({
  total: dto.total,
  completed: dto.completed,
  passed: dto.passed,
  failed: dto.failed,
});

/** Câu trả lời trên form → thân gửi đi: `notApplicable` thì mọi giá trị khác bị bỏ; câu chưa trả lời thì không gửi dòng nào. */
export function toAssessmentPayload(
  note: string,
  answers: readonly {
    readonly questionId: string;
    readonly type: QuestionType;
    readonly notApplicable: boolean;
    readonly selected: readonly number[];
    readonly text: string;
    readonly number: number | null;
  }[],
): AssessmentPayload {
  return {
    note: note.trim() === '' ? null : note.trim(),
    answers: answers
      .filter(
        (a) =>
          a.notApplicable ||
          a.selected.length > 0 ||
          a.number !== null ||
          (a.type === 'freeText' && a.text.trim() !== ''),
      )
      .map((a) => ({
        questionId: a.questionId,
        notApplicable: a.notApplicable,
        selectedOptions: a.notApplicable || a.selected.length === 0 ? null : [...a.selected],
        text: a.notApplicable || a.type !== 'freeText' ? null : a.text.trim() || null,
        number: a.notApplicable || a.type !== 'scale' ? null : a.number,
      })),
  };
}
