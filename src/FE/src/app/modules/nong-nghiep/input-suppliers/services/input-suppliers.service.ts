import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';

import type { PagedList, PageQuery } from '../../../../core/http/paged.model';
import type { CatalogRecordApi } from '../../shared/catalog/models/catalog-screen.model';
import { CatalogApiService } from '../../shared/catalog/services/catalog-api.service';
import type { InputSupplierDto } from '../models/input-supplier.dto';
import type { InputSupplier } from '../models/input-supplier.model';
import { mapInputSupplier } from './input-suppliers.mapper';

/** Card Doanh nghiệp vật tư đầu vào — endpoint `nong-nghiep/input-suppliers`; CRUD dùng chung của `CatalogApiService`. */
@Injectable({ providedIn: 'root' })
export class InputSuppliersService implements CatalogRecordApi<InputSupplier> {
  private readonly api = inject(CatalogApiService);

  list(query: PageQuery): Observable<PagedList<InputSupplier>> {
    return this.api.list<InputSupplierDto, InputSupplier>(
      'input-suppliers',
      query,
      mapInputSupplier,
    );
  }

  get(id: string): Observable<InputSupplier> {
    return this.api.get<InputSupplierDto, InputSupplier>('input-suppliers', id, mapInputSupplier);
  }

  create(payload: object): Observable<unknown> {
    return this.api.create('input-suppliers', payload);
  }

  update(id: string, payload: object): Observable<void> {
    return this.api.update('input-suppliers', id, payload);
  }

  delete(id: string): Observable<void> {
    return this.api.delete('input-suppliers', id);
  }

  /** Không có Nhập (card `input-suppliers.md`). */
  importSource(): null {
    return null;
  }
}
