---
kind: lich-su
scope: core
verified: chua-doi-chieu
---

# Sidebar

> # 🗄️ TÀI LIỆU LỊCH SỬ
>
> **Spec đã rút ngày 2026-11-10 — đừng ghép vào screen spec nào, đừng dựng theo nó.** `Sidebar` không còn là một component riêng: NXT Design để dải điều hướng cùng entry point `packages/ui/app-shell` với thanh trên và khung (bản chụp `nxt-2026-11-10`), nên spec của nó gộp vào [`AppShell.md`](./AppShell.md) — hàng `app-shell` của [`../COMPONENTS.md`](../COMPONENTS.md) §3.1 ghi `Sidebar` và `Topbar` ở cột *thay cho* ([ADR-0131](../../adr/0131-thay-primeng-bang-component-tu-so-huu-theo-nxt-design-go-primeng-trong-lo-dau-roi-thay-tai-cho-trong-shared-components.md) quyết định 9, 10 và *Việc thi công*, pha 4). Rút vì gộp, không phải vì spec sai: mọi hành vi người dùng đã chốt — menu theo quyền, ba kênh cho mục đang chọn, ẩn nhóm rỗng, chân dải ngoài `<nav>` — có một hàng phân loại ở bảng *Danh sách hành vi của bản cũ và phân loại* của `AppShell.md`.
>
> | Trong file này | Thực tế hiện nay |
> | --- | --- |
> | Nhãn `🚧` cấp tệp; component `Sidebar` tự dựng ở `shared/components/sidebar/`, selector `app-sidebar` | Đã rút: không nhãn cấp tệp, không dòng ở mục lục — thủ tục [`../COMPONENTS.md`](../COMPONENTS.md) §8. Thay bằng `SidenavComponent`, selector `core-sidenav`, cùng thư mục `shared/components/app-shell/` — [`AppShell.md`](./AppShell.md) |
> | API: `items`, `mode`, `drawerOpen`, `activeRoute`, `state`, `modeChange`, `drawerClose`, `retry` | `items`, `state`, `collapsed` (`model()`), `collapsible`, `label`, `retry`. `activeRoute` lên `AppShellComponent`; `mode`, `drawerOpen`, `modeChange`, `drawerClose` bỏ — chế độ do khung quyết, trạng thái drawer ở `ShellState` |
> | Ba biến thể `expanded` · `collapsed` · `drawer` đổi theo `$bp-md`, `$bp-lg`; dải tự thu gọn ở khoảng giữa | Đầy đủ · dải icon · drawer; dải icon chỉ khi người dùng thu gọn, drawer dưới `$bp-lg`; không còn tự thu gọn — `AppShell.md` mục *Biến thể*, *Responsive* |
> | Khe `[sidebarFooter]`, chân dải ngoài `<nav>` | Khe `[coreSidenavFooter]`, vẫn ngoài `<nav>` |
> | Mục cha có cả `route` và `children` điều hướng được; ba kênh cho mục đang chọn gồm dải mép trái ở mọi mục | Mục có `children` chỉ mở/đóng; dải mép trái chỉ ở mục con đang chọn — hàng 10, 34 bảng hành vi của `AppShell.md`, mang lý do |
>
> Nguồn sống: [`AppShell.md`](./AppShell.md); bảng đối chiếu [`../COMPONENTS.md`](../COMPONENTS.md) §3.1. Từ ngày 2026-11-11 `AppShell.md` tả khung theo ToolPage của SAP Fiori Horizon 1.154 (thanh đầu phủ toàn bề rộng, một nút ☰, dải phủ dưới 600px); cột *Thực tế hiện nay* ở trên tả mã ngày 2026-11-10, chưa đổi theo đó.

**Nền:** tự dựng. Theo tiêu chí ở [`../COMPONENTS.md`](../COMPONENTS.md) §4, cây menu là đệ quy đơn giản, không thuộc nhóm "khó". Riêng dạng `drawer` ở màn nhỏ **bọc** [`Drawer.md`](./Drawer.md) `position: left` — bẫy focus, khoá cuộn nền, trả focus là hành vi khó và đã giải ở đó; chiều `shared/components/` dùng `shared/ui/` là chiều được phép ([`../../quy-uoc/fe-architecture.md`](../../quy-uoc/fe-architecture.md) §2.2). Bọc một component điều hướng của thư viện lại buộc phải đè style nặng, vì hình thức của nó gắn chặt với thương hiệu.

## Đã có → còn thiếu (F2, ADR-0037)

Component: `src/FE/src/app/shared/components/sidebar/sidebar.component.ts`. `platform/shell` dựng cả `Sidebar` và `Topbar` — không còn markup tay ở `shell.component.html`.

| Khoản | Đã có | Còn thiếu |
| --- | --- | --- |
| API | Đủ chữ ký spec: `items`, `mode`, `drawerOpen`, `activeRoute`, `state`, `modeChange`, `drawerClose`, `retry` | — |
| Icon của mục nav | **Đã cắt tiền tố `pi-` ở `platform/shell`** (Q64; đọc mã 2026-10-08): `shell.component.ts` chuỗi `icon: tenIconTran(muc.icon),` và hàm `export function tenIconTran(`; template `Sidebar` ghép `<i class="pi pi-{{ muc.icon }}"` (`sidebar.component.html`). Ca ``icon menu từ máy chủ có hay không có tiền tố `pi-` đều ra đúng một lớp icon ở Sidebar`` và `tenIconTran: cắt tiền tố, giữ tên trần, bỏ rỗng` (`shell.component.spec.ts`; người soạn chưa chạy test). Hợp đồng [meta-menu.md](../../contracts/meta-menu.md) §1.3 không đổi | — |
| Nhóm cấp một không còn mục con | **Có** (đối chiếu 2026-10-06, đọc mã + test xanh): `src/FE/src/app/core/menu/menu.mapper.ts` chuỗi `nut.route !== null \|\| nut.children.length > 0` lọc nhóm không route không con, đệ quy từ lá lên; `Sidebar` vẫn dumb. Test: `menu.mapper.spec.ts` chuỗi `không quyền nào trong nhóm "Quản trị"` và `một quyền trong nhóm` | Hình thức thật trên trình duyệt **chưa đo** |
| Biến thể `expanded` | Cây menu hai cấp, `<a routerLink>` thật, ba kênh cho mục đang chọn (nền, màu chữ, dải cạnh trái), `aria-current="page"` | — |
| Biến thể `collapsed` | — | Chưa dựng: bề rộng `--layout-sidebar-w-collapsed`, chỉ icon, flyout hiện nhãn khi hover/focus |
| Biến thể `drawer` | — | Chưa dựng: bọc `Drawer.md`, bẫy focus, khoá cuộn nền. `Drawer` **đã có** (`src/FE/src/app/shared/ui/drawer/drawer.component.ts`, mới biến thể `edit`, cho `position="left"` và giữ neo trái ở mọi ngưỡng — [`Drawer.md`](./Drawer.md) §"Đã có → còn thiếu"), nên không còn chặn; `Sidebar` chưa import nó |
| Ghi nhớ thu/mở | — | Chưa đọc/ghi `localStorage` — `mode` do `platform/shell` truyền cố định `'expanded'` |
| Responsive tự chuyển `mode` theo `$bp-md`/`$bp-lg` | — | Chưa có — không có logic đọc breakpoint; đây cũng là hiện trạng của `shell.component.scss` trước ADR này, không phải hồi quy mới |
| `state: 'loading'` | Một dòng chữ + không render gì khác | Còn thiếu: `SkeletonLoader.md` dạng vài dòng chữ nhật thay cho dòng chữ |
| `state: 'error'` / `'empty'` | Đủ: dòng chữ (empty) hoặc dòng chữ + nút Thử lại (error) | — |
| Liên kết "Bỏ qua tới nội dung chính" | Có, ở `shell.component.html` — đúng vị trí spec (thuộc khung, không thuộc `Sidebar`) | — |
| Chân dải — slot `[sidebarFooter]` chứa `Footer` (chốt 2026-10-08) | **Có** (đọc mã 2026-10-08, FE-1): `sidebar.component.html` bọc `<nav class="sidebar">` và chân dải trong khối ngoài `<div class="sidebar-khung">`; chân là `<div class="sidebar__chan"><ng-content select="[sidebarFooter]" />` **ngoài** `<nav>`, chỉ vẽ khi `mode() !== 'collapsed'`. `sidebar.component.scss` § `.sidebar-khung` là cột flex; § `.sidebar` cuộn riêng (`overflow-y: auto`), § `.sidebar__chan` khai `flex: none` — chân đứng yên ở đáy, không cuộn theo menu. `shell.component.html` đặt `<core-footer sidebarFooter variant="sidebar" size="sm"`; ca `Footer ở đáy Sidebar (biến thể sidebar, ngoài <nav>); không còn Footer sau main` (`shell.component.spec.ts`; người soạn chưa chạy test) | Chưa có ca kiểm trong `sidebar.component.spec.ts` cho slot. Nhánh `collapsed` (ẩn chân dải) chưa dựng nên chưa so với §"Chân dải" |

---

## Mục đích

Dải điều hướng chính của khung ứng dụng — cây menu, thu gọn được, và biến thành drawer ở màn nhỏ.

## Khi nào dùng / khi nào KHÔNG dùng

| Dùng | Không dùng |
| --- | --- |
| Điều hướng cấp cao nhất giữa các khu vực của ứng dụng | 🛑 Chuyển giữa các phần **trong cùng một trang** → [`Tabs.md`](./Tabs.md) |
| Ứng dụng có từ khoảng năm mục điều hướng trở lên | 🛑 Ứng dụng chỉ có hai, ba mục → để hết trong [`Topbar.md`](./Topbar.md); một dải trống 240px cho ba mục là phí chỗ |
| Điều hướng theo cây, có mục con | 🛑 Danh sách hành động theo bối cảnh → [`Toolbar.md`](./Toolbar.md) |
| | 🛑 Lọc dữ liệu theo nhóm → đó là bộ lọc, thuộc `Toolbar` |

## Biến thể

| Biến thể | Bề rộng | Khi nào |
| --- | --- | --- |
| `expanded` | `--layout-sidebar-w` (240px) | ≥ `$bp-lg`. Icon + nhãn |
| `collapsed` | `--layout-sidebar-w-collapsed` (64px) | `$bp-md` … `$bp-lg`, hoặc khi người dùng tự thu. Chỉ icon; hiện nhãn trong một lớp nổi khi hover hoặc focus |
| `drawer` | `Drawer` `left` cỡ `sm` — `--layout-drawer-w-sm`, trần 92vw ([`Drawer.md`](./Drawer.md) §Kích thước) | < `$bp-md`. Là [`Drawer.md`](./Drawer.md) biến thể `edit` (lớp phủ, bẫy focus), `title` là nhãn của `<nav>`; `Sidebar` chỉ đổ cây menu vào slot thân. Giữ neo trái ở mọi ngưỡng, không đổi sang `bottom` |

**Trạng thái thu/mở do người dùng chọn phải được ghi nhớ** giữa các lần vào. Người dùng thu sidebar là vì họ cần chỗ; bắt họ thu lại mỗi lần tải trang là hỏi lại một câu đã trả lời. Nhớ ở `localStorage` như lựa chọn theme ([`../DESIGN.md`](../DESIGN.md) §8) — hồ sơ người dùng không có trường này ([`../../contracts/profile.md`](../../contracts/profile.md)), và đó là lựa chọn theo máy, không theo người.

## Kích thước

| Khoản | Giá trị |
| --- | --- |
| Chiều cao mục nav | `--size-control-lg` (42px) |
| Đệm ngang mục nav | `--sp-5` |
| Khe icon → nhãn | `--sp-4` |
| Thụt lề mỗi cấp con | `--sp-6` |
| Đệm dọc quanh nhóm | `--sp-4` |
| Bo góc mục nav | `--radius-md` |
| Cỡ chữ nhãn | `--fs-sm`, `--fw-medium` |
| Cỡ chữ tiêu đề nhóm | `--fs-2xs`, `--fw-semibold`, `--ls-wide`, `--color-text-muted` |
| Nền | `--color-surface` |
| Viền phải | `--border-w` `--color-border` |
| Lớp | `--z-sidebar`; dạng `drawer` dùng lớp của `Drawer` |

**Dải cao trọn khung ứng dụng** (khung cao đúng `100dvh` — [`../Screens/00-khung-ung-dung.md`](../Screens/00-khung-ung-dung.md)). Bên trong là một cột: cây menu ở trên, **cuộn riêng** khi dài hơn chỗ; chân dải ở đáy, đứng yên — §"Chân dải".

**Chiều cao mục nav là `lg` (42px) chứ không `md`.** Vùng bấm điều hướng bị dùng liên tục và ở màn nhỏ dùng bằng ngón tay; 34px là đủ chuẩn nhưng chật.

**Cây menu tối đa hai cấp.** Cấp ba nghĩa là mục ở đó bị chôn quá sâu để tìm thấy, và ở biến thể `collapsed` thì đơn giản là không hiển thị nổi. Cần cấp ba thì đó là dấu hiệu nên có một trang danh mục trung gian. Ở `collapsed`, mục có con mở một **flyout**: chính `<ul>` con với từng `<li><a routerLink>`, định vị cạnh dải icon, cùng lớp nổi hiện nhãn ở §Trạng thái (`hover`); mở khi hover, focus hoặc bấm nút cha mang `aria-expanded`. 🛑 Không dùng [`Menu.md`](./Menu.md) — file đó cấm dùng cho điều hướng chính, và qua `Menu` thì mất `aria-current` lẫn liên kết thật. Mục nav không có số đếm: [`../../contracts/meta-menu.md`](../../contracts/meta-menu.md) không mang trường đó.

## Trạng thái

Trạng thái ở đây phần lớn là của **một mục nav**, không phải của cả dải.

| Trạng thái | Xử lý | Áp dụng |
| --- | --- | --- |
| `default` | Mục nav: chữ `--color-text`, icon kế thừa màu chữ, nền trong suốt | Có |
| `hover` | Nền `--color-surface-2`. Ở `collapsed` thì thêm một lớp nổi hiện nhãn, nền `--color-surface`, `--shadow-3`. Bọc `@media (hover: hover)` | Có |
| `focus-visible` | `outline` `--color-focus`, `outline-offset: -2px` (vòng nằm trong, vì mục nav sát mép dải). Ở `collapsed`, focus cũng bật lớp nổi hiện nhãn — người dùng bàn phím phải đọc được nhãn | Có |
| `active` | **Mục của tuyến hiện tại.** Ba kênh cùng lúc: nền `--color-brand-subtle`, chữ và icon `--color-brand-on-subtle`, dải `--border-w-accent` `--color-brand` ở mép trái | Có |
| `disabled` | Mục người dùng không có quyền vào: chữ `--color-text-disabled`, không hover, không bấm được. **Cân nhắc ẩn hẳn thay vì làm mờ** — xem dưới | Có |
| `loading` | Cây menu chưa về: [`SkeletonLoader.md`](./SkeletonLoader.md) dạng vài dòng chữ nhật. **Không** hiện một sidebar rỗng rồi mọc mục ra — nó làm bố cục nhảy | Có |
| `error` | Không tải được menu: một dòng chữ ngắn `--color-text-muted` + nút "Thử lại" cỡ `sm`. **Không** dùng [`NoticeBanner.md`](./NoticeBanner.md) — dải quá hẹp cho nó | Có |
| `empty` | Người dùng không có quyền vào mục nào: phần menu để trống, thay bằng một dòng giải thích — dòng chữ đó đã lấp khoảng trống nên **không** cần thêm logo. `Sidebar` không có prop hay seam thương hiệu nào để vẽ logo; seam đó (`CORE_BRANDING`) chỉ nối tới [`AuthCard.md`](./AuthCard.md) cho màn chưa đăng nhập ([`01-dang-nhap.md`](../Screens/01-dang-nhap.md)). Khu tài khoản và đường đăng xuất thuộc [`Topbar.md`](./Topbar.md), không thuộc `Sidebar` | Có |

**Ba kênh cho mục đang chọn là bắt buộc, không phải trang trí.** `--color-brand-subtle` chênh với `--color-surface` chỉ **1.25:1** ([`../DESIGN.md`](../DESIGN.md) §2.4) — dưới xa mọi ngưỡng. Dải cạnh trái `--color-brand` đạt 6.85:1 và màu chữ `--color-brand-on-subtle` đạt 7.47:1; chúng mới là thứ thật sự báo "bạn đang ở đây".

**Ẩn hay làm mờ mục không có quyền:** mặc định là **ẩn**. Một danh sách chức năng người dùng không bao giờ dùng được chỉ tạo thất vọng và làm menu dài ra. Ngoại lệ: khi tổ chức muốn người dùng biết chức năng đó tồn tại để đi xin quyền — lúc đó mới làm mờ, và phải có tooltip nói vì sao.

**Nhóm không còn mục con thì ẩn (chốt 2026-10-06).** ✅ **CÓ THẬT** (đối chiếu 2026-10-06, neo ở dòng bảng hiện trạng phía trên). Một mục cấp một không có `route` chỉ là nhãn nhóm; nếu sau khi lọc quyền nó không còn mục con nào thì **không hiện** — nhãn nhóm trống là ngõ cụt, người dùng bấm vào chẳng thấy gì. Cùng lý do với việc ẩn mục không có quyền ở trên, và là thông lệ của thanh điều hướng các hệ quản trị (GitHub Settings, Azure Portal không hiện nhóm rỗng). Luật áp đệ quy theo thứ tự: bỏ mục con không có quyền → bỏ nhóm không còn con → nếu cả cây rỗng thì `state` là `empty`. **Chỗ thi hành: mapper** (`src/FE/src/app/core/menu/menu.mapper.ts`, chuỗi `MenuNode` → `NavItem`; lúc đổi `MenuNode` sang `NavItem`), không phải `Sidebar` — `Sidebar` vẫn dumb, và mọi nơi khác dùng cùng dữ liệu menu (Topbar, flyout `collapsed`, drawer) nhận cây đã sạch. Mục có `route` mà không có con thì giữ. Kiểm: người dùng chỉ có quyền ngoài nhóm "Quản trị" → không có nhãn "Quản trị"; người dùng có đúng một quyền trong nhóm → nhóm hiện với một mục.

## Chân dải — chỗ của `Footer`

Chốt 2026-10-08 (người dùng): trong khung ứng dụng, [`Footer.md`](./Footer.md) nằm ở **đáy `Sidebar`**, không ở cuối `main` — lý do ở [`Footer.md`](./Footer.md) §Khi nào dùng.

| Khoản | Quy định |
| --- | --- |
| Cấu trúc | Khối ngoài của `Sidebar` là một phần tử **không mang vai trò**, xếp dọc hai phần: `<nav>` chứa cây menu (cuộn dọc riêng khi dài), rồi vùng chân. Vùng chân đứng **ngoài** `<nav>` — để `Footer` giữ vai trò `contentinfo` và không bị đọc như một phần của điều hướng ([`Footer.md`](./Footer.md) §Accessibility) |
| Nội dung | Slot nội dung `[sidebarFooter]`. `platform/shell` đặt `Footer` biến thể `sidebar`, cỡ `sm` vào đó; `Sidebar` không import `Footer` và không biết trong slot có gì — nó vẫn dumb, không nhận phiên bản hay bản quyền |
| Vạch ngăn | Do `Footer` vẽ (`showDivider`, vạch trên `--color-border-subtle`) — `Sidebar` không vẽ thêm |
| `expanded` | Vùng chân hiện, dính đáy cột; cây menu cuộn phía trên nó |
| `collapsed` | Vùng chân **không vẽ** — dải 64px không đủ chỗ cho chữ |
| `drawer` | Nội dung slot đi vào **slot chân** của [`Drawer.md`](./Drawer.md) điều hướng, dưới cây menu |
| `loading` · `error` · `empty` | Vùng chân vẫn hiện — ba trạng thái chỉ thay phần cây menu |

## Token dùng

| Nhóm | Token |
| --- | --- |
| Màu | `--color-surface`, `--color-surface-2`, `--color-text`, `--color-text-muted`, `--color-text-disabled`, `--color-border`, `--color-brand`, `--color-brand-subtle`, `--color-brand-on-subtle`, `--color-focus` |
| Chữ | `--fs-2xs`, `--fs-sm`, `--fw-medium`, `--fw-semibold`, `--ls-wide`, `--lh-snug` |
| Khoảng cách | `--sp-4`, `--sp-5`, `--sp-6` |
| Hình dạng | `--radius-md`, `--border-w`, `--border-w-accent` |
| Kích thước | `--layout-sidebar-w`, `--layout-sidebar-w-collapsed`, `--size-control-lg`, `--icon-md`; dạng `drawer` theo token của `Drawer` |
| Bóng | `--shadow-3` |
| Lớp | `--z-sidebar` |
| Chuyển động | `--dur-slow`, `--ease-standard` |

## Responsive

| Ngưỡng | Hành vi |
| --- | --- |
| ≥ `$bp-lg` | `expanded` cố định bên trái; phần nội dung lệch một khoảng bằng `--layout-sidebar-w` |
| `$bp-md` … `$bp-lg` | Mặc định `collapsed`; nhãn hiện qua lớp nổi khi hover/focus; người dùng mở rộng được |
| < `$bp-md` | `drawer` — ẩn hẳn, mở bằng nút hamburger ở [`Topbar.md`](./Topbar.md); lớp phủ và bẫy focus do `Drawer` gánh |
| < `$bp-xs` | Bề rộng chạm trần 92vw của `Drawer`; đóng khi chọn một mục |

Chuyển giữa `expanded` và `collapsed` chạy trong `--dur-slow` với `--ease-standard`; drawer trượt theo chuyển động của `Drawer`. Cả hai tắt khi `prefers-reduced-motion: reduce`.

🛑 **Không animate `width` khi thu/mở.** Nó bắt trình duyệt tính lại bố cục mỗi khung hình và kéo theo cả vùng nội dung. Với thu/mở thì chấp nhận chuyển tức thì còn hơn một animation giật.

## Accessibility

| Khoản | Yêu cầu |
| --- | --- |
| Thẻ | `<nav>` với `aria-label` nói đây là điều hướng gì ("Điều hướng chính"). `<nav>` chỉ bọc cây menu; vùng chân (§"Chân dải") nằm ngoài nó |
| Danh sách | `<ul>` / `<li>`; mục con là `<ul>` lồng trong `<li>` cha |
| Mục nav | `<a>` với `routerLink`. 🛑 Không `<div (click)>` — mất mở tab mới, mất copy link, mất mọi thứ |
| Mục hiện tại | `aria-current="page"` trên đúng một mục. Đây là kênh mà trình đọc màn hình dùng; ba kênh hình ảnh ở trên không thay được nó |
| Mục có con, **chỉ khi nhánh đó đóng/mở được** (hôm nay là flyout ở `collapsed` — dòng "Flyout ở `collapsed`" dưới đây) | `<button aria-expanded>` cho nút mở/đóng. Nhánh cha vừa điều hướng vừa mở rộng thì tách làm hai phần tử: liên kết và nút mở rộng. **Không áp dụng cho `expanded`**: biến thể này hiện tĩnh cả hai cấp, nhánh con luôn hiện và không đóng lại được (xem bảng "Đã có → còn thiếu" đầu file) — không có nút nào cần `aria-expanded` ở đây |
| Bàn phím | Tab đi qua từng mục theo thứ tự đọc. Enter kích hoạt. Mũi tên **không** bắt buộc — đây là danh sách liên kết, không phải widget menu |
| Drawer | Do [`Drawer.md`](./Drawer.md) §Accessibility gánh (biến thể `edit`): bẫy focus, Escape đóng, trả focus về nút hamburger |
| Flyout ở `collapsed` | Nút cha `aria-expanded`; các con là `<a routerLink>` thật trong `<ul>` nên `aria-current` và Tab giữ nguyên như khi `expanded`; Escape đóng flyout, trả focus về nút cha |
| Thu gọn | Nút thu/mở có `aria-label` đổi theo trạng thái và `aria-expanded` |
| Lớp nổi ở `collapsed` | Phải hiện khi **focus**, không chỉ khi hover. Chỉ hover là bỏ rơi hoàn toàn người dùng bàn phím |
| Bỏ qua điều hướng | Trang phải có liên kết "Bỏ qua tới nội dung chính" trước sidebar. Không có nó, người dùng bàn phím phải Tab qua toàn bộ menu ở **mọi** trang |
| Chữ | Nhãn menu qua i18n — [`../../RULES.md`](../../RULES.md) §7 F8 |

**Liên kết "bỏ qua tới nội dung chính" thuộc khung ứng dụng, không thuộc `Sidebar`** — nhưng nó chỉ có nghĩa vì `Sidebar` tồn tại, nên nó được ghi ở đây. Nó ẩn về mặt hình ảnh cho tới khi nhận focus.

## API dự kiến

| Tên | Chiều | Kiểu | Mặc định | Ghi chú |
| --- | --- | --- | --- | --- |
| `items` | input | `ReadonlyArray<NavItem>` | `[]` | Cây menu, tối đa hai cấp |
| `mode` | input | `'expanded' \| 'collapsed' \| 'drawer'` | `'expanded'` | `platform/shell` tính theo điểm ngắt và truyền xuống |
| `drawerOpen` | input | `boolean` | `false` | Chỉ có nghĩa ở `mode` là `'drawer'` |
| `activeRoute` | input | `string` | — | Bắt buộc. Truyền vào thay vì tự đọc router — đó là điều giữ component **dumb** |
| `state` | input | `'idle' \| 'loading' \| 'error' \| 'empty'` | `'idle'` | Một biến, không phải nhiều cờ |
| `modeChange` | output | `'expanded' \| 'collapsed'` | — | Người dùng bấm nút thu/mở |
| `drawerClose` | output | `void` | — | Escape, backdrop, hoặc chọn một mục |
| `retry` | output | `void` | — | |

**`NavItem`:** chữ ký đầy đủ ở [`../../quy-uoc/fe-ui-conventions.md`](../../quy-uoc/fe-ui-conventions.md) §9.

**Slot `[sidebarFooter]`:** nội dung chân dải, đặt bằng thuộc tính chọn `sidebarFooter` trên phần tử con — §"Chân dải". Không phải input: `Sidebar` không quyết gì về nội dung đó.

⚠️ **`icon` của `NavItem` là chỗ hai luật gặp nhau, và chỗ nối đã chốt (2026-10-06, Q64): `platform/shell` cắt tiền tố.** Icon của mục nav không đến từ nơi gọi mà đến từ máy chủ, và [`../../contracts/meta-menu.md`](../../contracts/meta-menu.md) §1.3 chốt rằng trên dây nó là **lớp CSS thật** (`pi-home`). Input `icon` của component Core thì nhận **tên trần** ([`../Icons.md`](../Icons.md) §5). Hai luật không mâu thuẫn — chúng nói về hai đoạn khác nhau của cùng một chuỗi — nhưng phải có một chỗ cắt tiền tố, và chỗ đó là `platform/shell`, cùng chỗ nó đã dịch `labelKey` thành `label`. Chỗ cắt đã được duyệt — không đổi hợp đồng, không để `Sidebar` tự cắt.

🛑 **`label` là chuỗi ĐÃ dịch, không phải khoá i18n.** Nhận khoá thì `Sidebar` phải inject service dịch để hiển thị được, và lúc đó nó không còn là component dumb — vi phạm [`../COMPONENTS.md`](../COMPONENTS.md) §5 và luật F11. Trang cha phân giải khoá rồi truyền cây menu xuống. Cái giá: đổi ngôn ngữ lúc chạy buộc trang cha dựng lại cây.

**`Sidebar` nhận cây menu qua `input()`, không tự gọi API.** Đây là ca đầu trong bảng "dễ nhầm" ở [`../COMPONENTS.md`](../COMPONENTS.md) §5: menu đến từ máy chủ nên nó *trông* như phải là smart, nhưng `platform/shell` — tầng smart inject phiên và menu — mới là chỗ lấy dữ liệu rồi truyền xuống. `Sidebar` không tự biết người đang đăng nhập là ai, cũng không tự biết menu của họ.

**`activeRoute` truyền vào chứ không tự đọc router** vì cùng lý do — và thêm một lý do thực dụng: nó làm component dựng lên được trong test chỉ với một chuỗi.

## Do / Don't

- ✅ Ba kênh cho mục đang chọn: nền, màu chữ, dải cạnh.
- ✅ `aria-current="page"` trên đúng một mục.
- ✅ Ghi nhớ lựa chọn thu/mở của người dùng.
- ✅ Ẩn mục không có quyền, đừng làm mờ — trừ khi có lý do rõ ràng.
- ✅ Lớp nổi ở `collapsed` phải hiện cả khi focus.
- ❌ Không quá hai cấp menu.
- ❌ Không dùng `<div>` làm mục điều hướng.
- ❌ Không animate `width`.
- ❌ Không để `Sidebar` tự gọi API.
- ❌ Không dùng `--color-brand-subtle` làm tín hiệu duy nhất.

## Cần chốt

| # | Câu hỏi | Ai trả lời được |
| --- | --- | --- |
| 1 | Có ô tìm kiếm trong menu khi cây lớn không? Nó cứu được cây dài nhưng cũng là dấu hiệu cây đang quá dài | Sau F3 — dự án hạ nguồn đầu tiên có trên vài chục mục |
| 2 | Bậc `sm` của `Drawer` (`--layout-drawer-w-sm`) có quá rộng cho một cây menu ở khoảng `$bp-sm` … `$bp-md` không? Bậc hẹp hơn là một bậc mới của thang `--layout-drawer-w-*` — không tự đẻ | Người dùng, khi có màn thật để nhìn |
| 3 | ~~Tiền tố `pi-` trong icon máy chủ trả về cắt ở đâu?~~ **Đã đóng 2026-10-06 (Q64):** `platform/shell` cắt khi đổi `MenuNode` sang `NavItem`; hợp đồng [`../../contracts/meta-menu.md`](../../contracts/meta-menu.md) §1.3 giữ nguyên, input `icon` của component Core giữ là tên trần | Đã trả lời |
