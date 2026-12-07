/** Model màn hình của trang chủ nông nghiệp — `Design/Screens/79-nong-nghiep-trang-chu-nong-nghiep.md`. `null` là khối thiếu quyền Xem nguồn: KHÔNG vẽ. */

export interface TasksByStatus {
  readonly notStarted: number;
  readonly pending: number;
  readonly rework: number;
  readonly overdue: number;
  readonly completed: number;
}

export interface SeasonsByStatus {
  readonly created: number;
  readonly inSeason: number;
  readonly completed: number;
  readonly cancelled: number;
}

export interface DiaryMonth {
  /** Ngày đầu tháng `yyyy-MM-dd`. */
  readonly month: string;
  readonly count: number;
}

export interface OverdueTask {
  readonly id: string;
  readonly name: string;
  readonly seasonName: string;
  readonly plotName: string;
  readonly householdName: string;
  readonly plannedEndDate: string;
  readonly daysOverdue: number;
}

/** Mười một chỉ số của dashboard đơn vị (card `home.md` §1). */
export interface HomeOverview {
  readonly asOf: string;
  readonly seasonsRunning: number | null;
  readonly overdueTasks: number | null;
  readonly pendingTasks: number | null;
  readonly pendingRequisitions: number | null;
  readonly pendingProduceReceipts: number | null;
  readonly households: { readonly active: number; readonly productionGroups: number } | null;
  readonly plotAreaHa: number | null;
  readonly tasksByStatus: TasksByStatus | null;
  readonly seasonsByStatus: SeasonsByStatus | null;
  readonly diaryMonths: readonly DiaryMonth[] | null;
  readonly topOverdueTasks: readonly OverdueTask[] | null;
}

/** Nhãn của một dòng việc: khoá của `TASK_STATUS_TAGS` (`shared/models/status-tags.ts`). */
export type TodoStatusKey = 'todo' | 'rework' | 'overdue';

export interface TodoTask {
  readonly id: string;
  readonly name: string;
  readonly seasonName: string;
  readonly plotName: string;
  readonly plannedEndDate: string;
  readonly status: TodoStatusKey;
}

export interface HomeAssessment {
  readonly id: string;
  readonly controlPlanId: string;
  readonly controlPlanName: string;
  readonly completedAt: string | null;
  readonly scorePercent: number | null;
  readonly passed: boolean | null;
}

export interface FarmerHouseholdSummary {
  readonly id: string;
  readonly name: string;
  readonly isActive: boolean;
  readonly productionGroupName: string | null;
}

/** Trang của tài khoản liên kết nông hộ (card `home.md` §2). Không biểu đồ. */
export interface FarmerHome {
  readonly asOf: string;
  readonly household: FarmerHouseholdSummary;
  readonly plots: { readonly count: number; readonly areaHa: number } | null;
  readonly seasonsParticipating: number | null;
  readonly todoTasks: number | null;
  readonly overdueTasks: number | null;
  readonly pendingRequisitions: number | null;
  readonly todoList: readonly TodoTask[] | null;
  readonly recentAssessments: readonly HomeAssessment[] | null;
}

/** Trạng thái của lời đọc: giữ chỗ lần đầu, có số, hay hỏng. */
export type HomeView = 'loading' | 'ready' | 'error';
