import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';

import type { PagedList, PageQuery } from '../../../../core/http/paged.model';
import type {
  CatalogExportQuery,
  CatalogRecordApi,
} from '../../shared/catalog/models/catalog-screen.model';
import { CatalogApiService } from '../../shared/catalog/services/catalog-api.service';
import type { CropGroupDto } from '../models/crop-group.dto';
import type { CropGroup } from '../models/crop-group.model';
import { mapCropGroup } from './crop-groups.mapper';

/**
 * Card Nhóm nuôi trồng — endpoint `nong-nghiep/crop-groups`. Phần CRUD, xuất dùng chung của `CatalogApiService`; service này
 * chỉ thêm hàm map bản ghi. KHÔNG có nhập tệp (card không khai hai endpoint `import`).
 */
@Injectable({ providedIn: 'root' })
export class CropGroupsService implements CatalogRecordApi<CropGroup> {
  private readonly api = inject(CatalogApiService);

  list(query: PageQuery): Observable<PagedList<CropGroup>> {
    return this.api.list<CropGroupDto, CropGroup>('crop-groups', query, mapCropGroup);
  }

  get(id: string): Observable<CropGroup> {
    return this.api.get<CropGroupDto, CropGroup>('crop-groups', id, mapCropGroup);
  }

  create(payload: object): Observable<unknown> {
    return this.api.create('crop-groups', payload);
  }

  update(id: string, payload: object): Observable<void> {
    return this.api.update('crop-groups', id, payload);
  }

  delete(id: string): Observable<void> {
    return this.api.delete('crop-groups', id);
  }

  export(
    query: CatalogExportQuery,
  ): ReturnType<NonNullable<CatalogRecordApi<CropGroup>['export']>> {
    return this.api.export('crop-groups', query);
  }

  importSource(): null {
    return null;
  }
}
