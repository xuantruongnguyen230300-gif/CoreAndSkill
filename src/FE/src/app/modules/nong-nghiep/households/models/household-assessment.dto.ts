/**
 * Một dòng của danh sách phiếu đánh giá (`items[]` của `GET control-assessments`, card `control-assessments.md` §1) — chỉ các
 * trường mà section *Các lần đánh giá* của chi tiết nông hộ dùng. Chỉ `services/` import (luật F10).
 */
export interface HouseholdAssessmentDto {
  readonly id: string;
  readonly controlPlanId: string;
  readonly controlPlanName: string;
  readonly completedAt: string | null;
  readonly scorePercent: number | null;
  readonly passed: boolean | null;
}
