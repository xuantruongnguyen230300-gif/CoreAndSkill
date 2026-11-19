/** Hình dạng trên dây — contracts/audit-logs.md §1, §2. Chỉ services/ được import (fe-api-client.md §4.1). */
export interface NhatKyHoatDongDto {
  readonly id: string;
  readonly occurredAt: string;
  readonly actorDisplay: string;
  readonly isCrossTenant: boolean;
  readonly actionCode: string;
  readonly targetType: string;
  readonly targetId: string;
  readonly targetDisplay: string | null;
}

/** contracts/audit-logs.md §2: mọi trường của phần tử danh sách cộng bốn trường dưới. */
export interface ChiTietNhatKyDto extends NhatKyHoatDongDto {
  readonly beforeValue: unknown;
  readonly afterValue: unknown;
  readonly ipAddress: string | null;
  readonly traceId: string | null;
}
