import type { CatalogRecord } from '../../shared/models/catalog.model';

/** Model màn hình của nhóm câu hỏi — spec màn 74, mục *Danh sách nhóm câu hỏi*. */
export interface QuestionGroup extends CatalogRecord {
  readonly description: string | null;
}

/** Trần độ dài theo card (`question-groups.md` §0): chặn sớm, máy chủ vẫn phán quyết cuối. */
export const QUESTION_GROUP_MAX = { code: 50, name: 200, description: 1000 } as const;
