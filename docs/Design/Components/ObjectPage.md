---
kind: luat
scope: core
verified: chua-doi-chieu
---

# ObjectPage

🚧 **ĐÃ CHỐT — ĐANG THI CÔNG.** Mã `ObjectPage` — ba component — đã về ở `src/FE/src/app/shared/components/object-page/`; không thay component cũ nào ([ADR-0131](../../adr/0131-thay-primeng-bang-component-tu-so-huu-theo-nxt-design-go-primeng-trong-lo-dau-roi-thay-tai-cho-trong-shared-components.md) quyết định 10). Hình thức viết lại ngày 2026-11-13 theo [ADR-0143](../../adr/0143-nguon-hinh-thuc-ios-don-gian-tu-dung-tren-token-va-cdk-bo-fiori-nxt-ha-co-tep-sinh-go-cong-cu-chep-mat-do-gon-menu-thu-hep.md) và bảng token của [`../DESIGN.md`](../DESIGN.md); mã còn đọc vài token đã gỡ (cột *Sẽ thành*). Trang đang tải dùng lớp phủ bận của [`BusyIndicator.md`](./BusyIndicator.md), không khung giữ chỗ ([`Skeleton.md`](./Skeleton.md)). Trang ở **chế độ sửa** nhận form tạo, sửa dài thay ngăn kéo, chân là [`ActionBar.md`](./ActionBar.md). Mục, mục con, quyền xem từng mục của các màn giữ nguyên. Chưa có người mở tệp này ra đối chiếu trọn với mã nên `verified:` giữ `chua-doi-chieu`.

Đọc mã 2026-11-13, chỉ bằng đọc mã (không chạy ứng dụng). Neo bằng chuỗi tìm được trong tệp; đường dẫn tính từ `src/FE/src/app/shared/components/object-page/`.

| Mục trong spec | Có thật hôm nay (đọc mã 2026-11-13) | Sẽ thành (— là khớp spec) |
| --- | --- | --- |
| Lớp | `src/object-page.ts`, chuỗi `export class CoreObjectPage`, chuỗi `selector: 'core-object-page-section'`, chuỗi `export class CoreObjectPageSection`, chuỗi `selector: 'core-object-page-subsection'`, chuỗi `export class CoreObjectPageSubsection` | — |
| Thanh neo và tab | `src/object-page.ts`, chuỗi `class="core-object-page-nav" role="tablist"`, chuỗi `<ul role="list" class="core-object-page-nav__list"` | — |
| Đầu trang ghim được mặc định | `src/object-page.ts`, chuỗi `readonly pinnable = input(true, { transform: booleanAttribute });`; ngưỡng ẩn nút ghim đo bề rộng của chính trang — chuỗi `this.tokenPx('--core-breakpoint-md')` | — |
| Cuộn tới phần | `src/object-page.ts`, chuỗi `goTo(id: string, options: { focus?: boolean } = {}): void {` | — |
| Focus không bị che | `src/object-page.ts`, chuỗi `this.host.style.setProperty('--_sticky-top', stickyTop);`; `src/object-page.css`, chuỗi `scroll-margin-block-start: var(--_sticky-top);` ở khối `.core-object-page-section {` và khối `.core-object-page-section__title {` | — |
| Thanh chân dính | `src/object-page.ts`, chuỗi `<ng-content select="[coreObjectPageFooter]" />`; `src/object-page.css`, chuỗi `box-shadow: var(--core-elevation-raised);` | Bóng `--core-elevation-card` — token `--core-elevation-raised` đã gỡ ([`../DESIGN.md`](../DESIGN.md) §12.5) |
| Chiều cao neo | `src/object-page.css`, chuỗi `var(--core-object-page-anchor-height, var(--core-size-control-lg))` | Mặc định `--core-size-control-md` — `--core-size-control-lg` đã gỡ |
| Vòng focus | `src/object-page.css`, chuỗi `outline-offset: var(--core-focus-ring-offset);` ở tiêu đề phần và tab panel | Bóng `--core-focus-ring-width` — `--core-focus-ring-offset` đã gỡ; neo giữ vòng vẽ vào trong |
| Chữ tiêu đề phần | `src/object-page.css`, chuỗi `font: var(--core-typography-heading-md);` — token cả chuỗi `font` đã gỡ | Đọc `-size`, `-weight`, `--core-typography-leading` |
| Chữ thanh neo giữ hoa thường | `src/FE/src/app/shared/components/object-page/src/object-page.scss`, chuỗi `text-transform: none;` | — |
| Hình tab ở chế độ `tabs` (viết 2026-11-17, mục *Biến thể*) | `src/object-page.scss`, chuỗi `.core-object-page-nav__item[aria-selected='true']::after {` vẽ vạch `tp.$anchor-indicator` cho tab đang chọn — cùng hình neo; đo 2026-11-16 trang trưng bày có hai hình tab trong một hệ | Chế độ `tabs`: đường trượt `--core-color-bg-track` và núm `--core-color-bg-thumb` như `Tabs`; chế độ `anchors` giữ vạch — `frontend-expert`, sau khi người dùng duyệt `Cần chốt` 3 hay giữ mặc định theo đề xuất |
| Dòng tóm tắt gọn | `src/object-page.css`, chuỗi `.core-object-page__summary[data-visible] {` kèm `block-size: auto;` — từ `block-size: 0` | Dòng tóm tắt gọn giữ chỗ cố định (chữ ẩn bằng `visibility`), thanh dính không đổi chiều cao khi header khuất — mục *Co lại khi cuộn* |
| Style | `src/object-page.css`, chuỗi `@layer core.components` | — |
| Harness | **Không có** — `grep -rln ObjectPageHarness src/FE/src/app` không in tệp nào | Nợ — `test-engineer` quyết cần hay không, `frontend-expert` dựng: mục *Harness* |
| Nơi dùng | `src/FE/src/app/platform/quan-tri/nguoi-dung/pages/chi-tiet/chi-tiet-nguoi-dung.page.html`, chuỗi `<core-object-page navigation="anchors">`; liệt kê bằng `grep -rl "<core-object-page" src/FE/src/app --include=*.html` | — |

**Nền:** tự dựng — một khuôn bố cục: header nội dung, thanh dính có neo hay tab, các phần, thanh chân dính; không lớp nổi, không bẫy focus. Dùng [`Button.md`](./Button.md), [`Icon.md`](./Icon.md), [`Tooltip.md`](./Tooltip.md). Không thư viện UI. Khuôn **không** lặp hàng tiêu đề: tiêu đề, đường dẫn, nhãn trạng thái, hành động không kết thúc nằm ở [`PageHeader.md`](./PageHeader.md) phía trên khuôn, trong vùng nội dung.

**Mốc nguồn:** HIG không có trang tương ứng — suy diễn từ `tab-views` (chế độ `tabs`), `layout`, `windows` (đọc 2026-11-16); giá trị: tự dựng; token: nhóm `--core-object-page-*`.

---

## Mục đích

Xem, sửa và khi cần tạo **một** đối tượng có nhiều phần — biết ngay đối tượng nào và ở trạng thái gì, nhảy nhanh tới phần cần xem, và luôn thấy nút kết thúc khi đang sửa.

## Khi nào dùng / khi nào KHÔNG dùng

| Dùng | Không dùng |
| --- | --- |
| Trang chi tiết có từ **hai phần** trở lên, hoặc có thông tin tóm tắt cần đặt ngữ cảnh (ảnh đại diện, mã, đơn vị, trạng thái) | 🛑 Tìm và thao tác nhiều bản ghi → màn danh sách ([`../Templates/ListScreen.md`](../Templates/ListScreen.md)) |
| Xem rồi sửa trên **cùng** bố cục; **form tạo, sửa dài** — trang riêng thay ngăn kéo | 🛑 Bản ghi phẳng, khoảng bảy trường trở xuống → [`Dialog.md`](./Dialog.md) |
| | 🛑 Tạo mới cần dẫn qua nhiều bước, rẽ nhánh → form nhiều bước (chưa có) |
| | 🛑 Một phần, không có tóm tắt → `PageHeader` cộng nội dung thường; không cần khuôn |
| | 🛑 Duyệt hàng đợi (xem rồi quyết định, sang mục kế) → bố cục "danh sách và chi tiết", không phải khuôn này |

**Tầng lồng nhau** ([`../COMPONENTS.md`](../COMPONENTS.md) §2.4): tầng 4 (khung) — chứa các `Card`, bảng, form của nơi dùng (tầng 2–3). Nó **không** lồng khung ứng dụng; nằm **trong** vùng nội dung của khung.

Màn đầu tiên dùng là chi tiết người dùng ([`../Screens/10-nguoi-dung.md`](../Screens/10-nguoi-dung.md)): hai phần, thanh neo, không header tóm tắt, không thanh chân. Việc chọn màn nào dùng vẫn do spec màn — spec này không chọn màn.

## Biến thể

Không có biến thể màu, không có cỡ. Bốn cách dùng, chọn bằng input và khe:

| Cách dùng | Cấu hình | Dùng khi | Không dùng khi |
| --- | --- | --- | --- |
| Cuộn liền cộng thanh neo — **mặc định** | `navigation="anchors"` | Hồ sơ đọc từ trên xuống, số phần vừa phải, không quá bốn bảng lưới | Có phần chứa bảng dài (hơn hai chục dòng) hay nhiều bảng → dùng tab |
| Tab | `navigation="tabs"` | Mỗi phần là một chủ đề nặng; người dùng chỉ xem một phần mỗi lần | Phần ngắn, người dùng hay đọc liền nhau |
| Có thanh chân | thêm `[coreObjectPageFooter]` | Chế độ sửa hay tạo: "Huỷ" và "Lưu" luôn thấy; hoặc chế độ xem phải đọc hết mới quyết định (Duyệt / Từ chối) | Chế độ xem thường: hành động (Sửa, ⋯) ở `PageHeader` |
| Ghim được — **mặc định** | `pinnable` (mặc định `true`) | Header ngắn; cần nhìn tóm tắt khi đọc phần khác (so số liệu) | Màn hẹp, header cao — đặt `[pinnable]="false"` |

Chữ trên thanh neo giữ hoa thường như tiêu đề phần. Chế độ mặc định là thanh neo, không phải tab.

**Hình của thanh neo và của tab — hai hình, vì hai vai.** Chế độ `anchors` là mục lục trong trang: neo là chữ trên thanh dính, neo của phần đang thấy mang **vạch dưới** `--core-object-page-anchor-indicator` — không rãnh, không núm, để không trông như một control chọn loại trừ. Chế độ `tabs` là chuyển giữa các phần nội dung, cùng vai `tablist` với [`Tabs.md`](./Tabs.md), nên vẽ **đúng hình `Tabs`**: đường trượt nền `--core-color-bg-track`, tab đang chọn là núm nền `--core-color-bg-thumb` (bảng dịch hàng 57) — không vạch dưới. Cả hai: mặc định theo đề xuất (`Cần chốt` 3), người dùng chưa duyệt riêng; mã hôm nay vẽ vạch dưới ở cả hai chế độ — bảng đầu tệp.

**Chọn mô hình cho thanh neo: `nav` cộng nút, không phải `tablist`.** Ở chế độ cuộn liền mọi phần cùng hiện trên trang; `role="tablist"` sẽ hứa với trình đọc màn hình rằng chỉ một panel hiện và các panel khác ẩn — sai thực tế. Thanh neo là mục lục trong trang. Ở chế độ tab, nội dung thật sự chỉ hiện một phần nên dùng đúng mẫu `tabs` của APG. Component **không** dùng `Tabs` ([`Tabs.md`](./Tabs.md)) cho chế độ tab vì `tablist` phải nằm trong thanh dính còn panel nằm ở vùng nội dung, mà `Tabs` dựng cả hai trong một phần tử.

## Kích thước

Không có `size`. Mật độ gọn. Chiều cao một neo là `--core-object-page-anchor-height` (mặc định `--core-size-control-md`, vùng chạm). Header nội dung xếp ngang, tự xuống dòng khi hẹp, **không cắt chữ**; ảnh đại diện luôn bên trái; tối đa một ảnh và **năm cặp nhãn–giá trị** một nhóm.

## Trạng thái

| Trạng thái | Xử lý | Áp dụng |
| --- | --- | --- |
| `default` | Header nội dung và mỗi phần: nền `--core-object-page-header-bg`, `--core-object-page-section-bg`, viền `--core-object-page-border`, bo `--core-object-page-radius`. Thanh dính nền `--core-object-page-bar-bg` (cùng nền trang, che nội dung cuộn phía dưới); thanh chân `--core-object-page-footer-bg`, viền, bóng `--core-elevation-card`. Tiêu đề phần chữ `--core-object-page-title-text` | Có |
| `hover` | Neo và nút: chữ từ `--core-object-page-anchor-text` lên `--core-object-page-anchor-text-hover`, đổi **tức thì**. **Bọc trong `@media (hover: hover)`** | Có |
| `focus-visible` | Bóng `--core-focus-ring-width` màu `--core-focus-ring-color` trên nút thu gọn, nút ghim, tiêu đề phần khi nhận focus từ bàn phím — như [`Button.md`](./Button.md); neo vẽ vòng **vào trong** vì thanh neo cuộn ngang cắt vòng ngoài. Tiêu đề phần có `tabindex="-1"`: không nằm trong thứ tự Tab, chỉ nhận focus khi bấm neo | Có |
| `active` | Nút ghim bật: `aria-pressed="true"`, icon đổi. Neo không có trạng thái nhấn riêng | Có (nút ghim) |
| `disabled` | Không áp dụng. Neo luôn bấm được; phần không có `disabled` | Không |
| `loading` | `busy` trên một phần → `aria-busy="true"` trên phần tử `section`; nội dung chờ do nơi dùng đặt. Cả trang đang tải: lớp phủ bận của [`BusyIndicator.md`](./BusyIndicator.md) do nơi dùng đặt | Có |
| `error` | Không áp dụng cho khuôn. Lỗi của form do [`FormField.md`](./FormField.md); lỗi cấp đối tượng là một `Alert` đặt ở đầu nội dung | Không |
| `empty` | Không áp dụng: cần ít nhất một phần. Một phần duy nhất: thanh neo **ẩn** | Không |
| `readonly` | Không áp dụng cho khuôn. Chế độ xem/sửa do nơi dùng đổi nội dung; bố cục giữ nguyên | Không |
| *neo hiện tại* (thêm) | Neo của phần đang thấy: `aria-current="true"`, chữ `--core-object-page-anchor-text-current`, vạch dưới `--core-object-page-anchor-indicator`. Tab đang chọn (chế độ `tabs`): `aria-selected="true"`, núm `--core-color-bg-thumb` trên đường trượt `--core-color-bg-track` như [`Tabs.md`](./Tabs.md) — không vạch dưới (mục *Biến thể*, đoạn *Hình của thanh neo và của tab*) | Có |

Trạng thái **header** — thuộc tính `data-header` trên phần tử gốc:

| Giá trị | Khi nào | Hiển thị |
| --- | --- | --- |
| `expanded` | `expanded` và header còn thấy | Header nội dung trong luồng; dòng tóm tắt gọn ẩn |
| `scrolled` | `expanded` nhưng đã cuộn qua header | Header cuộn khuất cùng nội dung; thanh dính hiện dòng tóm tắt gọn và đường kẻ dưới |
| `collapsed` | `expanded = false` | Header ẩn hẳn (`hidden`); dòng tóm tắt gọn hiện |
| `pinned` | `pinned` và được phép ghim | Header cộng thanh dính cùng dính trên cùng; nội dung cuộn phía dưới |

**Không có `[coreObjectPageHeader]`: không có hộp header.** Khe rỗng thì không vẽ viền, nền, đệm nào — trang bắt đầu từ thanh dính. Hộp header rỗng có viền là lỗi, không phải trạng thái: nó vẽ một khối trống trông như nội dung bị thiếu và đẩy thanh neo xuống một khoảng vô nghĩa.

**Co lại khi cuộn.** Header nằm trong luồng ở đầu trang và cuộn đi cùng nội dung; khi đã khuất hẳn, trang chuyển `scrolled` và dòng tóm tắt gọn hiện trong thanh dính. Cuộn về đầu thì header hiện lại. Dòng tóm tắt gọn **giữ chỗ cố định** trong thanh dính (chữ ẩn bằng `visibility` khi header còn thấy), nên thanh dính không đổi chiều cao và nội dung không nhảy. **Không** đổi chiều cao header bằng hoạt ảnh. Bấm "Mở rộng" khi header đã khuất: header hiện tạm ở trên cùng, dính như khi ghim, tới lần cuộn tiếp theo — không mất vị trí đang đọc. Nút "Thu gọn" thắng ghim.

**Ghim.** Chỉ ghim được khi header cao không quá sáu phần mười chiều cao vùng cuộn; vượt thì nút ghim ẩn và `pinned` bị bỏ qua (giá trị model giữ nguyên, ghim lại khi đủ chỗ).

**Icon** ([`../Icons.md`](../Icons.md)): nút thu gọn, mở rộng `slim-arrow-up`, `slim-arrow-down` (Lucide `chevron-up`, `chevron-down`); nút ghim `pushpin-off`, `pushpin-on` (Lucide `pin`, `pin-off`).

## Token dùng

> 📖 Giá trị: [`../DESIGN.md`](../DESIGN.md) §12.3, §12.4. Tầng component `--core-object-page-*` đọc kèm mặc định ngữ nghĩa ([`../DESIGN.md`](../DESIGN.md) §6.5); không có số đo cục bộ nào cần hàng ở §12.4.

| Nhóm | Token (mặc định) |
| --- | --- |
| Nền, viền, bo | `--core-object-page-header-bg`, `-section-bg`, `-footer-bg` (`--core-color-bg-surface`) · `-bar-bg` (`--core-color-bg-canvas`) · `-border` (`--core-color-border-default`) · `-radius` (`--core-radius-container`) |
| Chữ | `--core-object-page-title-text` (`--core-color-text-strong`) · `-summary-text` (`--core-color-text-subtle`) · `-anchor-text` (`--core-color-text-subtle`) · `-anchor-text-hover` (`--core-color-text-default`) · `-anchor-text-current` (`--core-color-text-strong`) |
| Neo | `--core-object-page-anchor-indicator` (`--core-color-border-selected`) · `-anchor-height` (`--core-size-control-md`) |
| Tab (chế độ `tabs`) | Theo [`Tabs.md`](./Tabs.md): đường trượt `--core-color-bg-track`, núm `--core-color-bg-thumb` — không token tầng component mới |
| Ngữ nghĩa đọc thẳng | `--core-typography-{heading-md,heading-sm,label-md,body-sm}-{size,weight}` · `--core-typography-leading` · `--core-space-gap-{xs,sm,md,lg,xl}` · `--core-space-inset-{xs,sm,lg}` · `--core-border-width-default` · `--core-radius-{control,pill}` · `--core-elevation-card` · `--core-z-sticky` · `--core-size-icon-sm` · `--core-focus-ring-{width,color}` · `--core-motion-*` |

Không component nào ghi `z-index` bằng số: thanh dính dùng `--core-z-sticky`. Cặp tương phản của chữ neo, tiêu đề và vạch neo: [`../DESIGN.md`](../DESIGN.md) §12.6.

## Responsive

| Ngưỡng | Hành vi |
| --- | --- |
| Trang hẹp hơn điểm ngắt `md` (`$bp-md`, [`../DESIGN.md`](../DESIGN.md) §6.3) — đo bề rộng của **chính trang**, không của khung nhìn | Nút ghim ẩn và không ghim — không ghim trên điện thoại |
| Mọi ngưỡng | Header xuống dòng, không cắt chữ. Thanh neo hay tab **không xuống dòng**: tràn thì cuộn ngang trong thanh (thanh cuộn mảnh, không ẩn), neo hay tab hiện tại tự cuộn vào tầm nhìn. Số đếm của tab viết trong ngoặc sau nhãn: "Hợp đồng (3)". Thanh chân: nội dung xuống dòng khi hẹp; nút giữ thứ tự — nút chính ở cuối. Tên dài ("Phòng Quản trị Nguồn nhân lực & Phát triển Tổ chức") xuống dòng trong header và phần; dòng tóm tắt gọn cắt `…` một dòng, chữ đủ vẫn có trong header và DOM |

Vùng cuộn là tổ tiên gần nhất có `overflow` cuộn được — vùng nội dung của khung ứng dụng — hoặc tài liệu; thanh dính và thanh chân dính theo vùng đó.

## Accessibility

APG: thanh neo theo [landmark `navigation`](https://www.w3.org/WAI/ARIA/apg/practices/landmark-regions/); chế độ tab theo [`tabs`](https://www.w3.org/WAI/ARIA/apg/patterns/tabs/) (kích hoạt tự động).

| Khoản | Yêu cầu |
| --- | --- |
| Thanh neo | `<nav>` có `aria-label` (tên thanh); `<ul role="list">`, mỗi `<li>` một `<button>` — **không** `<a href="#id">` vì ứng dụng có `<base href>` sẽ điều hướng khỏi trang. Neo hiện tại `aria-current="true"`; khi cuộn, neo đổi theo phần đang thấy (scroll-spy) **không thông báo** — không làm ồn |
| Phần | Phần tử `<section>` có `aria-labelledby` trỏ `<h2>` — landmark có tên; `id` của phần là đích neo và liên kết sâu `#id`; `aria-busy="true"` khi `busy`. Khối con là `<h3>`. Trang có đúng **một** `<h1>` — của [`PageHeader.md`](./PageHeader.md) |
| Tiêu đề phần | `<h2 tabindex="-1">` — nhận focus khi bấm neo; vòng focus chỉ hiện khi đến từ bàn phím |
| Chế độ tab | `role="tab"`, `aria-selected`, `aria-controls` (chỉ khi panel đã render); panel là `<section role="tabpanel">` `aria-labelledby` trỏ tab, `tabindex="0"`. `<h2>` vẫn có nhưng **ẩn bằng mắt** (`.sr-only`), nên điều hướng theo heading vẫn đủ h1 → h2 → h3. Phần chỉ dựng khi mở lần đầu, sau đó **giữ lại (ẩn)** nên chữ đang nhập không mất khi chuyển tab |
| Nút thu gọn | `aria-expanded` = header đang thấy, `aria-controls` = id header; có tooltip cùng tên |
| Nút ghim | `aria-pressed`; tên cố định ("Ghim phần tóm tắt") |
| Focus không bị che | WCAG 2.2 SC 2.4.11: phần **và** tiêu đề phần có `scroll-margin-block-start` bằng chiều cao thứ đang dính phía trên — thanh neo, hay cả nhóm đầu khi ghim hoặc ló; khi focus vào phần tử bị thanh dính trên hay thanh chân che, trang cuộn vừa đủ để nó hiện ra. Vùng cuộn là `main` của khung, không thuộc component, nên component đo chiều cao phần dính mỗi lần cập nhật và đặt biến lên chính nó |
| Dòng tóm tắt gọn | Chỉ là chữ, **không** phần tử focus được; ẩn hoàn toàn khỏi cây truy cập khi header đang thấy |
| Giảm chuyển động | Cuộn mượt và chuyển trạng thái header dùng thời lượng từ token chuyển động (về 0 khi giảm); cuộn tới phần dùng `behavior: 'auto'` khi thời lượng `normal` bằng 0 |
| Focus ban đầu | Do **nơi dùng** quyết: chế độ xem → tiêu đề trang; chế độ sửa → trường bắt buộc còn trống đầu tiên, không có thì trường sửa được đầu tiên |
| Chữ | Mọi chuỗi qua khoá dịch — bảng *Khoá i18n* |

**Bản đồ phím**

| Phím | Hành vi |
| --- | --- |
| `Tab` / `Shift+Tab` | Đi qua từng neo (mỗi neo một điểm dừng), nút thu gọn, nút ghim, rồi vào nội dung phần theo thứ tự DOM |
| `Enter` / `Space` trên neo | Cuộn tới phần (tiêu đề nằm ngay dưới thanh dính; cuộn mượt, tức thì khi giảm chuyển động), đưa focus lên `<h2>`; neo đó thành `aria-current` |
| `→` / `←` trên neo | Focus neo kế, trước, vòng ở hai đầu; **không cuộn** trang — đường tắt thêm, không bắt người dùng học |
| `Home` / `End` trên neo | Focus neo đầu, cuối |
| `Enter` / `Space` trên nút thu gọn, nút ghim | Thu gọn / mở rộng header; ghim / bỏ ghim |
| `Tab` (chế độ `tabs`) | Vào `tablist` tại tab đang chọn (một điểm dừng Tab); `Tab` tiếp theo vào panel |
| `→` / `←`, `Home` / `End` (chế độ `tabs`) | Chọn và focus tab kế, trước, vòng; đầu, cuối — kích hoạt tự động |

## API

Ba component cùng thư mục, năm khe thuộc tính. Tên tệp, lớp, selector: [`../../quy-uoc/fe-ui-conventions.md`](../../quy-uoc/fe-ui-conventions.md) §1.5. Các khe là **thuộc tính thường**, không có directive phải import; selector thuộc tính đứng trên nội dung chiếu.

| # | Mục | Có / không áp dụng | Tên input, output, slot, khoá dịch, token hoặc lý do |
| --- | --- | --- | --- |
| 1 | Bốn quy ước | Có | `input()`, `model()` dạng hàm; `input.required` cho `id`, `title` của phần; tên trung tính nghiệp vụ; không `ViewChild` để với vào con — thanh neo dựng từ các phần bằng truy vấn nội dung của chính component |
| 2 | Điểm mở rộng bằng content projection | Có | Năm khe — `[coreObjectPageHeader]`, `[coreObjectPageSummary]`, `[coreSectionActions]`, `[coreSubsectionActions]`, `[coreObjectPageFooter]` — và thân phần. Đây là điểm mở rộng chính |
| 3 | `ControlValueAccessor` | Không áp dụng | Không phải control |
| 4 | `input()`, `model()`, `output()` | Có | `section`, `expanded`, `pinned` là `model()` — ba trạng thái hai chiều; không `output()` riêng |
| 5 | Chuỗi ghi đè qua khoá dịch | Có | Nhóm `chung.trangDoiTuong` — mục *Khoá i18n*; input `texts` ghi đè một thể hiện |
| 6 | Token tầng component | Có | Nhóm `--core-object-page-*` — mục *Token dùng* |
| 7 | Harness | Có ở spec; chưa có ở mã | `ObjectPageHarness` — mục *Harness* |
| 8 | API công khai ổn định | Có | Đổi tên hay kiểu một input, một khe, tên `data-header`, hay khoá dịch là thay đổi phá vỡ: mục *Dự án phải làm gì* trong `CHANGELOG.md` ([`../../quy-uoc/repo-artifact.md`](../../quy-uoc/repo-artifact.md) §15.2) |

### `core-object-page` — `CoreObjectPage`

| Tên | Chiều | Kiểu | Mặc định | Ghi chú |
| --- | --- | --- | --- | --- |
| `navigation` | `input` | `'anchors' \| 'tabs'` | `'anchors'` | Mục *Biến thể* |
| `section` | `model` | `string \| undefined` | `undefined` | `id` của phần đang chọn (tab) hay đang thấy (neo). Bỏ trống thì phần đầu. Ở `anchors`, gán từ ngoài **không** cuộn: dùng `goTo()` |
| `expanded` | `model` | `boolean` | `true` | Header nội dung mở (hai chiều). `false`: ẩn header, hiện dòng tóm tắt gọn |
| `pinned` | `model` | `boolean` | `false` | Ghim header: header và thanh dính cùng đứng yên khi cuộn. Bỏ qua khi header cao hơn sáu phần mười vùng cuộn |
| `collapsible` | `input` | `boolean` | `true` | Hiện nút thu gọn (chỉ khi có `[coreObjectPageHeader]`) |
| `pinnable` | `input` | `boolean` | `true` | Hiện nút ghim |
| `texts` | `input` | `Partial<ObjectPageTexts>` | `{}` | Ghi đè tên thanh neo, tên ba nút (thu gọn, mở rộng, ghim) cho **một** thể hiện; chuỗi vắng lấy từ khoá dịch |
| `goTo(id, options?)` | method | `(id: string, options?: { focus?: boolean }) => void` | — | Neo: cuộn tới phần (tiêu đề ngay dưới thanh dính), mặc định đưa focus lên tiêu đề. Tab: chọn tab đó |
| Nội dung | content projection | `[coreObjectPageHeader]`, `[coreObjectPageSummary]`, `core-object-page-section`, `[coreObjectPageFooter]` | — | Header nội dung; dòng tóm tắt gọn (không focus được); các phần theo thứ tự; thanh chân dính đáy — **chỉ dựng khi có** khe này |

Output là ba `model()` — `sectionChange`, `expandedChange`, `pinnedChange` — không `output()` riêng. Kiểu cùng thư mục: `ObjectPageNavigation`, `ObjectPageHeaderState`, `ObjectPageTexts`.

### `core-object-page-section` — `CoreObjectPageSection`

| Tên | Chiều | Kiểu | Mặc định | Ghi chú |
| --- | --- | --- | --- | --- |
| `id` | `input.required` | `string` | Không có mặc định — bắt buộc | Đích neo và liên kết sâu `#id`; `id` của `<section>` render ra |
| `title` | `input.required` | `string` | Không có mặc định — bắt buộc | Tiêu đề `<h2>` và nhãn neo/tab. Chuỗi đã dịch |
| `count` | `input` | `number \| string \| undefined` | `undefined` | Số đếm trên tab (chỉ `tabs`), cho số cần chú ý |
| `busy` | `input` | `boolean` | `false` | `aria-busy`; nội dung chờ do nơi dùng đặt |
| Nội dung | content projection | mặc định, `[coreSectionActions]` | — | Thân phần; hành động cùng hàng tiêu đề, cuối hàng ("Sửa" của sửa một phần, "Xem tất cả (24)") |

### `core-object-page-subsection` — `CoreObjectPageSubsection`

| Tên | Chiều | Kiểu | Mặc định | Ghi chú |
| --- | --- | --- | --- | --- |
| `title` | `input` | `string \| undefined` | `undefined` | Tiêu đề `<h3>`; bỏ trống khi phần chỉ có một khối |
| Nội dung | content projection | mặc định, `[coreSubsectionActions]` | — | Thân khối; hành động cùng hàng tiêu đề |

**Chế độ sửa từng phần không có API riêng:** nơi dùng đặt nút vào `[coreSectionActions]` và tự đổi nội dung phần. Thanh chân (`[coreObjectPageFooter]`) ở chế độ sửa: bên trái chỉ báo ("Bản nháp · đã lưu lúc 14:32", số lỗi), bên phải "Huỷ" rồi "Lưu" — nút chính ở cuối. [`ActionBar.md`](./ActionBar.md) đặt vào khe này khi có.

Component **dumb** ([`../COMPONENTS.md`](../COMPONENTS.md) §5): không biết đối tượng nào, không gọi HTTP. Tiêu đề trang (tên hay mã đối tượng; chế độ tạo "<Đối tượng> mới" cho tới khi có tên) **không** nằm ở đây — `PageHeader` giữ.

### Khoá i18n

Khoá nằm dưới `chung.trangDoiTuong`; có ở `src/FE/public/i18n/vi.json`, chuỗi `"tenThanhNeo": "Các phần của trang"`.

| Khoá | Câu | Dùng ở |
| --- | --- | --- |
| `chung.trangDoiTuong.tenThanhNeo` | Các phần của trang | `aria-label` thanh neo hay `tablist` |
| `chung.trangDoiTuong.thuGon` · `moRong` | Thu gọn phần tóm tắt · Mở rộng phần tóm tắt | Tên và tooltip nút thu gọn / mở rộng |
| `chung.trangDoiTuong.ghim` | Ghim phần tóm tắt | Tên và tooltip nút ghim |

Tiêu đề phần là **danh từ ngắn, chữ thường sau chữ đầu**: "Thông tin chung", "Công việc", "Hợp đồng", "Lịch sử"; không lặp tiêu đề phần ở khối con duy nhất; bảng duy nhất trong phần mang tên phần. Header nội dung chỉ chứa thông tin thiết yếu để đặt ngữ cảnh; phần còn lại vào "Thông tin chung"; không lặp tiêu đề trang.

### Harness

**Không có harness ở mã** (`grep -rln ObjectPageHarness src/FE/src/app` không in tệp nào, đọc mã 2026-11-13).

**Nợ — `test-engineer` quyết cần hay không, `frontend-expert` dựng:** `ObjectPageHarness` (`core-object-page`) khi ca màn cần — liệt kê phần (id, tiêu đề, đang thấy hay đang chọn), phần hiện hành, đi tới một phần, trạng thái đầu trang, thu gọn và mở rộng, ghim, có thanh chân hay không.

## Ngoại lệ so với nguồn hình thức

Không có hàng đã chốt. HIG không có trang cho một khuôn trang đối tượng; chuẩn đo duy nhất là `tab-views` cho chế độ `tabs`, đã dịch ([`../DESIGN.md`](../DESIGN.md) §1.2, hàng 57, 58). Hình thức còn lại dựng từ token và quy tắc hình khối §5.1.

- **Theo bảng dịch:** mỗi panel tự đủ, control trong một phần chỉ tác động phần đó (hàng 58 — *Do / Don't*); nhãn tab là danh từ qua khoá dịch (hàng 58, 73); hành động kết thúc ở thanh chân dính theo thứ tự [Huỷ][chính] (hàng 35, 39).
- **Điểm va chưa chốt, chờ người dùng — không phải ngoại lệ đã duyệt:**
  - Số phần ở chế độ `tabs`: `tab-views` khuyên không quá sáu tab; spec cho hai tới bảy phần như [`Tabs.md`](./Tabs.md) ([`../DESIGN.md`](../DESIGN.md) §10 câu 6).
  - Thanh chân dính mang hành động kết thúc, cùng điểm va với [`ActionBar.md`](./ActionBar.md): `windows`, `layout` — macOS khuyên tránh hành động quan trọng ở thanh đáy ([`../DESIGN.md`](../DESIGN.md) hàng 20, §10 câu 4). Câu 4 ở đó nêu `ActionBar`; câu trả lời nên nêu rõ phủ cả thanh chân của khuôn này — `Cần chốt` 2.
  - Hình tab ở chế độ `tabs`: đổi sang hình `Tabs` — đường trượt cộng núm (hàng 57); thanh neo của chế độ `anchors` giữ vạch dưới vì là mục lục, không là `tablist` — mặc định theo đề xuất, `Cần chốt` 3.

## Ổn định bố cục, hiệu năng

- **Bố cục:** `busy` chỉ đặt `aria-busy`, không đổi cỡ phần; hộp header rỗng không vẽ; thanh chân chỉ dựng khi có khe nên không có thanh chân lúc tải rồi hiện sau; dòng tóm tắt gọn giữ chỗ cố định nên thanh dính không đổi chiều cao khi header khuất. Mã hôm nay chưa đạt ý cuối ([`../DESIGN.md`](../DESIGN.md) §9.1): `block-size` của dòng tóm tắt đổi từ 0 lên `auto` — bảng đầu tệp.
- **Hiệu năng:** theo [ADR-0146](../../adr/0146-ngan-sach-hieu-nang-fe-co-trang-toi-da-100-dom-luoi-3000-do-cpu-4x-tren-may-dev-cam-backdrop-filter-bong-hai-lop.md): một bóng duy nhất `--core-elevation-card` ở thanh chân; không `backdrop-filter`; không hoạt ảnh đổi chiều cao; ở chế độ tab phần chỉ dựng khi mở lần đầu.

## Do / Don't

- ✅ Đặt tiêu đề, đường dẫn, nhãn trạng thái, hành động không kết thúc (Sửa, ⋯) ở `PageHeader`; khuôn chỉ gánh phần còn lại.
- ✅ Header nội dung ngắn: một ảnh, tối đa năm cặp nhãn–giá trị, một nhãn trạng thái.
- ✅ Dùng `navigation="anchors"` làm mặc định; chuyển sang `tabs` khi mỗi phần nặng.
- ✅ Truyền `id` ổn định cho mỗi phần — liên kết sâu `#id` dựa vào nó.
- ✅ Chế độ sửa: thanh chân có "Huỷ" rồi "Lưu", nút chính ở cuối.
- ❌ Không lặp tiêu đề trang ở header nội dung.
- ❌ Không đặt control nhập liệu trong header nội dung.
- ❌ Không dùng `<a href="#id">` cho thanh neo.
- ❌ Không dùng `role="tablist"` cho thanh neo ở chế độ cuộn liền.
- ❌ Không hoạt ảnh đổi chiều cao header; không `z-index` bằng số.

## Cần chốt

| # | Câu hỏi | Ai trả lời được |
| --- | --- | --- |
| 1 | Việc còn mở của khuôn: neo tràn dồn vào menu "Xem thêm" khi hơn bảy phần (hôm nay cuộn ngang); neo cho khối con; ca e2e cho thanh dính, focus không bị che — jsdom không có bố cục nên unit test không phủ | `test-engineer` — màn dùng đã có (chi tiết người dùng) |
| 2 | Thanh chân dính của khuôn mang hành động kết thúc như `ActionBar`; `windows`, `layout` — macOS khuyên tránh hành động quan trọng ở thanh đáy. [`../DESIGN.md`](../DESIGN.md) §10 câu 4 chỉ nêu `ActionBar`. Đề xuất: gộp một câu trả lời cho cả hai — giữ, vì trên web khung nhìn là cửa sổ và thanh dính luôn thấy **Trạng thái 2026-11-16: mặc định theo đề xuất (giữ thanh dính đáy, gộp một câu trả lời với `ActionBar`), người dùng chưa duyệt riêng** — chưa là quyết định cuối. | Người dùng |
| 3 | Chế độ `tabs`: vạch dưới của neo đang chọn hay hình `Tabs` (đường trượt cộng núm, hàng 57)? Chế độ `anchors` là mục lục trong trang, không phải tab, nên vạch dưới giữ. Đề xuất: chế độ `tabs` theo hình `Tabs`, dùng token ngữ nghĩa `--core-color-bg-track`, `--core-color-bg-thumb` — đổi hình là đổi bảng *Token dùng* **Trạng thái 2026-11-17: mặc định theo đề xuất, đã ghi vào thân spec (mục *Biến thể*, *Trạng thái*, *Token dùng*): chế độ `tabs` theo hình `Tabs`, chế độ `anchors` giữ vạch dưới; người dùng chưa duyệt riêng** — chưa là quyết định cuối. | Người dùng |
| 4 | Viền phần: mỗi phần và header nội dung có viền `--core-object-page-border` cộng bo, trong khi [`Card.md`](./Card.md) và khung [`DataGrid.md`](./DataGrid.md) tách bề mặt **chỉ bằng bóng** `--core-elevation-card` — một trang chi tiết đặt phần cạnh thẻ sẽ có hai cách tách bề mặt. Đề xuất: phần theo `Card` — bóng `--core-elevation-card`, không viền (theme tối giữ viền sáng mảnh theo [`../DESIGN.md`](../DESIGN.md) §8 điểm 4) | Người dùng |

## Danh sách hành vi của bản cũ

[ADR-0131](../../adr/0131-thay-primeng-bang-component-tu-so-huu-theo-nxt-design-go-primeng-trong-lo-dau-roi-thay-tai-cho-trong-shared-components.md) quyết định 17. **Không áp dụng:** cột *thay cho* của hàng `object-page` là `—`, không component cũ nào bị xoá. Đọc 2026-11-10: dưới `src/FE/src/app` không có mã, unit test, hay nơi dùng nào của một khuôn trang nhiều phần với thanh neo, header co lại hay thanh chân dính. Các trang chi tiết hôm nay (`chi-tiet-nguoi-dung.page.html`, `ho-so.page.html` — chuỗi `core-page-header`, `core-card`) dựng bằng `PageHeader` và `Card`; chúng chuyển sang `ObjectPage` — nếu chuyển — ở lượt màn pha 6 theo spec màn, kèm danh sách hành vi **của màn đó**. Spec này không đổi hành vi của màn nào.

## Lịch sử quyết định

| Ngày | Giá trị cũ → giá trị mới | Vì sao |
| --- | --- | --- |
| 2026-11-17 | Hình neo không khai, chế độ `tabs` vẽ cùng vạch dưới → khai rõ: `anchors` vạch dưới (mục lục), `tabs` hình `Tabs` — đường trượt `--core-color-bg-track`, núm `--core-color-bg-thumb`; thêm `Cần chốt` 4 (viền phần ↔ thẻ chỉ bóng) | Kiểm HIG-web 2026-11-16: hai hình tab trong một hệ (bảng dịch hàng 57). Mặc định theo đề xuất `Cần chốt` 3, người dùng chưa duyệt riêng |
| 2026-11-16 | Dòng *Mốc nguồn* "tự dựng, bản xem trước không có mẫu" → HIG, suy diễn từ `tab-views`, `layout`, `windows`; bảng ngoại lệ "Không có" → "Không có hàng đã chốt" kèm ba điểm va chưa chốt (số tab, thanh chân dính, hình tab). Giá trị, hành vi không đổi | ADR-0153 quyết định 11, 12; [`../DESIGN.md`](../DESIGN.md) §10 câu 4, 6 |
| 2026-11-13 | Chữ neo viết hoa, vòng focus vẽ trong, bóng chân `--core-elevation-raised`, chiều cao neo `--core-size-control-lg` → chữ neo giữ hoa thường, bóng focus, bóng `--core-elevation-card`, chiều cao `--core-size-control-md`; bảng ngoại lệ một bảng | ADR-0143: nguồn hình thức là ngôn ngữ iOS đơn giản; token theo `../DESIGN.md` §12.5 |
| 2026-11-12 | Tên lớp `ObjectPageComponent`, `ObjectPageSectionComponent`, `ObjectPageSubsectionComponent` → `CoreObjectPage`, `CoreObjectPageSection`, `CoreObjectPageSubsection`; `pinnable` mặc định `true` | Tên theo tệp sinh đổi tiền tố (ADR-0139 quyết định 8); phiên chính chốt theo uỷ quyền 2026-11-12 |
| 2026-11-12 | "Tiêu đề phần có `scroll-margin-block-start`" → phần **và** tiêu đề phần, giá trị là chiều cao thứ đang dính phía trên do component đo; `ObjectPageHarness` ghi là nợ | Giữ hành vi đã ghim (WCAG 2.2 SC 2.4.11); phiên chính chốt theo uỷ quyền 2026-11-12 |
| 2026-11-11 | Đang tải: khung giữ chỗ → lớp phủ bận trễ 1000 ms; form dài từ ngăn kéo sang trang ở chế độ sửa | Lô 0b (ADR-0140) |
