/**
 * Hình dạng trên dây của kế hoạch kiểm soát nội bộ — card `control-plans.md` §0–§8 và `staff-options.md` §1. Chỉ `services/`
 * được import tệp này (luật F10).
 */
export interface ControlPlanHouseholdDto {
  readonly householdId: string;
  readonly householdCode: string;
  readonly householdName: string;
  readonly householdIsActive: boolean;
  readonly productionGroupId: string | null;
  readonly productionGroupName: string | null;
  readonly phone: string | null;
  readonly provinceName: string | null;
  readonly wardName: string | null;
  readonly addressDetail: string | null;
  readonly plannedDate: string | null;
  /** `null` khi kế hoạch còn `NEW`. */
  readonly assessmentId: string | null;
  readonly assessmentStatus: string | null;
  readonly scorePercent: number | null;
  readonly passed: boolean | null;
}

export interface ControlPlanDto {
  readonly id: string;
  readonly code: string;
  readonly name: string;
  readonly questionSetId: string;
  readonly questionSetCode: string;
  readonly questionSetName: string;
  /** `PERIODIC` · `AD_HOC` · `RE_ASSESSMENT`. */
  readonly frequency: string;
  readonly startDate: string;
  readonly endDate: string;
  /** `NEW` · `PENDING` · `IN_PROGRESS` · `COMPLETED` · `CANCELLED`. */
  readonly status: string;
  readonly note: string | null;
  readonly householdCount: number;
  readonly completedCount: number;
  readonly assessors: readonly {
    readonly userId: string;
    readonly userName: string;
    readonly fullName: string;
  }[];
  readonly lockedAt: string | null;
  readonly completedAt: string | null;
  readonly cancelledAt: string | null;
  /** Chỉ ở chi tiết. */
  readonly households: readonly ControlPlanHouseholdDto[] | null;
  readonly createdAt: string | null;
  readonly createdBy: string | null;
  readonly updatedAt: string | null;
  readonly updatedBy: string | null;
  readonly version: string;
}

/** Thân `POST` (lưu nháp) và `PUT` (thêm `version`) — card §4, §5. */
export interface ControlPlanPayload {
  readonly name: string;
  readonly questionSetId: string;
  readonly frequency: string;
  readonly startDate: string;
  readonly endDate: string;
  readonly note: string | null;
  readonly assessorUserIds: readonly string[];
  readonly households: readonly {
    readonly householdId: string;
    readonly plannedDate: string | null;
  }[];
  readonly version?: string;
}

/** `GET /nong-nghiep/staff-options` → phần tử của `data` (mảng trần, tối đa 20). */
export interface StaffOptionDto {
  readonly userId: string;
  readonly userName: string;
  readonly fullName: string;
}
