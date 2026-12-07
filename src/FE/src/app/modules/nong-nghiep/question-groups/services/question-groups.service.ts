import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';

import type { PagedList, PageQuery } from '../../../../core/http/paged.model';
import type { CatalogRecordApi } from '../../shared/catalog/models/catalog-screen.model';
import { CatalogApiService } from '../../shared/catalog/services/catalog-api.service';
import type { QuestionGroupDto } from '../models/question-group.dto';
import type { QuestionGroup } from '../models/question-group.model';
import { mapQuestionGroup } from './question-groups.mapper';

/**
 * Card Nhóm câu hỏi — endpoint `nong-nghiep/question-groups`. CRUD dùng chung của `CatalogApiService`. KHÔNG có xuất,
 * nhập tệp, thư viện mẫu (card, đầu tệp: nguồn không có nút).
 */
@Injectable({ providedIn: 'root' })
export class QuestionGroupsService implements CatalogRecordApi<QuestionGroup> {
  private readonly api = inject(CatalogApiService);

  list(query: PageQuery): Observable<PagedList<QuestionGroup>> {
    return this.api.list<QuestionGroupDto, QuestionGroup>(
      'question-groups',
      query,
      mapQuestionGroup,
    );
  }

  get(id: string): Observable<QuestionGroup> {
    return this.api.get<QuestionGroupDto, QuestionGroup>('question-groups', id, mapQuestionGroup);
  }

  create(payload: object): Observable<unknown> {
    return this.api.create('question-groups', payload);
  }

  update(id: string, payload: object): Observable<void> {
    return this.api.update('question-groups', id, payload);
  }

  delete(id: string): Observable<void> {
    return this.api.delete('question-groups', id);
  }

  importSource(): null {
    return null;
  }
}
