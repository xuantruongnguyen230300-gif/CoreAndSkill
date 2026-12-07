/**
 * Hình dạng trên dây của kỳ dự báo — card `yield-forecasts.md` §1 (cùng shape cho `items[]` của danh sách và `data` của chi tiết;
 * danh sách không có bảy field cuối). Chỉ `services/` được import tệp này (luật F10).
 */
export interface YieldPeriodDto {
  readonly id: string;
  readonly name: string;
  readonly seasonId: string;
  readonly seasonName: string;
  /** `CREATED` · `IN_SEASON` · `COMPLETED` · `CANCELLED`. */
  readonly seasonStatus: string;
  readonly productionGroupId: string;
  readonly productionGroupName: string;
  /** `MONTH` · `WEEK` · `QUARTER` · `CUSTOM`. */
  readonly periodType: string;
  readonly startDate: string;
  readonly endDate: string;
  /** `UPCOMING` · `RUNNING` · `CLOSED`. */
  readonly status: string;
  readonly closedAt: string | null;
  readonly forecast: number | null;
  readonly householdCount: number;
  readonly unit: string | null;
  readonly createdAt: string | null;
  readonly createdBy: string | null;
  readonly updatedAt: string | null;
  readonly updatedBy: string | null;
  readonly version: string;
  // ---- chỉ chi tiết ----
  readonly cropSpeciesName?: string | null;
  readonly cropVarietyName?: string | null;
  readonly mainProductName?: string | null;
  readonly processName?: string | null;
  readonly standard?: string | null;
  readonly expectedYield?: number | null;
  readonly expectedYieldUnit?: string | null;
}

/** `GET …/summary` (card §3). */
export interface YieldSummaryDto {
  readonly periodCount: number;
  readonly householdCount: number;
  readonly expectedYield: number | null;
  readonly expectedYieldUnit: string | null;
  readonly currentForecast: number | null;
  readonly currentForecastUnit: string | null;
  readonly hasMultipleUnits: boolean;
}

/** Một dòng của `GET …/{id}/entries` (card §5). */
export interface YieldEntryDto {
  readonly householdId: string;
  readonly householdCode: string | null;
  readonly householdName: string;
  readonly householdIsActive: boolean | null;
  readonly quantity: number | null;
  readonly unit: string | null;
  readonly updatedAt: string | null;
  readonly updatedBy: string | null;
}

/** Thân `POST …/yield-forecasts` (card §6); `PUT` (§7) là ba ô đầu cộng `version`, không có `seasonId`. */
export interface YieldPeriodPayload {
  readonly seasonId?: string;
  readonly periodType: string;
  readonly startDate: string;
  readonly endDate: string;
  readonly version?: string;
}
