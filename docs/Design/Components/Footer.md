---
kind: luat
scope: core
verified: chua-doi-chieu
---

# Footer

🚧 **ĐÃ CHỐT — ĐANG THI CÔNG.** Mã đã viết lại (đọc 2026-11-10) cho khung đăng nhập và khe chân của khung ứng dụng, và viết lại hình thức ở lô khung của đợt đổi giao diện (đọc 2026-11-16) ([ADR-0131](../../adr/0131-thay-primeng-bang-component-tu-so-huu-theo-nxt-design-go-primeng-trong-lo-dau-roi-thay-tai-cho-trong-shared-components.md) quyết định 12, pha 4); hình thức viết lại theo [ADR-0143](../../adr/0143-nguon-hinh-thuc-ios-don-gian-tu-dung-tren-token-va-cdk-bo-fiori-nxt-ha-co-tep-sinh-go-cong-cu-chep-mat-do-gon-menu-thu-hep.md) và bảng token của [`../DESIGN.md`](../DESIGN.md). Bảng dưới khai phần đã về và phần còn nợ. Mục không có tên trong bảng thì chưa ai đối chiếu. Hai hàng *Thẻ gốc*, *Phiên bản* là hàng của lượt khung ứng dụng, chưa đọc lại; hàng *API*, *Icon liên kết ngoài*, *Vị trí trong khung ứng dụng* đọc lại theo mã lô 2 ngày 2026-11-12. Nhãn còn `🚧` vì chưa ai mở tệp này ra đối chiếu trọn từng mục với mã; hàng *Hình thức* và *Chân dải* đọc lại ngày 2026-11-16.

| Mục trong spec | Có thật hôm nay | Còn nợ |
| --- | --- | --- |
| API | `src/FE/src/app/shared/components/footer/footer.component.ts`, chuỗi `export class CoreFooter`, chuỗi `readonly variant = input<'full' \| 'compact' \| 'auth' \| 'sidebar'>('full');`, chuỗi `export interface FooterLink`; không có output (đọc mã 2026-11-12) | — |
| Liên kết nội bộ không mang `target`, `rel` | `footer/footer.component.html`, chuỗi `[attr.target]="l.external ? '_blank' : null"`, chuỗi `[attr.rel]="l.external ? 'noopener' : null"`; ca ghim `footer/footer.component.spec.ts`, chuỗi `liên kết nội bộ không mang thuộc tính target lẫn rel` | — |
| Icon liên kết ngoài | `footer/footer.component.html`, chuỗi `<core-icon name="popup-window" />` — tên ổn định của `CoreIcon` ([`../Icons.md`](../Icons.md) §5); ca ghim `footer/footer.giu-hanh-vi-icon.spec.ts`, ca `chỉ liên kết ngoài mới có icon: số liên kết có icon bằng số liên kết external` (đọc mã 2026-11-12) | — |
| Thẻ gốc | `footer/footer.component.html`, chuỗi `<footer` ở mọi biến thể | Giữ `<footer>` ở mọi biến thể; ở `sidebar` nó đứng ngoài `<nav>` của [`AppShell.md`](./AppShell.md) nên giữ `contentinfo` — mục *Accessibility*, dòng *Vai trò ARIA* |
| Phiên bản | `platform/shell/shell.component.html`, chuỗi `chung.chanTrang.phienBan`; `core/config/phien-ban.ts`, chuỗi `maCommitNgan`; `footer.component.html`, chuỗi `aria-hidden="true"` ở dấu `·` | Giữ nguyên — mục *Phiên bản hiển thị* |
| Vị trí trong khung ứng dụng | `platform/shell/shell.component.html`, chuỗi `coreSidenavFooter` trên `<core-footer`, kèm `variant="sidebar"` (đọc mã 2026-11-12) — khe `[coreSidenavFooter]` của `core-sidenav` | — |
| Hình thức theo token mặc định, trạng thái, vùng bấm | `footer/footer.component.scss`, chuỗi `tp.$text`, chuỗi `outline: var(--core-focus-ring-width) solid var(--core-focus-ring-color);`, chuỗi `min-block-size: tp.$link-min-size;`; tệp không còn `transition` và `outline-offset` (`grep -c transition` và `grep -c outline-offset` in `0`); `footer/_token.scss`, chuỗi `$link-min-size: var(--core-footer-link-min-size,`, chuỗi `caption-sm` (cỡ chữ `--core-typography-caption-sm-size`) | — |
| Chân dải: vạch hairline và đệm | `src/FE/src/app/shared/components/app-shell/sidenav.component.scss`, chuỗi `.core-sidenav__chan {`, chuỗi `border-block-start: var(--core-border-width-default) solid tp.$sidenav-border;`; `src/FE/src/app/shared/components/app-shell/sidenav.component.html`, chuỗi `<ng-content select="[coreSidenavFooter]" />` | Vạch và đệm do **dải** vẽ, màu vạch là `--core-sidenav-border`; `Cần chốt` 2 nêu `--core-footer-border` — khác tên token, cùng bậc ngữ nghĩa mặc định: `Cần chốt` 4 |
| Vị trí trong khung xác thực | `src/FE/src/app/platform/xac-thuc/pages/dang-nhap/dang-nhap.page.html`, chuỗi `coreAuthFooter` | — |
| Bộ Pastel — chân dải thành hộp trên cột tối (mục *Biến thể*, hàng `sidebar`; [ADR-0170](../../adr/0170-nhanh-du-an-thay-navy-dong-bang-bo-pastel-hai-che-do-nen-chu-trang-6e4efb-nen-trang-co-trang-tri-thanh-ben-chuyen-sac-vien-thuoc-component-giu-api.md)) | **Có** (đọc mã 2026-11-23): `footer/footer.component.scss`, khối `.footer--sidebar {` mang `border: var(--core-border-width-default) solid tp.$sidebar-border;`, `border-radius: tp.$sidebar-radius;`, `background: tp.$sidebar-bg;`, `color: tp.$sidebar-text;`; token `footer/_token.scss`, chuỗi `$sidebar-bg: var(--core-footer-sidebar-bg, var(--core-color-bg-sidebar-footer));`, chuỗi `$sidebar-radius: var(--core-footer-sidebar-radius, var(--core-radius-control));` | Không còn nợ ở ca kiểm: `footer.component.spec.ts`, ca `sidebar không vẽ vạch trên riêng — viền quanh hộp thay nó` đo đủ bốn cạnh (xanh 2026-11-23); chưa xem bằng mắt |
| Nhãn nói rõ liên kết ngoài mở tab mới (§Accessibility, dòng *Liên kết*) | `FooterLink` chỉ có `label`, `href`, `external` và API giữ nguyên, nên `Footer` không tự thêm chữ; nơi gọi tự đặt vào `label` đã dịch. Không màn Core nào truyền liên kết ngoài hôm nay | Quyết định: thêm trường hay khoá dịch vào `FooterLink`, hay để nơi gọi lo |

**Nền:** tự dựng, không bọc thư viện — theo [`../COMPONENTS.md`](../COMPONENTS.md) §4, đây là component thuần trình bày: vài dòng chữ và vài liên kết, không có hành vi nào để đi mượn. Thư mục `src/FE/src/app/shared/components/footer/`.

**Mốc nguồn:** HIG `sidebars` (đọc 2026-11-16) cho biến thể `sidebar`; ba biến thể còn lại (`full`, `compact`, `auth`): HIG không có trang tương ứng — suy diễn từ `layout`; giá trị: bản xem trước đã duyệt 2026-11-13, khối "Khung: thanh trên + menu bên" (chân menu bên — biến thể `sidebar`; ba biến thể còn lại tự dựng); token: `--core-footer-*`.

---

## Mục đích

Đóng cuối một khung bằng thông tin nhận dạng bản dựng: bản quyền, phiên bản, và một nhóm nhỏ liên kết phụ.

## Khi nào dùng / khi nào KHÔNG dùng

| Dùng | Không dùng |
| --- | --- |
| Khe chân `[coreSidenavFooter]` của thanh điều hướng bên trong [`AppShell.md`](./AppShell.md) — biến thể `sidebar` | 🛑 Điều hướng chính của ứng dụng → mục của thanh điều hướng bên `AppShell`. `Footer` không phải chỗ để chứa menu |
| Đáy cột form của khung xác thực — biến thể `auth` ([`AuthCard.md`](./AuthCard.md), khe `[coreAuthFooter]`) | 🛑 Hành động của người dùng đang đăng nhập (đăng xuất, đổi mật khẩu) → menu tài khoản trên thanh trên của `AppShell` |
| Ghi số phiên bản để người dùng đọc khi báo lỗi; liên kết phụ: điều khoản, trợ giúp, liên hệ | 🛑 Hành động của một biểu mẫu (Lưu, Huỷ) → chân [`Dialog.md`](./Dialog.md) hoặc [`ActionBar.md`](./ActionBar.md) ở màn sửa/tạo; 🛑 thông báo cần đọc ngay → [`Alert.md`](./Alert.md); 🛑 cuối vùng nội dung của khung ứng dụng — xem dưới |

**Quyết định: trong khung ứng dụng, `Footer` nằm ở khe chân của thanh điều hướng bên, không ở cuối vùng nội dung.** Khung cao đúng khung nhìn và màn chính của Core — màn danh sách — lấp đúng chiều cao còn lại của vùng nội dung, chỉ thân bảng cuộn ([`../Templates/ListScreen.md`](../Templates/ListScreen.md) §4). Đặt `Footer` cuối vùng nội dung ở bố cục đó chỉ có hai kết cục, cả hai đều tệ: hoặc nó ăn vĩnh viễn một dải chiều cao của bảng để hiện một dòng bản quyền người dùng đọc đúng một lần, hoặc nó đẩy vùng nội dung thành vùng cuộn thứ hai ngay ở màn danh sách. Khe chân của thanh điều hướng thì có sẵn chỗ trống dọc bên dưới cây menu: chân trang luôn thấy, không lấy chiều cao nào của nội dung.

Cái giá, nói thẳng: dải điều hướng hẹp, nên bản quyền và phiên bản xếp thành hai dòng; ở dạng thanh icon thì chân trang không vẽ (§Responsive). Đây vẫn **không** phải `position: fixed` — `Footer` đứng ở đáy cột điều hướng nhờ bố cục của chính cột đó.

Khung xác thực không có thanh điều hướng, nên giữ cách riêng của nó: `Footer` `auth` ở đáy cột form, thuộc luồng cuộn — [`AuthCard.md`](./AuthCard.md) §Responsive.

## Biến thể

| Biến thể | Chứa gì | Dùng khi |
| --- | --- | --- |
| `full` | Bản quyền + phiên bản + nhóm liên kết phụ, một hàng, vạch trên | **Mặc định của API.** Hôm nay không màn Core nào dùng — §Cần chốt 1 |
| `compact` | Bản quyền + phiên bản, không có liên kết, vạch trên | Trang có nội dung dài, không muốn thêm nhiễu ở cuối. Hôm nay không màn Core nào dùng |
| `auth` | Cùng nội dung `compact` nhưng căn giữa ở mọi bề rộng, **không vạch**, nền trong suốt | Đáy cột form của khung xác thực — [`AuthCard.md`](./AuthCard.md) §Responsive |
| `sidebar` | Bản quyền + phiên bản **xếp hai dòng**, căn trái, không dấu `·` ngăn, không liên kết, **không đệm và không vạch riêng**. 🚧 Bộ Pastel ([ADR-0170](../../adr/0170-nhanh-du-an-thay-navy-dong-bang-bo-pastel-hai-che-do-nen-chu-trang-6e4efb-nen-trang-co-trang-tri-thanh-ben-chuyen-sac-vien-thuoc-component-giu-api.md), chỉ trên nhánh dự án): chân dải thành **một hộp** trên cột tối của dải — nền trong mờ `--core-footer-sidebar-bg` → `--core-color-bg-sidebar-footer` (không `backdrop-filter`), viền quanh `--core-border-width-default` màu `--core-footer-sidebar-border` → `--core-color-border-sidebar`, bo `--core-footer-sidebar-radius` → `--core-radius-control`, cả hai dòng chữ `--core-footer-sidebar-text` → `--core-color-text-on-sidebar` (chữ phụ trên khối này không đạt 4,5:1 — [`../DESIGN.md`](../DESIGN.md) §12.3, hàng `--core-color-text-on-sidebar-subtle`); hộp nằm trong đệm của dải, không chạm mép; vạch trên của chân dải bỏ — viền hộp thay nó | Khe `[coreSidenavFooter]` của `AppShell`. Khe chân của `AppShell` đã vẽ đệm và vạch trên của nó, nên `Footer` tự vẽ thêm sẽ thành hai vạch chồng nhau — §Cần chốt 2 |

## Kích thước

| Cỡ | Đệm dọc | Đệm ngang | Cỡ chữ | Dùng khi |
| --- | --- | --- | --- | --- |
| `md` | `--core-footer-padding-block-md` | `--core-footer-padding-inline-md` | `--core-footer-font` | **Mặc định.** `full`, `compact` |
| `sm` | `--core-footer-padding-block-sm` | `--core-footer-padding-inline-sm` | `--core-footer-font` | Biến thể `auth`; trang trong `Dialog` |

Cỡ chữ `--core-footer-font` (mặc định `--core-typography-caption-sm-size`, `--core-typography-caption-sm-weight`) **không đổi giữa hai cỡ**: đó là bậc nhỏ nhất của thang ([`../DESIGN.md`](../DESIGN.md) §12.3), và thang đó cấm đẻ bậc mới; hai cỡ chỉ khác nhau ở đệm. Biến thể `sidebar` không có đệm riêng nên bỏ qua `size`. Chân dải của bản xem trước chữ gần bậc này nhất (người dùng chốt 2026-11-13).

## Trạng thái

| Trạng thái | Xử lý | Áp dụng |
| --- | --- | --- |
| `default` | Chữ `--core-footer-text`, kiểu `--core-footer-font`; vạch trên `--core-footer-border` dày `--core-border-width-default` với `full`, `compact` khi `showDivider` bật. Nền **trong suốt**, lấy nền của vùng chứa | Có |
| `hover` | Chỉ áp cho **liên kết** bên trong: chữ `--core-footer-link-text-hover`, gạch chân hiện. Bọc trong `@media (hover: hover)`. Bản thân dải không có hover | Có |
| `focus-visible` | Liên kết nhận vòng `--core-focus-ring-width` màu `--core-focus-ring-color` quanh phần tử ([`../DESIGN.md`](../DESIGN.md) §2). Dải không nhận focus | Có |
| `active` | Liên kết đang nhấn: chữ `--core-footer-link-text-active`. Không dịch chuyển vị trí — chữ nhỏ mà nhảy 1px trông như lỗi render | Có |
| `disabled` | **Không áp dụng.** `Footer` không chứa control có thể vô hiệu hoá. Một liên kết tạm thời không dùng được thì bỏ hẳn khỏi danh sách, đừng để nó xám ở đó | — |
| `loading` | **Không áp dụng.** Toàn bộ nội dung là hằng số của bản dựng, không đến từ một lần gọi API nào | — |
| `error` | **Không áp dụng.** Không có thao tác nào ở đây để hỏng. Không có mã commit (bản chạy máy dev, bản dựng không qua CI) **không phải lỗi**: nơi gọi truyền `version = null` và phần phiên bản biến mất — §Phiên bản hiển thị | — |
| `empty` | Không truyền phiên bản lẫn liên kết → chỉ còn dòng bản quyền. Không truyền gì cả → **không render phần tử nào**, không để lại một dải trống mang vạch | Có |

Nền `Footer` **để trong suốt**: cột form của khung xác thực có nền `--core-auth-page-bg`, khe chân của `AppShell` có nền của thanh điều hướng. Cho nó một nền riêng sẽ tạo một khối bề mặt lơ lửng, đọc như một `Card` không có tiêu đề.

## Token dùng

| Nhóm | Token |
| --- | --- |
| Màu | `--core-footer-text` (mặc định `--core-color-text-subtle`), `--core-footer-border` (`--core-color-border-default`), `--core-footer-link-text`, `--core-footer-link-text-hover`, `--core-footer-link-text-active` |
| Màu, hình biến thể `sidebar` — 🚧 bộ Pastel (ADR-0170) | `--core-footer-sidebar-bg` (`--core-color-bg-sidebar-footer`), `--core-footer-sidebar-border` (`--core-color-border-sidebar`), `--core-footer-sidebar-text` (`--core-color-text-on-sidebar`), `--core-footer-sidebar-radius` (`--core-radius-control` — tên có ở mã, ghi vào spec 2026-11-23) |
| Chữ | `--core-footer-font` (`--core-typography-caption-sm-size`, `-weight`) |
| Khoảng cách, vùng bấm | `--core-footer-padding-block-md`, `--core-footer-padding-block-sm`, `--core-footer-padding-inline-md`, `--core-footer-padding-inline-sm`, `--core-footer-gap`, `--core-footer-links-gap`, `--core-footer-link-min-size` |
| Đọc thẳng token ngữ nghĩa | `--core-border-width-default`, `--core-focus-ring-width`, `--core-focus-ring-color`, `--core-size-icon-sm` |

Token tầng component `--core-footer-*` đọc kèm mặc định ở `footer/_token.scss` ([`../DESIGN.md`](../DESIGN.md) §6.5); token chưa nêu mặc định ở bảng giữ giá trị của mã hôm nay. Tương phản: chữ dải trên nền menu bên đạt cặp `text-subtle` / `sidebar` ở [`../DESIGN.md`](../DESIGN.md) §12.6; liên kết khi hover đạt cặp `text-link` / `bg-surface`.

## Responsive

| Ngưỡng | Hành vi |
| --- | --- |
| ≥ `$bp-md` | `full`, `compact`: một hàng — bản quyền và phiên bản bên trái, nhóm liên kết bên phải; đệm ngang theo cỡ |
| < `$bp-md` | `full`, `compact`: xếp dọc, căn trái — bản quyền, rồi phiên bản, rồi liên kết |
| < `$bp-xs` | `full`: nhóm liên kết xuống dòng tự do, khe dọc `--core-footer-gap`; vùng bấm mỗi liên kết nới bằng `padding` tới `--core-footer-link-min-size` |

**Biến thể `auth` không đổi theo điểm ngắt**: ở mọi bề rộng nó giữ một hàng **căn giữa** — bản quyền rồi phiên bản, ngăn bằng dấu `·` — và chỉ xuống dòng khi hết chỗ, vẫn căn giữa. Không xếp dọc theo ngưỡng, không căn trái. Vì sao: chân trang nằm dưới khối form cũng căn giữa trong cùng cột ([`AuthCard.md`](./AuthCard.md)); đổi sang căn trái ở màn hẹp làm nó lệch trục, trong khi nội dung chỉ một dòng ngắn và không có nhóm liên kết nào cần xếp lại.

Biến thể `sidebar` đi theo dạng của thanh điều hướng `AppShell`, không theo điểm ngắt của riêng nó:

| Dạng thanh điều hướng | Biến thể `sidebar` |
| --- | --- |
| Đầy đủ | Hiện ở khe chân, dưới cây menu; cây menu dài thì cuộn bên trên, chân trang đứng yên |
| Thanh icon | **Không vẽ** — thanh icon không đủ chỗ cho chữ; `AppShell` ẩn khe chân ở dạng này ([`AppShell.md`](./AppShell.md), bảng *Danh sách hành vi*, hàng 12). Người dùng mở rộng thanh để đọc phiên bản |
| Dải phủ (dưới 600px) | Cuối dải phủ, dưới cây — [`AppShell.md`](./AppShell.md) §Biến thể |

`Footer` có mặt ở **mọi** trang trong khung ứng dụng, kể cả màn bảng chiếm toàn màn hình: khung ở [`../Screens/00-khung-ung-dung.md`](../Screens/00-khung-ung-dung.md) đặt nó một lần, ở khe chân, cho mọi tuyến con.

## Phiên bản hiển thị

Số phiên bản ở chân trang là **mã commit của bản dựng**, do CI nhúng vào lúc build. Truy ngược được từ lời báo lỗi của người dùng về đúng commit.

| Khoản | Quy định |
| --- | --- |
| Nguồn | Mã commit đầy đủ nhúng lúc build — cơ chế nhúng là việc thi công của `frontend-expert`, spec chỉ ràng giá trị. Là hằng số của bản dựng: không gọi API, không đọc lúc chạy |
| Cắt | 7 ký tự đầu của mã. Nơi gọi cắt, `Footer` không cắt |
| Câu hiển thị | `Phiên bản {{ma}}` — khoá `chung.chanTrang.phienBan`, tham số `ma`. Mã là dữ liệu, không nhúng vào chuỗi dịch (cùng cách với năm bản quyền) |
| Chỗ đặt | Cùng dải với bản quyền, **đứng sau bản quyền**, ngăn bằng dấu `·` trang trí (`aria-hidden="true"`); riêng biến thể `sidebar` thì phiên bản là **dòng thứ hai**, không có dấu `·`. Khung ứng dụng (`sidebar`) và khung xác thực (`auth`) đều hiện — cả hai nơi gọi truyền `version` |
| Kiểu chữ | Như dòng bản quyền (`--core-footer-font`, `--core-footer-text`). Mã là chuỗi cho người đọc đọc ra miệng khi báo lỗi: không đổi hoa/thường, không biến thành liên kết |
| **Không có mã commit** | **Ẩn hẳn phần phiên bản**, cả dấu `·` ngăn. Không chữ giữ chỗ ("dev", "không rõ", "unknown"): một chữ giữ chỗ trông như một số phiên bản thật và bị báo lỗi kèm theo |

Chọn "ẩn" thay vì chữ giữ chỗ vì `version = null` đã là hợp đồng có sẵn của component (§API dự kiến) — không thêm nhánh hiển thị nào cho `Footer`.

## Accessibility

| Khoản | Yêu cầu |
| --- | --- |
| Thẻ | `<footer>` thật ở mọi biến thể |
| Vai trò ARIA | `contentinfo` — có sẵn khi `<footer>` không nằm trong `<main>`, `<section>`, `<aside>`, `<nav>`. 🛑 **Bẫy:** đặt `<footer>` **bên trong** một vùng như thế sẽ **mất** vai trò, và người dùng trình đọc màn hình mất một điểm nhảy landmark. Ở khung xác thực `Footer` đứng ngoài `<main>` nên giữ được ([`AuthCard.md`](./AuthCard.md) §Accessibility). Biến thể `sidebar` đứng ở khe `[coreSidenavFooter]`, mà `AppShell` đặt **ngoài** `<nav>` của dải ([`AppShell.md`](./AppShell.md) §Accessibility, dòng `<nav>`) nên giữ được |
| Số lượng | Chỉ **một** landmark `contentinfo` trên một trang |
| Liên kết | `<a>` thật với `href` hoặc `routerLink`. Liên kết **ra ngoài** mang `target="_blank"`, `rel="noopener"`, icon `popup-window` trang trí và nhãn nói rõ là mở tab mới. Liên kết **nội bộ không mang** thuộc tính `target` lẫn `rel`: `getAttribute('target')` và `getAttribute('rel')` trả `null`, không bao giờ là chuỗi `"null"`. Nguyên nhân cần ghi: `target` và `rel` là thuộc tính DOM, ràng buộc giá trị `null` vào chúng sinh chuỗi `"null"`; nơi dựng ràng buộc bằng thuộc tính (`attr.`) để `null` gỡ hẳn thuộc tính |
| Bàn phím | Nằm cuối thứ tự Tab tự nhiên của vùng chứa nó (cuối khung xác thực; cuối cây menu trong thanh điều hướng). Không đặt `tabindex` dương cho bất cứ thứ gì ở đây |
| Focus | Vòng focus của liên kết: mục tiêu ≥ 3:1 với nền ([`../DESIGN.md`](../DESIGN.md) §2; tỉ lệ ở §12.6) |
| Vùng bấm | Mỗi liên kết ≥ 24×24px, nới bằng `padding` dọc tới `--core-footer-link-min-size`. Tương phản chữ dải đạt AA dù chữ nhỏ |
| Chữ | Đi qua tầng i18n — [`../../RULES.md`](../../RULES.md) §7 F8. Năm bản quyền là dữ liệu, không nhúng vào chuỗi dịch |

**Vì sao bậc nhỏ nhất của thang được phép ở đây mà không được phép cho một câu:** bậc nhỏ nhất dành cho **nhãn ngắn** ([`../DESIGN.md`](../DESIGN.md) §12.3: chú thích nhỏ, ghi chú dưới hàng). Nội dung `Footer` đúng là nhãn ngắn — một dòng bản quyền, một chuỗi phiên bản, vài từ mỗi liên kết. Ngày `Footer` phải chứa một đoạn văn thì đoạn đó dùng `--core-typography-body-sm-size` trở lên, hoặc nó không thuộc về `Footer`.

## API dự kiến

Bảng checklist — [`../../wiki-core/fe/05-component-library.md`](../../wiki-core/fe/05-component-library.md) §6.1, luật F70:

| # | Mục | Có / không áp dụng | Tên input, output, slot, khoá dịch, token hoặc lý do |
| --- | --- | --- | --- |
| 1 | Bốn quy ước | Có | `variant`, `size`, `version`, `copyright`, `links`, `showDivider` là `input()` dạng hàm, mọi input có mặc định; tên trung tính nghiệp vụ |
| 2 | Điểm mở rộng | Không áp dụng | Không khai khe chiếu — nội dung đi qua `copyright`, `version`, `links` |
| 3 | `ControlValueAccessor` | Không áp dụng | Không phải control form |
| 4 | `input()`, `model()`, `output()` | Có | Chỉ `input()`; không `model()`, không `output()` — mọi thứ bấm được là điều hướng bằng `<a>` |
| 5 | Chuỗi qua khoá dịch | Có | `chung.chanTrang.banQuyen`, `chung.chanTrang.phienBan`; nhãn liên kết do nơi gọi truyền đã dịch |
| 6 | Token tầng component | Có | Bảng *Token dùng*: `--core-footer-*` kèm token ngữ nghĩa làm mặc định |
| 7 | Harness | Không áp dụng | Component thuần trình bày, spec không khai harness; không `*.harness.ts` dưới `footer/` (đọc mã 2026-11-13); ca kiểm đọc DOM ở `footer.component.spec.ts` |
| 8 | API công khai ổn định | Có | Đổi tên hay kiểu một input, kiểu `FooterLink`, hay khoá dịch là thay đổi phá vỡ: mục *Dự án phải làm gì* trong `CHANGELOG.md` ([`../../quy-uoc/repo-artifact.md`](../../quy-uoc/repo-artifact.md) §15.2) |

Bảng chi tiết:

| Tên | Chiều | Kiểu | Mặc định | Ghi chú |
| --- | --- | --- | --- | --- |
| `variant` | input | `'full' \| 'compact' \| 'auth' \| 'sidebar'` | `'full'` | `platform/shell` truyền `'sidebar'`; trang xác thực truyền `'auth'` |
| `size` | input | `'sm' \| 'md'` | `'md'` | Biến thể `auth` dùng `'sm'`; `sidebar` bỏ qua |
| `version` | input | `string \| null` | `null` | **Dòng phiên bản đã dịch và đã ghép sẵn ở nơi gọi**, nguồn là mã commit lúc build — định dạng ở §Phiên bản hiển thị. Thời điểm dựng không hiện ở đây — nó ở health check và log. `null` thì ẩn hẳn phần này |
| `copyright` | input | `string \| null` | `null` | Đã dịch và đã ghép năm ở nơi gọi |
| `links` | input | `ReadonlyArray<FooterLink>` | `[]` | Chỉ vẽ ở biến thể `full`. Chữ ký ở [`../../quy-uoc/fe-ui-conventions.md`](../../quy-uoc/fe-ui-conventions.md) §9 |
| `showDivider` | input | `boolean` | `true` | Chỉ có nghĩa với `full`, `compact`; `auth`, `sidebar` không vẽ vạch dù giá trị nào |

`Footer` là component **dumb** ([`../COMPONENTS.md`](../COMPONENTS.md) §5): nó **không** tự đọc phiên bản từ một service cấu hình. Component khung ở tầng nền tảng đọc phiên bản rồi truyền xuống. Nghe thừa một lớp, nhưng đó là thứ giữ cho `Footer` dựng được trong test chỉ bằng vài input, không cần mock cấu hình bản dựng.

`Footer` không có `output()` nào. Mọi thứ bấm được ở đây là điều hướng, và điều hướng đi bằng `<a>` chứ không bằng một sự kiện — cùng lý do đã ghi ở [`Button.md`](./Button.md).

**Khoá i18n.** Chữ của `Footer` đến từ nơi gọi, không từ chính nó: `chung.chanTrang.banQuyen` ("© {{nam}} {{tenHeThong}}"), `chung.chanTrang.phienBan` ("Phiên bản {{ma}}"); nhãn liên kết do nơi gọi truyền đã dịch.

## Hành vi giữ

[ADR-0131](../../adr/0131-thay-primeng-bang-component-tu-so-huu-theo-nxt-design-go-primeng-trong-lo-dau-roi-thay-tai-cho-trong-shared-components.md) quyết định 17. Mục *bỏ có chủ đích* ở đây thuộc giao diện và đã được người dùng duyệt theo dòng nhật ký 2026-11-10 ([`../../adr/nhat-ky-quyet-dinh.md`](../../adr/nhat-ky-quyet-dinh.md)), nên không mang tiền tố chờ duyệt.

Tệp ca ghim — khoá `T<n>`, đường dẫn tính từ `src/FE/src/app/`:

| Khoá | Tệp |
| --- | --- |
| T1 | `shared/components/footer/footer.component.spec.ts` |
| T2 | `shared/components/footer/footer.giu-hanh-vi-icon.spec.ts` |
| T3 | `platform/shell/shell.component.spec.ts` |

| # | Hành vi | Phân loại | Ca đang ghim |
| --- | --- | --- | --- |
| 1 | Có mã: phiên bản hiện sau bản quyền, ngăn bằng dấu `·` `aria-hidden` | **Giữ** | T1 «có mã: hiện sau bản quyền, ngăn bằng dấu · aria-hidden» |
| 2 | `version = null`: ẩn cả phần phiên bản lẫn dấu `·` | **Giữ** | T1 «version = null: ẩn cả phần phiên bản lẫn dấu ·» |
| 3 | Không có bản quyền, chỉ có phiên bản: không dấu `·` thừa | **Giữ** | T1 «không có bản quyền, chỉ có phiên bản: không có dấu · thừa» |
| 4 | Biến thể `sidebar`: hai dòng (bản quyền, phiên bản), không dấu `·` | **Giữ** | T1 «biến thể sidebar › hai dòng (bản quyền, phiên bản), không dấu ·» |
| 5 | Không truyền gì → không render phần tử nào, không dải trống mang vạch | **Giữ** | Chưa có ca |
| 6 | Chỉ liên kết ngoài mang icon; icon trang trí, không đổi tên liên kết; số liên kết có icon bằng số liên kết `external` | **Giữ**; icon `Icon` `popup-window` | T2 ba ca — khẳng định theo `aria-hidden`, không theo lớp icon |
| 7 | Liên kết ra ngoài: `target="_blank"` kèm `rel="noopener"` | **Giữ** | Chưa có ca |
| 8 | Liên kết nội bộ: không `target`, không `rel` | **Sửa lỗi** — mã hôm nay sinh `target="null"`, `rel="null"` | Chưa có ca; ca mới đọc `getAttribute('target')` và `getAttribute('rel')` bằng `null` cho liên kết nội bộ, và đủ hai thuộc tính cho liên kết ngoài |
| 9 | Phiên bản là mã commit 7 ký tự do nơi gọi truyền; không mã thì ẩn, không chữ giữ chỗ | **Giữ**; nơi gọi tự lo cắt và dịch | `src/FE/src/app/core/config/phien-ban.spec.ts` · T3 các ca truyền `version` |
| 10 | `Footer` ở đáy dải điều hướng, ngoài `<nav>`; không còn `Footer` sau `main` | **Giữ** — khe `[coreSidenavFooter]` của `AppShell` ngoài `<nav>`, `Footer` giữ `contentinfo` | T3 «Footer ở đáy Sidebar (biến thể sidebar, ngoài <nav>); không còn Footer sau main» — chỉ cách tìm dải đổi theo DOM của `AppShell` |
| 11 | `Footer` `auth` căn giữa ở mọi bề rộng, không vạch | **Giữ** | Chưa có ca; lưới đo khung xác thực |
| 12 | Vạch trên của `auth` tắt dù `showDivider` mặc định `true` | **Giữ**, đóng luôn lỗi mã hôm nay (`.footer--auth` không đụng `border-top`, nên vạch hiện trừ khi nơi gọi tự truyền `showDivider = false`) | Chưa có ca |
| 13 | Đệm hai cỡ, vạch trên của `full`, `compact` theo spec cũ | **Bỏ có chủ đích** — đệm, màu, kiểu chữ đổi sang token `--core-footer-*`; số đo đổi theo spec này | Chưa có ca đo đệm |

## Ngoại lệ so với nguồn hình thức

Không có. Chuẩn đo là `sidebars` đã dịch ([`../DESIGN.md`](../DESIGN.md) §1.2).

- **Theo bảng dịch:** `sidebars` và `layout` (macOS) khuyên tránh đặt thông tin hay hành động quan trọng ở đáy dải bên — chân dải chỉ mang thông tin phụ, bản quyền và phiên bản, không hành động, không điều hướng (hàng 20; *Khi nào dùng*, *Do / Don't*).
- **Hàng cũ đã gỡ:** hàng *chỗ đứng của chân dải trong cây DOM* (`<footer>` ngoài `<nav>`, mã `tro-nang`) đo khác bản xem trước; `sidebars` không nói gì về cây DOM, nên không còn chuẩn để đo. Sự thật giữ nguyên: `<footer>` đứng ngoài `<nav>` để còn vai `contentinfo` — theo hàng 74 (ngữ nghĩa HTML trước, LW9), mục *Accessibility*, dòng *Vai trò ARIA*.

## Ổn định bố cục, hiệu năng

Không trạng thái nào đổi kích thước hay vị trí của phần tử liền kề: `sidebar` đứng ở đáy cột điều hướng, cây menu cuộn bên trên; có hay không phần phiên bản chỉ đổi chiều cao của chính chân, cột vẫn cao đúng khung. Thu hẹp menu bên ẩn chân tức thì cùng lúc đổi bề rộng ([`../DESIGN.md`](../DESIGN.md) §7). `auth` thuộc luồng cuộn, không `position: fixed` ([`../DESIGN.md`](../DESIGN.md) §9.1). Tuân luật CSS của [ADR-0146](../../adr/0146-ngan-sach-hieu-nang-fe-co-trang-toi-da-100-dom-luoi-3000-do-cpu-4x-tren-may-dev-cam-backdrop-filter-bong-hai-lop.md): không `backdrop-filter`, không bóng, không chuyển động. Ngân sách DOM: không áp dụng — vài phần tử chữ.

## Do / Don't

- ✅ Dùng `<footer>` ở mọi biến thể và kiểm rằng nó thật sự mang `contentinfo` (đứng ngoài `<main>` và ngoài `<nav>`).
- ✅ Trong khung ứng dụng, đặt `Footer` ở khe `[coreSidenavFooter]` của thanh điều hướng (biến thể `sidebar`); ở khung xác thực, để nó cuộn cùng trang ở đáy cột form.
- ✅ Ghi số phiên bản — nó là thứ đầu tiên cần hỏi khi người dùng báo lỗi.
- ✅ Gỡ hẳn thuộc tính `target`, `rel` khỏi liên kết nội bộ.
- ✅ Giữ danh sách liên kết ngắn; `Footer` không phải bản đồ trang.
- ❌ Không dính `Footer` vào đáy màn hình bằng `position: fixed`.
- ❌ Không cho `Footer` một nền bề mặt riêng — nó sẽ đọc như một `Card`.
- ❌ Không đặt `<footer>` bên trong `<nav>` hay `<main>` rồi coi như còn `contentinfo`.
- ❌ Không đặt hành động nghiệp vụ vào `Footer`, và không render một dải rỗng có vạch khi không có nội dung nào.
- ❌ Không để liên kết nội bộ mang `target="null"` hay `rel="null"`.

## Cần chốt

| # | Câu hỏi | Ai trả lời được |
| --- | --- | --- |
| 1 | Biến thể `full` (có nhóm liên kết phụ) và `compact` không còn nơi dùng trong Core từ khi khung ứng dụng chuyển chân trang vào khe chân. Giữ làm điểm cho dự án hạ nguồn có liên kết điều khoản, trợ giúp — và nếu giữ thì nhóm liên kết đặt ở đâu khi chân trang nằm trong dải điều hướng hẹp — hay rút | Người dùng — khi dự án hạ nguồn đầu tiên cần liên kết phụ ở chân trang |
| 2 | **Đã trả lời 2026-11-11, khớp bản xem trước 2026-11-13:** chân dải có vạch hairline phía trên (`--core-footer-border`) và đệm theo đệm của cây; biến thể `sidebar` không đệm, không vạch riêng | Đã trả lời |
| 3 | **Đã chốt (người dùng 2026-11-13):** chữ chân dải dùng `--core-typography-caption-sm-size` | Đã trả lời |
| 4 | Vạch trên chân dải: mã vẽ ở `.core-sidenav__chan` bằng `--core-sidenav-border`, spec `Footer` nêu `--core-footer-border`. Hai token cùng mặc định ngữ nghĩa nên không lệch về thị giác; muốn một nguồn thì sửa spec nêu vạch do dải vẽ, hay mã đọc `--core-footer-border`? Khuyến nghị: sửa mã (spec thắng) hoặc giữ — người dùng chọn | Người dùng |

## Lịch sử quyết định

| Quyết định | Nội dung |
| --- | --- |
| Xét theo Fiori (2026-11-11, ADR-0140, người dùng duyệt) | Component giữ nguyên — Fiori không có chân trang cho khung, chức năng phiên bản giữ bằng ngoại lệ `nghiep-vu`. Đổi: icon liên kết ngoài `external-link` → `popup-window` (bộ SAP-icons); khổ hẹp: cuối ngăn kéo → cuối dải phủ dưới 600px. Vì sao: Fiori quyết thị giác, nghiệp vụ hiện có đứng trên (ADR-0141 quyết định 42) |
| Tên lớp (2026-11-12, phiên chính chốt theo uỷ quyền 2026-11-12) | `FooterComponent` → `CoreFooter`; icon liên kết ngoài đã là `popup-window`, khung ứng dụng đặt chân trang vào khe `[coreSidenavFooter]`. Vì sao: mã lô 2 đặt tên theo khuôn `Core*` của mã sinh cho cả component riêng cùng đợt; ghi lại hiện trạng của mã, luật không đổi |
| Mốc nguồn (2026-11-13) | Dòng *Nguồn gốc*, *Mốc Fiori*, hai bảng *Ngoại lệ so với Fiori/NXT* → dòng *Mốc nguồn*, bảng *Ngoại lệ so với nguồn hình thức*; vạch ngăn trên chân dải theo Fiori → vạch hairline của bản xem trước; chữ `--core-typography-caption` → bậc nhỏ nhất của thang mới. Vì sao: [ADR-0143](../../adr/0143-nguon-hinh-thuc-ios-don-gian-tu-dung-tren-token-va-cdk-bo-fiori-nxt-ha-co-tep-sinh-go-cong-cu-chep-mat-do-gon-menu-thu-hep.md) |
| Mốc nguồn và bảng ngoại lệ đo theo HIG (2026-11-16, ADR-0153 quyết định 11, 12) | Dòng *Mốc nguồn* → HIG `sidebars` cho biến thể `sidebar`, suy diễn từ `layout` cho ba biến thể còn lại; hàng ngoại lệ `tro-nang` về cây DOM của chân dải gỡ — chuẩn đo mới không nói về cây DOM, ngữ nghĩa `contentinfo` giữ theo hàng 74. Vì sao: chuẩn đo đổi từ bản xem trước sang HIG đã dịch. Giá trị, hành vi không đổi |
| Bộ Pastel (2026-11-23, [ADR-0170](../../adr/0170-nhanh-du-an-thay-navy-dong-bang-bo-pastel-hai-che-do-nen-chu-trang-6e4efb-nen-trang-co-trang-tri-thanh-ben-chuyen-sac-vien-thuoc-component-giu-api.md); chỉ trên nhánh dự án) | Biến thể `sidebar`: hai dòng chữ phụ dưới vạch hairline trên nền dải sáng → hộp nền trong mờ `--core-color-bg-sidebar-footer`, viền quanh `--core-color-border-sidebar`, bo `--core-radius-control`, chữ `--core-color-text-on-sidebar`, không vạch trên; ba token mới `--core-footer-sidebar-bg`, `-sidebar-border`, `-sidebar-text`. Vì sao: dải thành cột tối ở cả hai theme; người dùng duyệt bản xem trước Pastel 2026-11-23, khối chân dải đặt trên nền kính mờ của ảnh mẫu — ở đây trong mờ không làm mờ (ADR-0171 quyết định 2: thanh bên không mang `backdrop-filter`) |
| Đối chiếu sau thi công bộ Pastel (2026-11-23) | Hàng *Bộ Pastel — chân dải thành hộp* của bảng đầu tệp "chưa có" → "**Có**" theo mã nhóm B; thêm token `--core-footer-sidebar-radius` (có ở mã) vào *Token dùng* và hàng `sidebar` của *Biến thể*. Giá trị thiết kế không đổi; nhãn giữ `🚧` vì ca cũ còn đo vạch trên | Đọc mã sau lượt nhóm B của `frontend-expert` |
