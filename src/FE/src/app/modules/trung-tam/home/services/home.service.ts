import { HttpClient, HttpContext, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, map, timeout } from 'rxjs';

import { ApiResult, MAN_TU_HIEN_LOI } from '../../../../core/http/api-result.model';
import { TIMEOUT_MAC_DINH } from '../../../../core/http/timeout';
import { unwrapData } from '../../../../core/http/unwrap';
import type { OverviewDto, TopDebtorDto } from '../models/home.dto';
import type { HomeDebtor, HomeOverview } from '../models/home.model';
import { mapDebtor, mapOverview } from './home.mapper';

/**
 * Hai lời đọc của trang chủ doanh thu — card `docs/contracts/du-an/reports.md` §1 và `receivables.md` §12 (đường dẫn
 * ngắn: interceptor ghép base, luật F19). Mọi lời gọi mang `MAN_TU_HIEN_LOI` (Screens/43, *Mã lỗi → chỗ hiện*): lỗi
 * một khối hiện trong khối đó kèm "Thử lại", interceptor không mở hộp chồng; 5xx, 403 `CORE.AUTH.*` vẫn đi hộp của
 * lớp lỗi xuyên suốt. Mỗi lời gọi có timeout (F42). `month` là ngày BẤT KỲ của tháng — máy chủ chỉ dùng năm, tháng.
 */
@Injectable({ providedIn: 'root' })
export class HomeService {
  private readonly http = inject(HttpClient);
  private readonly ctx = new HttpContext().set(MAN_TU_HIEN_LOI, true);

  /** Mọi khối theo tháng một lượt: học sinh đang học, chuỗi 12 tháng, cơ cấu theo môn, top lớp, danh sách môn. */
  overview(month: string): Observable<HomeOverview> {
    return this.http
      .get<ApiResult<OverviewDto>>('/trung-tam/reports/overview', {
        params: new HttpParams().set('month', month),
        context: this.ctx,
      })
      .pipe(timeout(TIMEOUT_MAC_DINH), map(unwrapData), map(mapOverview));
  }

  /** Tối đa 10 học sinh còn nợ nhiều nhất, cộng dồn mọi tháng, mọi lớp. Chỉ gọi khi có `receivables.read` (Q-54). */
  topDebtors(): Observable<readonly HomeDebtor[]> {
    return this.http
      .get<ApiResult<readonly TopDebtorDto[]>>('/trung-tam/receivables/top-debtors', {
        context: this.ctx,
      })
      .pipe(
        timeout(TIMEOUT_MAC_DINH),
        map(unwrapData),
        map((ds) => ds.map(mapDebtor)),
      );
  }
}
