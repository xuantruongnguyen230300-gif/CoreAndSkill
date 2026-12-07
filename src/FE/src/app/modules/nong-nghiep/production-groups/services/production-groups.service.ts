import { Injectable, inject } from '@angular/core';
import { Observable, map, switchMap } from 'rxjs';

import type { PagedList, PageQuery } from '../../../../core/http/paged.model';
import { CatalogApiService } from '../../shared/catalog/services/catalog-api.service';
import type { ProductionGroupDto, ProductionGroupPayload } from '../models/production-group.dto';
import type { ProductionGroup } from '../models/production-group.model';
import { groupToPayload, mapProductionGroup } from './production-groups.mapper';

const RESOURCE = 'production-groups';

/**
 * Card Nhóm sản xuất (`production-groups.md`, chưa về lúc viết — hình dạng theo spec nghiệp vụ): endpoint
 * `nong-nghiep/production-groups`, CRUD dùng chung của `CatalogApiService`. KHÔNG nhập tệp, KHÔNG xuất ở bản đầu (spec
 * màn 49). Ngừng hoạt động và kích hoạt lại làm bằng `PUT` đủ thân (`isActive`), như mọi tài nguyên của module.
 */
@Injectable({ providedIn: 'root' })
export class ProductionGroupsService {
  private readonly api = inject(CatalogApiService);

  list(query: PageQuery): Observable<PagedList<ProductionGroup>> {
    return this.api.list<ProductionGroupDto, ProductionGroup>(RESOURCE, query, mapProductionGroup);
  }

  get(id: string): Observable<ProductionGroup> {
    return this.api.get<ProductionGroupDto, ProductionGroup>(RESOURCE, id, mapProductionGroup);
  }

  create(payload: ProductionGroupPayload): Observable<unknown> {
    return this.api.create(RESOURCE, payload);
  }

  update(id: string, payload: ProductionGroupPayload): Observable<void> {
    return this.api.update(RESOURCE, id, payload);
  }

  delete(id: string): Observable<void> {
    return this.api.delete(RESOURCE, id);
  }

  /** Đọc bản mới nhất (lấy `version`) rồi ghi lại với `isActive` đổi — cùng một tay với form Sửa. */
  setActive(id: string, active: boolean): Observable<void> {
    return this.get(id).pipe(
      switchMap((g) => this.update(id, groupToPayload(g, active))),
      map(() => undefined),
    );
  }
}
