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
import { EQUIPMENT_IMPORT_FIELDS } from '../models/equipment-import';
import type { EquipmentDto } from '../models/equipment.dto';
import type { Equipment } from '../models/equipment.model';
import { mapEquipment } from './equipment.mapper';

/** Card Thiết bị – dụng cụ — endpoint `nong-nghiep/equipment`; CRUD, xuất, nhập dùng chung của `CatalogApiService`. */
@Injectable({ providedIn: 'root' })
export class EquipmentService implements CatalogRecordApi<Equipment> {
  private readonly api = inject(CatalogApiService);

  list(query: PageQuery): Observable<PagedList<Equipment>> {
    return this.api.list<EquipmentDto, Equipment>('equipment', query, mapEquipment);
  }

  get(id: string): Observable<Equipment> {
    return this.api.get<EquipmentDto, Equipment>('equipment', id, mapEquipment);
  }

  create(payload: object): Observable<unknown> {
    return this.api.create('equipment', payload);
  }

  update(id: string, payload: object): Observable<void> {
    return this.api.update('equipment', id, payload);
  }

  delete(id: string): Observable<void> {
    return this.api.delete('equipment', id);
  }

  export(
    query: CatalogExportQuery,
  ): ReturnType<NonNullable<CatalogRecordApi<Equipment>['export']>> {
    return this.api.export('equipment', query);
  }

  importSource(translate: TranslateService): NguonNhapTep {
    return this.api.importSource('equipment', EQUIPMENT_IMPORT_FIELDS, translate);
  }
}
