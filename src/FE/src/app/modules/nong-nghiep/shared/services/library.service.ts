import { HttpClient, HttpContext, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, map, timeout } from 'rxjs';

import { ApiResult, MAN_TU_HIEN_LOI } from '../../../../core/http/api-result.model';
import type { PagedList } from '../../../../core/http/paged.model';
import { TIMEOUT_MAC_DINH } from '../../../../core/http/timeout';
import { unwrapData } from '../../../../core/http/unwrap';
import type {
  LibraryCopyRequest,
  LibraryCopyResultDto,
  LibraryItemDto,
} from '../models/library.dto';
import type { LibraryCopyResult, LibraryItem, LibraryQuery } from '../models/library.model';
import { type LibraryResource, nongNghiepApiPath } from '../models/nong-nghiep-resources';
import { mapLibraryCopyResult, mapLibraryItem, toLibraryParams } from './library.mapper';

/**
 * Card `library.md` §1–§2: hai endpoint DÙNG CHUNG của mười một danh mục có *Thêm từ hệ thống* — `GET <tài-nguyên>/library`
 * và `POST <tài-nguyên>/library/copy`. Viết MỘT lần theo khoá tài nguyên: mỗi màn truyền khoá của nó, không có service theo
 * tài nguyên. Cả hai request mang `MAN_TU_HIEN_LOI`: hộp tự hiện lỗi (lỗi tải ở khối của danh sách, `CODE_TAKEN` ở `Alert`
 * đầu hộp — K10); lớp lỗi xuyên suốt vẫn đi qua interceptor. Lệnh ghi không retry (F52); mỗi lời gọi có timeout (F42).
 */
@Injectable({ providedIn: 'root' })
export class LibraryService {
  private readonly http = inject(HttpClient);
  private readonly ctx = new HttpContext().set(MAN_TU_HIEN_LOI, true);

  list(resource: LibraryResource, query: LibraryQuery): Observable<PagedList<LibraryItem>> {
    return this.http
      .get<ApiResult<PagedList<LibraryItemDto>>>(`${nongNghiepApiPath(resource)}/library`, {
        params: new HttpParams({ fromObject: toLibraryParams(query) }),
        context: this.ctx,
      })
      .pipe(
        timeout(TIMEOUT_MAC_DINH),
        map(unwrapData),
        map((trang) => ({ ...trang, items: trang.items.map(mapLibraryItem) })),
      );
  }

  /** Sao chép các bản mẫu đã chọn — một giao dịch, trọn hoặc không. Cần cả `add-from-system` lẫn `create` (`CH-BR-08`). */
  copy(resource: LibraryResource, keys: readonly string[]): Observable<LibraryCopyResult> {
    const body: LibraryCopyRequest = { keys };
    return this.http
      .post<ApiResult<LibraryCopyResultDto>>(`${nongNghiepApiPath(resource)}/library/copy`, body, {
        context: this.ctx,
      })
      .pipe(timeout(TIMEOUT_MAC_DINH), map(unwrapData), map(mapLibraryCopyResult));
  }
}
