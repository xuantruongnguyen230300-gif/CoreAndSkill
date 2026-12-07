import { HttpClient, HttpContext } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, map, timeout } from 'rxjs';

import { ApiResult, MAN_TU_HIEN_LOI } from '../../../../core/http/api-result.model';
import { TIMEOUT_MAC_DINH } from '../../../../core/http/timeout';
import { unwrapData } from '../../../../core/http/unwrap';
import type { FarmerHomeDto, HomeOverviewDto } from '../models/home.dto';
import type { FarmerHome, HomeOverview } from '../models/home.model';
import { mapFarmerHome, mapOverview } from './home.mapper';

/**
 * Hai lời đọc của trang chủ nông nghiệp — card `docs/contracts/du-an/home.md` §1 (`overview`), §2 (`farmer`); đường dẫn
 * ngắn: interceptor ghép base (luật F19). Mang `MAN_TU_HIEN_LOI` (Screens/79, *Mã lỗi → chỗ hiện*): lỗi hiện trong khối kèm
 * "Thử lại", interceptor không mở hộp chồng. Mỗi lời gọi có timeout (F42). `farmer` trả `null` khi phiên không còn liên kết
 * nông hộ nào (card §2): bình thường, không phải lỗi.
 */
@Injectable({ providedIn: 'root' })
export class HomeService {
  private readonly http = inject(HttpClient);
  private readonly ctx = new HttpContext().set(MAN_TU_HIEN_LOI, true);

  overview(): Observable<HomeOverview> {
    return this.http
      .get<ApiResult<HomeOverviewDto>>('/nong-nghiep/home/overview', { context: this.ctx })
      .pipe(timeout(TIMEOUT_MAC_DINH), map(unwrapData), map(mapOverview));
  }

  farmer(): Observable<FarmerHome | null> {
    return this.http
      .get<ApiResult<FarmerHomeDto | null>>('/nong-nghiep/home/farmer', { context: this.ctx })
      .pipe(
        timeout(TIMEOUT_MAC_DINH),
        map(unwrapData),
        map((dto) => (dto === null ? null : mapFarmerHome(dto))),
      );
  }
}
