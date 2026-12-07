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
import { DISEASE_LOCATION_IMPORT_FIELDS } from '../models/disease-location-import';
import type { DiseaseLocationDto } from '../models/disease-location.dto';
import type { DiseaseLocation } from '../models/disease-location.model';
import { mapDiseaseLocation } from './disease-locations.mapper';

/** Endpoint `nong-nghiep/disease-locations`; CRUD, xuất, nhập dùng chung của `CatalogApiService`. */
@Injectable({ providedIn: 'root' })
export class DiseaseLocationsService implements CatalogRecordApi<DiseaseLocation> {
  private readonly api = inject(CatalogApiService);

  list(query: PageQuery): Observable<PagedList<DiseaseLocation>> {
    return this.api.list<DiseaseLocationDto, DiseaseLocation>(
      'disease-locations',
      query,
      mapDiseaseLocation,
    );
  }

  get(id: string): Observable<DiseaseLocation> {
    return this.api.get<DiseaseLocationDto, DiseaseLocation>(
      'disease-locations',
      id,
      mapDiseaseLocation,
    );
  }

  create(payload: object): Observable<unknown> {
    return this.api.create('disease-locations', payload);
  }

  update(id: string, payload: object): Observable<void> {
    return this.api.update('disease-locations', id, payload);
  }

  delete(id: string): Observable<void> {
    return this.api.delete('disease-locations', id);
  }

  export(
    query: CatalogExportQuery,
  ): ReturnType<NonNullable<CatalogRecordApi<DiseaseLocation>['export']>> {
    return this.api.export('disease-locations', query);
  }

  importSource(translate: TranslateService): NguonNhapTep {
    return this.api.importSource('disease-locations', DISEASE_LOCATION_IMPORT_FIELDS, translate);
  }
}
