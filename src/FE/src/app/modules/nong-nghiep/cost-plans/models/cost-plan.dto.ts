/**
 * Hình dạng trên dây của kế hoạch chi phí — card `cost-plans.md` §1 (cùng shape cho `items[]` của danh sách và `data` của chi tiết;
 * danh sách không có `missingMaterials`). Tiền là đồng, số nguyên, không âm; dự toán đã CHỐT lúc khởi chạy. Chỉ `services/` được
 * import tệp này (luật F10).
 */
export interface CostPlanDto {
  readonly id: string;
  readonly name: string;
  readonly seasonId: string;
  readonly seasonName: string;
  readonly seasonStatus: string;
  readonly productionGroupId: string;
  readonly productionGroupName: string;
  readonly startDate: string;
  readonly expectedEndDate: string;
  readonly totalEstimate: number;
  readonly laborEstimate: number;
  readonly materialEstimate: number;
  readonly missingPriceItemCount: number;
  readonly missingLaborRateCount: number;
  readonly householdCount: number;
  readonly plotCount: number;
  readonly areaHa: number;
  readonly createdAt: string | null;
  readonly createdBy: string | null;
  readonly updatedAt: string | null;
  readonly updatedBy: string | null;
  /** Chỉ chi tiết: các vật tư khác nhau thiếu đơn giá lúc chốt (`materialName` `null` khi vật tư đã bị xoá). */
  readonly missingMaterials?: readonly {
    readonly materialGroup: string;
    readonly materialId: string;
    readonly materialCode: string | null;
    readonly materialName: string | null;
  }[];
}

/** Tổng của dải — card §3. */
export interface CostPlanSummaryDto {
  readonly planCount: number;
  readonly totalEstimate: number;
  readonly householdCount: number;
  readonly plotCount: number;
}

/** Một dòng dự toán — card §5. `quantity` chỉ có ở dòng `LABOR` (số giờ = định mức × diện tích). */
export interface CostLineDto {
  readonly id: string;
  readonly taskTemplateId: string;
  readonly taskName: string;
  readonly plotId: string;
  readonly plotCode: string;
  readonly plotName: string;
  readonly householdId: string;
  readonly householdName: string;
  /** `LABOR` · `MATERIAL`. */
  readonly kind: string;
  readonly quantity: number | null;
  readonly amount: number;
  readonly missingPrice: boolean;
  readonly missingPriceCount: number;
}
