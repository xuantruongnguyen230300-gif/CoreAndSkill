import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, map, timeout } from 'rxjs';

import { ApiResult } from '../../../../core/http/api-result.model';
import type { PagedList, PageQuery } from '../../../../core/http/paged.model';
import { TIMEOUT_MAC_DINH } from '../../../../core/http/timeout';
import { unwrapData } from '../../../../core/http/unwrap';
import { nongNghiepApiPath } from '../../shared/models/nong-nghiep-resources';
import { listParams } from '../../shared/services/list-params';
import type { HarvestDetailDto, HarvestDto } from '../models/harvest.dto';
import {
  type Harvest,
  type HarvestDetail,
  type HarvestMode,
  type HarvestStatus,
  harvestModeOf,
} from '../models/harvest.model';

const BASE = nongNghiepApiPath('harvests');
/** Mặc định ngày bắt đầu giảm dần (spec màn 67; card mặc định tăng dần nhưng màn gửi `sortDescending`). */
/** Trạng thái nhiều giá trị: URL giữ chuỗi nối dấu phẩy, dây là tham số lặp (card §2). */
const OPTIONS = {
  multi: ['status'],
  defaultSort: { sortBy: 'startDate', descending: true },
} as const;
const MODE_WIRE: Readonly<Record<HarvestMode, string>> = { plan: 'PLANNED', other: 'OTHER' };
const STATUS: Readonly<Record<string, HarvestStatus>> = {
  UPCOMING: 'upcoming',
  RUNNING: 'running',
  COMPLETED: 'completed',
};

export function mapHarvest(dto: HarvestDto): Harvest {
  return {
    mode: dto.mode === 'OTHER' ? 'other' : 'plan',
    id: dto.id,
    productionGroupId: dto.productionGroupId,
    productionGroupName: dto.productionGroupName,
    seasonId: dto.seasonId,
    seasonName: dto.seasonName,
    roundNo: dto.roundNo,
    roundName: dto.roundName,
    startDate: dto.startDate,
    endDate: dto.endDate,
    householdCount: dto.householdCount,
    roundCount: dto.roundCount,
    forecastQuantity: dto.forecastQuantity,
    purchasedQuantity: dto.purchasedQuantity,
    unit: dto.unit,
    status: STATUS[dto.status] ?? 'upcoming',
  };
}

export function mapHarvestDetail(dto: HarvestDetailDto): HarvestDetail {
  return {
    ...mapHarvest(dto),
    households: dto.households.map((h) => ({
      householdId: h.householdId,
      householdCode: h.householdCode ?? '',
      householdName: h.householdName ?? '',
      purchasedQuantity: h.purchasedQuantity,
      orderCount: h.orderCount,
    })),
  };
}

/**
 * Card Thu hoạch (`harvests.md`, `Status: DRAFT`): MỘT endpoint `GET` — bản đầu CHỈ XEM (khoá quyền duy nhất `read`). Màn là tổng
 * hợp từ dự báo sản lượng và phiếu thu mua đã hoàn thành. Chế độ xem nằm trên URL là `mode=plan|other`; đi lên dây là
 * `mode=PLANNED|OTHER`. KHÔNG mang `MAN_TU_HIEN_LOI`: hộp lỗi của interceptor là chỗ hiện lần tải hỏng (K12). Hộp xem đọc chi tiết bằng
 * `GET harvests/{id}?mode=` (card §3): `id` là id kỳ dự báo ở `PLANNED`, id mùa vụ ở `OTHER` nên LUÔN kèm `mode`.
 */
@Injectable({ providedIn: 'root' })
export class HarvestsService {
  private readonly http = inject(HttpClient);

  list(query: PageQuery): Observable<PagedList<Harvest>> {
    const { mode, ...filters } = query.filters ?? {};
    const params = listParams({ ...query, filters }, OPTIONS).set(
      'mode',
      MODE_WIRE[harvestModeOf(mode)],
    );
    return this.http.get<ApiResult<PagedList<HarvestDto>>>(BASE, { params }).pipe(
      timeout(TIMEOUT_MAC_DINH),
      map(unwrapData),
      map((page) => ({ ...page, items: page.items.map(mapHarvest) })),
    );
  }

  /** §3: chi tiết một dòng kèm sản lượng theo nông hộ; 404 `NONGNGHIEP.HARVEST.NOT_FOUND` đi đường chung của interceptor. */
  get(id: string, mode: HarvestMode): Observable<HarvestDetail> {
    return this.http
      .get<ApiResult<HarvestDetailDto>>(`${BASE}/${id}`, {
        params: new HttpParams().set('mode', MODE_WIRE[mode]),
      })
      .pipe(timeout(TIMEOUT_MAC_DINH), map(unwrapData), map(mapHarvestDetail));
  }
}
