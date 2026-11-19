/** Model màn hình — hình dạng của MÀN HÌNH, không phải của dây (fe-api-client.md §4). */
export interface NhatKyHoatDong {
  readonly id: string;
  readonly occurredAt: Date;
  /** Tên đăng nhập của người làm lúc ghi, nguyên chữ; `system` khi không có người. */
  readonly actorDisplay: string;
  /** Người làm thuộc đơn vị khác — tài khoản vận hành làm việc hộ. */
  readonly isCrossTenant: boolean;
  readonly actionCode: string;
  readonly targetType: string;
  readonly targetId: string;
  readonly targetDisplay: string | null;
}

export interface ChiTietNhatKy extends NhatKyHoatDong {
  /** Đúng như đã ghi — `null` khi không ghi. Hiện thành khoá–giá trị ở `sangMucGiaTri`. */
  readonly beforeValue: unknown;
  readonly afterValue: unknown;
  readonly ipAddress: string | null;
  readonly traceId: string | null;
}
