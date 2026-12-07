import { HttpClient, HttpContext, HttpParams, HttpResponse } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import type { TranslateService } from '@ngx-translate/core';
import { Observable, map, timeout } from 'rxjs';

import {
  ApiResult,
  CO_TAC_DUNG_PHU,
  MAN_TU_HIEN_LOI,
} from '../../../../../core/http/api-result.model';
import { danhSachTrang, theoId } from '../../../../../core/http/crud';
import type { PagedList, PageQuery } from '../../../../../core/http/paged.model';
import { TIMEOUT_MAC_DINH, TIMEOUT_XUAT_FILE } from '../../../../../core/http/timeout';
import { unwrapData } from '../../../../../core/http/unwrap';
import { dungNguonNhapHttp } from '../../../../../core/nhap-tep/nguon-nhap-http';
import type { KhaiBaoTruong, NguonNhapTep } from '../../../../../core/nhap-tep/nhap-tep.model';
import { type NongNghiepResource, nongNghiepApiPath } from '../../models/nong-nghiep-resources';
import type { CatalogExportQuery } from '../models/catalog-screen.model';

/**
 * Card `catalog.md` §1–§7: năm endpoint CRUD, xuất và nhập DÙNG CHUNG của mọi danh mục — viết MỘT lần theo khoá tài nguyên
 * (như `LibraryService`); mỗi tài nguyên chỉ thêm hàm map bản ghi của nó (`list`, `get`) ở service riêng. Đường dẫn ngắn:
 * interceptor ghép base (F19). `list`, `get` KHÔNG mang `MAN_TU_HIEN_LOI` — hộp lỗi của interceptor là chỗ hiện lần tải hỏng
 * (K12, K14); mọi lệnh ghi mang cờ (F43) vì lỗi vào ô hay hộp của màn. Ghi không retry (F52); mỗi lời gọi có timeout (F42).
 * `POST` trả `{ id }` (hay `{ ids }` ở sản phẩm), `PUT` trả `null`: màn tải lại danh sách sau khi ghi để có `version` mới.
 */
@Injectable({ providedIn: 'root' })
export class CatalogApiService {
  private readonly http = inject(HttpClient);
  private readonly ctx = new HttpContext().set(MAN_TU_HIEN_LOI, true);

  list<TDto, TModel>(
    resource: NongNghiepResource,
    query: PageQuery,
    mapRecord: (dto: TDto) => TModel,
  ): Observable<PagedList<TModel>> {
    return danhSachTrang<TDto, TModel>(
      this.http,
      nongNghiepApiPath(resource),
      query,
      mapRecord,
    ).pipe(timeout(TIMEOUT_MAC_DINH));
  }

  /** Một bản ghi cho hộp xem và form Sửa (§2); 404 đi đường chung của interceptor. */
  get<TDto, TModel>(
    resource: NongNghiepResource,
    id: string,
    mapRecord: (dto: TDto) => TModel,
  ): Observable<TModel> {
    return theoId<TDto, TModel>(this.http, nongNghiepApiPath(resource), id, mapRecord).pipe(
      timeout(TIMEOUT_MAC_DINH),
    );
  }

  create(resource: NongNghiepResource, payload: object): Observable<unknown> {
    return this.http
      .post<ApiResult<unknown>>(nongNghiepApiPath(resource), payload, { context: this.ctx })
      .pipe(timeout(TIMEOUT_MAC_DINH), map(unwrapData));
  }

  /** `payload` mang `version` từ lần `GET` gần nhất; lệch thì 409 `CORE.CONCURRENCY.CONFLICT`, không ghi gì. */
  update(resource: NongNghiepResource, id: string, payload: object): Observable<void> {
    return this.http
      .put<ApiResult<null>>(`${nongNghiepApiPath(resource)}/${id}`, payload, { context: this.ctx })
      .pipe(
        timeout(TIMEOUT_MAC_DINH),
        map(() => undefined),
      );
  }

  /** Xoá mềm; đang được dùng thì 422 `NONGNGHIEP.<TN>.IN_USE` — màn mở hộp "đang được dùng". */
  delete(resource: NongNghiepResource, id: string): Observable<void> {
    return this.http
      .delete<ApiResult<null>>(`${nongNghiepApiPath(resource)}/${id}`, { context: this.ctx })
      .pipe(
        timeout(TIMEOUT_MAC_DINH),
        map(() => undefined),
      );
  }

  /**
   * `GET <tài-nguyên>/export` (§6): CÙNG tìm, lọc, sắp xếp với danh sách đang xem, bỏ `page`, `pageSize`, cộng `format=xlsx`.
   * Qua `HttpClient` thành blob; mang `CO_TAC_DUNG_PHU` để interceptor gắn `X-XSRF-TOKEN`. Không mang `MAN_TU_HIEN_LOI`:
   * lỗi của máy chủ đi hộp lỗi của interceptor.
   */
  export(resource: NongNghiepResource, q: CatalogExportQuery): Observable<HttpResponse<Blob>> {
    const thamSo: Record<string, string | boolean | undefined> = {
      ...q.filters,
      searchText: q.searchText,
      sortBy: q.sortBy,
      sortDescending: q.sortDescending,
    };
    let params = new HttpParams();
    for (const [ten, giaTri] of Object.entries(thamSo)) {
      if (giaTri !== undefined && giaTri !== '') params = params.set(ten, String(giaTri));
    }
    params = params.set('format', 'xlsx');
    return this.http
      .get(`${nongNghiepApiPath(resource)}/export`, {
        params,
        responseType: 'blob',
        observe: 'response',
        context: new HttpContext().set(CO_TAC_DUNG_PHU, true),
      })
      .pipe(timeout(TIMEOUT_XUAT_FILE));
  }

  /** Nguồn của hộp nhập tệp (§7): luồng chung của Core nối `…/import/template` và `…/import`. */
  importSource(
    resource: NongNghiepResource,
    fields: readonly KhaiBaoTruong[],
    translate: TranslateService,
  ): NguonNhapTep {
    return dungNguonNhapHttp(this.http, nongNghiepApiPath(resource), fields, { translate });
  }
}
