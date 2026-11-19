import type { CoreIconName } from '../icon/public-api';

/**
 * Một mục của `core-menu-list` (Design/Components/Menu.md §API dự kiến). Mọi chuỗi hiển thị đã đi qua i18n
 * TRƯỚC khi tới component — không trường nào mang khoá dịch.
 *
 * Thay `UiMenuItem` cũ ở `shared/ui/types.ts`: `icon` là `CoreIconName` (tên Tabler trần; tên đến lúc chạy qua
 * `toIconName`), trường `group` bỏ vì không ai đọc.
 */
export interface UiMenuItem {
  readonly key: string;
  readonly label: string;
  readonly icon?: CoreIconName;
  /** Khoá: vẫn hiện, vẫn nhận focus, vẫn nằm trong vòng `↑` `↓`; kích hoạt bị bỏ qua. */
  readonly disabled?: boolean;
  /** Lý do khoá, đã dịch. Hiện bằng lời chú khi rê chuột hay focus; chữ rỗng thì không có lời chú. */
  readonly disabledReason?: string;
  /** Hành động phá huỷ — tự dồn xuống cuối menu, sau một vạch ngăn. */
  readonly danger?: boolean;
}
