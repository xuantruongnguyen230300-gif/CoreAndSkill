import type { AddressDto, AddressPayload, AdministrativeUnitDto } from '../models/address.dto';
import type { Address, AddressInput, AdministrativeUnit } from '../models/address.model';

export function mapAdministrativeUnit(dto: AdministrativeUnitDto): AdministrativeUnit {
  return { code: dto.code, name: dto.name };
}

export function mapAddress(dto: AddressDto): Address {
  return {
    provinceCode: dto.provinceCode,
    provinceName: dto.provinceName,
    wardCode: dto.wardCode,
    wardName: dto.wardName,
    detail: dto.detail,
    inCatalog: dto.inCatalog,
  };
}

/**
 * Giá trị của khối địa chỉ → các field ghi của card (ADR-0178 quyết định 4): chỉ mã, không tên. Chi tiết cắt khoảng trắng
 * hai đầu, rỗng thì `null`. Tỉnh hay xã còn `null` là form chưa hợp lệ — người gọi chặn trước khi tới đây; thiếu thì ném.
 */
export function toAddressPayload(input: AddressInput): AddressPayload {
  if (input.provinceCode === null || input.wardCode === null) {
    throw new Error('Địa chỉ thiếu tỉnh hoặc xã: form phải chặn trước khi dựng thân yêu cầu.');
  }
  const detail = input.addressDetail.trim();
  return {
    provinceCode: input.provinceCode,
    wardCode: input.wardCode,
    addressDetail: detail === '' ? null : detail,
  };
}
