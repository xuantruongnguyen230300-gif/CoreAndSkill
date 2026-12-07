/** Một lần đánh giá đã hoàn thành của một nông hộ — dòng của section *Các lần đánh giá* (spec màn 50, DG-AC-03.2). Chỉ đọc. */
export interface HouseholdAssessment {
  readonly id: string;
  readonly controlPlanId: string;
  readonly controlPlanName: string;
  /** Thời điểm hoàn thành (ISO); `null` chỉ khi dữ liệu thiếu. */
  readonly completedAt: string | null;
  /** 0–100, hai số thập phân; `null` khi chưa chấm. */
  readonly scorePercent: number | null;
  /** `true` Đạt, `false` Không đạt, `null` chưa có kết quả. */
  readonly passed: boolean | null;
}
