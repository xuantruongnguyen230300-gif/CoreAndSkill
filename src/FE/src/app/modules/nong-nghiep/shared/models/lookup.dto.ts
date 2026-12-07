/** Hình dạng trên dây của một dòng danh sách dùng làm nguồn ô chọn — chỉ các field cần. Chỉ `services/` import (F10). */
export interface LookupItemDto {
  readonly id: string;
  readonly code?: string | null;
  readonly name: string;
  readonly isActive?: boolean;
}
