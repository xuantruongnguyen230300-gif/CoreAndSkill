import { TRUY_VAN_DUOI_BP_NAV } from '../../core/theme/diem-ngat';

const MATCH_MEDIA_THAT = window.matchMedia.bind(window);

/**
 * Cửa sổ của ca kiểm là 749px, dưới `$bp-nav` (1100px, AppShell.md hành vi 14) — `core-app-shell` sẽ tự thu hẹp dải
 * thành dải icon và các ca đo cây menu đầy đủ, chân dải, icon mục con sẽ không thấy gì. Spec gọi hàm này ở cấp tệp
 * (một lần, trước mọi ca): truy vấn `$bp-nav` trả "không khớp", mọi truy vấn khác vẫn là của trình duyệt. Mỗi tệp spec
 * chạy trong một cửa sổ riêng nên không cần khôi phục.
 */
export function datKhungRong(): void {
  window.matchMedia = (truyVan: string): MediaQueryList =>
    truyVan === TRUY_VAN_DUOI_BP_NAV ? MATCH_MEDIA_THAT('not all') : MATCH_MEDIA_THAT(truyVan);
}
