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
import { DISEASE_IMPORT_FIELDS } from '../models/disease-import';
import type { DiseaseDto } from '../models/disease.dto';
import type { Disease } from '../models/disease.model';
import { mapDisease } from './diseases.mapper';

/** Endpoint `nong-nghiep/diseases`; CRUD, xuất, nhập dùng chung của `CatalogApiService`. */
@Injectable({ providedIn: 'root' })
export class DiseasesService implements CatalogRecordApi<Disease> {
  private readonly api = inject(CatalogApiService);

  list(query: PageQuery): Observable<PagedList<Disease>> {
    return this.api.list<DiseaseDto, Disease>('diseases', query, mapDisease);
  }

  get(id: string): Observable<Disease> {
    return this.api.get<DiseaseDto, Disease>('diseases', id, mapDisease);
  }

  create(payload: object): Observable<unknown> {
    return this.api.create('diseases', payload);
  }

  update(id: string, payload: object): Observable<void> {
    return this.api.update('diseases', id, payload);
  }

  delete(id: string): Observable<void> {
    return this.api.delete('diseases', id);
  }

  export(query: CatalogExportQuery): ReturnType<NonNullable<CatalogRecordApi<Disease>['export']>> {
    return this.api.export('diseases', query);
  }

  importSource(translate: TranslateService): NguonNhapTep {
    return this.api.importSource('diseases', DISEASE_IMPORT_FIELDS, translate);
  }
}
