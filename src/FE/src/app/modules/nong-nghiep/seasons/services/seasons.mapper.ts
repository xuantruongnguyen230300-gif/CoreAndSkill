import { mapPlotChoice } from '../../shared/services/plot-choice.mapper';
import type {
  LaunchPreviewDto,
  LaunchResultDto,
  SeasonDto,
  SeasonPayload,
  SeasonSummaryDto,
} from '../models/season.dto';
import type {
  LaunchBlocker,
  LaunchBlockerCode,
  LaunchPreview,
  LaunchResult,
  Season,
  SeasonProcessStatus,
  SeasonStatus,
  SeasonSummary,
  SeasonType,
} from '../models/season.model';

const STATUS: Readonly<Record<string, SeasonStatus>> = {
  CREATED: 'created',
  IN_SEASON: 'running',
  COMPLETED: 'completed',
  CANCELLED: 'cancelled',
};
const SEASON_TYPE: Readonly<Record<string, SeasonType>> = { MAIN: 'main', OFF_SEASON: 'offSeason' };
const SEASON_TYPE_WIRE: Readonly<Record<SeasonType, string>> = {
  main: 'MAIN',
  offSeason: 'OFF_SEASON',
};
const PROCESS_STATUS: Readonly<Record<string, SeasonProcessStatus>> = {
  DRAFT: 'draft',
  ACTIVE: 'active',
  INACTIVE: 'stopped',
};
const BLOCKER: Readonly<Record<string, LaunchBlockerCode>> = {
  NO_PLOTS: 'noPlots',
  LAUNCH_DEADLINE_PASSED: 'deadlinePassed',
  PROCESS_VERSION_NOT_FOUND: 'processVersionNotFound',
  PLOT_INACTIVE: 'plotInactive',
  PLOT_HELD: 'plotHeld',
  INVALID_STATUS: 'invalidStatus',
};

export function mapSeason(dto: SeasonDto): Season {
  return {
    id: dto.id,
    productionGroupId: dto.productionGroupId,
    productionGroupName: dto.productionGroupName,
    productionGroupActive: dto.productionGroupIsActive,
    name: dto.name,
    field: dto.field.toLowerCase(),
    cropSpeciesId: dto.cropSpeciesId,
    cropSpeciesName: dto.cropSpeciesName,
    cropVarietyId: dto.cropVarietyId,
    cropVarietyName: dto.cropVarietyName,
    cropVarietyActive: dto.cropVarietyIsActive,
    provinceCode: dto.provinceCode,
    provinceName: dto.provinceName,
    seasonType: dto.seasonType ? (SEASON_TYPE[dto.seasonType] ?? null) : null,
    mainProductId: dto.mainProductId,
    mainProductName: dto.mainProductName,
    mainProductActive: dto.mainProductIsActive,
    processId: dto.processId,
    processName: dto.processName,
    processStatus: PROCESS_STATUS[dto.processStatus] ?? 'active',
    processVersionNo: dto.processVersionNo,
    standard: dto.standard,
    regulationId: dto.diseaseRegulationId,
    regulationName: dto.diseaseRegulationName,
    regulationActive: dto.diseaseRegulationIsActive,
    startDate: dto.startDate,
    expectedEndDate: dto.expectedEndDate,
    harvestFrom: dto.harvestFrom,
    harvestTo: dto.harvestTo,
    lastLaunchDate: dto.lastLaunchDate,
    note: dto.note,
    status: STATUS[dto.status] ?? 'created',
    launchedAt: dto.launchedAt,
    cancelReason: dto.cancelReason,
    householdCount: dto.householdCount,
    plotCount: dto.plotCount,
    areaHa: dto.areaHa,
    expectedYield: dto.expectedYield,
    yieldUnit: dto.yieldUnit,
    createdAt: dto.createdAt,
    createdBy: dto.createdBy,
    updatedAt: dto.updatedAt,
    updatedBy: dto.updatedBy,
    version: dto.version,
    plots: (dto.plots ?? []).map(mapPlotChoice),
    history: (dto.statusHistory ?? []).map((h) => ({
      status: STATUS[h.status] ?? 'created',
      at: h.at,
      reason: h.reason,
    })),
    taskCount: dto.taskCount ?? 0,
    requiredTasksOpen: dto.requiredTasksOpen ?? 0,
    productionPlanId: dto.productionPlanId ?? null,
    costPlanId: dto.costPlanId ?? null,
  };
}

export function mapSeasonSummary(dto: SeasonSummaryDto): SeasonSummary {
  return {
    seasonCount: dto.seasonCount,
    householdCount: dto.householdCount,
    areaHa: dto.areaHa,
    expectedYield: dto.expectedYield,
    yieldUnit: dto.yieldUnit,
    hasMultipleYieldUnits: dto.hasMultipleYieldUnits,
  };
}

export function mapLaunchPreview(dto: LaunchPreviewDto): LaunchPreview {
  return {
    canLaunch: dto.canLaunch,
    blockers: dto.blockers
      .map((b): LaunchBlocker | null => {
        const code = BLOCKER[b.code];
        return code === undefined ? null : { code, params: b.params ?? {} };
      })
      .filter((b): b is LaunchBlocker => b !== null),
    processName: dto.processName ?? '',
    processVersionNo: dto.processVersionNo ?? 0,
    taskCount: dto.taskCount ?? 0,
    plotCount: dto.plotCount ?? 0,
    householdCount: dto.householdCount ?? 0,
    missingPriceItemCount: dto.missingPriceItemCount ?? 0,
  };
}

export function mapLaunchResult(dto: LaunchResultDto): LaunchResult {
  return {
    taskCount: dto.taskCount,
    plotCount: dto.plotCount,
    householdCount: dto.householdCount,
    missingPriceItemCount: dto.missingPriceItemCount,
  };
}

/** Giá trị form → thân ghi. `plotIds` `undefined` là không gửi field (giữ nguyên vườn). */
export interface SeasonFormValue {
  readonly productionGroupId: string;
  readonly name: string;
  readonly cropVarietyId: string | null;
  readonly provinceCode: string | null;
  readonly seasonType: SeasonType | null;
  readonly mainProductId: string | null;
  readonly processId: string;
  readonly regulationId: string | null;
  readonly startDate: string;
  readonly expectedEndDate: string;
  readonly harvestFrom: string;
  readonly harvestTo: string;
  readonly lastLaunchDate: string;
  readonly note: string;
  readonly plotIds?: readonly string[];
}

export function toSeasonPayload(
  v: SeasonFormValue,
  extra: { readonly launch?: boolean; readonly version?: string } = {},
): SeasonPayload {
  const note = v.note.trim();
  return {
    productionGroupId: v.productionGroupId,
    name: v.name.trim(),
    cropVarietyId: v.cropVarietyId,
    provinceCode: v.provinceCode,
    seasonType: v.seasonType === null ? null : SEASON_TYPE_WIRE[v.seasonType],
    mainProductId: v.mainProductId,
    processId: v.processId,
    diseaseRegulationId: v.regulationId,
    startDate: v.startDate,
    expectedEndDate: v.expectedEndDate,
    harvestFrom: v.harvestFrom,
    harvestTo: v.harvestTo,
    lastLaunchDate: v.lastLaunchDate,
    note: note === '' ? null : note,
    ...(v.plotIds === undefined ? {} : { plotIds: v.plotIds }),
    ...(extra.launch === undefined ? {} : { launch: extra.launch }),
    ...(extra.version === undefined ? {} : { version: extra.version }),
  };
}
