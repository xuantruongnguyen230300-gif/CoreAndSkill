import { HttpClient, HttpContext, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, map, timeout } from 'rxjs';

import { type ApiResult, MAN_TU_HIEN_LOI } from '../../../../core/http/api-result.model';
import { theoId } from '../../../../core/http/crud';
import type { PagedList, PageQuery } from '../../../../core/http/paged.model';
import { TIMEOUT_MAC_DINH } from '../../../../core/http/timeout';
import { unwrapData } from '../../../../core/http/unwrap';
import { CatalogApiService } from '../../shared/catalog/services/catalog-api.service';
import { nongNghiepApiPath } from '../../shared/models/nong-nghiep-resources';
import type {
  ProcessLibraryDto,
  ProcessVersionDto,
  ProductionProcessDto,
  ProductionProcessPayload,
} from '../models/production-process.dto';
import type {
  ProcessLibraryItem,
  ProcessVersion,
  ProductionProcess,
} from '../models/production-process.model';
import {
  mapLibraryItem,
  mapProcessVersion,
  mapProductionProcess,
} from './production-processes.mapper';

const RESOURCE = 'production-processes';
const BASE = nongNghiepApiPath(RESOURCE);

/**
 * Card Quy trình sản xuất (`production-processes.md`): endpoint `nong-nghiep/production-processes`. CRUD cơ bản dùng chung của
 * `CatalogApiService` (đọc không mang cờ tự hiện lỗi — hộp lỗi của interceptor là chỗ hiện lần tải hỏng); lệnh chuyển trạng
 * thái, nhân bản, thư viện đi `HttpClient` với `MAN_TU_HIEN_LOI` (lỗi vào hộp hay ô của màn — F43). Ghi không retry (F52), mỗi
 * lời gọi có timeout (F42). `publish` và `deactivate` đòi `version` của lần đọc ngay trước (409 khi lệch).
 */
@Injectable({ providedIn: 'root' })
export class ProductionProcessesService {
  private readonly api = inject(CatalogApiService);
  private readonly http = inject(HttpClient);
  private readonly ctx = new HttpContext().set(MAN_TU_HIEN_LOI, true);

  // ---- §2–§5, §10 ----
  list(query: PageQuery): Observable<PagedList<ProductionProcess>> {
    return this.api.list<ProductionProcessDto, ProductionProcess>(
      RESOURCE,
      query,
      mapProductionProcess,
    );
  }

  get(id: string): Observable<ProductionProcess> {
    return this.api.get<ProductionProcessDto, ProductionProcess>(
      RESOURCE,
      id,
      mapProductionProcess,
    );
  }

  /** Lưu nháp lần đầu: `201 { id }`. */
  create(payload: ProductionProcessPayload): Observable<{ readonly id: string }> {
    return this.api.create(RESOURCE, payload) as Observable<{ readonly id: string }>;
  }

  update(id: string, payload: ProductionProcessPayload): Observable<void> {
    return this.api.update(RESOURCE, id, payload);
  }

  delete(id: string): Observable<void> {
    return this.api.delete(RESOURCE, id);
  }

  // ---- §6, §7, §11 ----
  /** Xuất bản: chụp bản đang soạn thành phiên bản kế tiếp. Trả số phiên bản. */
  publish(id: string, version: string): Observable<number> {
    return this.http
      .post<ApiResult<{ versionNo: number }>>(
        `${BASE}/${id}/publish`,
        { version },
        { context: this.ctx },
      )
      .pipe(
        timeout(TIMEOUT_MAC_DINH),
        map(unwrapData),
        map((d) => d.versionNo),
      );
  }

  deactivate(id: string, version: string): Observable<void> {
    return this.http
      .post<ApiResult<null>>(`${BASE}/${id}/deactivate`, { version }, { context: this.ctx })
      .pipe(
        timeout(TIMEOUT_MAC_DINH),
        map(() => undefined),
      );
  }

  /** Nhân bản bản đang soạn thành bản nháp mới (`201 { id }`). */
  duplicate(id: string): Observable<{ readonly id: string }> {
    return this.http
      .post<ApiResult<{ id: string }>>(`${BASE}/${id}/duplicate`, null, { context: this.ctx })
      .pipe(timeout(TIMEOUT_MAC_DINH), map(unwrapData));
  }

  // ---- §8, §9 ----
  versions(id: string): Observable<readonly ProcessVersion[]> {
    return this.http.get<ApiResult<readonly ProcessVersionDto[]>>(`${BASE}/${id}/versions`).pipe(
      timeout(TIMEOUT_MAC_DINH),
      map(unwrapData),
      map((list) => list.map(mapProcessVersion)),
    );
  }

  versionOf(id: string, versionNo: number): Observable<ProductionProcess> {
    return theoId<ProductionProcessDto, ProductionProcess>(
      this.http,
      `${BASE}/${id}/versions`,
      String(versionNo),
      mapProductionProcess,
    ).pipe(timeout(TIMEOUT_MAC_DINH));
  }

  // ---- §12–§14 ----
  library(search: string): Observable<readonly ProcessLibraryItem[]> {
    const params = search === '' ? new HttpParams() : new HttpParams().set('search', search);
    return this.http
      .get<ApiResult<readonly ProcessLibraryDto[]>>(`${BASE}/library`, {
        params,
        context: this.ctx,
      })
      .pipe(
        timeout(TIMEOUT_MAC_DINH),
        map(unwrapData),
        map((list) => list.map(mapLibraryItem)),
      );
  }

  libraryItem(key: string): Observable<ProcessLibraryItem> {
    return this.http
      .get<ApiResult<ProcessLibraryDto>>(`${BASE}/library/${encodeURIComponent(key)}`, {
        context: this.ctx,
      })
      .pipe(timeout(TIMEOUT_MAC_DINH), map(unwrapData), map(mapLibraryItem));
  }

  /** Sao chép một mẫu thành bản nháp của đơn vị — một giao dịch, trọn hoặc không (`201 { id }`). */
  copyFromLibrary(key: string): Observable<{ readonly id: string }> {
    return this.http
      .post<ApiResult<{ id: string }>>(`${BASE}/library/${encodeURIComponent(key)}/copy`, null, {
        context: this.ctx,
      })
      .pipe(timeout(TIMEOUT_MAC_DINH), map(unwrapData));
  }
}
