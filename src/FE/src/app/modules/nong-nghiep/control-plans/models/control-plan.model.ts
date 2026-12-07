export const PLAN_FREQUENCIES = ['periodic', 'adHoc', 'reAssessment'] as const;
export type PlanFrequency = (typeof PLAN_FREQUENCIES)[number];

export type ControlPlanStatus = 'new' | 'pending' | 'inProgress' | 'completed' | 'cancelled';
export type AssessmentStatus = 'notStarted' | 'inProgress' | 'completed';

export interface PlanAssessor {
  readonly userId: string;
  readonly userName: string;
  readonly fullName: string;
}

/** Một nông hộ trong kế hoạch; `assessment*` rỗng khi kế hoạch còn Mới. `address` là chữ ghép sẵn. */
export interface PlanHousehold {
  readonly householdId: string;
  readonly code: string;
  readonly name: string;
  readonly active: boolean;
  readonly groupName: string | null;
  readonly phone: string | null;
  readonly address: string;
  readonly plannedDate: string | null;
  readonly assessmentId: string | null;
  readonly assessmentStatus: AssessmentStatus | null;
  readonly scorePercent: number | null;
  readonly passed: boolean | null;
}

/** Kế hoạch kiểm soát nội bộ — spec màn 76. `households` chỉ có ở chi tiết. */
export interface ControlPlan {
  readonly id: string;
  readonly code: string;
  readonly name: string;
  readonly questionSetId: string;
  readonly questionSetCode: string;
  readonly questionSetName: string;
  readonly frequency: PlanFrequency;
  readonly startDate: string;
  readonly endDate: string;
  readonly status: ControlPlanStatus;
  readonly note: string | null;
  readonly householdCount: number;
  readonly completedCount: number;
  readonly assessors: readonly PlanAssessor[];
  readonly households: readonly PlanHousehold[];
  readonly createdAt: string | null;
  readonly createdBy: string | null;
  readonly updatedAt: string | null;
  readonly updatedBy: string | null;
  /** Token đồng thời, chuỗi mờ — gửi lại nguyên văn ở `PUT` và các lệnh chuyển trạng thái. */
  readonly version: string;
}

/** Một người trong ô chọn người phụ trách. */
export type StaffOption = PlanAssessor;

export const CONTROL_PLAN_MAX = { name: 200, note: 1000 } as const;

/** Tối đa 2.000 nông hộ một kế hoạch (card §0). */
export const PLAN_HOUSEHOLD_MAX = 2000;

/** Mã lỗi riêng (card §3–§8). */
export const CONTROL_PLAN_ERROR = {
  notFound: 'NONGNGHIEP.CONTROL_PLAN.NOT_FOUND',
  locked: 'NONGNGHIEP.CONTROL_PLAN.LOCKED',
  inUse: 'NONGNGHIEP.CONTROL_PLAN.IN_USE',
  invalidStatus: 'NONGNGHIEP.CONTROL_PLAN.INVALID_STATUS',
  noHousehold: 'NONGNGHIEP.CONTROL_PLAN.NO_HOUSEHOLD',
  questionSetInactive: 'NONGNGHIEP.CONTROL_PLAN.QUESTION_SET_INACTIVE',
} as const;

/** Một mục của hộp *Chọn nông hộ đưa vào kế hoạch* (nông hộ Hoạt động của đơn vị). */
export interface HouseholdOption {
  readonly id: string;
  readonly code: string;
  readonly name: string;
  readonly groupName: string | null;
  readonly phone: string | null;
  readonly address: string;
}
