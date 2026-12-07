import type { AddressInput } from '../../shared/models/address.model';
import { mapAddress, toAddressPayload } from '../../shared/services/address.mapper';
import type { PlotDto, PlotPayload } from '../models/plot.dto';
import type { Plot } from '../models/plot.model';

export function mapPlot(dto: PlotDto): Plot {
  return {
    id: dto.id,
    code: dto.code,
    householdId: dto.householdId,
    householdName: dto.householdName,
    productionGroupId: dto.productionGroupId,
    productionGroupName: null,
    name: dto.name,
    address: mapAddress(dto.address),
    areaHa: dto.areaHa,
    productionAreaHa: dto.productionAreaHa,
    productionCapacity: dto.productionCapacity,
    landTenure: dto.landTenure,
    leaseExpiresOn: dto.leaseExpiresOn,
    status: dto.isActive ? 'active' : 'inactive',
    createdAt: dto.createdAt ?? null,
    createdBy: dto.createdBy ?? null,
    updatedAt: dto.updatedAt ?? null,
    updatedBy: dto.updatedBy ?? null,
    version: dto.version,
  };
}

/** Giá trị form → thân ghi. */
export interface PlotFormValue {
  readonly householdId: string;
  readonly name: string;
  readonly areaHa: number;
  readonly productionAreaHa: number | null;
  readonly productionCapacity: number | null;
  readonly address: AddressInput;
  readonly landTenure: string;
  readonly leaseExpiresOn: string | null;
  readonly isActive: boolean;
}

/** Chữ rỗng thành `null`; địa chỉ chỉ mang mã (ADR-0178 quyết định 4). */
export function toPlotPayload(v: PlotFormValue, version?: string): PlotPayload {
  const tenure = v.landTenure.trim();
  return {
    householdId: v.householdId,
    name: v.name.trim(),
    areaHa: v.areaHa,
    productionAreaHa: v.productionAreaHa,
    productionCapacity: v.productionCapacity,
    ...toAddressPayload(v.address),
    landTenure: tenure === '' ? null : tenure,
    leaseExpiresOn: v.leaseExpiresOn === '' ? null : v.leaseExpiresOn,
    isActive: v.isActive,
    ...(version === undefined ? {} : { version }),
  };
}

/** Thân `PUT` dựng lại từ bản ghi đã tải, đổi `isActive` (ngừng / kích hoạt lại). */
export function plotToPayload(p: Plot, isActive: boolean): PlotPayload {
  return toPlotPayload(
    {
      householdId: p.householdId,
      name: p.name,
      areaHa: p.areaHa,
      productionAreaHa: p.productionAreaHa,
      productionCapacity: p.productionCapacity,
      address: {
        provinceCode: p.address.provinceCode,
        wardCode: p.address.wardCode,
        addressDetail: p.address.detail ?? '',
      },
      landTenure: p.landTenure ?? '',
      leaseExpiresOn: p.leaseExpiresOn,
      isActive,
    },
    p.version,
  );
}
