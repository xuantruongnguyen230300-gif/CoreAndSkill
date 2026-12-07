import type { AddressDto } from '../../shared/models/address.dto';

/**
 * Hình dạng trên dây của nông hộ — theo spec nghiệp vụ `nong-ho` mục *Dữ liệu* (card `households.md` chưa về lúc viết: tên
 * field là GIẢ ĐỊNH, đổi ở đây và ở mapper khi card về). `plotCount`, `totalAreaHa`, `productionCapacity` do máy chủ tính từ
 * vườn (NH-BR-03, 05). `productionGroupId` là `null` khi hộ bị *Loại bỏ khỏi nhóm* (NH-US-04). Chỉ `services/` import (F10).
 */
export interface HouseholdDto {
  readonly id: string;
  readonly code: string;
  readonly name: string;
  readonly phone: string | null;
  readonly email: string | null;
  /** `MALE` | `FEMALE` | `null`. */
  readonly gender: string | null;
  readonly dateOfBirth: string | null;
  readonly idNumber: string | null;
  readonly idIssuePlace: string | null;
  readonly idIssueDate: string | null;
  readonly productionGroupId: string | null;
  readonly productionGroupName: string | null;
  readonly address: AddressDto;
  /** Tài khoản đăng nhập liên kết (người dùng của Core), `null` khi chưa liên kết. */
  readonly userId: string | null;
  readonly userName: string | null;
  readonly userFullName: string | null;
  readonly isActive: boolean;
  readonly plotCount: number;
  readonly totalAreaHa: number;
  readonly productionCapacity: number | null;
  readonly version: string;
}

/** Thân `POST`/`PUT`. Địa chỉ là các field phẳng, chỉ mang mã (card `administrative-units.md` §3). */
export interface HouseholdPayload {
  readonly code: string;
  readonly name: string;
  readonly phone: string | null;
  readonly email: string | null;
  readonly gender: string | null;
  readonly dateOfBirth: string | null;
  readonly idNumber: string | null;
  readonly idIssuePlace: string | null;
  readonly idIssueDate: string | null;
  readonly productionGroupId: string | null;
  readonly provinceCode: string;
  readonly wardCode: string;
  readonly addressDetail: string | null;
  readonly userId: string | null;
  readonly isActive: boolean;
  readonly version?: string;
}

/** Một ứng viên của ô *Tài khoản đăng nhập* — `GET households/account-candidates` (card `households.md` §3). */
export interface AccountCandidateDto {
  readonly userId: string;
  readonly userName: string;
  readonly fullName: string | null;
}
