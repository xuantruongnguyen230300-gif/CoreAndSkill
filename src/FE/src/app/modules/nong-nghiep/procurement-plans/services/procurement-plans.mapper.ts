import type {
  ProcurementPeriodDto,
  ProcurementPeriodPayload,
  ProcurementPlanDto,
  ProcurementPlanPayload,
} from '../models/procurement-plan.dto';
import type {
  ProcurementPeriod,
  ProcurementPlan,
  ProcurementPlanStatus,
} from '../models/procurement-plan.model';

const STATUS: Readonly<Record<string, ProcurementPlanStatus>> = {
  CREATED: 'created',
  IN_PROGRESS: 'inProgress',
  COMPLETED: 'completed',
};

export function mapProcurementPeriod(dto: ProcurementPeriodDto): ProcurementPeriod {
  return {
    id: dto.id,
    name: dto.name,
    startDate: dto.startDate,
    endDate: dto.endDate,
    forecastQuantity: dto.forecastQuantity,
    plannedQuantity: dto.plannedQuantity,
    unitPrice: dto.unitPrice,
    responsibleUserId: dto.responsibleUserId,
    responsibleName: dto.responsibleName ?? '',
  };
}

export function mapProcurementPlan(dto: ProcurementPlanDto): ProcurementPlan {
  return {
    id: dto.id,
    name: dto.name,
    seasonId: dto.seasonId,
    seasonName: dto.seasonName,
    productionGroupId: dto.productionGroupId,
    productionGroupName: dto.productionGroupName,
    agriProductId: dto.agriProductId,
    agriProductName: dto.agriProductName,
    unit: dto.unit,
    forecastPeriodId: dto.forecastPeriodId,
    forecastPeriodName: dto.forecastPeriodName,
    startDate: dto.startDate,
    endDate: dto.endDate,
    delayDays: dto.delayDays,
    note: dto.note,
    status: STATUS[dto.status] ?? 'created',
    confirmedAt: dto.confirmedAt,
    completedAt: dto.completedAt,
    periodCount: dto.periodCount,
    missingPriceCount: dto.missingPriceCount,
    createdAt: dto.createdAt,
    createdBy: dto.createdBy,
    updatedAt: dto.updatedAt,
    updatedBy: dto.updatedBy,
    version: dto.version,
    periods: (dto.periods ?? []).map(mapProcurementPeriod),
  };
}

/** Giá trị form của một đợt: số đã đọc, `id` chỉ có ở đợt đã lưu (sửa giữ id, đợt không gửi lại bị gỡ — card §5). */
export interface PeriodFormValue {
  readonly id: string | null;
  readonly name: string;
  readonly startDate: string;
  readonly endDate: string;
  readonly forecastQuantity: number | null;
  readonly plannedQuantity: number | null;
  readonly unitPrice: number | null;
  readonly responsibleUserId: string;
}

export interface PlanFormValue {
  readonly seasonId: string;
  readonly startDate: string;
  readonly endDate: string;
  readonly delayDays: number | null;
  readonly note: string;
  readonly periods: readonly PeriodFormValue[];
}

const toPeriodPayload = (p: PeriodFormValue): ProcurementPeriodPayload => ({
  ...(p.id === null ? {} : { id: p.id }),
  name: p.name.trim(),
  startDate: p.startDate,
  endDate: p.endDate,
  forecastQuantity: p.forecastQuantity,
  plannedQuantity: p.plannedQuantity,
  unitPrice: p.unitPrice,
  responsibleUserId: p.responsibleUserId,
});

/** `POST` mang `seasonId`; `PUT` mang `version` và không `seasonId` (card §4, §5). */
export function toPlanPayload(
  v: PlanFormValue,
  extra: { readonly create: true } | { readonly version: string },
): ProcurementPlanPayload {
  const note = v.note.trim();
  return {
    ...('create' in extra ? { seasonId: v.seasonId } : { version: extra.version }),
    startDate: v.startDate,
    endDate: v.endDate,
    delayDays: v.delayDays,
    note: note === '' ? null : note,
    periods: v.periods.map(toPeriodPayload),
  };
}
