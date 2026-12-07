/**
 * Hình dạng trên dây của phạm vi nông hộ của phiên — card `me-household.md` §1 (ADR-0179 quyết định 6). `data` là `null`
 * khi tài khoản không liên kết nông hộ nào. Chỉ `services/` được import tệp này (luật F10).
 */
export interface HouseholdScopeDto {
  readonly householdId: string;
  readonly householdCode: string;
  readonly householdName: string;
  readonly productionGroupId: string;
  readonly productionGroupName: string;
}
