import { isDevMode } from '@angular/core';

import { CORE_ICONS, type CoreIconName } from './sinh-du-lieu-icon';

// `hasOwn`, không `in`: `in` coi `constructor`, `toString` là khoá của bảng. Vị từ kiểu thay cho ép kiểu.
function laTenIcon(ten: string): ten is CoreIconName {
  return Object.hasOwn(CORE_ICONS, ten);
}

/**
 * Kiểm tên icon đến lúc chạy — như trường `icon` của menu từ máy chủ — và đưa về `CoreIconName`.
 * Tên có trong `CORE_ICONS` thì trả đúng tên đó. `null`, `undefined`, chuỗi rỗng trả `null` im lặng.
 * Tên lạ trả `null`, bản dev cảnh báo. Không cắt tiền tố, không ánh xạ tên Tabler hay SAP cũ sang tên mới —
 * khoá của tệp dữ liệu sinh là nguồn duy nhất của tên (Icons.md §5.3). `core/` không import hàm này (luật F1).
 */
export function toIconName(ten: string | null | undefined): CoreIconName | null {
  if (!ten) {
    return null;
  }
  if (laTenIcon(ten)) {
    return ten;
  }
  if (isDevMode()) {
    console.warn(`[toIconName] Tên icon không có trong bộ: "${ten}"`);
  }
  return null;
}

/** Icon của mục menu điều hướng không có icon — Icons.md §5.3 (người dùng chốt 2026-11-11). */
export const ICON_MENU_MAC_DINH: CoreIconName = 'record';

/**
 * Như `toIconName`, cho trường `icon` của menu từ máy chủ: mục điều hướng luôn có icon (meta-menu.md §1.3).
 * `null`, `undefined`, chuỗi rỗng trả icon mặc định `record`. Tên lạ trả `null`, bản dev cảnh báo (Icons.md §5.3)
 * — KHÔNG thay bằng icon mặc định. Nơi dùng: `platform/shell`, `platform/trang-chu`.
 */
export function toMenuIconName(ten: string | null | undefined): CoreIconName | null {
  return ten ? toIconName(ten) : ICON_MENU_MAC_DINH;
}
