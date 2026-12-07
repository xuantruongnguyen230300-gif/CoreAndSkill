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
import { CROP_VARIETY_IMPORT_FIELDS } from '../models/crop-variety-import';
import type { CropVarietyDto } from '../models/crop-variety.dto';
import type { CropVariety } from '../models/crop-variety.model';
import { mapCropVariety } from './crop-varieties.mapper';

/**
 * Card Giống cây trồng — endpoint `nong-nghiep/crop-varieties`; CRUD, xuất, nhập dùng chung của `CatalogApiService`. Hình ảnh của
 * giống chưa có (card: chờ tài nguyên tệp đính kèm) nên service không có hàm nào về ảnh.
 */
@Injectable({ providedIn: 'root' })
export class CropVarietiesService implements CatalogRecordApi<CropVariety> {
  private readonly api = inject(CatalogApiService);

  list(query: PageQuery): Observable<PagedList<CropVariety>> {
    return this.api.list<CropVarietyDto, CropVariety>('crop-varieties', query, mapCropVariety);
  }

  get(id: string): Observable<CropVariety> {
    return this.api.get<CropVarietyDto, CropVariety>('crop-varieties', id, mapCropVariety);
  }

  create(payload: object): Observable<unknown> {
    return this.api.create('crop-varieties', payload);
  }

  update(id: string, payload: object): Observable<void> {
    return this.api.update('crop-varieties', id, payload);
  }

  delete(id: string): Observable<void> {
    return this.api.delete('crop-varieties', id);
  }

  export(
    query: CatalogExportQuery,
  ): ReturnType<NonNullable<CatalogRecordApi<CropVariety>['export']>> {
    return this.api.export('crop-varieties', query);
  }

  importSource(translate: TranslateService): NguonNhapTep {
    return this.api.importSource('crop-varieties', CROP_VARIETY_IMPORT_FIELDS, translate);
  }
}
