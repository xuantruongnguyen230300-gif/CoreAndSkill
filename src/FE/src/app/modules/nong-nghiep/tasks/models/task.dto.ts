/**
 * Hình dạng trên dây của công việc — card `tasks.md` §1 (cùng shape cho `items[]` của danh sách và `data` của chi tiết; danh sách
 * không có bốn field cuối). Chỉ `services/` được import tệp này (luật F10).
 */
export interface TaskMaterialDto {
  readonly materialGroup: string;
  readonly materialId: string;
  readonly materialCode: string | null;
  readonly materialName: string;
  readonly materialIsActive: boolean | null;
  readonly unit: string | null;
  readonly norm: number;
  readonly requirement: number | null;
}

export interface TaskDto {
  readonly id: string;
  readonly seasonId: string;
  readonly seasonName: string;
  readonly seasonStatus: string;
  readonly householdId: string;
  readonly householdCode: string | null;
  readonly householdName: string;
  readonly householdIsActive: boolean | null;
  readonly plotId: string;
  readonly plotCode: string | null;
  readonly plotName: string;
  readonly plotAreaHa: number | null;
  /** `PROCESS` · `EXTRA`. */
  readonly source: string;
  readonly reason: string | null;
  readonly name: string;
  readonly instruction: string | null;
  readonly isRequired: boolean;
  readonly needsTechnicalCheck: boolean;
  readonly needsApproval: boolean;
  readonly plannedStartDate: string;
  readonly plannedEndDate: string;
  readonly actualDate: string | null;
  /** `NOT_STARTED` · `PENDING_EXTRA` · `PENDING_APPROVAL` · `REWORK` · `COMPLETED`. */
  readonly status: string;
  readonly isOverdue: boolean;
  readonly displayStatus: string | null;
  readonly reportNote: string | null;
  readonly reportedBy: string | null;
  readonly reportedAt: string | null;
  readonly approvedBy: string | null;
  readonly approvedAt: string | null;
  readonly reworkReason: string | null;
  readonly createdAt: string | null;
  readonly createdBy: string | null;
  readonly updatedAt: string | null;
  readonly updatedBy: string | null;
  readonly version: string;
  // ---- chỉ chi tiết ----
  readonly baseUnit?: string | null;
  readonly laborCostType?: string | null;
  readonly laborNorm?: number | null;
  readonly materials?: readonly TaskMaterialDto[];
}

/** `GET …/summary` (card §3). */
export interface TaskSummaryDto {
  readonly all: number;
  readonly notStarted: number;
  readonly pending: number;
  readonly rework: number;
  readonly overdue: number;
  readonly completed: number;
}

/** Thân `POST …/tasks` và `PUT …/tasks/{id}` (card §5, §6); Sửa thêm `version`, bỏ `seasonId`, `plotIds`. */
export interface TaskPayload {
  readonly seasonId?: string;
  readonly reason: string;
  readonly name: string;
  readonly instruction: string | null;
  readonly isRequired: boolean;
  readonly needsTechnicalCheck: boolean;
  readonly plannedStartDate: string;
  readonly plannedEndDate: string;
  readonly laborCostType: string | null;
  readonly laborNorm: number | null;
  readonly materials: readonly {
    readonly materialGroup: string;
    readonly materialId: string;
    readonly norm: number;
  }[];
  readonly plotIds?: readonly string[];
  readonly version?: string;
}
