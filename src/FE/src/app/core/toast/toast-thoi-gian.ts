import type { ToastTone } from './toast.model';

/** Thành công, thông tin: đọc xong là đủ. */
export const TOAST_THOI_GIAN_NHE_MS = 4000;
/** Cảnh báo, lỗi: người dùng cần thời gian đọc và quyết. */
export const TOAST_THOI_GIAN_CANH_BAO_MS = 8000;
/** Toast có nút hành động: người dùng cần thời gian với tới nút. */
export const TOAST_THOI_GIAN_CO_NUT_MS = 10000;

/**
 * Thời gian một toast hiện trước khi bắt đầu mờ — Design/Components/Toast.md mục *Thời gian tự tắt*. Theo tone, và có nút
 * hành động thì dài nhất; không theo độ dài câu, không đặt riêng từng toast. Rê chuột hay focus vào toast thì đồng hồ
 * dừng, rời ra thì đếm tiếp phần còn lại — việc của `ToastDongHo`.
 */
export function thoiGianHienMs(tone: ToastTone, coNut: boolean): number {
  if (coNut) return TOAST_THOI_GIAN_CO_NUT_MS;
  return tone === 'canhBao' || tone === 'loi'
    ? TOAST_THOI_GIAN_CANH_BAO_MS
    : TOAST_THOI_GIAN_NHE_MS;
}
