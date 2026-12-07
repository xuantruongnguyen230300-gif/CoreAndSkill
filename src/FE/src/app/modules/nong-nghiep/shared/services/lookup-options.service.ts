import { HttpClient, HttpContext, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, map, timeout } from 'rxjs';

import { ApiResult, MAN_TU_HIEN_LOI } from '../../../../core/http/api-result.model';
import type { PagedList } from '../../../../core/http/paged.model';
import { TIMEOUT_MAC_DINH } from '../../../../core/http/timeout';
import { unwrapData } from '../../../../core/http/unwrap';
import type { LookupItemDto } from '../models/lookup.dto';
import type { LookupItem } from '../models/lookup.model';
import { type NongNghiepResource, nongNghiepApiPath } from '../models/nong-nghiep-resources';

/** Trần cỡ trang của card (`catalog.md` §1: `pageSize` 1..200) — nhóm, nông hộ của một đơn vị vừa đủ một trang đầu. */
const PAGE_SIZE_MAX = 200;

/**
 * Nguồn của các ô chọn ở màn Tổ chức sản xuất (nhóm sản xuất, nông hộ, loài, sản phẩm): đọc danh sách của CHÍNH tài
 * nguyên đó, một trang tối đa 200 mục, xếp theo tên. Mang `MAN_TU_HIEN_LOI`: thiếu quyền `read` của tài nguyên nguồn thì ô
 * chọn trống, không mở hộp lỗi cho một việc phụ (lớp lỗi xuyên suốt vẫn mở hộp — F41).
 */
@Injectable({ providedIn: 'root' })
export class LookupOptionsService {
  private readonly http = inject(HttpClient);
  private readonly ctx = new HttpContext().set(MAN_TU_HIEN_LOI, true);

  /** `filters`: bộ lọc của card (`isActive`, `productionGroupId`, `cropSpeciesId`…). */
  items(
    resource: NongNghiepResource,
    filters: Readonly<Record<string, string>> = {},
  ): Observable<readonly LookupItem[]> {
    const params = new HttpParams({
      fromObject: { ...filters, pageSize: PAGE_SIZE_MAX, sortBy: 'name' },
    });
    return this.http
      .get<ApiResult<PagedList<LookupItemDto>>>(nongNghiepApiPath(resource), {
        params,
        context: this.ctx,
      })
      .pipe(
        timeout(TIMEOUT_MAC_DINH),
        map(unwrapData),
        map((trang) => trang.items.map(mapLookupItem)),
      );
  }
}

export function mapLookupItem(dto: LookupItemDto): LookupItem {
  return { id: dto.id, code: dto.code ?? '', name: dto.name, active: dto.isActive !== false };
}
