import type { QuestionType } from '../../questions/models/question.model';
import type { CatalogRecord } from '../../shared/models/catalog.model';

export const CONTROL_TYPES = ['survey', 'inspection', 'riskAssessment', 'audit'] as const;
export type ControlType = (typeof CONTROL_TYPES)[number];

export const SCORING_METHODS = ['none', 'byGroup', 'byLevel'] as const;
export type ScoringMethod = (typeof SCORING_METHODS)[number];

export type QuestionLevel = 'primary' | 'secondary';

/** Một câu trong một nhóm của bộ. */
export interface SetItem {
  readonly questionId: string;
  readonly code: string;
  readonly content: string;
  readonly type: QuestionType;
  /** Câu chấm được điểm (loại chọn có đáp án đúng, thang điểm). */
  readonly scorable: boolean;
  readonly level: QuestionLevel;
}

export interface SetGroup {
  readonly groupId: string;
  readonly code: string;
  readonly name: string;
  /** Trọng số nhóm (%), chỉ có nghĩa khi cách tính là theo nhóm. */
  readonly weight: number | null;
  readonly items: readonly SetItem[];
}

/** Một dòng của cây dẹt ở hộp xem: nhóm `1`, câu `1.1`. */
export interface OutlineRow {
  readonly text: string;
  readonly type: QuestionType | null;
}

/**
 * Model màn hình của bộ câu hỏi — spec màn 75. Mở rộng `CatalogRecord` để dùng chung trang danh sách của khuôn danh mục;
 * `createdAt` là cột *Ngày tạo*. `groups` chỉ có ở chi tiết; `outline` là cây đó trải phẳng cho hộp xem.
 */
export interface QuestionSet extends CatalogRecord {
  readonly controlType: ControlType;
  readonly passThreshold: number;
  /** `{{n}}%` — chữ cho hộp xem. */
  readonly passThresholdText: string;
  readonly scoringMethod: ScoringMethod;
  readonly note: string | null;
  readonly groupCount: number;
  readonly questionCount: number;
  /** Bộ gắn kế hoạch đã chốt (`BCH-BR-06`): chỉ Tên, Ghi chú, Hoạt động đổi được. `null` ở danh sách. */
  readonly locked: boolean | null;
  readonly groups: readonly SetGroup[];
  readonly outline: readonly OutlineRow[];
}

/** Một mục của hộp chọn nhóm (`GET …/group-options`). */
export interface GroupOption {
  readonly id: string;
  readonly code: string;
  readonly name: string;
  readonly description: string | null;
}

/** Một mục của hộp chọn câu (`GET …/question-options`). */
export interface QuestionOption {
  readonly id: string;
  readonly code: string;
  readonly content: string;
  readonly type: QuestionType;
  readonly scorable: boolean;
}

export const QUESTION_SET_MAX = { code: 50, name: 200, note: 1000 } as const;

/** Mã lỗi riêng (card §2–§6). Lỗi cấu trúc có chỉ số đi trong `fieldErrors` (`Groups[i].Items[j].QuestionId`). */
export const QUESTION_SET_ERROR = {
  notFound: 'NONGNGHIEP.QUESTION_SET.NOT_FOUND',
  locked: 'NONGNGHIEP.QUESTION_SET.LOCKED',
  inUse: 'NONGNGHIEP.QUESTION_SET.IN_USE',
  codeTaken: 'NONGNGHIEP.CATALOG.CODE_TAKEN',
} as const;
