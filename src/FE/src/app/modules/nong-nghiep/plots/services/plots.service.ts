import { Injectable, inject } from '@angular/core';
import { Observable, map, switchMap } from 'rxjs';

import type { PagedList, PageQuery } from '../../../../core/http/paged.model';
import { CatalogApiService } from '../../shared/catalog/services/catalog-api.service';
import type { PlotDto, PlotPayload } from '../models/plot.dto';
import type { Plot } from '../models/plot.model';
import { mapPlot, plotToPayload } from './plots.mapper';

const RESOURCE = 'plots';

/**
 * Card Vườn (`plots.md`, chưa về lúc viết — hình dạng theo spec nghiệp vụ `vuon-ao-chuong`): endpoint `nong-nghiep/plots`,
 * CRUD dùng chung của `CatalogApiService`. Bộ lọc `productionGroupId`, `householdId`, `isActive` (giả định). KHÔNG xuất (nguồn
 * không có); nhập tệp (VAC-US-04) chưa làm ở bản này. Ngừng hoạt động và kích hoạt lại làm bằng `PUT` đủ thân.
 */
@Injectable({ providedIn: 'root' })
export class PlotsService {
  private readonly api = inject(CatalogApiService);

  list(query: PageQuery): Observable<PagedList<Plot>> {
    return this.api.list<PlotDto, Plot>(RESOURCE, query, mapPlot);
  }

  get(id: string): Observable<Plot> {
    return this.api.get<PlotDto, Plot>(RESOURCE, id, mapPlot);
  }

  create(payload: PlotPayload): Observable<unknown> {
    return this.api.create(RESOURCE, payload);
  }

  update(id: string, payload: PlotPayload): Observable<void> {
    return this.api.update(RESOURCE, id, payload);
  }

  delete(id: string): Observable<void> {
    return this.api.delete(RESOURCE, id);
  }

  /** Đọc bản mới nhất (lấy `version`) rồi ghi lại với `isActive` đổi. */
  setActive(id: string, active: boolean): Observable<void> {
    return this.get(id).pipe(
      switchMap((p) => this.update(id, plotToPayload(p, active))),
      map(() => undefined),
    );
  }
}
