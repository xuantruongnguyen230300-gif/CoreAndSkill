/** Hình dạng TRÊN DÂY của kế hoạch thu mua — chỉ `services/` biết (card `procurement-plans.md` §1–§8). */
export interface ProcurementPeriodDto {
  readonly id: string;
  readonly name: string;
  readonly startDate: string;
  readonly endDate: string;
  readonly forecastQuantity: number | null;
  readonly plannedQuantity: number | null;
  readonly unitPrice: number | null;
  readonly responsibleUserId: string;
  readonly responsibleName: string | null;
}

export interface ProcurementPlanDto {
  readonly id: string;
  readonly name: string;
  readonly seasonId: string;
  readonly seasonName: string;
  readonly productionGroupId: string;
  readonly productionGroupName: string;
  readonly agriProductId: string;
  readonly agriProductName: string;
  readonly unit: string | null;
  readonly forecastPeriodId: string | null;
  readonly forecastPeriodName: string | null;
  readonly startDate: string;
  readonly endDate: string;
  readonly delayDays: number | null;
  readonly note: string | null;
  /** `CREATED` · `IN_PROGRESS` · `COMPLETED`. */
  readonly status: string;
  readonly confirmedAt: string | null;
  readonly completedAt: string | null;
  readonly periodCount: number;
  readonly missingPriceCount: number;
  readonly createdAt: string | null;
  readonly createdBy: string | null;
  readonly updatedAt: string | null;
  readonly updatedBy: string | null;
  readonly version: string;
  /** Chỉ chi tiết. */
  readonly periods?: readonly ProcurementPeriodDto[] | null;
}

export interface ProcurementPeriodPayload {
  readonly id?: string;
  readonly name: string;
  readonly startDate: string;
  readonly endDate: string;
  readonly forecastQuantity: number | null;
  readonly plannedQuantity: number | null;
  readonly unitPrice: number | null;
  readonly responsibleUserId: string;
}

/** Thân `POST` (có `seasonId`) và `PUT` (có `version`, không `seasonId`) — card §4, §5. */
export interface ProcurementPlanPayload {
  readonly seasonId?: string;
  readonly startDate: string;
  readonly endDate: string;
  readonly delayDays: number | null;
  readonly note: string | null;
  readonly periods: readonly ProcurementPeriodPayload[];
  readonly version?: string;
}
