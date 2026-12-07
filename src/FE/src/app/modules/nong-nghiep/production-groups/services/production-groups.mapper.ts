import type { AddressInput } from '../../shared/models/address.model';
import { mapAddress, toAddressPayload } from '../../shared/services/address.mapper';
import type { ProductionGroupDto, ProductionGroupPayload } from '../models/production-group.dto';
import type { ProductionGroup } from '../models/production-group.model';

export function mapProductionGroup(dto: ProductionGroupDto): ProductionGroup {
  return {
    id: dto.id,
    code: dto.code,
    name: dto.name,
    field: dto.field.toLowerCase(),
    standard: dto.standard,
    cropSpeciesId: dto.cropSpeciesId,
    cropSpeciesName: dto.cropSpeciesName,
    mainProductId: dto.mainProductId,
    mainProductName: dto.mainProductName,
    plantingAreaCode: dto.plantingAreaCode,
    isPublic: dto.isPublic,
    status: dto.isActive ? 'active' : 'inactive',
    address: mapAddress(dto.address),
    longitude: dto.longitude,
    latitude: dto.latitude,
    householdCount: dto.householdCount,
    totalAreaHa: dto.totalAreaHa,
    productionCapacity: dto.productionCapacity,
    version: dto.version,
  };
}

/** Giá trị form → thân ghi. */
export interface ProductionGroupFormValue {
  readonly code: string;
  readonly name: string;
  readonly standard: string;
  readonly cropSpeciesId: string;
  readonly mainProductId: string | null;
  readonly plantingAreaCode: string;
  readonly isPublic: boolean;
  readonly isActive: boolean;
  readonly address: AddressInput;
  readonly longitude: number;
  readonly latitude: number;
}

/** Địa chỉ chỉ mang mã (ADR-0178 quyết định 4); chữ rỗng thành `null`. */
export function toProductionGroupPayload(
  v: ProductionGroupFormValue,
  version?: string,
): ProductionGroupPayload {
  const area = v.plantingAreaCode.trim();
  return {
    code: v.code.trim(),
    name: v.name.trim(),
    field: 'CROP',
    standard: v.standard,
    cropSpeciesId: v.cropSpeciesId,
    mainProductId: v.mainProductId,
    plantingAreaCode: area === '' ? null : area,
    isPublic: v.isPublic,
    isActive: v.isActive,
    ...toAddressPayload(v.address),
    longitude: v.longitude,
    latitude: v.latitude,
    ...(version === undefined ? {} : { version }),
  };
}

/** Thân `PUT` từ bản ghi đã tải, đổi `isActive` (ngừng / kích hoạt lại ở trang chi tiết và lưới). */
export function groupToPayload(g: ProductionGroup, isActive: boolean): ProductionGroupPayload {
  return toProductionGroupPayload(
    {
      code: g.code,
      name: g.name,
      standard: g.standard,
      cropSpeciesId: g.cropSpeciesId,
      mainProductId: g.mainProductId,
      plantingAreaCode: g.plantingAreaCode ?? '',
      isPublic: g.isPublic,
      isActive,
      address: {
        provinceCode: g.address.provinceCode,
        wardCode: g.address.wardCode,
        addressDetail: g.address.detail ?? '',
      },
      longitude: g.longitude ?? 0,
      latitude: g.latitude ?? 0,
    },
    g.version,
  );
}
