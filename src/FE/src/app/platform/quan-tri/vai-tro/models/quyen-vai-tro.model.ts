/** Model màn hình — bảng quyền của MỘT vai trò (contracts/permissions.md §4). */
export interface QuyenThaoTac {
  readonly permissionId: string;
  readonly code: string;
  readonly action: string;
  readonly nameKey: string;
  readonly isStandard: boolean;
  readonly granted: boolean;
}

export interface QuyenManHinh {
  readonly resourceKey: string;
  readonly nameKey: string;
  readonly moduleKey: string | null;
  readonly displayOrder: number;
  readonly actions: readonly QuyenThaoTac[];
}

export interface QuyenVaiTro {
  readonly roleId: string;
  readonly version: string;
  readonly screens: readonly QuyenManHinh[];
}
