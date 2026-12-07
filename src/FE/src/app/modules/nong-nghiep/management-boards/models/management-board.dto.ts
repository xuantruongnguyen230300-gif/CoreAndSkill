/**
 * Hình dạng trên dây của một thành viên ban quản lý — card `management-boards.md` §0. Một dòng là MỘT nông hộ của nhóm cộng Loại vai trò và
 * Vai trò (chữ tự do ≤ 100). Chỉ `services/` import (F10).
 */
export interface BoardMemberDto {
  readonly id: string;
  readonly productionGroupId: string;
  readonly householdId: string;
  readonly householdName: string;
  readonly roleType: string;
  readonly roleName: string;
  readonly version: string;
}

/** Thân `POST` (card `management-boards.md` §5): cả bốn field bắt buộc. */
export interface BoardMemberPayload {
  readonly productionGroupId: string;
  readonly householdId: string;
  readonly roleType: string;
  readonly roleName: string;
}

/** Thân `PUT` (card §6): CHỈ đổi vai trò, không đổi người hay nhóm. */
export interface BoardMemberUpdatePayload {
  readonly roleType: string;
  readonly roleName: string;
  readonly version: string;
}

/** Một nông hộ gán được vào ban quản lý — `GET management-boards/household-candidates` (card §4). */
export interface BoardCandidateDto {
  readonly householdId: string;
  readonly householdCode: string;
  readonly householdName: string;
}
