/** Kế hoạch chi phí — model màn hình (spec màn 56). `totalEstimate` là số máy chủ đã chốt: FE KHÔNG tự cộng lại (`KHCP-AC-03.3`). */
export interface CostPlan {
  readonly id: string;
  readonly name: string;
  readonly seasonId: string;
  readonly seasonName: string;
  readonly productionGroupId: string;
  readonly productionGroupName: string;
  readonly startDate: string;
  readonly expectedEndDate: string;
  readonly totalEstimate: number;
  readonly laborEstimate: number;
  readonly materialEstimate: number;
  /** Số khoản vật tư thiếu đơn giá lúc chốt: > 0 thì chi tiết hiện cảnh báo `KHCP-TB-01`. */
  readonly missingPriceItemCount: number;
  readonly missingLaborRateCount: number;
  readonly householdCount: number;
  readonly plotCount: number;
  readonly areaHa: number;
}

export interface CostPlanSummary {
  readonly planCount: number;
  readonly totalEstimate: number;
  readonly householdCount: number;
  readonly plotCount: number;
}

export type CostLineKind = 'labor' | 'material';

/** Một dòng chi tiết dự toán: cặp công việc – vườn – loại. */
export interface CostLine {
  readonly id: string;
  readonly taskName: string;
  readonly plotName: string;
  readonly householdName: string;
  readonly kind: CostLineKind;
  readonly quantity: number | null;
  readonly amount: number;
  /** Dòng có khoản thiếu đơn giá: cột Ghi chú hiện tag `warning` "Thiếu đơn giá" (`KHCP-AC-02.4`). */
  readonly missingPrice: boolean;
}

/** Mã lỗi riêng của kế hoạch chi phí (card §4); câu ở `loi.<mã>`. */
export const COST_PLAN_ERROR = {
  notFound: 'NONGNGHIEP.COST_PLAN.NOT_FOUND',
} as const;
