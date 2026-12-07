/**
 * Khoá quyền của màn Học sinh — khuôn `<module>.<tài nguyên>.<thao tác>`, seed ở migration đầu của module (backend-expert).
 * Thiếu `read` thì không thấy mục menu và vào địa chỉ màn bị chặn; thiếu khoá khác thì nút tương ứng ẩn, không vô hiệu
 * hoá (CH-BR-04). `export`, `import` chừa sẵn: chưa có nút nào dùng (Xuất ở khối F11, Nhập chưa làm — Q-23).
 */
export const STUDENT_PERMISSION = {
  read: 'trung-tam.students.read',
  create: 'trung-tam.students.create',
  update: 'trung-tam.students.update',
  delete: 'trung-tam.students.delete',
  export: 'trung-tam.students.export',
  import: 'trung-tam.students.import',
} as const;
