import type { ProductionProcess } from '../../production-processes/models/production-process.model';
import type { PlotChoice } from '../../shared/models/plot-choice.model';

/** Kế hoạch sản xuất — model màn hình (spec màn 56). Ba số `householdCount`, `plotCount`, `areaHa` do máy chủ tính (`KHSX-BR-02`). */
export interface ProductionPlan {
  readonly id: string;
  readonly name: string;
  readonly seasonId: string;
  readonly seasonName: string;
  readonly productionGroupId: string;
  readonly productionGroupName: string;
  readonly processId: string;
  readonly processName: string;
  readonly processVersionNo: number;
  readonly startDate: string;
  readonly expectedEndDate: string;
  readonly householdCount: number;
  readonly plotCount: number;
  readonly areaHa: number;
  readonly expectedYield: number | null;
  readonly yieldUnit: string | null;
  // ---- chỉ chi tiết ----
  /** Quy trình đã chốt của mùa vụ, kèm cây giai đoạn › công đoạn › công việc; `null` ở danh sách. */
  readonly process: ProductionProcess | null;
  readonly plots: readonly PlotChoice[];
  /** Ngày dự kiến theo `taskId` của công việc mẫu trong `process.tree`. */
  readonly taskDates: ReadonlyMap<string, { readonly from: string; readonly to: string }>;
}

export interface ProductionPlanSummary {
  readonly planCount: number;
  readonly householdCount: number;
  readonly plotCount: number;
  readonly expectedYield: number | null;
  readonly yieldUnit: string | null;
  readonly hasMultipleYieldUnits: boolean;
}

/** Mã lỗi riêng của kế hoạch sản xuất (card §3); câu ở `loi.<mã>`. */
export const PRODUCTION_PLAN_ERROR = {
  notFound: 'NONGNGHIEP.PRODUCTION_PLAN.NOT_FOUND',
} as const;
