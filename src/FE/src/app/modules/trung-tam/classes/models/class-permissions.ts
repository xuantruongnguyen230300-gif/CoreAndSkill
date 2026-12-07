/**
 * Khoá quyền của màn Lớp học — khuôn `<module>.<tài nguyên>.<thao tác>`, seed ở migration đầu của module (backend-expert).
 * Thiếu `read` thì không thấy mục menu và vào địa chỉ màn bị chặn; thiếu khoá khác thì nút tương ứng ẩn, không vô hiệu
 * hoá (CH-BR-04). `setFee` là thao tác riêng (LH-BR-07): có `create` mà thiếu `setFee` thì máy chủ từ chối lúc Thêm lớp.
 * `subjectsRead`, `teachersRead` là khoá đọc hai danh mục nguồn của ô chọn Môn, Giáo viên: thiếu thì ô không có lựa chọn, không gửi lời gọi để khỏi nhận 403. `enrollmentsRead` là khoá của màn Ghi danh: liên kết "Xem học sinh của lớp" chỉ hiện khi có.
 */
export const CLASS_PERMISSION = {
  read: 'trung-tam.classes.read',
  create: 'trung-tam.classes.create',
  update: 'trung-tam.classes.update',
  delete: 'trung-tam.classes.delete',
  setFee: 'trung-tam.classes.set-fee',
  export: 'trung-tam.classes.export',
  subjectsRead: 'trung-tam.subjects.read',
  teachersRead: 'trung-tam.teachers.read',
  enrollmentsRead: 'trung-tam.enrollments.read',
} as const;
