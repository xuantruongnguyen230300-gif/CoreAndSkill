// Component `icon` riêng của CoreAndSkill (ADR-0144 quyết định 6, 8): vẽ icon Lucide bằng dữ liệu SVG nội tuyến, tên
// ổn định ở tầng API. Thư mục này giữ đúng hợp đồng mà mã sinh gọi tới — `CoreIcon`, `CoreIconName`, selector
// `core-icon`, input `name`/`size`/`label`, token `--core-icon-size`. Spec: docs/Design/Components/Icon.md.
export { CoreIcon } from './icon.component';
export type { CoreIconSize } from './icon.component';
export { CORE_ICONS } from './sinh-du-lieu-icon';
export type { CoreIconData, CoreIconName } from './sinh-du-lieu-icon';
export { ICON_MENU_MAC_DINH, toIconName, toMenuIconName } from './icon-ten';
