import type {
  YieldEntryDto,
  YieldPeriodDto,
  YieldPeriodPayload,
  YieldSummaryDto,
} from '../models/yield-forecast.dto';
import {
  YIELD_CYCLES,
  type YieldCycle,
  type YieldEntry,
  type YieldPeriod,
  type YieldSeasonStatus,
  type YieldStatus,
  type YieldSummary,
} from '../models/yield-forecast.model';

const CYCLE: Readonly<Record<string, YieldCycle>> = Object.fromEntries(YIELD_CYCLES);
const CYCLE_WIRE: Readonly<Record<YieldCycle, string>> = {
  month: 'MONTH',
  week: 'WEEK',
  quarter: 'QUARTER',
  custom: 'CUSTOM',
};
const STATUS: Readonly<Record<string, YieldStatus>> = {
  UPCOMING: 'upcoming',
  RUNNING: 'running',
  CLOSED: 'closed',
};
const SEASON_STATUS: Readonly<Record<string, YieldSeasonStatus>> = {
  CREATED: 'created',
  IN_SEASON: 'running',
  COMPLETED: 'completed',
  CANCELLED: 'cancelled',
};

export function mapYieldPeriod(dto: YieldPeriodDto): YieldPeriod {
  return {
    id: dto.id,
    name: dto.name,
    seasonId: dto.seasonId,
    seasonName: dto.seasonName,
    seasonStatus: SEASON_STATUS[dto.seasonStatus] ?? 'created',
    productionGroupId: dto.productionGroupId,
    productionGroupName: dto.productionGroupName,
    cycle: CYCLE[dto.periodType] ?? 'custom',
    startDate: dto.startDate,
    endDate: dto.endDate,
    status: STATUS[dto.status] ?? 'upcoming',
    forecast: dto.forecast,
    householdCount: dto.householdCount,
    unit: dto.unit,
    createdAt: dto.createdAt,
    createdBy: dto.createdBy,
    updatedAt: dto.updatedAt,
    updatedBy: dto.updatedBy,
    version: dto.version,
    cropSpeciesName: dto.cropSpeciesName ?? null,
    cropVarietyName: dto.cropVarietyName ?? null,
    mainProductName: dto.mainProductName ?? null,
    processName: dto.processName ?? null,
    standard: dto.standard ?? null,
    expectedYield: dto.expectedYield ?? null,
    expectedYieldUnit: dto.expectedYieldUnit ?? null,
  };
}

export function mapYieldSummary(dto: YieldSummaryDto): YieldSummary {
  return {
    periodCount: dto.periodCount,
    householdCount: dto.householdCount,
    expectedYield: dto.expectedYield,
    expectedYieldUnit: dto.expectedYieldUnit,
    currentForecast: dto.currentForecast,
    currentForecastUnit: dto.currentForecastUnit,
    hasMultipleUnits: dto.hasMultipleUnits,
  };
}

export function mapYieldEntry(dto: YieldEntryDto): YieldEntry {
  return {
    householdId: dto.householdId,
    householdName: dto.householdName,
    householdActive: dto.householdIsActive !== false,
    quantity: dto.quantity,
    unit: dto.unit,
    updatedAt: dto.updatedAt,
    updatedBy: dto.updatedBy,
  };
}

/** Giá trị form kỳ đã đọc xong, sẵn để dựng thân lệnh Thêm / Sửa. */
export interface YieldPeriodFormValue {
  readonly seasonId: string;
  readonly cycle: YieldCycle;
  readonly startDate: string;
  readonly endDate: string;
}

/** Thân `POST …/yield-forecasts`: cả bốn field bắt buộc. */
export function toYieldCreatePayload(v: YieldPeriodFormValue): YieldPeriodPayload {
  return {
    seasonId: v.seasonId,
    periodType: CYCLE_WIRE[v.cycle],
    startDate: v.startDate,
    endDate: v.endDate,
  };
}

/** Thân `PUT …/yield-forecasts/{id}`: ba ô cộng `version`, KHÔNG có `seasonId` (không đổi mùa vụ). */
export function toYieldUpdatePayload(v: YieldPeriodFormValue, version: string): YieldPeriodPayload {
  return {
    periodType: CYCLE_WIRE[v.cycle],
    startDate: v.startDate,
    endDate: v.endDate,
    version,
  };
}
