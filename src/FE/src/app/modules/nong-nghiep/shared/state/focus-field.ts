import { datFocusLucMo } from '../../../../shared/forms/focus-luc-mo';

const FOCUSABLE =
  'input:not([type="hidden"]):not([disabled]), select:not([disabled]), textarea:not([disabled]), button:not([disabled])';

/**
 * Đặt focus lúc mở form vào ô có `id` đã khai ở bảng `*_FIELD_ID` của form. Ô nhập thô (`input`, `select`, `textarea` có
 * `coreInput`) PHẢI mang `id` TĨNH trong template (`[id]=` bị `coreInput` ghi đè bằng id sinh, nên không tìm thấy); ô ghép
 * (`core-combobox`, `core-date-picker`) mang `id` trên phần tử chủ, còn phần tử nhận focus là ô nhập bên trong — hàm đi vào
 * đó. Đi qua `datFocusLucMo` để rời ô khi chưa sửa gì không làm ô thành "đã chạm". `true` khi đã đặt được focus.
 */
export function focusFieldOnOpen(id: string): boolean {
  const el = document.getElementById(id);
  if (!el) return false;
  const target = el.matches(FOCUSABLE) ? el : el.querySelector<HTMLElement>(FOCUSABLE);
  if (!target) return false;
  datFocusLucMo(target);
  return true;
}
