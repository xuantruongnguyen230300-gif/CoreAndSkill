import type { Household } from '../../households/models/household.model';
import { addressText } from '../../shared/models/address.model';
import type {
  ControlPlanDto,
  ControlPlanHouseholdDto,
  ControlPlanPayload,
  StaffOptionDto,
} from '../models/control-plan.dto';
import type {
  AssessmentStatus,
  ControlPlan,
  ControlPlanStatus,
  HouseholdOption,
  PlanFrequency,
  PlanHousehold,
  StaffOption,
} from '../models/control-plan.model';

const FREQUENCY_FROM_WIRE: Readonly<Record<string, PlanFrequency>> = {
  PERIODIC: 'periodic',
  AD_HOC: 'adHoc',
  RE_ASSESSMENT: 'reAssessment',
};
const FREQUENCY_TO_WIRE: Readonly<Record<PlanFrequency, string>> = {
  periodic: 'PERIODIC',
  adHoc: 'AD_HOC',
  reAssessment: 'RE_ASSESSMENT',
};
const STATUS_FROM_WIRE: Readonly<Record<string, ControlPlanStatus>> = {
  NEW: 'new',
  PENDING: 'pending',
  IN_PROGRESS: 'inProgress',
  COMPLETED: 'completed',
  CANCELLED: 'cancelled',
};
export const ASSESSMENT_STATUS_FROM_WIRE: Readonly<Record<string, AssessmentStatus>> = {
  NOT_STARTED: 'notStarted',
  IN_PROGRESS: 'inProgress',
  COMPLETED: 'completed',
};

function mapPlanHousehold(dto: ControlPlanHouseholdDto): PlanHousehold {
  return {
    householdId: dto.householdId,
    code: dto.householdCode,
    name: dto.householdName,
    active: dto.householdIsActive,
    groupName: dto.productionGroupName,
    phone: dto.phone,
    address: addressText({
      provinceName: dto.provinceName ?? '',
      wardName: dto.wardName ?? '',
      detail: dto.addressDetail,
    }),
    plannedDate: dto.plannedDate,
    assessmentId: dto.assessmentId,
    assessmentStatus: dto.assessmentStatus
      ? (ASSESSMENT_STATUS_FROM_WIRE[dto.assessmentStatus] ?? null)
      : null,
    scorePercent: dto.scorePercent,
    passed: dto.passed,
  };
}

export function mapControlPlan(dto: ControlPlanDto): ControlPlan {
  return {
    id: dto.id,
    code: dto.code,
    name: dto.name,
    questionSetId: dto.questionSetId,
    questionSetCode: dto.questionSetCode,
    questionSetName: dto.questionSetName,
    frequency: FREQUENCY_FROM_WIRE[dto.frequency] ?? 'periodic',
    startDate: dto.startDate,
    endDate: dto.endDate,
    status: STATUS_FROM_WIRE[dto.status] ?? 'new',
    note: dto.note,
    householdCount: dto.householdCount,
    completedCount: dto.completedCount,
    assessors: dto.assessors.map((a) => ({
      userId: a.userId,
      userName: a.userName,
      fullName: a.fullName,
    })),
    households: (dto.households ?? []).map(mapPlanHousehold),
    createdAt: dto.createdAt,
    createdBy: dto.createdBy,
    updatedAt: dto.updatedAt,
    updatedBy: dto.updatedBy,
    version: dto.version,
  };
}

export const mapStaffOption = (dto: StaffOptionDto): StaffOption => ({
  userId: dto.userId,
  userName: dto.userName,
  fullName: dto.fullName,
});

/** Nông hộ (danh sách của màn Nông hộ) → mục của hộp chọn. */
export function mapHouseholdOption(h: Household): HouseholdOption {
  return {
    id: h.id,
    code: h.code,
    name: h.name,
    groupName: h.productionGroupName,
    phone: h.phone,
    address: addressText(h.address),
  };
}

/** Form → thân gửi đi: ghi chú trống thành `null`; ngày dự kiến trống thành `null`. */
export function toControlPlanPayload(input: {
  readonly name: string;
  readonly questionSetId: string;
  readonly frequency: PlanFrequency;
  readonly startDate: string;
  readonly endDate: string;
  readonly note: string;
  readonly assessorUserIds: readonly string[];
  readonly households: readonly {
    readonly householdId: string;
    readonly plannedDate: string | null;
  }[];
  readonly version?: string;
}): ControlPlanPayload {
  return {
    name: input.name.trim(),
    questionSetId: input.questionSetId,
    frequency: FREQUENCY_TO_WIRE[input.frequency],
    startDate: input.startDate,
    endDate: input.endDate,
    note: input.note.trim() === '' ? null : input.note.trim(),
    assessorUserIds: input.assessorUserIds,
    households: input.households.map((h) => ({
      householdId: h.householdId,
      plannedDate: h.plannedDate ?? null,
    })),
    ...(input.version === undefined ? {} : { version: input.version }),
  };
}
