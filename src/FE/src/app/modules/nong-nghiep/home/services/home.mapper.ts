import type {
  FarmerHomeDto,
  HomeOverviewDto,
  OverdueTaskDto,
  RecentAssessmentDto,
  TodoTaskDto,
} from '../models/home.dto';
import type {
  FarmerHome,
  HomeAssessment,
  HomeOverview,
  OverdueTask,
  TodoStatusKey,
  TodoTask,
} from '../models/home.model';

export function mapOverview(dto: HomeOverviewDto): HomeOverview {
  return {
    asOf: dto.asOf,
    seasonsRunning: dto.seasonsRunning,
    overdueTasks: dto.overdueTasks,
    pendingTasks: dto.pendingTasks,
    pendingRequisitions: dto.pendingRequisitions,
    pendingProduceReceipts: dto.pendingProduceReceipts,
    households: dto.households
      ? { active: dto.households.active, productionGroups: dto.households.productionGroups }
      : null,
    plotAreaHa: dto.plotAreaHa,
    tasksByStatus: dto.tasksByStatus ? { ...dto.tasksByStatus } : null,
    seasonsByStatus: dto.seasonsByStatus ? { ...dto.seasonsByStatus } : null,
    diaryMonths: dto.diaryMonths?.map((m) => ({ month: m.month, count: m.count })) ?? null,
    topOverdueTasks: dto.topOverdueTasks?.map(mapOverdueTask) ?? null,
  };
}

function mapOverdueTask(dto: OverdueTaskDto): OverdueTask {
  return {
    id: dto.id,
    name: dto.name,
    seasonName: dto.seasonName,
    plotName: dto.plotName,
    householdName: dto.householdName,
    plannedEndDate: dto.plannedEndDate,
    daysOverdue: dto.daysOverdue,
  };
}

export function mapFarmerHome(dto: FarmerHomeDto): FarmerHome {
  return {
    asOf: dto.asOf,
    household: {
      id: dto.household.householdId,
      name: dto.household.householdName,
      isActive: dto.household.isActive,
      productionGroupName: dto.household.productionGroupName,
    },
    plots: dto.plots ? { count: dto.plots.count, areaHa: dto.plots.areaHa } : null,
    seasonsParticipating: dto.seasonsParticipating,
    todoTasks: dto.todoTasks,
    overdueTasks: dto.overdueTasks,
    pendingRequisitions: dto.pendingRequisitions,
    todoList: dto.todoList?.map(mapTodoTask) ?? null,
    recentAssessments: dto.recentAssessments?.map(mapAssessment) ?? null,
  };
}

/** `displayStatus` thắng `status`: `OVERDUE` → `overdue`; `REWORK` → `rework`; còn lại là chưa thực hiện. */
function todoStatusOf(dto: TodoTaskDto): TodoStatusKey {
  if (dto.displayStatus === 'OVERDUE') return 'overdue';
  return dto.status === 'REWORK' ? 'rework' : 'todo';
}

function mapTodoTask(dto: TodoTaskDto): TodoTask {
  return {
    id: dto.id,
    name: dto.name,
    seasonName: dto.seasonName,
    plotName: dto.plotName,
    plannedEndDate: dto.plannedEndDate,
    status: todoStatusOf(dto),
  };
}

function mapAssessment(dto: RecentAssessmentDto): HomeAssessment {
  return {
    id: dto.id,
    controlPlanId: dto.controlPlanId,
    controlPlanName: dto.controlPlanName,
    completedAt: dto.completedAt,
    scorePercent: dto.scorePercent,
    passed: dto.passed,
  };
}
