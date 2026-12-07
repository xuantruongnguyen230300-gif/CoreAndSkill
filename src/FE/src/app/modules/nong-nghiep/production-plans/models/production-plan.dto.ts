import type { ProductionProcessDto } from '../../production-processes/models/production-process.dto';
import type { PlotChoiceDto } from '../../shared/models/plot-choice.dto';

/**
 * Hình dạng trên dây của kế hoạch sản xuất — card `production-plans.md` §0 (cùng shape cho `items[]` của danh sách và `data` của
 * chi tiết; danh sách không có ba field cuối). Kế hoạch KHÔNG có trạng thái riêng (`KHSX-BR-04`) và không có `version`. Chỉ
 * `services/` được import tệp này (luật F10).
 */
export interface ProductionPlanDto {
  readonly id: string;
  readonly name: string;
  readonly seasonId: string;
  readonly seasonName: string;
  readonly seasonStatus: string;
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
  readonly createdAt: string | null;
  readonly createdBy: string | null;
  readonly updatedAt: string | null;
  readonly updatedBy: string | null;
  // ---- chỉ chi tiết ----
  /** Cây quy trình ĐÃ CHỐT — đúng shape `data` của `production-processes.md` §9. */
  readonly process?: ProductionProcessDto;
  readonly plots?: readonly PlotChoiceDto[];
  readonly taskDates?: readonly TaskDateDto[];
}

/** Ngày dự kiến theo công việc MẪU (`P2-Q53`): `startDate + (startDay − 1)` đến `startDate + (endDay − 1)`. */
export interface TaskDateDto {
  readonly taskId: string;
  readonly plannedStartDate: string;
  readonly plannedEndDate: string;
}

/** Tổng của dải — card §2. */
export interface ProductionPlanSummaryDto {
  readonly planCount: number;
  readonly householdCount: number;
  readonly plotCount: number;
  readonly expectedYield: number | null;
  readonly yieldUnit: string | null;
  readonly hasMultipleYieldUnits: boolean;
}
