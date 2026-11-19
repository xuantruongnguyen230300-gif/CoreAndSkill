import type { Signal } from '@angular/core';

/** Vùng cuộn có tên của `DataGrid` (`role="region"`, `tabindex="0"`) — đích focus khi mở bằng liên kết, khi dòng rời. */
const VUNG_CUON_LUOI = 'core-data-grid [role="region"]';
/** Ô tìm do `Toolbar` vẽ trong vùng `role="search"` — đích focus khi mở màn không mang truy vấn. */
const O_TIM_LUOI = 'core-data-grid [role="search"] input';

/**
 * Focus lúc mở trang của MỌI màn danh sách (Templates/ListScreen.md §4, luật web LW13): ô tìm — người dùng vào để tìm;
 * mở từ liên kết đã mang điều kiện (Back từ chi tiết, liên kết chia sẻ) thì vùng cuộn của lưới, để đọc ngay kết quả.
 * Một chỗ dùng chung của khuôn: màn gọi từ `ngAfterViewInit` với phần tử gốc của trang và truy vấn mặc định của
 * `ListStateStore` — không tự viết bộ chọn.
 */
export function focusKhiMoDanhSach(goc: HTMLElement, truyVanMacDinh: Signal<boolean>): void {
  focusDich(goc, truyVanMacDinh() ? O_TIM_LUOI : VUNG_CUON_LUOI);
}

/** Trả focus về vùng cuộn của lưới (dòng vừa thao tác rời danh sách — focus rơi về `<body>`). */
export function focusVungCuonLuoi(goc: HTMLElement): void {
  focusDich(goc, VUNG_CUON_LUOI);
}

function focusDich(goc: HTMLElement, chon: string): void {
  goc.querySelector<HTMLElement>(chon)?.focus();
}
