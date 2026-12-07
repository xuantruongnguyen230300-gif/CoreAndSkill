import { HttpClient, HttpContext } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, map, timeout } from 'rxjs';

import { type ApiResult, MAN_TU_HIEN_LOI } from '../../../../core/http/api-result.model';
import type { PagedList, PageQuery } from '../../../../core/http/paged.model';
import { TIMEOUT_MAC_DINH } from '../../../../core/http/timeout';
import type { CatalogRecordApi } from '../../shared/catalog/models/catalog-screen.model';
import { CatalogApiService } from '../../shared/catalog/services/catalog-api.service';
import { nongNghiepApiPath } from '../../shared/models/nong-nghiep-resources';
import type {
  DiseaseRegulationDto,
  DiseaseRegulationStatusPayload,
} from '../models/disease-regulation.dto';
import type { DiseaseRegulation } from '../models/disease-regulation.model';
import { mapDiseaseRegulation } from './disease-regulations.mapper';

const RESOURCE = 'disease-regulations';

/**
 * Card Quy định xử lý dịch bệnh, dịch hại — endpoint `nong-nghiep/disease-regulations`; CRUD dùng chung của
 * `CatalogApiService`. KHÔNG xuất, KHÔNG nhập, KHÔNG thư viện mẫu. Bật/tắt Hoạt động là lệnh riêng `PUT …/{id}/status` (card
 * §5, quyền `update-status`): `PUT` sửa không nhận `isActive`.
 */
@Injectable({ providedIn: 'root' })
export class DiseaseRegulationsService implements CatalogRecordApi<DiseaseRegulation> {
  private readonly api = inject(CatalogApiService);
  private readonly http = inject(HttpClient);
  private readonly ctx = new HttpContext().set(MAN_TU_HIEN_LOI, true);

  list(query: PageQuery): Observable<PagedList<DiseaseRegulation>> {
    return this.api.list<DiseaseRegulationDto, DiseaseRegulation>(
      RESOURCE,
      query,
      mapDiseaseRegulation,
    );
  }

  get(id: string): Observable<DiseaseRegulation> {
    return this.api.get<DiseaseRegulationDto, DiseaseRegulation>(
      RESOURCE,
      id,
      mapDiseaseRegulation,
    );
  }

  create(payload: object): Observable<unknown> {
    return this.api.create(RESOURCE, payload);
  }

  update(id: string, payload: object): Observable<void> {
    return this.api.update(RESOURCE, id, payload);
  }

  delete(id: string): Observable<void> {
    return this.api.delete(RESOURCE, id);
  }

  /** Card §5: thân `{ isActive, version }`; `version` lấy từ bản ghi đang xem (lệch thì 409). */
  setActive(id: string, isActive: boolean, version: string): Observable<void> {
    const body: DiseaseRegulationStatusPayload = { isActive, version };
    return this.http
      .put<ApiResult<null>>(`${nongNghiepApiPath(RESOURCE)}/${id}/status`, body, {
        context: this.ctx,
      })
      .pipe(
        timeout(TIMEOUT_MAC_DINH),
        map(() => undefined),
      );
  }

  importSource(): null {
    return null;
  }
}
