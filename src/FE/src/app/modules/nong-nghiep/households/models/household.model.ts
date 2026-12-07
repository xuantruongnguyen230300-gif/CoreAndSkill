import type { Address } from '../../shared/models/address.model';
import type { CatalogStatus } from '../../shared/models/catalog.model';

/** Tài khoản đăng nhập liên kết với nông hộ (NH-BR-07). */
export interface HouseholdAccount {
  readonly userId: string;
  readonly userName: string;
  readonly fullName: string;
}

/** Một người dùng của đơn vị chọn được làm tài khoản của nông hộ (chưa liên kết hộ nào). */
export type AccountCandidate = HouseholdAccount;

/** Model màn hình của nông hộ — spec màn 50, mục *Nông hộ*. Ba số cuối do máy chủ tính từ vườn. */
export interface Household {
  readonly id: string;
  readonly code: string;
  readonly name: string;
  readonly phone: string | null;
  readonly email: string | null;
  /** `male` | `female` | `null` (hạ chữ thường để ghép khoá dịch). */
  readonly gender: string | null;
  readonly dateOfBirth: string | null;
  readonly idNumber: string | null;
  readonly idIssuePlace: string | null;
  readonly idIssueDate: string | null;
  /** `null` — hộ bị *Loại bỏ khỏi nhóm*: màn hiện "—". */
  readonly productionGroupId: string | null;
  readonly productionGroupName: string | null;
  readonly address: Address;
  readonly account: HouseholdAccount | null;
  readonly status: CatalogStatus;
  readonly plotCount: number;
  readonly totalAreaHa: number;
  readonly productionCapacity: number | null;
  readonly version: string;
}

/** Mã lỗi riêng của nông hộ (giả định theo khuôn `NONGNGHIEP.<TN>.*` của `catalog.md`). */
export const HOUSEHOLD_ERROR = {
  notFound: 'NONGNGHIEP.HOUSEHOLD.NOT_FOUND',
  inUse: 'NONGNGHIEP.HOUSEHOLD.IN_USE',
  /** Hộ còn mùa vụ đang chạy (Pha 2, NH-AC-04.2): card chưa khai mã, màn đã chừa chỗ cho ca này. */
  hasActiveSeason: 'NONGNGHIEP.HOUSEHOLD.HAS_ACTIVE_SEASON',
} as const;

/** Mười chữ số bắt đầu bằng 0 khi có số điện thoại (NH-AC-02.5, giả định P1-Q26). */
export const PHONE_PATTERN = /^0\d{9}$/;
