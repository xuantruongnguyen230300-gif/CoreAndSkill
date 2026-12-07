import type {
  BoardCandidateDto,
  BoardMemberDto,
  BoardMemberPayload,
  BoardMemberUpdatePayload,
} from '../models/management-board.dto';
import type { BoardCandidate, BoardMember } from '../models/management-board.model';

export function mapBoardCandidate(dto: BoardCandidateDto): BoardCandidate {
  return { id: dto.householdId, code: dto.householdCode, name: dto.householdName };
}

export function mapBoardMember(dto: BoardMemberDto): BoardMember {
  return {
    id: dto.id,
    productionGroupId: dto.productionGroupId,
    householdId: dto.householdId,
    householdName: dto.householdName,
    roleType: dto.roleType,
    roleName: dto.roleName,
    version: dto.version,
  };
}

/** Giá trị hộp → thân `POST`: chữ cắt khoảng trắng hai đầu. */
export function toBoardPayload(v: {
  readonly productionGroupId: string;
  readonly householdId: string;
  readonly roleType: string;
  readonly roleName: string;
}): BoardMemberPayload {
  return {
    productionGroupId: v.productionGroupId,
    householdId: v.householdId,
    roleType: v.roleType.trim(),
    roleName: v.roleName.trim(),
  };
}

/** Giá trị hộp → thân `PUT`: chỉ hai ô vai trò và `version` (card §6). */
export function toBoardUpdatePayload(
  v: { readonly roleType: string; readonly roleName: string },
  version: string,
): BoardMemberUpdatePayload {
  return { roleType: v.roleType.trim(), roleName: v.roleName.trim(), version };
}
