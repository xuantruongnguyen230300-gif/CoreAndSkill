---
kind: luat
scope: core
verified: chua-doi-chieu
---

# PageHeader

🚧 **ĐÃ CHỐT — ĐANG THI CÔNG.** Hình thức viết lại ngày 2026-11-13 theo [ADR-0143](../../adr/0143-nguon-hinh-thuc-ios-don-gian-tu-dung-tren-token-va-cdk-bo-fiori-nxt-ha-co-tep-sinh-go-cong-cu-chep-mat-do-gon-menu-thu-hep.md) và bảng token của [`../DESIGN.md`](../DESIGN.md): tiêu đề nhỏ lại, nằm **cùng hàng** với mô tả một dòng; không dải nền tràn mép. Mã ở `src/FE/src/app/shared/components/page-header/` còn kiểu dải Dynamic Page và lệch spec ở vài chỗ (cột *Sẽ thành*). Bảng dưới khai từng khoản đã mở mã ra đọc ngày 2026-11-13; mục không có tên trong bảng chưa ai đối chiếu. **Thẻ thanh đầu (người dùng duyệt bằng mắt 2026-11-23 một bản xem trước chụp từ màn thật, qua phiên chính) — mã chưa đổi:** từ 600px hàng chính — nút quay lại, tiêu đề, thẻ trạng thái, mô tả, hành động — hiện trong thẻ của thanh đầu ([`AppShell.md`](./AppShell.md) mục *Thẻ thanh đầu*); đường dẫn, nội dung mặc định ở lại đầu vùng nội dung; dưới 600px cả đầu trang vẽ tại chỗ như hôm nay — hàng *Thẻ thanh đầu* cuối bảng dưới. Chỉ trên nhánh dự án; cơ chế: [ADR-0172](../../adr/0172-nhanh-du-an-dau-trang-cap-mot-trong-khung-len-the-thanh-dau-bang-cach-doi-mot-view-core-page-header-giu-api-man-khong-sua.md) — API và màn không đổi.

| Mục trong spec | Có thật hôm nay (đọc mã 2026-11-13) | Sẽ thành (— là khớp spec) |
| --- | --- | --- |
| Lớp | `src/FE/src/app/shared/components/page-header/src/page-header.ts`, chuỗi `export class CorePageHeader`, chuỗi `export class CoreBreadcrumb`, chuỗi `export interface CoreBreadcrumbItem` | — |
| API của `core-page-header` | `page-header/src/page-header.ts`, chuỗi `readonly title = input.required<string>();`, chuỗi `readonly breadcrumb = input<CoreBreadcrumbItem[]>([]);`, chuỗi `readonly loading = input(false, { transform: booleanAttribute });`, chuỗi `focusTitle(options?: FocusOptions): void` | — |
| `description`, `headingLevel` | `page-header/src/page-header.ts`, chuỗi `readonly description = input<string>();`, chuỗi `readonly headingLevel = input(1, { transform: numberAttribute });` | `description` mặc định `null`; `headingLevel` kiểu `1 \| 2` — mục *API* |
| Input `placement` và đường vẽ lên thanh đầu | `page-header/src/page-header.ts`, chuỗi `readonly placement = input<`, chuỗi `protected readonly inTopbar = signal(false).asReadonly();`, chuỗi `shell.pageHeader.set(head);` | Gỡ `placement`, `inTopbar`, đường ghi `pageHeader`. Từ 2026-11-23 tiêu đề lại hiện ở thanh đầu, nhưng trong thẻ và theo đường của ADR-0172 (đầu trang cấp 1 trong khung, không input) — không quay lại `placement` (hàng *Thẻ thanh đầu*) |
| Chữ của đường dẫn | `page-header/src/page-header.ts`, chuỗi `readonly label = input('Đường dẫn trang');`, chuỗi `readonly moreLabel = input('Thêm');` — chữ trần; `src/FE/public/i18n/vi.json` không có nhóm `"duongDan"` | Mặc định `null` đọc khoá `chung.duongDan.nhan`, `chung.duongDan.them` — mục *Khoá i18n* |
| `queryParamsHandling` của mục đường dẫn | **Có.** `page-header/src/page-header.ts`, chuỗi `queryParamsHandling?: QueryParamsHandling;`, chuỗi `[queryParamsHandling]="item.queryParamsHandling ?? null"`; màn chi tiết người dùng truyền `'preserve'` — `src/FE/src/app/platform/quan-tri/nguoi-dung/pages/chi-tiet/chi-tiet-nguoi-dung.page.ts`, chuỗi `queryParamsHandling: 'preserve',` | — |
| Hết chỗ: mục đầu gom vào ô chọn | `page-header/src/page-header.ts`, chuỗi `@if (hidden()) {`, chuỗi `<core-icon name="slim-arrow-down" />`, chuỗi `[coreTooltip]="moreLabel()"`, chuỗi `[coreMenuTriggerFor]="more"` | — |
| Phân cách chữ `/` | `page-header/src/page-header.ts`, chuỗi `core-breadcrumb__sep" aria-hidden="true">/</span>` | — |
| Khe quay lại, meta, hành động | `page-header/src/page-header.ts`, chuỗi `select="[corePageBack]"`, chuỗi `select="[corePageMeta]"`, chuỗi `select="[corePageActions]"` | — |
| `loading` giữ chiều cao, không heading | `page-header/src/page-header.ts`, chuỗi `<span class="core-page-header__title" data-loading aria-busy="true"></span>`; `page-header/src/page-header.css`, chuỗi `min-block-size: 1lh;` | — |
| Mô tả cùng hàng tiêu đề, một dòng ở bề rộng thường, xuống dòng khi hẹp | **Chưa.** `page-header/src/page-header.ts`, chuỗi `<p class="core-page-header__description">` đứng dưới hàng tiêu đề; `page-header/src/page-header.css`, chuỗi `max-inline-size: 75ch;`; không `coreTooltip` trên mô tả | Mô tả vào hàng tiêu đề, co giãn, cắt `…` kèm `Tooltip` ở bề rộng thường; xuống dòng, không cắt khi hẹp |
| Chữ tiêu đề theo token mới | `page-header/src/page-header.css`, chuỗi `font: var(--core-typography-heading-lg);` — token cả chuỗi `font` đã gỡ ([`../DESIGN.md`](../DESIGN.md) §12.5) | Đọc `-size`, `-weight`, `--core-typography-leading`, `--core-typography-tracking-title` — mục *Kích thước* |
| Không dải nền, không đệm riêng; đệm ngang là của vùng nội dung | `src/FE/src/app/shared/components/page-header/src/page-header.scss`, chuỗi `đệm ngang là của vùng nội dung` | — |
| Lề dưới của trang (viết 2026-11-17) | Có (đọc mã 2026-11-17): `page-header/src/page-header.scss`, chuỗi `padding-block-end: var(--core-space-section-md);` trong khối `main > :has(> .core-page-header) {` — thêm sau lần đo 2026-11-16 thấy khung lưới chạm đáy khung nhìn | Chưa đo lại bằng trình duyệt — `test-engineer` |
| Quy tắc `data-placement='topbar'` ở CSS | `page-header/src/page-header.css`, chuỗi `.core-page-header[data-placement='topbar']` | Gỡ cùng `placement` |
| Harness | **Có** (đọc mã 2026-11-23; dòng 2026-11-13 ghi *không có* đã cũ): `src/FE/src/app/shared/components/page-header/page-header.harness.ts`, chuỗi `export class PageHeaderHarness`, chuỗi `static hostSelector = 'core-page-header';`, chuỗi `async getBreadcrumb()`; `BreadcrumbHarness` cùng tệp, chuỗi `static hostSelector = 'core-breadcrumb';` | `hostSelector` → `.core-page-header__row`, bỏ `getBreadcrumb()` (ADR-0172 quyết định 7, chỉ trên nhánh dự án) — `frontend-expert`; mục *Harness* |
| Thẻ thanh đầu (người dùng duyệt 2026-11-23; mục *Kích thước*, [`AppShell.md`](./AppShell.md) mục *Thẻ thanh đầu*) | **Chưa** (đọc mã 2026-11-23): hàng tiêu đề vẽ tại chỗ trong `<main>`, không nền — `src/FE/src/app/shared/components/page-header/src/page-header.ts`, chuỗi `<div class="core-page-header__row">`; đệm trang đặt theo nó — `page-header/src/page-header.scss`, chuỗi `main > :has(> .core-page-header) {`; mô tả xuống dòng khi vùng nội dung hẹp — cùng tệp, chuỗi `@container core-trang (max-width: #{s.$bp-md - 0.02px}) {` | Từ 600px, đầu trang cấp 1 trong khung: hàng chính hiện trong thẻ thanh đầu, mô tả một dòng cắt `…`; đường dẫn, nội dung mặc định ở đầu vùng nội dung; dưới 600px, cấp 2, ngoài khung: vẽ tại chỗ như hôm nay; vùng nội dung giữ đệm trên — cơ chế ADR-0172, dựng `frontend-expert`; tiêu đề dài, mô tả khi thẻ hẹp theo mục *Kích thước* (người dùng chốt 2026-11-23, *Cần chốt* 5, 6) |
| Chuyển động khi chuyển trang (🚧 đã chốt 2026-11-26 — [ADR-0173](../../adr/0173-nhanh-du-an-chuyen-dong-muc-ro-tran-350-ms-chieu-ra-theo-duong-dong-cua-cdk-chuyen-trang-view-transitions-goc-do-tren-gpu-vuot-ngan-sach-thi-giam-dung-cho.md), chỉ trên nhánh dự án) | Chuyển trang phương án F đã về (đọc mã 2026-11-26), không View Transitions — neo ở [`../Screens/00-khung-ung-dung.md`](../Screens/00-khung-ung-dung.md), bảng *Có thật hôm nay*; chưa đo | Theo mục *Ổn định bố cục, hiệu năng*, gạch *Chuyển động*; component không thêm mã chuyển động riêng |

**Nền:** tự dựng, bố cục thuần; giá trị của nó là **buộc mọi trang mở đầu giống nhau**. Hành vi khó duy nhất — gom mục đầu của đường dẫn vào ô chọn khi hết chỗ — đo bằng `ResizeObserver`, ô chọn dùng `Menu` của chính bộ. Thư mục `src/FE/src/app/shared/components/page-header/`: `CorePageHeader`, `CoreBreadcrumb`, `CoreBreadcrumbItem`, xuất từ `public-api.ts`.

**Mốc nguồn:** HIG `toolbars`, `layout` (đọc 2026-11-16); giá trị: bản xem trước đã duyệt 2026-11-13, khối "Tiêu đề trang" (tiêu đề và mô tả một dòng) — đường dẫn, nút quay lại, nhãn trạng thái, hành động tự dựng; token: nhóm `--core-page-header-*`.

---

## Mục đích

Mở đầu một trang bằng một hàng gọn — tiêu đề và mô tả một dòng, từ 600px hiện trong thẻ của thanh đầu — cho biết đang ở đâu, trang này là gì, và, ở trang không có lưới, hành động của trang.

## Khi nào dùng / khi nào KHÔNG dùng

| Dùng | Không dùng |
| --- | --- |
| Mọi trang trong khung ứng dụng — 🚧 từ 600px hàng chính hiện trong thẻ thanh đầu, dưới 600px ở đầu vùng nội dung ([`AppShell.md`](./AppShell.md) mục *Thẻ thanh đầu*; người dùng duyệt 2026-11-23, chỉ trên nhánh dự án; trước đó luôn ở đầu vùng nội dung) | 🛑 Thao tác cấp ứng dụng, tài khoản (đăng xuất, đổi theme) → `[coreTopbarEnd]` và khu tài khoản của [`AppShell.md`](./AppShell.md) |
| Trang danh sách, trang chi tiết, trang cấu hình | 🛑 Tìm kiếm, lọc, sắp xếp, nút chính của danh sách → thanh công cụ của lưới: [`DataGrid.md`](./DataGrid.md), [`Toolbar.md`](./Toolbar.md) ([`../Templates/ListScreen.md`](../Templates/ListScreen.md) §2) |
| Trang sâu từ hai cấp trở lên cần đường dẫn phân cấp | 🛑 Tiêu đề của một khối trong trang → phần đầu của [`Card.md`](./Card.md); tiêu đề hộp thoại → khung của nó |
| Trang chi tiết một bản ghi: nút quay lại, nhãn trạng thái cạnh tiêu đề | 🛑 Màn xác thực → [`AuthCard.md`](./AuthCard.md) |
| | 🛑 Trang cấp một (danh sách gốc từ dải điều hướng) → bỏ đường dẫn, chỉ giữ tiêu đề |
| | 🛑 Đầu trang đối tượng có vùng thông tin thu gọn được → [`ObjectPage.md`](./ObjectPage.md) |
| | 🛑 Trang lỗi trong khung (không có quyền, không tìm thấy) → tiêu đề là heading `<h1>` của [`EmptyState.md`](./EmptyState.md), không thêm `PageHeader` cùng câu ([`../Screens/02-trang-loi.md`](../Screens/02-trang-loi.md) mục *Quyết định chung*; mặc định theo đề xuất 2026-11-17) |

**Một chỗ đặt cho mỗi loại màn:**

| Loại màn | `PageHeader` chứa | Nút của màn nằm ở |
| --- | --- | --- |
| Màn **danh sách** ([`../Templates/ListScreen.md`](../Templates/ListScreen.md)) | Đường dẫn (nếu có), tiêu đề, mô tả — **không** nhóm hành động | Thanh công cụ của lưới ([`DataGrid.md`](./DataGrid.md)) — nút chính ở đó, không ở hàng tiêu đề (ADR-0143) |
| Màn chi tiết, hồ sơ, cấu hình (không có lưới) | Như trên, **cộng** `[corePageActions]` | `PageHeader` — 🚧 từ 600px trong thẻ thanh đầu, trước nút giao diện (người dùng chấp nhận mặc định phiên chính đề xuất 2026-11-23) |

## Biến thể

Không có input `variant`: hình dạng suy ra từ input nào có giá trị, và từ khe nào có nội dung.

| Cách dùng | Cấu hình | Dùng khi |
| --- | --- | --- |
| Chỉ tiêu đề | `title` | Trang không có hành động nào |
| Danh sách cấp một | `title` + `description`; **không** `[corePageActions]` | Màn danh sách |
| Có đường dẫn | Thêm `breadcrumb` | Trang sâu từ hai cấp |
| Chi tiết | `breadcrumb` hoặc `[corePageBack]`, `title`, `[corePageMeta]`, `[corePageActions]`, và tabs ở nội dung mặc định | Trang chi tiết một bản ghi |

Không thu gọn, không ghim: trang cần vùng thông tin thu gọn được dùng [`ObjectPage.md`](./ObjectPage.md).

**Nút quay lại là một liên kết, không phải nút "lùi lịch sử".** Phần tử trong khe `[corePageBack]` là `<a coreIconButton routerLink="…">` trỏ **tuyến cha** đã biết, `aria-label` nêu về đâu, icon `nav-back` (Lucide `arrow-left` — [`../Icons.md`](../Icons.md)), kèm tooltip. `history.back()` sai: người dùng vào thẳng trang chi tiết từ một liên kết dán sẽ bị đưa ra khỏi ứng dụng.

## Kích thước

| Khoản | Token |
| --- | --- |
| Hàng chính — cao tối thiểu | `--core-size-control-md` |
| Tiêu đề: cỡ, độ đậm, giãn chữ | `--core-typography-heading-lg-size`, `-weight`, `--core-typography-tracking-title`; dòng `--core-typography-leading` |
| Mô tả: cỡ, độ đậm | `--core-typography-body-md-size`, `-weight` |
| Khe tiêu đề — mô tả · khe giữa các nút hành động | `--core-space-gap-xl` · `--core-space-gap-sm` |
| Đường dẫn: cỡ chữ · khe phân cách | `--core-typography-body-sm-size`, `-weight` · `--core-space-gap-sm` |
| Nút quay lại | Cỡ của `coreIconButton` |

🚧 **Trong khung, từ 600px, hàng chính hiện trong thẻ thanh đầu** (người dùng duyệt 2026-11-23, chỉ trên nhánh dự án; mã chưa đổi; cơ chế [ADR-0172](../../adr/0172-nhanh-du-an-dau-trang-cap-mot-trong-khung-len-the-thanh-dau-bang-cach-doi-mot-view-core-page-header-giu-api-man-khong-sua.md) quyết định 2–4): hàng chính là nút quay lại, tiêu đề, thẻ trạng thái, mô tả, hành động. Nền, bo, bóng, khe và đệm ngang là **của thẻ** — [`AppShell.md`](./AppShell.md) mục *Thẻ thanh đầu*, *Kích thước*; `PageHeader` tự nó vẫn không vẽ nền, viền, bóng. Thẻ cao cố định ở mọi màn, nên hàng chính là **một dòng** căn giữa theo chiều dọc của thẻ; khe tiêu đề — mô tả `--core-space-gap-xl`. **Đường dẫn và nội dung mặc định ở lại đầu vùng nội dung** (người dùng chốt 2026-11-23): màn có đường dẫn mở đầu vùng nội dung bằng hàng đường dẫn; màn không có thì vùng nội dung không còn hàng nào của đầu trang. Phần tử chủ vẫn ở `<main>`, nên khối đệm trang ở đoạn dưới vẫn áp — đệm trên của vùng nội dung giữ `--core-space-section-md` ([`AppShell.md`](./AppShell.md) mục *Kích thước*). Dưới 600px, đầu trang cấp 2, ngoài khung: hàng chính vẽ tại chỗ, giữa đường dẫn và nội dung mặc định — hình ở đoạn dưới (ADR-0172 quyết định 3).

Vẽ tại chỗ — dưới 600px, cấp 2, ngoài khung; cũng là hình của mã hôm nay ở mọi khổ (bảng đầu tệp): hàng tiêu đề **không có nền, viền, bóng, đệm riêng**: nó nằm trong vùng nội dung, đệm ngang là `--core-layout-page-padding-inline` của vùng đó ([`AppShell.md`](./AppShell.md)). **Lề trên** của trang có `PageHeader` ở đầu là `--core-page-header-padding-block-start` (mặc định `--core-space-section-md` — đệm dọc của vùng nội dung theo [`AppShell.md`](./AppShell.md)) để tiêu đề không dính thanh trên — chuỗi `padding-block-start: tp.$page-padding-block-start;` ở `page-header/src/page-header.scss` (đọc mã 2026-11-16). **Lề dưới** của cùng phần tử gốc là `--core-space-section-md` dùng thẳng — đệm dọc của vùng nội dung ở cả hai đầu ([`AppShell.md`](./AppShell.md) mục *Kích thước*), để khối cuối của trang (khung lưới lấp chiều cao) không chạm đáy khung nhìn. Lề dưới đã vào mã — bảng đầu tệp.

**Tiêu đề dài tự xuống dòng** — ở mọi vị trí được, kể cả giữa một từ dài như địa chỉ email. Không cắt bằng `…`: đó là `<h1>`, cắt đi là mất thông tin (ngoại lệ #3). 🚧 Luật giữ khi vẽ tại chỗ. **Trên thẻ thanh đầu** (từ 600px; thẻ cao cố định ở mọi màn) — người dùng chốt 2026-11-23, *Cần chốt* 5: hết chỗ thì **mô tả nhường chỗ trước** (co tới sàn rồi ẩn thị giác, đoạn dưới), **rồi tiêu đề co lại, một dòng cắt `…`**, đủ chữ trong DOM và ở `Tooltip` chỉ bật khi chữ thật sự bị cắt — như mô tả. Thẻ không giãn, cỡ tiêu đề không đổi. Nút quay lại, thẻ trạng thái, nhóm hành động giữ đủ bề rộng.

**Mô tả chiếm phần còn lại của hàng.** Ở bề rộng thường: một dòng, cắt bằng `…`, đủ chữ ở `Tooltip` ([`Tooltip.md`](./Tooltip.md)) và trong DOM. Khi vùng nội dung hẹp (dưới `$bp-md`, [`../DESIGN.md`](../DESIGN.md) §6.3): xuống dòng, không cắt (ngoại lệ #4) — giữ khi vẽ tại chỗ. 🚧 Trên thẻ thanh đầu (người dùng duyệt 2026-11-23): một dòng cắt `…` kèm `Tooltip`, đủ chữ trong DOM, **không** xuống dòng; truy vấn vùng chứa `core-trang` không áp trên thanh đầu (ADR-0172 mục *Tiêu cực*). Mô tả giữ sàn bề rộng `--core-layout-item-min-sm`; còn ít chỗ hơn sàn — thẻ hẹp từ 600px tới dưới 1100px khi dải tự về dải icon, hay màn có nhiều hành động — thì **ẩn thị giác**, chữ đủ vẫn trong DOM cho trình đọc màn hình, không `display: none` (người dùng chốt 2026-11-23, *Cần chốt* 6).

## Trạng thái

| Trạng thái | Xử lý | Áp dụng |
| --- | --- | --- |
| `default` | 🚧 Từ 600px trong khung: hàng chính trong thẻ thanh đầu — nút quay lại, tiêu đề, meta, mô tả, hành động; chữ trên nền thẻ `--core-color-bg-surface`; đường dẫn, nội dung mặc định ở đầu vùng nội dung. Vẽ tại chỗ (và mã hôm nay): Hàng trên: đường dẫn (nếu có). Hàng chính, căn theo đường cơ sở chữ: nút quay lại, tiêu đề, meta, mô tả (co giãn), hành động bên phải. Dưới hàng chính: nội dung mặc định. Màu: tiêu đề `--core-page-header-title-text` (mặc định `--core-color-text-strong`), mô tả `--core-page-header-description-text` (`--core-color-text-subtle`), liên kết đường dẫn `--core-page-header-crumb-text` (`--core-color-text-link`), mục hiện tại và dấu `/` `--core-page-header-crumb-current-text` (`--core-color-text-subtle`) | Có |
| `hover` | **Không áp dụng ở mức component.** Liên kết của đường dẫn: gạch chân, màu giữ `--core-color-text-link-hover`, đổi **tức thì**; bọc `@media (hover: hover)` | Có (đường dẫn) |
| `focus-visible` | Liên kết, ô chọn của đường dẫn và nút bên trong theo [`Button.md`](./Button.md): bóng `--core-focus-ring-width` màu `--core-focus-ring-color`. **Tiêu đề nhận focus bằng mã** (`focusTitle()`): vòng ôm sát chữ, chỉ hiện khi focus đến từ bàn phím | Có |
| `active` | **Không áp dụng.** Không phải control | — |
| `disabled` | **Không áp dụng ở mức component.** Từng nút có trạng thái riêng | — |
| `loading` | `loading` bật: vùng tiêu đề giữ **đúng chiều cao** một dòng tiêu đề, trống, `aria-busy="true"`, không `<h1>`; **không** khung giữ chỗ. Sang tiêu đề thật **tức thì**, không mờ chéo — kể cả ở mức Rõ (người dùng chốt 2026-11-26; `page-header/src/page-header.scss` không có `transition`, `animation`, đọc mã 2026-11-26). Đường dẫn, nút quay lại, nhóm hành động hiện bình thường nếu đã biết. Chỉ báo bận của trang do màn đặt | Có |
| `error` | **Không áp dụng.** Lỗi tải dữ liệu hiện ở vùng nội dung. `PageHeader` vẫn hiện để người dùng biết mình ở đâu và quay lại được | — |
| `empty` | **Không áp dụng.** `title` bắt buộc | — |

**Vùng tiêu đề lúc tải giữ đúng chiều cao dòng tiêu đề thật** — một vùng thấp hơn làm cả trang nhảy khi dữ liệu về.

## Hành động

Khe `[corePageActions]` dồn phải, ở hàng chính. Thứ tự theo [ADR-0143](../../adr/0143-nguon-hinh-thuc-ios-don-gian-tu-dung-tren-token-va-cdk-bo-fiori-nxt-ha-co-tep-sinh-go-cong-cu-chep-mat-do-gon-menu-thu-hep.md) quyết định 7, như [`ActionBar.md`](./ActionBar.md):

1. Nút thường.
2. Nút tràn ⋯ (`overflow`, Lucide `ellipsis`) — gom hành động phụ.
3. **Nút chính ngoài cùng bên phải** — tối đa một (`coreButton` `variant="primary"`).

Hành động là `Button` thật của nơi dùng, không mảng input kiểu chuỗi. Hết chỗ thì nhóm hành động xuống dưới khối chữ, không đè nút quay lại hay tiêu đề. Màn có lưới không đặt nút nào ở đây.

🚧 **Trong thẻ thanh đầu** (người dùng chấp nhận mặc định phiên chính đề xuất 2026-11-23): nhóm hành động đứng bên phải thẻ, **trước** nút giao diện và nhóm toàn cục `[coreTopbarEnd]` ([`AppShell.md`](./AppShell.md) mục *Thẻ thanh đầu*), cùng thứ tự ba bậc ở trên. Thẻ cao cố định nên nhóm **không** xuống dòng: hết chỗ thì mô tả co trước. Dưới 600px nhóm về vùng nội dung cùng hàng chính, xuống dòng như đoạn trên.

## Đường dẫn

| Khoản | Quy định |
| --- | --- |
| Phân cách | Chữ `/`, `aria-hidden="true"`, màu `--core-page-header-crumb-current-text` ([`../Icons.md`](../Icons.md): phân cách đường dẫn không icon) |
| Mục cuối | Trang hiện tại — **không** liên kết, mang `aria-current="page"`, dù được khai `link` |
| Hết chỗ | Một hàng, **không xuống dòng**: các mục đầu gom vào một ô chọn đứng đầu đường dẫn (icon `slim-arrow-down`, Lucide `chevron-down`), tooltip khoá `chung.duongDan.them` ("Thêm"); mục cha gần nhất và mục hiện tại luôn hiện |
| Truy vấn của mục cha | `queryParamsHandling` của mục — màn chi tiết của danh sách dùng `'preserve'` để mục cha về đúng danh sách đang lọc |

## Token dùng

Tầng component `--core-page-header-*` đọc kèm mặc định ngữ nghĩa ([`../DESIGN.md`](../DESIGN.md) §6.5); không có số đo cục bộ nào cần hàng ở §12.4:

| Nhóm | Token (mặc định) |
| --- | --- |
| Chữ | `--core-page-header-title-text` (`--core-color-text-strong`) · `--core-page-header-description-text` (`--core-color-text-subtle`) |
| Lề trên của trang | `--core-page-header-padding-block-start` (`--core-space-section-md`) |
| Đường dẫn | `--core-page-header-crumb-text` (`--core-color-text-link`) · `--core-page-header-crumb-text-hover` (`--core-color-text-link-hover`) · `--core-page-header-crumb-current-text` (`--core-color-text-subtle`) |

🚧 **Bộ Pastel** ([ADR-0170](../../adr/0170-nhanh-du-an-thay-navy-dong-bang-bo-pastel-hai-che-do-nen-chu-trang-6e4efb-nen-trang-co-trang-tri-thanh-ben-chuyen-sac-vien-thuoc-component-giu-api.md), chỉ trên nhánh dự án): đầu trang không có nền riêng — tiêu đề, mô tả, đường dẫn, hành động đặt thẳng trên nền trang `--core-color-bg-canvas`. Khối trang trí của khung **không** nằm sau chữ của đầu trang (người dùng chốt 2026-11-23; vị trí khối: [`AppShell.md`](./AppShell.md) mục *Nền của khung*, *Cần chốt* 13), nên tương phản chữ đầu trang tính trên nền trang đặc. Token, hình của đầu trang không đổi. 🚧 Từ thẻ thanh đầu (2026-11-23), từ 600px: chữ của hàng chính nằm trên nền thẻ `--core-color-bg-surface`, tương phản tính trên `surface`; đường dẫn ở lại vùng nội dung, trên nền trang như cũ ([`../DESIGN.md`](../DESIGN.md) §12.6); token màu chữ của nhóm `--core-page-header-*` không đổi.

Ngữ nghĩa dùng thẳng: `--core-size-control-md`, `--core-space-gap-{sm,xl}`, `--core-typography-{heading-lg,body-md,body-sm}-{size,weight}`, `--core-typography-leading`, `--core-typography-tracking-title`, `--core-focus-ring-{width,color}`, `--core-layout-page-padding-inline`.

## Responsive

| Điều kiện | Hành vi |
| --- | --- |
| Mọi bề rộng | Đệm ngang theo vùng nội dung — `--core-layout-page-padding-inline`; hàng tiêu đề không có điểm ngắt riêng. 🚧 Từ 600px, trong thẻ thanh đầu: đệm của hàng chính là của thẻ |
| Hàng chính hết chỗ | Mô tả co lại trước (cắt `…` kèm tooltip); vùng nội dung dưới `$bp-md` thì mô tả xuống dòng, không cắt; nhóm hành động xuống dưới khối chữ (`flex-wrap`); tiêu đề xuống dòng. 🚧 Từ 600px, trong thẻ thanh đầu: mô tả co trước, một dòng, tới sàn `--core-layout-item-min-sm` rồi ẩn thị giác; sau đó tiêu đề co, một dòng cắt `…` kèm `Tooltip`; nhóm hành động không xuống dòng (mục *Kích thước*) |
| 🚧 Dưới 600px | Đầu trang cấp 1 vẽ tại chỗ ở đầu vùng nội dung như hôm nay — các hàng trên (người dùng chốt 2026-11-23; ADR-0172 quyết định 3). Đổi khổ qua 600px: hàng chính dời tức thì, focus đang ở trong nó giữ trên đúng phần tử (quyết định 2) |
| Đường dẫn hết chỗ | Gom mục đầu vào ô chọn — mục *Đường dẫn* |

## Accessibility

| Khoản | Yêu cầu |
| --- | --- |
| Tiêu đề | `<h1>` mặc định: **mỗi trang đúng một `<h1>`**. `headingLevel="2"` khi `PageHeader` nằm trong vùng đã có `<h1>`. 🚧 Từ 600px hiện trong thẻ thanh đầu, vẫn là `<h1>` của `PageHeader` — thanh đầu không dựng heading thứ hai; trong DOM nó nằm trong `<header>` của khung, dưới 600px ở `<main>` như hôm nay (ADR-0172 quyết định 6) |
| Focus bằng mã | Tiêu đề `tabindex="-1"`: Tab không dừng ở đó, nhưng `focusTitle()` đưa focus lên. Dùng khi ứng dụng thay cả màn hình mà không đổi tuyến (WCAG 2.4.3) |
| Mô tả bị cắt | Đủ chữ trong DOM nên trình đọc màn hình đọc trọn; ở bề rộng thường phần bị cắt xem đủ bằng `Tooltip` khi rê chuột; khi hẹp mô tả xuống dòng, người dùng bàn phím và cảm ứng không mất chữ (ngoại lệ #4). 🚧 Từ 600px, trong thẻ thanh đầu, mô tả không xuống dòng và ẩn thị giác khi thẻ hẹp hơn sàn; tiêu đề dài cắt `…`. Chữ đủ của cả hai trong DOM — trình đọc màn hình đọc trọn, `<title>` của tài liệu mang đủ tiêu đề; người dùng bàn phím, cảm ứng không xem được phần bị cắt hay ẩn — giá người dùng chấp nhận 2026-11-23 (*Cần chốt* 5, 6) |
| Đường dẫn | `<nav>` có `aria-label` (khoá `chung.duongDan.nhan`), `<ol>`, mỗi mục một `<li>`; mục cuối mang `aria-current="page"`; dấu `/` `aria-hidden`; ô chọn "Thêm" là nút mở menu (`aria-haspopup="menu"`), các mục trong menu là liên kết thật |
| Mục có `navigable` | `<button type="button">` trong `<li>`, trông như liên kết, phát `navigate`. Ưu tiên `link` khi có router |
| Nút quay lại | `<a>` với `routerLink` trỏ tuyến cha, `aria-label` nêu **về đâu**, tooltip cùng chữ; vùng chạm ≥ 24×24px ([`../DESIGN.md`](../DESIGN.md) §5.2), không bị nhóm hành động đè |
| Thứ tự DOM | Đường dẫn → nút quay lại → tiêu đề → meta → mô tả → hành động → nội dung mặc định. Thứ tự đọc: đang ở đâu → trang gì → làm được gì. 🚧 Từ 600px trong khung: hàng chính (nút quay lại → tiêu đề → meta → mô tả → hành động) nằm trong `<header>`, trước nút giao diện; đường dẫn, nội dung mặc định ở `<main>` — đường dẫn đọc **sau** tiêu đề, thứ tự đọc thành *trang gì → làm được gì → đang ở đâu* (ADR-0172 quyết định 6; [`AppShell.md`](./AppShell.md) mục *Accessibility*) |
| Meta | Nhãn trạng thái là chữ cộng icon, không chỉ màu ([`../DESIGN.md`](../DESIGN.md) §2.7) |
| Đổi tiêu đề khi chuyển tuyến | `<title>` đổi theo — việc của `CoreTitleStrategy` |
| Vai trò | Không gắn `role` cho `PageHeader` |
| Chữ | Mọi chữ mặc định qua khoá dịch |

Bản đồ phím: `Tab`, `Shift+Tab` đi qua ô chọn và liên kết của đường dẫn, nút quay lại, meta, hành động theo thứ tự DOM; `Enter` mở liên kết; `Enter`, `Space` mở ô chọn "Thêm", kích hoạt mục `navigable`.

## API

| # | Mục | Có / không áp dụng | Tên input, output, slot, khoá dịch, token hoặc lý do |
| --- | --- | --- | --- |
| 1 | Bốn quy ước | Có | `input()`/`output()` dạng hàm; `input.required` cho `title` (của `CorePageHeader`) và `items` (của `CoreBreadcrumb`); tên trung tính nghiệp vụ; không `ViewChild` để với vào con; `focusTitle()` là API công khai |
| 2 | Điểm mở rộng bằng content projection | Có | Khe `[corePageBack]`, `[corePageMeta]`, `[corePageActions]` và nội dung mặc định |
| 3 | `ControlValueAccessor` | Không áp dụng | Không phải control biểu mẫu |
| 4 | `input()`, `model()`, `output()` | Có | `input()` và `output()` (`navigate`); không `model()` |
| 5 | Chuỗi ghi đè qua khoá dịch | Có | `chung.duongDan.nhan`, `chung.duongDan.them` — mục *Khoá i18n*; mọi chữ khác do nơi gọi truyền đã dịch |
| 6 | Token tầng component | Có | Nhóm `--core-page-header-*` — mục *Token dùng* |
| 7 | Harness | Có | `PageHeaderHarness`, `BreadcrumbHarness` — mục *Harness* |
| 8 | API công khai ổn định | Có | Phá vỡ của lượt này, ghi `CHANGELOG.md`: tên lớp `PageHeaderComponent`, `BreadcrumbComponent`, `BreadcrumbItem` → `CorePageHeader`, `CoreBreadcrumb`, `CoreBreadcrumbItem`; gỡ `placement`; `headingLevel` thành `1 \| 2`; bỏ `isInTopbar()` của harness. 🚧 Thẻ thanh đầu (chỉ trên nhánh dự án, ADR-0172 quyết định 5, 7): input, output, `focusTitle()`, bốn khe giữ nguyên — màn không sửa; phá vỡ duy nhất là của harness: `PageHeaderHarness` gắn vào `.core-page-header__row`, bỏ `getBreadcrumb()` |

| Lớp | Selector | Vai |
| --- | --- | --- |
| `CorePageHeader` | `core-page-header` | Hàng tiêu đề trang |
| `CoreBreadcrumb` | `core-breadcrumb` | Đường dẫn; `CorePageHeader` dựng nó bên trong, và dùng riêng được |
| `CoreBreadcrumbItem` | kiểu | `{ label: string; link?: string; queryParamsHandling?: QueryParamsHandling; navigable?: boolean }` |

### `CorePageHeader`

| Tên | Chiều | Kiểu | Mặc định | Ghi chú |
| --- | --- | --- | --- | --- |
| `title` | `input.required` | `string` | — | Chuỗi **đã dịch** |
| `description` | `input` | `string \| null` | `null` | Một câu về phạm vi trang, cùng hàng tiêu đề, cắt `…`, đủ chữ ở `Tooltip` |
| `breadcrumb` | `input` | `ReadonlyArray<CoreBreadcrumbItem>` | `[]` | Rỗng thì không vẽ hàng đường dẫn. Nhãn đã dịch; đường dẫn đi qua input, **không** tự dựng từ router |
| `headingLevel` | `input` | `1 \| 2` | `1` | Cấp thẻ tiêu đề |
| `loading` | `input` | `boolean` | `false` | Chỉ ảnh hưởng tiêu đề — mục *Trạng thái*, dòng `loading`. Gọi `focusTitle()` lúc đang tải thì focus vào tiêu đề ngay khi nó về |
| `navigate` | `output` | `CoreBreadcrumbItem` | — | Người dùng kích hoạt một mục `navigable` |

Phương thức công khai: `focusTitle(options?: FocusOptions): void` — gọi trong `afterNextRender`.

Khe chiếu:

| Khe | Chỗ | Nội dung |
| --- | --- | --- |
| `[corePageBack]` | Ngay trước tiêu đề | `<a coreIconButton routerLink>` quay lại |
| `[corePageMeta]` | Ngay sau tiêu đề, cùng hàng | Nhãn trạng thái, chữ. Không phần tử focus được |
| `[corePageActions]` | Bên phải; ẩn khi rỗng | Thứ tự ở mục *Hành động* |
| (mặc định) | Dưới hàng chính | `tabs` hay nội dung bổ trợ |

### `CoreBreadcrumb`

| Tên | Chiều | Kiểu | Mặc định | Ghi chú |
| --- | --- | --- | --- | --- |
| `items` | `input.required` | `ReadonlyArray<CoreBreadcrumbItem>` | — | Mục cuối luôn là trang hiện tại |
| `label` | `input` | `string \| null` | `null` | Tên landmark; `null` dùng khoá `chung.duongDan.nhan` |
| `moreLabel` | `input` | `string \| null` | `null` | Tên và tooltip của ô chọn gom mục đầu; `null` dùng khoá `chung.duongDan.them` |
| `navigate` | `output` | `CoreBreadcrumbItem` | — | Như ở `CorePageHeader` |

**`PageHeader` là component dumb**: nhận mọi thứ qua `input()` — không đọc router, không gọi service, không chạm khung.

### Khoá i18n

| Khoá | Câu | Chỗ dùng |
| --- | --- | --- |
| `chung.duongDan.nhan` | Đường dẫn | `aria-label` của đường dẫn |
| `chung.duongDan.them` | Thêm | Tooltip, tên của ô chọn gom mục đầu |

Mọi chữ khác do nơi gọi truyền đã dịch.

### Harness

| Lớp | `hostSelector` | Thành viên |
| --- | --- | --- |
| `PageHeaderHarness` | `core-page-header` — 🚧 sẽ thành `.core-page-header__row`, gốc hàng chính, có mặt ở cả hai chỗ vẽ (ADR-0172 quyết định 7) | `with({ title? })`; `getTitle()`, `getHeadingLevel()`; `getDescription()`; `isLoading()`; `focusTitle()`; `isTitleFocused()` — đọc hàng chính, giữ nguyên. `getBreadcrumb()` — 🚧 **bỏ**: đường dẫn không nằm trong hàng chính; ca cần đường dẫn tìm thẳng `BreadcrumbHarness` |
| `BreadcrumbHarness` | `core-breadcrumb` | `getItems()` trả `{ getLabel(), isCurrent(), click() }`; `getLabelText()`; `getOverflow()` |

## Ngoại lệ so với nguồn hình thức

Chuẩn đo là `toolbars` đã dịch ([`../DESIGN.md`](../DESIGN.md) §1.2, hàng 19, 39): trên macOS mép đầu của thanh mang nút quay lại rồi tiêu đề, mép cuối mang hành động quan trọng và hành động chính; tiêu đề hữu ích, ngắn, không lấy tên ứng dụng. Số hàng giữ để không đổi chỗ trỏ trong thân spec.

| # | Chỗ | Nguồn hình thức | CoreAndSkill | Lý do | Vì sao |
| --- | --- | --- | --- | --- | --- |
| 3 | Tiêu đề dài | `toolbars` — Titles: tiêu đề là một từ hay cụm ngắn, chừa chỗ cho control | Tiêu đề trang chi tiết là tên bản ghi, có thể dài; xuống dòng ở mọi vị trí, không cắt | `tro-nang` | Tên người dùng hay địa chỉ email dài không được mất chữ ở `<h1>` (WCAG 1.4.10). Người dùng duyệt 2026-11-16. 🚧 Từ 600px, trên thẻ thanh đầu cao cố định, tiêu đề dài cắt `…` một dòng (người dùng chốt 2026-11-23, *Cần chốt* 5); hàng này chỉ còn áp khi vẽ tại chỗ |
| 4 | Mô tả khi vùng nội dung hẹp | `toolbars` không nói về dòng mô tả dưới tiêu đề — hàng không còn là chỗ khác HIG; giữ để số #4 ở thân spec còn trỏ đúng | Xuống dòng, không cắt | `tro-nang` | Người dùng bàn phím, cảm ứng không rê chuột để xem phần bị cắt (WCAG 1.4.10). Người dùng duyệt 2026-11-16. 🚧 Từ 600px, trong thẻ thanh đầu, mô tả không xuống dòng, ẩn thị giác khi hẹp hơn sàn (người dùng chốt 2026-11-23, *Cần chốt* 6): hàng này chỉ còn áp khi vẽ tại chỗ |

- **Theo bảng dịch, không phải ngoại lệ:** nút quay lại đứng trước tiêu đề, nhóm hành động ở mép cuối, nút chính ngoài cùng (hàng 39 — `toolbars` mép đầu, mép cuối); tiêu đề nói trang chứa gì, không lấy tên ứng dụng (hàng 19).
- **Hai hàng cũ đã gỡ** vì chúng đo khác bản xem trước, không đo khác HIG: ba khe quay lại, meta, hành động cùng hàng tiêu đề (#1, `nghiep-vu`) — `toolbars` đặt đúng các thứ đó trên cùng một thanh; đường dẫn phía trên hàng tiêu đề (#2, `nghiep-vu`) — `toolbars` không cấm điều khiển điều hướng thêm. Nội dung giữ ở mục *Biến thể*, *Hành động*, *Đường dẫn*.

## Ổn định bố cục, hiệu năng

- **Bố cục:** hàng chính cao tối thiểu `--core-size-control-md`, nên `loading` (vùng tiêu đề trống giữ một dòng) và tiêu đề đã về cùng chiều cao; mô tả một dòng nên không thêm hàng; đường dẫn gom mục đầu thay vì xuống dòng. Chỉ tiêu đề dài mới tăng chiều cao hàng — do độ dài chữ, không do trạng thái. 🚧 Từ 600px, trong thẻ thanh đầu: thẻ cao cố định ở mọi màn ([`AppShell.md`](./AppShell.md) mục *Ổn định bố cục, hiệu năng*), mọi trạng thái của `PageHeader` chỉ đổi nội dung trong thẻ; trên thẻ tiêu đề dài không tăng chiều cao — nó cắt `…` (mục *Kích thước*). Đổi khổ qua 600px thì hàng chính dời giữa thẻ và vùng nội dung — do khổ đổi, không do trạng thái.
- **Hiệu năng:** theo [ADR-0146](../../adr/0146-ngan-sach-hieu-nang-fe-co-trang-toi-da-100-dom-luoi-3000-do-cpu-4x-tren-may-dev-cam-backdrop-filter-bong-hai-lop.md): hàng tiêu đề không nền, không bóng, không tự chuyển động; `ResizeObserver` chỉ chạy khi có đường dẫn.
- **Chuyển động** — đã chốt (ADR-0173 phương án F, người dùng chốt 2026-11-26): `PageHeader` không tự chuyển động; nó đi theo chuyển trang của [`../DESIGN.md`](../DESIGN.md) §7 — không View Transitions, chỉ chiều vào lúc dựng màn. Từ 600px, hàng chính trong thẻ thanh đầu đổi **tức thì** khi đổi màn (thẻ thanh đầu không thuộc vùng nội dung nên không trượt, không vào chuỗi); đường dẫn ở đầu vùng nội dung là khối đầu của chuỗi lần lượt khi chuyển trang. Dưới 600px, cả đầu trang là khối đầu. Hàng chính dời chỗ qua 600px không chạy chuyển động vào. Nút trong nhóm hành động theo [`Button.md`](./Button.md); liên kết đường dẫn đổi tức thì; tiêu đề lúc tải sang tiêu đề thật tức thì.

## Do / Don't

- ✅ Mọi trang trong khung mở đầu bằng `PageHeader` — trừ trang lỗi, nơi tiêu đề của `EmptyState` là tiêu đề trang; `<h1>` là duy nhất.
- ✅ Tối đa một nút nhấn mạnh trong `[corePageActions]`.
- ✅ Nút quay lại trỏ tuyến cha, không lùi lịch sử.
- ✅ Truyền đường dẫn qua `breadcrumb` với nhãn đã dịch.
- ❌ Không đặt nút nào vào `[corePageActions]` của màn có lưới — nút chính ở thanh công cụ của lưới.
- ❌ Không đặt tìm kiếm hay bộ lọc vào `PageHeader`.
- ❌ Không bọc `PageHeader` trong `Card`; không thêm nền hay đệm riêng — thẻ ở thanh đầu là của `AppShell`, không phải của `PageHeader`.
- ❌ Không dựng thêm một hàng tiêu đề trong vùng nội dung khi tiêu đề đã hiện trong thẻ thanh đầu.
- ❌ Không tự dựng đường dẫn từ router.
- ❌ Không đặt phần tử focus được vào `[corePageMeta]`.

## Cần chốt

| # | Câu hỏi | Ai trả lời được |
| --- | --- | --- |
| 1 | ~~Câu "Thêm" của ô chọn đường dẫn mang tiền tố chờ duyệt~~ **Đã trả lời 2026-12-04 (người dùng): duyệt, tiền tố đã gỡ** | Đã trả lời |
| 2 | Mã lệch spec: `placement`, `headingLevel`, `description`, chữ trần của đường dẫn, mô tả chưa vào hàng tiêu đề (bảng đầu tệp); harness chưa dựng | `frontend-expert`; `test-engineer` quyết harness |
| 3 | **Đã chốt (người dùng 2026-11-23; ADR-0172 quyết định 2, 4):** đường dẫn ở lại đầu vùng nội dung, hàng chính lên thẻ, thẻ một chiều cao ở mọi màn — phương án (b) của lượt spec. Hệ quả: đường dẫn, một `<nav>` ở `<main>`, đứng sau `<h1>` theo thứ tự đọc (mục *Accessibility*) | Đã trả lời |
| 4 | **Đã chốt (người dùng 2026-11-23; ADR-0172 quyết định 2, 4):** khe mặc định vẽ ở đầu vùng nội dung, cùng chỗ với đường dẫn; khe giữ ở API. Hôm nay không màn nào dùng khe này | Đã trả lời |
| 5 | **Đã chốt (người dùng 2026-11-23) — phương án (a):** trên thẻ thanh đầu (từ 600px) tiêu đề dài không giãn thẻ, không đổi cỡ — mô tả nhường chỗ trước, rồi tiêu đề một dòng cắt `…`, đủ chữ trong DOM và `Tooltip`; ngoại lệ #3 chỉ còn áp khi vẽ tại chỗ. Giá đã nêu và được chấp nhận: người dùng bàn phím, cảm ứng không xem được phần bị cắt của `<h1>` — mục *Kích thước*, *Accessibility* | Đã trả lời |
| 6 | **Đã chốt (người dùng 2026-11-23) — phương án (a):** trên thẻ thanh đầu mô tả giữ sàn `--core-layout-item-min-sm`; hẹp hơn thì ẩn thị giác, chữ đủ vẫn trong DOM. Ngoại lệ #4 chỉ còn áp khi vẽ tại chỗ — mục *Kích thước*, *Accessibility* | Đã trả lời |
| 7 | **Đã chốt (ADR-0172 quyết định 3, 6; 2026-11-23 — trùng đề xuất của lượt spec):** màn không có đầu trang cấp 1 (trang lỗi trong khung) — chỗ neo trống, thẻ vẫn mang nút giao diện, tài khoản, `<h1>` của [`EmptyState.md`](./EmptyState.md) ở `<main>`; đầu trang cấp 2, ngoài khung, spec unit không dựng khung — vẽ tại chỗ | Đã trả lời |

## Danh sách hành vi của bản cũ và phân loại

[ADR-0131](../../adr/0131-thay-primeng-bang-component-tu-so-huu-theo-nxt-design-go-primeng-trong-lo-dau-roi-thay-tai-cho-trong-shared-components.md) quyết định 17, [ADR-0141](../../adr/0141-phong-72-tam-hoan-vi-giay-phep-giu-plus-jakarta-sap-icons-ve-bang-svg-v5-tam-lech-lon-fiori-nguoi-dung-duyet.md) quyết định 42. Viết tắt tệp ca, đường dẫn tính từ `src/FE/`: **[PH]** = `src/app/shared/components/page-header/page-header.component.spec.ts`; **[CTK]** = `e2e/man/ca-trong-khung.ts`; **[A1]** = `e2e/ha-tang/lop-a/a1-h1.ts`. Ca ghim hành vi nghiệp vụ không xoá; lượt viết lại chỉ đổi bộ chọn và phép đo hình thức.

| # | Hành vi của bản cũ | Phân loại | Ca đang ghim |
| --- | --- | --- | --- |
| 1 | Tiêu đề là `<h1>` **duy nhất** của trang; mọi màn trong khung mở đầu bằng `PageHeader` | **giữ** | [A1] phép đo `A1 một h1` cho mọi màn trong khung |
| 2 | Hình dạng suy ra từ input nào có giá trị — không `variant` | **giữ** | *chưa có ca* |
| 3 | Nút quay lại: liên kết trỏ tuyến cha, `aria-label` nêu về đâu, không `history.back()`; vùng chạm ≥ 24×24px, không bị nhóm hành động đè | **giữ** — khe `[corePageBack]` | [PH] `PageHeaderComponent — vùng chạm nút quay lại (WCAG 2.2 SC 2.5.8) › rộng cao >= 24px và không bị nhóm hành động đè khi khung hẹp` |
| 4 | `loading`: tiêu đề chưa biết thì không `<h1>`, giữ đúng chiều cao một dòng tiêu đề | **giữ** chiều cao và *không `<h1>`*; **bỏ có chủ đích** khung giữ chỗ | [PH] `PageHeaderComponent — loading › skeleton tiêu đề phải thấy được …` — phép đo hình thức đổi thành *vùng giữ đúng chiều cao*. [CTK] cờ `khongCoH1` giữ |
| 5 | `headingId` | **bỏ có chủ đích** — không nơi dùng | *chưa có ca* |
| 6 | Nhóm hành động; nút `primary` tối đa một; xuống dòng khi hẹp | **giữ**; thứ tự — mục *Hành động* | ca nơi dùng — `e2e/man/12-ma-tran-phan-quyen.spec.ts` |
| 7 | Nhãn trạng thái cạnh tiêu đề ở trang chi tiết — là chữ, không chỉ màu | **giữ** — khe `[corePageMeta]` | *chưa có ca* |
| 8 | Màn danh sách: `PageHeader` chỉ có tiêu đề và mô tả; nút ở thanh công cụ của lưới | **giữ** | `e2e/man/10-nguoi-dung.spec.ts`, `11-vai-tro.spec.ts`, `20-don-vi.spec.ts` |
| 9 | Mô tả một câu dưới tiêu đề, có trần bề rộng | **giữ** một câu; **đổi** — cùng hàng tiêu đề, một dòng cắt `…` ở bề rộng thường, xuống dòng khi hẹp (ngoại lệ #4), thay trần bề rộng | *chưa có ca* |
| 10 | Đường dẫn: `<nav aria-label>`, `<ol>`, mục cuối không là liên kết, `aria-current="page"` | **giữ**; phân cách `/`, gom mục đầu vào ô chọn khi hẹp | *chưa có ca* |
| 11 | Mục của đường dẫn `{ label, route }` | **bỏ có chủ đích** — `{ label, link?, queryParamsHandling?, navigable? }` | *chưa có ca* |
| 12 | Tiêu đề dài tự xuống dòng, không cắt | **giữ** — ngoại lệ #3 | *chưa có ca* |
| 13 | Không nền, viền, bóng | **giữ** | *chưa có ca* |
| 14 | Đổi `<title>` tài liệu khi chuyển tuyến | **nơi dùng tự lo** — `CoreTitleStrategy` | *chưa có ca* ở mức component |
| 15 | Điểm ngắt riêng ẩn mô tả, hạ cỡ tiêu đề | **bỏ có chủ đích** — mô tả co giãn trong hàng, cắt `…` | *chưa có ca* |
| 16 | `breadcrumbs` (số nhiều) | **bỏ có chủ đích** — tên `breadcrumb` | *chưa có ca* |
| 17 | `placement="topbar"` | **bỏ có chủ đích** — thanh đầu không mang tiêu đề trang | [PH] khối `describe('PageHeaderComponent — placement="topbar"'` — ca của tính năng bỏ, xoá cùng tính năng |

## Lịch sử quyết định

| Quyết định | Nội dung |
| --- | --- |
| Mốc nguồn HIG, lề dưới (2026-11-17) | Dòng *Mốc nguồn* trỏ bản xem trước → HIG `toolbars`, `layout`; hàng ngoại lệ #1, #2 đo khác bản xem trước → gỡ, #3 đo lại theo `toolbars` — Titles, #4 ghi rõ không còn là chỗ khác HIG. Trang chỉ có lề trên → thêm lề dưới `--core-space-section-md`. Vì sao: ADR-0153 quyết định 11, 12; kiểm HIG-web 2026-11-16 thấy khung lưới chạm đáy khung nhìn |
| Ngoại lệ `tro-nang` và thứ tự hành động (2026-11-16) | Tiêu đề một dòng → xuống dòng; mô tả luôn cắt `…` → xuống dòng khi hẹp; nút nhấn mạnh trước → nút chính ngoài cùng phải. Vì sao: người dùng duyệt (WCAG 1.4.10; ADR-0143 quyết định 7) |
| Hình thức hàng tiêu đề (2026-11-13, ADR-0143) | Dải Dynamic Page có nền trắng tràn mép, đệm theo dải khổ, mô tả dưới tiêu đề → hàng tiêu đề nhỏ, không nền, mô tả cùng hàng một dòng đủ chữ ở tooltip; nút chính của màn có lưới ở thanh công cụ của lưới. Vì sao: người dùng chốt nguồn hình thức là ngôn ngữ iOS đơn giản; Fiori thôi là nguồn |
| Khuôn đầu trang (2026-11-11, ADR-0140) | Khối chữ không nền, đặt được ở thanh trên → dải tiêu đề trong vùng nội dung: đường dẫn hàng trên, hành động bên phải. Giữ phần cấu trúc; phần dải nền bị thay ở dòng trên |
| Đường dẫn (2026-11-11, ADR-0140) | Phân cách icon, xuống dòng → chữ `/`, gom mục đầu vào ô chọn |
| Khung chờ tiêu đề (2026-11-11, ADR-0140) | Khung giữ chỗ → vùng giữ chiều cao, không khung |
| Tên lớp (2026-11-12) | `PageHeaderComponent`, `BreadcrumbComponent`, `BreadcrumbItem` → `CorePageHeader`, `CoreBreadcrumb`, `CoreBreadcrumbItem`; thêm input `moreLabel` của `CoreBreadcrumb` |
| 2026-11-12 | Chốt ba chỗ sửa: `queryParamsHandling` của mục đường dẫn, chữ đường dẫn qua khoá `chung.duongDan.*`, `headingLevel` `1 \| 2` và gỡ `placement`. Đọc mã 2026-11-13: `queryParamsHandling` có; hai chỗ kia chưa có ở mã — bảng đầu tệp |
| Bộ Pastel (2026-11-23, người dùng chốt; chỉ trên nhánh dự án) | Đầu trang trên nền trang một màu → nền trang có khối trang trí của khung, nhưng khối không nằm sau chữ của đầu trang; token, hình đầu trang không đổi. Vì sao: người dùng chốt khối trang trí chỉ nằm sau bề mặt thẻ — chữ đặt thẳng trên nền trang giữ tương phản tính trên một màu |
| Thẻ thanh đầu (2026-11-23, người dùng duyệt bằng mắt bản xem trước chụp từ màn Người dùng, qua phiên chính) | Hàng tiêu đề đầu vùng nội dung, không nền (khuôn 2026-11-11, ADR-0140; hình 2026-11-13) → từ 600px, đầu trang cấp 1 trong khung có hàng chính — nút quay lại, tiêu đề, thẻ trạng thái, mô tả, hành động — trong thẻ đặc ở thanh đầu ([`AppShell.md`](./AppShell.md) mục *Thẻ thanh đầu*); mô tả một dòng cắt `…`; hành động trước nút giao diện (người dùng chấp nhận mặc định phiên chính đề xuất). Người dùng chốt cùng ngày: đường dẫn, khe mặc định ở lại đầu vùng nội dung, thẻ một chiều cao ở mọi màn; dưới 600px đầu trang vẽ tại chỗ như hôm nay; chỉ trên nhánh dự án. Cơ chế, thứ tự DOM, harness: [ADR-0172](../../adr/0172-nhanh-du-an-dau-trang-cap-mot-trong-khung-len-the-thanh-dau-bang-cach-doi-mot-view-core-page-header-giu-api-man-khong-sua.md) — `<h1>` trong `<header>` từ 600px; `PageHeaderHarness` gắn `.core-page-header__row`, bỏ `getBreadcrumb()`. API với màn không đổi. Đóng *Cần chốt* 3, 4, 7; mở 5, 6. Vì sao: người dùng duyệt bản xem trước 2026-11-23 |
| Thẻ thanh đầu — trả lời *Cần chốt* 5, 6 (2026-11-23, người dùng chốt theo đề xuất, qua phiên chính) | Tiêu đề dài trên thẻ cao cố định chưa có quy tắc (va ngoại lệ #3) → **(a)** mô tả nhường chỗ trước, rồi tiêu đề một dòng cắt `…` kèm `Tooltip`. Mô tả khi thẻ hẹp chưa có quy tắc (va ngoại lệ #4) → **(a)** giữ sàn `--core-layout-item-min-sm`, hẹp hơn thì ẩn thị giác. Ngoại lệ #3, #4 thu về phần vẽ tại chỗ. Vì sao: người dùng duyệt đề xuất của lượt spec |
| Chuyển trang mức Rõ (2026-11-26, người dùng chốt; ADR-0173 qđ 5; chỉ trên nhánh dự án) | Hàng tiêu đề không chuyển động, đổi màn tức thì → đi theo chuyển trang của [`../DESIGN.md`](../DESIGN.md) §7: hàng chính trong thẻ thanh đầu đổi cùng chuyển cảnh gốc, đường dẫn hay cả đầu trang dưới 600px là khối đầu của chuỗi lần lượt; component không thêm mã chuyển động. Vì sao: người dùng chọn mức Rõ trên bản xem trước chuyển động |
| Tiêu đề lúc tải (2026-11-26, người dùng chốt; ADR-0173; chỉ trên nhánh dự án) | Chưa nói nhịp lúc vùng tiêu đề trống sang tiêu đề thật → **tức thì**, không mờ chéo, kể cả ở mức Rõ. Vì sao: người dùng chốt sau lượt thi công; lời giao không ghi lý do riêng |
| Chuyển trang phương án F (2026-11-26, người dùng chốt; ADR-0173) | Hàng chính trong thẻ thanh đầu đổi cùng chuyển cảnh gốc của View Transitions → đổi tức thì khi đổi màn; đường dẫn vẫn là khối đầu của chuỗi lần lượt khi chuyển trang. Vì sao: View Transitions nuốt cú bấm khoảng 250–450 ms sau đổi màn |
