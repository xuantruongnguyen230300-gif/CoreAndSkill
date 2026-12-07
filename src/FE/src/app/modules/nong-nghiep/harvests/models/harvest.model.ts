/** Hai chế độ xem: `PLANNED` — lần thu hoạch theo kế hoạch (kỳ dự báo); `OTHER` — theo mùa vụ (card `harvests.md` §0). */
export type HarvestMode = 'plan' | 'other';

/** Trạng thái TÍNH theo ngày (không có nút chuyển). */
export type HarvestStatus = 'upcoming' | 'running' | 'completed';

/** Một dòng thu hoạch — model màn hình (card §1). Khoá dòng gồm chế độ và `id` (kỳ dự báo hay mùa vụ có thể trùng id giữa hai chế độ). */
export interface Harvest {
  readonly mode: HarvestMode;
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
  readonly status: HarvestStatus;
}

/** Sản lượng đã thu mua của một nông hộ trong lần thu hoạch (hộp xem, `TH-BR-05`: nông hộ liên kết chỉ thấy dòng của mình). */
export interface HarvestHousehold {
  readonly householdId: string;
  readonly householdCode: string;
  readonly householdName: string;
  readonly purchasedQuantity: number;
  readonly orderCount: number;
}

/** Chi tiết một lần thu hoạch: dòng danh sách cộng bảng theo nông hộ. */
export interface HarvestDetail extends Harvest {
  readonly households: readonly HarvestHousehold[];
}

/** Mã lỗi thu hoạch (card; câu ở `loi.<mã>`). */
export const HARVEST_ERROR = { notFound: 'NONGNGHIEP.HARVEST.NOT_FOUND' } as const;

export const HARVEST_MODES: readonly HarvestMode[] = ['plan', 'other'];
export const DEFAULT_HARVEST_MODE: HarvestMode = 'plan';

/** Đọc chế độ từ URL (`mode=plan|other`); lạ hay vắng là chế độ mặc định *theo kế hoạch*. */
export function harvestModeOf(raw: string | null | undefined): HarvestMode {
  return HARVEST_MODES.find((m) => m === raw) ?? DEFAULT_HARVEST_MODE;
}
