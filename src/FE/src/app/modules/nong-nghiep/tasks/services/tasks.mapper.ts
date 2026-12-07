import type { TaskDto, TaskMaterialDto, TaskPayload, TaskSummaryDto } from '../models/task.dto';
import {
  TASK_REASONS,
  type Task,
  type TaskDisplayStatus,
  type TaskMaterial,
  type TaskSource,
  type TaskStatus,
  type TaskSummary,
} from '../models/task.model';

const STATUS: Readonly<Record<string, TaskStatus>> = {
  NOT_STARTED: 'todo',
  PENDING_EXTRA: 'pendingExtra',
  PENDING_APPROVAL: 'pending',
  REWORK: 'rework',
  COMPLETED: 'done',
};
const SOURCE: Readonly<Record<string, TaskSource>> = { PROCESS: 'process', EXTRA: 'extra' };
const REASON: Readonly<Record<string, string>> = Object.fromEntries(
  TASK_REASONS.map(([wire, key]) => [wire, key]),
);

export function mapTaskMaterial(dto: TaskMaterialDto): TaskMaterial {
  return {
    materialGroup: dto.materialGroup,
    materialId: dto.materialId,
    materialCode: dto.materialCode ?? '',
    materialName: dto.materialName,
    materialActive: dto.materialIsActive !== false,
    unit: dto.unit ?? '',
    norm: dto.norm,
    requirement: dto.requirement,
  };
}

export function mapTask(dto: TaskDto): Task {
  const status = STATUS[dto.status] ?? 'todo';
  // Quá hạn là nhãn tính của máy chủ (`displayStatus = OVERDUE`); thiếu field thì đọc cờ `isOverdue`. Chỉ áp cho việc Chưa thực
  // hiện và Yêu cầu làm lại: việc đã báo (Chờ duyệt) giữ nhãn Chờ duyệt, không bao giờ bị Quá hạn đè (`CV-BR-07`, `P2-Q43`).
  const overdue =
    (status === 'todo' || status === 'rework') &&
    (dto.displayStatus === 'OVERDUE' || (dto.displayStatus == null && dto.isOverdue));
  const displayStatus: TaskDisplayStatus = overdue ? 'overdue' : status;
  return {
    id: dto.id,
    seasonId: dto.seasonId,
    seasonName: dto.seasonName,
    seasonRunning: dto.seasonStatus === 'IN_SEASON',
    householdId: dto.householdId,
    householdName: dto.householdName,
    householdActive: dto.householdIsActive !== false,
    plotId: dto.plotId,
    plotName: dto.plotName,
    plotAreaHa: dto.plotAreaHa,
    source: SOURCE[dto.source] ?? 'process',
    reason: dto.reason ? (REASON[dto.reason] ?? null) : null,
    name: dto.name,
    instruction: dto.instruction,
    isRequired: dto.isRequired,
    needsTechnicalCheck: dto.needsTechnicalCheck,
    needsApproval: dto.needsApproval,
    plannedStartDate: dto.plannedStartDate,
    plannedEndDate: dto.plannedEndDate,
    actualDate: dto.actualDate,
    status,
    displayStatus,
    reportNote: dto.reportNote,
    reportedBy: dto.reportedBy,
    reportedAt: dto.reportedAt,
    approvedBy: dto.approvedBy,
    approvedAt: dto.approvedAt,
    reworkReason: dto.reworkReason,
    createdAt: dto.createdAt,
    createdBy: dto.createdBy,
    updatedAt: dto.updatedAt,
    updatedBy: dto.updatedBy,
    version: dto.version,
    baseUnit: dto.baseUnit ?? null,
    laborCostType: dto.laborCostType ?? null,
    laborNorm: dto.laborNorm ?? null,
    materials: (dto.materials ?? []).map(mapTaskMaterial),
  };
}

export function mapTaskSummary(dto: TaskSummaryDto): TaskSummary {
  return {
    all: dto.all,
    pending: dto.pending,
    rework: dto.rework,
    overdue: dto.overdue,
    done: dto.completed,
  };
}

/** Giá trị ô của form phát sinh đã đọc xong, sẵn để dựng thân lệnh Thêm / Sửa. */
export interface TaskFormValue {
  readonly seasonId: string;
  /** Mã dây (`DISEASE_PEST`…). */
  readonly reason: string;
  readonly name: string;
  readonly instruction: string;
  readonly isRequired: boolean;
  readonly needsTechnicalCheck: boolean;
  readonly plannedStartDate: string;
  readonly plannedEndDate: string;
  readonly laborCostType: string;
  readonly laborNorm: number | null;
  readonly materials: readonly {
    readonly group: string;
    readonly id: string;
    readonly norm: number;
  }[];
  readonly plotIds: readonly string[];
}

/** Thân `POST …/tasks`. Hộ liên kết vẫn gửi hai cờ `false`, máy chủ bỏ qua giá trị gửi lên (`CV-BR-16`). */
export function toTaskCreatePayload(v: TaskFormValue): TaskPayload {
  return { ...toBody(v), seasonId: v.seasonId, plotIds: v.plotIds };
}

/** Thân `PUT …/tasks/{id}`: không có `seasonId`, `plotIds`; có `version`. */
export function toTaskUpdatePayload(v: TaskFormValue, version: string): TaskPayload {
  return { ...toBody(v), version };
}

function toBody(v: TaskFormValue): TaskPayload {
  return {
    reason: v.reason,
    name: v.name.trim(),
    instruction: v.instruction.trim() === '' ? null : v.instruction.trim(),
    isRequired: v.isRequired,
    needsTechnicalCheck: v.needsTechnicalCheck,
    plannedStartDate: v.plannedStartDate,
    plannedEndDate: v.plannedEndDate,
    laborCostType: v.laborCostType.trim() === '' ? null : v.laborCostType.trim(),
    laborNorm: v.laborNorm,
    materials: v.materials.map((m) => ({ materialGroup: m.group, materialId: m.id, norm: m.norm })),
  };
}

/**
 * Thân `PUT` của việc THEO QUY TRÌNH: chỉ hai ngày đổi được (`CV-AC-05.3`); các ô còn lại gửi đúng giá trị đang lưu để máy chủ
 * không thấy khác (`FIELD_LOCKED`). Card §6 vẫn đòi `reason` trong thân nhưng việc theo quy trình không có lý do và "ô khác bị
 * bỏ qua": gửi mã đầu của danh sách (không phải `OTHER`, kẻo bị đòi Hướng dẫn thực hiện) — giả định, chờ máy chủ xác nhận.
 */
export function toProcessTaskDatesPayload(
  task: Task,
  dates: { readonly start: string; readonly end: string },
): TaskPayload {
  return {
    reason: TASK_REASONS[0][0],
    name: task.name,
    instruction: task.instruction,
    isRequired: task.isRequired,
    needsTechnicalCheck: task.needsTechnicalCheck,
    plannedStartDate: dates.start,
    plannedEndDate: dates.end,
    laborCostType: task.laborCostType,
    laborNorm: task.laborNorm,
    materials: task.materials.map((m) => ({
      materialGroup: m.materialGroup,
      materialId: m.materialId,
      norm: m.norm,
    })),
    version: task.version,
  };
}
