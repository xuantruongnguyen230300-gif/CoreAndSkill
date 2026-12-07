import type { AddressDto } from '../../shared/models/address.dto';

/**
 * Hình dạng trên dây của vườn — card `gardens.md` §0 (đường dẫn và khoá quyền là `plots`). `code` do hệ thống cấp `<mã nông hộ>.nnn` (VAC-BR-04).
 * `productionGroupId` là nhóm hiện tại của nông hộ chủ vườn — card KHÔNG trả tên nhóm nên màn riêng ghép tên từ danh sách nhóm. Chỉ `services/` import (F10).
 */
export interface PlotDto {
  readonly id: string;
  readonly code: string;
  readonly householdId: string;
  readonly householdName: string;
  readonly productionGroupId: string | null;
  readonly name: string;
  readonly address: AddressDto;
  /** Diện tích, ha (> 0). */
  readonly areaHa: number;
  readonly productionAreaHa: number | null;
  /** Tấn/ha (≥ 0); `null` — chưa nhập. */
  readonly productionCapacity: number | null;
  /** Hình thức sở hữu/sử dụng đất — chữ tự do (VAC-BR-11). */
  readonly landTenure: string | null;
  readonly leaseExpiresOn: string | null;
  readonly isActive: boolean;
  readonly createdAt?: string | null;
  readonly createdBy?: string | null;
  readonly updatedAt?: string | null;
  readonly updatedBy?: string | null;
  readonly version: string;
}

/** Thân `POST`/`PUT`. `householdId` không đổi khi Sửa (VAC-BR-01); địa chỉ chỉ mang mã. */
export interface PlotPayload {
  readonly householdId: string;
  readonly name: string;
  readonly areaHa: number;
  readonly productionAreaHa: number | null;
  readonly productionCapacity: number | null;
  readonly provinceCode: string;
  readonly wardCode: string;
  readonly addressDetail: string | null;
  readonly landTenure: string | null;
  readonly leaseExpiresOn: string | null;
  readonly isActive: boolean;
  readonly version?: string;
}
