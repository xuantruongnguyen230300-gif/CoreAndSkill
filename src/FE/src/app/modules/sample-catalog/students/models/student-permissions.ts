/**
 * Sáu khoá của màn Học sinh — khuôn `<màn>.<thao tác>` (ADR-0159 quyết định 7; spec/sample-catalog/business-rules.md §6,
 * BR-36). Khoá đến từ DỮ LIỆU: màn có hàng trong bảng quyền nhờ một script SQL chỉ cho bản dev; không nguồn C# nào khai
 * chúng. Thiếu `read` thì không thấy mục menu và vào địa chỉ màn bị chặn; thiếu khoá khác thì nút tương ứng ẩn (không vô
 * hiệu hoá).
 */
export const STUDENT_PERMISSION = {
  read: 'sample-catalog.students.read',
  create: 'sample-catalog.students.create',
  update: 'sample-catalog.students.update',
  delete: 'sample-catalog.students.delete',
  export: 'sample-catalog.students.export',
  import: 'sample-catalog.students.import',
} as const;
