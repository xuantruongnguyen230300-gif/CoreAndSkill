---
kind: luat
scope: core
verified: chua-doi-chieu
---

# Khung ứng dụng — màn hình

🚧 **ĐÃ CHỐT — ĐANG THI CÔNG.** Spec viết lại ngày 2026-11-11 theo **ToolPage của SAP Fiori Horizon 1.154** (lô 0b của [ADR-0140](../../adr/0140-fiori-horizon-nguyen-ban-quyet-ca-thi-giac-token-sinh-tu-tham-so-horizon-phong-72-icon-sap-tang-2-so-fiori-thanh-cong-chinh.md) quyết định 32; người dùng duyệt 2026-11-11). **Nghiệp vụ của khung giữ nguyên** — menu theo quyền, hồ sơ, đổi theme, đổi ngôn ngữ, đăng xuất, hộp hỏi thay đổi chưa lưu, đường lỗi chung ([ADR-0141](../../adr/0141-phong-72-tam-hoan-vi-giay-phep-giu-plus-jakarta-sap-icons-ve-bang-svg-v5-tam-lech-lon-fiori-nguoi-dung-duyet.md) quyết định 42). **Mã lô 2 đã về (đọc 2026-11-12):** `platform/shell` dựng khung ToolPage bằng mã riêng `core-app-shell`. Bảng dưới khai hình dạng mã **hôm nay** và đích của nó. Mục không có tên trong bảng thì chưa ai đối chiếu.

Khung bọc mọi màn sau khi đăng nhập: [`AppShell`](../Components/AppShell.md) gồm **thanh đầu phủ toàn bề rộng** (nút ☰, tên ứng dụng, nút theme, nút tài khoản), **dải điều hướng** bên trái dưới thanh đầu (chân dải là `Footer`) và vùng nội dung; mỗi màn con mở đầu bằng dải tiêu đề [`PageHeader`](../Components/PageHeader.md) trong vùng nội dung. Khung giữ hai lớp nổi: **menu tài khoản** và **menu theme**. Màn con ([02](./02-trang-loi.md), [03](./03-ho-so-ca-nhan.md), [04](./04-trang-chu.md), [10](./10-nguoi-dung.md), [11](./11-vai-tro.md), [20](./20-don-vi.md), [30](./30-sample-catalog-students.md)) chỉ vẽ phần trong vùng nội dung. Nghiệp vụ lấy từ các nguồn trích trong file — không chép lại.

**Lượt 2026-11-18 — [ADR-0159](../../adr/0159-quyen-theo-man-hinh-va-thao-tac-tren-danh-muc-co-san-trang-chi-tiet-vai-tro-thay-ma-tran-form-nguoi-dung-mang-vai-tro-van-hanh-toan-quyen-moi-don-vi.md) quyết định 8, 19 (người dùng chốt cùng ngày, đổi một điểm cùng ngày).** Tài khoản vận hành (*super admin*) làm việc trong **một** đơn vị nghiệp vụ mỗi lúc, vào từ hành động *Làm việc trong đơn vị này* ở màn Đơn vị ([20-don-vi.md](./20-don-vi.md)); trong lúc đó khung hiện **dải "Đang làm việc trong đơn vị … — Thoát"** ngay dưới thanh đầu, ở mọi trang, mọi khổ. Mục menu "Đơn vị" và khu Đơn vị **chỉ tài khoản vận hành** thấy và dùng — người dùng đổi 2026-11-18: *admin nào thì quản lý đơn vị của admin đó, chỉ có superadmin là toàn quyền ở tất cả đơn vị*. Mục menu "Phân quyền" bỏ cùng màn ma trận. Mã chưa về — các mục viết lại ở lượt này là đích đến.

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
| Tiêu đề trang | Luôn trong vùng nội dung — mã sinh `page-header` không còn vẽ lên thanh đầu ([PageHeader.md](../Components/PageHeader.md) bảng đầu tệp) | Giữ |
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
      - [coreTopbarEnd] — trống ở Core (chỗ cho trợ giúp, thông báo của dự án hạ nguồn)
      - nút theme — nút trong suốt chỉ có icon, icon hiện giá trị đang áp → mở Menu theme
      - nút tài khoản: CHỈ Avatar cỡ sm (32px), không chevron → mở Menu tài khoản
    - dải "Đang làm việc trong đơn vị" (MỚI, ADR-0159 quyết định 19) — CHỈ khi phiên mang workingTenant = true (auth.md §5):
        hàng riêng phủ toàn bề rộng ngay dưới thanh đầu, trên dải điều hướng và vùng nội dung; đứng yên, không cuộn
        theo vùng nội dung — khe [coreShellBanner] của AppShell (Cần chốt 7)
      - core-alert tone="warning" — không dismissible; thân: "Đang làm việc trong đơn vị {tenantName} ({tenantCode})"
          — tenantName, tenantCode của phiên là của đơn vị đang làm việc
        - [coreAlertActions]: Button secondary cỡ sm "Thoát" → POST /api/v1/core/system/tenants/leave (tenants.md §7)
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

**Tiêu đề trang đặt ở đâu.** Luôn ở dải tiêu đề `PageHeader`, đầu vùng nội dung; thanh đầu chỉ mang tên ứng dụng ([PageHeader.md](../Components/PageHeader.md)). Mỗi trang đúng một `<h1>`.

| Quyết định bố cục | Căn cứ |
| --- | --- |
| Bố cục ToolPage: thanh đầu 52px phủ toàn bề rộng, dải 256/64px dưới nó, dưới 600px dải phủ | người dùng duyệt 2026-11-11 · [AppShell.md](../Components/AppShell.md) §Mốc Fiori |
| Khu tài khoản không có `loading`/`error` — `user` không bao giờ `null` trong khung | [fe-routing-guard.md](../../quy-uoc/fe-routing-guard.md) §3.2 · [07-auth-identity.md](../../wiki-core/fe/07-auth-identity.md) §2.1 |
| Mục "Ngôn ngữ" mở một lớp nổi riêng, không trải từng ngôn ngữ thành mục menu | [fe-ui-conventions.md](../../quy-uoc/fe-ui-conventions.md) §9 |
| Không có mục "Đổi mật khẩu" — đổi tự nguyện nằm trong màn hồ sơ | [03-ho-so-ca-nhan.md](./03-ho-so-ca-nhan.md) |
| Đăng xuất là nút gửi request, không phải liên kết; luôn ở cuối menu tài khoản | [D6](../../luong/D6-dang-xuat.md) §3 |
| Menu không khai cứng trong FE; khung **không** rẽ nhánh theo cờ `isSystemOperator` | [07-auth-identity.md](../../wiki-core/fe/07-auth-identity.md) §6 · [auth.md](../../contracts/auth.md) §3 |
| **Dải "Đang làm việc trong đơn vị"** hiện theo trường `workingTenant` của phiên, không theo cờ `isSystemOperator`: chỉ phiên của tài khoản vận hành mang được `workingTenant = true`. Dải là `Alert` `warning` ở một hàng riêng dưới thanh đầu, không ở trong vùng nội dung — vùng nội dung cuộn, dải phải luôn thấy. Tông `warning`, không `info`: mọi thao tác lúc này ghi vào dữ liệu của một đơn vị khác, và nhật ký ghi người thao tác từ ngoài vào (ADR-0159 quyết định 19, 20). "Thoát" là nút gửi request, không liên kết | ADR-0159 quyết định 19; [auth.md](../../contracts/auth.md) §5; [tenants.md](../../contracts/tenants.md) §7; [Alert.md](../Components/Alert.md) *Khi nào dùng* |
| **Vào, ra chế độ làm việc** — vào từ màn Đơn vị ([20-don-vi.md](./20-don-vi.md)); ra bằng "Thoát" ở dải. Cả hai: hỏi trước nếu màn con còn thay đổi chưa lưu (hộp của `unsavedChangesGuard`, như đăng xuất); gửi request; xong thì làm mới phiên (`/auth/me`), nạp lại menu, xoá bộ nhớ đệm quyền và chế độ xem của đơn vị trước, rồi về trang đầu sau đăng nhập. Không giữ tuyến đang mở: dữ liệu của nó thuộc đơn vị khác | ADR-0159 quyết định 19, 20 (*bộ nhớ đệm FE phải làm mới khi vào, ra*); [tenants.md](../../contracts/tenants.md) §7 |
| **Đường vào khu hệ thống: đúng một mục ở dải điều hướng, chỉ tài khoản vận hành thấy.** Mục **cấp một** "Đơn vị", icon `building`, trỏ `/he-thong/don-vi`, đứng **cuối** cây — sau nhóm "Quản trị". Mã mục `he-thong-don-vi`, khoá nhãn `menu.he-thong-don-vi`. Mục đến từ dữ liệu menu như mọi mục khác — khung không rẽ nhánh theo cờ để vẽ nó; chỗ chặn thật là guard của tuyến và endpoint. Quản trị đơn vị **không** thấy mục này (người dùng đổi 2026-11-18). Cơ chế gác — khoá đặc quyền `core.tenant.manage` chỉ đến qua cờ vận hành, hay cờ `isSystemOperator` như trước — theo bản sửa của ADR-0159: *Cần chốt* 6. Vì sao cấp một, vì sao đứng cuối: như [ADR-0122](../../adr/0122-don-vi-he-thong-duoc-seed-mot-muc-menu-toi-he-thong-don-vi-moi-tai-khoan-cua-no-mang-co-van-hanh.md) — "Quản trị" là phạm vi trong một đơn vị, màn Đơn vị nhìn xuyên đơn vị; việc trong khu này hiếm | người dùng 2026-10-08, 2026-11-18 · ADR-0122 · ADR-0159 quyết định 8 · [meta-menu.md](../../contracts/meta-menu.md) |
| Khung cao **đúng** `100dvh`; thanh đầu đứng yên; vùng nội dung là vùng cuộn dọc duy nhất ở mức khung; màn danh sách lấp đúng chiều cao nên chỉ thân bảng cuộn | người dùng 2026-10-08 · [ListScreen.md](../Templates/ListScreen.md) §4 |
| Vùng nội dung không có trần bề rộng | người dùng 2026-10-08 · [DESIGN.md](../DESIGN.md) §6.1 |
| `Footer` ở khe chân của dải điều hướng, không ở cuối vùng nội dung | người dùng 2026-10-08 · [Footer.md](../Components/Footer.md) §Khi nào dùng |
| Thanh đầu không mang tiêu đề trang — tiêu đề chỉ ở `<h1>` của `PageHeader` | người dùng 2026-10-08, 2026-11-11 · [PageHeader.md](../Components/PageHeader.md) |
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
| 2 | Hành động toàn cục | `ui5-shellbar` có thông báo, tìm kiếm, chuyển sản phẩm | Khe `[coreTopbarEnd]`, `[coreTopbarCenter]` để trống | — | Không có nguồn nghiệp vụ; không phải khác hình — chỉ chưa dùng |
| 3 | Mục bị khoá | `NavigationListItem` `enabled: false` vẫn hiện | Khung không truyền mục `disabled` cho quyền | `nghiep-vu` | Menu lọc theo quyền ở máy chủ ([meta-menu.md](../../contracts/meta-menu.md) §1.4) |

### Câu chữ

Câu không ghi nguồn: người dùng duyệt 2026-09-15 ([Screen.md](../Templates/Screen.md) §2). Không câu nghiệp vụ nào đổi ở lượt Fiori.

| Phần tử | Câu hiển thị | Khoá i18n | Nguồn |
| --- | --- | --- | --- |
| Chữ do `AppShell` tự vẽ: liên kết bỏ qua, nhãn nút ☰ theo chế độ, nhãn landmark điều hướng, chữ ba trạng thái menu, nút đóng menu tài khoản dưới 600px | Câu và khoá ở [AppShell.md](../Components/AppShell.md) §Khoá i18n: `khung.boQuaNoiDung`, `khung.dieuHuong.nhan`, `khung.dieuHuong.moDrawer`, `khung.dieuHuong.dongDrawer`, `khung.dieuHuong.thuGon`, `khung.dieuHuong.moRong`, `khung.dieuHuong.loiTai`, `khung.dieuHuong.trong`, `chung.thuLai`, `chung.dong` | theo `AppShell` | [AppShell.md](../Components/AppShell.md) |
| Nhãn mục menu | Bản dịch của `labelKey` — khoá **đến từ dữ liệu** | `menu.*` | [meta-menu.md](../../contracts/meta-menu.md) §1.2 |
| Nhãn mục "Đơn vị" — chỉ tài khoản vận hành | Đơn vị — trùng tiêu đề màn `donVi.tieuDe` đã duyệt | `menu.he-thong-don-vi` | [ADR-0122](../../adr/0122-don-vi-he-thong-duoc-seed-mot-muc-menu-toi-he-thong-don-vi-moi-tai-khoan-cua-no-mang-co-van-hanh.md) điểm 6 |
| Tên ứng dụng ở thương hiệu · tên đơn vị · tên từng ngôn ngữ | Dữ liệu, **không** qua khoá: trường `name` của seam `CORE_BRANDING` · `tenantName` của phiên · tên viết bằng chính ngôn ngữ đó | — | [fe-architecture.md](../../quy-uoc/fe-architecture.md) §2.5 · [auth.md](../../contracts/auth.md) §5 |
| `aria-label` nút theme (`aria-haspopup="menu"`) | Giao diện | `khung.theme.nhan` | duyệt |
| Thân dải "Đang làm việc trong đơn vị" | *Chờ duyệt:* Đang làm việc trong đơn vị {{tenDonVi}} ({{maDonVi}}). Mọi thao tác ghi vào dữ liệu của đơn vị này. | `khung.lamViec.dang` | ADR-0159 quyết định 19 cho ý *Đang làm việc trong đơn vị … — Thoát* |
| Nút ở dải | *Chờ duyệt:* Thoát | `khung.lamViec.thoat` | ADR-0159 quyết định 19 |
| Đọc lên qua `aria-live` của khung sau khi vào · sau khi thoát | *Chờ duyệt:* Đã vào làm việc trong đơn vị {{tenDonVi}}. · Đã thoát khỏi đơn vị {{tenDonVi}}. | `khung.lamViec.daVao` · `khung.lamViec.daThoat` | — |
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
- **làm việc trong một đơn vị** (tài khoản vận hành, `workingTenant = true`): dải `warning` dưới thanh đầu ở mọi trang; thương hiệu, đầu menu tài khoản, nhãn đọc của nút tài khoản mang tên đơn vị đang làm việc (`tenantName` của phiên); menu là menu của đơn vị đó. Bấm "Thoát": hỏi trước nếu còn thay đổi chưa lưu, nút `loading`, gửi `leave`; thành công thì làm mới phiên, nạp lại menu, về trang đầu, đọc câu `khung.lamViec.daThoat`. Hỏng → hộp thông báo lỗi của lớp xuyên suốt; dải ở lại, bấm lại được. Hết phiên (401) trong lúc làm việc → đường chung về đăng nhập; đăng nhập lại thì **không** còn trong chế độ làm việc (chế độ sống trong phiên — [tenants.md](../../contracts/tenants.md) §7).
- **kiểm tra dữ liệu** — không áp dụng: khung không có form.

### Responsive

Theo [AppShell.md](../Components/AppShell.md) §Responsive và [PageHeader.md](../Components/PageHeader.md) §Responsive; khung không thêm ngưỡng riêng. **Một ngưỡng của khung: 600px** (ToolPage).

| Ngưỡng | Cái gì đổi |
| --- | --- |
| Từ 600px | Dải điều hướng **ghim** bên trái dưới thanh đầu, đầy đủ hoặc dải icon khi người dùng bấm ☰; lựa chọn được `platform/shell` ghi nhớ. Chân dải hiện ở dạng đầy đủ, không vẽ ở dải icon |
| Dưới 600px | Dải điều hướng là dải phủ toàn bề rộng dưới thanh đầu, mặc định đóng; ☰ mở, đóng; `Esc`, chọn mục, chuyển trang cũng đóng; chân dải ở cuối dải phủ. Dòng phụ tên đơn vị của thương hiệu ẩn. Menu tài khoản thành lớp toàn màn kèm nút đóng |
| Mọi khổ | ☰, nút theme, nút tài khoản luôn hiện — ☰ là đường duy nhất tới điều hướng, avatar là đường duy nhất tới đăng xuất. Dải "Đang làm việc trong đơn vị" luôn hiện khi đang làm việc: chữ xuống dòng khi hẹp, không cắt tên đơn vị; nút "Thoát" xuống dưới chữ theo [Alert.md](../Components/Alert.md) mục *Responsive* |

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
| Dải "Đang làm việc trong đơn vị" · nút "Thoát" | Icon của tông `warning` do `Alert` tự mang · không icon |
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
| 7 | **Đã đóng 2026-11-18 — thêm khe `[coreShellBanner]` vào `AppShell`:** dải "Đang làm việc trong đơn vị" là một hàng riêng dưới thanh đầu, đứng yên ngoài vùng cuộn; mã đã dựng theo phương án này (đọc mã 2026-11-18). Mô tả khe ở [AppShell.md](../Components/AppShell.md) mục *API dự kiến* | Đã trả lời |
| 8 | Người dùng từng nêu một **ô chọn "Đơn vị đang làm việc" trên thanh trên cùng**, đổi được bất cứ lúc nào, chỉ super admin thấy. ADR-0159 chốt lối vào là hành động ở màn Đơn vị cộng dải có nút Thoát; spec theo ADR. Có thêm ô chọn đổi nhanh trên thanh đầu không? Nếu có: ô chọn một giá trị tìm theo máy chủ trên danh sách đơn vị đang hoạt động, đặt ở `[coreTopbarEnd]`, chọn là `enter` đơn vị mới — thanh đầu sẽ mang một control nhập liệu, và `/auth/me` chưa trả `id` của đơn vị đang làm việc | Người dùng |
| 9 | Duyệt các câu `*Chờ duyệt:*` của lượt 2026-11-18: `grep -n '\*Chờ duyệt:\*' docs/Design/Screens/00-khung-ung-dung.md`; PASS trước khi dựng = không in dòng nào | Người dùng |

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
| 14 | Thanh trên không mang tiêu đề trang; `<h1>` duy nhất là của `PageHeader` | **Giữ** — tuyệt đối, `placement="topbar"` bỏ | Lưới đo `<h1>` đúng một trong `main` |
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
