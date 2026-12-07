---
kind: luat
scope: core
verified: chua-doi-chieu
---

# Khung ứng dụng — màn hình

🚧 **ĐÃ CHỐT — ĐANG THI CÔNG.** Spec viết lại ngày 2026-11-11 theo **ToolPage của SAP Fiori Horizon 1.154** (lô 0b của [ADR-0140](../../adr/0140-fiori-horizon-nguyen-ban-quyet-ca-thi-giac-token-sinh-tu-tham-so-horizon-phong-72-icon-sap-tang-2-so-fiori-thanh-cong-chinh.md) quyết định 32; người dùng duyệt 2026-11-11). **Nghiệp vụ của khung giữ nguyên** — menu theo quyền, hồ sơ, đổi theme, đổi ngôn ngữ, đăng xuất, hộp hỏi thay đổi chưa lưu, đường lỗi chung ([ADR-0141](../../adr/0141-phong-72-tam-hoan-vi-giay-phep-giu-plus-jakarta-sap-icons-ve-bang-svg-v5-tam-lech-lon-fiori-nguoi-dung-duyet.md) quyết định 42). **Mã lô 2 đã về (đọc 2026-11-12):** `platform/shell` dựng khung ToolPage bằng mã riêng `core-app-shell`. Bảng dưới khai hình dạng mã **hôm nay** và đích của nó. Mục không có tên trong bảng thì chưa ai đối chiếu.

Khung bọc mọi màn sau khi đăng nhập: [`AppShell`](../Components/AppShell.md) gồm **thanh đầu phủ toàn bề rộng** (nút ☰, tên ứng dụng, nút theme, nút tài khoản), **dải điều hướng** bên trái dưới thanh đầu (chân dải là `Footer`) và vùng nội dung; mỗi màn con cấp tiêu đề qua [`PageHeader`](../Components/PageHeader.md) — 🚧 từ 600px hàng chính của nó (nút quay lại, tiêu đề, thẻ trạng thái, mô tả, hành động) hiện trong **thẻ** của thanh đầu, đường dẫn ở lại đầu vùng nội dung; dưới 600px đầu trang ở vùng nội dung như hôm nay (người dùng duyệt bằng mắt bản xem trước và chốt 2026-11-23; chỉ trên nhánh dự án; mã chưa đổi — [`AppShell`](../Components/AppShell.md) mục *Thẻ thanh đầu*, [ADR-0172](../../adr/0172-nhanh-du-an-dau-trang-cap-mot-trong-khung-len-the-thanh-dau-bang-cach-doi-mot-view-core-page-header-giu-api-man-khong-sua.md)). Khung giữ hai lớp nổi: **menu tài khoản** và **menu theme**. Màn con ([02](./02-trang-loi.md), [03](./03-ho-so-ca-nhan.md), [04](./04-trang-chu.md), [10](./10-nguoi-dung.md), [11](./11-vai-tro.md), [20](./20-don-vi.md), [40](./40-trung-tam-danh-muc-goc.md), [41](./41-trung-tam-lop-hoc-ghi-danh.md), [42](./42-trung-tam-diem-danh-hoc-phi-bao-cao.md), [43](./43-trung-tam-trang-chu-doanh-thu.md)) chỉ vẽ phần trong vùng nội dung. Trang chủ ([04](./04-trang-chu.md)) là trang chào của Core; dự án thay bằng trang chủ riêng qua `CORE_HOME` — ở `trung-tam-day-them` là trang chủ doanh thu ([43](./43-trung-tam-trang-chu-doanh-thu.md)): mọi người dùng của đơn vị thấy trang đó; trang chào của Core (04) chỉ còn cho tài khoản vận hành khi chưa làm việc trong một đơn vị (Q-73, người dùng duyệt 2026-11-27; cơ chế ghép ở ADR-0175). Khung không đổi: `/` vẫn về `/trang-chu`, thương hiệu vẫn trỏ `sauDangNhap`, menu không có mục trang chủ. Nghiệp vụ lấy từ các nguồn trích trong file — không chép lại.

**Lượt 2026-11-18 — [ADR-0159](../../adr/0159-quyen-theo-man-hinh-va-thao-tac-tren-danh-muc-co-san-trang-chi-tiet-vai-tro-thay-ma-tran-form-nguoi-dung-mang-vai-tro-van-hanh-toan-quyen-moi-don-vi.md) quyết định 8, 19 (người dùng chốt cùng ngày, đổi một điểm cùng ngày).** Tài khoản vận hành (*super admin*) làm việc trong **một** đơn vị nghiệp vụ mỗi lúc, vào từ hành động *Làm việc trong đơn vị này* ở màn Đơn vị ([20-don-vi.md](./20-don-vi.md)); trong lúc đó khung hiện **dải "Đang làm việc trong đơn vị … — Thoát"** ngay dưới thanh đầu, ở mọi trang, mọi khổ *(dải bỏ 2026-11-27 — đoạn kế)*. Mục menu "Đơn vị" và khu Đơn vị **chỉ tài khoản vận hành** thấy và dùng — người dùng đổi 2026-11-18: *admin nào thì quản lý đơn vị của admin đó, chỉ có superadmin là toàn quyền ở tất cả đơn vị*. Mục menu "Phân quyền" bỏ cùng màn ma trận. Mã chưa về — các mục viết lại ở lượt này là đích đến.

**Lượt 2026-11-27 — bỏ dải, nút "Thoát" lên thanh đầu** (người dùng chốt cùng ngày, qua phiên chính: dải kéo ngang toàn màn, tràn sang cả menu bên — thấy không hợp lý). 🚧 Dòng thông báo "Đang làm việc trong đơn vị … Mọi thao tác ghi vào dữ liệu của đơn vị này." **bỏ**; nút "Thoát" chuyển lên thanh đầu, cạnh nút giao diện (sáng/tối), **chỉ hiện** khi tài khoản vận hành đang làm việc trong một đơn vị; hành vi bấm giữ nguyên; tên truy cập nêu đơn vị, lời chú nêu đơn vị đang làm việc; tên đơn vị vẫn hiện ở thương hiệu thanh bên. **Mã đã về** (đọc mã 2026-11-27: `platform/shell/shell.component.html` không còn dải, có nút `class="thoat-don-vi"` ở thanh đầu — hàng cuối bảng *Có thật hôm nay*); test chưa chạy, chưa ai đối chiếu trọn; câu chữ mới người dùng duyệt 2026-12-04. Khe `[coreShellBanner]` của `AppShell` không còn nơi đổ vào ở Core — *Cần chốt* 11.

`AppShell` và `PageHeader` có spec riêng ở `Components/`; file này chỉ khai **cách khung ghép** chúng — khe nào chứa gì, trạng thái nào do `platform/shell` truyền xuống.

> **Khung:** chính là thứ file này mô tả. Tầng smart `platform/shell` inject phiên và menu, truyền xuống `AppShell` qua `input()` ([fe-architecture.md](../../quy-uoc/fe-architecture.md) §2.3).
> **Quyền:** không cần permission. Mọi tuyến qua `authGuard` và `mustChangePasswordGuard` ([fe-routing-guard.md](../../quy-uoc/fe-routing-guard.md) §2.1, §4). Cây menu do máy chủ lọc theo quyền ([meta-menu.md](../../contracts/meta-menu.md) §1.4).

## Có thật hôm nay → sẽ thành

Đường dẫn tính từ `src/FE/src/app/`; neo bằng chuỗi.

| Khoản | Có thật hôm nay (đọc mã 2026-11-12 trừ khi ghi khác) | Sẽ thành |
| --- | --- | --- |
| Khung dựng bằng `AppShell` — mã riêng theo ToolPage | `platform/shell/shell.component.html`, chuỗi `<core-app-shell [activeRoute]="activeRoute()">`, chuỗi `<core-topbar>`, chuỗi `<core-sidenav`; `shared/components/app-shell/app-shell.component.ts`, chuỗi `export class CoreAppShell` | Giữ |
| Thương hiệu ở thanh đầu | `shell.component.html`, chuỗi `<a coreTopbarStart class="thuong-hieu" [routerLink]="routes.sauDangNhap">` | Giữ |
| Liên kết bỏ qua | `shared/components/app-shell/app-shell.component.html`, chuỗi `class="core-app-shell__skip"` | Giữ — ngoại lệ trợ năng Q6 |
| Khung cao đúng `100dvh`, vùng nội dung cuộn dọc | `platform/shell/shell.component.scss`, chuỗi `block-size: 100dvh;`; `shared/components/app-shell/app-shell.component.scss`, chuỗi `.core-app-shell__main {` kèm `overflow: auto;` | Giữ |
| Tiêu đề trang | Trong vùng nội dung (đọc mã 2026-11-23): `shared/components/page-header/src/page-header.scss`, chuỗi `main > :has(> .core-page-header) {`; thanh đầu không mang tiêu đề — `shared/components/app-shell/topbar.component.ts`, chuỗi `Không mang tiêu đề trang` | 🚧 Từ 600px hàng chính trong thẻ thanh đầu, cùng nút theme và nút tài khoản; đường dẫn ở đầu vùng nội dung; dưới 600px như hôm nay (người dùng duyệt, chốt 2026-11-23) — [AppShell.md](../Components/AppShell.md) mục *Thẻ thanh đầu*; cơ chế ADR-0172 |
| Nút theme, menu theme, câu đọc `aria-live` | `shell.component.html`, chuỗi `(themeChangeRequested)="khiDoiTheme($event)"` và chuỗi `role="status" aria-live="polite"`; nút ở `platform/shell/thanh-tai-khoan/thanh-tai-khoan.component.html`, chuỗi `class="thanh-tai-khoan__theme"` | Giữ |
| Icon của mục menu `icon: null` | `platform/shell/shell.component.ts`, chuỗi `toMenuIconName(` | Giữ |
| Menu tài khoản — hai mục, theo `ui5-user-menu` | `shell.component.ts`, chuỗi `key: 'ho-so'` và chuỗi `key: 'dang-xuat'` (`danger: true`); lớp nổi ở `platform/shell/thanh-tai-khoan/thanh-tai-khoan.component.html`, chuỗi `<core-popover #menuTaiKhoan`: đầu avatar `lg` + họ tên + đơn vị, danh sách `role="menu"` ("Hồ sơ"), chân "Đăng xuất" kiểu `ghost` không đỏ (mục `danger` thành nút chân) | Giữ hai mục; hình theo `ui5-user-menu` — [AppShell.md](../Components/AppShell.md) mục *Menu tài khoản* (đảo chốt 2026-11-12); còn lệch: bản toàn màn dưới 600px chưa có — *Cần chốt* 7 ở đó |
| Mục "Ngôn ngữ" | `shell.component.html` không truyền `languages`; lớp chọn ngôn ngữ ở `platform/shell/thanh-tai-khoan/thanh-tai-khoan.component.html`, chuỗi `<ng-template #menuNgonNgu>` | Chỗ giữ — *Cần chốt* 2 |
| Tên đơn vị của phiên | `shell.component.html`, chuỗi `[tenantName]="nguoiDung()?.tenantName ?? ''"` và chuỗi `class="thuong-hieu__don-vi"` | Nhãn đọc của nút tài khoản, dòng phụ của thương hiệu |
| `Footer` ở chân khung | `shell.component.html`, chuỗi `coreSidenavFooter` trên `<core-footer`, kèm `variant="sidebar"` | Giữ — khe `[coreSidenavFooter]`, ngoài `<nav>` |
| Trạng thái menu: tải, lỗi kèm Thử lại, rỗng | Khung của sản phẩm vẽ vào khe `[coreSidenavTop]`: `shell.component.html`, chuỗi `@switch (menu.state())`, chuỗi `<core-skeleton variant="text"`, chuỗi `(click)="thuLaiTaiMenu()"` | Giữ hành vi; chỗ đặt (khung của sản phẩm hay `core-sidenav`) — [AppShell.md](../Components/AppShell.md) *Cần chốt* 6 |
| `unsavedChangesGuard`, đăng xuất hỏi trước | Đọc mã 2026-11-10: `core/guards/unsaved-changes.guard.ts`, chuỗi `export const unsavedChangesGuard`; đọc lại 2026-11-12: `shell.component.ts`, chuỗi `this.unsavedChanges.xinRoiTrang()` | Giữ nguyên |
| Đăng xuất | `shell.component.ts`, chuỗi `private async dangXuat()` | Giữ nguyên |
| Mục "Đơn vị" của đơn vị hệ thống | ✅ Đọc mã 2026-11-11: `src/BE/Core/CoreAndSkill.Core.Infrastructure/Tenants/CoreTenantSeedSource.cs`, chuỗi `"menu.he-thong-don-vi", "building"` | ADR-0159: mục hiện **chỉ cho tài khoản vận hành**, kể cả khi đang làm việc trong một đơn vị nghiệp vụ; cơ chế gác (khoá đặc quyền hay cờ) theo bản sửa của ADR-0159 sau lời người dùng 2026-11-18 — *Cần chốt* 6. Mục `quan-tri-phan-quyen` bỏ |
| Lỗi lớp xuyên suốt — hộp thông báo lỗi | `core/interceptors/error.interceptor.ts`, chuỗi `benHienLoi.hien(loi);` qua cổng `BEN_HIEN_LOI` (`core/hien-loi/ben-hien-loi.ts`); bản hiện thực `platform/shell/hien-loi/hien-loi-bang-hop.service.ts`, chuỗi `export class HienLoiBangHopService implements BenHienLoi`, cấp ở `app.config.ts`, chuỗi `{ provide: BEN_HIEN_LOI, useExisting: HienLoiBangHopService }` — [ADR-0142](../../adr/0142-loi-tu-tang-core-fe-hien-bang-hop-thong-bao-khong-bang-toast-co-bo-qua-toast-loi-doi-ten-man-tu-hien-loi.md) | Giữ — *Cần chốt* 5 đã đóng |
| 🚧 Đổi màn, chuyển động của khung (đã chốt 2026-11-26, [ADR-0173](../../adr/0173-nhanh-du-an-chuyen-dong-muc-ro-tran-350-ms-chieu-ra-theo-duong-dong-cua-cdk-chuyen-trang-view-transitions-goc-do-tren-gpu-vuot-ngan-sach-thi-giam-dung-cho.md) phương án F, chỉ trên nhánh dự án) | Mã đã về (đọc mã 2026-11-26), chưa đo: không View Transitions — một lời gọi ở composition root, `app.config.ts`, chuỗi `provideChuyenTrang(),`; logic đặt dấu khối ở `core/navigation/chuyen-trang.ts`, chuỗi `export function provideChuyenTrang(): EnvironmentProviders {`, chuỗi `afterNextRender(() => danhDauKhoiTrang(this.doc), { injector: this.injector });`; phần nhìn thấy ở `src/FE/src/styles/_chuyen-trang.scss`, chuỗi `$chu-man: '.core-app-shell__main > router-outlet ~ *';`, chuỗi `.core-app-shell__main [data-core-khoi-vao] {` | Đo ô *chuyển trang* của ADR-0173 qđ 9 — `test-engineer` |
| 🚧 Chế độ làm việc trong một đơn vị: dải → nút "Thoát" ở thanh đầu (đã chốt 2026-11-27) | **Có** (đọc mã 2026-11-27, sau thi công): `platform/shell/shell.component.html` — nút `coreButton` chuỗi `class="thoat-don-vi"` kèm `variant="secondary"`, `size="md"`, đặt trước `<app-thanh-tai-khoan` (nên đứng trước nút theme), `@if (lamViec(); as lv)`, `[attr.aria-label]="'khung.lamViec.thoatNhan' \| translate`, `[coreTooltip]="'khung.lamViec.dang' \| translate`, `(click)="thoatDonVi()"`; `shell.component.ts`, chuỗi `protected async thoatDonVi()` (hỏi `xinRoiTrang()` trước, rồi `leave`, rồi về `sauDangNhap`); `shell.component.scss`, chuỗi `.thoat-don-vi {`. **Đã gỡ:** `coreShellBanner`, `core-alert` và kiểu `.dai-lam-viec` khỏi `shell.component.html`, `.scss`. Khe `[coreShellBanner]` còn ở `shared/components/app-shell/app-shell.component.html`, chuỗi `<ng-content select="[coreShellBanner]" />` nhưng không ai đổ vào — người dùng chốt giữ khe 2026-11-27 (*Cần chốt* 11). Ca: `platform/shell/shell.lam-viec.spec.ts`, chuỗi `không còn dải thông báo nào`. Focus sau khi thoát (*Cần chốt* 12): `shell.component.ts`, chuỗi `this.khung().focusMainContent();` — gọi sau khi `leave` và điều hướng xong, nhánh huỷ hay `leave` hỏng không gọi; `shared/components/app-shell/app-shell.component.ts`, chuỗi `focusMainContent(): void {`; ca `shell.lam-viec.spec.ts`, chuỗi `focus vào vùng nội dung chính <main>` | Chưa có: focus sau khi thoát ở khổ dưới 600px khi dải phủ đang mở — `<main>` mang `inert` (`app-shell.component.html`, chuỗi `[attr.inert]="dangPhu() ? '' : null"`) nên chưa nhận focus; lời chú giữ cả câu *Mọi thao tác ghi…* như mã (*Cần chốt* 13, người dùng chốt giữ); chạy test; xem bằng mắt khổ rộng, hẹp, dưới 600px — `frontend-expert`, `test-engineer` |
| 📐 Chuông thông báo A16 ở khe `[coreTopbarEnd]` (đã chốt hướng 2026-11-28, ADR-0181 quyết định 6) | **Chưa có** (đọc 2026-11-28): `grep -rl 'core/notifications' src/FE/src` không in gì; khe `[coreTopbarEnd]` hôm nay không ai đổ vào | Dựng ở `platform/notifications` theo tệp [78](./78-nong-nghiep-khu-thong-bao-trong-ung-dung.md), gọi bốn endpoint của `contracts/notifications.md`; thêm vào khung ở `platform/shell` — `frontend-expert`, `CẦN CORE-REVIEW: FE` |

---

## Khung ứng dụng (mọi tuyến trong nhánh shell)

### Sơ đồ bố cục

Tên khe lấy theo [AppShell.md](../Components/AppShell.md) §API dự kiến.

```text
- body
  - core-app-shell (scroll="container") — cao ĐÚNG 100dvh, trang không cuộn ở mức body
    - liên kết "Bỏ qua tới nội dung chính" — do AppShell vẽ; ẩn tới khi nhận focus; đầu DOM
    - core-topbar — <header>, PHỦ TOÀN BỀ RỘNG, đứng yên ở đỉnh
      - nút ☰ (menu2) — mọi khổ: ≥600px thu gọn/mở rộng dải; <600px mở/đóng dải phủ
      - [coreTopbarStart] thương hiệu: liên kết về sauDangNhap chứa core-brand — ô logo 28px (chữ viết tắt shortName,
          hay ảnh logoUrl của CORE_BRANDING) + name đậm; dòng phụ: tên đơn vị của phiên (tenantName) — ẩn dưới 600px;
          dải ở dạng dải icon thì chỉ còn ô logo
      - 🚧 thẻ (AppShell.md mục Thẻ thanh đầu; mã chưa có) — chứa từ đây tới hết nút tài khoản:
          từ 600px hàng chính của PageHeader cấp 1 (quay lại, tiêu đề, thẻ trạng thái, mô tả, hành động) → các mục dưới
      - [coreTopbarEnd] — trống ở Core (chỗ cho trợ giúp, thông báo của dự án hạ nguồn)
      - 📐 chuông thông báo A16 (thêm 2026-11-28, ADR-0181 quyết định 6; chưa có mã) — đổ vào khe [coreTopbarEnd], đứng TRƯỚC nút "Thoát" và nhóm theme, tài khoản:
          Button chỉ-icon `bell` (ghost) kèm core-badge số chưa đọc ("99+" từ 100; ẨN khi 0); bấm mở panel Popover (danh sách mười thông báo mới nhất, đánh dấu đã đọc,
          liên kết "Xem tất cả" tới /thong-bao); hỏi số chưa đọc mỗi 60 giây khi tab đang hiện; thân panel cao tối đa `--core-size-dialog-md`
          (token kích thước sẵn có dùng làm chiều cao tối đa, không thêm token); hiện ở mọi khổ, không bao giờ ẩn — chi tiết ở [78-nong-nghiep-khu-thong-bao-trong-ung-dung.md](./78-nong-nghiep-khu-thong-bao-trong-ung-dung.md)
      - 🚧 nút "Thoát" (MỚI 2026-11-27) — CHỈ khi phiên mang workingTenant = true (auth.md §5); đứng NGAY TRƯỚC nút theme:
          Button secondary cỡ md, chữ "Thoát", không icon; tên truy cập "Thoát khỏi đơn vị {tenantName}";
          lời chú (Tooltip, dưới nút) nêu đơn vị đang làm việc; bấm → POST /api/v1/core/system/tenants/leave (tenants.md §7)
      - nút theme — nút trong suốt chỉ có icon, icon hiện giá trị đang áp → mở Menu theme
      - nút tài khoản: CHỈ Avatar cỡ sm (32px), không chevron → mở Menu tài khoản
    - KHÔNG còn dải "Đang làm việc trong đơn vị" (ADR-0159 quyết định 19 vẽ một hàng riêng dưới thanh đầu ở khe
        [coreShellBanner]; người dùng bỏ 2026-11-27 — dải kéo ngang toàn màn, tràn sang cả menu bên)
    - hàng dưới thanh đầu
      - core-sidenav — dải điều hướng (landmark điều hướng)
          đầy đủ | dải icon (người dùng bấm ☰) | dải phủ (dưới 600px) — theo AppShell
        - thân dải — cuộn riêng khi dài; hoặc, theo input `state`: khối đang tải · lỗi kèm Thử lại · rỗng
          - cây menu (role="tree") dựng từ danh sách phẳng của GET /api/v1/core/meta/menu; nhãn = bản dịch của labelKey
          - mục của tuyến hiện tại mang hình chọn (nền + vạch trái) và aria-current="page"
          - CHỈ tài khoản vận hành thấy: mục CẤP MỘT "Đơn vị" (icon building) → /he-thong/don-vi,
              đứng CUỐI cây — sau nhóm "Quản trị" (ADR-0159; quản trị đơn vị không thấy — người dùng đổi 2026-11-18)
        - [coreSidenavFooter] Footer `sidebar`, cỡ `sm` — NGOÀI landmark điều hướng; bản quyền, dòng dưới là phiên bản;
            không vẽ ở dải icon; ở dải phủ nằm cuối dải
      - vùng nội dung — <main>, đích của liên kết bỏ qua; vùng cuộn dọc của khung; KHÔNG đệm, KHÔNG trần bề rộng;
          nền --core-app-shell-bg; inert khi dải phủ mở
        - router-outlet — màn con, theo khuôn Dynamic Page:
            dải tiêu đề PageHeader tràn hai mép (đường dẫn hàng trên, tiêu đề, hành động phải)
            rồi phần nội dung đệm theo Dynamic Page
            🚧 từ 2026-11-23, từ 600px: hàng chính của PageHeader hiện ở thẻ thanh đầu; vùng nội dung bắt đầu
            bằng đường dẫn (nếu có) rồi khối đầu của màn, sau đệm trên --core-space-section-md
          màn danh sách lấp đúng chiều cao vùng nội dung → vùng nội dung không cuộn, chỉ thân bảng cuộn (ListScreen.md §4)
          màn khác cuộn theo nội dung
- Menu tài khoản — lớp nổi theo ui5-user-menu (core-popover), neo dưới-phải nút tài khoản
  - đầu (không bấm được): avatar cỡ lg, họ tên (h2), tên đơn vị
  - danh sách role="menu": Hồ sơ cá nhân → /ho-so
         Ngôn ngữ (chỉ khi CORE_I18N.languages ≥ 2; v1 không có, chỗ giữ) — chọn thì lớp nổi đóng và lớp nổi
           chọn ngôn ngữ mở, neo vào chính nút tài khoản
  - chân: nút "Đăng xuất" kiểu ghost, icon log — không đỏ, ngoài danh sách
  - dưới 600px: bản toàn màn của ui5-user-menu chưa có (🚧 AppShell.md Cần chốt 7)
- Menu theme — lớp nổi, neo vào nút theme
  - ba mục `menuitemradio`: Sáng · Tối · Theo hệ điều hành (ba giá trị của DESIGN.md §8);
      mục đang áp mang aria-checked="true"; chọn thì menu đóng
- vùng thông báo ẩn thị giác (aria-live="polite") — của platform/shell, dùng chung cho đổi theme và đổi ngôn ngữ
```

Số đo: token `--core-app-shell-*` qua [AppShell.md](../Components/AppShell.md); màn không thêm số đo. `Menu`, `Icon`, `Avatar`: [Menu.md](../Components/Menu.md), [Icon.md](../Components/Icon.md), [Avatar.md](../Components/Avatar.md).

**Tiêu đề trang đặt ở đâu.** 🚧 Từ 600px trong thẻ của thanh đầu, bên phải cột thanh bên; dưới 600px ở đầu vùng nội dung như hôm nay (người dùng duyệt, chốt 2026-11-23, chỉ trên nhánh dự án; mã hôm nay còn vẽ ở đầu vùng nội dung mọi khổ) — tiêu đề vẫn do `PageHeader` của màn con cấp; thương hiệu chỉ mang tên ứng dụng ([AppShell.md](../Components/AppShell.md) mục *Thẻ thanh đầu*, [PageHeader.md](../Components/PageHeader.md)). Mỗi trang đúng một `<h1>`.

| Quyết định bố cục | Căn cứ |
| --- | --- |
| Bố cục ToolPage: thanh đầu 52px phủ toàn bề rộng, dải 256/64px dưới nó, dưới 600px dải phủ | người dùng duyệt 2026-11-11 · [AppShell.md](../Components/AppShell.md) §Mốc Fiori |
| Khu tài khoản không có `loading`/`error` — `user` không bao giờ `null` trong khung | [fe-routing-guard.md](../../quy-uoc/fe-routing-guard.md) §3.2 · [07-auth-identity.md](../../wiki-core/fe/07-auth-identity.md) §2.1 |
| Mục "Ngôn ngữ" mở một lớp nổi riêng, không trải từng ngôn ngữ thành mục menu | [fe-ui-conventions.md](../../quy-uoc/fe-ui-conventions.md) §9 |
| Không có mục "Đổi mật khẩu" — đổi tự nguyện nằm trong màn hồ sơ | [03-ho-so-ca-nhan.md](./03-ho-so-ca-nhan.md) |
| Đăng xuất là nút gửi request, không phải liên kết; luôn ở cuối menu tài khoản | [D6](../../luong/D6-dang-xuat.md) §3 |
| Menu không khai cứng trong FE; khung **không** rẽ nhánh theo cờ `isSystemOperator` | [07-auth-identity.md](../../wiki-core/fe/07-auth-identity.md) §6 · [auth.md](../../contracts/auth.md) §3 |
| 🚧 **Nút "Thoát" ở thanh đầu** (người dùng chốt 2026-11-27) thay dải "Đang làm việc trong đơn vị": hiện theo trường `workingTenant` của phiên, không theo cờ `isSystemOperator` — chỉ phiên của tài khoản vận hành mang được `workingTenant = true`. Đứng **ngay trước nút theme** trong nhóm hành động cuối thanh đầu (nhóm toàn cục `[coreTopbarEnd]` đã đứng trước nút theme — [AppShell.md](../Components/AppShell.md) *Hành vi* hàng 10), nên cạnh nút giao diện như người dùng nói; mọi khổ, không ẩn. Là nút chữ `Button` `secondary` cỡ md bằng nút theme, không icon — dải `warning` kèm câu *Mọi thao tác ghi vào dữ liệu của đơn vị này* **bỏ**: cái còn lại báo người dùng đang ở trong một đơn vị là chính nút, lời chú của nó (giữ cả câu *Mọi thao tác ghi …* ở đó — người dùng chốt 2026-11-27, *Cần chốt* 13) và tên đơn vị ở thương hiệu. Tên truy cập nêu đơn vị (bắt đầu bằng chữ trên nút — WCAG 2.5.3); lời chú nêu đơn vị đang làm việc. "Thoát" là nút gửi request, không liên kết | Người dùng 2026-11-27; ADR-0159 quyết định 19 (dải, nay bỏ); [auth.md](../../contracts/auth.md) §5; [tenants.md](../../contracts/tenants.md) §7; [Button.md](../Components/Button.md); [Tooltip.md](../Components/Tooltip.md) |
| **Vào, ra chế độ làm việc** — vào từ màn Đơn vị ([20-don-vi.md](./20-don-vi.md)); ra bằng "Thoát" ở thanh đầu. Cả hai: hỏi trước nếu màn con còn thay đổi chưa lưu (hộp của `unsavedChangesGuard`, như đăng xuất); gửi request; xong thì làm mới phiên (`/auth/me`), nạp lại menu, xoá bộ nhớ đệm quyền và chế độ xem của đơn vị trước, rồi về trang đầu sau đăng nhập. Không giữ tuyến đang mở: dữ liệu của nó thuộc đơn vị khác | ADR-0159 quyết định 19, 20 (*bộ nhớ đệm FE phải làm mới khi vào, ra*); [tenants.md](../../contracts/tenants.md) §7 |
| **Đường vào khu hệ thống: đúng một mục ở dải điều hướng, chỉ tài khoản vận hành thấy.** Mục **cấp một** "Đơn vị", icon `building`, trỏ `/he-thong/don-vi`, đứng **cuối** cây — sau nhóm "Quản trị". Mã mục `he-thong-don-vi`, khoá nhãn `menu.he-thong-don-vi`. Mục đến từ dữ liệu menu như mọi mục khác — khung không rẽ nhánh theo cờ để vẽ nó; chỗ chặn thật là guard của tuyến và endpoint. Quản trị đơn vị **không** thấy mục này (người dùng đổi 2026-11-18). Cơ chế gác — khoá đặc quyền `core.tenant.manage` chỉ đến qua cờ vận hành, hay cờ `isSystemOperator` như trước — theo bản sửa của ADR-0159: *Cần chốt* 6. Vì sao cấp một, vì sao đứng cuối: như [ADR-0122](../../adr/0122-don-vi-he-thong-duoc-seed-mot-muc-menu-toi-he-thong-don-vi-moi-tai-khoan-cua-no-mang-co-van-hanh.md) — "Quản trị" là phạm vi trong một đơn vị, màn Đơn vị nhìn xuyên đơn vị; việc trong khu này hiếm | người dùng 2026-10-08, 2026-11-18 · ADR-0122 · ADR-0159 quyết định 8 · [meta-menu.md](../../contracts/meta-menu.md) |
| Khung cao **đúng** `100dvh`; thanh đầu đứng yên; vùng nội dung là vùng cuộn dọc duy nhất ở mức khung; màn danh sách lấp đúng chiều cao nên chỉ thân bảng cuộn | người dùng 2026-10-08 · [ListScreen.md](../Templates/ListScreen.md) §4 |
| Vùng nội dung không có trần bề rộng | người dùng 2026-10-08 · [DESIGN.md](../DESIGN.md) §6.1 |
| `Footer` ở khe chân của dải điều hướng, không ở cuối vùng nội dung | người dùng 2026-10-08 · [Footer.md](../Components/Footer.md) §Khi nào dùng |
| Tiêu đề chỉ ở `<h1>` của `PageHeader`, từ 600px hiện trong thẻ thanh đầu — vế *thanh đầu không mang tiêu đề trang* (2026-10-08, 2026-11-11) đổi 2026-11-23 trên nhánh dự án | người dùng 2026-10-08, 2026-11-11; người dùng duyệt bản xem trước 2026-11-23 · [PageHeader.md](../Components/PageHeader.md), [AppShell.md](../Components/AppShell.md) mục *Thẻ thanh đầu* |
| Tên đơn vị: đầu menu tài khoản, nhãn đọc của nút tài khoản, dòng phụ của thương hiệu ở thanh đầu — không vẽ trên nút | [AppShell.md](../Components/AppShell.md) bảng *Danh sách hành vi*, hàng 18, 30 |
| Không có hộp cảnh báo sớm hết phiên ở v1 — hết phiên xử lý khi gặp 401 bởi `SessionExpiryHandler` | [fe-api-client.md](../../quy-uoc/fe-api-client.md) §2.5 · [07-auth-identity.md](../../wiki-core/fe/07-auth-identity.md) §7.5, §10 · duyệt 2026-09-16 |

**Đổi ngôn ngữ khi đã đăng nhập.** `core-topbar` phát `languageChangeRequested` mang mã ngôn ngữ; khung đặt `pendingLanguage`, rồi: tải gói dịch → áp → ghi `preferredLanguage` qua `PUT /api/v1/core/profile` ([profile.md](../../contracts/profile.md) §2 — request mang cả ba trường sửa được nên khung đọc hồ sơ hiện tại, §1, để gửi lại đúng họ tên và số điện thoại) → `PUT` xong gọi `lamMoiPhien()` để phiên mang `preferredLanguage` mới ([fe-routing-guard.md](../../quy-uoc/fe-routing-guard.md) §3.3). Phải ghi hồ sơ vì ngôn ngữ mỗi lần đăng nhập áp theo `preferredLanguage` của phiên ([auth.md](../../contracts/auth.md) §5 · [08-i18n.md](../../wiki-core/fe/08-i18n.md) §7).

**Đăng xuất.** Bốn bước của [D6](../../luong/D6-dang-xuat.md) §3: `POST /api/v1/core/auth/logout` → dọn trạng thái cục bộ → lấy lại token chống giả mạo → về màn đăng nhập. Không kèm `returnUrl` ([fe-routing-guard.md](../../quy-uoc/fe-routing-guard.md) §8).

**Còn thay đổi chưa lưu ở màn con — hỏi TRƯỚC khi gửi request**, bằng đúng hộp của `unsavedChangesGuard` ([fe-routing-guard.md](../../quy-uoc/fe-routing-guard.md) §4.1); khung không dựng hộp thứ hai.

| Người dùng chọn | Khung làm gì |
| --- | --- |
| Ở lại | Đóng hộp. **Không** gửi request; phiên và thay đổi giữ nguyên |
| Rời đi | Gửi request, đi bốn bước trên. Câu trả lời dùng luôn cho lần điều hướng cuối — **không** hỏi lần hai |

### Ngoại lệ so với Fiori

Ngoại lệ **bên trong** `AppShell` (liên kết bỏ qua, ba trạng thái của dải, ghi nhớ thu gọn, chân dải, nút theme, màu avatar, phông) ở [AppShell.md](../Components/AppShell.md) §Ngoại lệ so với Fiori. Bảng này chỉ giữ **cách khung Core ghép nó**:

| # | Chỗ | Fiori (neo) | CoreAndSkill | Lý do | Vì sao |
| --- | --- | --- | --- | --- | --- |
| 1 | Thương hiệu | `ui5-shellbar` có logo cộng tên | Ô logo mặc định là chữ viết tắt (`CORE_BRANDING.shortName`) cạnh tên đậm và dòng phụ tên đơn vị; ảnh logo là tuỳ chọn của dự án (`CORE_BRANDING.logoUrl`), Core không kèm ảnh nào — [`AppShell.md`](../Components/AppShell.md) mục *Thương hiệu* (người dùng chốt 2026-11-17) | `nghiep-vu` | Core không có logo mặc định ([fe-architecture.md](../../quy-uoc/fe-architecture.md) §2.5); tên đơn vị là dữ liệu phiên đang hiển thị |
| 2 | Hành động toàn cục | `ui5-shellbar` có thông báo, tìm kiếm, chuyển sản phẩm | Khe `[coreTopbarEnd]`, `[coreTopbarCenter]` để trống. 📐 **Thêm 2026-11-28:** khe `[coreTopbarEnd]` chứa **chuông thông báo A16** (tệp [78](./78-nong-nghiep-khu-thong-bao-trong-ung-dung.md)) — một nút icon `bell` kèm số chưa đọc, mở panel danh sách; `[coreTopbarCenter]` và tìm kiếm, chuyển sản phẩm vẫn không dùng | — | Thông báo có nguồn: Core đã phát thông báo (việc nền kết thúc) mà chưa ai đọc được ([ADR-0181](../../adr/0181-nhanh-du-an-thong-bao-he-thong-gui-ngay-qua-inotificationpublisher-cung-giao-dich-khong-outbox-hen-gio-de-sau-khu-thong-bao-fe-a16-dung-o-core.md) quyết định 6); phần còn lại không có nguồn nghiệp vụ — chỉ chưa dùng |
| 3 | Mục bị khoá | `NavigationListItem` `enabled: false` vẫn hiện | Khung không truyền mục `disabled` cho quyền | `nghiep-vu` | Menu lọc theo quyền ở máy chủ ([meta-menu.md](../../contracts/meta-menu.md) §1.4) |

### Câu chữ

Câu không ghi nguồn: người dùng duyệt 2026-09-15 ([Screen.md](../Templates/Screen.md) §2). Không câu nghiệp vụ nào đổi ở lượt Fiori.

| Phần tử | Câu hiển thị | Khoá i18n | Nguồn |
| --- | --- | --- | --- |
| Chữ do `AppShell` tự vẽ: liên kết bỏ qua, nhãn nút ☰ theo chế độ, nhãn landmark điều hướng, chữ ba trạng thái menu, nút đóng menu tài khoản dưới 600px | Câu và khoá ở [AppShell.md](../Components/AppShell.md) §Khoá i18n: `khung.boQuaNoiDung`, `khung.dieuHuong.nhan`, `khung.dieuHuong.moDrawer`, `khung.dieuHuong.dongDrawer`, `khung.dieuHuong.thuGon`, `khung.dieuHuong.moRong`, `khung.dieuHuong.loiTai`, `khung.dieuHuong.trong`, `chung.thuLai`, `chung.dong` | theo `AppShell` | [AppShell.md](../Components/AppShell.md) |
| Nhãn mục menu | Bản dịch của `labelKey` — khoá **đến từ dữ liệu** | `menu.*` | [meta-menu.md](../../contracts/meta-menu.md) §1.2 |
| 📐 Chuông thông báo A16 (thêm 2026-11-28; chưa có mã) | Câu của chuông, panel và trang `/thong-bao` ở nhóm khoá `khuThongBao.*` (Core, `vi.json` của Core); câu của **từng mã thông báo** ở `khuThongBao.mau.<mã>.tieuDe` · `.noiDung` (Core khai mã của Core, dự án khai mã của mình ở `public/i18n-app/vi.json`); câu mới người dùng duyệt 2026-12-04 | `khuThongBao.*` | [78-nong-nghiep-khu-thong-bao-trong-ung-dung.md](./78-nong-nghiep-khu-thong-bao-trong-ung-dung.md) bảng *Câu chữ*; [`08-i18n.md`](../../wiki-core/fe/08-i18n.md) §2.3 |
| Nhãn mục "Đơn vị" — chỉ tài khoản vận hành | Đơn vị — trùng tiêu đề màn `donVi.tieuDe` đã duyệt | `menu.he-thong-don-vi` | [ADR-0122](../../adr/0122-don-vi-he-thong-duoc-seed-mot-muc-menu-toi-he-thong-don-vi-moi-tai-khoan-cua-no-mang-co-van-hanh.md) điểm 6 |
| Tên ứng dụng ở thương hiệu · tên đơn vị · tên từng ngôn ngữ | Dữ liệu, **không** qua khoá: trường `name` của seam `CORE_BRANDING` · `tenantName` của phiên · tên viết bằng chính ngôn ngữ đó | — | [fe-architecture.md](../../quy-uoc/fe-architecture.md) §2.5 · [auth.md](../../contracts/auth.md) §5 |
| `aria-label` nút theme (`aria-haspopup="menu"`) | Giao diện | `khung.theme.nhan` | duyệt |
| Chữ trên nút "Thoát" ở thanh đầu | Thoát | `khung.lamViec.thoat` | ADR-0159 quyết định 19 |
| Tên truy cập của nút "Thoát" (`aria-label`) — nêu đơn vị | Thoát khỏi đơn vị {{tenDonVi}} | `khung.lamViec.thoatNhan` | Người dùng 2026-11-27 (ví dụ *Thoát khỏi đơn vị {{ten}}*) |
| Lời chú (`Tooltip`) của nút "Thoát" — nêu đơn vị đang làm việc | Đang làm việc trong đơn vị {{tenDonVi}} ({{maDonVi}}). Mọi thao tác ghi vào dữ liệu của đơn vị này. | `khung.lamViec.dang` | Người dùng 2026-11-27 (lời chú nêu đơn vị đang làm việc); mã dùng lại khoá và nguyên câu cũ của thân dải — giữ cả câu ở lời chú còn là một cách nhắc người dùng đang ghi vào đơn vị nào — người dùng chốt giữ cả câu 2026-11-27 (*Cần chốt* 13) |
| Đọc lên qua `aria-live` của khung sau khi vào · sau khi thoát | Đã vào làm việc trong đơn vị {{tenDonVi}}. · Đã thoát khỏi đơn vị {{tenDonVi}}. | `khung.lamViec.daVao` · `khung.lamViec.daThoat` | — |
| Lỗi khi thoát | Câu dịch theo mã (`loi.<mã>`); mất kết nối → `loi.CORE.CLIENT.NO_CONNECTION` | `loi.<mã>` | [tenants.md](../../contracts/tenants.md) §7 |
| Ba mục `menuitemradio` Menu theme | Sáng · Tối · Theo hệ điều hành | `khung.theme.sang` · `khung.theme.toi` · `khung.theme.theoHeThong` | duyệt · [DESIGN.md](../DESIGN.md) §8 |
| Đọc lên qua `aria-live` sau khi đổi theme · đổi ngôn ngữ | Đã chuyển sang giao diện tối · Đã chuyển sang giao diện theo hệ điều hành · Đã chuyển sang giao diện sáng · Đã đổi ngôn ngữ giao diện | `khung.theme.daChuyenToi` · `khung.theme.daChuyenTheoHeThong` · `khung.theme.daChuyenSang` · `khung.ngonNgu.daDoi` | duyệt |
| `aria-label` nút tài khoản, tên lớp nổi menu tài khoản | Tài khoản {{hoTen}}, đơn vị {{tenDonVi}} — ghép **cả hai** vì nút chỉ có `Avatar` | `khung.taiKhoan.moMenu` | duyệt · [AppShell.md](../Components/AppShell.md) §Accessibility |
| Đầu menu tài khoản | **Có** — avatar `lg`, họ tên `<h2>`, tên đơn vị (đảo chốt 2026-11-12, theo `ui5-user-menu`); đọc mã 2026-11-12: `platform/shell/thanh-tai-khoan/thanh-tai-khoan.component.html`, chuỗi `class="menu-tai-khoan__dau"` | — | `ui5-user-menu` |
| Mục của menu tài khoản | Hồ sơ cá nhân · Ngôn ngữ (chỉ khi `CORE_I18N.languages` ≥ 2) · Đăng xuất (mục cuối) | `hoSo.tieuDe` · `chung.ngonNgu` · `xacThuc.dangXuat` | [profile.md](../../contracts/profile.md) tên card · [Icons.md](../Icons.md) §5 |
| Bản quyền ở `Footer` | Như màn Đăng nhập | `chung.chanTrang.banQuyen` | [01-dang-nhap.md](./01-dang-nhap.md) |
| Phiên bản ở `Footer` (mã commit lúc build, 7 ký tự; vắng mã thì không vẽ) | Phiên bản {{ma}} | `chung.chanTrang.phienBan` | duyệt · [Footer.md](../Components/Footer.md) §Phiên bản hiển thị |
| Hộp cảnh báo sắp hết phiên | **Bỏ** — v1 không có; nhóm khoá `khung.hetPhien.*` không khai | — | [07-auth-identity.md](../../wiki-core/fe/07-auth-identity.md) §10 · duyệt 2026-09-16 |
| Câu hỏi khi đăng xuất còn thay đổi chưa lưu | Câu chung của `unsavedChangesGuard` | khoá chung của guard | [fe-routing-guard.md](../../quy-uoc/fe-routing-guard.md) §4.1 |
| Thông điệp lỗi đăng xuất, lỗi ghi ngôn ngữ | Câu dịch theo mã; không có phản hồi (status 0) thì câu mất kết nối; 5xx không envelope → dòng dưới | `loi.<mã>` · `loi.CORE.CLIENT.NO_CONNECTION` | [fe-api-client.md](../../quy-uoc/fe-api-client.md) §2.2 |
| Thông điệp lỗi 5xx không envelope (proxy 502/504), mọi request — lớp xuyên suốt, không `traceId` | Máy chủ tạm thời không phản hồi, vui lòng thử lại sau. | `loi.CORE.CLIENT.SERVER_UNAVAILABLE` | [fe-api-client.md](../../quy-uoc/fe-api-client.md) §2.2 |
| Thông điệp phản hồi không hợp lệ — không mang envelope, status khác `0` và ngoài 5xx | Máy chủ trả về phản hồi không hợp lệ (mã HTTP {{maHttp}}). Vui lòng thử lại; nếu vẫn lỗi, báo quản trị viên kèm mã này. | `loi.CORE.CLIENT.INVALID_RESPONSE` | duyệt 2026-09-30 · [fe-api-client.md](../../quy-uoc/fe-api-client.md) §2.2 · [be-cqrs-handler.md](../../quy-uoc/be-cqrs-handler.md) §7.4 |

**Kênh của thông điệp lỗi đổi, nội dung không đổi.** Từ 2026-11-18 (người dùng chốt, quyết định 3) kênh chia hai: lỗi, cảnh báo **thường** của thao tác mà màn không tự hiện tại chỗ đi **toast** đỏ, vàng; lỗi **nặng** đi **hộp thông báo lỗi**; lỗi tại chỗ giữ tại chỗ; hết phiên (401) chỉ điều hướng, không hiện hộp. Phép chia đủ ở [fe-api-client.md](../../quy-uoc/fe-api-client.md) §2.2, đoạn *Kênh hiện lỗi*; hình toast ở [Toast.md](../Components/Toast.md). Trước đó (Q3, ADR-0141 quyết định 40) mọi lỗi lớp xuyên suốt đi hộp. Hộp thông báo lỗi — vẫn đủ câu, `traceId` và điều kiện hiện — theo Fiori `MessageBox.error` — một hộp mỗi lúc, lỗi trùng mã gộp, `traceId` ở vùng chi tiết kèm nhãn `chung.thongBao.maTheoDoi` ([ADR-0142](../../adr/0142-loi-tu-tang-core-fe-hien-bang-hop-thong-bao-khong-bang-toast-co-bo-qua-toast-loi-doi-ten-man-tu-hien-loi.md); *Cần chốt* 5 đã đóng).

### Trạng thái

Đường lỗi chung: [fe-api-client.md](../../quy-uoc/fe-api-client.md) §2.2, §2.5 · [fe-routing-guard.md](../../quy-uoc/fe-routing-guard.md) §8. Ba trạng thái của menu là `state` của `core-sidenav` ([AppShell.md](../Components/AppShell.md) §Trạng thái); `platform/shell` chỉ truyền `state` và nối `retry`.

- **mặc định** — dải điều hướng có cây menu, mục của tuyến hiện tại mang hình chọn và `aria-current`, chân dải có bản quyền và phiên bản; thanh đầu có ☰, thương hiệu, nút theme và nút tài khoản; vùng nội dung vẽ màn con với `PageHeader` của nó.
- **đang tải** — `state="loading"`: thân dải hiện vài dòng giữ chỗ ([Skeleton.md](../Components/Skeleton.md)) thay cây menu; thanh đầu, vùng nội dung vẽ ngay, nút ☰ bấm được. Khu tài khoản không có ca tải; tải nội dung thuộc màn con.
- **rỗng** — `state="empty"`: thân dải hiện câu `khung.dieuHuong.trong`; hồ sơ và đăng xuất vẫn ở menu tài khoản.
- **lỗi**:
  - Tải menu hỏng → `state="error"`: thân dải hiện câu `khung.dieuHuong.loiTai` kèm nút Thử lại. Request menu mang `MAN_TU_HIEN_LOI`: lỗi khác không hiện thông điệp, riêng 5xx và 403 `CORE.AUTH.*` vẫn hiện thông điệp lỗi kèm `traceId` ([ADR-0094](../../adr/0094-lop-loi-xuyen-suot-luon-toast-ke-ca-khi-man-tat-toast.md)). ✅ Đã đổi tên cờ và kênh (đọc mã 2026-11-12): `src/FE/src/app/core/http/api-result.model.ts`, chuỗi `export const MAN_TU_HIEN_LOI`; lỗi hiện bằng hộp thông báo qua `BEN_HIEN_LOI` ([ADR-0142](../../adr/0142-loi-tu-tang-core-fe-hien-bang-hop-thong-bao-khong-bang-toast-co-bo-qua-toast-loi-doi-ten-man-tu-hien-loi.md)).
  - 401 → `SessionExpiryHandler`: dọn phiên, về đăng nhập kèm `returnUrl`, không thông điệp.
  - 403 `CORE.AUTH.FORBIDDEN` → thông điệp lỗi, làm mới tập quyền **và nạp lại menu cùng bước**; ở lại màn.
  - 403 `CORE.AUTH.PASSWORD_CHANGE_REQUIRED` → interceptor **không hiện thông điệp, không điều hướng**: gọi `AuthService.lamMoiPhien()`, router chạy lại guard của URL hiện tại, `mustChangePasswordGuard` trả `UrlTree` sang màn đổi mật khẩu bắt buộc ([fe-routing-guard.md](../../quy-uoc/fe-routing-guard.md) §5.4 · [auth.md](../../contracts/auth.md) §11).
  - 429 → thông điệp lỗi kèm số giây chờ, trừ request đã tắt thông điệp.
  - Đăng xuất nhận 200 hoặc 401 → đã đăng xuất ([auth.md](../../contracts/auth.md) §4). Hỏng kiểu khác → thông điệp lỗi; **không** dọn trạng thái, ở lại màn, thử lại được ([D6](../../luong/D6-dang-xuat.md) §4).
  - Đổi ngôn ngữ: gói dịch hỏng → giữ ngôn ngữ cũ, thông điệp lỗi. Ghi hồ sơ hỏng → thông điệp lỗi; giữ ngôn ngữ vừa chọn cho phiên này.
- **làm việc trong một đơn vị** (tài khoản vận hành, `workingTenant = true`): 🚧 nút "Thoát" ở thanh đầu, trước nút theme, ở mọi trang — không còn dải dưới thanh đầu; thương hiệu, đầu menu tài khoản, nhãn đọc của nút tài khoản mang tên đơn vị đang làm việc (`tenantName` của phiên); menu là menu của đơn vị đó. Bấm "Thoát": hỏi trước nếu còn thay đổi chưa lưu, nút `loading`, gửi `leave`; thành công thì làm mới phiên, nạp lại menu, về trang đầu, đọc câu `khung.lamViec.daThoat`; nút bị gỡ vì phiên hết `workingTenant`, **focus chuyển vào `<main>`** (`tabindex="-1"`, đích liên kết bỏ qua) để không rơi về `<body>` — người dùng chốt 2026-11-27 (*Cần chốt* 12); mã đã đặt focus, trừ khổ dưới 600px khi dải phủ đang mở (hàng cuối bảng *Có thật hôm nay*). Hỏng → hộp thông báo lỗi của lớp xuyên suốt; nút ở lại, hết `loading`, bấm lại được. Không đang làm việc trong đơn vị (kể cả mọi tài khoản thường): không có nút, không chiếm chỗ. Hết phiên (401) trong lúc làm việc → đường chung về đăng nhập; đăng nhập lại thì **không** còn trong chế độ làm việc (chế độ sống trong phiên — [tenants.md](../../contracts/tenants.md) §7).
- **kiểm tra dữ liệu** — không áp dụng: khung không có form.
- **đổi màn** — 🚧 đã chốt ([ADR-0173](../../adr/0173-nhanh-du-an-chuyen-dong-muc-ro-tran-350-ms-chieu-ra-theo-duong-dong-cua-cdk-chuyen-trang-view-transitions-goc-do-tren-gpu-vuot-ngan-sach-thi-giam-dung-cho.md) phương án F, chỉ trên nhánh dự án; người dùng chốt 2026-11-26 sau khi đo: View Transitions nuốt cú bấm khoảng 250–450 ms sau đổi màn). Theo hàng *Chuyển trang* của [DESIGN.md](../DESIGN.md) §7, file này không đặt số:
  - Không View Transitions: trang cũ biến mất tức thì, không mờ trang; thanh đầu, thẻ thanh đầu, dải điều hướng đứng yên.
  - Chỉ chiều vào bằng CSS lúc dựng màn: vùng nội dung trượt lên; khi chuyển trang, các **khối** mờ vào lần lượt; khối chèn vào sau (dữ liệu về, thông báo bật lên) không chạy lại (người dùng chốt 2026-11-26). Khối là con trực tiếp của phần tử chủ màn trong vùng nội dung — đường dẫn rồi các khối của màn; dưới 600px đầu trang là khối đầu. Khối bọc nhiều thẻ kính thì chuỗi chạy trên từng thẻ, không trên phần tử bọc (§7 *Kính*). Màn không phải sửa.
  - Lần tải trang đầu (sau đăng nhập, F5): chỉ trượt, không khối lần lượt. Điều hướng chỉ đổi query hay fragment — đổi trang, lọc, tìm của lưới — không chạy gì; quyết ở logic của `core/navigation/chuyen-trang.ts`, không ở CSS.
  - Giảm chuyển động: không trượt; khi chuyển trang các khối mờ vào cùng lúc, mờ ngắn; không lần lượt.
  - Dải điều hướng thu, mở và nhóm mở, đóng: [AppShell.md](../Components/AppShell.md) mục *Hành vi*. Nút "Thoát" không chuyển động riêng.

### Responsive

Theo [AppShell.md](../Components/AppShell.md) §Responsive và [PageHeader.md](../Components/PageHeader.md) §Responsive; khung không thêm ngưỡng riêng. **Một ngưỡng của khung: 600px** (ToolPage).

| Ngưỡng | Cái gì đổi |
| --- | --- |
| Từ 600px | Dải điều hướng **ghim** bên trái dưới thanh đầu, đầy đủ hoặc dải icon khi người dùng bấm ☰; lựa chọn được `platform/shell` ghi nhớ. Chân dải hiện ở dạng đầy đủ, không vẽ ở dải icon |
| Dưới 600px | Dải điều hướng là dải phủ toàn bề rộng dưới thanh đầu, mặc định đóng; ☰ mở, đóng; `Esc`, chọn mục, chuyển trang cũng đóng; chân dải ở cuối dải phủ. Dòng phụ tên đơn vị của thương hiệu ẩn. Menu tài khoản thành lớp toàn màn kèm nút đóng |
| Mọi khổ | ☰, nút theme, nút tài khoản luôn hiện — ☰ là đường duy nhất tới điều hướng, avatar là đường duy nhất tới đăng xuất. 🚧 Nút "Thoát" luôn hiện khi đang làm việc trong một đơn vị — là đường duy nhất để thoát — và giữ đúng chiều rộng nội dung như nút theme, tài khoản: vùng giữa thanh đầu co trước, nút không bị che ([AppShell.md](../Components/AppShell.md) mục *Responsive*, dòng *Thanh đầu khi hẹp*). Tên đơn vị dài chỉ ở tên truy cập và lời chú, không làm nút rộng thêm |

**Ẩn đi đâu:**

- Họ tên và tên đơn vị không vẽ trên nút tài khoản; chúng nằm trong nhãn đọc của nút và ở đầu menu tài khoản.
- Tên đơn vị ở dòng phụ của thương hiệu — ẩn dưới 600px — vẫn có ở đầu menu tài khoản.
- Bản quyền và phiên bản ở chân dải — không vẽ ở dải icon — đọc được khi mở rộng dải hoặc trong dải phủ.

### Icon

Theo [Icons.md](../Icons.md) §5 — bộ SAP-icons v5.

| Chỗ | Icon |
| --- | --- |
| Nút ☰ · mở/thu nhánh menu | Do `AppShell` vẽ: `menu2` · `navigation-right-arrow` / `navigation-down-arrow` |
| Icon từng mục menu | Tên icon trong dữ liệu (`icon` của mục — [meta-menu.md](../../contracts/meta-menu.md) §1.3), tên SAP-icons v5; `icon: null` hay rỗng → `record` ([Icons.md](../Icons.md) §5.3); tên lạ không vẽ |
| Mục "Đơn vị" — chỉ tài khoản vận hành | `building` — giá trị đi trong dữ liệu seed |
| Nút "Thoát" ở thanh đầu (dải "Đang làm việc trong đơn vị" đã bỏ, người dùng chốt 2026-11-27) | Không icon — nút chữ |
| Nút theme và ba mục Menu theme | `light-mode` · `dark-mode` · `sys-monitor`, một icon mỗi giá trị; nút mang icon của giá trị đang áp |
| Nút tài khoản | `Avatar` chữ cái đầu của họ tên — không chevron |
| "Hồ sơ cá nhân" · "Ngôn ngữ" · nút "Đăng xuất" | `account` · `world` · `log` |

### Ảnh màn hình

Chưa có ảnh nào — repo chưa chụp màn nào ([CLAUDE.md](../CLAUDE.md) §3).

### Cần chốt

| # | Câu hỏi | Ai trả lời được |
| --- | --- | --- |
| 1 | ~~Đường vào nhìn thấy được tới khu `/he-thong`~~ **Đã đóng 2026-10-08:** cơ chế ở [ADR-0122](../../adr/0122-don-vi-he-thong-duoc-seed-mot-muc-menu-toi-he-thong-don-vi-moi-tai-khoan-cua-no-mang-co-van-hanh.md); nhãn, khoá, icon, vị trí ở bảng Quyết định bố cục | Đã trả lời |
| 2 | Lớp nổi chọn ngôn ngữ của mục "Ngôn ngữ": NXT chưa có, Fiori đặt ngôn ngữ trong hộp cài đặt của menu người dùng. Chưa có thì các dòng ở sơ đồ, ở *Đổi ngôn ngữ khi đã đăng nhập* và ở bảng Câu chữ chỉ giữ hợp đồng của khung | Người dùng, khi một bản cài có từ hai ngôn ngữ |
| 3 | Token điểm ngắt 600px chưa có ở [DESIGN.md](../DESIGN.md) §6.3; file này không ghi token để không thành nơi giữ ngưỡng thứ hai | `design-expert` khi viết lại `DESIGN.md` — [AppShell.md](../Components/AppShell.md) §Cần chốt 1 |
| 4 | ~~Màn nào chọn `PageHeader` `placement="topbar"`~~ **Đã đóng 2026-11-11:** `placement` bỏ theo Fiori — tiêu đề luôn trong vùng nội dung | Đã trả lời |
| 5 | **Đã đóng 2026-11-12 — hộp thông báo, đã nối** (phiên chính chốt theo uỷ quyền 2026-11-12; [ADR-0142](../../adr/0142-loi-tu-tang-core-fe-hien-bang-hop-thong-bao-khong-bang-toast-co-bo-qua-toast-loi-doi-ten-man-tu-hien-loi.md)): lỗi của lớp xuyên suốt đi cổng `BEN_HIEN_LOI` của `core/`, `platform/shell` hiện bằng hộp thông báo lỗi theo `MessageBox.error`, `traceId` ở phần chi tiết — bảng đầu tệp, hàng *Lỗi lớp xuyên suốt*. Câu hỏi lúc mở: hộp thông điệp (MessageBox, `traceId` ở phần chi tiết) hay dải thông điệp đầu vùng nội dung | — |
| 6 | Cơ chế gác mục "Đơn vị" và tuyến `/he-thong/don-vi` sau lời người dùng 2026-11-18 (*chỉ superadmin*): ADR-0159 quyết định 4, 18 cho khoá đặc quyền `core.tenant.manage` đến qua **cả** cờ bypass lẫn cờ vận hành — nay quản trị đơn vị không được vào. Giữ khoá đặc quyền nhưng chỉ cấp qua cờ vận hành, hay quay về `systemOperatorGuard` và `[RequireSystemOperator]`? Spec chỉ ghi *ai thấy*, không ghi cơ chế | `architect` (đang sửa ADR-0159) |
| 7 | **Đã đóng 2026-11-18 — thêm khe `[coreShellBanner]` vào `AppShell`:** dải "Đang làm việc trong đơn vị" là một hàng riêng dưới thanh đầu, đứng yên ngoài vùng cuộn; mã đã dựng theo phương án này (đọc mã 2026-11-18). Mô tả khe ở [AppShell.md](../Components/AppShell.md) mục *API dự kiến*. **Từ 2026-11-27 dải bỏ** (lượt 2026-11-27): khe không còn nơi đổ vào ở Core — *Cần chốt* 11 | Đã trả lời |
| 8 | Người dùng từng nêu một **ô chọn "Đơn vị đang làm việc" trên thanh trên cùng**, đổi được bất cứ lúc nào, chỉ super admin thấy. ADR-0159 chốt lối vào là hành động ở màn Đơn vị cộng dải có nút Thoát; spec theo ADR. Có thêm ô chọn đổi nhanh trên thanh đầu không? Nếu có: ô chọn một giá trị tìm theo máy chủ trên danh sách đơn vị đang hoạt động, đặt ở `[coreTopbarEnd]`, chọn là `enter` đơn vị mới — thanh đầu sẽ mang một control nhập liệu, và `/auth/me` chưa trả `id` của đơn vị đang làm việc | Người dùng |
| 9 | ~~Duyệt các câu chờ duyệt của lượt 2026-11-18~~ **Đã trả lời 2026-12-04 (người dùng): duyệt toàn bộ, tiền tố đã gỡ** | Đã trả lời |
| 10 | **Đã trả lời 2026-11-26 (người dùng):** phép đo cho thấy View Transitions nuốt cú bấm khoảng 250–450 ms sau đổi màn → lùi về chuyển trang không View Transitions (phương án F của ADR-0173) — dòng *đổi màn* ở mục *Trạng thái* | Đã trả lời |
| 11 | ~~Khe `[coreShellBanner]` của `AppShell` sau khi dải "Đang làm việc trong đơn vị" bỏ~~ **Đã trả lời 2026-11-27 (người dùng, qua phiên chính): giữ khe.** Khung của sản phẩm không đổ gì vào khe; khe, lớp `.core-app-shell__dai` và ca `app-shell.khe-dai.spec.ts` ở lại — không thay đổi phá vỡ API. [AppShell.md](../Components/AppShell.md) *Cần chốt* 18 | Đã trả lời |
| 12 | ~~Focus sau khi bấm "Thoát" thành công~~ **Đã trả lời 2026-11-27 (người dùng, qua phiên chính): focus vào vùng nội dung chính `<main>`** — quyết định đã chốt, dòng *làm việc trong một đơn vị* ở mục *Trạng thái*. Mã đã làm (đọc mã 2026-11-27: `shell.component.ts`, chuỗi `this.khung().focusMainContent();`) — phần còn thiếu ở hàng cuối bảng *Có thật hôm nay* | Đã trả lời |
| 13 | ~~Lời chú của nút "Thoát" ở thanh đầu: giữ cả câu hay rút~~ **Đã trả lời 2026-11-27 (người dùng, qua phiên chính): giữ cả câu** — *Đang làm việc trong đơn vị {{tenDonVi}} ({{maDonVi}}). Mọi thao tác ghi vào dữ liệu của đơn vị này.* Người dùng chốt giữ ý; câu chữ người dùng duyệt 2026-12-04 (*Cần chốt* 9) | Đã trả lời |
| 14 | **Thêm 2026-11-28 (📐):** chuông thông báo A16 ở `[coreTopbarEnd]` — vị trí, chu kỳ hỏi 60 giây (người dùng chốt qua phiên chính), chiều cao tối đa panel `--core-size-dialog-md` (chọn token sẵn có theo lời giao; nếu thấy sai nghĩa thì thêm token tầng component ở `DESIGN.md`), khoá dịch `khuThongBao.*` (Core `vi.json`; câu theo mã thông báo ở `i18n-app/vi.json`). Chi tiết và các câu còn mở ở tệp [78](./78-nong-nghiep-khu-thong-bao-trong-ung-dung.md) mục *Cần chốt*. Chạm Core FE → `CẦN CORE-REVIEW: FE` khi dựng | `frontend-expert`; người dùng |

## Hành vi giữ

[ADR-0131](../../adr/0131-thay-primeng-bang-component-tu-so-huu-theo-nxt-design-go-primeng-trong-lo-dau-roi-thay-tai-cho-trong-shared-components.md) quyết định 17, [ADR-0141](../../adr/0141-phong-72-tam-hoan-vi-giay-phep-giu-plus-jakarta-sap-icons-ve-bang-svg-v5-tam-lech-lon-fiori-nguoi-dung-duyet.md) quyết định 42, cho phần của **màn khung** — hành vi bên trong `AppShell` ghim ở bảng *Danh sách hành vi* của [AppShell.md](../Components/AppShell.md). Mục nghiệp vụ — luồng đăng xuất D6, hộp hỏi thay đổi chưa lưu, đường lỗi chung, menu theo quyền — là **giữ**. 🛑 Ca ghim hành vi nghiệp vụ không xoá; lượt Fiori chỉ đổi bộ chọn và phép đo hình thức.

Tệp ca ghim — khoá `S<n>`, đường dẫn tính từ `src/FE/src/app/`:

| Khoá | Tệp |
| --- | --- |
| S1 | `platform/shell/shell.component.spec.ts` |
| S2 | `platform/shell/shell.giu-hanh-vi-icon.spec.ts` |
| S3 | `platform/shell/lop-chong.spec.ts` |
| S4 | `platform/shell/lop-chong.giu-hanh-vi-toast.spec.ts` |
| S5 | `core/guards/unsaved-changes.guard.spec.ts` |
| S6 | `platform/shell/unsaved-changes-dialog/unsaved-changes-dialog.giu-hanh-vi-xac-nhan.spec.ts` |
| S7 | `shared/components/topbar/topbar.giu-hanh-vi-menu.spec.ts` |
| S8 | `core/interceptors/error.interceptor.spec.ts` |

| # | Hành vi | Phân loại | Ca đang ghim |
| --- | --- | --- | --- |
| 1 | Menu do máy chủ trả, lọc theo quyền; mục có tên icon hợp lệ thì đúng một phần tử icon trang trí, mục `icon: null` thì đúng một phần tử icon mặc định; tên lạ không làm vỡ menu và không có icon; nhãn và đích mỗi mục đúng | **Giữ**; icon mặc định `record`, tên SAP-icons — đổi dữ liệu giả, không đổi khẳng định | S2 các ca «mục gốc có tên icon …», «mục nhóm không route và mục con …», «icon chỉ là trang trí …», sáu ca tên lạ |
| 2 | Nhãn mục menu và nút tài khoản đổi sang câu đã dịch khi bảng dịch về muộn | **Giữ** | S1 «nút tài khoản và nhãn menu đổi sang câu đã dịch khi bảng dịch về» |
| 3 | Tải menu hỏng → trạng thái lỗi kèm Thử lại; bấm Thử lại thì tải lại; lỗi 5xx vẫn hiện kèm `traceId` | **Giữ** — kênh thông điệp theo Q3 | S1 «menu lỗi 500 → Sidebar ở trạng thái error, bấm Thử lại thì tải lại menu; toast kèm traceId» — phép đo kênh đổi, khẳng định *có `traceId`* giữ |
| 4 | Menu tài khoản: Hồ sơ → `/ho-so`; Đăng xuất ở cuối; bấm mục thì phát lựa chọn rồi đóng và trả focus về nút | **Giữ** — Đăng xuất thành nút chân của menu, vẫn cuối | S7 khối «menu tài khoản» |
| 5 | Nút theme mở menu ba mục `menuitemradio`; mục đang áp `aria-checked="true"`; chọn giá trị khác thì áp và đóng; chọn lại giá trị đang áp thì đóng, không đổi; `Esc` đóng và trả focus | **Giữ** | S7 khối «menu theme» |
| 6 | Chọn theme → `ThemeService.setPreference` rồi vùng `status` đọc đúng câu của giá trị | **Giữ** | S1 khối «đổi giao diện (khiDoiTheme)» — ba ca |
| 7 | Đăng xuất hỏi trước bằng hộp của `unsavedChangesGuard`; "Ở lại" không gửi request; "Rời đi" gửi request và không hỏi lần hai | **Giữ** | S5 «"Rời đi" qua guard → … KHÔNG hỏi lần hai» · S6 «"Ở lại" (Huỷ): hộp đóng …» · «"Rời đi": hộp đóng và Router đi tới /khac» |
| 8 | Đăng xuất hỏng sau khi đã chọn "Rời đi": ở lại màn, không dọn phiên, đăng ký thay đổi chưa lưu còn sống; bấm đăng xuất lại thì hỏi lại | **Giữ** | S1 «đăng ký thay đổi chưa lưu còn sống, không điều hướng; bấm đăng xuất lại thì HỎI lại» |
| 9 | Hộp "Rời trang?": focus khi mở, `Esc` và bấm nền là ở lại, khoá cuộn nền | **Giữ** hành vi; thứ tự nút và nút được focus theo [Dialog.md](../Components/Dialog.md) của lượt Fiori | S6 các ca «form dở: bấm Back → hộp role=alertdialog …», «Escape = ở lại …», «bấm nền = ở lại …» |
| 10 | Phiên đã kết thúc (401) mà form còn dở → tới `/dang-nhap` không mở hộp | **Giữ** | S5 «form dirty, gặp 401 → tới được /dang-nhap, không mở hộp "Rời trang?"» |
| 11 | Thông điệp lỗi nằm trên `Dialog` và hộp xác nhận ở mọi thứ tự mở | **Giữ** — áp cho kênh mới của thông điệp lỗi | S3 «toast lỗi nằm TRÊN Dialog và ConfirmDialog …» · S4 ba ca ở khối «Toast — lớp chồng» |
| 12 | Lớp lỗi xuyên suốt luôn hiện kèm `traceId`: 5xx, 403 `CORE.AUTH.*`; 401 không hiện; 429 hiện trừ request tắt thông điệp | **Giữ** — kênh theo Q3 | S8 · `src/FE/src/app/core/interceptors/error.interceptor.trace-id.spec.ts` |
| 13 | `Footer` ở đáy dải điều hướng, ngoài `<nav>`; không còn `Footer` sau vùng nội dung | **Giữ** | S1 «Footer ở đáy Sidebar (biến thể sidebar, ngoài <nav>); không còn Footer sau main» |
| 14 | Thanh trên không mang tiêu đề trang; `<h1>` duy nhất là của `PageHeader` | 🚧 **Đổi** (người dùng duyệt 2026-11-23): `<h1>` duy nhất của `PageHeader` — **giữ**; tiêu đề hiện trong thẻ thanh đầu — vế *không mang tiêu đề* hết hiệu lực; `placement="topbar"` không quay lại ([AppShell.md](../Components/AppShell.md) bảng *Danh sách hành vi*, hàng 16) | Lưới đo `<h1>` đúng một trong `main` — từ 600px `<h1>` nằm trong `<header>` (ADR-0172 quyết định 6), nên phép đo *trong `main`* đổi thành đo cả trang ở khổ đó; *đúng một* giữ |
| 15 | Khu tài khoản là một nút mở lớp nổi; nhãn đọc ghép cả họ tên và đơn vị | **Giữ** nút một, nhãn ghép; nút chỉ có `Avatar`; tên và đơn vị ở đầu menu tài khoản | S7 «đúng MỘT nút: avatar + tên + tên đơn vị …» — đổi phép đo theo DOM mới |
| 16 | Bóng thanh trên khi vùng nội dung đã cuộn | **Bỏ có chủ đích** — bóng của thanh đầu cố định theo Horizon | S1 «truyền `scrolled` cho Topbar theo vùng cuộn thật của main» — bỏ cùng input `scrolled` |
| 17 | Dưới `$bp-xs` nút theme dồn vào menu tài khoản | **Bỏ có chủ đích** — nút theme hiện ở mọi khổ | S7 các ca của mục "Giao diện" trong menu tài khoản — xoá cùng lớp cũ |
| 18 | Mục "Đơn vị" ở đơn vị hệ thống: một mục cấp một, đứng cuối cây, từ dữ liệu menu, khung không rẽ nhánh theo cờ | **Giữ** | Phía BE: `src/BE/Tests/CoreAndSkill.Core.IntegrationTests/Tenants/CoreTenantSeedMenuTests.cs`. Phía FE chưa có ca |

## Lịch sử quyết định

| Quyết định | Nội dung |
| --- | --- |
| Khuôn khung (2026-11-11, ADR-0140, người dùng duyệt) | Khung NXT — dải cao trọn khung, thanh trên trong cột phải, thương hiệu ở đầu dải, ngăn kéo dưới 1024px → ToolPage của Fiori — thanh đầu phủ toàn bề rộng mang ☰ và thương hiệu, dải dưới nó, dải phủ dưới 600px. Vì sao: Fiori quyết hình thức và tương tác; nghiệp vụ của khung giữ nguyên (ADR-0141 quyết định 42) |
| Tiêu đề trang (2026-11-11, ADR-0140) | Mặc định ở đầu trang, màn chọn được thanh trên → luôn ở dải tiêu đề Dynamic Page trong vùng nội dung. Vì sao: Fiori |
| Menu tài khoản (2026-11-11, ADR-0140) | Nhãn đầu, Đăng xuất đỏ sau vạch ngăn → lớp nổi theo `ui5-user-menu`, Đăng xuất là nút chân không đỏ. Vì sao: chuẩn thanh đầu của UI5 Web Components Fiori; hai mục và vị trí cuối giữ |
| Kênh thông điệp lỗi (2026-11-11, Q3 của ADR-0141) | Thông báo nổi vai lỗi → hộp hay dải thông điệp. Vì sao: MessageToast của Fiori chỉ cho thành công, thông tin; nội dung, `traceId` giữ |
| Kênh thông điệp lỗi (2026-11-12, phiên chính chốt theo uỷ quyền 2026-11-12) | Hộp hay dải thông điệp, chờ chốt → **hộp thông báo lỗi** theo `MessageBox.error` qua cổng `BEN_HIEN_LOI`, đã nối ở mã. Vì sao: [ADR-0142](../../adr/0142-loi-tu-tang-core-fe-hien-bang-hop-thong-bao-khong-bang-toast-co-bo-qua-toast-loi-doi-ten-man-tu-hien-loi.md); đóng *Cần chốt* 5 |
| Menu tài khoản (2026-11-12, phiên chính chốt theo uỷ quyền 2026-11-12 — **đảo** lời chốt cùng ngày trước đó) | `Menu` theo `sap.m.Menu` → lớp nổi theo `ui5-user-menu` (đầu avatar `lg` + họ tên + đơn vị, danh sách, chân "Đăng xuất" không đỏ). Vì sao: [AppShell.md](../Components/AppShell.md) *Lịch sử quyết định*, dòng "đảo"; còn lệch bản toàn màn dưới 600px |
| Chế độ làm việc trong một đơn vị, mục "Đơn vị" (2026-11-18, ADR-0159 quyết định 8, 19; người dùng chốt, đổi một điểm cùng ngày) | Tài khoản vận hành chỉ thấy khu Đơn vị, không vào được dữ liệu đơn vị nghiệp vụ; mục "Đơn vị" chỉ ở đơn vị hệ thống; menu có mục "Phân quyền" → vào làm việc trong một đơn vị từ màn Đơn vị, dải `warning` "Đang làm việc trong đơn vị … — Thoát" dưới thanh đầu; mục "Đơn vị" chỉ tài khoản vận hành thấy, quản trị đơn vị không; mục "Phân quyền" bỏ. Vì sao: người dùng muốn super admin toàn quyền ở mọi đơn vị, admin chỉ quản lý đơn vị của mình; ô chọn đơn vị trên thanh đầu chờ người dùng (*Cần chốt* 8) |
| Kênh thông điệp lỗi (2026-11-18, người dùng chốt) | Mọi lỗi lớp xuyên suốt → hộp thông báo lỗi → lỗi, cảnh báo thường → toast đỏ, vàng; lỗi nặng giữ hộp. Vì sao: toast gọn hơn cho lỗi thường; [ADR-0163](../../adr/0163-toast-goc-phai-duoi-bon-tone-moi-toast-tu-tat-loi-thuong-ve-toast-loi-nang-giu-hop-thong-bao-hop-theo-tone-o-chua-luu-la-cham-tron.md) sửa một phần ADR-0142. Phép chia ở [fe-api-client.md](../../quy-uoc/fe-api-client.md) §2.2, đoạn *Kênh hiện lỗi* |
| Tiêu đề trang trong thẻ thanh đầu (2026-11-23, người dùng duyệt bằng mắt bản xem trước chụp từ màn Người dùng, qua phiên chính) | Tiêu đề ở dải `PageHeader` đầu vùng nội dung, thanh đầu chỉ mang tên ứng dụng (2026-11-11) → phần thanh đầu bên phải cột thanh bên thành một thẻ chứa tiêu đề, mô tả, hành động của màn con, nút theme, nút tài khoản; vùng nội dung không còn hàng tiêu đề. Người dùng chốt cùng ngày: đường dẫn ở lại vùng nội dung, dưới 600px đầu trang ở vùng nội dung như hôm nay, chỉ trên nhánh dự án. Cơ chế: [ADR-0172](../../adr/0172-nhanh-du-an-dau-trang-cap-mot-trong-khung-len-the-thanh-dau-bang-cach-doi-mot-view-core-page-header-giu-api-man-khong-sua.md). Hình, số đo: [AppShell.md](../Components/AppShell.md) mục *Thẻ thanh đầu* (*Cần chốt* 14, 16 người dùng chốt cùng ngày — ☰ và thương hiệu căn theo dải thẻ; dưới 600px thẻ phủ trọn bề ngang chứa ☰, thương hiệu, nút theme, tài khoản); [PageHeader.md](../Components/PageHeader.md) mục *Kích thước* (*Cần chốt* 5, 6 chốt cùng ngày — mô tả nhường chỗ rồi tiêu đề cắt `…`). Nghiệp vụ của khung không đổi |
| Đổi màn, chuyển động của khung (2026-11-26, người dùng chốt; ADR-0173; chỉ trên nhánh dự án) | Đổi màn tức thì → chuyển cảnh gốc của View Transitions, vùng nội dung trượt, khối của màn mới mờ vào lần lượt, bỏ qua lần đầu và điều hướng chỉ đổi query (dòng *đổi màn* ở *Trạng thái*); thêm *Cần chốt* 10 có điều kiện. Vì sao: người dùng chọn mức Rõ trên bản xem trước chuyển động |
| Khối chỉ hiện lần lượt lúc chuyển trang (2026-11-26, người dùng chốt sau lượt thi công; ADR-0173) | Khối của trang mới mờ vào lần lượt mỗi khi được chèn → chỉ đúng lúc chuyển trang; khối chèn vào sau (dữ liệu về, thông báo bật lên) không chạy lại; lần tải trang đầu (sau đăng nhập, F5) và trình duyệt không có View Transitions chỉ còn trượt của phần tử chủ màn, không khối lần lượt. Bảng *Có thật hôm nay* theo mã chuyển trang đã về. Vì sao: người dùng chốt sau lượt thi công; lời giao không ghi lý do riêng |
| Chuyển trang lùi về phương án F (2026-11-26, người dùng chốt; ADR-0173) | Chuyển cảnh gốc của View Transitions — trang cũ mờ ra, trang mới mờ vào — → không View Transitions; chỉ chiều vào bằng CSS lúc dựng màn: trượt, và khối lần lượt khi chuyển trang. *Cần chốt* 10 đã trả lời. Vì sao: View Transitions nuốt cú bấm khoảng 250–450 ms sau đổi màn |
| Bỏ dải "Đang làm việc trong đơn vị", nút "Thoát" lên thanh đầu (2026-11-27, người dùng chốt qua phiên chính; ADR-0159 quyết định 19 đổi một điểm) | Dải `Alert` `warning` ở khe `[coreShellBanner]` dưới thanh đầu, thân *Đang làm việc trong đơn vị {tên} ({mã}). Mọi thao tác ghi vào dữ liệu của đơn vị này.*, nút "Thoát" trong dải → **không còn dải**; nút "Thoát" (`Button` `secondary` cỡ md, chữ, không icon) ở thanh đầu ngay trước nút theme, chỉ khi `workingTenant`; tên truy cập *Thoát khỏi đơn vị {tên}*; lời chú nêu đơn vị đang làm việc; hành vi bấm, câu `daVao`, `daThoat` giữ. Khoá: `khung.lamViec.dang` từ thân dải thành lời chú, thêm `khung.lamViec.thoatNhan`. Thêm *Cần chốt* 11, 12, 13. Vì sao: dải kéo ngang toàn màn, tràn sang cả menu bên — người dùng thấy không hợp lý; tên đơn vị vẫn ở thương hiệu thanh bên. Mã đã về cùng ngày (đọc mã 2026-11-27): lời chú mã giữ nguyên câu cũ kể cả *Mọi thao tác ghi …* (*Cần chốt* 13), spec theo mã ở khoản này; focus sau khi thoát chưa có — test chưa chạy, chưa đối chiếu trọn |
| Trả lời *Cần chốt* 11, 12, 13 (2026-11-27, người dùng chốt qua phiên chính) | Khe `[coreShellBanner]`: chờ giữ hay gỡ → **giữ**. Focus sau khi bấm "Thoát": suy diễn của lượt spec → **vào `<main>`**, quyết định đã chốt; mã chưa làm (🚧). Lời chú nút "Thoát": rút hay giữ → **giữ cả câu** *Đang làm việc trong đơn vị {{tenDonVi}} ({{maDonVi}}). Mọi thao tác ghi vào dữ liệu của đơn vị này.*, câu chữ vẫn | Người dùng trả lời ba câu của lượt bỏ dải; lời chú giữ cả câu nên vẫn nhắc người dùng đang ghi vào đơn vị nào |
| Chuông thông báo A16 ở thanh đầu (2026-11-28, ADR-0181 quyết định 6; chu kỳ hỏi 60 giây người dùng chốt qua phiên chính) | Khe `[coreTopbarEnd]` trống → chứa chuông `bell` kèm số chưa đọc, panel Popover, trang `/thong-bao`; chỉ thêm, không đổi hiện trạng khác. Vì sao: Core đã phát thông báo mà chưa ai đọc được. Chi tiết tệp 78; chiều cao tối đa panel dùng `--core-size-dialog-md` |
