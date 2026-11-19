---
kind: luat
scope: core
verified: chua-doi-chieu
---

# AppShell

🚧 **ĐÃ CHỐT — ĐANG THI CÔNG.** **Mã lô 2 đã về (đọc 2026-11-12):** thư mục `src/FE/src/app/shared/components/app-shell/` là **mã riêng** của CoreAndSkill, không chép entry point `app-shell` của NXT. Hình thức viết lại ngày 2026-11-13 theo [ADR-0143](../../adr/0143-nguon-hinh-thuc-ios-don-gian-tu-dung-tren-token-va-cdk-bo-fiori-nxt-ha-co-tep-sinh-go-cong-cu-chep-mat-do-gon-menu-thu-hep.md) (thanh đầu, dải mở và thu hẹp theo mật độ gọn, tự thu hẹp dưới 1100px) và bảng token của [`../DESIGN.md`](../DESIGN.md); **mã lô 1 (khung) đã về theo hình thức này (đọc 2026-11-16)**: thanh đầu vạch hairline, token mật độ gọn, nền mục rê tức thì, dải tự thu hẹp dưới 1100px; còn nợ ở các hàng cuối bảng dưới. Bảng dưới khai từng khoản đã mở mã ra đọc; cột *Sẽ thành* là chỗ mã chưa khớp spec (— là khớp). Mục không có tên trong bảng chưa ai đối chiếu. Spec `Sidebar`, `Topbar` đã rút; bảng hành vi cuối tệp vẫn là danh sách việc bản mới giữ.

Đối chiếu chỉ đọc mã ngày 2026-11-12, đường dẫn tính từ `src/FE/src/app/`:

| Khoản | Có thật hôm nay (neo bằng chuỗi) | Sẽ thành (— là khớp spec) |
| --- | --- | --- |
| Mã riêng, không chép entry point `app-shell` của NXT | `shared/components/app-shell/public-api.ts` § `export { CoreAppShell } from './app-shell.component';`, § `export { CoreShellState, coreShellStateOf } from './shell-state';`, § `export { CoreSidenav } from './sidenav.component';`, § `export { CoreTopbar } from './topbar.component';`, § `export type { CoreNavItem } from './nav-item';` | Không harness: `AppShellHarness`, `SidenavHarness`, `TopbarHarness` của mục *Harness* chưa có (`grep -rln AppShellHarness src/FE/src/app` không in tệp nào) |
| Bố cục: thanh đầu phủ toàn bề rộng | `shared/components/app-shell/app-shell.component.ts` § `thanh đầu phủ toàn bề rộng`; `shared/components/app-shell/topbar.component.html` § `<header class="core-topbar__bar">` | — |
| Ngưỡng 600px của dải phủ | `shared/components/app-shell/app-shell.component.ts` § `matchMedia(TRUY_VAN_DUOI_BP_SM)`; `core/theme/diem-ngat.ts` § `TRUY_VAN_DUOI_BP_SM = '(max-width: 599.98px)'` | — Giữ 600px; ngưỡng tự thu hẹp đã có — hàng *Tự thu hẹp dưới 1100px* |
| Một nút ☰ mọi khổ, icon `menu2`, `aria-expanded`, `aria-controls` | `shared/components/app-shell/topbar.component.html` § `<core-icon name="menu2" />`, § `[attr.aria-controls]="state.navId()"`; `shared/components/app-shell/topbar.component.ts` § `khung.dieuHuong.dongDrawer` | — |
| Dải phủ dưới 600px, `<main>` `inert`, không lớp mờ | `shared/components/app-shell/app-shell.component.html` § `[attr.inert]="dangPhu() ? '' : null"`; `shared/components/app-shell/app-shell.component.scss` § `dưới 600px: dải phủ toàn bề rộng hàng dưới thanh đầu` | — |
| Cây `tree`, dải icon `menubar` | `shared/components/app-shell/sidenav.component.html` § `role="menubar"`, § `role="menuitemradio"`; `shared/components/app-shell/sidenav.component.html` § `role="tree"` | Bàn phím của cây chưa đối chiếu với *Bản đồ phím* |
| Nền mục dải khi rê tức thì, không chuyển tiếp | `shared/components/app-shell/sidenav.component.scss` § `.core-sidenav__item:not(.is-disabled, .is-active, .has-active):hover`; tệp không còn `transition` (`grep -c transition` trên tệp in `0`) | — ([`../DESIGN.md`](../DESIGN.md) §7) |
| Thương hiệu ở thanh đầu | `platform/shell/shell.component.html` § `<a coreTopbarStart class="thuong-hieu"` | — |
| Logo công ty nổi bật: ô vuông bo góc nền màu nhấn chữ viết tắt, tên sản phẩm đậm, tên đơn vị nhỏ bên dưới; ảnh logo cấu hình được; dải icon chỉ còn ô logo (người dùng chốt 2026-11-17; mục *Thương hiệu*) | `shared/components/app-shell/brand.component.ts` § `selector: 'core-brand'`; `shared/components/app-shell/brand.component.html` § `core-brand__mark`; `shared/components/app-shell/_token.scss` § `$brand-mark-size: var(--core-app-shell-brand-mark-size`; `platform/shell/shell.component.html` § `<core-brand`; `core/config/core-branding.ts` § `readonly logoUrl?: string;`; `shared/components/app-shell/brand.component.ts` § `'[attr.data-compact]'`; ca `shared/components/app-shell/brand.component.spec.ts`, chuỗi `có logoUrl: ảnh thay ô chữ, alt rỗng` | Đã xem ảnh chụp 1440 và 390, sáng và tối (lượt 2026-11-17, ảnh không lưu trong git); chưa duyệt bằng mắt — người dùng |
| Thanh đầu không mang tiêu đề trang | `shared/components/app-shell/topbar.component.ts` § `Không mang tiêu đề trang` | Spec ghi **bỏ** `pageHeader`; mã không còn thành viên đó (`grep -c pageHeader` trên `shell-state.ts` in `0`) — *Cần chốt* 6 |
| Vùng nội dung: vùng chứa truy vấn `core-trang` | `shared/components/app-shell/app-shell.component.scss` § `container: core-trang / inline-size;` | Đệm ngang `--core-layout-page-padding-inline` ([`../DESIGN.md`](../DESIGN.md) §12.3) — chưa đối chiếu lại với mã |
| Đệm **dưới** của vùng nội dung (viết 2026-11-17) | Có (đọc mã 2026-11-17): `shared/components/page-header/src/page-header.scss` § `main > :has(> .core-page-header) {` mang `padding-block-end: var(--core-space-section-md);` — thêm sau lần đo 2026-11-16 thấy khung lưới màn Vai trò chạm đáy khung nhìn. Host hộp thoại rỗng trong cột flex: chưa đối chiếu | Đo lại ba màn danh sách; host hộp thoại rỗng không chiếm khe của cột flex — `test-engineer`, `frontend-expert` |
| Icon mục dải: mục không chọn xám trung tính, mục đang chọn màu nhấn (người dùng chốt 2026-11-17) | `shared/components/app-shell/_token.scss` § `$item-icon: var(--core-sidenav-item-icon, var(--core-color-icon-subtle));`, § `$item-active-icon: var(--core-sidenav-item-active-icon, var(--core-color-icon-primary));` | — |
| Khu tài khoản: nút theme, nút tài khoản, danh sách ngôn ngữ | Ở khung của sản phẩm, không ở `core-topbar`: `platform/shell/thanh-tai-khoan/thanh-tai-khoan.component.ts` § `selector: 'app-thanh-tai-khoan'`, đổ vào khe `[coreTopbarEnd]` — `platform/shell/shell.component.html` § `<app-thanh-tai-khoan` | Spec đặt khu này **trong** `CoreTopbar` (mục *API dự kiến*; *Ngoại lệ so với NXT* hàng 15) — *Cần chốt* 6 |
| Nút theme cỡ nút hành động của thanh đầu | `platform/shell/thanh-tai-khoan/thanh-tai-khoan.component.scss` § `.thanh-tai-khoan__theme`, § `inline-size: tp.$topbar-action-size;` — partial `shared/components/app-shell/_token.scss` (`--core-topbar-action-size`) | — |
| Nút tài khoản chỉ `Avatar` cỡ mặc định, không chevron | `platform/shell/thanh-tai-khoan/thanh-tai-khoan.component.html` § `<core-avatar [name]="user()?.fullName ?? ''" />` | — |
| Menu tài khoản — lớp nổi `core-popover` | `platform/shell/thanh-tai-khoan/thanh-tai-khoan.component.html` § `[corePopoverTriggerFor]="menuTaiKhoan"`, § `class="menu-tai-khoan__dau"`, § `<h2 class="menu-tai-khoan__ten">`, § `cdkMenu class="menu-tai-khoan__ds"`, § `corePopoverFooter`; `thanh-tai-khoan.component.ts` § `protected readonly mucChan = computed(() => this.accountItems().filter((m) => m.danger));`; ca § `nút tài khoản mở lớp nổi kiểu hộp (aria-haspopup="dialog")` ở `thanh-tai-khoan.component.spec.ts` | Không có biến thể toàn màn dưới 600px (người dùng chốt 2026-11-13) |
| Ba trạng thái tải, lỗi, rỗng của dải | Do khung của sản phẩm vẽ vào khe `[coreSidenavTop]`: `platform/shell/shell.component.html` § `@switch (menu.state())`, § `<core-skeleton variant="text"`, § `khung.dieuHuong.loiTai`; `core-sidenav` không có input `state`, output `retry` | Spec đặt `state`, `retry` trên `CoreSidenav` — *Cần chốt* 6 |
| Ghi nhớ thu gọn theo máy | `platform/shell/thu-gon-dai.ts` § `sidenav.collapsed` | — |
| Icon mục menu `null` | `platform/shell/shell.component.ts` § `toMenuIconName(` | — |
| Số đo khung theo token mật độ gọn | `src/FE/src/styles/sinh-ngu-nghia.css`, chuỗi `--core-layout-header-height: var(--core-size-42);`, chuỗi `--core-layout-sidebar-width: var(--core-size-212);`, chuỗi `--core-layout-sidebar-width-collapsed: var(--core-size-56);` (đọc mã 2026-11-16); `shared/components/app-shell/topbar.component.scss` § `block-size: tp.$topbar-height;` | — (CSS token do bộ sinh phát, ADR-0144) |
| Thanh đầu tách vùng nội dung bằng vạch hairline, không bóng | `shared/components/app-shell/topbar.component.scss` § `border-block-end: var(--core-border-width-default) solid tp.$topbar-border;` | — |
| Bề rộng dải đổi tức thì, không hoạt cảnh | `shared/components/app-shell/sidenav.component.scss` không còn `transition` (`grep -c transition` trên tệp in `0`); chuyển động còn lại chỉ ở dải phủ — `shared/components/app-shell/app-shell.component.scss` § `transform var(--core-motion-duration-normal) var(--core-motion-ease-standard)` | — ([`../DESIGN.md`](../DESIGN.md) §7) |
| Tự thu hẹp dưới `$bp-nav` (1100px) | `src/FE/src/styles/_spacing.scss`, chuỗi `$bp-nav: 1100px;`; `core/theme/diem-ngat.ts`, chuỗi `export const TRUY_VAN_DUOI_BP_NAV = '(max-width: 1099.98px)';`; `shared/components/app-shell/app-shell.component.ts`, chuỗi `matchMedia(TRUY_VAN_DUOI_BP_NAV)`; ca `app-shell.component.spec.ts`, chuỗi `tự thu hẹp (600px tới dưới 1100px): dải về dải icon; ☰ chỉ đổi tạm, KHÔNG ghi lựa chọn đã lưu` | — (không ghi `platform/shell/thu-gon-dai.ts`) |
| Hình khối mục, flyout | `shared/components/app-shell/sidenav.component.scss` § `background-color: tp.$item-active-bg;`, § `border-radius: tp.$item-radius;`; `shared/components/app-shell/_sidenav-rail.scss` § `border-radius: var(--core-radius-overlay);`, § `box-shadow: var(--core-elevation-pop);` | — |

**Nền:** tự dựng — **mã riêng** của CoreAndSkill, không chép entry point `app-shell` của NXT; selector, lớp `Core*`, `CoreShellState` giữ hợp đồng mà mã đang dùng. Không bọc thư viện ngoài: bàn phím của cây giao cho `@angular/cdk/a11y`; flyout của dải icon là `menu` của chính bộ; dải phủ ở khổ hẹp là `inert` cộng quản lý focus. Thư mục `src/FE/src/app/shared/components/app-shell/`: `app-shell.component.ts` (`CoreAppShell`), `topbar.component.ts` (`CoreTopbar`), `sidenav.component.ts` (`CoreSidenav`), `shell-state.ts` (`CoreShellState`, `coreShellStateOf`), `nav-item.ts` (`CoreNavItem`), `brand.component.ts` (`CoreBrand`).

**Mốc nguồn:** HIG `sidebars`, `toolbars`, `layout` (đọc 2026-11-16); giá trị: bản xem trước đã duyệt 2026-11-13, khối "Khung: thanh trên + menu bên"; token: `--core-app-shell-*`, `--core-topbar-*`, `--core-sidenav-*`.

---

## Mục đích

Khung của mọi màn sau khi đăng nhập: thanh đầu phủ toàn bề rộng mang nút ☰, tên ứng dụng và hành động toàn cục; dưới nó dải điều hướng bên trái và vùng nội dung cuộn riêng; dưới 600px dải điều hướng phủ lên vùng nội dung.

## Khi nào dùng / khi nào KHÔNG dùng

| Dùng | Không dùng |
| --- | --- |
| Gốc của khung ứng dụng: một `core-app-shell` bọc `<router-outlet>` trong `platform/shell` | 🛑 Màn xác thực, đổi mật khẩu bắt buộc → [`AuthCard.md`](./AuthCard.md); khung đó cố ý không có điều hướng, không có thanh đầu |
| `scroll="container"` cho màn làm việc: bảng, form, danh sách | 🛑 Điều hướng trong **một trang** (các phần của hồ sơ) → [`Tabs.md`](./Tabs.md) |
| `scroll="page"` cho trang đọc dài, nơi tìm trong trang và neo `#muc` phải chạy | 🛑 Danh sách hành động → [`Menu.md`](./Menu.md); dải điều hướng chỉ chứa liên kết tới trang |
| Thanh đầu chứa thao tác **cấp ứng dụng và tài khoản**: theme, hồ sơ, ngôn ngữ, đăng xuất | 🛑 Thao tác **của trang** ("Thêm người dùng") → hành động của [`PageHeader.md`](./PageHeader.md) hoặc [`Toolbar.md`](./Toolbar.md) ở đầu khung [`DataGrid.md`](./DataGrid.md). Phép thử: thao tác có ý nghĩa ở mọi màn không? Có → thanh đầu; chỉ ở màn này → vùng của màn |
| | 🛑 Tiêu đề trang → [`PageHeader.md`](./PageHeader.md), luôn ở đầu vùng nội dung. Thanh đầu chỉ mang tên ứng dụng |
| | 🛑 Lồng khung trong khung: chỉ trang trưng bày `/trung-bay` được xem một khung bên trong `<main>` của nó ([ADR-0131](../../adr/0131-thay-primeng-bang-component-tu-so-huu-theo-nxt-design-go-primeng-trong-lo-dau-roi-thay-tai-cho-trong-shared-components.md) quyết định 15) — khung lồng không thêm landmark `main` thứ hai, không vẽ liên kết bỏ qua |

## Cấu tạo

Bốn component và một dịch vụ trạng thái, cùng một thư mục.

```text
core-app-shell — cột: thanh đầu | hàng dưới (dải điều hướng | vùng nội dung)
  - liên kết "Bỏ qua tới nội dung chính" — phần tử đầu tiên trong DOM, ẩn tới khi nhận focus (ngoại lệ trợ năng)
  - core-topbar — <header>, phủ TOÀN bề rộng khung, đứng yên ở đỉnh
    - nút ☰ (menu2) — mọi khổ; ≥600px: thu gọn/mở rộng dải; <600px: mở/đóng dải phủ
    - [coreTopbarStart] — thương hiệu: liên kết về trang đầu chứa `core-brand` — ô logo + tên ứng dụng (CORE_BRANDING) đậm + dòng phụ tên đơn vị
    - [coreTopbarCenter] — ẩn khi rỗng
    - khoảng giãn
    - [coreTopbarEnd] → nút theme → nút tài khoản (Avatar cỡ sm, không chevron)
  - [coreShellBanner] — hàng riêng phủ toàn bề rộng giữa thanh đầu và hàng dưới, đứng yên ngoài vùng cuộn; trống thì không chiếm chỗ
  - hàng dưới thanh đầu
    - vùng điều hướng — chứa core-sidenav; <600px phủ toàn bề rộng hàng này, trượt từ trái
    - vùng nội dung — <main>, tabindex -1, cuộn riêng, CdkScrollable, KHÔNG đệm; inert khi dải phủ mở
core-sidenav
  - <nav aria-label>
    - [coreSidenavTop]
    - thân cuộn riêng: cây role="tree" (dải icon: role="menubar" dọc); hoặc khối loading · error · empty
  - chân: [coreSidenavFooter] — NGOÀI <nav>; không vẽ ở dải icon
```

`CoreShellState` do `core-app-shell` cấp, một bản cho mỗi khung. `core-topbar`, `core-sidenav` đọc nó nên dùng được cả ngoài khung (trang trưng bày); hàm `coreShellStateOf(phầnTử)` tìm khung gần nhất **theo DOM**.

## Biến thể

| Chế độ | Khi nào | Hành vi |
| --- | --- | --- |
| Dải đầy đủ | Từ 1100px, mặc định (hoặc theo lựa chọn đã lưu) | Rộng `--core-layout-sidebar-width`; icon + nhãn; cây `role="tree"` |
| Dải icon | Từ 600px: khi người dùng bấm ☰ (`collapsed`), hoặc tự thu hẹp dưới 1100px | Rộng `--core-layout-sidebar-width-collapsed`, mỗi mục chỉ icon; nhãn ẩn nhưng vẫn là tên truy cập, chú giải `Tooltip` hiện khi rê và khi focus bàn phím; cây đổi vai thành `menubar` dọc; mục cha thành nút mở **flyout** liệt kê con (`Enter`, `Space` mở; `Esc` đóng và trả focus về mục cha); tiêu đề nhóm thành vạch ngăn; mục cha chứa mục đang chọn mang hình chọn; đổi bề rộng tức thì |
| Dải phủ | Dưới 600px | Dải chiếm **toàn bề rộng** hàng dưới thanh đầu, trượt từ trái, mặc định đóng; chọn một mục thì dải đóng; `collapsed` bị bỏ qua nhưng giữ giá trị |

| `scroll` | Ai cuộn | Dùng cho |
| --- | --- | --- |
| `container` | Chỉ vùng nội dung; thanh đầu và dải đứng yên | **Mặc định.** Màn làm việc. Khung lấp đầy phần tử chứa nó — phần tử chứa phải có chiều cao xác định (`platform/shell` đặt `100dvh`) |
| `page` | Cả tài liệu; thanh đầu và dải dính | Trang đọc dài |

Không có biến thể "trong suốt" hay "thanh đầu tràn ảnh": chữ trên thanh sẽ không đoán trước được tương phản.

## Kích thước

Giá trị ở [`../DESIGN.md`](../DESIGN.md) §12.3, §12.4; spec chỉ gọi tên.

| Khoản | Token |
| --- | --- |
| Cao thanh đầu — cố định | `--core-layout-header-height` |
| Đệm ngang thanh đầu · nút hành động (nút ☰, nút theme, nút của `[coreTopbarEnd]`) · khe giữa chúng | `--core-topbar-padding-inline-start`, `--core-topbar-padding-inline-end` (mặc định `--core-space-inset-md`) · `--core-topbar-action-size` (`--core-size-control-md`) · `--core-topbar-gap` (`--core-space-gap-lg`) — bậc có sẵn gần nhất, không token mới |
| Nút tài khoản | `Avatar` cỡ `sm` |
| Bề rộng dải đầy đủ · dải icon | `--core-layout-sidebar-width` · `--core-layout-sidebar-width-collapsed` |
| Đệm của cây · khe giữa mục | `--core-sidenav-padding` (mặc định `--core-space-inset-md`) · `--core-sidenav-item-gap` (`--core-space-gap-xs`) |
| Cao mục cấp một · mục con | `--core-sidenav-item-height` · `--core-sidenav-item-height-child` |
| Mục ở dải icon: bề rộng · cao | `--core-sidenav-collapsed-item-width` · `--core-sidenav-collapsed-item-height` |
| Flyout: bề rộng tối thiểu · lùi mục con | `--core-sidenav-flyout-min-width` · `--core-sidenav-child-indent` |
| Bo góc mục | `--core-sidenav-item-radius` |
| Bề rộng tối đa vùng giữa của thanh đầu | `--core-topbar-center-width` |

Token **bỏ**: `--core-sidenav-subitem-height`, `--core-sidenav-indicator`, `--core-sidenav-indicator-width` (không vạch mép trái), `--core-sidenav-item-bg-active`, `--core-app-shell-backdrop` (dải phủ không có lớp mờ), ba token `--core-app-shell-main-padding-*` (đệm ngang của vùng nội dung là `--core-layout-page-padding-inline`).

**Vùng nội dung** đệm ngang `--core-layout-page-padding-inline`, không có trần bề rộng ([`../DESIGN.md`](../DESIGN.md) §6.1). Nó là **vùng chứa truy vấn** tên `core-trang` (`container: core-trang / inline-size`): đệm của khuôn trang đổi theo bề rộng **của chính trang**, không của khung nhìn ([`PageHeader.md`](./PageHeader.md) mục *Kích thước*). Vùng nội dung là **cột flex** có `min-height: 0` để màn danh sách lấp đúng chiều cao còn lại — hợp đồng chiều cao của [`../Templates/ListScreen.md`](../Templates/ListScreen.md) §4, giữ nguyên. Nền vùng nội dung `--core-app-shell-bg`. Đệm dọc của vùng nội dung: `--core-space-section-md` (bậc có sẵn gần nhất, không token mới) — **cả trên lẫn dưới**: khối cuối của trang, kể cả khung lưới lấp chiều cao của màn danh sách, dừng cách đáy khung nhìn đúng một khe đó, không chạm đáy, bo góc dưới không bị cắt. Đệm đặt trên phần tử gốc của trang (chuỗi lề trên ở [`PageHeader.md`](./PageHeader.md) mục *Kích thước*), không trên `<main>`; phần tử không vẽ gì — host hộp thoại, vùng đọc to — không được chiếm khe của cột flex.

**Một mật độ gọn** ([`../DESIGN.md`](../DESIGN.md) §5.1): nhịp của khung không đổi theo mật độ. Nhãn mục dài cắt bằng dấu ba chấm trên **một** dòng — nhãn là tên truy cập nên đủ chữ vẫn nằm trong DOM. **Cây tối đa hai cấp** — hợp đồng [`meta-menu.md`](../../contracts/meta-menu.md) §1 khai cây đúng một cấp con.

## Trạng thái

Phần lớn trạng thái là của **một mục điều hướng** và của **nút trên thanh đầu**. Màu đọc qua token tầng component, mặc định ở mục *Token dùng*.

| Trạng thái | Xử lý | Áp dụng |
| --- | --- | --- |
| `default` | Mục: nền trong suốt; chữ `--core-sidenav-item-text`, theo `--core-typography-label-md-size`, `--core-typography-label-md-weight`; icon `--core-sidenav-item-icon` — **xám trung tính** (mặc định `--core-color-icon-subtle`), người dùng chốt 2026-11-17. **Mục của tuyến hiện tại (`selected`)**: nền `--core-sidenav-item-active-bg`, chữ `--core-sidenav-item-active-text` đậm hơn, icon **màu nhấn** `--core-sidenav-item-active-icon` (mặc định `--core-color-icon-primary`, bảng dịch hàng 64), `aria-current="page"` — **ở mọi cấp**. Mục cha đang đóng, hay ở dải icon, mà chứa mục đang chọn thì chính nó mang hình chọn. Nhóm tự mở khi chứa tuyến hiện tại, tới khi người dùng tự đóng hay mở nó. Tiêu đề nhóm chữ `--core-sidenav-heading-text` | Có |
| `hover` | Mục: nền `--core-sidenav-item-bg-hover`, đổi **tức thì**, không chuyển tiếp ([`../DESIGN.md`](../DESIGN.md) §7). Nút trên thanh đầu: theo `coreIconButton` của [`Button.md`](./Button.md). Bọc `@media (hover: hover)` | Có |
| `focus-visible` | Mục: vòng `--core-focus-ring-width` màu `--core-focus-ring-color` quanh mục ([`../DESIGN.md`](../DESIGN.md) §2). Nút ☰, nút trên thanh đầu theo [`Button.md`](./Button.md) | Có |
| `active` | Mục đang nhấn: nền như `hover` — [`../DESIGN.md`](../DESIGN.md) §7 chỉ khai hình nhấn của nút, chưa khai cho mục dải. Nút trên thanh đầu theo [`Button.md`](./Button.md) | Có |
| `disabled` | Mục `disabled`: hiện nhưng không dùng được — mờ `--core-opacity-disabled` cả mục, `role="treeitem"` cộng `aria-disabled="true"`, vẫn tới được bằng phím mũi tên, tooltip `hint` nêu lý do. 🛑 **Không dùng cho "không có quyền"** — mục không có quyền do máy chủ lọc khỏi menu và FE ẩn hẳn ([`meta-menu.md`](../../contracts/meta-menu.md) §1.4). Dành cho tính năng tắt có chủ ý của một dự án hạ nguồn | Có |
| `loading` | `state="loading"`: thân dải hiện vài dòng [`Skeleton.md`](./Skeleton.md) thay cây, kèm chữ ẩn `chung.dangTai`; **không** hiện dải rỗng rồi mọc mục ra. Thanh đầu và vùng nội dung dựng ngay, nút ☰ bấm được | Có |
| `error` | `state="error"`: thân dải hiện một dòng chữ `--core-color-text-subtle` kèm nút "Thử lại" phát `retry`. Thanh đầu không bị chặn: người dùng vẫn đăng xuất được | Có |
| `empty` | `state="empty"`: tài khoản chưa được cấp chức năng nào — một dòng giải thích thay cây. Hồ sơ và đăng xuất vẫn ở menu tài khoản | Có |

**Hai kênh cho mục đang chọn** — nền và chữ đậm hơn, cộng `aria-current` (cộng `aria-selected` của vai cây). Màu không là kênh duy nhất ([`../DESIGN.md`](../DESIGN.md) §2): `aria-current` là kênh còn lại; vạch mép trái của bản trước bỏ.

Ba trạng thái `loading`, `error`, `empty` của dải là luồng nghiệp vụ [`P3`](../../luong/P3-menu-theo-quyen.md), giữ nguyên.


## Hành vi

| # | Hành vi | Quy định |
| --- | --- | --- |
| 1 | Chuyển giữa dải đầy đủ và dải icon | Bề rộng đổi **tức thì**, không hoạt cảnh ([`../DESIGN.md`](../DESIGN.md) §7): nhãn ẩn và flyout dựng ngay trong cùng khung hình |
| 2 | Dải phủ mở · đóng | Trượt bằng `transform` theo luật chuyển động của [`../DESIGN.md`](../DESIGN.md) §7 (chỉ `transform`, `opacity`, tối đa 150ms; về 0 khi giảm chuyển động). Không lớp mờ phía sau, không bóng modal — dải phủ trọn bề rộng nên không còn gì để làm mờ |
| 3 | Đóng dải phủ | Nút ☰, `Escape`, chọn một mục, **đổi tuyến**, hay khung lên từ 600px. Đổi tuyến nhận từ input `activeRoute` — `CoreAppShell` không tự nghe `Router` |
| 4 | Focus khi dải phủ mở · đóng | Mở: vào mục đang chọn của cây, không có thì mục đầu. Đóng: về nút ☰. Mở bằng chuột hay phím đều thế |
| 5 | Dải icon, mục cha | Một mục mở flyout; flyout dựng từ phần tử của `menu` nhưng mục con là `<a routerLink>` **thật** mang `aria-current="page"` khi đang chọn — mở tab mới và sao chép liên kết còn nguyên; liệt kê con một cấp; mục `disabled` trong flyout mang `aria-disabled` |
| 6 | Trạng thái thu gọn | `model()` `collapsed`; **ghi nhớ** là việc của `platform/shell` — lựa chọn theo máy, lưu `localStorage` theo [`../../wiki-core/fe/14-security.md`](../../wiki-core/fe/14-security.md) §6.3; dải không đụng `localStorage`. Mã: `platform/shell/thu-gon-dai.ts`, khoá `sidenav.collapsed`. Chức năng đang có, giữ |
| 7 | Mục có `children` | Mở/đóng nhóm, **không điều hướng**: `link` khai trên một nhóm bị bỏ qua. Hợp đồng meta-menu khai `route: null` cho mục cha. Icon mở, thu: `navigation-right-arrow`, `navigation-down-arrow` |
| 8 | So khớp tuyến hiện tại | Bỏ query và fragment; mục khai `exact` thì bằng nhau, còn lại bằng nhau hoặc là tiền tố **theo ranh giới đoạn** (`route` hoặc `route/…`) |
| 9 | Thứ tự mục | Đúng thứ tự mảng nhận được; khung không tự sắp lại ([`meta-menu.md`](../../contracts/meta-menu.md) §1) |
| 10 | Thứ tự trên thanh đầu | Trong DOM và trên màn: ☰ → thương hiệu `[coreTopbarStart]` → `[coreTopbarCenter]` → khoảng giãn → `[coreTopbarEnd]` → nút theme → nút tài khoản. Theme và tài khoản hiện ở mọi khổ |
| 11 | Nút ☰ | Từ 600px: đảo `collapsed`; dưới 600px: mở, đóng dải phủ. Một nút ở đầu thanh trên, một icon `menu2` cho mọi chiều (người dùng chốt 2026-11-13) |
| 12 | Tiêu đề nhóm (`heading`) | Thành nhóm mở/đóng: bấm tiêu đề thì mở, đóng các mục bên dưới; mặc định mở |
| 13 | Thương hiệu | Liên kết về trang đầu sau đăng nhập (`sauDangNhap` của `CORE_ROUTES`); chữ, không heading. Nội dung là `core-brand` — mục *Thương hiệu* |
| 14 | Tự thu hẹp | Dưới điểm ngắt 1100px ([`../DESIGN.md`](../DESIGN.md) §6.3) dải về dải icon mà **không ghi** `collapsed` đã lưu; rộng trở lại thì áp lại lựa chọn đã lưu. Bấm ☰ khi đang tự thu hẹp chỉ đổi tạm, không ghi nhớ. Dưới 600px vẫn là dải phủ ([ADR-0143](../../adr/0143-nguon-hinh-thuc-ios-don-gian-tu-dung-tren-token-va-cdk-bo-fiori-nxt-ha-co-tep-sinh-go-cong-cu-chep-mat-do-gon-menu-thu-hep.md) quyết định 6) |

## Token dùng

Tầng component `--core-app-shell-*`, `--core-sidenav-*`, `--core-topbar-*` đọc kèm mặc định ở `_token.scss` của component ([`../DESIGN.md`](../DESIGN.md) §6.5, §12.4); tệp này gọi tên và nêu token ngữ nghĩa làm mặc định.

| Nhóm | Token |
| --- | --- |
| Khung | `--core-app-shell-bg` (mặc định `--core-color-bg-canvas`), `--core-app-shell-skip-bg`, `--core-app-shell-skip-text` |
| Thanh đầu | `--core-topbar-bg` (`--core-color-bg-surface`), `--core-topbar-border` (`--core-color-border-default`), `--core-topbar-center-width` (`--core-layout-header-search-width`), `--core-topbar-padding-inline-start`, `--core-topbar-padding-inline-end` (`--core-space-inset-md`), `--core-topbar-action-size` (`--core-size-control-md`), `--core-topbar-gap` (`--core-space-gap-lg`), `--core-app-shell-brand-text`, `--core-app-shell-brand-subtitle-text`, `--core-app-shell-brand-mark-size` (`--core-size-control-sm`), `--core-app-shell-brand-mark-radius` (`--core-radius-control`), `--core-app-shell-brand-mark-bg` (`--core-color-bg-primary`), `--core-app-shell-brand-mark-text` (`--core-color-text-on-primary`) |
| Dải điều hướng | `--core-sidenav-bg` (`--core-color-bg-sidebar`), `--core-sidenav-border` (`--core-color-border-default`), `--core-sidenav-padding` (`--core-space-inset-md`), `--core-sidenav-item-height`, `--core-sidenav-item-height-child`, `--core-sidenav-collapsed-item-width`, `--core-sidenav-collapsed-item-height`, `--core-sidenav-flyout-min-width`, `--core-sidenav-child-indent`, `--core-sidenav-item-gap` (`--core-space-gap-xs`), `--core-sidenav-item-radius` (`--core-radius-control`), `--core-sidenav-item-text`, `--core-sidenav-item-icon` (`--core-color-icon-subtle`), `--core-sidenav-item-bg-hover` (`--core-color-bg-sidebar-hover`), `--core-sidenav-item-active-bg` (`--core-color-bg-primary-subtle`), `--core-sidenav-item-active-text` (`--core-color-text-on-primary-subtle`), `--core-sidenav-item-active-icon` (`--core-color-icon-primary`), `--core-sidenav-heading-text`, `--core-sidenav-badge-bg`, `--core-sidenav-badge-text`, `--core-sidenav-badge-dot-size` |

Thanh đầu và dải tách khỏi vùng nội dung bằng vạch hairline `--core-border-width-default` qua `--core-topbar-border`, `--core-sidenav-border`; không bóng. Số đo cục bộ dùng bậc khoảng cách có sẵn gần nhất, không thêm token mới.

Ngữ nghĩa dùng thẳng: `--core-color-text-default`, `--core-color-text-subtle`, `--core-color-text-disabled`, `--core-opacity-disabled`, `--core-size-icon-{sm,md}`, `--core-space-gap-{xs,sm}`, `--core-z-sticky`, `--core-z-overlay`, `--core-z-tooltip`, `--core-typography-{label-md,body-md}-{size,weight}`, `--core-focus-ring-{width,color}`, `--core-elevation-pop` và `--core-radius-overlay` (flyout). CSS component **không** đọc tầng nguyên thuỷ và không đọc token tầng component của component khác ([ADR-0133](../../adr/0133-css-component-doc-moi-token-ngu-nghia-khong-doc-nguyen-thuy-khong-doc-token-component-khac.md)).

Lớp chồng: khung dính ở `scroll="page"` đọc `--core-z-sticky`; dải phủ đọc `--core-z-overlay`; liên kết bỏ qua đọc `--core-z-tooltip`. Lớp nổi mở từ trong khung (menu, tooltip, menu tài khoản, flyout) đi qua top layer ([`../DESIGN.md`](../DESIGN.md) §6.4). Không `z-index` bằng số.


## Responsive

**Hai ngưỡng:** dưới 600px là dải phủ — hằng `TRUY_VAN_DUOI_BP_SM` ở `core/theme/diem-ngat.ts` (luật F58); dưới 1100px dải tự thu hẹp thành dải icon, không ghi lựa chọn đã lưu ([ADR-0143](../../adr/0143-nguon-hinh-thuc-ios-don-gian-tu-dung-tren-token-va-cdk-bo-fiori-nxt-ha-co-tep-sinh-go-cong-cu-chep-mat-do-gon-menu-thu-hep.md) quyết định 6; [`../DESIGN.md`](../DESIGN.md) §6.3), biến SCSS `$bp-nav` = 1100px ở `_spacing.scss` (người dùng chốt 2026-11-16; đã có trong mã, kèm hằng `TRUY_VAN_DUOI_BP_NAV` — hàng *Tự thu hẹp dưới `$bp-nav`*).

| Ngưỡng | Hành vi |
| --- | --- |
| Từ 1100px | Dải **ghim** bên trái, đầy đủ hay dải icon theo lựa chọn của người dùng; vùng nội dung co lại theo bề rộng dải |
| 600px đến dưới 1100px | Dải ghim, **tự thu hẹp** thành dải icon; rộng trở lại thì áp lại lựa chọn đã lưu |
| Dưới 600px | Dải phủ, mặc định đóng; ☰ mở nó; chọn mục thì đóng; `<main>` `inert` khi dải mở. Dòng phụ tên đơn vị của thương hiệu ẩn |
| Thanh đầu khi hẹp | Vùng giữa co trước; vùng cuối giữ đúng chiều rộng nội dung nên theme và tài khoản không bao giờ bị che. ☰ và avatar không bao giờ ẩn: một cái là đường duy nhất tới điều hướng, cái kia là đường duy nhất tới đăng xuất |

**Thương hiệu khi dải thu hẹp** (người dùng chốt 2026-11-17): lúc dải ở dạng dải icon — người dùng bấm ☰ từ 600px, hay tự thu hẹp dưới 1100px — `core-brand` chỉ còn **ô logo**; tên ứng dụng và tên đơn vị ẩn thị giác nhưng vẫn là tên truy cập của liên kết. Dưới 600px (dải phủ) thương hiệu giữ ô logo và tên ứng dụng, dòng phụ tên đơn vị ẩn như cũ.

Điều kiện khổ hẹp đọc bằng `window.matchMedia` với hằng của `diem-ngat.ts` (luật F58), không `BreakpointObserver` (F11).


## Accessibility

| Khoản | Yêu cầu |
| --- | --- |
| Landmark, thứ tự DOM | Liên kết bỏ qua → `<header>` (`role="banner"` ngầm) → `<nav aria-label>` → chân dải `<footer>` → `<main>`. Vùng nội dung `role="main"` — trừ khung lồng |
| Liên kết bỏ qua | Ngoại lệ trợ năng (`tro-nang`). Chữ khoá `khung.boQuaNoiDung`; Enter đưa focus vào `<main>` (`tabindex="-1"`); không vẽ khi khung lồng |
| `<nav>` | `aria-label` mặc định từ khoá `khung.dieuHuong.nhan`, đổi được bằng input `label`. **Chân dải đứng ngoài** `<nav>` để `Footer` giữ vai `contentinfo` ([`Footer.md`](./Footer.md)) |
| Cây — dải đầy đủ | `role="tree"`, tên từ khoá `khung.dieuHuong.nhan`; mục là `<a routerLink>` **thật** mang `role="treeitem"`; 🛑 không `<div (click)>`. Mục đang chọn mang `aria-selected="true"` và `aria-current="page"` trên **đúng một** mục. Mục cha, nhóm: `aria-expanded`, con trong `role="group"`. Một điểm dừng Tab — mục đang chọn, không có thì mục đầu |
| Dải icon | `role="menubar"` `aria-orientation="vertical"`; mục `role="menuitemradio"`, mục đang chọn `aria-checked="true"`; mục cha `aria-haspopup="menu"` mở flyout. Nhãn ẩn bằng `clip-path`, vẫn là tên truy cập; tooltip trùng tên. Số đếm vẫn nằm trong tên ("Phê duyệt 12") |
| Mục `disabled` | `aria-disabled="true"`, vẫn tới được bằng phím mũi tên, tooltip nêu lý do |
| Dải phủ (dưới 600px) | `<main>` `inert` khi dải mở — không Tab, không duyệt bằng trình đọc màn hình. **Không** `role="dialog"`, không `aria-modal`: thanh đầu vẫn dùng được, và nút ☰ ở đó là đường đóng cho người dùng trình đọc màn hình cảm ứng (không có `Escape`) |
| Nút ☰ | `aria-label` đổi theo chế độ: từ 600px khoá `khung.dieuHuong.thuGon` ↔ `khung.dieuHuong.moRong`; dưới 600px khoá `khung.dieuHuong.moDrawer` ↔ `khung.dieuHuong.dongDrawer`. `aria-expanded` = dải đang đầy đủ hay đang phủ mở; `aria-controls` trỏ `<nav>`; tooltip cùng chữ |
| Thanh đầu | `<header>` **không mang tiêu đề trang**; tên ứng dụng là chữ trong liên kết thương hiệu, không heading. Ô logo trang trí (`aria-hidden`), ảnh logo `alt=""` — tên truy cập của liên kết là tên ứng dụng (kèm tên đơn vị) kể cả khi chữ ẩn ở dải icon. `<h1>` duy nhất của trang thuộc [`PageHeader.md`](./PageHeader.md) |
| Nút theme | `coreIconButton` trong suốt, `aria-label` khoá `khung.theme.nhan`, **là nút mở menu** — `aria-haspopup="menu"`, `aria-expanded`; **không** `aria-pressed`; giá trị đang áp đọc qua mục `aria-checked="true"` trong menu |
| Menu theme | Ba mục `role="menuitemradio"` — Sáng · Tối · Theo hệ điều hành, khoá `khung.theme.sang` · `.toi` · `.theoHeThong`; mục đang áp `aria-checked="true"` và nhận focus khi mở; chọn xong menu đóng, focus về nút theme |
| Nút tài khoản | Một nút chỉ có `Avatar`; `aria-label` khoá `khung.taiKhoan.moMenu` ghép **cả họ tên lẫn tên đơn vị**; không có tên đơn vị thì chỉ họ tên. **Là nút mở lớp nổi kiểu hộp** — `aria-haspopup="dialog"`, `aria-expanded` |
| Menu tài khoản | Lớp nổi `core-popover` (`role="dialog"`) có tên (khoá `khung.taiKhoan.moMenu`); trong đó danh sách `role="menu"` có tên, mục `menuitem` thường; "Đăng xuất" là **nút chân** ngoài danh sách. `Escape` đóng và trả focus về nút tài khoản. Mục *Menu tài khoản* dưới |
| Giảm chuyển động | Ngoại lệ trợ năng (Q6): `prefers-reduced-motion: reduce` đưa token thời lượng về 0 ([`../DESIGN.md`](../DESIGN.md) §7) |
| Forced colors | Mục đang chọn có viền `Highlight` |
| Chữ | Mọi chữ mặc định qua khoá dịch — mục *Khoá i18n* |

### Bản đồ phím

Cây theo mẫu `tree` của APG, không vòng từ cuối về đầu.

| Phím | Hành vi |
| --- | --- |
| `Tab` đầu trang | Liên kết bỏ qua hiện; Enter đưa focus vào `<main>` |
| `Tab`, `Shift+Tab` | Thanh đầu: ☰ → thương hiệu → hành động → theme → tài khoản; rồi **một** điểm dừng vào cây; rồi chân dải; rồi `<main>` (Tab không dừng ở `<main>`) |
| `↑`, `↓` trong cây | Mục trước, sau trong số mục đang hiện; không vòng từ cuối về đầu |
| `Home`, `End` trong cây | Mục đầu, mục cuối |
| `→`, `+` trên mục cha đang đóng | Mở nhóm |
| `←`, `-` trên mục cha đang mở | Đóng nhóm |
| `←` trên mục con | Về mục cha |
| `Enter` | Mục lá: đi tới tuyến. Mục cha: mở, đóng nhóm |
| `Space` | Như `Enter` |
| `↑`, `↓`, `Enter`, `Space`, `→` ở dải icon | Đi giữa mục; trên mục cha thì mở flyout — trong flyout theo [`Menu.md`](./Menu.md) |
| `Enter`, `Space` trên ☰ | Đảo dải; dưới 600px mở dải phủ và focus vào cây |
| `Escape` trong dải phủ | Đóng, trả focus về ☰ |
| `Escape` trong menu theme hay menu tài khoản | Đóng, focus về nút mở nó |

## Thương hiệu

Một liên kết về trang đầu ở đầu thanh trên, bên phải nút ☰, chứa `core-brand` (người dùng chốt 2026-11-17: logo công ty nổi bật, theo bản xem trước đã duyệt — ô "CS" xanh cạnh tên sản phẩm và tên đơn vị).

| Phần | Mô tả |
| --- | --- |
| Ô logo | Ô vuông bo góc, cạnh `--core-app-shell-brand-mark-size` (28px), bo `--core-app-shell-brand-mark-radius`, nền `--core-app-shell-brand-mark-bg` (màu nhấn), chữ viết tắt `shortName` đậm, `--core-app-shell-brand-mark-text` (trắng ở theme sáng) — đổi theme là đổi theo token, không giá trị trần |
| Ảnh logo | `CoreBranding.logoUrl` có giá trị thì ảnh thay chữ trong **cùng ô** — vẫn cùng cỡ, `alt=""` (trang trí). Có ảnh thì ô **không tô nền** — ảnh tự mang hình của nó |
| Tên | Tên sản phẩm `name` đậm, `--core-app-shell-brand-text`, một dòng cắt `…`; bên dưới tên đơn vị nhỏ `--core-app-shell-brand-subtitle-text`, rỗng thì không vẽ |
| Dải icon | Chỉ còn ô logo (*Responsive*); chữ ẩn thị giác, không `display: none` |

**Mặc định của Core là chữ**: ô mang `shortName`, không ảnh, không tài sản Apple (ADR-0153 quyết định 8). Dự án đổi logo bằng **một** chỗ — `provideCoreBranding({ name, shortName, logoUrl })` ở `app.config.ts` ([`../../quy-uoc/fe-architecture.md`](../../quy-uoc/fe-architecture.md) §2.5); không cơ chế thứ hai, không CSS đè.

## Menu tài khoản

Menu tài khoản là một lớp nổi [`Popover.md`](./Popover.md) neo vào nút tài khoản; bản xem trước chỉ có avatar, không có menu, nên hình dựng từ `Popover`, `Menu`, `Avatar`, `Button`. Nhịp mở, đóng của lớp nổi neo: [`../DESIGN.md`](../DESIGN.md) §7, mục chủ của nhịp lớp nổi neo.

| Phần | Nội dung |
| --- | --- |
| Mục | `accountItems` không mang `danger` theo thứ tự nhận được, rồi mục "Ngôn ngữ" khi có từ hai ngôn ngữ, rồi mục mang `danger` — "Đăng xuất", icon `log` — dồn cuối sau một vạch ngăn, hình như mục thường ([`Menu.md`](./Menu.md)) |
| Đầu menu | Không bấm được: ảnh đại diện cỡ `lg` ([`Avatar.md`](./Avatar.md)), họ tên là `<h2>`, tên đơn vị (chữ thuần, rỗng thì không vẽ) |
| Danh sách | `role="menu"` có tên, không khung, không vạch ngăn; mục `menuitem` thường kèm icon |
| Chân | Nút "Đăng xuất" kiểu `ghost` ([`Button.md`](./Button.md)), **không tô đỏ**, ngoài danh sách (không phải mục menu); icon `log`. Tối đa một nút chân |
| Khổ hẹp | Lớp nổi neo ở mọi khổ; không có chế độ toàn màn dưới 600px (người dùng chốt 2026-11-13) |

Không có nút "Quản lý tài khoản", không danh sách tài khoản khác, không sửa ảnh đại diện: Core không có ba chức năng đó.

## API dự kiến

Bảng checklist — [`../../wiki-core/fe/05-component-library.md`](../../wiki-core/fe/05-component-library.md) §6.1, luật F70:

| # | Mục | Có / không áp dụng | Tên input, output, slot, khoá dịch, token hoặc lý do |
| --- | --- | --- | --- |
| 1 | Bốn quy ước | Có | `input()`/`output()` dạng hàm; `input.required` chỉ cho `activeRoute`; tên trung tính nghiệp vụ; không `ViewChild` — trạng thái chung qua `CoreShellState` |
| 2 | Điểm mở rộng | Có | Sáu khe chiếu `[coreTopbarStart]`, `[coreTopbarCenter]`, `[coreTopbarEnd]`, `[coreSidenavTop]`, `[coreSidenavFooter]`, `[coreShellBanner]` và nội dung mặc định; khối `loading`/`error`/`empty` của dải do component vẽ, chữ qua khoá dịch |
| 3 | `ControlValueAccessor` | Không áp dụng | Khung, không phải control form |
| 4 | `input()`, `model()`, `output()` | Có | `collapsed` là `model()` — trạng thái hai chiều duy nhất; dải phủ ở `CoreShellState` |
| 5 | Chuỗi qua khoá dịch | Có | Mục *Khoá i18n* |
| 6 | Token tầng component | Có | `--core-app-shell-*`, `--core-sidenav-*`, `--core-topbar-*` — mục *Token dùng* |
| 7 | Harness | Có ở spec; chưa có ở mã | Mục *Harness* — mã riêng của lô 2 chưa mang harness nào |
| 8 | API công khai ổn định | Có | Thêm `CoreBrand` và `CoreBranding.logoUrl` (tuỳ chọn) là thêm, không phá vỡ. Phá vỡ đã ghi *Dự án phải làm gì* trong `CHANGELOG.md` khi mã về: bỏ khe `[appSidenavHeader]`, input `collapsible`, thành viên `CoreShellState.pageHeader`; mục `danger` của `accountItems` thành nút chân |

Bảng chi tiết:

| Lớp | Selector / chỗ dùng | Vai |
| --- | --- | --- |
| `CoreAppShell` | `core-app-shell` | Khung: lưới thanh đầu + dải + vùng nội dung, liên kết bỏ qua, dải phủ, `<main>`. Cấp `CoreShellState` |
| `CoreTopbar` | `core-topbar` | Thanh đầu: ☰, ba khe, nút theme, nút tài khoản, menu tài khoản |
| `CoreSidenav` | `core-sidenav` | Dải điều hướng |
| `CoreBrand` | `core-brand` | Ô logo + tên ứng dụng + dòng phụ đơn vị, nằm trong khe `[coreTopbarStart]` — mục *Thương hiệu* |
| `CoreShellState` | cấp bởi `CoreAppShell` | `mobile` (dưới 600px), `mobileOpen`, `collapsed` (chỉ đọc — ☰ đọc để đặt nhãn), `activeRoute` (signal chỉ đọc), `navId`, `toggle(trigger?)`, `close()`, `returnFocus`. `pageHeader` đã gỡ khỏi mã — *Cần chốt* 6 |
| `coreShellStateOf` | hàm | `(el: Element) => CoreShellState \| null` — khung gần nhất **theo DOM** chứa `el` |
| `CoreNavItem` | kiểu | Mục điều hướng — định nghĩa ở [`../../quy-uoc/fe-ui-conventions.md`](../../quy-uoc/fe-ui-conventions.md) §9 |

**Tên.** Selector `core-app-shell`, `core-topbar`, `core-sidenav`, lớp `CoreShellState`, hàm `coreShellStateOf` giữ qua lượt viết lại hình thức ([ADR-0143](../../adr/0143-nguon-hinh-thuc-ios-don-gian-tu-dung-tren-token-va-cdk-bo-fiori-nxt-ha-co-tep-sinh-go-cong-cu-chep-mat-do-gon-menu-thu-hep.md) quyết định 12). `ShellComponent` của `platform/shell` giữ selector `app-shell`.

### `CoreAppShell`

| Tên | Chiều | Kiểu | Mặc định | Ghi chú |
| --- | --- | --- | --- | --- |
| `scroll` | `input` | `'container' \| 'page'` | `'container'` | Mục *Biến thể*. `<main>` đăng ký `cdkScrollable` ở cả hai giá trị — chiến lược cuộn `close` của `Tooltip`, `Menu` chỉ theo dõi vùng cuộn đã đăng ký |
| `activeRoute` | `input.required` | `string` | — | Tuyến hiện tại, đã bỏ gốc. Truyền vào thay vì tự đọc `Router`: giữ component **dumb** (F11). Đổi giá trị là tín hiệu "đổi tuyến" đóng dải phủ |

Chữ liên kết bỏ qua lấy từ khoá `khung.boQuaNoiDung`. Nội dung chiếu: `core-topbar`, `[coreShellBanner]`, `core-sidenav`, mặc định (vùng nội dung). Không output.

**Khe `[coreShellBanner]`** 🚧 *(đọc mã 2026-11-18, chưa chạy test)*: dải thông báo của **cả khung**, không của một màn — hàng riêng dưới thanh đầu, trên hàng (dải điều hướng | vùng nội dung), đứng yên ngoài `<main>` nên không cuộn theo vùng nội dung; trống thì ẩn hàng, không chiếm chỗ. Nơi dùng đổ một phần tử mang thuộc tính `coreShellBanner` vào khe — khung của sản phẩm dùng cho dải "Đang làm việc trong đơn vị" ([`../Screens/00-khung-ung-dung.md`](../Screens/00-khung-ung-dung.md)). Neo: `shared/components/app-shell/app-shell.component.html`, chuỗi `<ng-content select="[coreShellBanner]" />`; `app-shell.component.scss`, chuỗi `.core-app-shell__dai:empty`; ca `app-shell.khe-dai.spec.ts`, chuỗi `không có dải: hàng của khe không chiếm chỗ`; nơi dùng `platform/shell/shell.component.html`, chuỗi `coreShellBanner class="dai-lam-viec"`. Khe không có input, output; với `scroll="page"` khe nằm trong luồng tài liệu (khung của sản phẩm dùng `container`).

### `CoreTopbar`

| Tên | Chiều | Kiểu | Mặc định | Ghi chú |
| --- | --- | --- | --- | --- |
| `user` | `input` | `TopbarUser \| null` — `{ fullName: string; userName: string; email: string \| null }` | `null` | `platform/shell` lấy từ phản hồi phiên ([`auth.md`](../../contracts/auth.md) §5). Trong khung `user` không bao giờ `null`; `null` thì `Avatar` vẽ hình người trống |
| `tenantName` | `input` | `string` | `''` | Tên đơn vị của phiên — **chỉ để hiển thị**: đầu menu tài khoản và `aria-label` của nút tài khoản |
| `accountItems` | `input` | `ReadonlyArray<AccountMenuItem>` | `[]` | `{ key: string; label: string; icon?: CoreIconName; danger?: boolean }`; `label` đã dịch. Mục `danger` thành **nút chân** của menu tài khoản (tối đa một; nhiều hơn thì chỉ mục đầu, bản dev cảnh báo); mục còn lại thành danh sách. Không khai cứng danh sách |
| `theme` | `input` | `'light' \| 'dark' \| 'system'` | `'light'` | Giá trị đang áp: quyết icon nút theme và mục `aria-checked` |
| `languages` | `input` | `ReadonlyArray<LanguageOption>` | `[]` | Dưới hai mục thì menu **không có** mục "Ngôn ngữ" |
| `currentLanguage` · `pendingLanguage` | `input` | `string \| null` | `null` | Mã ngôn ngữ đang áp · đang tải gói dịch |
| `accountItemSelected` | `output` | `string` | — | `key` của mục trong danh sách hay của nút chân. Không phát cho mục "Ngôn ngữ" |
| `themeChangeRequested` | `output` | `'light' \| 'dark' \| 'system'` | — | Giá trị người dùng **chọn**; không phát khi chọn lại giá trị đang áp |
| `languageChangeRequested` | `output` | `string` | — | Mã ngôn ngữ chọn trong lớp nổi mở từ mục "Ngôn ngữ" |

🚧 **Mã hôm nay khác bảng trên:** `CoreTopbar` không có input, output nào — chỉ nút ☰ và ba khe; nút theme, nút tài khoản, menu tài khoản, danh sách ngôn ngữ cùng chín input, output của bảng trên nằm ở `app-thanh-tai-khoan` của `platform/shell`, đổ vào khe `[coreTopbarEnd]` (`src/FE/src/app/platform/shell/thanh-tai-khoan/thanh-tai-khoan.component.ts`, chuỗi `readonly accountItems = input<readonly AccountMenuItem[]>([]);`) — *Cần chốt* 6.

Nội dung chiếu: `[coreTopbarStart]` (thương hiệu do `platform/shell` đổ vào), `[coreTopbarCenter]` (ô tìm toàn cục — hôm nay không màn nào dùng), `[coreTopbarEnd]` (hành động toàn cục của một dự án — trợ giúp, thông báo; đứng **trước** nút theme, mỗi nút cỡ `--core-topbar-action-size`).

**Mục "Ngôn ngữ" — giữ đúng hợp đồng.** `CoreTopbar` tự thêm mục này vào cuối danh sách của menu tài khoản khi `languages` có từ hai mục, icon `world`, khoá chữ `chung.ngonNgu`; chọn mục không phát `accountItemSelected` mà đóng menu tài khoản rồi mở lớp nổi chọn ngôn ngữ neo vào **cùng** nút tài khoản. Người dùng chọn một ngôn ngữ → phát `languageChangeRequested`; `platform/shell` tải gói dịch rồi truyền `currentLanguage` mới xuống. Hình dạng lớp nổi chọn ngôn ngữ: *Cần chốt* 3. Hôm nay `CORE_I18N.languages` có một mục nên mục chưa hiện ở màn nào.

### `CoreBrand`

| Tên | Chiều | Kiểu | Mặc định | Ghi chú |
| --- | --- | --- | --- | --- |
| `name` | `input.required` | `string` | — | Tên sản phẩm — chữ đậm; tên truy cập của liên kết bọc nó. `platform/shell` đọc từ `CORE_BRANDING` rồi truyền xuống (F11) |
| `shortName` | `input.required` | `string` | — | Chữ viết tắt trong ô vuông khi không có `logoUrl`; dài hơn ô thì cắt |
| `subtitle` | `input` | `string \| null` | `null` | Dòng phụ nhỏ bên dưới tên — tên đơn vị của phiên; rỗng thì không vẽ |
| `logoUrl` | `input` | `string \| null` | `null` | Ảnh logo (SVG, PNG) thay ô chữ — ảnh vừa khít ô, `object-fit: contain`, `alt=""`. Dự án khai ở `CoreBranding.logoUrl`; Core không có logo mặc định |

Không output. Dải icon đọc từ `CoreShellState.rail()` (nhận qua `inject(CoreShellState, { optional: true })`, cùng cách `CoreTopbar`): đứng ngoài khung thì luôn đủ chữ.

### `CoreSidenav`

| Tên | Chiều | Kiểu | Mặc định | Ghi chú |
| --- | --- | --- | --- | --- |
| `items` | `input` | `ReadonlyArray<CoreNavItem>` | `[]` | Cây tối đa hai cấp. Mặc định rỗng: khung dựng ngay khi menu còn tải, `state` nói vì sao rỗng |
| `state` | `input` | `'idle' \| 'loading' \| 'error' \| 'empty'` | `'idle'` | Chữ của `error`, `empty` từ khoá `khung.dieuHuong.loiTai`, `khung.dieuHuong.trong`; nút từ `chung.thuLai` |
| `activeRoute` | `input` | `string \| null` | `null` | Tuyến hiện tại. Dải dùng `activeRoute()`, rồi `CoreShellState.activeRoute()`, rồi chuỗi rỗng |
| `collapsed` | `model` | `boolean` | `false` | Dải icon, hai chiều `[(collapsed)]`; nút ☰ của thanh đầu đổi nó qua `CoreShellState`; bị bỏ qua dưới 600px |
| `label` | `input` | `string \| null` | `null` | Tên landmark `<nav>`; `null` dùng khoá `khung.dieuHuong.nhan` |
| `retry` | `output` | `void` | — | Nút "Thử lại" ở `state="error"` |

🚧 **Mã hôm nay khác bảng trên:** `CoreSidenav` không có input `state`, output `retry` — `platform/shell` vẽ ba trạng thái tải, lỗi, rỗng vào khe `[coreSidenavTop]` (`src/FE/src/app/platform/shell/shell.component.html`, chuỗi `@switch (menu.state())`) — *Cần chốt* 6. Input `collapsible` bỏ: dải không còn nút thu gọn riêng. Nội dung chiếu: `[coreSidenavTop]` (hôm nay không màn nào dùng), `[coreSidenavFooter]` (chân dải — `Footer` biến thể `sidebar`). Khe `[appSidenavHeader]` bỏ — thương hiệu lên thanh đầu.

**`CoreNavItem`:** kiểu khai ở [`../../quy-uoc/fe-ui-conventions.md`](../../quy-uoc/fe-ui-conventions.md) §9, mục *Kiểu của khung ứng dụng* — tệp này không chép lại. Điều dải làm với các trường: `label` luôn là chuỗi đã dịch, 🛑 dải không nhận khoá dịch; mục điều hướng **luôn có icon** (người dùng chốt 2026-11-11) — việc bù icon mặc định khi máy chủ trả `null` thuộc `platform/shell` qua `toMenuIconName` ([`../Icons.md`](../Icons.md) §5.3, §5.7); ở dải icon, nhóm không có icon dùng cùng icon mặc định; `heading` thành nhóm mở/đóng (hành vi 12); `badge` chỉ cho việc cần xử lý và Core không truyền; `disabled` theo hàng `disabled` của bảng trạng thái.

### Khung do `platform/shell` dựng

`platform/shell` là tầng **smart** — inject phiên và menu rồi truyền xuống:

```text
<core-app-shell [activeRoute]="activeRoute()">
  <core-topbar [user] [tenantName] [accountItems] [theme] (accountItemSelected) (themeChangeRequested)>
    <a coreTopbarStart …><core-brand [name] [shortName] [logoUrl] [subtitle]="tenantName" /></a>
  </app-topbar>
  <core-sidenav [items]="navItems()" [state]="menu.state()" [(collapsed)]="thuGon" (retry)="thuLaiTaiMenu()">
    <core-footer coreSidenavFooter variant="sidebar" size="sm" … />
  </app-sidenav>
  <router-outlet />
</app-app-shell>
```

Một vùng `role="status"` `aria-live="polite"` ẩn thị giác nằm ở `platform/shell` — dùng chung cho đổi theme (và đổi ngôn ngữ khi dựng).

### Khoá i18n

| Khoá | Câu | Chỗ dùng | Nguồn |
| --- | --- | --- | --- |
| `khung.boQuaNoiDung` | Bỏ qua tới nội dung chính | Liên kết bỏ qua | có sẵn |
| `khung.dieuHuong.nhan` | Điều hướng chính | `aria-label` của `<nav>` và của cây | có sẵn |
| `khung.dieuHuong.loiTai` · `.trong` | Không tải được menu. · Tài khoản chưa được cấp chức năng nào. Liên hệ quản trị viên của đơn vị. | `state` `error` · `empty` | có sẵn |
| `chung.thuLai` | Thử lại | Nút của `state="error"` | có sẵn |
| `khung.dieuHuong.thuGon` · `.moRong` | Thu gọn điều hướng · Mở rộng điều hướng | Nút ☰ từ 600px | có sẵn |
| `khung.dieuHuong.moDrawer` · `.dongDrawer` | Mở menu điều hướng · Đóng menu điều hướng | Nút ☰ dưới 600px | có sẵn |
| `khung.theme.nhan` · `.sang` · `.toi` · `.theoHeThong` | Giao diện · Sáng · Tối · Theo hệ điều hành | Nút và menu theme | có sẵn |
| `khung.taiKhoan.moMenu` | Tài khoản {{hoTen}}, đơn vị {{tenDonVi}} | `aria-label` nút tài khoản, tên lớp nổi | có sẵn |
| `chung.ngonNgu` | Ngôn ngữ | Mục "Ngôn ngữ" | có sẵn |
| `chung.dangTai` | Đang tải… | Chữ ẩn của `state="loading"` | có sẵn |

Khoá `khung.dieuHuong.tenDrawer` bỏ: dải phủ không còn là hộp thoại có tên. Câu đọc lên sau khi đổi theme, đổi ngôn ngữ thuộc vùng `aria-live` của `platform/shell`.

### Harness

🚧 **Chưa có ở mã** (đọc 2026-11-12: `grep -rln AppShellHarness src/FE/src/app` không in tệp nào) — mã riêng của lô 2 chưa mang harness. Nợ `frontend-expert`.

| Lớp | `hostSelector` | Thành viên |
| --- | --- | --- |
| `AppShellHarness` | `core-app-shell` | `isMobile()`, `isOverlayOpen()`; `skipToMain()`; `getMain()`; `getSidenav()`, `getTopbar()` |
| `SidenavHarness` | `core-sidenav` | `getItems()`, `getItem({ label? })` trả `{ isCurrent(), isDisabled(), isExpanded(), click() }`; `isCollapsed()`; `getState()`; `clickRetry()` |
| `TopbarHarness` | `core-topbar` | `toggleNavigation()`; `openAccountMenu()` trả `{ getItems(), getSignOut(), getHeader() }`; `openThemeMenu()`; `getThemeIcon()` |

## Ngoại lệ so với nguồn hình thức

Không có hàng đã chốt. Chuẩn đo là `sidebars`, `toolbars` và `layout` đã dịch ([`../DESIGN.md`](../DESIGN.md) §1.2, hàng 15–20, 62–64).

- **Đã có hàng `luật web`, không lặp:** nút theme mở menu Sáng · Tối · Theo hệ điều hành, trong khi `dark-mode` khuyên tránh bộ chọn giao diện riêng của ứng dụng (hàng 15, LW5); thanh đầu và dải nền đặc, tách bằng vạch hairline, không vật liệu kính (hàng 16, LW11); dải phủ dưới 600px theo điểm ngắt có tên (hàng 17, LW6).
- **Theo bảng dịch, không phải ngoại lệ:** cây tối đa hai cấp, nhóm mở bằng mũi tên, nút ☰ thu hẹp dải (hàng 62); tự thu hẹp dưới `$bp-nav` (hàng 63); chân dải chỉ mang thông tin phụ (hàng 20); tiêu đề trang không lên thanh đầu, thanh đầu chỉ mang tên ứng dụng làm thương hiệu, không làm tiêu đề (hàng 19); icon mục đang chọn màu nhấn, icon mục **không** chọn xám trung tính `--core-color-icon-subtle` — `sidebars` cho phép màu cố định khi có mục đích rõ, ở đây là để màu nhấn chỉ nói *đang chọn* (hàng 64, người dùng chốt 2026-11-17; mục *Trạng thái*, dòng `default`).
- **Bảy hàng cũ đã gỡ** vì chúng đo khác bản xem trước, không đo khác HIG, và ba trang trên không nói gì về chúng: liên kết bỏ qua, chân dải ngoài `<nav>` (`tro-nang`, giữ ở mục *Accessibility*); ba trạng thái tải, lỗi, rỗng của dải (`nghiep-vu`, giữ ở mục *Trạng thái*); menu tài khoản và mục "Ngôn ngữ" (`nghiep-vu`, giữ ở mục *Menu tài khoản*); màu avatar ở nút tài khoản (hình do [`Avatar.md`](./Avatar.md) quyết); nút theme và dải phủ nay thuộc hàng `luật web` ở trên.

## Ổn định bố cục, hiệu năng

Thanh đầu cao cố định `--core-layout-header-height` ở mọi trạng thái; dải có bề rộng cố định trong từng chế độ (`--core-layout-sidebar-width`, `--core-layout-sidebar-width-collapsed`). Trạng thái tải, lỗi, rỗng của dải đổi nội dung trong cùng khung, không đổi bề rộng; flyout, tooltip, menu tài khoản là lớp nổi, không chiếm chỗ; có hay không chân dải chỉ đổi chiều cao của chính chân, cột vẫn cao đúng khung ([`../DESIGN.md`](../DESIGN.md) §9.1). Chuyển giữa dải đầy đủ và dải icon đổi bề rộng vùng nội dung tức thì — do người dùng bấm hay do cửa sổ đổi, không do trạng thái dữ liệu. Tuân luật CSS của [ADR-0146](../../adr/0146-ngan-sach-hieu-nang-fe-co-trang-toi-da-100-dom-luoi-3000-do-cpu-4x-tren-may-dev-cam-backdrop-filter-bong-hai-lop.md): không `backdrop-filter`, flyout và menu một bóng `--core-elevation-pop` (≤ 2 lớp), chuyển động chỉ `transform`, `opacity`. Ngân sách DOM: không áp dụng — cây menu có ít mục.

## Danh sách hành vi của bản cũ và phân loại

[ADR-0131](../../adr/0131-thay-primeng-bang-component-tu-so-huu-theo-nxt-design-go-primeng-trong-lo-dau-roi-thay-tai-cho-trong-shared-components.md) quyết định 17, [ADR-0141](../../adr/0141-phong-72-tam-hoan-vi-giay-phep-giu-plus-jakarta-sap-icons-ve-bang-svg-v5-tam-lech-lon-fiori-nguoi-dung-duyet.md) quyết định 42, [`../../wiki-core/fe/05-component-library.md`](../../wiki-core/fe/05-component-library.md) §11.2. Nguồn: spec `Sidebar`, `Topbar` cũ, [`../Screens/00-khung-ung-dung.md`](../Screens/00-khung-ung-dung.md), unit test của hai lớp cũ và của `platform/shell`, lưới `e2e/`, luồng [`P3`](../../luong/P3-menu-theo-quyen.md), [`D6`](../../luong/D6-dang-xuat.md).

Viết tắt tệp ca, đường dẫn tính từ `src/FE/`: **[SH]** = `src/app/platform/shell/shell.component.spec.ts`; **[SHI]** = `src/app/platform/shell/shell.giu-hanh-vi-icon.spec.ts`; **[SB]** = `src/app/shared/components/sidebar/sidebar.component.spec.ts`; **[TB]** = `src/app/shared/components/topbar/topbar.component.spec.ts`; **[TBM]** = `src/app/shared/components/topbar/topbar.giu-hanh-vi-menu.spec.ts`; **[MM]** = `src/app/core/menu/menu.mapper.spec.ts`; **[ELN]** = `e2e/giu-hanh-vi/lop-noi-menu-tooltip.spec.ts`; **[E04]** = `e2e/man/04-trang-chu.spec.ts`.

Mục *bỏ có chủ đích* đổi giao diện, hành vi hiển thị, khoá dịch — không đổi nghiệp vụ. Không mục nào đổi luật nghiệp vụ — menu theo quyền, hồ sơ, đăng xuất, phiên hết hạn. 🛑 **Ca ghim hành vi nghiệp vụ không xoá** (ADR-0141 quyết định 42): lượt đổi giao diện chỉ đổi bộ chọn và phép đo hình thức, không đổi giá trị mong đợi của khẳng định nghiệp vụ. Cột *Phân loại* ghi kết quả sau lượt đổi giao diện.

| # | Hành vi của bản cũ | Phân loại | Ca đang ghim |
| --- | --- | --- | --- |
| 1 | Menu do **máy chủ lọc theo quyền**; FE nạp **một lần** lúc khung dựng sau `authGuard`; hiển thị đúng thứ tự mảng nhận được; menu **là hiển thị, không phải hàng rào** | **nơi dùng tự lo** — `platform/shell` nối `MenuStore`; `core/menu/menu.mapper.ts` dựng cây ([`meta-menu.md`](../../contracts/meta-menu.md) §1.4, [`P3`](../../luong/P3-menu-theo-quyen.md)) | [MM] `GIỮ NGUYÊN thứ tự máy chủ trả, KHÔNG tự sắp theo displayOrder (meta-menu.md §1)`; `dựng đúng cây hai cấp từ danh sách phẳng` |
| 2 | Nhóm không còn mục con thì ẩn; nhóm có đúng một con thì hiện; cả cây rỗng thì `state` là `empty` | **nơi dùng tự lo** — mapper | [MM] `không quyền nào trong nhóm "Quản trị" → không có nhãn nhóm…`; `một quyền trong nhóm → nhóm hiện với đúng một mục…` |
| 3 | Mục không có quyền **ẩn hẳn**, không làm mờ | **giữ** | *chưa có ca* |
| 4 | Tên icon từ máy chủ đi qua hàm kiểm tên; mục có tên hợp lệ ra đúng một phần tử icon; tên lạ không icon (bản dev cảnh báo); `null` hay rỗng ra icon mặc định; icon trang trí — tên truy cập là nhãn | **nơi dùng tự lo** — `toMenuIconName`; **giữ**. Icon mặc định `point` → `record`, tên Tabler → tên ổn định ([`../Icons.md`](../Icons.md) §5.3) — đổi giá trị dữ liệu giả của ca, không đổi khẳng định *đúng một phần tử icon* | [SH] `icon menu từ máy chủ có hay không có tiền tố \`pi-\` đều ra đúng một lớp icon ở Sidebar`; [SHI] `mục gốc có tên icon → đúng một phần tử icon trang trí; mục icon null → cũng đúng một, là icon mặc định`; `icon chỉ là trang trí: tên truy cập của mục menu là nhãn…`; `số mục có phần tử icon bằng số mục máy chủ trả tên hợp lệ…` |
| 5 | `label` là chuỗi **đã dịch**; bảng dịch về muộn thì cây dựng lại nhãn mới | **giữ** | [SH] `nút tài khoản và nhãn menu đổi sang câu đã dịch khi bảng dịch về` |
| 6 | Tải menu hỏng → `state` `error` kèm "Thử lại"; bấm thì tải lại; lỗi kèm `traceId` do lớp lỗi xuyên suốt | **giữ** — `state="error"`, `retry`; kênh của lớp lỗi xuyên suốt đổi theo Q3 ([`Toast.md`](./Toast.md)) — nội dung, `traceId` giữ | [SH] `menu lỗi 500 → Sidebar ở trạng thái error, bấm Thử lại thì tải lại menu; toast kèm traceId` — phép đo kênh đổi theo Q3, khẳng định *có traceId* giữ. [E04] `khung lỗi tải menu` |
| 7 | Menu rỗng → `state` `empty`; hồ sơ và đăng xuất vẫn dùng được | **giữ** | [E04] `khung menu rỗng` |
| 8 | Đang tải menu → khung dựng ngay; thanh trên và `main` không chờ | **giữ** `state="loading"` với `Skeleton` | [E04] `khung đang tải menu` |
| 9 | Đúng **một** mục `aria-current="page"`; khớp tiền tố theo ranh giới đoạn cho mục lá | **giữ** — hành vi 8 | [SB] `mục lá (không children) vẫn khớp tiền tố — active khi đang ở một tuyến con của nó` |
| 10 | Mục cha có **cả** `route` và `children` điều hướng được | **bỏ có chủ đích** — mục có `children` mở/đóng, không điều hướng (hợp đồng `route: null`) | [SB] các ca *cha có cả route và children* — ca của lớp cũ, xoá cùng lớp; đổi thành "mục có `children` không có `aria-current`" |
| 11 | Mục cấp một "Đơn vị" chỉ ở đơn vị hệ thống, đứng cuối cây — đến từ dữ liệu; khung không rẽ nhánh theo cờ | **nơi dùng tự lo** — dữ liệu seed ([ADR-0122](../../adr/0122-don-vi-he-thong-duoc-seed-mot-muc-menu-toi-he-thong-don-vi-moi-tai-khoan-cua-no-mang-co-van-hanh.md)) | ca mức màn — [`../Screens/00-khung-ung-dung.md`](../Screens/00-khung-ung-dung.md) |
| 12 | Chân dải `Footer` `sidebar` ở **đáy dải, ngoài `<nav>`**; không `Footer` sau `main`; ở dải icon không vẽ | **giữ**; dưới 600px ở cuối dải phủ | [SH] `Footer ở đáy Sidebar (biến thể sidebar, ngoài <nav>); không còn Footer sau main` |
| 13 | Liên kết "Bỏ qua tới nội dung chính" đứng đầu DOM, đích là `<main>` | **giữ** — ngoại lệ trợ năng Q6 | *chưa có ca* |
| 14 | Khung cao đúng `100dvh`; `main` là vùng cuộn dọc duy nhất; không trần bề rộng; màn danh sách lấp đúng chiều cao `main` | **giữ** | [E04] các ca `đúng một h1`; ca bố cục danh sách ở `e2e/man/ca-khoi-danh-sach.ts` |
| 15 | Vùng cuộn `main` đăng ký `cdkScrollable` để lớp nổi đóng khi cuộn | **giữ** | [ELN] `menu hàng — cuộn vùng cuộn khi menu đang mở: đóng hẳn hoặc vẫn sát nút, không mồ côi` |
| 16 | Thanh trên không mang tiêu đề trang; `<h1>` duy nhất là của `PageHeader` | **giữ** — tuyệt đối: `placement="topbar"` bỏ | [TB] `không có input \`title\` — Topbar không mang tiêu đề trang`; [SH] ca `Topbar không mang tiêu đề trang` |
| 17 | Bóng thanh trên khi `main` đã cuộn | **bỏ có chủ đích** — thanh đầu tách bằng vạch hairline, không bóng | [TB] `\`scrolled\` bật lớp bóng` — xoá cùng lớp cũ |
| 18 | Khu tài khoản là **một nút** mở lớp nổi; `aria-haspopup`, `aria-expanded` đúng; nhãn đọc ghép họ tên và đơn vị | **giữ** nút một, nhãn ghép; nút chỉ có `Avatar`; tên và đơn vị ở đầu menu tài khoản | [TB] `đúng MỘT nút: avatar + tên + tên đơn vị; không còn nút mục inline` — đổi phép đo theo DOM mới; `aria-haspopup="menu", aria-expanded phản ánh menu, nhãn đọc lên theo khoá khung.taiKhoan.moMenu` — giá trị `aria-haspopup` đổi theo vai lớp nổi |
| 19 | Menu tài khoản: Hồ sơ, rồi Đăng xuất ở **cuối** dù dữ liệu xếp nó trước; chọn mục → phát khoá, đóng, focus về nút | **giữ** — Đăng xuất là nút chân, luôn cuối | [TBM] `mục "Đăng xuất" (danger) có trong dữ liệu ĐẦU danh sách → menu dồn xuống CUỐI sau một vạch ngăn` — khẳng định *cuối* giữ, phép đo *vạch ngăn* đổi thành *nút chân*; `bấm một mục → phát menuItemSelected với khoá của mục, menu đóng, focus về nút tài khoản`; `bấm mục danger "Đăng xuất" → phát menuItemSelected("dang-xuat")`; `bấm ra ngoài menu → menu đóng và nút tài khoản trả aria-expanded=false`. [TB] `Escape đóng menu và trả focus về nút`. [ELN] `menu tài khoản của Topbar: mở xong còn mở, nằm trong khung nhìn, sát nút tài khoản` |
| 20 | Hồ sơ → `/ho-so`; Đăng xuất: hỏi trước nếu còn thay đổi chưa lưu, rồi luồng D6; hỏng thì ở lại màn và hỏi lại được | **nơi dùng tự lo** ([`D6`](../../luong/D6-dang-xuat.md)) | [SH] `đăng ký thay đổi chưa lưu còn sống, không điều hướng; bấm đăng xuất lại thì HỎI lại` |
| 21 | Không có mục "Đổi mật khẩu" trong menu | **nơi dùng tự lo** | *chưa có ca* |
| 22 | Nút theme: icon theo giá trị đang áp; là nút mở menu, **không** `aria-pressed`; tên truy cập không đổi theo icon | **giữ**; icon `light-mode` · `dark-mode` · `sys-monitor` | [TB] `là nút mở menu: aria-haspopup="menu", aria-expanded="false", KHÔNG aria-pressed`; `icon theo giá trị đang áp…` — đổi tên icon. [SHI] `nút chỉ có icon: tên truy cập ở aria-label không rỗng…`; `ba giá trị theme cho ba icon khác nhau, tên truy cập của nút không đổi theo icon` |
| 23 | Menu theme: ba mục `menuitemradio`; mục đang áp `aria-checked`, focus đứng sẵn; chọn giá trị khác → phát, đóng; chọn lại giá trị đang áp → không phát, đóng; `Escape` đóng | **giữ** — kể cả đóng sau `Space` | [TBM] khối «menu theme»; [TB] khối «Menu theme»; [ELN] `menu theme của Topbar: mở xong còn mở…` |
| 24 | Đổi theme gọi `ThemeService.setPreference`, đọc câu qua một vùng `role="status"` | **nơi dùng tự lo** | [SH] ba ca `"<theme>" → ThemeService.setPreference("<theme>") và vùng status đọc đúng câu` |
| 25 | Khổ hẹp dưới `$bp-xs`: nút theme dồn vào menu tài khoản | **bỏ có chủ đích** — nút theme ở mọi khổ | ca của lớp cũ, xoá cùng lớp |
| 26 | Điều hướng ở khổ hẹp: ☰ mở ngăn kéo | **giữ** chức năng; hình: ☰ ở mọi khổ, dưới 600px dải phủ, từ 600px ☰ thu gọn | *chưa có ca*. Ghi chú trong `e2e/man/03-ho-so-ca-nhan.spec.ts`, chuỗi `chưa thành drawer` — đổi theo dải phủ |
| 27 | Ghi nhớ trạng thái thu/mở theo máy | **nơi dùng tự lo** — `platform/shell/thu-gon-dai.ts` | `platform/shell/thu-gon-dai.spec.ts` (tệp có thật; chưa đối chiếu nội dung ca) |
| 28 | Mục "Ngôn ngữ" do thanh trên tự thêm khi `languages ≥ 2`; chọn → lớp nổi chọn ngôn ngữ neo vào cùng nút; phát `languageChangeRequested` | **giữ** hợp đồng; hình dạng lớp nổi chờ | *chưa có ca* |
| 29 | Không hộp cảnh báo sớm hết phiên ở v1 | **giữ** | *chưa có ca* ở mức khung |
| 30 | Tên đơn vị: chữ thuần, không heading, không bấm; rỗng thì không vẽ; `aria-label` ghép | **giữ** — đầu menu tài khoản, dòng phụ của thương hiệu, `aria-label` | [E04] `họ tên và tên đơn vị rất dài: đúng một h1` |
| 31 | Lỗi tải hồ sơ không chặn thanh trên | **bỏ có chủ đích** — `user` không bao giờ `null` trong khung | *chưa có ca* |
| 32 | Không `z-index` bằng số; lớp nổi mở từ khung nằm trên khung | **giữ** | `src/app/platform/shell/lop-chong.spec.ts` |
| 33 | Không animate `width` khi thu/mở dải | **bỏ có chủ đích** — bề rộng đổi tức thì ([`../DESIGN.md`](../DESIGN.md) §7) | *chưa có ca* |
| 34 | Mục đang chọn: nền, màu chữ ở **mọi** mục; `aria-current` | **đổi** — nền và chữ đậm hơn ở mọi cấp, bỏ vạch mép trái | *chưa có ca* hình thức; `aria-current` — hàng 9 |
| 35 | Flyout ở dải thu gọn liệt kê con bằng `<a routerLink>` thật, giữ `aria-current` | **giữ** | *chưa có ca* |

## Do / Don't

- ✅ Chỉ đặt hành động **cấp ứng dụng và tài khoản** vào thanh đầu; hành động của trang vào `PageHeader` hay hàng công cụ của khung bảng.
- ✅ Truyền `activeRoute` và chuỗi **đã dịch**; khung không tự đọc router hay dịch khoá.
- ✅ Mục điều hướng là `<a routerLink>` thật mang vai `treeitem`; đúng một mục `aria-current="page"`.
- ✅ Một nút ☰ cho mọi chiều; ☰ và avatar ở mọi khổ.
- ✅ Chân dải ngoài `<nav>`.
- ❌ Không dựng tay `<nav>`, `<header>`, `<main>` của khung trong `platform/shell` — F27.
- ❌ Không đưa tiêu đề trang lên thanh đầu.
- ❌ Không dùng `disabled` thay cho "không có quyền" — ẩn.
- ❌ Không để `CoreAppShell` tự gọi API, tự nghe `Router`, hay tự đọc `localStorage`.
- ❌ Không chặn thanh đầu khi menu hay hồ sơ lỗi: người dùng vẫn phải đăng xuất được.
- ❌ Không tô đỏ "Đăng xuất"; không ghi `z-index` bằng số.

## Cần chốt

| # | Câu hỏi | Ai trả lời được |
| --- | --- | --- |
| 1 | **Đã chốt (người dùng 2026-11-13):** số đo cục bộ dùng bậc khoảng cách có sẵn gần nhất, không thêm token mới | Đã trả lời |
| 2 | Giá trị thô không có token: `translateX` của dải phủ (hình học của chính khung), offset flyout trong TS. Hướng trượt vật lý — chỉ lộ ra khi hỗ trợ chiều chữ phải-sang-trái | `test-engineer` (bộ dò F71); `frontend-expert` |
| 3 | Hình dạng lớp nổi chọn ngôn ngữ: Bản xem trước không có. Chưa màn nào hiện vì v1 một ngôn ngữ | Người dùng, khi một bản cài có từ hai ngôn ngữ |
| 4 | Ô tìm toàn cục ở `[coreTopbarCenter]` — hôm nay không màn nào dùng và không hạ tầng tìm kiếm xuyên module | Dự án hạ nguồn đầu tiên có nhiều module |
| 5 | **Đã bỏ:** phương án menu tài khoản của nguồn cũ hết nguồn; nay là lớp nổi `core-popover` — mục *Menu tài khoản*. Hàng giữ để không đổi số thứ tự | Đã trả lời |
| 6 | Mã lô 2 khác spec ở ba chỗ, cùng một hướng — đẩy phần "của sản phẩm" ra `platform/shell`: **(a)** nút theme, nút tài khoản, menu tài khoản, danh sách ngôn ngữ ở `app-thanh-tai-khoan` của `platform/shell`, không trong `CoreTopbar`; **(b)** ba trạng thái tải, lỗi, rỗng của dải do `platform/shell` vẽ vào `[coreSidenavTop]`, `CoreSidenav` không có `state`, `retry`; **(c)** `CoreShellState.pageHeader` còn (hợp đồng mã sinh). Cộng hai chỗ nhỏ: menu tài khoản có dòng đầu "họ tên · đơn vị" và mục "Đăng xuất" tông `danger`, trong khi [`Menu.md`](./Menu.md) nói menu hàng không tiêu đề, không mục đỏ (menu tài khoản là `core-popover`, không qua `core-menu-list`); không harness. Lý do của spec cho (a), (b) — *mọi dự án đều cần, không để mỗi dự án dựng lại* — vẫn được giữ khi phần đó nằm ở `platform/shell`, vì `platform/` đi theo Core. **Khuyến nghị:** nhận (a), (b) theo mã — sửa mục *API dự kiến* về hai lớp `CoreTopbar`, `CoreSidenav` chỉ có khe, ghi hợp đồng của `app-thanh-tai-khoan` vào spec màn [`../Screens/00-khung-ung-dung.md`](../Screens/00-khung-ung-dung.md); nhận (c) — ghi `pageHeader` là thành viên giữ cho mã sinh; sửa mã ở hai chỗ nhỏ và viết harness | Người dùng hay kiến trúc sư — hình dạng thư viện; rồi `frontend-expert` |
| 7 | **Đã chốt (người dùng 2026-11-13):** bỏ menu tài khoản toàn màn dưới 600px; lớp nổi neo ở mọi khổ | Đã trả lời |
| 8 | **Đã chốt (người dùng 2026-11-13):** giữ một nút ☰ ở đầu thanh trên; bấm khi đang tự thu hẹp dưới 1100px chỉ đổi tạm, không ghi nhớ | Đã trả lời |
| 9 | **Đã xong (đọc mã 2026-11-16):** `$bp-nav` = 1100px đã vào `_spacing.scss`, mã dùng `TRUY_VAN_DUOI_BP_NAV`; `DESIGN.md` §6.3 đã ghi tên | Đã trả lời |

## Lịch sử quyết định

| Quyết định | Nội dung |
| --- | --- |
| Khuôn khung (2026-11-11, ADR-0140, người dùng duyệt) | Khung NXT — dải cao trọn khung, thanh trên trong cột phải, ngăn kéo modal dưới 1024px → ToolPage của Fiori — thanh đầu 52px phủ toàn bề rộng, dải 256/64 dưới nó, dưới 600px dải phủ. Vì sao: Fiori quyết hình thức và tương tác |
| Nút thu gọn (2026-11-11, người dùng chốt) | Nút riêng trong đầu dải → một nút ☰ ở thanh đầu cho mọi chiều. Vì sao: ToolPage |
| Mục chọn (2026-11-11, ADR-0140) | Vạch chỉ ở mục con → vạch ở mọi cấp, mục cao 32px cách 4px, bàn phím cây. Vì sao: `NavigationList` Horizon Compact |
| Tiêu đề trang (2026-11-11, ADR-0140) | `PageHeader` đặt được ở thanh trên → luôn ở đầu vùng nội dung, thanh đầu chỉ mang tên ứng dụng. Vì sao: Dynamic Page |
| Menu tài khoản (2026-11-11, ADR-0140) | Menu có nhãn đầu, mục đỏ cuối sau vạch ngăn → lớp nổi theo `ui5-user-menu`: đầu có avatar, danh sách, nút chân "Đăng xuất" không đỏ. Vì sao: chuẩn của UI5 Web Components Fiori cho thanh đầu; nghiệp vụ hai mục và vị trí cuối của Đăng xuất giữ |
| Tên token tầng component theo mã sinh (2026-11-11, phiên chính chốt theo uỷ quyền) | `--core-app-shell-sidenav-*`, `--core-app-shell-topbar-*` → `--core-sidenav-*`, `--core-topbar-*`. Vì sao: CSS chép từ NXT đọc tên NXT sau phép đổi tiền tố (ADR-0139 quyết định 3); đổi tên ở spec thay vì xin ngoại lệ mã — [`../DESIGN.md`](../DESIGN.md) §10 câu 28 |
| Mã riêng thay entry point (2026-11-12, phiên chính chốt theo uỷ quyền 2026-11-12) | Chép entry point `app-shell` của NXT rồi chỉnh bằng lớp `core.fiori` → mã riêng theo ToolPage; tên lớp `AppShellComponent`, `TopbarComponent`, `SidenavComponent`, `ShellState`, `shellStateOf`, `NavItem` → `CoreAppShell`, `CoreTopbar`, `CoreSidenav`, `CoreShellState`, `coreShellStateOf`, `CoreNavItem`. Vì sao: khung NXT khác ToolPage quá xa để chỉnh (ADR-0140 quyết định 28); tên giữ hợp đồng mà mã sinh gọi tới |
| Menu tài khoản (2026-11-12, phiên chính chốt theo uỷ quyền 2026-11-12) | Lớp nổi theo `ui5-user-menu` có đầu (avatar lớn, họ tên, đơn vị) và nút chân "Đăng xuất" → `Menu` theo `sap.m.Menu`: mục thường, "Ngôn ngữ", rồi "Đăng xuất" dồn cuối sau vạch ngăn; nút tài khoản `aria-haspopup="menu"`. Vì sao: bộ không có control `ui5-user-menu`; dùng lại `Menu` đã có, cùng bàn phím và nhịp lớp nổi neo |
| Nền mục dải khi rê (2026-11-12, phiên chính chốt theo uỷ quyền 2026-11-12) | "Nền chuyển theo nhịp của Horizon", không ghi số → `background-color` 0.3s `ease-in-out` đọc `--core-motion-duration-slow`; mục dải không thuộc luật "rê chuột đổi tức thì". Vì sao: số đo Horizon `NavigationList.less` § `@_sap_tnt_NavigationList_ItemTransition` — [`../DESIGN.md`](../DESIGN.md) §7 |
| Menu tài khoản (2026-11-12, phiên chính chốt theo uỷ quyền 2026-11-12 — **đảo** lời chốt cùng ngày ở hàng trên) | `Menu` theo `sap.m.Menu` → lớp nổi theo `ui5-user-menu`: đầu avatar `lg` + họ tên `<h2>` + đơn vị, danh sách `role="menu"`, chân "Đăng xuất" kiểu `ghost` không đỏ, `core-popover` với `aria-haspopup="dialog"`. Vì sao: ADR-0141 đã ghim `ui5-shellbar` của UI5 Web Components Fiori 2.28.1 làm chuẩn thanh đầu; `ui5-user-menu` là menu tài khoản đi cùng trong **cùng** gói ghim, còn OpenUI5 1.154 không có UserMenu. Còn lệch: bản toàn màn dưới 600px chưa có (*Cần chốt* 7). Mã đã làm đúng hướng này (`platform/shell/thanh-tai-khoan`) |
| Hình thức khung (2026-11-13, [ADR-0143](../../adr/0143-nguon-hinh-thuc-ios-don-gian-tu-dung-tren-token-va-cdk-bo-fiori-nxt-ha-co-tep-sinh-go-cong-cu-chep-mat-do-gon-menu-thu-hep.md), người dùng chốt) | Thanh đầu 52px, dải 256/64 theo ToolPage; nền mục chuyển 0.3s; vạch mép trái ở mọi cấp; mục một cỡ → thanh đầu `--core-layout-header-height` (42), dải `--core-layout-sidebar-width` (212) và `-collapsed` (56), bề rộng và nền mục đổi tức thì, mục chọn nền nhạt xanh không vạch, hai cỡ mục (cấp một, con), tự thu hẹp dưới 1100px không ghi lựa chọn. Dòng *Nguồn gốc*, *Mốc Fiori*, hai bảng *Ngoại lệ so với Fiori/NXT* → *Mốc nguồn*, *Ngoại lệ so với nguồn hình thức*. Vì sao: nguồn hình thức là ngôn ngữ iOS đơn giản; giá trị theo bản xem trước đã duyệt 2026-11-13; số đo cục bộ dùng bậc khoảng cách có sẵn (đệm thanh đầu `--core-space-inset-md`, khe `--core-space-gap-lg`, nút `--core-size-control-md`, đệm dọc vùng nội dung `--core-space-section-md`); bấm ☰ khi đang tự thu hẹp chỉ đổi tạm; bỏ menu tài khoản toàn màn |
| Mốc nguồn HIG, icon mục dải, đệm dưới (2026-11-17) | Dòng *Mốc nguồn* trỏ bản xem trước → HIG `sidebars`, `toolbars`, `layout`; bảy hàng ngoại lệ đo khác bản xem trước → gỡ, nội dung giữ ở thân spec. Icon mục không chọn chưa chốt (bảng dịch hàng 64, `DESIGN.md` §10 câu 3) → xám trung tính `--core-color-icon-subtle`, mục đang chọn màu nhấn — người dùng chốt. Đệm dọc vùng nội dung chỉ nêu một giá trị → nêu rõ cả trên lẫn dưới, khối cuối không chạm đáy khung nhìn. Vì sao: ADR-0153 quyết định 11, 12; kiểm HIG-web 2026-11-16 thấy khung lưới chạm đáy khung nhìn |
| Thương hiệu nổi bật (2026-11-17, người dùng chốt) | Thương hiệu là một dòng chữ hai tầng (tên ngắn đậm cạnh tên sản phẩm, tên đơn vị bên dưới), không logo → `core-brand`: ô logo 28px bo góc nền màu nhấn chữ viết tắt + tên đậm + tên đơn vị nhỏ; `CoreBranding.logoUrl` thay ô chữ; dải icon chỉ còn ô logo. Vì sao: người dùng tự kiểm màn `/quan-tri/nguoi-dung` và duyệt bản xem trước; token `--core-app-shell-brand-*` thay giá trị trần. Logo mặc định là chữ |
| 2026-11-18 (lượt dọn sau thi công) | Mục *API dự kiến* năm khe → sáu khe, thêm `[coreShellBanner]` (hàng riêng giữa thanh đầu và hàng dưới); đóng *Cần chốt* 7 của `00-khung-ung-dung.md` | Mã đã dựng khe này (đọc mã 2026-11-18) cho dải "Đang làm việc trong đơn vị"; spec mở rộng component có sẵn thay vì thêm component mới |
