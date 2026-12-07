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
import { PESTICIDE_IMPORT_FIELDS } from '../models/pesticide-import';
import type { PesticideDto } from '../models/pesticide.dto';
import type { Pesticide } from '../models/pesticide.model';
import { mapPesticide } from './pesticides.mapper';

/** Card Thuốc bảo vệ thực vật — endpoint `nong-nghiep/pesticides`; CRUD, xuất, nhập dùng chung của `CatalogApiService`. */
@Injectable({ providedIn: 'root' })
export class PesticidesService implements CatalogRecordApi<Pesticide> {
  private readonly api = inject(CatalogApiService);

  list(query: PageQuery): Observable<PagedList<Pesticide>> {
    return this.api.list<PesticideDto, Pesticide>('pesticides', query, mapPesticide);
  }

  get(id: string): Observable<Pesticide> {
    return this.api.get<PesticideDto, Pesticide>('pesticides', id, mapPesticide);
  }

  create(payload: object): Observable<unknown> {
    return this.api.create('pesticides', payload);
  }

  update(id: string, payload: object): Observable<void> {
    return this.api.update('pesticides', id, payload);
  }

  delete(id: string): Observable<void> {
    return this.api.delete('pesticides', id);
  }

  export(
    query: CatalogExportQuery,
  ): ReturnType<NonNullable<CatalogRecordApi<Pesticide>['export']>> {
    return this.api.export('pesticides', query);
  }

  importSource(translate: TranslateService): NguonNhapTep {
    return this.api.importSource('pesticides', PESTICIDE_IMPORT_FIELDS, translate);
  }
}
