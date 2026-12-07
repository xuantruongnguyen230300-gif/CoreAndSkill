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
import { AGRI_PRODUCT_IMPORT_FIELDS } from '../models/agri-product-import';
import type { AgriProductDto } from '../models/agri-product.dto';
import type { AgriProduct } from '../models/agri-product.model';
import { mapAgriProduct } from './agri-products.mapper';

/**
 * Card Sản phẩm nông nghiệp — endpoint `nong-nghiep/agri-products`; CRUD, xuất, nhập dùng chung của `CatalogApiService`.
 * `POST` nhận NHIỀU dòng một lần (`{ cropSpeciesId, items }`, trọn hoặc không); `PUT` một dòng.
 */
@Injectable({ providedIn: 'root' })
export class AgriProductsService implements CatalogRecordApi<AgriProduct> {
  private readonly api = inject(CatalogApiService);

  list(query: PageQuery): Observable<PagedList<AgriProduct>> {
    return this.api.list<AgriProductDto, AgriProduct>('agri-products', query, mapAgriProduct);
  }

  get(id: string): Observable<AgriProduct> {
    return this.api.get<AgriProductDto, AgriProduct>('agri-products', id, mapAgriProduct);
  }

  create(payload: object): Observable<unknown> {
    return this.api.create('agri-products', payload);
  }

  update(id: string, payload: object): Observable<void> {
    return this.api.update('agri-products', id, payload);
  }

  delete(id: string): Observable<void> {
    return this.api.delete('agri-products', id);
  }

  export(
    query: CatalogExportQuery,
  ): ReturnType<NonNullable<CatalogRecordApi<AgriProduct>['export']>> {
    return this.api.export('agri-products', query);
  }

  importSource(translate: TranslateService): NguonNhapTep {
    return this.api.importSource('agri-products', AGRI_PRODUCT_IMPORT_FIELDS, translate);
  }
}
