import { HttpClient, HttpContext, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, catchError, forkJoin, map, of, timeout } from 'rxjs';

import { ApiResult, MAN_TU_HIEN_LOI } from '../../../../../core/http/api-result.model';
import type { PagedList } from '../../../../../core/http/paged.model';
import { TIMEOUT_MAC_DINH } from '../../../../../core/http/timeout';
import { unwrapData } from '../../../../../core/http/unwrap';
import type { CatalogParentDto, CatalogPricedDto } from '../../models/catalog.dto';
import type { CatalogParent } from '../../models/catalog.model';
import { type NongNghiepResource, nongNghiepApiPath } from '../../models/nong-nghiep-resources';
import { PRICE_MATERIAL_SOURCES } from '../models/catalog-units';
import { mapCatalogParent } from './catalog-lookup.mapper';

/** Trần cỡ trang của card (`catalog.md` §1: `pageSize` 1..200) — danh mục cha vài trăm mục trở xuống đủ trong một trang. */
const PAGE_SIZE_MAX = 200;

/**
 * Nguồn của ô chọn nhóm, loài (K7): đọc danh mục cha qua CHÍNH endpoint danh sách của nó, một trang tối đa 200 mục, xếp
 * theo tên (card `catalog.md` §1, ghi chú *Ô chọn của form tài nguyên con*). Lấy cả bản *Ngừng hoạt động* và mang cờ
 * `active`: form Thêm tự lọc bản hoạt động, form Sửa vẫn giữ giá trị cũ, bộ lọc của danh sách cần đủ. Mang
 * `MAN_TU_HIEN_LOI`: thiếu quyền `read` của cha thì ô chọn trống, không mở hộp lỗi cho một việc phụ; lớp lỗi xuyên suốt
 * (5xx, 403 `CORE.AUTH.*`) vẫn mở hộp (F41).
 */
@Injectable({ providedIn: 'root' })
export class CatalogLookupService {
  private readonly http = inject(HttpClient);
  private readonly ctx = new HttpContext().set(MAN_TU_HIEN_LOI, true);

  cropGroups(): Observable<readonly CatalogParent[]> {
    return this.load('crop-groups');
  }

  cropSpecies(): Observable<readonly CatalogParent[]> {
    return this.load('crop-species');
  }

  /** Hoạt chất / thành phần cho dòng của thuốc, phân bón (card `active-ingredients.md`; quyền `read` của nó). */
  activeIngredients(): Observable<readonly CatalogParent[]> {
    return this.load('active-ingredients');
  }

  /** Doanh nghiệp vật tư đầu vào cho ô của thuốc, phân bón (card `input-suppliers.md` §2). */
  inputSuppliers(): Observable<readonly CatalogParent[]> {
    return this.load('input-suppliers');
  }

  /** Dịch bệnh, dịch hại cho ô *Đối tượng phòng trừ* của thuốc (card `diseases`; quyền `read` của nó). */
  diseases(): Observable<readonly CatalogParent[]> {
    return this.load('diseases');
  }

  /** Tác nhân gây hại cho ô của dịch bệnh; mỗi dòng mang `pathogenGroup` để lọc theo nhóm tác nhân. */
  pathogens(): Observable<readonly CatalogParent[]> {
    return this.load('pathogens');
  }

  /** Vị trí gây bệnh cho ô của dịch bệnh. */
  diseaseLocations(): Observable<readonly CatalogParent[]> {
    return this.load('disease-locations');
  }

  /**
   * Vật tư của ngân hàng giá (NHG-BR-01): năm danh mục vật tư gộp một danh sách, mỗi dòng mang nhóm vật tư, phân loại, đơn vị,
   * doanh nghiệp và cờ `priced` (đã có dòng giá chưa xoá — NHG-BR-02). Một nguồn hỏng (thiếu quyền `read` của danh mục đó) chỉ
   * làm nhóm đó trống, không kéo cả ô chọn đổ theo.
   */
  materials(): Observable<readonly CatalogParent[]> {
    const lists = PRICE_MATERIAL_SOURCES.map((s) =>
      this.load(s.resource).pipe(
        map((items) => items.map((p): CatalogParent => ({ ...p, materialGroup: s.group }))),
        catchError(() => of([] as readonly CatalogParent[])),
      ),
    );
    return forkJoin([forkJoin(lists), this.pricedMaterialIds()]).pipe(
      map(([groups, priced]) =>
        groups.flat().map((p) => (priced.has(p.id) ? { ...p, priced: true } : p)),
      ),
    );
  }

  /** Id vật tư đã có dòng giá — một trang tối đa 200 dòng; vượt thì máy chủ vẫn chặn lúc ghi (`materialPriced`). */
  private pricedMaterialIds(): Observable<ReadonlySet<string>> {
    const params = new HttpParams({ fromObject: { pageSize: PAGE_SIZE_MAX } });
    return this.http
      .get<ApiResult<PagedList<CatalogPricedDto>>>(nongNghiepApiPath('price-bank'), {
        params,
        context: this.ctx,
      })
      .pipe(
        timeout(TIMEOUT_MAC_DINH),
        map(unwrapData),
        map((trang): ReadonlySet<string> => new Set(trang.items.map((i) => i.materialId))),
        catchError(() => of(new Set<string>() as ReadonlySet<string>)),
      );
  }

  private load(resource: NongNghiepResource): Observable<readonly CatalogParent[]> {
    const params = new HttpParams({
      fromObject: { pageSize: PAGE_SIZE_MAX, sortBy: 'name' },
    });
    return this.http
      .get<ApiResult<PagedList<CatalogParentDto>>>(nongNghiepApiPath(resource), {
        params,
        context: this.ctx,
      })
      .pipe(
        timeout(TIMEOUT_MAC_DINH),
        map(unwrapData),
        map((trang) => trang.items.map(mapCatalogParent)),
      );
  }
}
