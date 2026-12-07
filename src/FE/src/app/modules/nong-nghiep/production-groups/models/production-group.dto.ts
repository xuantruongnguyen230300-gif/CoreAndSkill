import type { AddressDto } from '../../shared/models/address.dto';

/**
 * Hình dạng trên dây của nhóm sản xuất — theo spec nghiệp vụ `nhom-san-xuat` mục *Dữ liệu* (card `production-groups.md`
 * chưa về lúc viết: tên field là GIẢ ĐỊNH, đổi ở đây và ở mapper khi card về). Ba số tính ra (`householdCount`,
 * `totalAreaHa`, `productionCapacity`) do máy chủ tính (NSX-BR-04…06), FE không tự cộng. Chỉ `services/` import (F10).
 */
export interface ProductionGroupDto {
  readonly id: string;
  readonly code: string;
  readonly name: string;
  /** Lĩnh vực — bản đầu chỉ `CROP`. */
  readonly field: string;
  readonly standard: string;
  readonly cropSpeciesId: string;
  readonly cropSpeciesName: string;
  readonly mainProductId: string | null;
  readonly mainProductName: string | null;
  readonly plantingAreaCode: string | null;
  readonly isPublic: boolean;
  readonly isActive: boolean;
  readonly address: AddressDto;
  readonly longitude: number | null;
  readonly latitude: number | null;
  readonly householdCount: number;
  readonly totalAreaHa: number;
  readonly productionCapacity: number | null;
  readonly createdAt?: string | null;
  readonly updatedAt?: string | null;
  readonly version: string;
}

/** Thân `POST`/`PUT` — địa chỉ là các field phẳng, chỉ mang mã (card `administrative-units.md` §3). */
export interface ProductionGroupPayload {
  readonly code: string;
  readonly name: string;
  readonly field: string;
  readonly standard: string;
  readonly cropSpeciesId: string;
  readonly mainProductId: string | null;
  readonly plantingAreaCode: string | null;
  readonly isPublic: boolean;
  readonly isActive: boolean;
  readonly provinceCode: string;
  readonly wardCode: string;
  readonly addressDetail: string | null;
  readonly longitude: number;
  readonly latitude: number;
  readonly version?: string;
}
