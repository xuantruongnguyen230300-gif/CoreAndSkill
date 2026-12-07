import type { CatalogRecord } from '../../shared/models/catalog.model';

/** Bốn loại câu hỏi — khoá ghép khoá dịch `nongNghiep.questions.type.<loại>`. */
export const QUESTION_TYPES = ['single', 'multiple', 'freeText', 'scale'] as const;
export type QuestionType = (typeof QUESTION_TYPES)[number];

/** Loại có danh sách đáp án (2–10 dòng). */
export const CHOICE_TYPES: readonly QuestionType[] = ['single', 'multiple'];

export interface QuestionOption {
  readonly text: string;
  readonly isCorrect: boolean;
}

/**
 * Model màn hình của câu hỏi — spec màn 74, mục *Danh sách câu hỏi*. Mở rộng `CatalogRecord` để dùng chung trang danh sách của
 * khuôn danh mục: `name` là NỘI DUNG câu (để tên truy cập của nút dòng nêu được câu nào), `source` luôn `enterprise`.
 */
export interface Question extends CatalogRecord {
  readonly content: string;
  readonly type: QuestionType;
  readonly hasCorrectAnswer: boolean;
  readonly scoringGuide: string | null;
  readonly options: readonly QuestionOption[];
  /** Câu nằm trong bộ gắn kế hoạch đã chốt (`CQ-BR-05`): chỉ `scoringGuide`, `isActive` đổi được. `null` ở danh sách. */
  readonly locked: boolean | null;
}

/** Trần độ dài theo card: chặn sớm, máy chủ vẫn phán quyết cuối. Đáp án tối thiểu 2, tối đa 10. */
export const QUESTION_MAX = {
  code: 50,
  content: 1000,
  scoringGuide: 1000,
  option: 500,
  optionsMin: 2,
  optionsMax: 10,
} as const;

/** Mã lỗi riêng (card §3–§6): đáp án sai luật đi trong `fieldErrors.Options`. */
export const QUESTION_ERROR = {
  notFound: 'NONGNGHIEP.QUESTION.NOT_FOUND',
  locked: 'NONGNGHIEP.QUESTION.LOCKED',
  inUse: 'NONGNGHIEP.QUESTION.IN_USE',
} as const;
