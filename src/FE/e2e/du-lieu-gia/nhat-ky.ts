// Dữ liệu giả của màn Nhật ký hoạt động. Card nguồn: docs/contracts/audit-logs.md §1 (`GET /core/audit-logs`): `from`, `to`
// BẮT BUỘC và đi kèm múi giờ — dấu `+` của múi giờ phải mã hoá thành `%2B` trên URL (mock khớp theo đường dẫn, không đọc
// query; ca kiểm mã hoá đọc URL thật của request ở spec). Dòng nhật ký không ghi đè được nên không có `version`.
import type { NhatKyHoatDongDto } from '../../src/app/platform/quan-tri/nhat-ky-hoat-dong/models/nhat-ky.dto';
import type { CaGia } from '../ha-tang/api-gia';
import { loiHeThongKhongLuong, trangDanhSach } from './chung';

const DUONG_DAN = '/core/audit-logs';

/** Ba dòng: người làm cùng đơn vị, người làm thuộc đơn vị khác (tài khoản vận hành), và `system` không có đối tượng. */
export const DONG_NHAT_KY: readonly NhatKyHoatDongDto[] = [
  {
    id: '0193a1b2-7c4d-7e8f-9a0b-000000000001',
    occurredAt: '2026-11-18T08:15:02+07:00',
    actorDisplay: 'an.nv',
    isCrossTenant: false,
    actionCode: 'core.user.lock',
    targetType: 'core.user',
    targetId: '0192f3c1-8a4e-7d21-9f10-2b7c5e0a1234',
    targetDisplay: 'Trần Thị Bình',
  },
  {
    id: '0193a1b2-7c4d-7e8f-9a0b-000000000002',
    occurredAt: '2026-11-17T16:40:10+07:00',
    actorDisplay: 'van.hanh',
    isCrossTenant: true,
    actionCode: 'core.role.create',
    targetType: 'core.role',
    targetId: '0192f3c2-1111-7000-8000-000000000002',
    targetDisplay: 'Nhân viên',
  },
  {
    id: '0193a1b2-7c4d-7e8f-9a0b-000000000003',
    occurredAt: '2026-11-16T02:00:00+07:00',
    actorDisplay: 'system',
    isCrossTenant: false,
    actionCode: 'core.outbox.replay',
    targetType: 'core.outbox_message',
    targetId: '0192f3c9-0000-7000-8000-000000000003',
    targetDisplay: null,
  },
];

/** Danh sách có dữ liệu: ba dòng. */
export function danhSachNhatKyCoDuLieu(): CaGia {
  return {
    phuongThuc: 'GET',
    duongDan: DUONG_DAN,
    phanHoi: trangDanhSach(DONG_NHAT_KY, { totalCount: DONG_NHAT_KY.length }),
  };
}

/** Không dòng nào trong khoảng đang xem. */
export function danhSachNhatKyRong(): CaGia {
  return { phuongThuc: 'GET', duongDan: DUONG_DAN, phanHoi: trangDanhSach<NhatKyHoatDongDto>([]) };
}

/** Lỗi tải có chủ ý: 500 `CORE.SYSTEM.UNEXPECTED` — lớp lỗi xuyên suốt hiện hộp thông báo, lưới vào trạng thái lỗi. */
export function danhSachNhatKyLoiTai(): CaGia {
  return {
    phuongThuc: 'GET',
    duongDan: DUONG_DAN,
    phanHoi: loiHeThongKhongLuong(),
    loiCoChuY: true,
  };
}
