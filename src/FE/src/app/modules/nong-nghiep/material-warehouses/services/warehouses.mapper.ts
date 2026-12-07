import type { WarehouseDto } from '../../shared/stock/models/stock.dto';
import type { Address } from '../../shared/models/address.model';
import { toAddressPayload } from '../../shared/services/address.mapper';
import type { AddressInput } from '../../shared/models/address.model';
import type { Warehouse } from '../models/warehouse.model';

export function mapWarehouse(dto: WarehouseDto): Warehouse {
  const a = dto.address;
  const address: Address | null =
    a !== null && a.provinceCode !== null && a.wardCode !== null
      ? {
          provinceCode: a.provinceCode,
          provinceName: a.provinceName ?? '',
          wardCode: a.wardCode,
          wardName: a.wardName ?? '',
          detail: a.detail,
          inCatalog: a.inCatalog !== false,
        }
      : null;
  return {
    id: dto.id,
    code: dto.code,
    name: dto.name,
    physical: dto.warehouseType === 'PHYSICAL',
    productionGroupId: dto.productionGroupId,
    productionGroupName: dto.productionGroupName,
    address,
    responsibleUserId: dto.responsibleUserId,
    responsibleUserName: dto.responsibleUserName,
    areaM2: dto.areaM2,
    capacityTons: dto.capacityTons,
    description: dto.description,
    isActive: dto.isActive,
    hasStock: dto.hasStock,
    createdAt: dto.createdAt,
    createdBy: dto.createdBy,
    updatedAt: dto.updatedAt,
    updatedBy: dto.updatedBy,
    version: dto.version,
  };
}

/** Giá trị form → thân ghi (card §4, §5): kho ảo có thể không khai địa chỉ, diện tích, sức chứa, người phụ trách. */
export interface WarehouseFormValue {
  readonly code: string;
  readonly name: string;
  readonly responsibleUserId: string | null;
  readonly areaM2: number | null;
  readonly capacityTons: number | null;
  readonly description: string;
  readonly isActive: boolean;
  readonly address: AddressInput;
  /** Kho nông sản: nhóm sản xuất của kho cấp nhóm (chỉ khi công tắc kho nhóm bật). */
  readonly productionGroupId?: string | null;
}

export interface WarehousePayload {
  readonly code?: string;
  readonly name: string;
  readonly provinceCode?: string;
  readonly wardCode?: string;
  readonly addressDetail?: string | null;
  readonly responsibleUserId: string | null;
  readonly areaM2: number | null;
  readonly capacityTons: number | null;
  readonly description: string | null;
  readonly isActive: boolean;
  readonly productionGroupId?: string | null;
  readonly version?: string;
}

export function toWarehousePayload(
  v: WarehouseFormValue,
  opts: { readonly sendCode: boolean; readonly sendGroup?: boolean; readonly version?: string },
): WarehousePayload {
  const description = v.description.trim();
  const hasAddress = v.address.provinceCode !== null && v.address.wardCode !== null;
  return {
    ...(opts.sendCode ? { code: v.code.trim() } : {}),
    name: v.name.trim(),
    ...(hasAddress ? toAddressPayload(v.address) : {}),
    responsibleUserId: v.responsibleUserId,
    areaM2: v.areaM2,
    capacityTons: v.capacityTons,
    description: description === '' ? null : description,
    isActive: v.isActive,
    ...(opts.sendGroup === true ? { productionGroupId: v.productionGroupId ?? null } : {}),
    ...(opts.version === undefined ? {} : { version: opts.version }),
  };
}
