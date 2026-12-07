/** Hình dạng TRÊN DÂY của một dòng thu hoạch — chỉ `services/` biết (card `harvests.md` §1). */
export interface HarvestDto {
  /** `PLANNED` · `OTHER`. */
  readonly mode: string;
  readonly id: string;
  readonly productionGroupId: string;
  readonly productionGroupName: string;
  readonly seasonId: string;
  readonly seasonName: string;
  readonly roundNo: number | null;
  readonly roundName: string | null;
  readonly startDate: string;
  readonly endDate: string;
  readonly householdCount: number;
  readonly roundCount: number;
  readonly forecastQuantity: number | null;
  readonly purchasedQuantity: number;
  readonly unit: string | null;
  /** `UPCOMING` · `RUNNING` · `COMPLETED`. */
  readonly status: string;
}

/** Một dòng của `households[]` (card `harvests.md` §3): hộ có phiếu thu mua Hoàn thành thoả điều kiện của dòng. */
export interface HarvestHouseholdDto {
  readonly householdId: string;
  readonly householdCode: string | null;
  readonly householdName: string | null;
  readonly purchasedQuantity: number;
  readonly orderCount: number;
}

/** `GET …/harvests/{id}?mode=`: mọi field của dòng danh sách cộng `households[]`. */
export interface HarvestDetailDto extends HarvestDto {
  readonly households: readonly HarvestHouseholdDto[];
}
