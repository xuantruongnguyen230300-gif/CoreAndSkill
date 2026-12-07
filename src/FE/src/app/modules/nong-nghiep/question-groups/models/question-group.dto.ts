import type { CatalogRecordDto } from '../../shared/models/catalog.dto';

/**
 * Hình dạng trên dây của nhóm câu hỏi — card `question-groups.md` §0: phần chung `catalog.md` §0 cộng `description`. Chỉ
 * `services/` được import tệp này (luật F10).
 */
export interface QuestionGroupDto extends CatalogRecordDto {
  readonly description: string | null;
}
