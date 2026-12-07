/**
 * Hình dạng trên dây của hai lời đọc trang chủ — card `docs/contracts/du-an/home.md` §1, §2. Khối thiếu quyền Xem nguồn là
 * `null` (vẫn 200). Chỉ `services/` import tệp này (luật F10).
 */
export interface HomeOverviewDto {
  readonly asOf: string;
  readonly seasonsRunning: number | null;
  readonly overdueTasks: number | null;
  readonly pendingTasks: number | null;
  readonly pendingRequisitions: number | null;
  readonly pendingProduceReceipts: number | null;
  readonly households: { readonly active: number; readonly productionGroups: number } | null;
  readonly plotAreaHa: number | null;
  readonly tasksByStatus: {
    readonly notStarted: number;
    readonly pending: number;
    readonly rework: number;
    readonly overdue: number;
    readonly completed: number;
  } | null;
  readonly seasonsByStatus: {
    readonly created: number;
    readonly inSeason: number;
    readonly completed: number;
    readonly cancelled: number;
  } | null;
  readonly diaryMonths: readonly { readonly month: string; readonly count: number }[] | null;
  readonly topOverdueTasks: readonly OverdueTaskDto[] | null;
}

export interface OverdueTaskDto {
  readonly id: string;
  readonly name: string;
  readonly seasonId: string;
  readonly seasonName: string;
  readonly plotId: string;
  readonly plotName: string;
  readonly householdId: string;
  readonly householdName: string;
  readonly plannedEndDate: string;
  readonly daysOverdue: number;
}

export interface FarmerHomeDto {
  readonly asOf: string;
  readonly household: {
    readonly householdId: string;
    readonly householdCode: string;
    readonly householdName: string;
    readonly isActive: boolean;
    readonly productionGroupId: string | null;
    readonly productionGroupName: string | null;
  };
  readonly plots: { readonly count: number; readonly areaHa: number } | null;
  readonly seasonsParticipating: number | null;
  readonly todoTasks: number | null;
  readonly overdueTasks: number | null;
  readonly pendingRequisitions: number | null;
  readonly todoList: readonly TodoTaskDto[] | null;
  readonly recentAssessments: readonly RecentAssessmentDto[] | null;
}

export interface TodoTaskDto {
  readonly id: string;
  readonly name: string;
  readonly seasonId: string;
  readonly seasonName: string;
  readonly plotId: string;
  readonly plotName: string;
  readonly plannedEndDate: string;
  /** `NOT_STARTED` · `REWORK`. */
  readonly status: string;
  /** `OVERDUE` khi quá hạn, còn lại bằng `status`. */
  readonly displayStatus: string;
}

export interface RecentAssessmentDto {
  readonly id: string;
  readonly controlPlanId: string;
  readonly controlPlanName: string;
  readonly completedAt: string | null;
  readonly scorePercent: number | null;
  readonly passed: boolean | null;
}
