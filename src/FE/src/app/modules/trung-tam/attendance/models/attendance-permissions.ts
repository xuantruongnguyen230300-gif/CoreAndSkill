/**
 * Khoá quyền của màn Điểm danh — khuôn `<module>.<tài nguyên>.<thao tác>` (DD §4, seed ở migration đầu của module). Thiếu
 * `read` thì không thấy mục menu và vào địa chỉ màn bị chặn. Ba chế độ của ô Điểm danh suy từ khoá và buổi đã có chưa:
 * buổi MỚI cần `create`, buổi ĐÃ LƯU cần `update`; thiếu khoá tương ứng thì ô chỉ đọc hoặc không có danh sách (CH-BR-04).
 * Không có `delete`: buổi và điểm danh không xoá.
 */
export const ATTENDANCE_PERMISSION = {
  read: 'trung-tam.attendance.read',
  create: 'trung-tam.attendance.create',
  update: 'trung-tam.attendance.update',
} as const;
