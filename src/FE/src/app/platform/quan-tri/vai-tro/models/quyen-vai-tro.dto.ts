/** Hình dạng trên dây — contracts/permissions.md §4, §6. Chỉ services/ được import (fe-api-client.md §4.1). */
export interface QuyenThaoTacDto {
  readonly permissionId: string;
  readonly code: string;
  readonly action: string;
  readonly nameKey: string;
  readonly isStandard: boolean;
  readonly granted: boolean;
}

export interface QuyenManHinhDto {
  readonly resourceKey: string;
  readonly nameKey: string;
  /** `null` là màn của Core; khác `null` là màn của module đó. */
  readonly moduleKey: string | null;
  readonly displayOrder: number;
  readonly actions: readonly QuyenThaoTacDto[];
}

export interface QuyenVaiTroDto {
  readonly roleId: string;
  /** Token của vai trò — cùng token với roles.md §1. */
  readonly version: string;
  readonly screens: readonly QuyenManHinhDto[];
}

/** contracts/permissions.md §6 — request. Phủ đủ mọi khoá cấp được. */
export interface LuuQuyenPayload {
  readonly version: string;
  readonly entries: readonly { readonly permissionId: string; readonly granted: boolean }[];
}

export interface LuuQuyenKetQuaDto {
  readonly version: string;
}
