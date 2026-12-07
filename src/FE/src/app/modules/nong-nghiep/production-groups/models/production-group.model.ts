import type { Address } from '../../shared/models/address.model';
import type { CatalogStatus } from '../../shared/models/catalog.model';

/** Model màn hình của nhóm sản xuất — spec màn 49. Ba số cuối do máy chủ tính (NSX-BR-04…06). */
export interface ProductionGroup {
  readonly id: string;
  readonly code: string;
  readonly name: string;
  /** Lĩnh vực viết thường (`crop`) để ghép khoá dịch `nongNghiep.chung.linhVuc.<giá-trị>`. */
  readonly field: string;
  /** Mã tiêu chuẩn (`VIETGAP`…); nhãn là `nongNghiep.productionGroups.standard.<mã>`. */
  readonly standard: string;
  readonly cropSpeciesId: string;
  readonly cropSpeciesName: string;
  readonly mainProductId: string | null;
  readonly mainProductName: string | null;
  readonly plantingAreaCode: string | null;
  readonly isPublic: boolean;
  readonly status: CatalogStatus;
  readonly address: Address;
  readonly longitude: number | null;
  readonly latitude: number | null;
  readonly householdCount: number;
  readonly totalAreaHa: number;
  /** Tấn/ha; `null` — chưa vườn nào có năng lực: màn hiện "Đang cập nhật". */
  readonly productionCapacity: number | null;
  readonly version: string;
}

/** Mã lỗi riêng của nhóm sản xuất (giả định theo khuôn `NONGNGHIEP.<TN>.*` của `catalog.md`). */
export const PRODUCTION_GROUP_ERROR = {
  notFound: 'NONGNGHIEP.PRODUCTION_GROUP.NOT_FOUND',
  inUse: 'NONGNGHIEP.PRODUCTION_GROUP.IN_USE',
} as const;
