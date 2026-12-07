---
kind: luat
scope: core
verified: chua-doi-chieu
---

# AppShell

🚧 **ĐÃ CHỐT — ĐANG THI CÔNG.** **Mã lô 2 đã về (đọc 2026-11-12):** thư mục `src/FE/src/app/shared/components/app-shell/` là **mã riêng** của CoreAndSkill, không chép entry point `app-shell` của NXT. Hình thức viết lại ngày 2026-11-13 theo [ADR-0143](../../adr/0143-nguon-hinh-thuc-ios-don-gian-tu-dung-tren-token-va-cdk-bo-fiori-nxt-ha-co-tep-sinh-go-cong-cu-chep-mat-do-gon-menu-thu-hep.md) (thanh đầu, dải mở và thu hẹp theo mật độ gọn, tự thu hẹp dưới 1100px) và bảng token của [`../DESIGN.md`](../DESIGN.md); **mã lô 1 (khung) đã về theo hình thức này (đọc 2026-11-16)**: thanh đầu vạch hairline, token mật độ gọn, nền mục rê tức thì, dải tự thu hẹp dưới 1100px; còn nợ ở các hàng cuối bảng dưới. Bảng dưới khai từng khoản đã mở mã ra đọc; cột *Sẽ thành* là chỗ mã chưa khớp spec (— là khớp). Mục không có tên trong bảng chưa ai đối chiếu. Spec `Sidebar`, `Topbar` đã rút; bảng hành vi cuối tệp vẫn là danh sách việc bản mới giữ. **Bộ Pastel (2026-11-23, [ADR-0170](../../adr/0170-nhanh-du-an-thay-navy-dong-bang-bo-pastel-hai-che-do-nen-chu-trang-6e4efb-nen-trang-co-trang-tri-thanh-ben-chuyen-sac-vien-thuoc-component-giu-api.md), chỉ trên nhánh dự án) đã vào mã (đọc 2026-11-23), chưa có ca đo hình mới:** thanh bên tối chuyển sắc ở cả hai theme, thanh đầu trong suốt có phần đầu liền màu với cột thanh bên, nền trang trí, mục đang chọn nền chủ đạo đặc — các hàng *Bộ Pastel* ở cuối bảng dưới. Khung không mang `backdrop-filter` ở đâu ([ADR-0171](../../adr/0171-nhanh-du-an-backdrop-filter-chi-o-core-card-tru-the-so-lieu-nen-dac-du-phong-do-cuon-tren-gpu-theo-adr-0146-va-thu-tay-khong-dat-thi-lui-cong-f79-chi-mien-card.md) quyết định 2). **Thẻ thanh đầu (người dùng duyệt bằng mắt 2026-11-23 một bản xem trước chụp từ màn thật, qua phiên chính) — mã chưa đổi:** phần thanh đầu bên phải cột thanh bên thành một thẻ chứa — từ 600px — hàng chính của đầu trang (nút quay lại, tiêu đề, thẻ trạng thái, mô tả, hành động), cùng nút giao diện, tài khoản; thanh đầu cao hơn — mục *Thẻ thanh đầu*, hàng *Thẻ thanh đầu* cuối bảng dưới. **Dải "Đang làm việc trong đơn vị" bỏ (người dùng chốt 2026-11-27, qua phiên chính):** nút "Thoát" chuyển lên thanh đầu, cạnh nút giao diện, do `platform/shell` đổ vào `[coreTopbarEnd]` — mục *Nền của khung* đoạn 4, hàng *Bộ Pastel — dải "Đang làm việc trong đơn vị"* của bảng dưới, [`../Screens/00-khung-ung-dung.md`](../Screens/00-khung-ung-dung.md); mã đã về (đọc mã 2026-11-27), khe `[coreShellBanner]` còn nhưng không ai đổ vào. Chỉ trên nhánh dự án; cơ chế ở [ADR-0172](../../adr/0172-nhanh-du-an-dau-trang-cap-mot-trong-khung-len-the-thanh-dau-bang-cach-doi-mot-view-core-page-header-giu-api-man-khong-sua.md).

Đối chiếu chỉ đọc mã ngày 2026-11-12, đường dẫn tính từ `src/FE/src/app/`:

| Khoản | Có thật hôm nay (neo bằng chuỗi) | Sẽ thành (— là khớp spec) |
| --- | --- | --- |
| Mã riêng, không chép entry point `app-shell` của NXT | `shared/components/app-shell/public-api.ts` § `export { CoreAppShell } from './app-shell.component';`, § `export { CoreShellState, coreShellStateOf } from './shell-state';`, § `export { CoreSidenav } from './sidenav.component';`, § `export { CoreTopbar } from './topbar.component';`, § `export type { CoreNavItem } from './nav-item';` | Không harness: `AppShellHarness`, `SidenavHarness`, `TopbarHarness` của mục *Harness* chưa có (`grep -rln AppShellHarness src/FE/src/app` không in tệp nào) |
| Bố cục: thanh đầu phủ toàn bề rộng | `shared/components/app-shell/app-shell.component.ts` § `thanh đầu phủ toàn bề rộng`; `shared/components/app-shell/topbar.component.html` § `<header class="core-topbar__bar">` | — |
| Ngưỡng 600px của dải phủ | `shared/components/app-shell/app-shell.component.ts` § `matchMedia(TRUY_VAN_DUOI_BP_SM)`; `core/theme/diem-ngat.ts` § `TRUY_VAN_DUOI_BP_SM = '(max-width: 599.98px)'` | — Giữ 600px; ngưỡng tự thu hẹp đã có — hàng *Tự thu hẹp dưới 1100px* |
| Một nút ☰ mọi khổ, icon `menu2`, `aria-expanded`, `aria-controls` | `shared/components/app-shell/topbar.component.html` § `<core-icon name="menu2" />`, § `[attr.aria-controls]="state.navId()"`; `shared/components/app-shell/topbar.component.ts` § `khung.dieuHuong.dongDrawer` | — |
| Dải phủ dưới 600px, `<main>` `inert`, không lớp mờ | `shared/components/app-shell/app-shell.component.html` § `[attr.inert]="dangPhu() ? '' : null"`; `shared/components/app-shell/app-shell.component.scss` § `dưới 600px: dải phủ toàn bề rộng hàng dưới thanh đầu` | — |
| Cây `tree`, dải icon `menubar` | `shared/components/app-shell/sidenav.component.html` § `role="menubar"`, § `role="menuitemradio"`; `shared/components/app-shell/sidenav.component.html` § `role="tree"` | Bàn phím của cây chưa đối chiếu với *Bản đồ phím* |
| Nền mục dải khi rê tức thì, không chuyển tiếp | `shared/components/app-shell/sidenav.component.scss` § `.core-sidenav__item:not(.is-disabled, .is-active, .has-active):hover`; tệp không còn `transition` (`grep -c transition` trên tệp in `0`) | 🚧 Đã chốt 2026-11-26 ([ADR-0173](../../adr/0173-nhanh-du-an-chuyen-dong-muc-ro-tran-350-ms-chieu-ra-theo-duong-dong-cua-cdk-chuyen-trang-view-transitions-goc-do-tren-gpu-vuot-ngan-sach-thi-giam-dung-cho.md), chỉ trên nhánh dự án): mục đổi nền theo hàng *Mục danh sách* của [`../DESIGN.md`](../DESIGN.md) §7 — `frontend-expert` |
| Thương hiệu ở thanh đầu | `platform/shell/shell.component.html` § `<a coreTopbarStart class="thuong-hieu"` | — |
| Logo công ty nổi bật: ô vuông bo góc nền màu chủ đạo chữ viết tắt, tên sản phẩm đậm, tên đơn vị nhỏ bên dưới; ảnh logo cấu hình được; dải icon chỉ còn ô logo (người dùng chốt 2026-11-17; mục *Thương hiệu*) | `shared/components/app-shell/brand.component.ts` § `selector: 'core-brand'`; `shared/components/app-shell/brand.component.html` § `core-brand__mark`; `shared/components/app-shell/_token.scss` § `$brand-mark-size: var(--core-app-shell-brand-mark-size`; `platform/shell/shell.component.html` § `<core-brand`; `core/config/core-branding.ts` § `readonly logoUrl?: string;`; `shared/components/app-shell/brand.component.ts` § `'[attr.data-compact]'`; ca `shared/components/app-shell/brand.component.spec.ts`, chuỗi `có logoUrl: ảnh thay ô chữ, alt rỗng` | Đã xem ảnh chụp 1440 và 390, sáng và tối (lượt 2026-11-17, ảnh không lưu trong git); chưa duyệt bằng mắt — người dùng |
| Tiêu đề trang ở thanh đầu — **đổi 2026-11-23**: thanh đầu mang tiêu đề trong thẻ (mục *Thẻ thanh đầu*) | Chưa: `shared/components/app-shell/topbar.component.ts` § `Không mang tiêu đề trang`; `CoreShellState` không có thành viên nào cho tiêu đề (`grep -c pageHeader` trên `shell-state.ts` in `0`, đọc lại 2026-11-23) | Từ 600px hàng chính của đầu trang hiện trong thẻ; cơ chế ADR-0172 quyết định 2, 3 — `frontend-expert` |
| Vùng nội dung: vùng chứa truy vấn `core-trang` | `shared/components/app-shell/app-shell.component.scss` § `container: core-trang / inline-size;` | Đệm ngang `--core-layout-page-padding-inline` ([`../DESIGN.md`](../DESIGN.md) §12.3) — chưa đối chiếu lại với mã |
| Đệm **dưới** của vùng nội dung (viết 2026-11-17) | Có (đọc mã 2026-11-17): `shared/components/page-header/src/page-header.scss` § `main > :has(> .core-page-header) {` mang `padding-block-end: var(--core-space-section-md);` — thêm sau lần đo 2026-11-16 thấy khung lưới màn Vai trò chạm đáy khung nhìn. Host hộp thoại rỗng trong cột flex: chưa đối chiếu | Đo lại ba màn danh sách; host hộp thoại rỗng không chiếm khe của cột flex — `test-engineer`, `frontend-expert` |
| Icon mục dải: mục không chọn xám trung tính, mục đang chọn màu chủ đạo (người dùng chốt 2026-11-17; bộ Pastel thay — hàng *Bộ Pastel — mục dải trên nền tối*) | Thay theo bộ Pastel (đọc mã 2026-11-23): `shared/components/app-shell/_token.scss` § `$item-icon: var(--core-sidenav-item-icon, var(--core-color-icon-on-sidebar));`, § `$item-active-icon: var(--core-sidenav-item-active-icon, var(--core-color-text-on-primary));` | — |
| Khu tài khoản: nút theme, nút tài khoản, danh sách ngôn ngữ | Ở khung của sản phẩm, không ở `core-topbar`: `platform/shell/thanh-tai-khoan/thanh-tai-khoan.component.ts` § `selector: 'app-thanh-tai-khoan'`, đổ vào khe `[coreTopbarEnd]` — `platform/shell/shell.component.html` § `<app-thanh-tai-khoan` | Spec đặt khu này **trong** `CoreTopbar` (mục *API dự kiến*; *Ngoại lệ so với NXT* hàng 15) — *Cần chốt* 6 |
| Nút theme cỡ nút hành động của thanh đầu | `platform/shell/thanh-tai-khoan/thanh-tai-khoan.component.scss` § `.thanh-tai-khoan__theme`, § `inline-size: tp.$topbar-action-size;` — partial `shared/components/app-shell/_token.scss` (`--core-topbar-action-size`) | — |
| Nút tài khoản chỉ `Avatar` cỡ mặc định, không chevron | `platform/shell/thanh-tai-khoan/thanh-tai-khoan.component.html` § `<core-avatar [name]="user()?.fullName ?? ''" />` | — |
| Menu tài khoản — lớp nổi `core-popover` | `platform/shell/thanh-tai-khoan/thanh-tai-khoan.component.html` § `[corePopoverTriggerFor]="menuTaiKhoan"`, § `class="menu-tai-khoan__dau"`, § `<h2 class="menu-tai-khoan__ten">`, § `cdkMenu class="menu-tai-khoan__ds"`, § `corePopoverFooter`; `thanh-tai-khoan.component.ts` § `protected readonly mucChan = computed(() => this.accountItems().filter((m) => m.danger));`; ca § `nút tài khoản mở lớp nổi kiểu hộp (aria-haspopup="dialog")` ở `thanh-tai-khoan.component.spec.ts` | Không có biến thể toàn màn dưới 600px (người dùng chốt 2026-11-13) |
| Ba trạng thái tải, lỗi, rỗng của dải | Do khung của sản phẩm vẽ vào khe `[coreSidenavTop]`: `platform/shell/shell.component.html` § `@switch (menu.state())`, § `<core-skeleton variant="text"`, § `khung.dieuHuong.loiTai`; `core-sidenav` không có input `state`, output `retry` | Spec đặt `state`, `retry` trên `CoreSidenav` — *Cần chốt* 6 |
| Ghi nhớ thu gọn theo máy | `platform/shell/thu-gon-dai.ts` § `sidenav.collapsed` | — |
| Icon mục menu `null` | `platform/shell/shell.component.ts` § `toMenuIconName(` | — |
| Số đo khung theo token mật độ gọn | `src/FE/src/styles/sinh-ngu-nghia.css`, chuỗi `--core-layout-header-height: var(--core-size-42);`, chuỗi `--core-layout-sidebar-width: var(--core-size-212);`, chuỗi `--core-layout-sidebar-width-collapsed: var(--core-size-56);` (đọc mã 2026-11-16); `shared/components/app-shell/topbar.component.scss` § `block-size: tp.$topbar-height;` | `--core-layout-header-height` → `--core-size-68` ở bảng token (2026-11-23): phát lại CSS sinh — `frontend-expert` (CSS token do bộ sinh phát, ADR-0144) |
| Thanh đầu không vạch dưới, không bóng (bộ Pastel; trước đó vạch hairline) | `shared/components/app-shell/topbar.component.scss` § `border-block-end: var(--core-border-width-default) solid tp.$topbar-border;` — bề dày giữ, màu `_token.scss` § `$topbar-border: var(--core-topbar-border, var(--core-color-bg-transparent));` (đọc mã 2026-11-23) | — |
| Nền thanh đầu `--core-color-bg-header` (thêm 2026-11-19, [ADR-0165](../../adr/0165-nhanh-du-an-dat-navy-dong-nen-vua-lam-mac-dinh-bang-token-core-them-token-nhan-va-phan-loai-cho-tag-badge-avatar-the-so-lieu-khong-gop-ve-main.md); bộ Pastel: trong suốt, ADR-0170) | `shared/components/app-shell/_token.scss` § `$topbar-bg: var(--core-topbar-bg, var(--core-color-bg-header));`; CSS sinh `src/FE/src/styles/sinh-ngu-nghia.css`, chuỗi `--core-color-bg-header: var(--core-color-transparent);` (đọc mã 2026-11-23) | Ca `app-shell.component.spec.ts` § `nền thanh đầu đọc --core-color-bg-header (đậm hơn bề mặt một bậc), không còn là bề mặt (ADR-0165)` còn đo theo ý "đậm hơn bề mặt" — đổi phép đo cho nền trong suốt — `test-engineer` |
| Bề rộng dải đổi tức thì, không hoạt cảnh | `shared/components/app-shell/sidenav.component.scss` không còn `transition` (`grep -c transition` trên tệp in `0`); chuyển động còn lại chỉ ở dải phủ — `shared/components/app-shell/app-shell.component.scss` § `transform var(--core-motion-duration-normal) var(--core-motion-ease-standard)`. Nhóm mở, đóng bằng `[hidden]`, mũi tên đổi giữa hai icon: `sidenav.component.html`, chuỗi `[name]="mo ? 'navigation-down-arrow' : 'navigation-right-arrow'"` | 🚧 Đã chốt 2026-11-26 (ADR-0173): bề rộng dải đổi một lần, cây mới mờ vào; nhóm giãn chiều cao, mũi tên xoay — mục *Hành vi* hàng 1, 7 — `frontend-expert` |
| Tự thu hẹp dưới `$bp-nav` (1100px) | `src/FE/src/styles/_spacing.scss`, chuỗi `$bp-nav: 1100px;`; `core/theme/diem-ngat.ts`, chuỗi `export const TRUY_VAN_DUOI_BP_NAV = '(max-width: 1099.98px)';`; `shared/components/app-shell/app-shell.component.ts`, chuỗi `matchMedia(TRUY_VAN_DUOI_BP_NAV)`; ca `app-shell.component.spec.ts`, chuỗi `tự thu hẹp (600px tới dưới 1100px): dải về dải icon; ☰ chỉ đổi tạm, KHÔNG ghi lựa chọn đã lưu` | — (không ghi `platform/shell/thu-gon-dai.ts`) |
| Hình khối mục, flyout | `shared/components/app-shell/sidenav.component.scss` § `background-color: tp.$item-active-bg;`, § `border-radius: tp.$item-radius;`; `shared/components/app-shell/_sidenav-rail.scss` § `border-radius: var(--core-radius-overlay);`, § `box-shadow: var(--core-elevation-pop);` | — |
| Bộ Pastel — thanh bên tối chuyển sắc, đục, cả hai theme (ADR-0170 quyết định 5; mục *Nền của khung*) | **Có** (đọc mã 2026-11-23): `shared/components/app-shell/_nen.scss` § `@mixin nen-cot-thanh-ben {`, § `linear-gradient(180deg, tp.$sidenav-bg 0%, tp.$sidenav-bg-end 100%);`, hai quầng còn lại § `radial-gradient(tp.$cot-glow-1,`, § `radial-gradient(tp.$cot-glow-4,`; vẽ một lần trên phần tử chủ của khung, không `background-attachment: fixed` — `app-shell.component.scss` § `@include nen.nen-cot-thanh-ben;`; vạch mép phải trong suốt `_token.scss` § `$sidenav-border: var(--core-sidenav-border, var(--core-color-bg-transparent));`; vạch trong dải § `$sidenav-divider: var(--core-sidenav-divider, var(--core-color-border-sidebar));` | Chưa có ca đo hình mới, chưa xem bằng mắt cả hai theme — `test-engineer` |
| Bộ Pastel — mục dải trên nền tối, mục đang chọn nền chủ đạo (mục *Trạng thái*) | **Có** (đọc mã 2026-11-23): `_token.scss` § `$item-text: var(--core-sidenav-item-text, var(--core-color-text-on-sidebar));`, § `$item-active-bg: var(--core-sidenav-item-active-bg, var(--core-color-bg-sidebar-selected));`, § `$heading-text: var(--core-sidenav-heading-text, var(--core-color-text-on-sidebar-subtle));`; `sidenav.component.scss` § `background-image: linear-gradient(90deg, tp.$item-active-bg 0%, tp.$item-active-bg-end 100%);`, § `box-shadow: tp.$item-active-shadow;`, vòng focus § `outline: var(--core-focus-ring-width) solid tp.$sidenav-focus-ring;`; flyout giữ vai bề mặt `_sidenav-rail.scss` § `color: tp.$flyout-active-text;` | Chưa có ca đo hình mới — `test-engineer` |
| Bộ Pastel — thanh đầu trong suốt, phần đầu nằm trên cột thanh bên, dải icon 56px (mục *Nền của khung*) | **Có** (đọc mã 2026-11-23): `topbar.component.scss` § `:host([data-cot]) .core-topbar__cot {` — phần đầu rộng bằng dải, đặt lại màu thương hiệu, nút ☰, vòng focus theo cột tối; dải icon § `:host([data-cot][data-rail]) .core-topbar__cot {`; ô logo thu nhỏ `brand.component.scss` § `inline-size: tp.$brand-mark-size-rail;`; ô logo nền đặc `_token.scss` § `$brand-mark-bg: var(--core-app-shell-brand-mark-bg, var(--core-color-bg-primary));` | Chưa có ca đo hình mới; dưới 600px không vẽ phần cột tối — chưa đối chiếu trong lượt này — `test-engineer` |
| Bộ Pastel — nền trang trí trên nền trang (ADR-0170 quyết định 4; mục *Nền của khung*) | **Có** (đọc mã 2026-11-23): `_nen.scss` § `@mixin nen-trang-tri {`; `app-shell.component.scss` § `@include nen.nen-trang-tri;`; toạ độ `_token.scss` § `$deco-orb: circle at 69.2% 28.5%;`, § `$deco-back: ellipse 8.25rem 7.5rem at 79.5% 36.7%;` — khớp `DESIGN.md` §12.4 | Chưa xem bằng mắt trên các màn — `test-engineer` |
| Bộ Pastel — dải "Đang làm việc trong đơn vị" nền đặc hết bề ngang, cột tối dừng ở dải (mục *Nền của khung*) | **Có** (đọc mã 2026-11-23): `app-shell.component.scss` § `.core-app-shell__dai {` mang `background-color: tp.$bg;`, § `.core-app-shell__dai:empty {` | 🚧 **Bỏ** (người dùng chốt 2026-11-27): dải "Đang làm việc trong đơn vị" không còn — nút "Thoát" lên thanh đầu, trước nút theme, do `platform/shell` đổ vào `[coreTopbarEnd]` ([`../Screens/00-khung-ung-dung.md`](../Screens/00-khung-ung-dung.md)). **Đã về ở nơi dùng** (đọc mã 2026-11-27): `platform/shell/shell.component.html` không còn chuỗi `coreShellBanner`. **Còn ở khung:** `app-shell.component.html`, chuỗi `<ng-content select="[coreShellBanner]" />`; `app-shell.component.scss`, chuỗi `.core-app-shell__dai:empty` — không ai đổ vào, hàng không chiếm chỗ. Khe giữ — người dùng chốt 2026-11-27 (*Cần chốt* 18), không gỡ `.core-app-shell__dai` hay ca `app-shell.khe-dai.spec.ts` |
| Thẻ thanh đầu (người dùng duyệt 2026-11-23; mục *Thẻ thanh đầu*) | **Chưa có** (đọc mã 2026-11-23): thanh đầu ba vùng, không thẻ — `topbar.component.html` § `<div class="core-topbar__center">`, § `<div class="core-topbar__end">`; ☰ và thương hiệu căn giữa trọn chiều cao thanh — `topbar.component.scss` § `.core-topbar__cot {` mang `align-items: center;`; tiêu đề trang vẽ trong `<main>` — `shared/components/page-header/src/page-header.scss` § `main > :has(> .core-page-header) {`, cũng là chỗ đặt đệm trên của vùng nội dung | Thẻ, token `--core-topbar-card-*`, thứ tự trên thẻ theo mục *Thẻ thanh đầu*; ☰ và thương hiệu căn theo dải của thẻ (*Cần chốt* 14); dưới 600px thẻ phủ trọn bề ngang (*Cần chốt* 16); chỗ neo của thanh đầu và việc dời view theo ADR-0172; vùng nội dung giữ đệm trên `--core-space-section-md` khi `<main>` không còn hàng tiêu đề — dựng `frontend-expert`; ca đo cao thanh, cao thẻ, mép thẻ thẳng mép khung lưới, đúng một `<h1>`, thứ tự Tab, đầu trang vẽ tại chỗ dưới 600px — `test-engineer` |

**Nền:** tự dựng — **mã riêng** của CoreAndSkill, không chép entry point `app-shell` của NXT; selector, lớp `Core*`, `CoreShellState` giữ hợp đồng mà mã đang dùng. Không bọc thư viện ngoài: bàn phím của cây giao cho `@angular/cdk/a11y`; flyout của dải icon là `menu` của chính bộ; dải phủ ở khổ hẹp là `inert` cộng quản lý focus. Thư mục `src/FE/src/app/shared/components/app-shell/`: `app-shell.component.ts` (`CoreAppShell`), `topbar.component.ts` (`CoreTopbar`), `sidenav.component.ts` (`CoreSidenav`), `shell-state.ts` (`CoreShellState`, `coreShellStateOf`), `nav-item.ts` (`CoreNavItem`), `brand.component.ts` (`CoreBrand`).

**Mốc nguồn:** HIG `sidebars`, `toolbars`, `layout` (đọc 2026-11-16); giá trị: bản xem trước đã duyệt 2026-11-13, khối "Khung: thanh trên + menu bên"; màu và nền của bộ Pastel: bản xem trước đã duyệt 2026-11-23, mục "Phong cách Pastel" và "Giống ảnh mẫu" (ADR-0170); token: `--core-app-shell-*`, `--core-topbar-*`, `--core-sidenav-*`.

---

## Mục đích

Khung của mọi màn sau khi đăng nhập: thanh đầu phủ toàn bề rộng mang nút ☰, tên ứng dụng và — trong một thẻ — tiêu đề của trang cùng hành động toàn cục; dưới nó dải điều hướng bên trái và vùng nội dung cuộn riêng; dưới 600px dải điều hướng phủ lên vùng nội dung.

## Khi nào dùng / khi nào KHÔNG dùng

| Dùng | Không dùng |
| --- | --- |
| Gốc của khung ứng dụng: một `core-app-shell` bọc `<router-outlet>` trong `platform/shell` | 🛑 Màn xác thực, đổi mật khẩu bắt buộc → [`AuthCard.md`](./AuthCard.md); khung đó cố ý không có điều hướng, không có thanh đầu |
| `scroll="container"` cho màn làm việc: bảng, form, danh sách | 🛑 Điều hướng trong **một trang** (các phần của hồ sơ) → [`Tabs.md`](./Tabs.md) |
| `scroll="page"` cho trang đọc dài, nơi tìm trong trang và neo `#muc` phải chạy | 🛑 Danh sách hành động → [`Menu.md`](./Menu.md); dải điều hướng chỉ chứa liên kết tới trang |
| Thanh đầu chứa thao tác **cấp ứng dụng và tài khoản**: theme, hồ sơ, ngôn ngữ, đăng xuất | 🛑 Thao tác **của trang** ("Thêm người dùng") → hành động của [`PageHeader.md`](./PageHeader.md) (hiện trong thẻ thanh đầu, trước nhóm hành động toàn cục) hoặc [`Toolbar.md`](./Toolbar.md) ở đầu khung [`DataGrid.md`](./DataGrid.md). Phép thử: thao tác có ý nghĩa ở mọi màn không? Có → `[coreTopbarEnd]`; chỉ ở màn này → của màn |
| | 🛑 Tiêu đề trang tự dựng trong vùng nội dung, trong thương hiệu hay trong một khe của thanh đầu → [`PageHeader.md`](./PageHeader.md): tiêu đề do `PageHeader` của màn cấp, từ 600px hiện trong thẻ thanh đầu (mục *Thẻ thanh đầu*). Thương hiệu chỉ mang tên ứng dụng |
| | 🛑 Lồng khung trong khung: chỉ trang trưng bày `/trung-bay` được xem một khung bên trong `<main>` của nó ([ADR-0131](../../adr/0131-thay-primeng-bang-component-tu-so-huu-theo-nxt-design-go-primeng-trong-lo-dau-roi-thay-tai-cho-trong-shared-components.md) quyết định 15) — khung lồng không thêm landmark `main` thứ hai, không vẽ liên kết bỏ qua |

## Cấu tạo

Bốn component và một dịch vụ trạng thái, cùng một thư mục.

```text
core-app-shell — cột: thanh đầu | hàng dưới (dải điều hướng | vùng nội dung)
  - liên kết "Bỏ qua tới nội dung chính" — phần tử đầu tiên trong DOM, ẩn tới khi nhận focus (ngoại lệ trợ năng)
  - core-topbar — <header>, phủ TOÀN bề rộng khung, đứng yên ở đỉnh, cao --core-layout-header-height
    - phần cột — từ 600px nằm trên cột thanh bên tối, rộng bằng dải (mục "Nền của khung")
      - nút ☰ (menu2) — mọi khổ; ≥600px: thu gọn/mở rộng dải; <600px: mở/đóng dải phủ
      - [coreTopbarStart] — thương hiệu: liên kết về trang đầu chứa `core-brand` — ô logo + tên ứng dụng (CORE_BRANDING) đậm + dòng phụ tên đơn vị
    - 🚧 thẻ — bề mặt đặc, bo, bóng như khung DataGrid; chỉ trên nhánh dự án (mục "Thẻ thanh đầu", ADR-0172; mã chưa có)
      - chỗ neo đầu trang — từ 600px: hàng chính của PageHeader cấp 1 của màn (nút quay lại, tiêu đề, thẻ trạng thái,
          mô tả, hành động dồn phải); trống khi màn không có; dưới 600px trống — đầu trang vẽ tại chỗ trong vùng nội dung
      - [coreTopbarCenter] — ẩn khi rỗng
      - khoảng giãn — chỗ neo trống thì nhóm cuối vẫn dồn phải
      - [coreTopbarEnd] → nút theme → nút tài khoản (Avatar cỡ sm, không chevron)
      - 📐 (thêm 2026-11-28; chưa có mã) khe [coreTopbarEnd] đón chuông thông báo A16 của khung (nút `bell` + số chưa đọc + panel `Popover`), đứng trước nút theme — hình dạng ở [`../Screens/78-nong-nghiep-khu-thong-bao-trong-ung-dung.md`](../Screens/78-nong-nghiep-khu-thong-bao-trong-ung-dung.md); `CoreTopbar` không đổi API
  - [coreShellBanner] — hàng riêng phủ toàn bề rộng giữa thanh đầu và hàng dưới, đứng yên ngoài vùng cuộn; trống thì không chiếm chỗ
      (🚧 từ 2026-11-27 khung của Core không đổ gì vào khe — dải "Đang làm việc trong đơn vị" bỏ; người dùng chốt giữ khe 2026-11-27, *Cần chốt* 18)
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

Không có biến thể "thanh đầu tràn ảnh": chữ trên ảnh không đoán trước được tương phản. Thanh đầu trong suốt của bộ Pastel không phải biến thể mà là hình duy nhất trên nhánh: thứ nằm sau nó đã biết trước — cột thanh bên ở phần đầu, nền trang đặc ở phần còn lại; khối trang trí không nằm sau chữ trên nền trang, kể cả thanh đầu (mục *Nền của khung*) — nên tương phản tính được ở điểm bất lợi nhất ([`../DESIGN.md`](../DESIGN.md) §12.6). 🚧 ADR-0170.

## Kích thước

Giá trị ở [`../DESIGN.md`](../DESIGN.md) §12.3, §12.4; spec chỉ gọi tên.

| Khoản | Token |
| --- | --- |
| Cao thanh đầu — cố định | `--core-layout-header-height` — gồm khe trên và thẻ |
| Đệm ngang thanh đầu · nút hành động (nút ☰, nút theme, nút của `[coreTopbarEnd]`) · khe giữa chúng | `--core-topbar-padding-inline-start`, `--core-topbar-padding-inline-end` (mặc định `--core-space-inset-md`) · `--core-topbar-action-size` (`--core-size-control-md`) · `--core-topbar-gap` (`--core-space-gap-lg`) — bậc có sẵn gần nhất, không token mới. 🚧 Có thẻ: đệm ngang của thanh chỉ còn ở phần cột; mép phải của thanh là khe của thẻ, không cộng thêm đệm |
| 🚧 Thẻ: khe trên · khe hai mép ngang | `--core-topbar-card-offset-block-start` (mặc định `--core-space-section-md`) · `--core-topbar-card-offset-inline` (`--core-layout-page-padding-inline` — cùng khe với khung lưới của vùng nội dung, nên hai mép thẻ thẳng hai mép khung lưới) |
| 🚧 Thẻ: cao | Phần còn lại của `--core-layout-header-height` sau khe trên — không token riêng; đáy thẻ là đáy thanh đầu |
| 🚧 Thẻ: đệm ngang đầu · cuối | `--core-topbar-card-padding-inline-start` (`--core-space-inset-xl`) · `--core-topbar-card-padding-inline-end` (`--core-space-inset-lg`) |
| 🚧 Thẻ: khe tiêu đề — mô tả | Của `PageHeader`: `--core-space-gap-xl` ([`PageHeader.md`](./PageHeader.md) mục *Kích thước*) |
| Nút tài khoản | `Avatar` cỡ `sm` |
| Bề rộng dải đầy đủ · dải icon | `--core-layout-sidebar-width` · `--core-layout-sidebar-width-collapsed` |
| Đệm của cây · khe giữa mục | `--core-sidenav-padding` (mặc định `--core-space-inset-md`) · `--core-sidenav-item-gap` (`--core-space-gap-xs`) |
| Cao mục cấp một · mục con | `--core-sidenav-item-height` · `--core-sidenav-item-height-child` |
| Mục ở dải icon: bề rộng · cao | `--core-sidenav-collapsed-item-width` · `--core-sidenav-collapsed-item-height` |
| Flyout: bề rộng tối thiểu · lùi mục con | `--core-sidenav-flyout-min-width` · `--core-sidenav-child-indent` |
| Bo góc mục | `--core-sidenav-item-radius` |
| Bề rộng tối đa vùng giữa của thanh đầu | `--core-topbar-center-width` |

Token **bỏ**: `--core-sidenav-subitem-height`, `--core-sidenav-indicator`, `--core-sidenav-indicator-width` (không vạch mép trái), `--core-sidenav-item-bg-active`, `--core-app-shell-backdrop` (dải phủ không có lớp mờ), ba token `--core-app-shell-main-padding-*` (đệm ngang của vùng nội dung là `--core-layout-page-padding-inline`).

**Vùng nội dung** đệm ngang `--core-layout-page-padding-inline`, không có trần bề rộng ([`../DESIGN.md`](../DESIGN.md) §6.1). Nó là **vùng chứa truy vấn** tên `core-trang` (`container: core-trang / inline-size`): đệm của khuôn trang đổi theo bề rộng **của chính trang**, không của khung nhìn ([`PageHeader.md`](./PageHeader.md) mục *Kích thước*). Vùng nội dung là **cột flex** có `min-height: 0` để màn danh sách lấp đúng chiều cao còn lại — hợp đồng chiều cao của [`../Templates/ListScreen.md`](../Templates/ListScreen.md) §4, giữ nguyên. Nền vùng nội dung `--core-app-shell-bg`. Đệm dọc của vùng nội dung: `--core-space-section-md` (bậc có sẵn gần nhất, không token mới) — **cả trên lẫn dưới**; 🚧 từ thẻ thanh đầu, đệm trên là khe giữa đáy thẻ và khối đầu của trang, giữ cả khi vùng nội dung không còn hàng tiêu đề; khối cuối của trang, kể cả khung lưới lấp chiều cao của màn danh sách, dừng cách đáy khung nhìn đúng một khe đó, không chạm đáy, bo góc dưới không bị cắt. Đệm đặt trên phần tử gốc của trang (chuỗi lề trên ở [`PageHeader.md`](./PageHeader.md) mục *Kích thước*), không trên `<main>`; phần tử không vẽ gì — host hộp thoại, vùng đọc to — không được chiếm khe của cột flex.

**Một mật độ gọn** ([`../DESIGN.md`](../DESIGN.md) §5.1): nhịp của khung không đổi theo mật độ. Nhãn mục dài cắt bằng dấu ba chấm trên **một** dòng — nhãn là tên truy cập nên đủ chữ vẫn nằm trong DOM. **Cây tối đa hai cấp** — hợp đồng [`meta-menu.md`](../../contracts/meta-menu.md) §1 khai cây đúng một cấp con.

## Trạng thái

Phần lớn trạng thái là của **một mục điều hướng** và của **nút trên thanh đầu**. Màu đọc qua token tầng component, mặc định ở mục *Token dùng*.

| Trạng thái | Xử lý | Áp dụng |
| --- | --- | --- |
| `default` | 🚧 Bộ Pastel (ADR-0170), cả hai theme — dải là **cột tối**, mục đặt trên nó. Mục: nền trong suốt; chữ `--core-sidenav-item-text` (mặc định `--core-color-text-on-sidebar`), theo `--core-typography-label-md-size`, `--core-typography-label-md-weight`; icon `--core-sidenav-item-icon` (mặc định `--core-color-icon-on-sidebar` — sáng, ngả lam, nhạt hơn chữ một bậc). **Mục của tuyến hiện tại (`selected`)**: nền dải ngang từ `--core-sidenav-item-active-bg` tới `--core-sidenav-item-active-bg-end` (theme sáng: dải từ nền mang chữ trắng `--core-color-bg-primary` sang một bậc sáng hơn, đầu cuối vẫn đạt 4,5:1 với chữ trắng — người dùng chốt 2026-11-23; theme tối: dải sáng dần, chữ tối; giá trị ở bảng token), quầng `--core-sidenav-item-active-shadow`, chữ `--core-sidenav-item-active-text` đậm hơn, icon `--core-sidenav-item-active-icon` — chữ và icon **cùng màu** `--core-color-text-on-primary` (trắng ở theme sáng, chữ tối ở theme tối); `aria-current="page"` — **ở mọi cấp**. Mục cha đang đóng, hay ở dải icon, mà chứa mục đang chọn thì chính nó mang hình chọn. Nhóm tự mở khi chứa tuyến hiện tại, tới khi người dùng tự đóng hay mở nó. Tiêu đề nhóm và mũi tên mở nhóm chữ `--core-sidenav-heading-text` (mặc định `--core-color-text-on-sidebar-subtle`). Vạch dọc của nhóm con, vạch ngăn nhóm ở dải icon: `--core-sidenav-divider` (mặc định `--core-color-border-sidebar`). **Flyout** của dải icon là lớp nổi sáng nên trả mọi màu về vai bề mặt: chữ `--core-color-text-default`, icon `--core-color-icon-subtle`, rê `--core-color-bg-surface-raised-hover`, mục đang chọn nền `--core-color-bg-primary-subtle` chữ `--core-color-text-on-primary-subtle`, không quầng | Có |
| `hover` | Mục: nền `--core-sidenav-item-bg-hover` (mặc định `--core-color-bg-sidebar-hover` — trắng trong mờ trên cột tối), đổi mượt hai chiều theo hàng *Mục danh sách* của [`../DESIGN.md`](../DESIGN.md) §7 (LW15; 🚧 mã hôm nay tức thì). Mục đang chọn giữ nền chọn khi rê. Nút ☰ khi nằm trên cột tối: nền rê `--core-topbar-toggle-bg-hover` (mặc định `--core-color-bg-sidebar-hover`); nút khác trên thanh đầu: theo `coreIconButton` của [`Button.md`](./Button.md). Bọc `@media (hover: hover)` | Có |
| `focus-visible` | Mục: vòng `--core-focus-ring-width` màu `--core-sidenav-focus-ring` (mặc định `--core-focus-ring-color-sidebar` — trên cột tối, vòng màu chủ đạo không đạt 3:1 ở mọi điểm của dải chuyển) quanh mục, vẽ vào trong như hôm nay. Nút ☰ và liên kết thương hiệu khi nằm trên cột tối cũng dùng màu đó; nút khác trên thanh đầu theo [`Button.md`](./Button.md) với `--core-focus-ring-color`. Flyout: `--core-focus-ring-color` | Có |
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
| 1 | Chuyển giữa dải đầy đủ và dải icon | 🚧 Mức Rõ (ADR-0173): bề rộng dải, cột nền, phần đầu thanh đầu, thẻ thanh đầu và vùng nội dung đổi **một lần, không chuyển tiếp** — giảm theo đo hiệu năng 2026-11-26 (người dùng chốt; ADR-0173 qđ 9; hàng *Menu bên thu, mở* của [`../DESIGN.md`](../DESIGN.md) §7). **Một cây menu** (người dùng chốt 2026-11-26): cây cũ gỡ ngay, cây mới — đầy đủ hay dải icon — mờ vào; không mờ chéo hai dải. Nội dung phần đầu thanh đầu — đệm, nút ☰, ô logo, chữ thương hiệu — đổi **tức thì**. Chỉ thu, mở bằng nút ☰ mới có cây mới mờ vào — khung gắn dấu `data-doi-dai` đúng quãng đó (`shared/components/app-shell/shell-state.ts`, chuỗi `readonly doiDai = signal(false);`; `app-shell.component.ts`, chuỗi `'[attr.data-doi-dai]': 'state.doiDai() || null'`; `sidenav.component.scss`, chuỗi `:host([data-doi-dai]) .core-sidenav__list,`; đọc mã 2026-11-26); tự thu hẹp, mở lại khi khung nhìn qua 1100px đổi **tức thì** (người dùng chốt 2026-11-26, *Cần chốt* 17). Giảm chuyển động: đổi tức thì. Mã đọc 2026-11-26 đã theo: không tệp SCSS nào dưới `shared/components/app-shell/` còn chuỗi `transition: inline-size`; cây mới mờ vào ở `sidenav.component.scss`, chuỗi `:host([data-doi-dai]) .core-sidenav__list,` |
| 2 | Dải phủ mở · đóng | Trượt bằng `transform`, giữ hoạt cảnh có sẵn — không theo mức Rõ ([`../DESIGN.md`](../DESIGN.md) §7 *Khi nào KHÔNG animate*); về 0 khi giảm chuyển động. Không lớp mờ phía sau, không bóng modal — dải phủ trọn bề rộng nên không còn gì để làm mờ |
| 3 | Đóng dải phủ | Nút ☰, `Escape`, chọn một mục, **đổi tuyến**, hay khung lên từ 600px. Đổi tuyến nhận từ input `activeRoute` — `CoreAppShell` không tự nghe `Router` |
| 4 | Focus khi dải phủ mở · đóng | Mở: vào mục đang chọn của cây, không có thì mục đầu. Đóng: về nút ☰. Mở bằng chuột hay phím đều thế |
| 5 | Dải icon, mục cha | Một mục mở flyout; flyout dựng từ phần tử của `menu` nhưng mục con là `<a routerLink>` **thật** mang `aria-current="page"` khi đang chọn — mở tab mới và sao chép liên kết còn nguyên; liệt kê con một cấp; mục `disabled` trong flyout mang `aria-disabled` |
| 6 | Trạng thái thu gọn | `model()` `collapsed`; **ghi nhớ** là việc của `platform/shell` — lựa chọn theo máy, lưu `localStorage` theo [`../../wiki-core/fe/14-security.md`](../../wiki-core/fe/14-security.md) §6.3; dải không đụng `localStorage`. Mã: `platform/shell/thu-gon-dai.ts`, khoá `sidenav.collapsed`. Chức năng đang có, giữ |
| 7 | Mục có `children` | Mở/đóng nhóm, **không điều hướng**: `link` khai trên một nhóm bị bỏ qua. Hợp đồng meta-menu khai `route: null` cho mục cha. Mức Rõ (ADR-0173), giảm theo đo 2026-11-26 tới bậc 3: nhóm mở, đóng **không chuyển động** — chiều cao, nội dung đổi tức thì (hàng *Mở rộng* của [`../DESIGN.md`](../DESIGN.md) §7); nhóm đóng thì `hidden`. Icon: **một** mũi tên `navigation-right-arrow` xoay một phần tư vòng khi mở, tức thì (trước ADR-0173: đổi giữa `navigation-right-arrow` và `navigation-down-arrow`) |
| 8 | So khớp tuyến hiện tại | Bỏ query và fragment; mục khai `exact` thì bằng nhau, còn lại bằng nhau hoặc là tiền tố **theo ranh giới đoạn** (`route` hoặc `route/…`) |
| 9 | Thứ tự mục | Đúng thứ tự mảng nhận được; khung không tự sắp lại ([`meta-menu.md`](../../contracts/meta-menu.md) §1) |
| 10 | Thứ tự trên thanh đầu | Trên màn và trong DOM cùng một thứ tự ([ADR-0172](../../adr/0172-nhanh-du-an-dau-trang-cap-mot-trong-khung-len-the-thanh-dau-bang-cach-doi-mot-view-core-page-header-giu-api-man-khong-sua.md) quyết định 6): ☰ → thương hiệu `[coreTopbarStart]` → 🚧 thẻ: hàng chính của đầu trang — nút quay lại, tiêu đề, thẻ trạng thái, mô tả, hành động của trang (từ 600px) → `[coreTopbarEnd]` → 🚧 nút "Thoát" khỏi đơn vị (chỉ khi tài khoản vận hành đang làm việc trong một đơn vị; `platform/shell` đổ vào `[coreTopbarEnd]`, người dùng chốt 2026-11-27) → nút theme → nút tài khoản. Chỗ của `[coreTopbarCenter]` so với hàng đầu trang chưa xét — không nơi nào dùng khe đó (*Cần chốt* 4). Theme và tài khoản hiện ở mọi khổ; nút "Thoát" hiện ở mọi khổ khi có mặt |
| 11 | Nút ☰ | Từ 600px: đảo `collapsed`; dưới 600px: mở, đóng dải phủ. Một nút ở đầu thanh trên, một icon `menu2` cho mọi chiều (người dùng chốt 2026-11-13) |
| 12 | Tiêu đề nhóm (`heading`) | Thành nhóm mở/đóng: bấm tiêu đề thì mở, đóng các mục bên dưới; mặc định mở |
| 13 | Thương hiệu | Liên kết về trang đầu sau đăng nhập (`sauDangNhap` của `CORE_ROUTES`); chữ, không heading. Nội dung là `core-brand` — mục *Thương hiệu* |
| 14 | Tự thu hẹp | Dưới điểm ngắt 1100px ([`../DESIGN.md`](../DESIGN.md) §6.3) dải về dải icon mà **không ghi** `collapsed` đã lưu; rộng trở lại thì áp lại lựa chọn đã lưu. Bấm ☰ khi đang tự thu hẹp chỉ đổi tạm, không ghi nhớ. Dưới 600px vẫn là dải phủ ([ADR-0143](../../adr/0143-nguon-hinh-thuc-ios-don-gian-tu-dung-tren-token-va-cdk-bo-fiori-nxt-ha-co-tep-sinh-go-cong-cu-chep-mat-do-gon-menu-thu-hep.md) quyết định 6) |

## Token dùng

Tầng component `--core-app-shell-*`, `--core-sidenav-*`, `--core-topbar-*` đọc kèm mặc định ở `_token.scss` của component ([`../DESIGN.md`](../DESIGN.md) §6.5, §12.4); tệp này gọi tên và nêu token ngữ nghĩa làm mặc định.

| Nhóm | Token |
| --- | --- |
| Khung | `--core-app-shell-bg` (mặc định `--core-color-bg-canvas`), `--core-app-shell-skip-bg`, `--core-app-shell-skip-text`; lớp trang trí đọc thẳng nhóm `--core-color-bg-deco-*` — mục *Nền của khung* |
| Thanh đầu | `--core-topbar-bg` (`--core-color-bg-header` — bộ Pastel: trong suốt, ADR-0170; trước đó đậm hơn bề mặt một bậc, ADR-0165), `--core-topbar-border` (bộ Pastel: `--core-color-bg-transparent` — vạch giữ bề dày, không hiện; trước đó `--core-color-border-default`), `--core-topbar-toggle-text` (`--core-color-text-on-sidebar` — nút ☰ trên cột tối), `--core-topbar-toggle-bg-hover` (`--core-color-bg-sidebar-hover`), `--core-app-shell-brand-text-on-sidebar` (`--core-color-text-on-sidebar`), `--core-app-shell-brand-subtitle-text-on-sidebar` (`--core-color-text-on-sidebar-subtle`) — hai token thương hiệu dùng khi thương hiệu nằm trên cột tối (dải đầy đủ), `--core-app-shell-brand-mark-size-rail` (`--core-size-icon-lg` — ô logo ở dải icon), `--core-topbar-rail-action-size` (`--core-size-control-sm`), `--core-topbar-rail-padding-inline` (`--core-space-gap-xs`), `--core-topbar-rail-gap` (`--core-space-gap-sm`) — phần cột tối của thanh đầu ở dải icon, `--core-topbar-center-width` (`--core-layout-header-search-width`), `--core-topbar-padding-inline-start`, `--core-topbar-padding-inline-end` (`--core-space-inset-md`), `--core-topbar-action-size` (`--core-size-control-md`), `--core-topbar-gap` (`--core-space-gap-lg`), `--core-app-shell-brand-text`, `--core-app-shell-brand-subtitle-text`, `--core-app-shell-brand-mark-size` (`--core-size-control-sm`), `--core-app-shell-brand-mark-radius` (`--core-radius-control`), `--core-app-shell-brand-mark-bg` (`--core-color-bg-primary`), `--core-app-shell-brand-mark-text` (`--core-color-text-on-primary`) |
| 🚧 Thẻ thanh đầu (mới 2026-11-23, chưa có ở mã) | `--core-topbar-card-bg` (`--core-color-bg-surface`), `--core-topbar-card-radius` (`--core-radius-container`), `--core-topbar-card-shadow` (`--core-elevation-card`) — ba token này cùng mặc định với khung [`DataGrid.md`](./DataGrid.md); `--core-topbar-card-offset-block-start` (`--core-space-section-md`), `--core-topbar-card-offset-inline` (`--core-layout-page-padding-inline`), `--core-topbar-card-padding-inline-start` (`--core-space-inset-xl`), `--core-topbar-card-padding-inline-end` (`--core-space-inset-lg`). Không số đo cục bộ nào — không hàng mới ở [`../DESIGN.md`](../DESIGN.md) §12.4 |
| Dải điều hướng | `--core-sidenav-bg` (`--core-color-bg-sidebar` — nền đặc, lớp dưới cùng của cột tối), `--core-sidenav-bg-end` (`--core-color-bg-sidebar-end` — cuối dải dọc), `--core-sidenav-border` (vạch mép phải — bộ Pastel: `--core-color-bg-transparent`; trước đó `--core-color-border-default`), `--core-sidenav-divider` (`--core-color-border-sidebar` — vạch nhóm con, vạch ngăn nhóm ở dải icon), `--core-sidenav-focus-ring` (`--core-focus-ring-color-sidebar`), `--core-sidenav-item-active-bg-end` (`--core-color-bg-sidebar-selected-end`), `--core-sidenav-item-active-shadow` (`--core-elevation-sidebar-selected`), `--core-sidenav-flyout-active-text` (`--core-color-text-on-primary-subtle` — chữ mục đang chọn trong flyout, vai bề mặt; tên có ở mã, ghi vào spec 2026-11-23), `--core-sidenav-padding` (`--core-space-inset-md`), `--core-sidenav-item-height`, `--core-sidenav-item-height-child`, `--core-sidenav-collapsed-item-width`, `--core-sidenav-collapsed-item-height`, `--core-sidenav-flyout-min-width`, `--core-sidenav-child-indent`, `--core-sidenav-item-gap` (`--core-space-gap-xs`), `--core-sidenav-item-radius` (`--core-radius-control` — 12 từ ADR-0170), `--core-sidenav-item-text` (`--core-color-text-on-sidebar`), `--core-sidenav-item-icon` (`--core-color-icon-on-sidebar`; trước đó `--core-color-icon-subtle`), `--core-sidenav-item-bg-hover` (`--core-color-bg-sidebar-hover`), `--core-sidenav-item-active-bg` (`--core-color-bg-sidebar-selected`; trước đó `--core-color-bg-primary-subtle`), `--core-sidenav-item-active-text` (`--core-color-text-on-primary`; trước đó `--core-color-text-on-primary-subtle`), `--core-sidenav-item-active-icon` (`--core-color-text-on-primary` — cùng màu chữ; trước đó `--core-color-icon-primary`), `--core-sidenav-heading-text` (`--core-color-text-on-sidebar-subtle`), `--core-sidenav-badge-bg`, `--core-sidenav-badge-text`, `--core-sidenav-badge-dot-size` (số đo cục bộ ở [`../DESIGN.md`](../DESIGN.md) §12.4, không đọc token đệm) |
| 🚧 Chuyển động (ADR-0173, chỉ trên nhánh dự án) | Cây mới mờ vào khi bấm ☰: `--core-motion-duration-sidebar`, `--core-motion-ease-standard`. Mục dải rê: `--core-motion-duration-item-hover`. Nhóm: `--core-motion-duration-expand`, `--core-motion-duration-expand-content` — cả hai tức thì. Dải phủ: `--core-motion-duration-normal` như hôm nay. Vai, giá trị: [`../DESIGN.md`](../DESIGN.md) §7, §12.3 |

🚧 Bộ Pastel (ADR-0170): thanh đầu và dải **không** tách khỏi vùng nội dung bằng vạch — dải tách bằng chính cột tối, thanh đầu nổi trên nền trang; `--core-topbar-border`, `--core-sidenav-border` trong suốt nhưng giữ bề dày `--core-border-width-default` để bố cục không dời khi một dự án đặt lại màu vạch. Không bóng. Số đo cục bộ dùng bậc khoảng cách có sẵn gần nhất, không thêm token mới.

### Nền của khung — bộ Pastel

🚧 **ĐÃ CHỐT — ĐANG THI CÔNG** ([ADR-0170](../../adr/0170-nhanh-du-an-thay-navy-dong-bang-bo-pastel-hai-che-do-nen-chu-trang-6e4efb-nen-trang-co-trang-tri-thanh-ben-chuyen-sac-vien-thuoc-component-giu-api.md) quyết định 4, 5; chỉ trên nhánh dự án). Mã hôm nay: hàng *Bộ Pastel* của bảng đầu tệp. Ba vùng, cả hai theme cùng cấu trúc, màu theo theme ở [`../DESIGN.md`](../DESIGN.md) §12.3. Mọi nền ở đây là `background` tĩnh: không `backdrop-filter`, không `filter: blur`, không ảnh, không chuyển động. Màu của mọi điểm dừng là token; vị trí, bán kính viết bằng `%` hay `rem`, không `px` literal (ADR-0170 quyết định 4, luật F71).

**1. Cột thanh bên — tối, đục, cả hai theme.** Phủ trọn chiều cao khung, bề rộng bằng dải (`--core-layout-sidebar-width` hay `-collapsed`). Gồm **cả phần đầu của thanh đầu** nằm phía trên dải: hai phần tử, một nền liền mạch — người dùng thấy một cột tối từ đỉnh tới đáy, không đường nối. Lớp từ trên xuống:

| Lớp | Hình | Màu |
| --- | --- | --- |
| Vệt sáng chéo | Dải thẳng nghiêng 205°: trong suốt tới 22 %, đậm nhất ở 32 %, trong suốt lại từ 46 % | `--core-color-bg-sidebar-sheen` |
| Ánh mép phải phần trên | Elip rộng 70 %, cao 16 % chiều cao cột, tâm ở mép phải, 22 % từ trên; mờ dần ra rìa | `--core-color-bg-sidebar-glow-1` (theme tối trong suốt — lớp không hiện) |
| Quầng giữa nửa dưới | Elip 70 % × 14 %, tâm ở 64 % bề ngang, 66 % từ trên | `--core-color-bg-sidebar-glow-4` |
| Dải dọc — lớp nền | Từ đỉnh xuống đáy | `--core-sidenav-bg` → `--core-sidenav-bg-end` |
| Nền đặc dưới cùng | Màu một khối — cũng là hình khi chế độ màu cưỡng bức hay khi trình duyệt bỏ các lớp trên | `--core-sidenav-bg` |

Hình học ở bảng trên đọc từ bản xem trước đã duyệt 2026-11-23 (mục 14) — số đo cục bộ của khung; khi [`../DESIGN.md`](../DESIGN.md) §12.4 ghi hàng cho chúng thì bảng chỉ còn cột *Màu* và trỏ hình học về đó. Phần trăm đọc theo khung của **cả cột** (cao bằng khung nhìn), không theo từng phần tử: phần đầu thanh đầu và dải dùng cùng một hệ toạ độ thì quầng ở mép trên không bị cắt đôi. Bản xem trước làm việc đó bằng `background-attachment: fixed` cùng `background-size` bằng bề rộng dải × chiều cao khung nhìn; cách khác cho cùng hình — một phần tử nền chung nằm dưới cả hai — cũng được. `frontend-expert` chọn; ở `scroll="page"` thanh đầu và dải dính, nền gắn khung nhìn không được làm cuộn rơi khung — đo theo ADR-0146 quyết định 4 nếu chọn cách đó.

**2. Phần đầu thanh đầu trên cột tối.** Bề rộng bằng dải đang hiện — đầy đủ hay dải icon, đổi cùng lúc với dải, không chuyển tiếp (mục *Hành vi* hàng 1). Nút ☰ trên phần này: icon `--core-topbar-toggle-text`, rê `--core-topbar-toggle-bg-hover`, vòng focus `--core-sidenav-focus-ring`. Thương hiệu khi dải đầy đủ nằm trọn trên phần này: tên `--core-app-shell-brand-text-on-sidebar`, tên đơn vị `--core-app-shell-brand-subtitle-text-on-sidebar`; ô logo giữ nền của nó. Phần còn lại của thanh đầu: nền `--core-topbar-bg` trong suốt, nút và avatar theo màu thường. 🚧 Từ thẻ thanh đầu (2026-11-23): phần còn lại là khe trong suốt quanh **thẻ** đặc; nút theme, avatar và — từ 600px — hàng chính của đầu trang nằm trong thẻ — mục *Thẻ thanh đầu*. **Dải icon:** ô logo **thu nhỏ** còn `--core-app-shell-brand-mark-size-rail` (mặc định `--core-size-icon-lg`), nằm gọn trong cột tối 56px cạnh nút ☰ trên cùng hàng thanh đầu, không vắt qua mép cột (người dùng chốt 2026-11-23 sau khi xem bản dựng). Để vừa bề ngang, phần cột tối của thanh đầu ở dải icon thu đệm và khe: nút ☰ cỡ `--core-topbar-rail-action-size` (`--core-size-control-sm`), đệm ngang `--core-topbar-rail-padding-inline` (`--core-space-gap-xs`), khe `--core-topbar-rail-gap` (`--core-space-gap-sm`). **Dưới 600px:** thanh đầu **không** vẽ phần cột tối — nút ☰ và thương hiệu theo màu thường; dải phủ khi mở là cột tối đầy đủ (người dùng chốt 2026-11-23). 🚧 Từ thẻ thanh đầu: ☰ và thương hiệu nằm trong thẻ phủ trọn bề ngang (*Cần chốt* 16).

**3. Nền trang và lớp trang trí.** Vùng nội dung và phần thanh đầu không nằm trên cột tối: màu `--core-app-shell-bg` (`--core-color-bg-canvas` — người dùng chốt `--core-color-pastel-background-light` ở theme sáng, giá trị ở bảng token), vẽ chồng các khối dưới. **Khối trang trí nằm dưới vùng đầu trang, sau dải thẻ** (người dùng chấp nhận khối chồng tạm lên chữ khi trang cuộn) — chỉ sau bề mặt thẻ (`Card`, khung `DataGrid`), không sau chữ đặt thẳng trên nền trang: thanh đầu, tiêu đề, mô tả, hành động của [`PageHeader.md`](./PageHeader.md) (người dùng chốt 2026-11-23). 🚧 Từ thẻ thanh đầu, tiêu đề, mô tả, hành động nằm trên thẻ đặc, không còn trên nền trang; luật giữ cho chữ nào còn đặt thẳng trên nền trang. Lớp từ trên xuống:

| Lớp | Màu các điểm dừng |
| --- | --- |
| Khối tròn | `--core-color-bg-deco-orb-center` (tâm) → `--core-color-bg-deco-orb` → `--core-color-bg-deco-orb-rim` → trong suốt (mép rõ) |
| Quầng quanh khối tròn | `--core-color-bg-deco-halo` → `--core-color-bg-deco-halo-end` → trong suốt |
| Khối sau khối tròn | `--core-color-bg-deco-back` → `--core-color-bg-deco-back-end` → trong suốt |
| Quầng góc phải dưới | `--core-color-bg-deco-corner` → `--core-color-bg-deco-corner-mid` → `--core-color-bg-deco-corner-end` → trong suốt |
| Quầng góc trái dưới | `--core-color-bg-deco-low` → trong suốt |
| Màu nền | `--core-app-shell-bg` |

**Hình học** — tâm, bán kính, vị trí từng điểm dừng, theo `%` hay `rem` — ở [`../DESIGN.md`](../DESIGN.md) §12.4, các hàng của khung; tệp này không chép số. Lớp trang trí **đứng yên với khung**: vẽ trên phần tử chủ của khung, không cuộn theo nội dung ở `scroll="container"`. Nó là trang trí: không mang nghĩa, không đọc lên, không đổi theo trạng thái. Vì khối không nằm sau chữ trên nền trang, tương phản chữ đó tính trên `--core-color-bg-canvas` đặc ([`../DESIGN.md`](../DESIGN.md) §12.6). Bản xem trước 2026-11-23 đặt khối tròn ngang dải đầu trang và có thêm vệt sáng góc phải trên cùng dải dọc nền nhiều điểm dừng — không vào spec: vị trí đã dời theo lời chốt, nền trang theme sáng là `--core-color-bg-canvas` đặc (ADR-0170 quyết định 4).

**4. Dải của khe `[coreShellBanner]`** (lớp `.core-app-shell__dai`). Khi có phần tử trong khe, hàng đó là một hàng **nền đặc** `--core-app-shell-bg` chạy **hết bề ngang** khung, nằm trên cả cột tối lẫn lớp trang trí: cột tối dừng ở mép trên dải và nối lại ở hàng dưới (người dùng chốt 2026-11-23, khi dải còn là dải "Đang làm việc trong đơn vị"). Không có gì trong khe thì hàng không chiếm chỗ, cột tối liền từ đỉnh tới đáy. 🚧 Từ 2026-11-27 dải "Đang làm việc trong đơn vị" **bỏ** (người dùng chốt: kéo ngang toàn màn, tràn sang menu bên — thấy không hợp lý) nên khung của Core để khe trống, cột tối liền; đoạn này là hình của khe, giữ theo lời chốt 2026-11-27 (*Cần chốt* 18).

Ngữ nghĩa dùng thẳng: `--core-color-text-default`, `--core-color-text-subtle`, `--core-color-text-disabled`, `--core-opacity-disabled`, `--core-size-icon-{sm,md}`, `--core-space-gap-{xs,sm}`, `--core-z-sticky`, `--core-z-overlay`, `--core-z-tooltip`, `--core-typography-{label-md,body-md}-{size,weight}`, `--core-focus-ring-{width,color}`, `--core-elevation-pop` và `--core-radius-overlay` (flyout). CSS component **không** đọc tầng nguyên thuỷ và không đọc token tầng component của component khác ([ADR-0133](../../adr/0133-css-component-doc-moi-token-ngu-nghia-khong-doc-nguyen-thuy-khong-doc-token-component-khac.md)).

Lớp chồng: khung dính ở `scroll="page"` đọc `--core-z-sticky`; dải phủ đọc `--core-z-overlay`; liên kết bỏ qua đọc `--core-z-tooltip`. Lớp nổi mở từ trong khung (menu, tooltip, menu tài khoản, flyout) đi qua top layer ([`../DESIGN.md`](../DESIGN.md) §6.4). Không `z-index` bằng số.


## Responsive

**Hai ngưỡng:** dưới 600px là dải phủ — hằng `TRUY_VAN_DUOI_BP_SM` ở `core/theme/diem-ngat.ts` (luật F58); dưới 1100px dải tự thu hẹp thành dải icon, không ghi lựa chọn đã lưu ([ADR-0143](../../adr/0143-nguon-hinh-thuc-ios-don-gian-tu-dung-tren-token-va-cdk-bo-fiori-nxt-ha-co-tep-sinh-go-cong-cu-chep-mat-do-gon-menu-thu-hep.md) quyết định 6; [`../DESIGN.md`](../DESIGN.md) §6.3), biến SCSS `$bp-nav` = 1100px ở `_spacing.scss` (người dùng chốt 2026-11-16; đã có trong mã, kèm hằng `TRUY_VAN_DUOI_BP_NAV` — hàng *Tự thu hẹp dưới `$bp-nav`*).

| Ngưỡng | Hành vi |
| --- | --- |
| Từ 1100px | Dải **ghim** bên trái, đầy đủ hay dải icon theo lựa chọn của người dùng; vùng nội dung co lại theo bề rộng dải |
| 600px đến dưới 1100px | Dải ghim, **tự thu hẹp** thành dải icon; rộng trở lại thì áp lại lựa chọn đã lưu |
| Dưới 600px | Dải phủ, mặc định đóng; ☰ mở nó; chọn mục thì đóng; `<main>` `inert` khi dải mở. Dòng phụ tên đơn vị của thương hiệu ẩn. Dải phủ mang nền cột tối đầy đủ như dải ghim; thanh đầu không vẽ phần cột tối (người dùng chốt 2026-11-23) |
| Thanh đầu khi hẹp | Vùng giữa co trước; vùng cuối giữ đúng chiều rộng nội dung nên theme và tài khoản không bao giờ bị che. ☰ và avatar không bao giờ ẩn: một cái là đường duy nhất tới điều hướng, cái kia là đường duy nhất tới đăng xuất. 🚧 Nút "Thoát" khỏi đơn vị đang làm việc (người dùng chốt 2026-11-27) nằm trong vùng cuối như nút theme, nên cũng không bị che và không bao giờ ẩn khi có mặt — nó là đường duy nhất để thoát. 🚧 Trong thẻ: mô tả co trước (cắt `…`), rồi vùng giữa; hành động của trang, `[coreTopbarEnd]`, theme, tài khoản giữ đúng chiều rộng nội dung |
| 🚧 Thẻ thanh đầu theo khổ | Từ 600px: thẻ nằm bên phải cột, rộng theo phần còn lại, đổi cùng lúc với dải, không chuyển tiếp (mục *Hành vi* hàng 1); hàng chính của đầu trang nằm trong thẻ. Dưới 600px: **đầu trang về vùng nội dung như hôm nay** — vẽ tại chỗ, chỗ neo trên thanh đầu trống (người dùng chốt 2026-11-23, ADR-0172 quyết định 3); thanh đầu: thẻ **phủ trọn bề ngang** — khe trên, khe hai mép như khổ rộng — chứa ☰, thương hiệu, nút giao diện, tài khoản; đệm trong của thẻ thay cho đệm của phần cột (người dùng chốt 2026-11-23, *Cần chốt* 16). Đổi khổ qua 600px thì hàng chính dời giữa hai chỗ, tức thì; focus đang ở trong hàng chính giữ trên đúng phần tử đó (ADR-0172 quyết định 2) |

**Thương hiệu khi dải thu hẹp** (người dùng chốt 2026-11-17): lúc dải ở dạng dải icon — người dùng bấm ☰ từ 600px, hay tự thu hẹp dưới 1100px — `core-brand` chỉ còn **ô logo**; tên ứng dụng và tên đơn vị ẩn thị giác nhưng vẫn là tên truy cập của liên kết. Dưới 600px (dải phủ) thương hiệu giữ ô logo và tên ứng dụng, dòng phụ tên đơn vị ẩn như cũ.

Điều kiện khổ hẹp đọc bằng `window.matchMedia` với hằng của `diem-ngat.ts` (luật F58), không `BreakpointObserver` (F11).


## Accessibility

| Khoản | Yêu cầu |
| --- | --- |
| Landmark, thứ tự DOM | Liên kết bỏ qua → `<header>` (`role="banner"` ngầm) → `<nav aria-label>` → chân dải `<footer>` → `<main>`. Vùng nội dung `role="main"` — trừ khung lồng. 🚧 Từ 600px hàng chính của đầu trang — kể cả `<h1>` — nằm **trong `<header>`**, ngay sau thương hiệu, trước `[coreTopbarEnd]`; thứ tự DOM trùng thứ tự nhìn; liên kết bỏ qua giữ đích `<main>`, nên bỏ qua cả tiêu đề lẫn hành động của trang (ADR-0172 quyết định 6). Dưới 600px, và khi màn không có đầu trang cấp 1, `<h1>` ở `<main>` như hôm nay. Thứ tự đọc trong thẻ: nút quay lại → tiêu đề → thẻ trạng thái → mô tả → hành động, như [`PageHeader.md`](./PageHeader.md) mục *Accessibility* |
| Liên kết bỏ qua | Ngoại lệ trợ năng (`tro-nang`). Chữ khoá `khung.boQuaNoiDung`; Enter đưa focus vào `<main>` (`tabindex="-1"`); không vẽ khi khung lồng |
| `<nav>` | `aria-label` mặc định từ khoá `khung.dieuHuong.nhan`, đổi được bằng input `label`. **Chân dải đứng ngoài** `<nav>` để `Footer` giữ vai `contentinfo` ([`Footer.md`](./Footer.md)) |
| Cây — dải đầy đủ | `role="tree"`, tên từ khoá `khung.dieuHuong.nhan`; mục là `<a routerLink>` **thật** mang `role="treeitem"`; 🛑 không `<div (click)>`. Mục đang chọn mang `aria-selected="true"` và `aria-current="page"` trên **đúng một** mục. Mục cha, nhóm: `aria-expanded`, con trong `role="group"`. Một điểm dừng Tab — mục đang chọn, không có thì mục đầu |
| Dải icon | `role="menubar"` `aria-orientation="vertical"`; mục `role="menuitemradio"`, mục đang chọn `aria-checked="true"`; mục cha `aria-haspopup="menu"` mở flyout. Nhãn ẩn bằng `clip-path`, vẫn là tên truy cập; tooltip trùng tên. Số đếm vẫn nằm trong tên ("Phê duyệt 12") |
| Mục `disabled` | `aria-disabled="true"`, vẫn tới được bằng phím mũi tên, tooltip nêu lý do |
| Dải phủ (dưới 600px) | `<main>` `inert` khi dải mở — không Tab, không duyệt bằng trình đọc màn hình. **Không** `role="dialog"`, không `aria-modal`: thanh đầu vẫn dùng được, và nút ☰ ở đó là đường đóng cho người dùng trình đọc màn hình cảm ứng (không có `Escape`) |
| Nút ☰ | `aria-label` đổi theo chế độ: từ 600px khoá `khung.dieuHuong.thuGon` ↔ `khung.dieuHuong.moRong`; dưới 600px khoá `khung.dieuHuong.moDrawer` ↔ `khung.dieuHuong.dongDrawer`. `aria-expanded` = dải đang đầy đủ hay đang phủ mở; `aria-controls` trỏ `<nav>`; tooltip cùng chữ |
| Thanh đầu | 🚧 Từ 600px thẻ **hiện** tiêu đề trang (đổi 2026-11-23, chỉ trên nhánh dự án — trước đó `<header>` không mang tiêu đề trang), nhưng `<h1>` duy nhất của trang vẫn là của [`PageHeader.md`](./PageHeader.md): thanh đầu không tự dựng heading nào; tên ứng dụng là chữ trong liên kết thương hiệu, không heading. Thẻ là hình, không phải vùng: không `role`, không tên truy cập riêng. Ô logo trang trí (`aria-hidden`), ảnh logo `alt=""` — tên truy cập của liên kết là tên ứng dụng (kèm tên đơn vị) kể cả khi chữ ẩn ở dải icon |
| Nút theme | `coreIconButton` trong suốt, `aria-label` khoá `khung.theme.nhan`, **là nút mở menu** — `aria-haspopup="menu"`, `aria-expanded`; **không** `aria-pressed`; giá trị đang áp đọc qua mục `aria-checked="true"` trong menu |
| Menu theme | Ba mục `role="menuitemradio"` — Sáng · Tối · Theo hệ điều hành, khoá `khung.theme.sang` · `.toi` · `.theoHeThong`; mục đang áp `aria-checked="true"` và nhận focus khi mở; chọn xong menu đóng, focus về nút theme |
| Nút tài khoản | Một nút chỉ có `Avatar`; `aria-label` khoá `khung.taiKhoan.moMenu` ghép **cả họ tên lẫn tên đơn vị**; không có tên đơn vị thì chỉ họ tên. **Là nút mở lớp nổi kiểu hộp** — `aria-haspopup="dialog"`, `aria-expanded` |
| Menu tài khoản | Lớp nổi `core-popover` (`role="dialog"`) có tên (khoá `khung.taiKhoan.moMenu`); trong đó danh sách `role="menu"` có tên, mục `menuitem` thường; "Đăng xuất" là **nút chân** ngoài danh sách. `Escape` đóng và trả focus về nút tài khoản. Mục *Menu tài khoản* dưới |
| Giảm chuyển động | Ngoại lệ trợ năng (Q6): `prefers-reduced-motion: reduce` theo [`../DESIGN.md`](../DESIGN.md) §7 *Giảm chuyển động* — nền mục rê đổi tức thì, cây menu mới hiện ngay; bề rộng dải và nhóm vốn đã tức thì; dải phủ về 0 |
| Forced colors | Mục đang chọn có viền `Highlight` |
| Chữ | Mọi chữ mặc định qua khoá dịch — mục *Khoá i18n* |

### Bản đồ phím

Cây theo mẫu `tree` của APG, không vòng từ cuối về đầu.

| Phím | Hành vi |
| --- | --- |
| `Tab` đầu trang | Liên kết bỏ qua hiện; Enter đưa focus vào `<main>` |
| `Tab`, `Shift+Tab` | Thanh đầu: ☰ → thương hiệu → hành động → theme → tài khoản; rồi **một** điểm dừng vào cây; rồi chân dải; rồi `<main>` (Tab không dừng ở `<main>`). 🚧 Từ 600px (ADR-0172 quyết định 6): ☰ → thương hiệu → nút quay lại, hành động của trang → hành động của `[coreTopbarEnd]` → theme → tài khoản → cây → chân dải → `<main>` — hành động của trang đứng trước cây điều hướng. Tiêu đề không là điểm dừng Tab (`tabindex="-1"`, [`PageHeader.md`](./PageHeader.md)) |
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
| Ô logo | Ô vuông bo góc, cạnh `--core-app-shell-brand-mark-size` (28px), bo `--core-app-shell-brand-mark-radius`, nền `--core-app-shell-brand-mark-bg` (màu chủ đạo `--core-color-bg-primary`, **tô đặc** — không dải chủ đạo → hồng như bản xem trước Pastel, người dùng chốt 2026-11-23; không phải màu nhấn `--core-color-bg-accent`), chữ viết tắt `shortName` đậm, `--core-app-shell-brand-mark-text` (trắng ở theme sáng) — đổi theme là đổi theo token, không giá trị trần |
| Ảnh logo | `CoreBranding.logoUrl` có giá trị thì ảnh thay chữ trong **cùng ô** — vẫn cùng cỡ, `alt=""` (trang trí). Có ảnh thì ô **không tô nền** — ảnh tự mang hình của nó |
| Tên | Tên sản phẩm `name` đậm, `--core-app-shell-brand-text`, một dòng cắt `…`; bên dưới tên đơn vị nhỏ `--core-app-shell-brand-subtitle-text`, rỗng thì không vẽ. 🚧 Bộ Pastel: khi dải đầy đủ, thương hiệu nằm trên cột tối và đọc `--core-app-shell-brand-text-on-sidebar`, `--core-app-shell-brand-subtitle-text-on-sidebar` (mục *Nền của khung*) |
| Dải icon | Chỉ còn ô logo (*Responsive*); chữ ẩn thị giác, không `display: none`. 🚧 Bộ Pastel: ô logo **thu nhỏ** `--core-app-shell-brand-mark-size-rail` và nằm gọn trong cột tối 56px (người dùng chốt 2026-11-23) — mục *Nền của khung* |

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

## Thẻ thanh đầu

🚧 **ĐÃ CHỐT — ĐANG THI CÔNG.** Người dùng duyệt bằng mắt 2026-11-23 một bản xem trước chụp từ màn Người dùng (API giả, CSS phủ tạm, không lưu trong git), qua phiên chính, rồi chốt thêm cùng ngày ba điểm: đường dẫn ở lại vùng nội dung, dưới 600px đầu trang ở lại vùng nội dung, chỉ trên nhánh dự án. Áp cho mọi màn trong khung, màn Core lẫn màn module. Mã chưa đổi — hàng *Thẻ thanh đầu* ở bảng đầu tệp. Cơ chế — từ 600px, `core-page-header` cấp 1 trong khung dời đúng một view, hàng chính của nó, lên chỗ neo của `core-topbar`; `CoreShellState` điều phối; API và màn không đổi: [ADR-0172](../../adr/0172-nhanh-du-an-dau-trang-cap-mot-trong-khung-len-the-thanh-dau-bang-cach-doi-mot-view-core-page-header-giu-api-man-khong-sua.md). Mục này khai hình và hành vi.

Phần thanh đầu bên phải cột thanh bên là **một** thẻ, **một chiều cao ở mọi màn** (người dùng chốt 2026-11-23). Từ 600px vùng nội dung không còn hàng chính của đầu trang.

| Khoản | Quy định |
| --- | --- |
| Nền · bo · bóng | Như khung [`DataGrid.md`](./DataGrid.md): `--core-topbar-card-bg` · `--core-topbar-card-radius` · `--core-topbar-card-shadow` (mặc định ở mục *Token dùng*). Đặc ở cả hai theme, không `backdrop-filter`, không viền riêng — viền sáng mảnh nằm trong bóng ([`../DESIGN.md`](../DESIGN.md) §5.1) |
| Vị trí, cỡ | Khe trên `--core-topbar-card-offset-block-start`; khe hai mép ngang `--core-topbar-card-offset-inline` — mép trái cách mép phải cột thanh bên, mép phải cách mép phải khung đúng khe đó, nên hai mép thẻ thẳng hai mép khung lưới bên dưới ở cả dải đầy đủ lẫn dải icon; dưới 600px không có cột, mép trái cách mép trái khung đúng khe đó. Cao: phần còn lại của `--core-layout-header-height` sau khe trên; đáy thẻ là đáy thanh đầu |
| Đệm trong | Đầu `--core-topbar-card-padding-inline-start`, cuối `--core-topbar-card-padding-inline-end`; nội dung căn giữa theo chiều dọc của thẻ |
| Nội dung, trái → phải | Hàng chính của đầu trang — nút quay lại, tiêu đề, thẻ trạng thái, mô tả, hành động của trang (`[corePageActions]`, ví dụ *Xuất báo cáo*); hình chữ ở [`PageHeader.md`](./PageHeader.md) → `[coreTopbarCenter]` (ẩn khi rỗng; chỗ so với hàng đầu trang chưa xét — *Cần chốt* 4) → `[coreTopbarEnd]` → nút giao diện → nút tài khoản. Hành động của trang đứng **trước** nút giao diện (người dùng chấp nhận mặc định phiên chính đề xuất 2026-11-23) và trước nhóm toàn cục của `[coreTopbarEnd]` — chỗ neo của ADR-0172 đứng trước khe đó |
| Đường dẫn, nội dung mặc định | **Ở lại đầu vùng nội dung** (người dùng chốt 2026-11-23, ADR-0172 quyết định 2, 4): đường dẫn của màn chi tiết là hàng đầu của vùng nội dung, trên khối đầu của trang; thẻ không cao thêm ở màn có đường dẫn. Đường dẫn là một `<nav>` ở `<main>`, nên theo thứ tự đọc nó đứng sau `<h1>` (quyết định 6) |
| Màn không có hành động ở tiêu đề | Nhóm hành động của trang không chiếm chỗ, không để khe; màn danh sách giữ nút ở thanh công cụ của lưới ([`PageHeader.md`](./PageHeader.md) mục *Khi nào dùng*) |
| Màn không có đầu trang cấp 1 (trang lỗi trong khung) | Chỗ neo trống; thẻ vẫn vẽ, mang nút giao diện, tài khoản; `<h1>` của [`EmptyState.md`](./EmptyState.md) ở `<main>` (ADR-0172 quyết định 6). Đầu trang cấp 2, ngoài khung: vẽ tại chỗ (quyết định 3) |
| Khe quanh thẻ | Trong suốt (`--core-topbar-bg`), lộ nền trang; không chữ, không control nào nằm ngoài thẻ trên phần này |
| Phần cột | Không đổi hình: nền cột tối liền từ đỉnh, ☰ và thương hiệu (mục *Nền của khung*). Thanh đầu cao hơn nên thương hiệu hạ xuống ngang hàng tiêu đề: phần cột chừa cùng khe trên `--core-topbar-card-offset-block-start`, ☰ và thương hiệu căn giữa trong phần còn lại — cùng đường tâm dọc với tiêu đề (người dùng chốt 2026-11-23, *Cần chốt* 14) |
| Tiêu đề đang tải | Theo `loading` của [`PageHeader.md`](./PageHeader.md): vùng tiêu đề giữ chiều cao một dòng, trống; thẻ không đổi cao |
| Tiêu đề dài, mô tả khi thẻ hẹp | Mô tả nhường chỗ trước — co tới sàn `--core-layout-item-min-sm`, hẹp hơn thì ẩn thị giác —, rồi tiêu đề một dòng cắt `…` kèm `Tooltip` (người dùng chốt 2026-11-23): [`PageHeader.md`](./PageHeader.md) mục *Kích thước* |
| Dưới 600px | Đầu trang về vùng nội dung như hôm nay (người dùng chốt 2026-11-23); thẻ **phủ trọn bề ngang** — khe trên, khe hai mép như khổ rộng — chứa ☰, thương hiệu, nút giao diện, tài khoản; đệm trong của thẻ thay cho đệm của phần cột (người dùng chốt 2026-11-23, *Cần chốt* 16) |

Chữ trong thẻ đọc tương phản trên `--core-color-bg-surface` ([`../DESIGN.md`](../DESIGN.md) §12.6, các cặp trên `surface`), không trên nền trang.

## API dự kiến

Bảng checklist — [`../../wiki-core/fe/05-component-library.md`](../../wiki-core/fe/05-component-library.md) §6.1, luật F70:

| # | Mục | Có / không áp dụng | Tên input, output, slot, khoá dịch, token hoặc lý do |
| --- | --- | --- | --- |
| 1 | Bốn quy ước | Có | `input()`/`output()` dạng hàm; `input.required` chỉ cho `activeRoute`; tên trung tính nghiệp vụ; không `ViewChild` — trạng thái chung qua `CoreShellState` |
| 2 | Điểm mở rộng | Có | Sáu khe chiếu `[coreTopbarStart]`, `[coreTopbarCenter]`, `[coreTopbarEnd]`, `[coreSidenavTop]`, `[coreSidenavFooter]`, `[coreShellBanner]` và nội dung mặc định; khối `loading`/`error`/`empty` của dải do component vẽ, chữ qua khoá dịch. 🚧 Thêm một chỗ neo nội bộ của `core-topbar` cho đầu trang, do `CoreShellState` điều phối — không khe, không input mới; nơi dùng không đổi gì ([ADR-0172](../../adr/0172-nhanh-du-an-dau-trang-cap-mot-trong-khung-len-the-thanh-dau-bang-cach-doi-mot-view-core-page-header-giu-api-man-khong-sua.md) quyết định 2, 3, 5) |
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

**Khe `[coreShellBanner]`** 🚧 *(đọc mã 2026-11-18, chưa chạy test)*: dải thông báo của **cả khung**, không của một màn — hàng riêng dưới thanh đầu, trên hàng (dải điều hướng | vùng nội dung), đứng yên ngoài `<main>` nên không cuộn theo vùng nội dung; trống thì ẩn hàng, không chiếm chỗ. Nơi dùng đổ một phần tử mang thuộc tính `coreShellBanner` vào khe — khung của sản phẩm từng dùng cho dải "Đang làm việc trong đơn vị" — 🚧 **bỏ 2026-11-27**, nút "Thoát" lên thanh đầu ([`../Screens/00-khung-ung-dung.md`](../Screens/00-khung-ung-dung.md)); khe giữ theo lời chốt 2026-11-27 (*Cần chốt* 18). Neo (đọc mã 2026-11-18, trước lời chốt bỏ dải; đọc lại 2026-11-27: khe, lớp `.core-app-shell__dai:empty` và ca `app-shell.khe-dai.spec.ts` còn; nơi dùng `platform/shell/shell.component.html` đã gỡ — chuỗi `coreShellBanner class="dai-lam-viec"` không còn): `shared/components/app-shell/app-shell.component.html`, chuỗi `<ng-content select="[coreShellBanner]" />`; `app-shell.component.scss`, chuỗi `.core-app-shell__dai:empty`; ca `app-shell.khe-dai.spec.ts`, chuỗi `không có dải: hàng của khe không chiếm chỗ`; nơi dùng `platform/shell/shell.component.html`, chuỗi `coreShellBanner class="dai-lam-viec"`. Khe không có input, output; với `scroll="page"` khe nằm trong luồng tài liệu (khung của sản phẩm dùng `container`).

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

- **Đã có hàng `luật web`, không lặp:** nút theme mở menu Sáng · Tối · Theo hệ điều hành, trong khi `dark-mode` khuyên tránh bộ chọn giao diện riêng của ứng dụng (hàng 15, LW5); thanh đầu và dải không làm mờ, không vật liệu kính (hàng 16, LW11 — ADR-0171 chỉ hoãn vế `backdrop-filter` cho bề mặt thẻ, khung không thuộc đó); trên nhánh dự án dải là cột tối đục, thanh đầu trong suốt trên nền trang, không vạch tách (ADR-0170); dải phủ dưới 600px theo điểm ngắt có tên (hàng 17, LW6).
- **Theo bảng dịch, không phải ngoại lệ:** cây tối đa hai cấp, nhóm mở bằng mũi tên, nút ☰ thu hẹp dải (hàng 62); tự thu hẹp dưới `$bp-nav` (hàng 63); chân dải chỉ mang thông tin phụ (hàng 20); tiêu đề trang nằm trong thẻ của thanh đầu, thương hiệu chỉ mang tên ứng dụng, không làm tiêu đề (hàng 19; chỗ đặt đổi 2026-11-23 — người dùng duyệt, mục *Thẻ thanh đầu*); icon mục **không** chọn một màu cố định, chỉ mục đang chọn nằm trên màu chủ đạo — `sidebars` cho phép màu cố định khi có mục đích rõ, ở đây là để màu chủ đạo chỉ nói *đang chọn* (hàng 64; người dùng chốt 2026-11-17 với icon xám trung tính trên dải sáng; trên nhánh dự án, bộ Pastel đổi sang icon `--core-color-icon-on-sidebar` trên cột tối, mục chọn nền chủ đạo — ADR-0170; mục *Trạng thái*, dòng `default`).
- **Bảy hàng cũ đã gỡ** vì chúng đo khác bản xem trước, không đo khác HIG, và ba trang trên không nói gì về chúng: liên kết bỏ qua, chân dải ngoài `<nav>` (`tro-nang`, giữ ở mục *Accessibility*); ba trạng thái tải, lỗi, rỗng của dải (`nghiep-vu`, giữ ở mục *Trạng thái*); menu tài khoản và mục "Ngôn ngữ" (`nghiep-vu`, giữ ở mục *Menu tài khoản*); màu avatar ở nút tài khoản (hình do [`Avatar.md`](./Avatar.md) quyết); nút theme và dải phủ nay thuộc hàng `luật web` ở trên.

## Ổn định bố cục, hiệu năng

Thanh đầu cao cố định `--core-layout-header-height` ở mọi trạng thái; 🚧 thẻ của nó cũng vậy — đổi trang, tiêu đề đang tải, có hay không mô tả và hành động của trang chỉ đổi nội dung trong thẻ, không đổi cỡ thẻ hay vị trí vùng nội dung (tiêu đề dài cắt `…`, không giãn thẻ — [`PageHeader.md`](./PageHeader.md) mục *Kích thước*); thẻ đặc, một bóng `--core-elevation-card`, không `backdrop-filter`. Dải có bề rộng cố định trong từng chế độ (`--core-layout-sidebar-width`, `--core-layout-sidebar-width-collapsed`). Trạng thái tải, lỗi, rỗng của dải đổi nội dung trong cùng khung, không đổi bề rộng; flyout, tooltip, menu tài khoản là lớp nổi, không chiếm chỗ; có hay không chân dải chỉ đổi chiều cao của chính chân, cột vẫn cao đúng khung ([`../DESIGN.md`](../DESIGN.md) §9.1). Chuyển giữa dải đầy đủ và dải icon đổi bề rộng vùng nội dung — do người dùng bấm hay do cửa sổ đổi, không do trạng thái dữ liệu; 🚧 mức Rõ (ADR-0173): bề rộng dải đổi một lần, không chuyển tiếp (giảm theo đo 2026-11-26); nhóm menu bên mở, đóng tức thì, không chuyển động (giảm theo đo 2026-11-26) — không còn ngoại lệ bố cục nào chạy ở khung. Tuân luật CSS của [ADR-0146](../../adr/0146-ngan-sach-hieu-nang-fe-co-trang-toi-da-100-dom-luoi-3000-do-cpu-4x-tren-may-dev-cam-backdrop-filter-bong-hai-lop.md): không `backdrop-filter` (khung không phải bề mặt thẻ — ADR-0171 quyết định 2), flyout và menu một bóng `--core-elevation-pop` (≤ 2 lớp), quầng của mục đang chọn `--core-elevation-sidebar-selected` (một mục, không phải bóng trên từng hàng), chuyển động chỉ trên thuộc tính §7 cho phép — `transform`, `opacity`, màu nền mục. Nền cột tối, nền trang trí là `background` nhiều lớp tĩnh — không chuyển động, không đổi theo trạng thái nên không gây dịch bố cục. Ngân sách DOM: không áp dụng — cây menu có ít mục.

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
| 16 | Thanh trên không mang tiêu đề trang; `<h1>` duy nhất là của `PageHeader` | 🚧 **đổi** (người dùng duyệt 2026-11-23): `<h1>` duy nhất là của `PageHeader` — **giữ**; vế *thanh trên không mang tiêu đề* hết hiệu lực từ 600px — tiêu đề hiện trong thẻ thanh đầu (mục *Thẻ thanh đầu*); chỉ trên nhánh dự án. `placement="topbar"` không quay lại: đường mới ở ADR-0172 | [TB] `không có input \`title\` — Topbar không mang tiêu đề trang`; [SH] ca `Topbar không mang tiêu đề trang` — khẳng định *không mang tiêu đề* đổi theo hàng này; khẳng định *đúng một `<h1>`* giữ ([E04] các ca `đúng một h1`) |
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
| 33 | Không animate `width` khi thu/mở dải | **bỏ có chủ đích** — bề rộng đổi tức thì ([`../DESIGN.md`](../DESIGN.md) §7). **Đổi lại 2026-11-26 (ADR-0173, chỉ trên nhánh dự án):** bề rộng chuyển tiếp, rồi cùng ngày giảm theo đo về đổi một lần — mục *Hành vi* hàng 1 | *chưa có ca* |
| 34 | Mục đang chọn: nền, màu chữ ở **mọi** mục; `aria-current` | **đổi** — nền và chữ đậm hơn ở mọi cấp, bỏ vạch mép trái | *chưa có ca* hình thức; `aria-current` — hàng 9 |
| 35 | Flyout ở dải thu gọn liệt kê con bằng `<a routerLink>` thật, giữ `aria-current` | **giữ** | *chưa có ca* |

## Do / Don't

- ✅ Hành động **cấp ứng dụng và tài khoản** đặt qua `[coreTopbarEnd]`; hành động của trang vào `PageHeader` (hiện trong thẻ thanh đầu) hay hàng công cụ của khung bảng.
- ✅ Truyền `activeRoute` và chuỗi **đã dịch**; khung không tự đọc router hay dịch khoá.
- ✅ Mục điều hướng là `<a routerLink>` thật mang vai `treeitem`; đúng một mục `aria-current="page"`.
- ✅ Một nút ☰ cho mọi chiều; ☰ và avatar ở mọi khổ.
- ✅ Chân dải ngoài `<nav>`.
- ❌ Không dựng tay `<nav>`, `<header>`, `<main>` của khung trong `platform/shell` — F27.
- ❌ Không dựng tiêu đề trang ngoài `PageHeader`: không chữ tiêu đề trong `[coreTopbarStart]`, `[coreTopbarCenter]`, không hàng tiêu đề thứ hai trong vùng nội dung.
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
| 10 | **Đã chốt (người dùng 2026-11-23, sau khi xem bản dựng):** ở dải icon ô logo cỡ `--core-app-shell-brand-mark-size-rail` (`--core-size-icon-lg`) nằm gọn trong cột tối 56px, cạnh nút ☰ thu về `--core-topbar-rail-action-size`; ba token tầng component đã có ở mã, `DESIGN.md` §12.4 ghi hàng `app-shell` — mục *Nền của khung* | Đã trả lời |
| 11 | **Đã chốt (người dùng 2026-11-23):** dưới 600px thanh đầu không vẽ phần cột tối, trong suốt trọn bề rộng; dải phủ khi mở là cột tối đầy đủ — mục *Nền của khung*, *Responsive* | Đã trả lời |
| 12 | **Đã chốt (người dùng 2026-11-23):** ô logo tô đặc `--core-color-bg-primary`, chữ `--core-app-shell-brand-mark-text` (trắng ở theme sáng); bỏ dải chủ đạo → hồng của bản xem trước — mục *Thương hiệu* | Đã trả lời |
| 13 | **Đã chốt (người dùng 2026-11-23):** khối trang trí dời xuống dưới vùng đầu trang, nằm sau dải thẻ; toạ độ mới ở `DESIGN.md` §12.4, mục *Nền của khung* chỉ trỏ tới đó | Đã trả lời |
| 14 | **Đã chốt (người dùng 2026-11-23) — phương án (b):** ☰ và thương hiệu trên cột tối căn theo dải của thẻ — phần cột chừa cùng khe trên `--core-topbar-card-offset-block-start`, nội dung căn giữa trong phần còn lại, cùng đường tâm dọc với tiêu đề trong thẻ. Không token mới. Mã hôm nay căn giữa trọn chiều cao thanh — bảng đầu tệp, hàng *Thẻ thanh đầu* | Đã trả lời |
| 15 | **Đã chốt ([ADR-0172](../../adr/0172-nhanh-du-an-dau-trang-cap-mot-trong-khung-len-the-thanh-dau-bang-cach-doi-mot-view-core-page-header-giu-api-man-khong-sua.md) quyết định 6, 2026-11-23 — trùng đề xuất (a) của lượt spec):** từ 600px hàng chính của đầu trang, kể cả `<h1>`, nằm trong `<header>` sau thương hiệu, trước `[coreTopbarEnd]`; thứ tự DOM trùng thứ tự nhìn; liên kết bỏ qua giữ đích `<main>` — mục *Accessibility* | Đã trả lời |
| 16 | **Đã chốt (người dùng 2026-11-23) — phương án (a):** dưới 600px đầu trang ở vùng nội dung như hôm nay, chỗ neo trên thanh đầu trống; thẻ **phủ trọn bề ngang** — khe trên, khe hai mép như khổ rộng — chứa ☰, thương hiệu, nút giao diện, tài khoản; đệm trong của thẻ thay cho đệm của phần cột. Thanh giữ một chiều cao `--core-layout-header-height` ở mọi khổ, không token mới | Đã trả lời |
| 17 | **Đã trả lời 2026-11-26 (người dùng):** dải tự thu hẹp, mở lại khi khung nhìn qua 1100px thì đổi **tức thì**; chỉ khi người dùng bấm nút thu, mở mới có cây mới mờ vào — bề rộng nay luôn đổi một lần (mục *Hành vi* hàng 1, [`../DESIGN.md`](../DESIGN.md) §7 *Khi nào KHÔNG animate*) | Đã trả lời |
| 18 | ~~Khe `[coreShellBanner]` sau khi dải "Đang làm việc trong đơn vị" bỏ~~ **Đã trả lời 2026-11-27 (người dùng, qua phiên chính): giữ khe.** Khung của sản phẩm không đổ gì vào khe; khe, lớp `.core-app-shell__dai` và ca `app-shell.khe-dai.spec.ts` ở lại, không thay đổi phá vỡ API — dự án hạ nguồn vẫn có chỗ cho dải thông báo cả khung. Cùng câu ở [`../Screens/00-khung-ung-dung.md`](../Screens/00-khung-ung-dung.md) *Cần chốt* 11 | Đã trả lời |

## Lịch sử quyết định

| Quyết định | Nội dung |
| --- | --- |
| Khuôn khung (2026-11-11, ADR-0140, người dùng duyệt) | Khung NXT — dải cao trọn khung, thanh trên trong cột phải, ngăn kéo modal dưới 1024px → ToolPage của Fiori — thanh đầu 52px phủ toàn bề rộng, dải 256/64 dưới nó, dưới 600px dải phủ. Vì sao: Fiori quyết hình thức và tương tác |
| Nút thu gọn (2026-11-11, người dùng chốt) | Nút riêng trong đầu dải → một nút ☰ ở thanh đầu cho mọi chiều. Vì sao: ToolPage |
| Mục chọn (2026-11-11, ADR-0140) | Vạch chỉ ở mục con → vạch ở mọi cấp, mục cao 32px cách 4px, bàn phím cây. Vì sao: `NavigationList` Horizon Compact |
| Tiêu đề trang (2026-11-11, ADR-0140) | `PageHeader` đặt được ở thanh trên → luôn ở đầu vùng nội dung, thanh đầu chỉ mang tên ứng dụng. Vì sao: Dynamic Page |
| Menu tài khoản (2026-11-11, ADR-0140) | Menu có nhãn đầu, mục đỏ cuối sau vạch ngăn → lớp nổi theo `ui5-user-menu`: đầu có avatar, danh sách, nút chân "Đăng xuất" không đỏ. Vì sao: chuẩn của UI5 Web Components Fiori cho thanh đầu; nghiệp vụ hai mục và vị trí cuối của Đăng xuất giữ |
| Tên token tầng component theo mã sinh (2026-11-11, phiên chính chốt theo uỷ quyền) | `--core-app-shell-sidenav-*`, `--core-app-shell-topbar-*` → `--core-sidenav-*`, `--core-topbar-*`. Vì sao: CSS chép từ NXT đọc tên NXT sau phép đổi tiền tố (ADR-0139 quyết định 3); đổi tên ở spec thay vì xin ngoại lệ mã — quy ước tên token tầng component hiện hành ở [`../DESIGN.md`](../DESIGN.md) §6.5 (câu §10 nơi lời chốt này được ghi lúc đầu đã gỡ khỏi `DESIGN.md`) |
| Mã riêng thay entry point (2026-11-12, phiên chính chốt theo uỷ quyền 2026-11-12) | Chép entry point `app-shell` của NXT rồi chỉnh bằng lớp `core.fiori` → mã riêng theo ToolPage; tên lớp `AppShellComponent`, `TopbarComponent`, `SidenavComponent`, `ShellState`, `shellStateOf`, `NavItem` → `CoreAppShell`, `CoreTopbar`, `CoreSidenav`, `CoreShellState`, `coreShellStateOf`, `CoreNavItem`. Vì sao: khung NXT khác ToolPage quá xa để chỉnh (ADR-0140 quyết định 28); tên giữ hợp đồng mà mã sinh gọi tới |
| Menu tài khoản (2026-11-12, phiên chính chốt theo uỷ quyền 2026-11-12) | Lớp nổi theo `ui5-user-menu` có đầu (avatar lớn, họ tên, đơn vị) và nút chân "Đăng xuất" → `Menu` theo `sap.m.Menu`: mục thường, "Ngôn ngữ", rồi "Đăng xuất" dồn cuối sau vạch ngăn; nút tài khoản `aria-haspopup="menu"`. Vì sao: bộ không có control `ui5-user-menu`; dùng lại `Menu` đã có, cùng bàn phím và nhịp lớp nổi neo |
| Nền mục dải khi rê (2026-11-12, phiên chính chốt theo uỷ quyền 2026-11-12) | "Nền chuyển theo nhịp của Horizon", không ghi số → `background-color` 0.3s `ease-in-out` đọc `--core-motion-duration-slow`; mục dải không thuộc luật "rê chuột đổi tức thì". Vì sao: số đo Horizon `NavigationList.less` § `@_sap_tnt_NavigationList_ItemTransition` — [`../DESIGN.md`](../DESIGN.md) §7 |
| Menu tài khoản (2026-11-12, phiên chính chốt theo uỷ quyền 2026-11-12 — **đảo** lời chốt cùng ngày ở hàng trên) | `Menu` theo `sap.m.Menu` → lớp nổi theo `ui5-user-menu`: đầu avatar `lg` + họ tên `<h2>` + đơn vị, danh sách `role="menu"`, chân "Đăng xuất" kiểu `ghost` không đỏ, `core-popover` với `aria-haspopup="dialog"`. Vì sao: ADR-0141 đã ghim `ui5-shellbar` của UI5 Web Components Fiori 2.28.1 làm chuẩn thanh đầu; `ui5-user-menu` là menu tài khoản đi cùng trong **cùng** gói ghim, còn OpenUI5 1.154 không có UserMenu. Còn lệch: bản toàn màn dưới 600px chưa có (*Cần chốt* 7). Mã đã làm đúng hướng này (`platform/shell/thanh-tai-khoan`) |
| Hình thức khung (2026-11-13, [ADR-0143](../../adr/0143-nguon-hinh-thuc-ios-don-gian-tu-dung-tren-token-va-cdk-bo-fiori-nxt-ha-co-tep-sinh-go-cong-cu-chep-mat-do-gon-menu-thu-hep.md), người dùng chốt) | Thanh đầu 52px, dải 256/64 theo ToolPage; nền mục chuyển 0.3s; vạch mép trái ở mọi cấp; mục một cỡ → thanh đầu `--core-layout-header-height` (42), dải `--core-layout-sidebar-width` (212) và `-collapsed` (56), bề rộng và nền mục đổi tức thì, mục chọn nền nhạt xanh không vạch, hai cỡ mục (cấp một, con), tự thu hẹp dưới 1100px không ghi lựa chọn. Dòng *Nguồn gốc*, *Mốc Fiori*, hai bảng *Ngoại lệ so với Fiori/NXT* → *Mốc nguồn*, *Ngoại lệ so với nguồn hình thức*. Vì sao: nguồn hình thức là ngôn ngữ iOS đơn giản; giá trị theo bản xem trước đã duyệt 2026-11-13; số đo cục bộ dùng bậc khoảng cách có sẵn (đệm thanh đầu `--core-space-inset-md`, khe `--core-space-gap-lg`, nút `--core-size-control-md`, đệm dọc vùng nội dung `--core-space-section-md`); bấm ☰ khi đang tự thu hẹp chỉ đổi tạm; bỏ menu tài khoản toàn màn |
| Mốc nguồn HIG, icon mục dải, đệm dưới (2026-11-17) | Dòng *Mốc nguồn* trỏ bản xem trước → HIG `sidebars`, `toolbars`, `layout`; bảy hàng ngoại lệ đo khác bản xem trước → gỡ, nội dung giữ ở thân spec. Icon mục không chọn chưa chốt (bảng dịch hàng 64; nay là dòng *Icon mục menu bên không chọn* ở `DESIGN.md` §11) → xám trung tính `--core-color-icon-subtle`, mục đang chọn màu nhấn — người dùng chốt. Đệm dọc vùng nội dung chỉ nêu một giá trị → nêu rõ cả trên lẫn dưới, khối cuối không chạm đáy khung nhìn. Vì sao: ADR-0153 quyết định 11, 12; kiểm HIG-web 2026-11-16 thấy khung lưới chạm đáy khung nhìn |
| Thương hiệu nổi bật (2026-11-17, người dùng chốt) | Thương hiệu là một dòng chữ hai tầng (tên ngắn đậm cạnh tên sản phẩm, tên đơn vị bên dưới), không logo → `core-brand`: ô logo 28px bo góc nền màu nhấn chữ viết tắt + tên đậm + tên đơn vị nhỏ; `CoreBranding.logoUrl` thay ô chữ; dải icon chỉ còn ô logo. Vì sao: người dùng tự kiểm màn `/quan-tri/nguoi-dung` và duyệt bản xem trước; token `--core-app-shell-brand-*` thay giá trị trần. Logo mặc định là chữ |
| 2026-11-18 (lượt dọn sau thi công) | Mục *API dự kiến* năm khe → sáu khe, thêm `[coreShellBanner]` (hàng riêng giữa thanh đầu và hàng dưới); đóng *Cần chốt* 7 của `00-khung-ung-dung.md` | Mã đã dựng khe này (đọc mã 2026-11-18) cho dải "Đang làm việc trong đơn vị"; spec mở rộng component có sẵn thay vì thêm component mới |
| Nền thanh đầu (2026-11-19, [ADR-0165](../../adr/0165-nhanh-du-an-dat-navy-dong-nen-vua-lam-mac-dinh-bang-token-core-them-token-nhan-va-phan-loai-cho-tag-badge-avatar-the-so-lieu-khong-gop-ve-main.md) quyết định 3; chỉ trên nhánh dự án) | Mặc định `--core-topbar-bg` `--core-color-bg-surface` → `--core-color-bg-header` (đậm hơn bề mặt một bậc, ngả sắc); "màu nhấn" của ô logo, icon mục đang chọn, vòng focus ô nhập ghi rõ là màu chủ đạo. Vì sao: người dùng duyệt bộ màu Navy + Đồng, nền mức Vừa — thanh trên đậm hơn thân; từ ADR-0165 "màu nhấn" là nhóm token đồng `--core-color-*-accent*` ([`../DESIGN.md`](../DESIGN.md) §2) |
| Đối chiếu sau W2 (2026-11-19) | Hàng *Nền thanh đầu đậm hơn bề mặt một bậc* của bảng đầu tệp từ "nợ W2, thanh đầu còn đọc bề mặt" → "đã về mã": `$topbar-bg` đọc `--core-color-bg-header`; thêm ca W3 làm bằng chứng. Giá trị thiết kế không đổi | Đọc lại mã 2026-11-19 sau lượt W2 của `frontend-expert`; nhãn giữ `🚧` vì còn các hàng nợ khác của bảng (harness, bàn phím cây, đo lại ba màn danh sách) và kết quả ca W3 |
| Bộ Pastel (2026-11-23, [ADR-0170](../../adr/0170-nhanh-du-an-thay-navy-dong-bang-bo-pastel-hai-che-do-nen-chu-trang-6e4efb-nen-trang-co-trang-tri-thanh-ben-chuyen-sac-vien-thuoc-component-giu-api.md) quyết định 3–5, [ADR-0171](../../adr/0171-nhanh-du-an-backdrop-filter-chi-o-core-card-tru-the-so-lieu-nen-dac-du-phong-do-cuon-tren-gpu-theo-adr-0146-va-thu-tay-khong-dat-thi-lui-cong-f79-chi-mien-card.md) quyết định 2; chỉ trên nhánh dự án) | Dải nền sáng `--core-color-bg-sidebar` đặc, thanh đầu nền `--core-color-bg-header` đậm hơn bề mặt, hai bên tách vùng nội dung bằng vạch hairline; mục chọn nền nhạt chủ đạo, icon mục không chọn xám trung tính, icon mục chọn màu chủ đạo (chốt 2026-11-17); nền trang một màu → cột thanh bên **tối, đục, chuyển sắc** ở cả hai theme, gồm cả phần đầu thanh đầu phía trên dải; thanh đầu trong suốt, không vạch; mục dải đọc nhóm `-on-sidebar`, mục chọn nền dải ngang chủ đạo (theme sáng từ nền mang chữ trắng `--core-color-bg-primary` sang một bậc sáng hơn, mọi điểm đạt 4,5:1 với chữ trắng — người dùng chốt 2026-11-23; theme tối dải sáng dần) chữ và icon `--core-color-text-on-primary`, quầng `--core-elevation-sidebar-selected`; vòng focus trong cột tối `--core-focus-ring-color-sidebar`; flyout giữ vai bề mặt; nền trang `--core-color-bg-canvas` cộng lớp trang trí `--core-color-bg-deco-*`. Token tầng component thêm: `--core-sidenav-bg-end`, `-divider`, `-focus-ring`, `-item-active-bg-end`, `-item-active-shadow`, `--core-topbar-toggle-text`, `-toggle-bg-hover`, `--core-app-shell-brand-text-on-sidebar`, `-brand-subtitle-text-on-sidebar`. Vì sao: khách không nhận Navy + Đồng; người dùng duyệt bản xem trước Pastel 2026-11-23, chấp nhận thanh bên tối chuyển sắc và nền trang trí; lời chốt 2026-11-17 về icon mục xám trung tính hết đối tượng vì dải không còn nền sáng |
| Bộ Pastel — lượt chốt sau (2026-11-23, người dùng chốt) | Mục thanh bên đang chọn theme sáng: nền đặc `--core-color-bg-primary` → dải ngang từ `--core-color-bg-sidebar-selected` sang một bậc sáng hơn, đạt 4,5:1 với chữ trắng ở mọi điểm (giá trị ở bảng token, tên `--core-color-bg-sidebar-selected`, `-selected-end` giữ). Cột thanh bên: bỏ hai quầng sáng mép phải — còn vệt sáng chéo, ánh mép phải phần trên, quầng giữa nửa dưới. Khối trang trí: chỉ nằm sau bề mặt thẻ, không sau chữ đặt thẳng trên nền trang — vị trí ở *Cần chốt* 13. Vì sao: người dùng duyệt sau khi xem số đo tương phản và ảnh bản xem trước |
| Bộ Pastel — trả lời *Cần chốt* 11–13 và một phần 10 (2026-11-23, người dùng chốt) | Khối trang trí theo toạ độ bản xem trước (khối tròn ngang dải đầu trang) → dời xuống dưới vùng đầu trang, sau dải thẻ; bảng hình học ở tệp này → chỉ còn màu, hình học ở `DESIGN.md` §12.4. Dải icon: ô logo vắt qua mép cột tối → thu nhỏ, nằm gọn trong cột tối (chỗ đặt còn ở *Cần chốt* 10). Dưới 600px: thanh đầu không vẽ phần cột tối, dải phủ là cột tối đầy đủ. Ô logo: tô đặc `--core-color-bg-primary`, không dải chủ đạo → hồng. Dải "Đang làm việc trong đơn vị": nền đặc `--core-app-shell-bg` hết bề ngang, cột tối dừng ở dải và nối lại ở hàng dưới. Vì sao: người dùng trả lời các câu hỏi của lượt spec trước |
| Bộ Pastel — dải icon và khối trang trí (2026-11-23, người dùng chốt sau khi xem bản dựng) | *Cần chốt* 10 "chỗ đặt ô logo ở dải icon còn mở" → ô logo `--core-app-shell-brand-mark-size-rail` (`--core-size-icon-lg`) cạnh nút ☰ thu về `--core-topbar-rail-action-size`, đệm `--core-topbar-rail-padding-inline`, khe `--core-topbar-rail-gap`, nằm gọn trong cột tối 56px — bốn token tầng component đã có ở mã (`shared/components/app-shell/_token.scss`, chuỗi `$brand-mark-size-rail:`), spec ghi theo lời chốt. Khối trang trí: toạ độ mới ở `DESIGN.md` §12.4; người dùng chấp nhận khối chồng tạm lên chữ khi cuộn. Vì sao: người dùng trả lời trên bản dựng, ghi ở `DESIGN.md` §11 dòng *Trả lời §10 câu 23 và các chi tiết hình* |
| Đối chiếu sau thi công bộ Pastel (2026-11-23) | Các hàng *Bộ Pastel* của bảng đầu tệp từ "chưa có, đọc mã 2026-11-23" → "**Có**", neo chuỗi ở mã nhóm B vừa dựng: cột tối, mục dải, phần đầu thanh trên, dải icon, ô logo đặc, nền trang trí theo toạ độ §12.4, dải đơn vị nền đặc; thêm `--core-sidenav-flyout-active-text` (có ở mã) vào *Token dùng*; dòng lịch sử 2026-11-11 trỏ câu §10 đã gỡ → trỏ `DESIGN.md` §6.5. Giá trị thiết kế không đổi. Nhãn giữ `🚧`: chưa có ca đo hình mới; ca `nền thanh đầu đọc --core-color-bg-header (đậm hơn bề mặt một bậc)…` còn đo theo ADR-0165 | Đọc mã sau lượt nhóm B của `frontend-expert` |
| Thẻ thanh đầu (2026-11-23, người dùng duyệt bằng mắt bản xem trước chụp từ màn Người dùng, qua phiên chính) | Thanh đầu `--core-layout-header-height` 42, phần bên phải cột trong suốt, không mang tiêu đề trang; tiêu đề ở đầu vùng nội dung (lời chốt 2026-11-11, ADR-0140) → thanh đầu 68 (`DESIGN.md` §11); phần bên phải cột thành **một thẻ** đặc cùng nền, bo, bóng khung lưới, khe trên `--core-space-section-md`, khe hai mép `--core-layout-page-padding-inline`, đệm `--core-space-inset-xl` · `--core-space-inset-lg`; trong thẻ — từ 600px — hàng chính của đầu trang (nút quay lại, tiêu đề, thẻ trạng thái, mô tả, hành động), cùng nút giao diện, tài khoản; thẻ một chiều cao ở mọi màn; thương hiệu trên cột tối hạ ngang hàng tiêu đề. Người dùng chấp nhận mặc định phiên chính đề xuất: hành động của trang trong thẻ, trước nút giao diện. Người dùng chốt cùng ngày: đường dẫn, nội dung mặc định ở lại đầu vùng nội dung; dưới 600px đầu trang ở vùng nội dung như hôm nay; chỉ trên nhánh dự án. Cơ chế và thứ tự DOM: [ADR-0172](../../adr/0172-nhanh-du-an-dau-trang-cap-mot-trong-khung-len-the-thanh-dau-bang-cach-doi-mot-view-core-page-header-giu-api-man-khong-sua.md) — `<h1>` trong `<header>`, đóng *Cần chốt* 15. Token tầng component thêm: `--core-topbar-card-bg`, `-radius`, `-shadow`, `-offset-block-start`, `-offset-inline`, `-padding-inline-start`, `-padding-inline-end`. Hàng 16 của *Danh sách hành vi* đổi; *Cần chốt* 14, 16 mở. Vì sao: người dùng duyệt bản xem trước 2026-11-23 |
| Thẻ thanh đầu — trả lời *Cần chốt* 14, 16 (2026-11-23, người dùng chốt theo đề xuất, qua phiên chính) | Căn dọc ☰ và thương hiệu chưa có quy tắc → **(b)** căn theo dải của thẻ, cùng đường tâm với tiêu đề. Thanh đầu dưới 600px chưa có hình → **(a)** thẻ phủ trọn bề ngang chứa ☰, thương hiệu, nút giao diện, tài khoản; đầu trang ở vùng nội dung. Vì sao: người dùng duyệt đề xuất của lượt spec |
| Chuyển động mức Rõ (2026-11-26, người dùng chốt; [ADR-0173](../../adr/0173-nhanh-du-an-chuyen-dong-muc-ro-tran-350-ms-chieu-ra-theo-duong-dong-cua-cdk-chuyen-trang-view-transitions-goc-do-tren-gpu-vuot-ngan-sach-thi-giam-dung-cho.md); chỉ trên nhánh dự án) | Bề rộng dải đổi tức thì, nhóm mở đóng tức thì với hai icon mũi tên, nền mục rê tức thì → bề rộng dải chuyển tiếp kéo theo thẻ thanh đầu và vùng nội dung, cây mới mờ vào theo nhịp bề rộng (một cây menu, không mờ chéo hai dải — người dùng chốt cùng ngày), nội dung phần đầu thanh đổi tức thì; nhóm giãn chiều cao, một mũi tên xoay; nền mục rê mượt hai chiều ([`../DESIGN.md`](../DESIGN.md) §7). Dải phủ dưới 600px giữ hoạt cảnh có sẵn. Thêm *Cần chốt* 17 — người dùng trả lời cùng ngày: tự thu hẹp qua 1100px đổi tức thì. Vì sao: người dùng thử ba mức trên bản xem trước chuyển động, chọn Rõ; ADR-0149 quyết định 6 vế bề rộng tức thì tạm hoãn trên nhánh |
| Giảm theo đo hiệu năng (2026-11-26, người dùng chốt; ADR-0173 qđ 9) | Bề rộng dải chuyển tiếp `--core-motion-duration-sidebar` (350ms) khi bấm ☰ → đổi một lần, không chuyển tiếp; giữ cây mới mờ vào (cùng token, 350ms). Vì sao: phép đo hiệu năng |
| Giảm thêm theo đo trên màn thật (2026-11-26, người dùng chốt; ADR-0173 qđ 9) | Nhóm menu bên: chiều cao giãn theo `--core-motion-duration-expand` 200ms → đổi tức thì (`--core-duration-0`), mũi tên xoay tức thì; nội dung vẫn mờ theo `--core-motion-duration-expand-content` 200ms. Vì sao: đo trên màn thật 2026-11-26: nhóm menu vượt ô ổn định — rơi 50 khung so với nền 4; ở bậc này hết vượt |
| Tắt chuyển động nhóm menu (2026-11-26, người dùng chốt; ADR-0173 qđ 9 bậc 3) | Nội dung nhóm mờ, trượt theo `--core-motion-duration-expand-content` 200ms → tức thì (`--core-duration-0`); chiều cao đã tức thì, mũi tên xoay tức thì như trước. Vì sao: đo lại trên màn thật 2026-11-26, khung rơi rAF/kết hợp, bật so với nền tắt riêng: 18/25 so với 5/18; 20/29 so với 7/21; 15/22 so với 11/17 — vượt cả ba lần ở bậc 2 |
| Bỏ dải "Đang làm việc trong đơn vị", nút "Thoát" lên thanh đầu (2026-11-27, người dùng chốt qua phiên chính) | Khe `[coreShellBanner]` mang dải `Alert` `warning` "Đang làm việc trong đơn vị … — Thoát", nền đặc hết bề ngang, cột tối dừng ở dải → khung của Core để khe trống (cột tối liền từ đỉnh tới đáy); nút "Thoát" của `platform/shell` đứng trong vùng cuối thanh đầu, ngay trước nút theme, mọi khổ, chỉ khi tài khoản vận hành đang làm việc trong một đơn vị. Hàng 10 *Hành vi* và dòng *Thanh đầu khi hẹp* ghi thêm nút; đoạn 4 của *Nền của khung* thành hình của khe. Khe giữ (người dùng chốt 2026-11-27, *Cần chốt* 18). Vì sao: dải kéo ngang toàn màn, tràn sang cả menu bên — người dùng thấy không hợp lý. Mã đã về cùng ngày (đọc mã 2026-11-27): nơi dùng gỡ, khe còn ở khung — test chưa chạy, chưa đối chiếu trọn |
| Trả lời *Cần chốt* 18 (2026-11-27, người dùng chốt qua phiên chính) | Khe `[coreShellBanner]` sau khi dải bỏ: chờ giữ hay gỡ → **giữ** (khe, `.core-app-shell__dai`, ca `app-shell.khe-dai.spec.ts` ở lại) | Không thay đổi phá vỡ API; dự án hạ nguồn còn chỗ cho dải thông báo cả khung |
