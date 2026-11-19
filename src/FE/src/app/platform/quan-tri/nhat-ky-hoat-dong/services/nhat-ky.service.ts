import { HttpClient, HttpContext } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, map } from 'rxjs';

import { ApiResult, MAN_TU_HIEN_LOI } from '../../../../core/http/api-result.model';
import { danhSachTrang } from '../../../../core/http/crud';
import { PagedList, PageQuery } from '../../../../core/http/paged.model';
import { unwrapData } from '../../../../core/http/unwrap';
import type { ChiTietNhatKyDto, NhatKyHoatDongDto } from '../models/nhat-ky.dto';
import type { ChiTietNhatKy, NhatKyHoatDong } from '../models/nhat-ky.model';
import { mapChiTietNhatKy, mapNhatKy } from './nhat-ky.mapper';

/**
 * contracts/audit-logs.md. `danhSach` KHÔNG mang `MAN_TU_HIEN_LOI` — lỗi tải danh sách đi hộp thông báo lỗi của
 * interceptor, lưới vào `error` (Design/Screens/13-nhat-ky-hoat-dong.md). `chiTiet` MANG cờ: trang tự hiện
 * `record-not-found` hay khối lỗi tải. Chỉ đọc — không lời gọi ghi nào.
 */
@Injectable({ providedIn: 'root' })
export class NhatKyService {
  private readonly http = inject(HttpClient);
  private readonly duongDan = '/core/audit-logs';

  /** `q.filters` mang `from`, `to` bắt buộc, `actor`, `actionCode` tuỳ chọn — tên trên dây (§1). */
  danhSach(q: PageQuery): Observable<PagedList<NhatKyHoatDong>> {
    return danhSachTrang<NhatKyHoatDongDto, NhatKyHoatDong>(this.http, this.duongDan, q, mapNhatKy);
  }

  chiTiet(id: string): Observable<ChiTietNhatKy> {
    return this.http
      .get<ApiResult<ChiTietNhatKyDto>>(`${this.duongDan}/${id}`, {
        context: new HttpContext().set(MAN_TU_HIEN_LOI, true),
      })
      .pipe(map(unwrapData), map(mapChiTietNhatKy));
  }
}
