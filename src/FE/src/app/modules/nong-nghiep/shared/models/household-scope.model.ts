/**
 * Nông hộ mà phiên đang đăng nhập bị giới hạn theo. `null` ở store nghĩa là KHÔNG giới hạn (nhân viên, quản trị chưa liên
 * kết) — không phải lỗi. Không phải hàng rào bảo mật: dùng để ẩn điều khiển chỉ nhân viên dùng (ô chọn nông hộ, lọc theo
 * nhóm) và điền sẵn hộ vào form; máy chủ là nơi duy nhất quyết dữ liệu nào thấy được (`CH-BR-13`, `CH-BR-14`).
 */
export interface HouseholdScope {
  readonly householdId: string;
  readonly householdCode: string;
  readonly householdName: string;
  readonly productionGroupId: string;
  readonly productionGroupName: string;
}
