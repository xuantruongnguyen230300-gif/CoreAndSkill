import type { CatalogRecordDto } from '../../shared/models/catalog.dto';
import type { QuestionDto } from '../../questions/models/question.dto';

/**
 * Hình dạng trên dây của bộ câu hỏi — card `question-sets.md` §1: khuôn `CatalogEntity` (`source`, `libraryKey` có mặt do khuôn,
 * luôn `ENTERPRISE`, `null`) cộng thông tin chung và cây nhóm → câu (chỉ ở chi tiết). Chỉ `services/` được import tệp này (F10).
 */
export interface QuestionSetItemDto {
  readonly questionId: string;
  readonly questionCode: string;
  readonly questionContent: string;
  readonly questionType: string;
  readonly scorable: boolean;
  readonly questionIsActive: boolean;
  /** `PRIMARY` · `SECONDARY`. */
  readonly level: string | null;
}

export interface QuestionSetGroupDto {
  readonly questionGroupId: string;
  readonly code: string;
  readonly name: string;
  readonly groupIsActive: boolean;
  readonly weight: number | null;
  readonly items: readonly QuestionSetItemDto[];
}

export interface QuestionSetDto extends CatalogRecordDto {
  /** `SURVEY` · `INSPECTION` · `RISK_ASSESSMENT` · `INTERNAL_AUDIT`. */
  readonly controlType: string;
  readonly passThreshold: number;
  /** `NONE` · `BY_GROUP` · `BY_LEVEL`. */
  readonly scoringMethod: string;
  readonly note: string | null;
  readonly groupCount: number;
  readonly questionCount: number;
  readonly isLocked: boolean | null;
  readonly groups: readonly QuestionSetGroupDto[] | null;
}

/** Thân `POST` và `PUT` (thêm `version`) — card §4, §5. `weight` chỉ khi `BY_GROUP`; `level` luôn gửi để không mất khi đổi cách tính. */
export interface QuestionSetPayload {
  readonly code: string;
  readonly name: string;
  readonly controlType: string;
  readonly passThreshold: number;
  readonly scoringMethod: string;
  readonly note: string | null;
  readonly isActive: boolean;
  readonly groups: readonly {
    readonly questionGroupId: string;
    readonly weight: number | null;
    readonly items: readonly { readonly questionId: string; readonly level: string | null }[];
  }[];
  readonly version?: string;
}

/** `GET …/group-options` — nhóm câu hỏi Hoạt động (hình dạng `question-groups.md` §0). */
export interface GroupOptionDto {
  readonly id: string;
  readonly code: string;
  readonly name: string;
  readonly description: string | null;
}

/** `GET …/question-options` — câu hỏi Hoạt động (hình dạng `questions.md` §1, kèm đáp án). */
export type QuestionOptionRowDto = QuestionDto;
