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
import { CROP_SPECIES_IMPORT_FIELDS } from '../models/crop-species-import';
import type { CropSpeciesDto } from '../models/crop-species.dto';
import type { CropSpecies } from '../models/crop-species.model';
import { mapCropSpecies } from './crop-species.mapper';

/** Card Loài cây trồng — endpoint `nong-nghiep/crop-species`; CRUD, xuất, nhập dùng chung của `CatalogApiService`. */
@Injectable({ providedIn: 'root' })
export class CropSpeciesService implements CatalogRecordApi<CropSpecies> {
  private readonly api = inject(CatalogApiService);

  list(query: PageQuery): Observable<PagedList<CropSpecies>> {
    return this.api.list<CropSpeciesDto, CropSpecies>('crop-species', query, mapCropSpecies);
  }

  get(id: string): Observable<CropSpecies> {
    return this.api.get<CropSpeciesDto, CropSpecies>('crop-species', id, mapCropSpecies);
  }

  create(payload: object): Observable<unknown> {
    return this.api.create('crop-species', payload);
  }

  /** `PUT` thay TOÀN BỘ danh sách giai đoạn bằng `stages` gửi lên (card §1). */
  update(id: string, payload: object): Observable<void> {
    return this.api.update('crop-species', id, payload);
  }

  delete(id: string): Observable<void> {
    return this.api.delete('crop-species', id);
  }

  export(
    query: CatalogExportQuery,
  ): ReturnType<NonNullable<CatalogRecordApi<CropSpecies>['export']>> {
    return this.api.export('crop-species', query);
  }

  importSource(translate: TranslateService): NguonNhapTep {
    return this.api.importSource('crop-species', CROP_SPECIES_IMPORT_FIELDS, translate);
  }
}
