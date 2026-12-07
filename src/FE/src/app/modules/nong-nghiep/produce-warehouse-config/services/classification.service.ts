import { HttpClient, HttpContext } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, map, timeout } from 'rxjs';

import { ApiResult, MAN_TU_HIEN_LOI } from '../../../../core/http/api-result.model';
import { TIMEOUT_MAC_DINH } from '../../../../core/http/timeout';
import { unwrapData } from '../../../../core/http/unwrap';
import type {
  ClassificationCreatePayload,
  ClassificationListDto,
  ClassificationNodeDto,
  ClassificationUpdatePayload,
} from '../models/classification.dto';
import type { ClassificationNode } from '../models/classification.model';

const BASE = '/nong-nghiep/product-classifications';

export function mapClassificationNode(dto: ClassificationNodeDto): ClassificationNode {
  return {
    id: dto.id,
    parentId: dto.parentId,
    parentName: dto.parentName,
    level: dto.level === 2 ? 2 : 1,
    name: dto.name,
    isActive: dto.isActive,
    sortOrder: dto.sortOrder,
    isLeaf: dto.isLeaf,
    inUse: dto.inUse,
    version: dto.version,
  };
}

/**
 * Card Danh mục Phân loại sản phẩm hai cấp (`produce-classifications.md`, `Status: DRAFT`): `GET` cả cây, `POST` thêm nút, `PUT` sửa
 * nút (tên, Hoạt động, thứ tự), `DELETE` xoá nút. Cây KHÔNG nằm trong thân `PUT` cấu hình: mỗi nút một lệnh, quyền riêng
 * `classification.*`. `list` KHÔNG mang `MAN_TU_HIEN_LOI` (hộp lỗi của interceptor là chỗ hiện lần tải hỏng); lệnh ghi mang cờ vì lỗi
 * vào ô hay hộp của màn (F43). Ghi không retry (F52), mỗi lời gọi có timeout (F42).
 */
@Injectable()
export class ClassificationService {
  private readonly http = inject(HttpClient);
  private readonly ctx = new HttpContext().set(MAN_TU_HIEN_LOI, true);

  /** Cả cây (tối đa 500 nút, không phân trang), kể cả nút ngừng hoạt động. */
  list(): Observable<readonly ClassificationNode[]> {
    return this.http
      .get<ApiResult<ClassificationListDto>>(BASE)
      .pipe(
        timeout(TIMEOUT_MAC_DINH),
        map(unwrapData),
        map((data) => data.items.map(mapClassificationNode)),
      );
  }

  create(payload: ClassificationCreatePayload): Observable<{ readonly id: string }> {
    return this.http
      .post<ApiResult<{ id: string }>>(BASE, payload, { context: this.ctx })
      .pipe(timeout(TIMEOUT_MAC_DINH), map(unwrapData));
  }

  update(id: string, payload: ClassificationUpdatePayload): Observable<void> {
    return this.http.put<ApiResult<null>>(`${BASE}/${id}`, payload, { context: this.ctx }).pipe(
      timeout(TIMEOUT_MAC_DINH),
      map(() => undefined),
    );
  }

  delete(id: string): Observable<void> {
    return this.http.delete<ApiResult<null>>(`${BASE}/${id}`, { context: this.ctx }).pipe(
      timeout(TIMEOUT_MAC_DINH),
      map(() => undefined),
    );
  }
}
