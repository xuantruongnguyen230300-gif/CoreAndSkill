import type { QuestionType } from '../../questions/models/question.model';
import { mapQuestion } from '../../questions/services/questions.mapper';
import { mapCatalogRecord } from '../../shared/services/catalog.mapper';
import type {
  GroupOptionDto,
  QuestionOptionRowDto,
  QuestionSetDto,
  QuestionSetPayload,
} from '../models/question-set.dto';
import type {
  ControlType,
  GroupOption,
  OutlineRow,
  QuestionLevel,
  QuestionOption,
  QuestionSet,
  ScoringMethod,
  SetGroup,
} from '../models/question-set.model';

const CONTROL_FROM_WIRE: Readonly<Record<string, ControlType>> = {
  SURVEY: 'survey',
  INSPECTION: 'inspection',
  RISK_ASSESSMENT: 'riskAssessment',
  INTERNAL_AUDIT: 'audit',
};
const CONTROL_TO_WIRE: Readonly<Record<ControlType, string>> = {
  survey: 'SURVEY',
  inspection: 'INSPECTION',
  riskAssessment: 'RISK_ASSESSMENT',
  audit: 'INTERNAL_AUDIT',
};
const SCORING_FROM_WIRE: Readonly<Record<string, ScoringMethod>> = {
  NONE: 'none',
  BY_GROUP: 'byGroup',
  BY_LEVEL: 'byLevel',
};
const SCORING_TO_WIRE: Readonly<Record<ScoringMethod, string>> = {
  none: 'NONE',
  byGroup: 'BY_GROUP',
  byLevel: 'BY_LEVEL',
};
const TYPE_FROM_WIRE: Readonly<Record<string, QuestionType>> = {
  SINGLE_CHOICE: 'single',
  MULTI_CHOICE: 'multiple',
  FREE_TEXT: 'freeText',
  SCALE: 'scale',
};

const levelOf = (wire: string | null): QuestionLevel =>
  wire === 'PRIMARY' ? 'primary' : 'secondary';

/** Cây nhóm → câu trải phẳng cho hộp xem: nhóm đánh số `1`, câu `1.1` (spec màn 75, mục *Hộp xem bộ câu hỏi*). */
export function toOutline(groups: readonly SetGroup[]): readonly OutlineRow[] {
  return groups.flatMap((g, gi): OutlineRow[] => [
    { text: `${gi + 1}. ${g.name} (${g.code})`, type: null },
    ...g.items.map((it, ii) => ({
      text: `${gi + 1}.${ii + 1} ${it.code} — ${it.content}`,
      type: it.type,
    })),
  ]);
}

export function mapQuestionSet(dto: QuestionSetDto): QuestionSet {
  const groups: readonly SetGroup[] = (dto.groups ?? []).map((g) => ({
    groupId: g.questionGroupId,
    code: g.code,
    name: g.name,
    weight: g.weight,
    items: g.items.map((i) => ({
      questionId: i.questionId,
      code: i.questionCode,
      content: i.questionContent,
      type: TYPE_FROM_WIRE[i.questionType] ?? 'single',
      scorable: i.scorable,
      level: levelOf(i.level),
    })),
  }));
  return {
    ...mapCatalogRecord(dto),
    controlType: CONTROL_FROM_WIRE[dto.controlType] ?? 'survey',
    passThreshold: dto.passThreshold,
    passThresholdText: `${dto.passThreshold}%`,
    scoringMethod: SCORING_FROM_WIRE[dto.scoringMethod] ?? 'none',
    note: dto.note,
    groupCount: dto.groupCount,
    questionCount: dto.questionCount,
    locked: dto.isLocked,
    groups,
    outline: toOutline(groups),
  };
}

export const mapGroupOption = (dto: GroupOptionDto): GroupOption => ({
  id: dto.id,
  code: dto.code,
  name: dto.name,
  description: dto.description,
});

export function mapQuestionOption(dto: QuestionOptionRowDto): QuestionOption {
  const q = mapQuestion(dto);
  return {
    id: q.id,
    code: q.code,
    content: q.content,
    type: q.type,
    // Chấm được điểm: thang điểm luôn; loại chọn khi bật đáp án đúng (`CQ-BR-03`, `CQ-BR-04`).
    scorable:
      q.type === 'scale' || ((q.type === 'single' || q.type === 'multiple') && q.hasCorrectAnswer),
  };
}

/** Form → thân gửi đi. Trọng số chỉ gửi khi cách tính là theo nhóm; mức độ luôn gửi (card, *Ghi chú cho FE*). */
export function toQuestionSetPayload(input: {
  readonly code: string;
  readonly name: string;
  readonly controlType: ControlType;
  readonly passThreshold: number;
  readonly scoringMethod: ScoringMethod;
  readonly note: string;
  readonly isActive: boolean;
  readonly groups: readonly {
    readonly groupId: string;
    readonly weight: number | null;
    readonly items: readonly { readonly questionId: string; readonly level: QuestionLevel }[];
  }[];
  readonly version?: string;
}): QuestionSetPayload {
  return {
    code: input.code.trim(),
    name: input.name.trim(),
    controlType: CONTROL_TO_WIRE[input.controlType],
    passThreshold: input.passThreshold,
    scoringMethod: SCORING_TO_WIRE[input.scoringMethod],
    note: input.note.trim() === '' ? null : input.note.trim(),
    isActive: input.isActive,
    groups: input.groups.map((g) => ({
      questionGroupId: g.groupId,
      weight: input.scoringMethod === 'byGroup' ? g.weight : null,
      items: g.items.map((i) => ({
        questionId: i.questionId,
        level: i.level === 'primary' ? 'PRIMARY' : 'SECONDARY',
      })),
    })),
    ...(input.version === undefined ? {} : { version: input.version }),
  };
}
