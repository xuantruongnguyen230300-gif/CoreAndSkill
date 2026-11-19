/**
 * Điểm ngắt cho TypeScript — bản phản chiếu DUY NHẤT của `$bp-*` ở `styles/_spacing.scss`
 * (fe-ui-conventions.md §7.1, luật F58). Điều kiện `@media` của SCSS không đọc được từ TypeScript
 * mà `matchMedia` cần chuỗi truy vấn, nên giá trị có bản thứ hai ở đây: chuỗi dựng sẵn, phép trừ
 * `0.02px` của "dưới điểm ngắt" nằm ở đúng một tệp. Đổi `$bp-*` thì đổi hằng cùng hậu tố; cổng F58
 * so từng hằng với `_spacing.scss`. Chỉ khai hằng đang có nơi dùng.
 */

/** Phản chiếu `$bp-xs` — dưới điểm ngắt. */
export const TRUY_VAN_DUOI_BP_XS = '(max-width: 479.98px)';

/** Phản chiếu `$bp-sm` — dưới điểm ngắt. Ranh S | M của ToolPage: dưới nó dải điều hướng của `AppShell` thành dải phủ. */
export const TRUY_VAN_DUOI_BP_SM = '(max-width: 599.98px)';

/** Phản chiếu `$bp-md` — dưới điểm ngắt. Nơi dùng: `ObjectPage` — dưới nó không ghim phần tóm tắt. */
export const TRUY_VAN_DUOI_BP_MD = '(max-width: 767.98px)';

/** Phản chiếu `$bp-lg` — dưới điểm ngắt. */
export const TRUY_VAN_DUOI_BP_LG = '(max-width: 1023.98px)';

/** Phản chiếu `$bp-xl` — dưới điểm ngắt. */
export const TRUY_VAN_DUOI_BP_XL = '(max-width: 1439.98px)';

/** Phản chiếu `$bp-nav` — dưới điểm ngắt. Nơi dùng: `AppShell` — dưới nó (từ 600px) menu bên tự thu hẹp thành dải icon. */
export const TRUY_VAN_DUOI_BP_NAV = '(max-width: 1099.98px)';
