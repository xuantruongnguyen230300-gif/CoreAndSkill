import type { QuestionDto, QuestionPayload } from '../models/question.dto';
import type { Question, QuestionType } from '../models/question.model';

const TYPE_FROM_WIRE: Readonly<Record<string, QuestionType>> = {
  SINGLE_CHOICE: 'single',
  MULTI_CHOICE: 'multiple',
  FREE_TEXT: 'freeText',
  SCALE: 'scale',
};

const TYPE_TO_WIRE: Readonly<Record<QuestionType, string>> = {
  single: 'SINGLE_CHOICE',
  multiple: 'MULTI_CHOICE',
  freeText: 'FREE_TEXT',
  scale: 'SCALE',
};

export function mapQuestion(dto: QuestionDto): Question {
  return {
    id: dto.id,
    code: dto.code,
    // Câu hỏi không có tên riêng: nội dung câu đóng vai tên ở tên truy cập, toast, hộp xoá.
    name: dto.content,
    source: 'enterprise',
    status: dto.isActive ? 'active' : 'inactive',
    libraryKey: null,
    createdAt: dto.createdAt,
    createdBy: dto.createdBy,
    updatedAt: dto.updatedAt,
    updatedBy: dto.updatedBy,
    version: dto.version,
    content: dto.content,
    type: TYPE_FROM_WIRE[dto.type] ?? 'single',
    hasCorrectAnswer: dto.hasCorrectAnswer,
    scoringGuide: dto.scoringGuide,
    options: dto.options.map((o) => ({ text: o.text, isCorrect: o.isCorrect })),
    locked: dto.isLocked,
  };
}

/**
 * Câu hỏi trên form → thân gửi đi. `freeText`, `scale` bỏ đáp án và tắt cờ đáp án đúng; tắt cờ thì không đáp án nào đúng
 * (card §0: máy chủ cũng ép như vậy). Chữ đáp án cắt khoảng trắng hai đầu.
 */
export function toQuestionPayload(input: {
  readonly code: string;
  readonly content: string;
  readonly type: QuestionType;
  readonly hasCorrectAnswer: boolean;
  readonly scoringGuide: string;
  readonly options: readonly { readonly text: string; readonly isCorrect: boolean }[];
  readonly isActive: boolean;
  readonly version?: string;
}): QuestionPayload {
  const choice = input.type === 'single' || input.type === 'multiple';
  const hasCorrect = choice && input.hasCorrectAnswer;
  return {
    code: input.code.trim(),
    content: input.content.trim(),
    type: TYPE_TO_WIRE[input.type],
    hasCorrectAnswer: hasCorrect,
    scoringGuide: input.scoringGuide.trim() === '' ? null : input.scoringGuide.trim(),
    options: choice
      ? input.options.map((o) => ({ text: o.text.trim(), isCorrect: hasCorrect && o.isCorrect }))
      : [],
    isActive: input.isActive,
    ...(input.version === undefined ? {} : { version: input.version }),
  };
}
