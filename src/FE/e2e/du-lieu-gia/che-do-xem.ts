// Dữ liệu giả của chế độ xem đã lưu. Card nguồn: docs/contracts/list-views.md §1 (`GET /core/list-views/{listKey}`).
// Màn danh sách nối `ViewSet` gọi endpoint này lúc mở trang (`ListViewsService.load`); API giả đóng mặc định
// nên mỗi `listKey` của màn phải có ca, kể cả khi người dùng chưa lưu gì.
import type { CaGia } from '../ha-tang/api-gia';
import { thanhCong } from '../ha-tang/envelope';

/** Người dùng chưa lưu chế độ xem nào cho danh sách: 200, `document` là `null` (không phải 404). */
export function cheDoXemChuaLuu(listKey: string): CaGia {
  return {
    phuongThuc: 'GET',
    duongDan: `/core/list-views/${encodeURIComponent(listKey)}`,
    phanHoi: thanhCong({ listKey, document: null }),
  };
}

/**
 * Người dùng đã lưu tài liệu chế độ xem cho danh sách: 200, `document` là tài liệu đã `PUT` lần cuối
 * (list-views.md §1). Hình dạng `{ views, defaultId }` của `ViewData` — nơi dùng truyền đối tượng đã dựng.
 */
export function cheDoXemDaLuu(listKey: string, document: object): CaGia {
  return {
    phuongThuc: 'GET',
    duongDan: `/core/list-views/${encodeURIComponent(listKey)}`,
    phanHoi: thanhCong({ listKey, document }),
  };
}

/** `PUT /core/list-views/{listKey}` 200: cùng hình dạng `data` với `GET` (list-views.md §2). */
export function luuCheDoXemThanhCong(listKey: string): CaGia {
  return {
    phuongThuc: 'PUT',
    duongDan: `/core/list-views/${encodeURIComponent(listKey)}`,
    phanHoi: thanhCong({ listKey, document: { views: [], defaultId: null } }),
  };
}
