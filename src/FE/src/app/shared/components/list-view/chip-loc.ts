import type { CoreFilterChip } from '../filter/public-api';

/**
 * Chip điều kiện của màn danh sách — mô hình của màn, rộng hơn `CoreFilterChip` của mã sinh: thêm `value` (giá trị
 * hiện sau nhãn) và chip chỉ đọc (`removable: false`, `lockReason`) — như chip đơn vị hiện hành mà người dùng không
 * gỡ được (phạm vi dữ liệu theo đơn vị của phiên — nghiệp vụ, ADR-0141 quyết định 42). `core-filter-chips` sinh từ
 * NXT chỉ vẽ chip gỡ được, nên chip chỉ đọc vẽ riêng bằng `core-chip-khoa` đứng trước nó.
 */
export interface ChipLoc {
  readonly key: string;
  readonly label: string;
  readonly value?: string | null;
  readonly removable?: boolean;
  readonly lockReason?: string;
}

/** Chip gỡ được, dạng của `core-filter-chips`: nhãn "Tên tiêu chí: giá trị". */
export function chipGoDuoc(ds: readonly ChipLoc[]): CoreFilterChip[] {
  return ds
    .filter((c) => c.removable !== false)
    .map((c) => ({ key: c.key, label: c.value ? `${c.label}: ${c.value}` : c.label }));
}

/** Chip chỉ đọc — đứng trước chip gỡ được, giữ thứ tự tương đối. */
export function chipKhoa(ds: readonly ChipLoc[]): ChipLoc[] {
  return ds.filter((c) => c.removable === false);
}
