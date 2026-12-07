// Khung ứng dụng riêng của CoreAndSkill (Design/Components/AppShell.md): entry point
// `app-shell` của NXT không chép (ngoại lệ mã NL-100). Thư mục này giữ đúng hợp đồng mà mã sinh gọi tới —
// `CoreShellState` (có `mobile`), `coreShellStateOf`, selector `core-app-shell`, `core-topbar`,
// `core-sidenav` và các khe `[coreTopbarStart|Center|End]`, `[coreSidenavTop|Footer]`.
export { CoreAppShell } from './app-shell.component';
export { CoreBrand } from './brand.component';
export { CoreShellState, coreShellStateOf } from './shell-state';
export type { CoreDauTrangMuc } from './shell-state';
export { CoreSidenav } from './sidenav.component';
export { CoreTopbar } from './topbar.component';
export type { CoreNavItem } from './nav-item';
export { khopTuyen } from './nav-item';
