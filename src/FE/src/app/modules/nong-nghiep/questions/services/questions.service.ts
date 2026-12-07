import { Injectable, inject } from '@angular/core';
import type { TranslateService } from '@ngx-translate/core';
import { Observable } from 'rxjs';

import type { PagedList, PageQuery } from '../../../../core/http/paged.model';
import type { NguonNhapTep } from '../../../../core/nhap-tep/nhap-tep.model';
import type {
  CatalogExportQuery,
  CatalogRecordApi,
} from '../../shared/catalog/models/catalog-screen.model';
import { CatalogApiService } from '../../shared/catalog/services/catalog-api.service';
import { QUESTION_IMPORT_FIELDS } from '../models/question-import';
import type { QuestionDto } from '../models/question.dto';
import type { Question } from '../models/question.model';
import { mapQuestion } from './questions.mapper';

/**
 * Card Câu hỏi — endpoint `nong-nghiep/questions`. CRUD, xuất, nhập dùng chung của `CatalogApiService` (nhập theo khuôn
 * `catalog.md` §7: cột tệp mẫu là `QUESTION_IMPORT_FIELDS`). Điểm khác khuôn danh mục: câu hỏi mang `options` và `isLocked`;
 * nên `get` trả đủ cả hai. KHÔNG thư viện mẫu. Hộp *Xem trước* của form tự dựng tại chỗ từ dữ liệu đang nhập (card §8 — endpoint
 * `preview` không dùng ở bản đầu, ghi ở báo cáo lượt).
 */
@Injectable({ providedIn: 'root' })
export class QuestionsService implements CatalogRecordApi<Question> {
  private readonly api = inject(CatalogApiService);

  list(query: PageQuery): Observable<PagedList<Question>> {
    return this.api.list<QuestionDto, Question>('questions', query, mapQuestion);
  }

  get(id: string): Observable<Question> {
    return this.api.get<QuestionDto, Question>('questions', id, mapQuestion);
  }

  create(payload: object): Observable<unknown> {
    return this.api.create('questions', payload);
  }

  update(id: string, payload: object): Observable<void> {
    return this.api.update('questions', id, payload);
  }

  delete(id: string): Observable<void> {
    return this.api.delete('questions', id);
  }

  export(query: CatalogExportQuery): ReturnType<NonNullable<CatalogRecordApi<Question>['export']>> {
    return this.api.export('questions', query);
  }

  importSource(translate: TranslateService): NguonNhapTep {
    return this.api.importSource('questions', QUESTION_IMPORT_FIELDS, translate);
  }
}
