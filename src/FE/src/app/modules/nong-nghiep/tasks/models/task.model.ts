/** Trạng thái LƯU: `NOT_STARTED` → `todo`, `PENDING_EXTRA` → `pendingExtra`, `PENDING_APPROVAL` → `pending`, `REWORK` → `rework`, `COMPLETED` → `done`. */
export type TaskStatus = 'todo' | 'pendingExtra' | 'pending' | 'rework' | 'done';

/** Nhãn hiện trên hàng: Quá hạn là nhãn TÍNH (`CV-BR-07`), không phải trạng thái lưu. */
export type TaskDisplayStatus = TaskStatus | 'overdue';

/** `PROCESS` Theo quy trình → `process`; `EXTRA` Phát sinh → `extra`. */
export type TaskSource = 'process' | 'extra';

export interface TaskMaterial {
  readonly materialGroup: string;
  readonly materialId: string;
  readonly materialCode: string;
  readonly materialName: string;
  readonly materialActive: boolean;
  readonly unit: string;
  readonly norm: number;
  /** Nhu cầu = định mức × diện tích vườn, do máy chủ tính (`CV-BR-13`). */
  readonly requirement: number | null;
}

/** Công việc — model màn hình (spec màn 57, card `tasks.md` §1). Bốn field cuối chỉ có ở chi tiết (rỗng ở danh sách). */
export interface Task {
  readonly id: string;
  readonly seasonId: string;
  readonly seasonName: string;
  /** Mùa vụ đang `Trong mùa vụ`: mọi lệnh ghi của công việc cần đúng trạng thái này (`CV-BR-12`). */
  readonly seasonRunning: boolean;
  readonly householdId: string;
  readonly householdName: string;
  readonly householdActive: boolean;
  readonly plotId: string;
  readonly plotName: string;
  readonly plotAreaHa: number | null;
  readonly source: TaskSource;
  /** Lý do phát sinh viết camelCase (`diseasePest`…) để ghép khoá dịch `…tasks.reason.<giá-trị>`; `null` ở việc theo quy trình. */
  readonly reason: string | null;
  readonly name: string;
  readonly instruction: string | null;
  readonly isRequired: boolean;
  readonly needsTechnicalCheck: boolean;
  readonly needsApproval: boolean;
  readonly plannedStartDate: string;
  readonly plannedEndDate: string;
  readonly actualDate: string | null;
  readonly status: TaskStatus;
  readonly displayStatus: TaskDisplayStatus;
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
  readonly baseUnit: string | null;
  readonly laborCostType: string | null;
  readonly laborNorm: number | null;
  readonly materials: readonly TaskMaterial[];
}

/** Các số của `Tabs` lọc (card §3): do máy chủ tính, FE không tự cộng. */
export interface TaskSummary {
  readonly all: number;
  readonly pending: number;
  readonly rework: number;
  readonly overdue: number;
  readonly done: number;
}

/** Mười bốn lý do phát sinh (card §5): mã dây → đoạn khoá dịch. Thứ tự là thứ tự trong ô chọn. */
export const TASK_REASONS = [
  ['DISEASE_PEST', 'diseasePest'],
  ['WEATHER', 'weather'],
  ['SCALE_UP', 'scaleUp'],
  ['SCALE_DOWN', 'scaleDown'],
  ['GROWTH_VARIATION', 'growthVariation'],
  ['DRAINAGE', 'drainage'],
  ['INFRASTRUCTURE', 'infrastructure'],
  ['SANITATION', 'sanitation'],
  ['TECHNICAL_REQUEST', 'technicalRequest'],
  ['CATCH_UP', 'catchUp'],
  ['INCIDENT', 'incident'],
  ['REMEDY', 'remedy'],
  ['START_DECLARATION', 'startDeclaration'],
  ['OTHER', 'other'],
] as const;

/** Mã dây của lý do "Khác" — chọn nó thì Hướng dẫn thực hiện bắt buộc (`CV-AC-04.9`). */
export const TASK_REASON_OTHER = 'OTHER';

/** Trần độ dài khởi điểm theo card §5 (máy chủ phán quyết cuối). */
export const TASK_MAX = {
  name: 200,
  instruction: 1000,
  laborCostType: 100,
  note: 500,
} as const;

/** Số vật tư tối đa một việc (card §5). */
export const TASK_MAX_MATERIALS = 50;

/** Mã lỗi riêng của công việc (card §4–§9); câu ở `loi.<mã>`. */
export const TASK_ERROR = {
  notFound: 'NONGNGHIEP.TASK.NOT_FOUND',
  invalidStatus: 'NONGNGHIEP.TASK.INVALID_STATUS',
  seasonNotInSeason: 'NONGNGHIEP.TASK.SEASON_NOT_IN_SEASON',
  selfApproval: 'NONGNGHIEP.TASK.SELF_APPROVAL',
  householdInactive: 'NONGNGHIEP.TASK.HOUSEHOLD_INACTIVE',
  fieldLocked: 'NONGNGHIEP.TASK.FIELD_LOCKED',
  doneDateInFuture: 'NONGNGHIEP.TASK.DONE_DATE_IN_FUTURE',
  conflict: 'CORE.CONCURRENCY.CONFLICT',
} as const;
