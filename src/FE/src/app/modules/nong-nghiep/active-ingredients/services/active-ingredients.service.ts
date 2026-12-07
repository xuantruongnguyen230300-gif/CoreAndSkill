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
import { ACTIVE_INGREDIENT_IMPORT_FIELDS } from '../models/active-ingredient-import';
import type { ActiveIngredientDto } from '../models/active-ingredient.dto';
import type { ActiveIngredient } from '../models/active-ingredient.model';
import { mapActiveIngredient } from './active-ingredients.mapper';

/** Card Hoạt chất / thành phần — endpoint `nong-nghiep/active-ingredients`; CRUD, xuất, nhập dùng chung của `CatalogApiService`. */
@Injectable({ providedIn: 'root' })
export class ActiveIngredientsService implements CatalogRecordApi<ActiveIngredient> {
  private readonly api = inject(CatalogApiService);

  list(query: PageQuery): Observable<PagedList<ActiveIngredient>> {
    return this.api.list<ActiveIngredientDto, ActiveIngredient>(
      'active-ingredients',
      query,
      mapActiveIngredient,
    );
  }

  get(id: string): Observable<ActiveIngredient> {
    return this.api.get<ActiveIngredientDto, ActiveIngredient>(
      'active-ingredients',
      id,
      mapActiveIngredient,
    );
  }

  create(payload: object): Observable<unknown> {
    return this.api.create('active-ingredients', payload);
  }

  update(id: string, payload: object): Observable<void> {
    return this.api.update('active-ingredients', id, payload);
  }

  delete(id: string): Observable<void> {
    return this.api.delete('active-ingredients', id);
  }

  export(
    query: CatalogExportQuery,
  ): ReturnType<NonNullable<CatalogRecordApi<ActiveIngredient>['export']>> {
    return this.api.export('active-ingredients', query);
  }

  importSource(translate: TranslateService): NguonNhapTep {
    return this.api.importSource('active-ingredients', ACTIVE_INGREDIENT_IMPORT_FIELDS, translate);
  }
}
