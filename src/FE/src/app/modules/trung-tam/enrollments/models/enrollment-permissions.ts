/**
 * Khoá quyền của màn Ghi danh — khuôn `<module>.<tài nguyên>.<thao tác>`, seed ở migration đầu của module
 * (backend-expert). Thiếu `read` thì không thấy mục menu và vào địa chỉ màn bị chặn; thiếu khoá khác thì nút tương ứng
 * ẩn, không vô hiệu hoá (CH-BR-04). `classesRead` là khoá đọc danh mục nguồn của ô chọn Lớp: thiếu thì ô không có lựa
 * chọn, không gửi lời gọi để khỏi nhận 403.
 */
export const ENROLLMENT_PERMISSION = {
  read: 'trung-tam.enrollments.read',
  create: 'trung-tam.enrollments.create',
  update: 'trung-tam.enrollments.update',
  delete: 'trung-tam.enrollments.delete',
  classesRead: 'trung-tam.classes.read',
  studentsRead: 'trung-tam.students.read',
} as const;
