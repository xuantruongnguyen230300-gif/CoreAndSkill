/**
 * Ngưỡng ký tự của ô chọn vai trò (Design/Screens/10-nguoi-dung.md, bảng *Ô chọn vai trò*, dòng *Ngưỡng ký tự,
 * chờ ngừng gõ*). Ngưỡng 0: mở ô (chuỗi rỗng) cũng gọi máy chủ để danh sách vai trò hiện ngay, gõ thì lọc tiếp — người
 * dùng chốt 2026-11-18 (ngưỡng 2 cũ làm ô mở ra trống, trông như không tải được). `core-combobox` phát `query` cả lúc mở
 * danh sách; ba ô của màn (lọc, hộp tạo, hộp sửa/gán) giữ ngưỡng ở lớp giao diện — nơi nhận `query` của ô — và store tìm
 * vai trò giữ hợp đồng nhận mọi chuỗi, huỷ request cũ bằng `switchMap`. Đếm đúng chuỗi người dùng gõ — không cắt khoảng
 * trắng, không chuẩn hoá (chuỗi đi lên nguyên văn).
 */
export const SO_KY_TU_TOI_THIEU_TIM_VAI_TRO = 0;

export function duNguongTimVaiTro(chuoi: string): boolean {
  return chuoi.length >= SO_KY_TU_TOI_THIEU_TIM_VAI_TRO;
}
