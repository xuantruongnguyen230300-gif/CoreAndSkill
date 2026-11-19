import type { CoreComboboxOption } from '../../../shared/components/combobox/public-api';
import type { CoreCalendarSpecialDay, CoreIsoDate } from '../../../shared/components/calendar/public-api';

/**
 * Dữ liệu mẫu của trang trưng bày — tên riêng và danh mục giả, không phải câu giao diện. Chữ trên trang
 * (nhãn, mô tả, chú thích) vẫn đi qua tệp dịch.
 */

/** Ngày "hôm nay" cố định cho mọi mẫu lịch, để trang và ca lưới không đổi theo ngày chạy. */
export const NGAY_MAU: CoreIsoDate = '2026-11-10';

/** Tên người cho avatar — đủ để thấy chữ cái đầu theo tên Việt và đổi màu theo tên. */
export const TEN_NGUOI_MAU: readonly string[] = [
  'Nguyễn Văn An',
  'Trần Thị Bình',
  'Lê Hoàng Cường',
  'Phạm Minh Dung',
  'Hoàng Thu Hà',
  'Vũ Quốc Khánh',
];

/** Danh mục phòng ban giả cho combobox — có nhóm, mô tả phụ và từ khoá tìm không dấu. */
export const PHONG_BAN_MAU: readonly CoreComboboxOption[] = [
  { key: 'KT', label: 'Kế toán', description: 'KT', group: 'Khối hỗ trợ', keywords: 'ke toan' },
  { key: 'NS', label: 'Nhân sự', description: 'NS', group: 'Khối hỗ trợ', keywords: 'nhan su' },
  { key: 'PC', label: 'Pháp chế', description: 'PC', group: 'Khối hỗ trợ', keywords: 'phap che' },
  { key: 'KD', label: 'Kinh doanh', description: 'KD', group: 'Khối vận hành' },
  { key: 'SX', label: 'Sản xuất', description: 'SX', group: 'Khối vận hành' },
  { key: 'VT', label: 'Vận tải', description: 'VT', group: 'Khối vận hành' },
];

/** Ngày đặc biệt của tháng mẫu — nhãn là danh từ ngắn, như `Calendar.md` dặn. */
export const NGAY_DAC_BIET_MAU: readonly CoreCalendarSpecialDay[] = [
  { date: '2026-11-11', kind: 'event', label: 'Họp quý' },
  { date: '2026-11-20', kind: 'holiday', label: 'Ngày Nhà giáo Việt Nam' },
];

/** Một nhân viên giả cho bảng mẫu — mọi trường là dữ liệu, ngày và lương đã định dạng sẵn để ô chỉ vẽ chữ. */
export interface NhanVienMau {
  readonly id: string;
  readonly ma: string;
  readonly hoTen: string;
  readonly phongBan: string;
  readonly ngayVao: string;
  readonly luong: number;
}

/** Hai mươi ba dòng: đủ cho bốn trang năm dòng, để phân trang và sắp xếp có việc làm. */
export const NHAN_VIEN_MAU: readonly NhanVienMau[] = [
  ['NV001', 'Nguyễn Văn An', 'Kế toán', '03/01/2019', 18500000],
  ['NV002', 'Trần Thị Bình', 'Nhân sự', '15/03/2019', 21000000],
  ['NV003', 'Lê Hoàng Cường', 'Kinh doanh', '01/07/2019', 24000000],
  ['NV004', 'Phạm Minh Dung', 'Sản xuất', '12/09/2019', 16500000],
  ['NV005', 'Hoàng Thu Hà', 'Pháp chế', '20/01/2020', 27500000],
  ['NV006', 'Vũ Quốc Khánh', 'Vận tải', '02/03/2020', 15200000],
  ['NV007', 'Đặng Thị Lan', 'Kế toán', '18/05/2020', 19800000],
  ['NV008', 'Bùi Văn Minh', 'Kinh doanh', '30/06/2020', 22500000],
  ['NV009', 'Ngô Thanh Nga', 'Nhân sự', '08/08/2020', 20300000],
  ['NV010', 'Đỗ Quang Phúc', 'Sản xuất', '14/10/2020', 17100000],
  ['NV011', 'Lý Thị Quyên', 'Pháp chế', '05/01/2021', 26800000],
  ['NV012', 'Trịnh Văn Sơn', 'Vận tải', '22/02/2021', 15900000],
  ['NV013', 'Mai Thị Thảo', 'Kế toán', '11/04/2021', 20100000],
  ['NV014', 'Phan Đức Thịnh', 'Kinh doanh', '27/05/2021', 23700000],
  ['NV015', 'Dương Thị Uyên', 'Nhân sự', '09/07/2021', 21900000],
  ['NV016', 'Cao Văn Vinh', 'Sản xuất', '16/08/2021', 16800000],
  ['NV017', 'Tạ Thị Xuân', 'Pháp chế', '03/10/2021', 28200000],
  ['NV018', 'Hồ Văn Yên', 'Vận tải', '19/11/2021', 15500000],
  ['NV019', 'Lâm Thị Ánh', 'Kế toán', '07/01/2022', 19200000],
  ['NV020', 'Châu Văn Bảo', 'Kinh doanh', '24/02/2022', 25100000],
  ['NV021', 'Kiều Thị Chi', 'Nhân sự', '13/04/2022', 22400000],
  ['NV022', 'Quách Văn Đạt', 'Sản xuất', '30/05/2022', 17600000],
  ['NV023', 'Thái Thị Em', 'Pháp chế', '21/07/2022', 27100000],
].map(([ma, hoTen, phongBan, ngayVao, luong]) => ({
  id: String(ma),
  ma: String(ma),
  hoTen: String(hoTen),
  phongBan: String(phongBan),
  ngayVao: String(ngayVao),
  luong: Number(luong),
}));
