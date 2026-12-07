import { HttpClient, HttpContext, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { EMPTY, Observable, expand, map, reduce, timeout } from 'rxjs';

import { ApiResult, MAN_TU_HIEN_LOI } from '../../../../core/http/api-result.model';
import type { PagedList, PageQuery } from '../../../../core/http/paged.model';
import { TIMEOUT_MAC_DINH } from '../../../../core/http/timeout';
import { unwrapData } from '../../../../core/http/unwrap';
import type {
  CatalogExportQuery,
  CatalogRecordApi,
} from '../../shared/catalog/models/catalog-screen.model';
import { CatalogApiService } from '../../shared/catalog/services/catalog-api.service';
import { nongNghiepApiPath } from '../../shared/models/nong-nghiep-resources';
import type {
  GroupOptionDto,
  QuestionOptionRowDto,
  QuestionSetDto,
  QuestionSetPayload,
} from '../models/question-set.dto';
import type { GroupOption, QuestionOption, QuestionSet } from '../models/question-set.model';
import { mapGroupOption, mapQuestionOption, mapQuestionSet } from './question-sets.mapper';

const BASE = nongNghiepApiPath('question-sets');
/** Một lượt đọc hộp chọn; trần trang để một đơn vị bất thường không kéo vô hạn. */
const OPTION_PAGE_SIZE = 100;
const OPTION_MAX_PAGES = 50;

/**
 * Card Bộ câu hỏi — endpoint `nong-nghiep/question-sets`. CRUD, xuất dùng chung của `CatalogApiService`; thêm ba lời gọi riêng:
 * xin mã tự động (§7) và hai hộp chọn đọc ngân hàng qua endpoint của bộ (§8, §9) — nhờ đó người chỉ có quyền Thêm/Sửa bộ vẫn
 * chọn được nhóm, câu (`BCH-BR-09`). KHÔNG nhập tệp. `suggestCode`, hai hộp chọn mang `MAN_TU_HIEN_LOI` (lỗi vào hộp hay toast
 * của màn); mỗi lời gọi có timeout (F42).
 */
@Injectable({ providedIn: 'root' })
export class QuestionSetsService implements CatalogRecordApi<QuestionSet> {
  private readonly api = inject(CatalogApiService);
  private readonly http = inject(HttpClient);
  private readonly ctx = new HttpContext().set(MAN_TU_HIEN_LOI, true);

  list(query: PageQuery): Observable<PagedList<QuestionSet>> {
    return this.api.list<QuestionSetDto, QuestionSet>('question-sets', query, mapQuestionSet);
  }

  get(id: string): Observable<QuestionSet> {
    return this.api.get<QuestionSetDto, QuestionSet>('question-sets', id, mapQuestionSet);
  }

  create(payload: QuestionSetPayload | object): Observable<unknown> {
    return this.api.create('question-sets', payload);
  }

  update(id: string, payload: QuestionSetPayload | object): Observable<void> {
    return this.api.update('question-sets', id, payload);
  }

  delete(id: string): Observable<void> {
    return this.api.delete('question-sets', id);
  }

  export(
    query: CatalogExportQuery,
  ): ReturnType<NonNullable<CatalogRecordApi<QuestionSet>['export']>> {
    return this.api.export('question-sets', query);
  }

  importSource(): null {
    return null;
  }

  /** §7: một mã `BCH-nnnn` chưa dùng; người dùng sửa được, trùng lúc lưu là `CODE_TAKEN`. */
  suggestCode(): Observable<string> {
    return this.http
      .get<ApiResult<{ code: string }>>(`${BASE}/suggest-code`, { context: this.ctx })
      .pipe(
        timeout(TIMEOUT_MAC_DINH),
        map(unwrapData),
        map((d) => d.code),
      );
  }

  /** §8: mọi nhóm câu hỏi Hoạt động, đọc hết các trang. */
  groupOptions(): Observable<readonly GroupOption[]> {
    return this.readAll<GroupOptionDto>('group-options').pipe(map((xs) => xs.map(mapGroupOption)));
  }

  /** §9: mọi câu hỏi Hoạt động, đọc hết các trang. */
  questionOptions(): Observable<readonly QuestionOption[]> {
    return this.readAll<QuestionOptionRowDto>('question-options').pipe(
      map((xs) => xs.map(mapQuestionOption)),
    );
  }

  private readAll<T>(path: string): Observable<readonly T[]> {
    const page = (n: number): Observable<PagedList<T>> =>
      this.http
        .get<ApiResult<PagedList<T>>>(`${BASE}/${path}`, {
          params: new HttpParams().set('page', n).set('pageSize', OPTION_PAGE_SIZE),
          context: this.ctx,
        })
        .pipe(timeout(TIMEOUT_MAC_DINH), map(unwrapData));
    return page(1).pipe(
      expand((p) =>
        p.page * p.pageSize < p.totalCount && p.page < OPTION_MAX_PAGES ? page(p.page + 1) : EMPTY,
      ),
      reduce((all, p) => [...all, ...p.items], [] as readonly T[]),
    );
  }
}
