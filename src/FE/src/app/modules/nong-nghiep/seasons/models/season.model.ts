import type { PlotChoice } from '../../shared/models/plot-choice.model';

/** `CREATED` → `created`, `IN_SEASON` → `running`, `COMPLETED` → `completed`, `CANCELLED` → `cancelled` (khoá dịch `…status.<giá-trị>`). */
export type SeasonStatus = 'created' | 'running' | 'completed' | 'cancelled';

/** `MAIN` Chính vụ → `main`; `OFF_SEASON` Trái vụ → `offSeason`. */
export type SeasonType = 'main' | 'offSeason';

/** Trạng thái của quy trình áp dụng NGAY BÂY GIỜ (khác phiên bản đã ghim): `draft` · `active` · `stopped`. */
export type SeasonProcessStatus = 'draft' | 'active' | 'stopped';

export interface SeasonStatusEntry {
  readonly status: SeasonStatus;
  readonly at: string;
  readonly reason: string | null;
}

/** Mùa vụ — model màn hình (spec màn 55, card `seasons.md` §1). Bốn số cuối trước `version` là số TÍNH (`MV-BR-10`), FE không tự cộng. */
export interface Season {
  readonly id: string;
  readonly productionGroupId: string;
  readonly productionGroupName: string;
  readonly productionGroupActive: boolean;
  readonly name: string;
  /** Lĩnh vực viết thường (`crop`) để ghép khoá dịch `nongNghiep.chung.linhVuc.<giá-trị>`. */
  readonly field: string;
  readonly cropSpeciesId: string;
  readonly cropSpeciesName: string;
  readonly cropVarietyId: string | null;
  readonly cropVarietyName: string | null;
  readonly cropVarietyActive: boolean | null;
  readonly provinceCode: string | null;
  readonly provinceName: string | null;
  readonly seasonType: SeasonType | null;
  readonly mainProductId: string | null;
  readonly mainProductName: string | null;
  readonly mainProductActive: boolean | null;
  readonly processId: string;
  readonly processName: string;
  readonly processStatus: SeasonProcessStatus;
  readonly processVersionNo: number;
  readonly standard: string;
  readonly regulationId: string | null;
  readonly regulationName: string | null;
  readonly regulationActive: boolean | null;
  readonly startDate: string;
  readonly expectedEndDate: string;
  readonly harvestFrom: string;
  readonly harvestTo: string;
  readonly lastLaunchDate: string;
  readonly note: string | null;
  readonly status: SeasonStatus;
  readonly launchedAt: string | null;
  readonly cancelReason: string | null;
  readonly householdCount: number;
  readonly plotCount: number;
  readonly areaHa: number;
  readonly expectedYield: number | null;
  readonly yieldUnit: string | null;
  readonly createdAt: string | null;
  readonly createdBy: string | null;
  readonly updatedAt: string | null;
  readonly updatedBy: string | null;
  readonly version: string;
  // ---- chỉ chi tiết ----
  readonly plots: readonly PlotChoice[];
  readonly history: readonly SeasonStatusEntry[];
  readonly taskCount: number;
  /** Số công việc BẮT BUỘC chưa xong: > 0 thì nút Hoàn thành chặn trước khi hỏi (`MV-AC-04.4`). */
  readonly requiredTasksOpen: number;
  readonly productionPlanId: string | null;
  readonly costPlanId: string | null;
}

/** Tổng của dải mùa vụ. */
export interface SeasonSummary {
  readonly seasonCount: number;
  readonly householdCount: number;
  readonly areaHa: number;
  readonly expectedYield: number | null;
  readonly yieldUnit: string | null;
  readonly hasMultipleYieldUnits: boolean;
}

/** Điều kiện còn thiếu khi khởi chạy (card §9, `blockers[]`). */
export type LaunchBlockerCode =
  | 'noPlots'
  | 'deadlinePassed'
  | 'processVersionNotFound'
  | 'plotInactive'
  | 'plotHeld'
  | 'invalidStatus';

export interface LaunchBlocker {
  readonly code: LaunchBlockerCode;
  readonly params: Readonly<Record<string, string>>;
}

/** Lời đọc xem trước khởi chạy: số trong hộp do máy chủ tính (công thức sinh việc là luật `P2-Q11`). */
export interface LaunchPreview {
  readonly canLaunch: boolean;
  readonly blockers: readonly LaunchBlocker[];
  readonly processName: string;
  readonly processVersionNo: number;
  readonly taskCount: number;
  readonly plotCount: number;
  readonly householdCount: number;
  readonly missingPriceItemCount: number;
}

export interface LaunchResult {
  readonly taskCount: number;
  readonly plotCount: number;
  readonly householdCount: number;
  readonly missingPriceItemCount: number;
}

/** Trần độ dài khởi điểm theo card §5 (máy chủ phán quyết cuối). */
export const SEASON_MAX = { name: 200, note: 1000 } as const;

/** Mã lỗi riêng của mùa vụ (card §5–§12); câu ở `loi.<mã>`. */
export const SEASON_ERROR = {
  notFound: 'NONGNGHIEP.SEASON.NOT_FOUND',
  invalidStatus: 'NONGNGHIEP.SEASON.INVALID_STATUS',
  launchNotReady: 'NONGNGHIEP.SEASON.LAUNCH_NOT_READY',
  requiredTasksOpen: 'NONGNGHIEP.SEASON.REQUIRED_TASKS_OPEN',
  nameTaken: 'NONGNGHIEP.SEASON.NAME_TAKEN',
  plotHeld: 'NONGNGHIEP.SEASON.PLOT_HELD',
  fieldLocked: 'NONGNGHIEP.SEASON.FIELD_LOCKED',
  inUse: 'NONGNGHIEP.SEASON.IN_USE',
  conflict: 'CORE.CONCURRENCY.CONFLICT',
} as const;
