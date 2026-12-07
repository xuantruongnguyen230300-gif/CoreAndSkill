import type { Address } from '../../shared/models/address.model';

/** Kho vật tư — model màn hình (card `material-warehouses.md` §1, spec màn 62). */
export interface Warehouse {
  readonly id: string;
  readonly code: string;
  readonly name: string;
  /** Kho vật lý hay ảo — do máy chủ đặt theo cấu hình kho (`VTKH-BR-05`). */
  readonly physical: boolean;
  /** Kho cấp nhóm sản xuất (kho nông sản): `null` là kho cấp công ty. */
  readonly productionGroupId: string | null;
  readonly productionGroupName: string | null;
  readonly address: Address | null;
  readonly responsibleUserId: string | null;
  readonly responsibleUserName: string | null;
  readonly areaM2: number | null;
  readonly capacityTons: number | null;
  readonly description: string | null;
  readonly isActive: boolean;
  /** Có dòng tồn khác 0 — để ẩn nút xoá (card §1). */
  readonly hasStock: boolean;
  readonly createdAt: string | null;
  readonly createdBy: string | null;
  readonly updatedAt: string | null;
  readonly updatedBy: string | null;
  readonly version: string;
}

/** Người dùng của đơn vị làm ứng viên cho ô *Người phụ trách*. */
export interface UserChoice {
  readonly id: string;
  readonly userName: string;
  readonly fullName: string;
}

/** Trần độ dài khởi điểm (card §4). */
export const WAREHOUSE_MAX = { code: 50, name: 200, description: 500 } as const;

/** Mã lỗi của kho (card `material-warehouses.md`; câu ở `loi.<mã>`). */
export const WAREHOUSE_ERROR = {
  notFound: 'NONGNGHIEP.WAREHOUSE.NOT_FOUND',
  inUse: 'NONGNGHIEP.WAREHOUSE.IN_USE',
  codeTaken: 'NONGNGHIEP.WAREHOUSE.CODE_TAKEN',
} as const;

/** Một dòng của danh sách lọc theo tình trạng hoạt động. */
export const WAREHOUSE_STATUS_TAGS = {
  active: { tone: 'success', labelKey: 'nongNghiep.chung.trangThai.active' },
  inactive: { tone: 'none', labelKey: 'nongNghiep.chung.trangThai.inactive' },
} as const;

/** Loại kho: Kho vật lý `none` · Kho ảo `info` (spec màn 62). */
export const WAREHOUSE_TYPE_TAGS = {
  physical: { tone: 'none', labelKey: 'nongNghiep.materialWarehouseConfig.type.physical' },
  virtual: { tone: 'info', labelKey: 'nongNghiep.materialWarehouseConfig.type.virtual' },
} as const;
