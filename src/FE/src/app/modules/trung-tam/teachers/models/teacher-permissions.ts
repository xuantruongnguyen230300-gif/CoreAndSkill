/**
 * Khoá quyền của màn Giáo viên — khuôn `<module>.<tài nguyên>.<thao tác>`, seed ở migration đầu của module (backend-expert).
 * Thiếu `read` thì không thấy mục menu và vào địa chỉ màn bị chặn; thiếu khoá khác thì nút tương ứng ẩn, không vô hiệu
 * hoá (CH-BR-04). `subjectsRead` là khoá của màn Môn học: ô "Môn dạy" của hộp chỉ nạp lựa chọn khi có khoá đó
 * (*Cần chốt* 2 của màn Giáo viên).
 */
export const TEACHER_PERMISSION = {
  read: 'trung-tam.teachers.read',
  create: 'trung-tam.teachers.create',
  update: 'trung-tam.teachers.update',
  delete: 'trung-tam.teachers.delete',
  import: 'trung-tam.teachers.import',
  subjectsRead: 'trung-tam.subjects.read',
} as const;
