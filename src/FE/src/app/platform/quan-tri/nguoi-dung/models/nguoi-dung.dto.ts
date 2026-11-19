/** Hình dạng trên dây — contracts/users.md §3, §4. Chỉ services/ được import (fe-api-client.md §4.1). */
export interface VaiTroRutGonDto {
  readonly id: string;
  readonly name: string;
  readonly isSystem: boolean;
}

export interface NguoiDungDto {
  readonly id: string;
  readonly userName: string;
  readonly email: string | null;
  readonly fullName: string;
  readonly roles: readonly VaiTroRutGonDto[];
  readonly isLocked: boolean;
  readonly lockoutEnd: string | null;
  readonly lockedByAdmin: boolean;
  readonly mustChangePassword: boolean;
  /** Cờ `has_permission_bypass` — quản trị đơn vị, toàn quyền trong đơn vị (users.md §3). */
  readonly hasPermissionBypass: boolean;
  readonly createdAt: string | null;
  readonly version: string;
}

/** contracts/users.md §5 — payload tạo mới. */
export interface TaoNguoiDungPayload {
  readonly userName: string;
  readonly email: string;
  readonly fullName: string;
  readonly tempPassword: string;
  readonly roleIds: readonly string[];
}

/**
 * contracts/users.md §6, §7 — sửa hồ sơ VÀ tập vai trò trong một lần ghi. KHÔNG có `userName`. `roleIds` là TOÀN BỘ tập
 * đích (THAY THẾ); người thiếu quyền gán vai trò gửi lại đúng tập hiện có; đích mang cờ gửi lại tập hiện có, rỗng được.
 * `version` là token của TÀI KHOẢN ĐÍCH (ADR-0082).
 */
export interface CapNhatNguoiDungPayload {
  readonly email: string;
  readonly fullName: string;
  readonly roleIds: readonly string[];
  readonly version: string;
}

/** contracts/users.md §8, §9 — dùng chung cho lock/unlock/reset-password. */
export interface VersionedPayload {
  readonly version: string;
}

export interface DatLaiMatKhauPayload {
  readonly tempPassword: string;
  readonly version: string;
}
