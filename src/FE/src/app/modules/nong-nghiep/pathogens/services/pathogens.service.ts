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
import { PATHOGEN_IMPORT_FIELDS } from '../models/pathogen-import';
import type { PathogenDto } from '../models/pathogen.dto';
import type { Pathogen } from '../models/pathogen.model';
import { mapPathogen } from './pathogens.mapper';

/** Endpoint `nong-nghiep/pathogens`; CRUD, xuất, nhập dùng chung của `CatalogApiService`. */
@Injectable({ providedIn: 'root' })
export class PathogensService implements CatalogRecordApi<Pathogen> {
  private readonly api = inject(CatalogApiService);

  list(query: PageQuery): Observable<PagedList<Pathogen>> {
    return this.api.list<PathogenDto, Pathogen>('pathogens', query, mapPathogen);
  }

  get(id: string): Observable<Pathogen> {
    return this.api.get<PathogenDto, Pathogen>('pathogens', id, mapPathogen);
  }

  create(payload: object): Observable<unknown> {
    return this.api.create('pathogens', payload);
  }

  update(id: string, payload: object): Observable<void> {
    return this.api.update('pathogens', id, payload);
  }

  delete(id: string): Observable<void> {
    return this.api.delete('pathogens', id);
  }

  export(query: CatalogExportQuery): ReturnType<NonNullable<CatalogRecordApi<Pathogen>['export']>> {
    return this.api.export('pathogens', query);
  }

  importSource(translate: TranslateService): NguonNhapTep {
    return this.api.importSource('pathogens', PATHOGEN_IMPORT_FIELDS, translate);
  }
}
