/** Một thành viên ban quản lý của nhóm — spec màn 49, mục *Tab Ban quản lý*. Không sinh quyền hệ thống (BQL-BR-03). */
export interface BoardMember {
  readonly id: string;
  readonly productionGroupId: string;
  readonly householdId: string;
  readonly householdName: string;
  readonly roleType: string;
  readonly roleName: string;
  readonly version: string;
}

/** Một nông hộ gán được vào ban quản lý của nhóm (Hoạt động, thuộc nhóm, chưa có vai trò). */
export interface BoardCandidate {
  readonly id: string;
  readonly code: string;
  readonly name: string;
}

/** Mã lỗi riêng của ban quản lý (card `management-boards.md` §2). */
export const BOARD_ERROR = {
  notFound: 'NONGNGHIEP.MANAGEMENT_BOARD.NOT_FOUND',
} as const;
