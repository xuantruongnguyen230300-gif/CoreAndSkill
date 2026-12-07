/**
 * Hình dạng trên dây của câu hỏi — card `questions.md` §1. KHÔNG theo khuôn `CatalogEntity` (không `source`, không tên riêng):
 * nội dung câu tới 1.000 ký tự. Chỉ `services/` được import tệp này (luật F10).
 */
export interface QuestionOptionDto {
  readonly text: string;
  readonly isCorrect: boolean;
}

export interface QuestionDto {
  readonly id: string;
  readonly code: string;
  readonly content: string;
  /** `SINGLE_CHOICE` · `MULTI_CHOICE` · `FREE_TEXT` · `SCALE`. */
  readonly type: string;
  readonly hasCorrectAnswer: boolean;
  readonly scoringGuide: string | null;
  /** Theo thứ tự nhập; rỗng với `FREE_TEXT`, `SCALE`. */
  readonly options: readonly QuestionOptionDto[];
  readonly isActive: boolean;
  /** Chỉ ở chi tiết; `null` ở danh sách. */
  readonly isLocked: boolean | null;
  readonly createdAt: string | null;
  readonly createdBy: string | null;
  readonly updatedAt: string | null;
  readonly updatedBy: string | null;
  readonly version: string;
}

/** Thân `POST` và `PUT` (thêm `version`) — card §4, §5. */
export interface QuestionPayload {
  readonly code: string;
  readonly content: string;
  readonly type: string;
  readonly hasCorrectAnswer: boolean;
  readonly scoringGuide: string | null;
  readonly options: readonly QuestionOptionDto[];
  readonly isActive: boolean;
  readonly version?: string;
}
