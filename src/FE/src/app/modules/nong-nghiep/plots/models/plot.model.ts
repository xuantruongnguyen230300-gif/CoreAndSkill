import type { Address } from '../../shared/models/address.model';
import type { CatalogStatus } from '../../shared/models/catalog.model';

/** Model màn hình của vườn — spec màn 50, mục *Danh sách vườn*. Thuật ngữ *vườn* (không "vườn, ao, chuồng"). */
export interface Plot {
  readonly id: string;
  /** Mã do hệ thống cấp `<mã nông hộ>.nnn` — không nhập, không sửa. */
  readonly code: string;
  readonly householdId: string;
  readonly householdName: string;
  readonly productionGroupId: string | null;
  /** Card không trả tên nhóm: mapper để `null`, màn riêng ghép từ danh sách nhóm theo `productionGroupId`. */
  readonly productionGroupName: string | null;
  readonly name: string;
  readonly address: Address;
  readonly areaHa: number;
  readonly productionAreaHa: number | null;
  readonly productionCapacity: number | null;
  readonly landTenure: string | null;
  readonly leaseExpiresOn: string | null;
  readonly status: CatalogStatus;
  readonly createdAt: string | null;
  readonly createdBy: string | null;
  readonly updatedAt: string | null;
  readonly updatedBy: string | null;
  readonly version: string;
}

/** Mã lỗi riêng của vườn (giả định theo khuôn `NONGNGHIEP.<TN>.*` của `catalog.md`). */
export const PLOT_ERROR = {
  notFound: 'NONGNGHIEP.PLOT.NOT_FOUND',
  inUse: 'NONGNGHIEP.PLOT.IN_USE',
} as const;
