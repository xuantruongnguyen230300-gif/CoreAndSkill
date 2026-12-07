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
import { FERTILIZER_IMPORT_FIELDS } from '../models/fertilizer-import';
import type { FertilizerDto } from '../models/fertilizer.dto';
import type { Fertilizer } from '../models/fertilizer.model';
import { mapFertilizer } from './fertilizers.mapper';

/** Card Phân bón — endpoint `nong-nghiep/fertilizers`; CRUD, xuất, nhập dùng chung của `CatalogApiService`. */
@Injectable({ providedIn: 'root' })
export class FertilizersService implements CatalogRecordApi<Fertilizer> {
  private readonly api = inject(CatalogApiService);

  list(query: PageQuery): Observable<PagedList<Fertilizer>> {
    return this.api.list<FertilizerDto, Fertilizer>('fertilizers', query, mapFertilizer);
  }

  get(id: string): Observable<Fertilizer> {
    return this.api.get<FertilizerDto, Fertilizer>('fertilizers', id, mapFertilizer);
  }

  create(payload: object): Observable<unknown> {
    return this.api.create('fertilizers', payload);
  }

  update(id: string, payload: object): Observable<void> {
    return this.api.update('fertilizers', id, payload);
  }

  delete(id: string): Observable<void> {
    return this.api.delete('fertilizers', id);
  }

  export(
    query: CatalogExportQuery,
  ): ReturnType<NonNullable<CatalogRecordApi<Fertilizer>['export']>> {
    return this.api.export('fertilizers', query);
  }

  importSource(translate: TranslateService): NguonNhapTep {
    return this.api.importSource('fertilizers', FERTILIZER_IMPORT_FIELDS, translate);
  }
}
