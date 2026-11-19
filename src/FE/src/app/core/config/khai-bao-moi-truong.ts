/** Hình dạng của `environment` — mọi tệp môi trường (kể cả tệp của bản cài) phải khớp. */
export interface MoiTruong {
  readonly production: boolean;
  readonly apiBaseUrl: string;
}

/**
 * Hàm khai báo giá trị cho tệp môi trường của bản cài: ép tệp khớp `MoiTruong` — thiếu khoá hay thêm khoá lạ là
 * LỖI BIÊN DỊCH. Mã đơn vị không còn ở đây: màn đăng nhập chọn đơn vị từ danh sách công khai (ADR-0162 quyết định
 * 4); lớp từ chối chuỗi rỗng của ADR-0116 QC4 đã gỡ cùng khoá. Lớp 1 giữ: build `production` hỏng khi thiếu tệp
 * bản cài, vì tệp đó còn mang `apiBaseUrl` (luật F54).
 */
export function khaiBaoMoiTruong(moiTruong: MoiTruong): MoiTruong {
  return moiTruong;
}
