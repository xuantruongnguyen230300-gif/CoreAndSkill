import type { AddressInput } from '../../shared/models/address.model';
import { mapAddress, toAddressPayload } from '../../shared/services/address.mapper';
import type { AccountCandidateDto, HouseholdDto, HouseholdPayload } from '../models/household.dto';
import type { AccountCandidate, Household } from '../models/household.model';

export function mapAccountCandidate(dto: AccountCandidateDto): AccountCandidate {
  return { userId: dto.userId, userName: dto.userName, fullName: dto.fullName ?? '' };
}

export function mapHousehold(dto: HouseholdDto): Household {
  return {
    id: dto.id,
    code: dto.code,
    name: dto.name,
    phone: dto.phone,
    email: dto.email,
    gender: dto.gender === null ? null : dto.gender.toLowerCase(),
    dateOfBirth: dto.dateOfBirth,
    idNumber: dto.idNumber,
    idIssuePlace: dto.idIssuePlace,
    idIssueDate: dto.idIssueDate,
    productionGroupId: dto.productionGroupId,
    productionGroupName: dto.productionGroupName,
    address: mapAddress(dto.address),
    account:
      dto.userId === null
        ? null
        : { userId: dto.userId, userName: dto.userName ?? '', fullName: dto.userFullName ?? '' },
    status: dto.isActive ? 'active' : 'inactive',
    plotCount: dto.plotCount,
    totalAreaHa: dto.totalAreaHa,
    productionCapacity: dto.productionCapacity,
    version: dto.version,
  };
}

/** Giá trị form → thân ghi. */
export interface HouseholdFormValue {
  readonly code: string;
  readonly name: string;
  readonly phone: string;
  readonly email: string;
  readonly gender: string | null;
  readonly dateOfBirth: string | null;
  readonly idNumber: string;
  readonly idIssuePlace: string;
  readonly idIssueDate: string | null;
  readonly productionGroupId: string | null;
  readonly address: AddressInput;
  readonly userId: string | null;
  readonly isActive: boolean;
}

const blankToNull = (v: string): string | null => {
  const t = v.trim();
  return t === '' ? null : t;
};

/** Chữ rỗng thành `null`; giới tính đi lên dây viết hoa (`MALE`, `FEMALE`); địa chỉ chỉ mang mã (ADR-0178 qđ 4). */
export function toHouseholdPayload(v: HouseholdFormValue, version?: string): HouseholdPayload {
  return {
    code: v.code.trim(),
    name: v.name.trim(),
    phone: blankToNull(v.phone),
    email: blankToNull(v.email),
    gender: v.gender === null || v.gender === '' ? null : v.gender.toUpperCase(),
    dateOfBirth: v.dateOfBirth === '' ? null : v.dateOfBirth,
    idNumber: blankToNull(v.idNumber),
    idIssuePlace: blankToNull(v.idIssuePlace),
    idIssueDate: v.idIssueDate === '' ? null : v.idIssueDate,
    productionGroupId: v.productionGroupId,
    ...toAddressPayload(v.address),
    userId: v.userId,
    isActive: v.isActive,
    ...(version === undefined ? {} : { version }),
  };
}

/** Giá trị form dựng lại từ bản ghi đã tải — để ghi lại với một vài field đổi (ngừng hoạt động, hồ sơ của tôi). */
export function householdToFormValue(h: Household): HouseholdFormValue {
  return {
    code: h.code,
    name: h.name,
    phone: h.phone ?? '',
    email: h.email ?? '',
    gender: h.gender,
    dateOfBirth: h.dateOfBirth,
    idNumber: h.idNumber ?? '',
    idIssuePlace: h.idIssuePlace ?? '',
    idIssueDate: h.idIssueDate,
    productionGroupId: h.productionGroupId,
    address: {
      provinceCode: h.address.provinceCode,
      wardCode: h.address.wardCode,
      addressDetail: h.address.detail ?? '',
    },
    userId: h.account?.userId ?? null,
    isActive: h.status === 'active',
  };
}
