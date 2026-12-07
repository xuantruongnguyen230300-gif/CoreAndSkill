/**
 * Khoá quyền của màn Học phí — khuôn `<module>.<tài nguyên>.<thao tác>`, seed ở migration đầu của module (HP §4).
 * Thiếu `read` thì không thấy mục menu và vào địa chỉ màn bị chặn; thiếu khoá khác thì nút tương ứng ẩn, không vô hiệu
 * hoá (CH-BR-04). `paymentsRead` quyết thẻ "Giao dịch thu" ở trang chi tiết: thiếu thì thẻ không vẽ và không gửi lời gọi
 * (Giáo vụ có thể không có khoá này). `export` dành cho nút Xuất của lượt sau.
 */
export const RECEIVABLE_PERMISSION = {
  read: 'trung-tam.receivables.read',
  create: 'trung-tam.receivables.create',
  update: 'trung-tam.receivables.update',
  delete: 'trung-tam.receivables.delete',
  markPaid: 'trung-tam.receivables.mark-paid',
  export: 'trung-tam.receivables.export',
  paymentsRead: 'trung-tam.payments.read',
  paymentsCreate: 'trung-tam.payments.create',
  paymentsDelete: 'trung-tam.payments.delete',
} as const;
