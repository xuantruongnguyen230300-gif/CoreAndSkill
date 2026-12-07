/** `MONTH` Tháng → `month`, `WEEK` → `week`, `QUARTER` → `quarter`, `CUSTOM` → `custom` (khoá dịch `…cycle.<giá-trị>`). */
export type YieldCycle = 'month' | 'week' | 'quarter' | 'custom';

/** `UPCOMING` → `upcoming`, `RUNNING` → `running`, `CLOSED` → `closed`: máy chủ tính, FE không tự so ngày (`DBSL-BR-06`). */
export type YieldStatus = 'upcoming' | 'running' | 'closed';

/** Trạng thái mùa vụ viết thường: kỳ chỉ sửa, nhập số được khi mùa vụ còn `created` hay `running` (`DBSL-AC-04.8`). */
export type YieldSeasonStatus = 'created' | 'running' | 'completed' | 'cancelled';

/** Kỳ dự báo — model màn hình (spec màn 59, card `yield-forecasts.md` §1). Bảy field cuối chỉ có ở chi tiết. */
export interface YieldPeriod {
  readonly id: string;
  /** Tên tự sinh do máy chủ (`DBSL-AC-01.10`). */
  readonly name: string;
  readonly seasonId: string;
  readonly seasonName: string;
  readonly seasonStatus: YieldSeasonStatus;
  readonly productionGroupId: string;
  readonly productionGroupName: string;
  readonly cycle: YieldCycle;
  readonly startDate: string;
  readonly endDate: string;
  readonly status: YieldStatus;
  /** Tổng các dòng nông hộ trong phạm vi người xem; `null` khi chưa dòng nào. */
  readonly forecast: number | null;
  readonly householdCount: number;
  readonly unit: string | null;
  readonly createdAt: string | null;
  readonly createdBy: string | null;
  readonly updatedAt: string | null;
  readonly updatedBy: string | null;
  readonly version: string;
  // ---- chỉ chi tiết ----
  readonly cropSpeciesName: string | null;
  readonly cropVarietyName: string | null;
  readonly mainProductName: string | null;
  readonly processName: string | null;
  readonly standard: string | null;
  readonly expectedYield: number | null;
  readonly expectedYieldUnit: string | null;
}

/** Bốn thẻ của dải tổng (card §3): do máy chủ tính, FE không tự cộng. */
export interface YieldSummary {
  readonly periodCount: number;
  readonly householdCount: number;
  readonly expectedYield: number | null;
  readonly expectedYieldUnit: string | null;
  readonly currentForecast: number | null;
  readonly currentForecastUnit: string | null;
  /** Khác đơn vị tính: giá trị thẻ `null` kèm cờ này → "-" cộng "Nhiều đơn vị tính" (`DBSL-AC-03.10`). */
  readonly hasMultipleUnits: boolean;
}

/** Dòng "Dự báo theo nông hộ": một dòng cho mỗi nông hộ có vườn trong mùa vụ, kể cả hộ chưa nhập. */
export interface YieldEntry {
  readonly householdId: string;
  readonly householdName: string;
  readonly householdActive: boolean;
  /** `null` khi hộ chưa nhập. */
  readonly quantity: number | null;
  readonly unit: string | null;
  readonly updatedAt: string | null;
  readonly updatedBy: string | null;
}

/** Bốn loại kỳ theo thứ tự trong ô chọn: mã dây → giá trị model. */
export const YIELD_CYCLES = [
  ['MONTH', 'month'],
  ['WEEK', 'week'],
  ['QUARTER', 'quarter'],
  ['CUSTOM', 'custom'],
] as const;

/** Mã lỗi riêng của dự báo (card §4–§9); câu ở `loi.<mã>`. */
export const YIELD_ERROR = {
  notFound: 'NONGNGHIEP.YIELD_FORECAST.NOT_FOUND',
  invalidStatus: 'NONGNGHIEP.YIELD_FORECAST.INVALID_STATUS',
  seasonInvalidStatus: 'NONGNGHIEP.YIELD_FORECAST.SEASON_INVALID_STATUS',
  householdNotFound: 'NONGNGHIEP.YIELD_FORECAST.HOUSEHOLD_NOT_FOUND',
  fieldLocked: 'NONGNGHIEP.YIELD_FORECAST.FIELD_LOCKED',
  conflict: 'CORE.CONCURRENCY.CONFLICT',
} as const;

/** Số chữ số thập phân tối đa của sản lượng dự báo (card §9). */
export const YIELD_QUANTITY_PLACES = 4;
