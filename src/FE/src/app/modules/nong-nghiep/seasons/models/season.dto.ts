import type { PlotChoiceDto } from '../../shared/models/plot-choice.dto';

/**
 * Hình dạng trên dây của mùa vụ — card `seasons.md` §1 (cùng shape cho `items[]` của danh sách và `data` của chi tiết; danh sách
 * không có năm field cuối). Chỉ `services/` được import tệp này (luật F10).
 */
export interface SeasonDto {
  readonly id: string;
  readonly productionGroupId: string;
  readonly productionGroupCode: string;
  readonly productionGroupName: string;
  readonly productionGroupIsActive: boolean;
  readonly name: string;
  readonly field: string;
  readonly cropSpeciesId: string;
  readonly cropSpeciesCode: string;
  readonly cropSpeciesName: string;
  readonly cropVarietyId: string | null;
  readonly cropVarietyCode: string | null;
  readonly cropVarietyName: string | null;
  readonly cropVarietyIsActive: boolean | null;
  readonly provinceCode: string | null;
  readonly provinceName: string | null;
  /** `MAIN` · `OFF_SEASON`. */
  readonly seasonType: string | null;
  readonly mainProductId: string | null;
  readonly mainProductCode: string | null;
  readonly mainProductName: string | null;
  readonly mainProductIsActive: boolean | null;
  readonly processId: string;
  readonly processName: string;
  /** Trạng thái HIỆN HÀNH của quy trình: `DRAFT` · `ACTIVE` · `INACTIVE`. */
  readonly processStatus: string;
  readonly processVersionNo: number;
  readonly standard: string;
  readonly diseaseRegulationId: string | null;
  readonly diseaseRegulationName: string | null;
  readonly diseaseRegulationIsActive: boolean | null;
  readonly startDate: string;
  readonly expectedEndDate: string;
  readonly harvestFrom: string;
  readonly harvestTo: string;
  readonly lastLaunchDate: string;
  readonly note: string | null;
  /** `CREATED` · `IN_SEASON` · `COMPLETED` · `CANCELLED`. */
  readonly status: string;
  readonly launchedAt: string | null;
  readonly completedAt: string | null;
  readonly cancelledAt: string | null;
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
  readonly plots?: readonly PlotChoiceDto[];
  readonly statusHistory?: readonly SeasonStatusEntryDto[];
  readonly taskCount?: number;
  readonly requiredTasksOpen?: number;
  readonly productionPlanId?: string | null;
  readonly costPlanId?: string | null;
}

export interface SeasonStatusEntryDto {
  readonly status: string;
  readonly at: string;
  readonly reason: string | null;
}

/** Thân `POST` — card §5. `launch = true` là Thêm rồi Khởi chạy trong một giao dịch. */
export interface SeasonPayload {
  readonly productionGroupId: string;
  readonly name: string;
  readonly cropVarietyId: string | null;
  readonly provinceCode: string | null;
  readonly seasonType: string | null;
  readonly mainProductId: string | null;
  readonly processId: string;
  readonly diseaseRegulationId: string | null;
  readonly startDate: string;
  readonly expectedEndDate: string;
  readonly harvestFrom: string;
  readonly harvestTo: string;
  readonly lastLaunchDate: string;
  readonly note: string | null;
  /** Vắng (`undefined`) = giữ nguyên vườn (Sửa) hay không gắn (Thêm); `[]` = bỏ hết vườn. */
  readonly plotIds?: readonly string[];
  readonly launch?: boolean;
  /** Chỉ `PUT`. */
  readonly version?: string;
}

/** Tổng của dải — card §3. */
export interface SeasonSummaryDto {
  readonly seasonCount: number;
  readonly householdCount: number;
  readonly areaHa: number;
  readonly expectedYield: number | null;
  readonly yieldUnit: string | null;
  readonly hasMultipleYieldUnits: boolean;
}

/** Lời đọc xem trước khởi chạy — card §9. */
export interface LaunchPreviewDto {
  readonly canLaunch: boolean;
  readonly blockers: readonly {
    readonly code: string;
    readonly params?: Readonly<Record<string, string>>;
  }[];
  readonly processId?: string;
  readonly processName?: string;
  readonly processVersionNo?: number;
  readonly taskTemplateCount?: number;
  readonly plotCount?: number;
  readonly householdCount?: number;
  readonly taskCount?: number;
  readonly areaHa?: number;
  readonly lastLaunchDate?: string;
  readonly missingPriceMaterialCount?: number;
  readonly missingPriceItemCount?: number;
  readonly missingLaborRateCount?: number;
}

/** Kết quả `POST …/launch` — card §10. */
export interface LaunchResultDto {
  readonly taskCount: number;
  readonly plotCount: number;
  readonly householdCount: number;
  readonly missingPriceItemCount: number;
}
