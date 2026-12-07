/**
 * Khoá quyền của màn Môn học — khuôn `<module>.<tài nguyên>.<thao tác>`, seed ở migration đầu của module (backend-expert).
 * Thiếu `read` thì không thấy mục menu và vào địa chỉ màn bị chặn; thiếu khoá khác thì nút tương ứng ẩn, không vô hiệu
 * hoá (CH-BR-04).
 */
export const SUBJECT_PERMISSION = {
  read: 'trung-tam.subjects.read',
  create: 'trung-tam.subjects.create',
  update: 'trung-tam.subjects.update',
  delete: 'trung-tam.subjects.delete',
  import: 'trung-tam.subjects.import',
} as const;
