// Dữ liệu giả của khu thông báo trong ứng dụng (docs/Design/Screens/78-nong-nghiep-khu-thong-bao-trong-ung-dung.md).
// Card nguồn: docs/contracts/notifications.md §1 (`GET /core/notifications`, phân trang theo khuôn chung): mỗi thông báo
// chỉ mang `code` và `params` (khoá PascalCase) — không câu ghép sẵn, không `severity`, không `linkRoute`. Mã dùng ở đây
// là mã Core đã có câu trong `public/i18n/vi.json` (`khuThongBao.mau.core.job.*`); `JobType` là mã thao tác nhật ký:
// `core.user.export` có nhãn ở `nhatKy.thaoTac` (câu mang tên việc), `vi-du.mau.import` là mã trung tính chưa có nhãn
// (câu không tên, không lộ mã thô). Không mã hay nhãn của module nào.
import type { NotificationDto } from '../../src/app/platform/notifications/models/notification.dto';
import type { CaGia } from '../ha-tang/api-gia';
import { loiHeThongKhongLuong, trangDanhSach } from './chung';

const DUONG_DAN = '/core/notifications';

/** Hai thông báo: một chưa đọc (việc nền lỗi), một đã đọc (việc nền xong). */
export const THONG_BAO_MAU: readonly NotificationDto[] = [
  {
    id: '0193b2c3-1a2b-7c3d-8e4f-000000000001',
    code: 'core.job.failed',
    params: { JobType: 'vi-du.mau.import' },
    createdAt: '2026-11-30T03:12:44Z',
    readAt: null,
  },
  {
    id: '0193b2c3-1a2b-7c3d-8e4f-000000000002',
    code: 'core.job.succeeded',
    params: { JobType: 'core.user.export' },
    createdAt: '2026-11-29T08:00:00Z',
    readAt: '2026-11-29T09:00:00Z',
  },
];

/** Số thông báo chưa đọc trong `THONG_BAO_MAU` — đi kèm `chuongKhongCoThongBao(n)` cho khớp với danh sách. */
export const SO_CHUA_DOC_MAU = THONG_BAO_MAU.filter((x) => x.readAt === null).length;

/** Danh sách có dữ liệu. */
export function danhSachThongBaoCoDuLieu(): CaGia {
  return { phuongThuc: 'GET', duongDan: DUONG_DAN, phanHoi: trangDanhSach(THONG_BAO_MAU) };
}

/** Danh sách rỗng — dùng cho cả hai ca rỗng ("Tất cả" và "Chưa đọc"): mock khớp theo đường dẫn, không đọc query. */
export function danhSachThongBaoRong(): CaGia {
  return { phuongThuc: 'GET', duongDan: DUONG_DAN, phanHoi: trangDanhSach<NotificationDto>([]) };
}

/** Lỗi tải có chủ ý: 500 `CORE.SYSTEM.UNEXPECTED`. */
export function danhSachThongBaoLoiTai(): CaGia {
  return {
    phuongThuc: 'GET',
    duongDan: DUONG_DAN,
    phanHoi: loiHeThongKhongLuong(),
    loiCoChuY: true,
  };
}
