/** `CREATED` Khởi tạo · `IN_PROGRESS` Đang tiến hành · `COMPLETED` Hoàn thành (card `procurement-plans.md` §0). */
export type ProcurementPlanStatus = 'created' | 'inProgress' | 'completed';

export interface ProcurementPeriod {
  readonly id: string;
  readonly name: string;
  readonly startDate: string;
  readonly endDate: string;
  readonly forecastQuantity: number | null;
  readonly plannedQuantity: number | null;
  readonly unitPrice: number | null;
  readonly responsibleUserId: string;
  readonly responsibleName: string;
}

/** Kế hoạch thu mua — model màn hình (card §1). Danh sách không mang `periods`. */
export interface ProcurementPlan {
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
  readonly status: ProcurementPlanStatus;
  readonly confirmedAt: string | null;
  readonly completedAt: string | null;
  readonly periodCount: number;
  readonly missingPriceCount: number;
  readonly createdAt: string | null;
  readonly createdBy: string | null;
  readonly updatedAt: string | null;
  readonly updatedBy: string | null;
  readonly version: string;
  readonly periods: readonly ProcurementPeriod[];
}

/**
 * Số đợt chưa có đơn giá — `unitPrice` trống hay bằng `0` (người dùng chốt 2026-12-04: giá 0 là chưa có giá) — trang xem khoá
 * [Chốt kế hoạch…] khi > 0 (card §7).
 */
export function periodsWithoutPrice(periods: readonly ProcurementPeriod[]): number {
  return periods.filter((p) => p.unitPrice === null || p.unitPrice === 0).length;
}

/** Người dùng của đơn vị cho ô *Người phụ trách* (`GET /core/users`). */
export interface ProcurementUserChoice {
  readonly id: string;
  readonly userName: string;
  readonly fullName: string;
}

/** Mã lỗi kế hoạch thu mua (card; câu ở `loi.<mã>`). */
export const PROCUREMENT_PLAN_ERROR = {
  notFound: 'NONGNGHIEP.PROCUREMENT_PLAN.NOT_FOUND',
  invalidStatus: 'NONGNGHIEP.PROCUREMENT_PLAN.INVALID_STATUS',
  noPeriods: 'NONGNGHIEP.PROCUREMENT_PLAN.NO_PERIODS',
  periodPriceMissing: 'NONGNGHIEP.PROCUREMENT_PLAN.PERIOD_PRICE_MISSING',
  inUse: 'NONGNGHIEP.PROCUREMENT_PLAN.IN_USE',
  conflict: 'CORE.CONCURRENCY.CONFLICT',
} as const;

/** Trần độ dài và biên số của form (card §1, §4). */
export const PROCUREMENT_PLAN_MAX = {
  note: 1000,
  periodName: 200,
  delayDays: 365,
  quantityPlaces: 4,
  /**
   * Trần đơn giá phía form. Máy chủ chặn ở `MaxMoney` = 9.999.999.999.999.999 (16 chữ số), nhưng số đó không biểu diễn chính xác bằng
   * `number` của JS: gõ vào rồi gửi đi sẽ thành 10.000.000.000.000.000 và bị máy chủ từ chối. Trần của form là số nguyên lớn nhất còn
   * gửi nguyên vẹn — chuỗi dài hơn (kể cả chuỗi toàn chữ số dài tới mức đọc thành `Infinity`) báo lỗi dưới ô, không lặng lẽ thành "chưa có giá".
   */
  maxMoney: Number.MAX_SAFE_INTEGER,
} as const;
