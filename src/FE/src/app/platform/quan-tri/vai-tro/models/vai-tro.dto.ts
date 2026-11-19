/** Hình dạng trên dây — contracts/roles.md §1, §3, §5. Chỉ services/ được import (fe-api-client.md §4.1). */
export interface VaiTroDto {
  readonly id: string;
  readonly name: string;
  /** Mô tả, tối đa 500 ký tự; `null` khi chưa ai ghi. */
  readonly description: string | null;
  readonly isSystem: boolean;
  readonly userCount: number;
  readonly createdAt: string | null;
  /** Token đồng thời — gửi lại nguyên chuỗi khi sửa vai trò (roles.md §3) và khi lưu quyền (permissions.md §6). */
  readonly version: string;
}

/** contracts/roles.md §2 — tạo vai trò. `description` vắng là không có mô tả. */
export interface TaoVaiTroPayload {
  readonly name: string;
  readonly description?: string;
}

/** contracts/roles.md §3 — sửa tên và mô tả; vắng hay `null` ở `description` là ghi `null`. */
export interface SuaVaiTroPayload {
  readonly name: string;
  readonly description?: string;
  readonly version: string;
}
