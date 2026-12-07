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
import { PRICE_ITEM_IMPORT_FIELDS } from '../models/price-item-import';
import type { PriceItemDto } from '../models/price-item.dto';
import type { PriceItem } from '../models/price-item.model';
import { mapPriceItem } from './price-bank.mapper';

/** Endpoint `nong-nghiep/price-bank`; CRUD, xuất, nhập dùng chung của `CatalogApiService`. */
@Injectable({ providedIn: 'root' })
export class PriceBankService implements CatalogRecordApi<PriceItem> {
  private readonly api = inject(CatalogApiService);

  list(query: PageQuery): Observable<PagedList<PriceItem>> {
    return this.api.list<PriceItemDto, PriceItem>('price-bank', query, mapPriceItem);
  }

  get(id: string): Observable<PriceItem> {
    return this.api.get<PriceItemDto, PriceItem>('price-bank', id, mapPriceItem);
  }

  create(payload: object): Observable<unknown> {
    return this.api.create('price-bank', payload);
  }

  update(id: string, payload: object): Observable<void> {
    return this.api.update('price-bank', id, payload);
  }

  delete(id: string): Observable<void> {
    return this.api.delete('price-bank', id);
  }

  export(
    query: CatalogExportQuery,
  ): ReturnType<NonNullable<CatalogRecordApi<PriceItem>['export']>> {
    return this.api.export('price-bank', query);
  }

  importSource(translate: TranslateService): NguonNhapTep {
    return this.api.importSource('price-bank', PRICE_ITEM_IMPORT_FIELDS, translate);
  }
}
