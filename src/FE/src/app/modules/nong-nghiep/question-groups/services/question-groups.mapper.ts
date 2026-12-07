import { mapCatalogRecord } from '../../shared/services/catalog.mapper';
import type { QuestionGroupDto } from '../models/question-group.dto';
import type { QuestionGroup } from '../models/question-group.model';

export function mapQuestionGroup(dto: QuestionGroupDto): QuestionGroup {
  return { ...mapCatalogRecord(dto), description: dto.description };
}
