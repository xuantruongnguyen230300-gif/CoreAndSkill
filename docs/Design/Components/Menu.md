---
kind: luat
scope: core
verified: chua-doi-chieu
---

# Menu

🚧 **ĐÃ CHỐT — ĐANG THI CÔNG.** Spec viết đè theo [ADR-0143](../../adr/0143-nguon-hinh-thuc-ios-don-gian-tu-dung-tren-token-va-cdk-bo-fiori-nxt-ha-co-tep-sinh-go-cong-cu-chep-mat-do-gon-menu-thu-hep.md) quyết định 10, 11. Mã đã về ngày 2026-11-10 ở `src/FE/src/app/shared/components/menu/`; nơi dùng đã chuyển sang `[coreMenuTriggerFor]` cùng `core-menu-list`, bản cũ đã xoá. **Hình thức trong mã còn kiểu cũ**; hình đích là spec này. Nhãn không thể là `📐`: mã của `Menu` có thật, cổng §27 đỏ. Chưa ai mở tệp này ra đối chiếu trọn với mã nên `verified:` giữ `chua-doi-chieu`.

**Hình đích (ADR-0143):** hộp bo `--core-radius-overlay`, bóng `--core-elevation-pop`, không viền; mục bo `--core-radius-segment-thumb`, rê chuột đổi nền mượt hai chiều (LW15); mục khoá cả mục mờ `--core-opacity-disabled`; bung và thu theo nhịp lớp nổi neo của [`../DESIGN.md`](../DESIGN.md) §7 (mức Rõ, [ADR-0173](../../adr/0173-nhanh-du-an-chuyen-dong-muc-ro-tran-350-ms-chieu-ra-theo-duong-dong-cua-cdk-chuyen-trang-view-transitions-goc-do-tren-gpu-vuot-ngan-sach-thi-giam-dung-cho.md), chỉ trên nhánh dự án); là lớp nổi, không chiếm chỗ. Mục phá huỷ dồn cuối sau một vạch ngăn, chữ `--core-color-text-danger`; menu hàng không tiêu đề, không nhãn nhóm. Mục nào có trong menu của từng màn, điều kiện quyền và câu chữ giữ nguyên (ADR-0141 quyết định 42).

| Mục trong spec | Có thật hôm nay (đối chiếu neo trong mã 2026-11-12) | Sẽ thành |
| --- | --- | --- |
| Nền và hình dạng | Khung sinh `src/FE/src/app/shared/components/menu/src/menu.ts`, chuỗi `selector: '[coreMenu]',` (lớp `CoreMenu`; tệp sinh — không sửa tay); style `src/FE/src/app/shared/components/menu/src/menu.css`, chuỗi `.core-menu__item {` | — |
| API đang dùng | API ở mục *API dự kiến*; nơi dùng — `src/FE/src/app/platform/quan-tri/vai-tro/pages/danh-sach/danh-sach-vai-tro.page.html`, chuỗi `coreMenuTriggerFor`. Kiểu `UiMenuItem` ở `src/FE/src/app/shared/components/menu-list/ui-menu-item.ts` | — |
| Lý do khoá hiện ra | **Có.** `src/FE/src/app/shared/components/menu-list/menu-list.component.html`, chuỗi `[coreTooltip]="lyDoKhoa(e.muc)"`; hai ca ở [VM] — `mục khoá của vai trò hệ thống: rê chuột lên mục → lời chú hiện đúng lý do hệ thống`, `mục khoá vì đang có người dùng: lời chú có SỐ người dùng của hàng (tham số dịch đi qua)` | — |
| `↓` tới được mục khoá | **Có.** Ca ở [VM] `phím ↓ đi tới được cả mục khoá (mục khoá vẫn nằm trong thứ tự di chuyển)`, đo bằng `document.activeElement` | — |
| Menu chọn một giá trị | **Có, đã đổi.** `src/FE/src/app/shared/components/menu-list/menu-list.component.html`, chuỗi `coreMenuItemRadio`: `menuitemradio` khai báo của CDK (không còn vá `role` sau khi hiện); focus thật vào mục đang chọn: `src/FE/src/app/shared/components/menu-list/menu-list.component.ts`, chuỗi `setActiveMenuItem(dangChon)` | — |
| Lớp nổi | CDK dựng lớp nổi ở vùng chứa riêng, top layer; luật lớp chồng ở [`../DESIGN.md`](../DESIGN.md) §6.4 | — |
| Ca đang ghim | `src/FE/src/app/platform/quan-tri/vai-tro/pages/danh-sach/danh-sach-vai-tro.giu-hanh-vi-menu.spec.ts`, chuỗi `describe('DanhSachVaiTroPage — giữ hành vi Menu (menu hàng, mục khoá, mục danger)'` | — |
| Hộp và chỉ thị | **Mã sinh.** `src/FE/src/app/shared/components/menu/src/menu.ts`, chuỗi `selector: '[coreMenuTriggerFor]',` (lớp `CoreMenuTrigger`), chuỗi `selector: '[coreMenuItemRadio]',` (`CoreMenuItemRadio`), chuỗi `selector: '[coreMenuItem]',` (`CoreMenuItem`), chuỗi `selector: '[coreMenuSeparator]',`. Bản chép NXT không còn mã riêng ghép ngoài `menu-list/` | — |
| Mặt theo dữ liệu | `src/FE/src/app/shared/components/menu-list/menu-list.component.ts`, chuỗi `selector: 'core-menu-list',` (lớp `CoreMenuList`); kiểu chuỗi `export interface UiMenuItem` ở `menu-list/ui-menu-item.ts`; lý do khoá: `menu-list.component.html`, chuỗi `coreTooltipPosition="start"`. **Dồn mục `danger` xuống cuối:** `menu-list.component.ts`, chuỗi `const nguyHiem = this.items().filter((m) => m.danger);` — cờ `danger` chỉ còn đổi chỗ, không đổi hình hôm nay (đích: chữ đỏ, dòng *Mục `danger`* bên dưới) | — |
| Style và token | `src/FE/src/app/shared/components/menu/src/menu.scss`, chuỗi `min-block-size: tp.$item-height;`; `menu/_token.scss`, chuỗi `$item-height: var(--core-menu-item-height,` (đọc mã 2026-11-16) | Mặc định theo `--core-menu-item-height` ở [`../DESIGN.md`](../DESIGN.md) §12.4 — chưa đối chiếu lại giá trị mặc định |
| Menu rỗng | **Có, nhưng hình thức lệch spec.** `src/FE/src/app/shared/components/menu-list/menu-list.component.html`, chuỗi `class="menu__empty" [disabled]="true"` — dòng chữ là mục `menuitem` khoá như spec; ca đo `src/FE/src/app/shared/components/menu-list/menu-list.component.spec.ts`, chuỗi `items rỗng → đúng MỘT dòng chữ là mục menuitem khoá`. **Lệch:** lớp `menu__empty` không còn quy tắc style nào (không chuỗi `menu__empty` trong tệp CSS nào) nên dòng chữ vẽ như mọi mục khoá (mờ, con trỏ `not-allowed`), không phải chữ `--core-menu-label-text` như dòng *Trạng thái* `empty` | Spec giữ hình thức đích; `frontend-expert` thêm quy tắc, hay chốt bỏ hình thức riêng ở *Cần chốt* 4 |
| Harness và ca | `src/FE/src/app/shared/components/menu-list/menu.harness.ts`, chuỗi `export class MenuHarness`; `src/FE/src/app/shared/components/menu-list/menu-list.component.spec.ts`, chuỗi `describe('CoreMenuList + CoreMenuTrigger'`; `src/FE/src/app/shared/components/menu/src/menu.spec.ts`, chuỗi `describe('CoreMenu radio groups'` | — |
| Nền rê theme tối sáng hơn nền menu (người dùng chốt 2026-11-17; mục *Token dùng*) | Có (đọc mã 2026-11-17): `src/FE/src/app/shared/components/menu/_token.scss`, chuỗi `$item-bg-hover: var(--core-menu-item-bg-hover, var(--core-color-bg-surface-raised-hover));` | Chưa đo lại bằng trình duyệt — `test-engineer` |
| Cột dấu tick cho cả hộp khi trộn mục radio và mục lệnh (mục *Kích thước*; viết 2026-11-17) | **Có** (đọc mã 2026-11-17): `src/FE/src/app/shared/components/menu/src/menu.scss`, chuỗi `.core-menu:has(.core-menu__item--radio) .core-menu__item:not(.core-menu__item--radio)::before` — mục lệnh chừa cùng cột dấu tick khi hộp có mục radio; ca ghim `menu.spec.ts`, chuỗi `hộp có mục radio: mục lệnh chừa cùng cột dấu tick` | — |
| Mục `danger` | `src/FE/src/app/shared/components/menu/src/menu.scss`, chuỗi `.core-menu__item[data-tone='danger'] {` kèm `color: tp.$item-danger-text;`. `CoreMenuItem.tone` còn là cờ xếp chỗ (`menu/src/menu.ts`, chuỗi `readonly tone = input<'default' \| 'danger'>('default');`) | Mục `danger` chữ `--core-color-text-danger` (người dùng chốt 2026-11-16, `Cần chốt` #6) — chưa đối chiếu lại giá trị `tp.$item-danger-text` |
| Không tiêu đề cho menu hàng | **Có ở nơi dùng.** Không `core-menu-list` nào trong `src/FE/src/app/platform/` truyền `[header]` (đọc mã 2026-11-12). Input `header` (`menu-list.component.ts`, chuỗi `readonly header = input<string \| null>(null);`) và khối `coreMenuLabel data-menu-header` (`menu-list.component.html`) **còn trong mã**, không ai dùng | Gỡ input `header` khỏi `CoreMenuList` — API phá vỡ nhỏ, ghi `CHANGELOG`; `frontend-expert` |
| Chuyển động (🚧 đã chốt 2026-11-26, đang thi công — ADR-0173) | Bung, thu, đổi nền mục đều tức thì: `src/FE/src/app/shared/components/menu/src/menu.scss` không có quy tắc `animation` hay `transition` (`grep -c 'animation\|transition'` trên tệp in `0`, đọc mã 2026-11-26) | Panel `[coreMenu]` trong pane theo §7 *Lớp nổi neo*, gốc phóng qua `cdkMenuTriggerTransformOriginOn`, chiều ra giữ bằng `animate.leave` (ADR-0173 qđ 3, 4); mục đổi nền theo hàng *Mục danh sách* của §7 — `frontend-expert` |
| Hình khối và token | `src/FE/src/app/shared/components/menu/src/menu.scss`, chuỗi `box-shadow: var(--core-elevation-pop);`, chuỗi `border-radius: tp.$radius;`, chuỗi `opacity: var(--core-opacity-disabled);` | Chưa đối chiếu lại từng token với bảng *Token dùng* |
| Mục liên kết (người dùng chốt 2026-11-16, dùng ở menu `…` của [`Toolbar.md`](./Toolbar.md)) | `src/FE/src/app/shared/components/menu/src/menu.ts`, chuỗi `this.host.addEventListener('keydown', onKeydown, true);` (bù `Space`); style: `menu.scss`, chuỗi `text-decoration: none;` trong khối `.core-menu__item {`; ca `menu.spec.ts`, chuỗi `điều hướng, đóng menu, trả focus về nút gọi, phát triggered đúng một lần, không cuộn trang`, chuỗi `Ctrl+bấm không bị chặn` | — |
| Nhãn có `…` khi mục mở hộp cần nhập thêm (hàng 42 bảng dịch, người dùng chốt 2026-11-16) | **Có** (đọc mã 2026-11-16): `src/FE/public/i18n/vi.json`, chuỗi `"doiTen": "Đổi tên…",`, chuỗi `"khoiPhuc": "Khôi phục quản trị…"`, chuỗi `"taoQuanTri": "Tạo quản trị mới…"`, chuỗi `"ganVaiTro": "Gán vai trò…",`, chuỗi `"datLaiMatKhau": "Đặt lại mật khẩu…",`, chuỗi `"sua": "Sửa…",`; ca `src/FE/src/app/platform/config/nhan-nut-hop-nhap.spec.ts` | Không còn nợ. Mục mở hộp xác nhận (Xoá, Ngưng hoạt động, Khoá tài khoản…) **không** `…` (người dùng chốt 2026-11-16, *Cần chốt* 10) |

Mục không có tên trong bảng thì chưa ai đối chiếu với mã.

**Nền:** tự dựng, trên `@angular/cdk/menu` (`CdkMenu`, `CdkMenuItem`, `CdkMenuItemRadio`, `CdkMenuGroup`, `CdkMenuTrigger`; gói CDK đã có sẵn, không thư viện UI). Định vị một lớp nổi khi trang cuộn hay khi chạm mép màn hình là hành vi "khó" của [`../COMPONENTS.md`](../COMPONENTS.md) §4; bản cũ giao việc đó cho PrimeNG, bản mới giao cho CDK. Phím mũi tên, type-ahead, `Escape` trả focus, vòng focus đều đến từ CDK. Thư mục `src/FE/src/app/shared/components/menu/`, tệp chính `menu.component.ts`, lớp `MenuComponent`, selector `[coreMenu]` ([`../../quy-uoc/fe-ui-conventions.md`](../../quy-uoc/fe-ui-conventions.md) §1.5; giữ selector thuộc tính theo ADR-0131 quyết định 7). Tệp chia theo F22.

**Mốc nguồn:** HIG `menus`, `pull-down-buttons` (đọc 2026-11-16); giá trị: bản xem trước đã duyệt 2026-11-13, khối "Popover / menu / flyout" (menu thả xuống); token: nhóm `--core-menu-*`.

---

## Mục đích

Hiện một danh sách hành động ngắn — hay một lựa chọn hiển thị có hiệu lực ngay — trong một lớp nổi neo vào nút đã mở nó.

## Khi nào dùng / khi nào KHÔNG dùng

| Dùng | Không dùng |
| --- | --- |
| Gom các hành động phụ của một hàng bảng sau một nút, khi ba `IconButton` cạnh nhau là quá nhiều ("Thao tác": Đổi tên, Xoá) | 🛑 Chọn một **giá trị** điền vào form → `select` trong [`FormField.md`](./FormField.md). Menu phát hành động, `select` mang dữ liệu; lẫn hai thứ làm form không bind được |
| Menu tài khoản ở [`AppShell.md`](./AppShell.md): hồ sơ, ngôn ngữ, đăng xuất; menu theme — chọn **một** trong vài giá trị cấu hình ngoài form, qua `selectedKey` | 🛑 Hành động chính của vùng → nút hiện trực tiếp ([`Button.md`](./Button.md) `primary`). Chỉ một-hai hành động → đặt nút trực tiếp |
| Hành động phụ của [`PageHeader.md`](./PageHeader.md) ở màn hẹp, khi không đủ chỗ cho nhiều nút | 🛑 Điều hướng chính của ứng dụng → [`AppShell.md`](./AppShell.md) (`sidenav`). Menu không phải chỗ giấu tuyến đi |
| Bảng chọn cột của bảng dữ liệu — `table`, [`Table.md`](./Table.md) | 🛑 Chọn từ danh mục lớn bằng cách gõ → `combobox` (spec của lượt thay `combobox`) |
| Lối tắt **phụ** sang một trang khác có liên quan tới nơi mở menu — mục liên kết, ví dụ ở menu `…` của [`Toolbar.md`](./Toolbar.md) | 🛑 Mục liên kết chỉ là lối tắt phụ: tuyến đi chính của ứng dụng vẫn ở `sidenav`, không dồn vào menu |
| | 🛑 Nội dung có form, đoạn văn dài, bảng → [`Dialog.md`](./Dialog.md) hay trang riêng. Menu quá năm bảy mục là dấu hiệu chọn sai component |

**Ngưỡng cứng:** quá **mười mục** thì đó không còn là menu: chia nhóm bằng vạch ngăn, hay chuyển sang hộp chọn có ô tìm ([`ValueHelp.md`](./ValueHelp.md)). Không có menu nhiều cấp (mục mở ra menu con); hai lớp nổi **nối tiếp** — chọn "Giao diện" ở menu tài khoản thì menu đó đóng và menu theme mở thay — thì được, vì không lồng.

## Biến thể

Hai mặt cùng một lớp CDK — không phải hai hình thức:

| Mặt | Dùng khi |
| --- | --- |
| `core-menu-list` — **theo dữ liệu** | Danh sách hành động sinh từ mảng của màn: menu hàng, menu tài khoản, menu theme. Mặc định cho mọi nơi dùng hiện có. |
| `[coreMenu]` và các chỉ thị đi kèm — **theo template** | Nội dung dựng tay: nhóm radio có nhãn, mục có biểu tượng đặc biệt, khối `loading`/`error` của một danh sách tải theo yêu cầu. |

| Loại mục | Dùng khi | Không dùng khi |
| --- | --- | --- |
| `coreMenuItem` | Hành động: "Đổi tên", "Xuất file" | |
| Mục phá huỷ — mục `danger` của mảng, `coreMenuItem` `tone="danger"` | Hành động phá huỷ; **dồn cuối menu, sau một vạch ngăn**, chữ `--core-color-text-danger` — màu là kênh thứ hai, vị trí là kênh thứ nhất | Cảnh báo không phá huỷ |
| `coreMenuItemRadio` — mọi mục khi `selectedKey` khác `null` | Chọn đúng một tuỳ chọn có hiệu lực ngay: giao diện, thứ tự | Lựa chọn cần lưu bằng form |
| Mục liên kết — `coreMenuItem` đặt trên `<a routerLink>` (lớp theo template; `core-menu-list` không có kiểu này) | Mục đưa người dùng sang một trang khác: ra khỏi màn hiện tại, không đổi dữ liệu của nó | Phát hành động hay đổi trạng thái → `coreMenuItem` trên `<button>`; điều hướng chính → [`AppShell.md`](./AppShell.md) |

**Mục liên kết** hình như mục thường: nhãn, bo, rê chuột như `coreMenuItem`; không icon điều hướng riêng, không dấu mũi tên. Nó **không có trạng thái khoá** ở lớp này: chưa nơi dùng nào cần, và một `<a href>` bị khoá vẫn điều hướng được bằng chuột giữa hay `Ctrl`+bấm — lối đi không dùng được thì nơi dùng không dựng mục.

Mục khoá (`disabled`) là một trạng thái của mục, không phải loại mục — mục *Trạng thái*. Một cỡ duy nhất: chiều cao mục theo `--core-menu-item-height`, không đổi theo mật độ.

## Kích thước

| Khoản | Giá trị |
| --- | --- |
| Chiều cao một mục | `--core-menu-item-height`; vùng chạm tối thiểu giữ ≥ 24×24px |
| Bề rộng | Tối thiểu `--core-menu-min-width`; rộng theo nhãn dài nhất; nhãn **không xuống dòng** |
| Chiều cao tối đa | Nhỏ hơn của 70% khung nhìn và mười bốn lần chiều cao một mục, rồi cuộn trong menu |
| Đệm menu, đệm ngang mục, khe icon — chữ | `--core-space-inset-sm`, `--core-space-inset-md`, `--core-space-gap-lg` |
| Bo góc, bóng | Menu `--core-menu-radius`, mục `--core-radius-segment-thumb`; bóng `--core-elevation-pop`; không viền |
| Icon | `--core-size-icon-md`, màu `--core-color-icon-subtle` |
| Menu trộn mục chọn (radio) và mục lệnh | **Cả hộp giữ cột dấu tick**: mục lệnh cũng chừa chỗ dấu tick ở đầu, nên mép chữ của mọi mục thẳng một đường (bảng dịch hàng 18 — căn thẳng để dễ quét). Mặc định theo đề xuất 2026-11-17, người dùng chưa duyệt riêng |
| Chữ | Mục `--core-typography-label-md-size`/`-weight`. Không nhãn nhóm, không `header` |

Chỉ một cỡ, một mật độ: chiều cao mục theo token, không theo cỡ control mở nó. Bản cũ có hai cỡ `sm`, `md` và nâng mục lên `--size-control-lg` dưới `$bp-sm` — hàng 16, 23 bảng hành vi.

## Trạng thái

Trạng thái của **một mục**; hộp menu không có trạng thái riêng ngoài mở và đóng.

| Trạng thái | Xử lý | Áp dụng |
| --- | --- | --- |
| `default` | Nền menu `--core-menu-bg`, bo `--core-menu-radius`, bóng `--core-elevation-pop`, không viền. Mục: nền trong suốt, bo `--core-radius-segment-thumb`, chữ `--core-menu-item-text` | Có |
| `hover` | Mục đổi nền `--core-menu-item-bg-hover`. **Bọc trong `@media (hover: hover)`** — màn cảm ứng không dính hover sau khi chạm | Có |
| `focus-visible` | Mục đang được bàn phím trỏ tới: nền như `hover` cộng vòng focus là bóng `inset` `--core-focus-ring-width` màu `--core-focus-ring-color` vẽ **trong** mục — bóng ngoài sẽ bị mép menu cắt. Chế độ màu cưỡng bức: vòng `Highlight` | Có |
| `active` | Không có hình thức riêng: nền `hover`/`focus` đã đổi, và mục không phải nút nổi — dịch nó xuống trông như lỗi vẽ | Có, dùng hình thức `hover` |
| `disabled` | `aria-disabled="true"`, cả mục mờ `--core-opacity-disabled`, con trỏ `not-allowed`. **Mục khoá vẫn hiện và vẫn nhận focus**, vẫn nằm trong vòng `↑` `↓`; kích hoạt bị bỏ qua và **không phát `selected`**. Lý do khoá (`disabledReason`) hiện bằng lời chú [`Tooltip.md`](./Tooltip.md), hướng `start`, khi rê chuột hay focus; chữ rỗng thì không có lời chú | Có |
| `loading` | **Không áp dụng cho `core-menu-list`** — danh sách là mảng có sẵn. Menu tải theo yêu cầu dựng bằng `[coreMenu]`: nơi dùng đặt khối chờ vào thân và `aria-busy="true"` trên hộp, giữ bề rộng tối thiểu để menu không nhảy cỡ | Nơi dùng tự lo |
| `error` | **Không áp dụng cho `core-menu-list`.** Menu tải theo yêu cầu: nơi dùng đặt khối lỗi kèm nút "Thử lại" vào thân bằng `[coreMenu]`; menu **không tự đóng** khi lỗi | Nơi dùng tự lo |
| `empty` | `items` rỗng: hiện đúng **một dòng chữ** không bấm được nói vì sao rỗng — khoá `chung.menu.trong`. Dòng chữ là **một mục `menuitem` khoá** (`aria-disabled="true"`, không kích hoạt được, không phát `selected`), không phải chữ trần trong hộp: `role="menu"` đòi có mục con, và mục khoá nhận focus theo vòng di chuyển như mọi mục khoá — mục *Accessibility*. Hình thức: chữ `--core-menu-label-text` như nhãn nhóm (không như mục khoá mờ), con trỏ mặc định, **không** đổi nền khi rê chuột. 🛑 Không mở một menu rỗng không chữ: người dùng bấm lại vài lần rồi nghĩ chức năng hỏng | Có |

**Chuyển động** — 🚧 đã chốt, đang thi công (ADR-0173; mã hôm nay tức thì, bảng đầu tệp). Bung và thu: nhịp lớp nổi neo ở [`../DESIGN.md`](../DESIGN.md) §7 *Lớp nổi neo*, spec này không đặt số; phần tử mang hoạt cảnh là `[coreMenu]` bên trong pane. Mục đổi nền, chữ khi rê và khi tô bằng phím: hàng *Mục danh sách* của §7; vòng focus tức thì. Hành động của mục chạy ngay khi bấm, focus về nút gọi ngay khi đóng; menu đang ra mang `inert`; mở lại khi bản cũ đang ra thì bản cũ gỡ ngay (§7 *Không bắt người dùng chờ*). Giảm chuyển động: §7 *Giảm chuyển động*.

## Token dùng

Tầng component — [`../DESIGN.md`](../DESIGN.md) §12.4 hàng `menu`, không chép giá trị:

| Nhóm | Token (mặc định) |
| --- | --- |
| Hộp | `--core-menu-bg` → `--core-color-bg-surface-raised`; `--core-menu-radius` → `--core-radius-overlay`; `--core-menu-min-width` → `--core-size-menu-md` |
| Mục | `--core-menu-item-text` → `--core-color-text-default`; `--core-menu-item-danger-text` → `--core-color-text-danger`; `--core-menu-item-bg-hover` → `--core-color-bg-surface-raised-hover` — menu luôn là lớp nổi, nên nền rê đọc bậc `-raised`: theme tối **sáng hơn** nền menu, không thành dải lõm (người dùng chốt 2026-11-17, [`../DESIGN.md`](../DESIGN.md) §2); cũng là nền của mục đang tô bằng phím; `--core-menu-item-height` |
| Nhãn | `--core-menu-label-text` → `--core-color-text-subtle` — còn đọc bởi `[coreMenuLabel]`, gỡ khi gỡ `header` |

Ngữ nghĩa dùng thẳng: `--core-size-icon-md`, `--core-color-icon-subtle`, `--core-space-inset-sm`, `--core-space-inset-md`, `--core-space-gap-lg`, `--core-radius-segment-thumb`, `--core-elevation-pop`, `--core-opacity-disabled`, `--core-typography-label-md-size`, `--core-typography-label-md-weight`, `--core-focus-ring-width`, `--core-focus-ring-color`.

Lớp xếp chồng: lớp nổi đi qua CDK và nằm ở top layer khi trình duyệt hỗ trợ popover; lớp mở sau nằm trên lớp mở trước, nên menu mở từ trong `dialog`, `drawer` hiện trên hộp; không `z-index` bằng số — [`../DESIGN.md`](../DESIGN.md) §6.4, luật 1.

## Responsive

Không có ngưỡng `$bp-*` riêng.

| Điều kiện | Hành vi |
| --- | --- |
| Thiếu chỗ ở hướng ưu tiên | CDK lật và đẩy vào trong khung nhìn |
| Khổ hẹp | **Giữ popover** ở mọi khổ — không đổi thành hộp toàn màn |
| Trang cuộn khi menu đang mở | Menu **bám theo nút** (chiến lược cuộn `reposition` của CDK). Đòi mọi vùng cuộn của khung ứng dụng — `main` và khung bảng, không phải `window` — đăng ký `cdkScrollable`; thiếu thì menu trôi khỏi nút. Việc đăng ký thuộc spec `app-shell` và `Table` — `Cần chốt` 1 |
| Nhãn dài | Không xuống dòng; menu rộng theo nhãn dài nhất |

Menu mở bằng bấm hay phím, đóng bằng chọn mục, `Escape` hay bấm ra ngoài; **không** đóng khi con trỏ rời menu, nên không có khoảng trễ nào phải chốt.

## Accessibility

| Khoản | Yêu cầu |
| --- | --- |
| Vai trò | Hộp `role="menu"`; mục `role="menuitem"`; mục chọn một giá trị `role="menuitemradio"` kèm `aria-checked`; vạch ngăn `role="separator"`; nhãn nhóm `role="presentation"`; nhóm radio `role="group"` có tên |
| Menu chọn một giá trị | Khi `selectedKey` khác `null`: **mọi** mục `menuitemradio`; mục trùng khoá `aria-checked="true"` và **nhận focus khi menu mở** — CDK mặc định focus mục đầu, nên nơi dựng phải đặt lại |
| Phần tử mở | `aria-haspopup="menu"`, `aria-expanded`, `aria-controls` do CDK ghi; trigger là `<button>` thật — [`Button.md`](./Button.md) `coreButton` hay `coreIconButton`. Nút chỉ có icon mang `aria-label` nói hành động **và** đối tượng |
| Tên của hộp | Hộp menu mang `aria-label` nói nó thuộc về đối tượng nào — "Mở menu Kế toán", không phải "Menu". `ariaLabel` bắt buộc ở `core-menu-list` |
| Bàn phím — mở | `Enter`, `Space` trên nút: mở, focus mục đầu. `↓` mở và trỏ mục đầu; `↑` mở và trỏ mục cuối |
| Bàn phím — di chuyển | `↑` `↓` giữa các mục **kể cả mục khoá**, vòng lại khi hết. `Home` `End` về đầu, cuối. Gõ một chữ nhảy tới mục bắt đầu bằng chữ đó |
| Bàn phím — kích hoạt | `Enter`, `Space` trên mục: kích hoạt và đóng menu; mục khoá không kích hoạt. Riêng `Space` trên mục radio chọn mà **giữ menu mở** (CDK); `Enter` chọn và đóng |
| Bàn phím — đóng | `Escape` đóng và **trả focus về phần tử đã mở**: khoản hay bị bỏ nhất. `Tab` đóng menu và đi tiếp theo thứ tự trang |
| Bẫy focus | Menu **không** bẫy focus như `Dialog` |
| Mục khoá | `aria-disabled="true"`, vẫn nằm trong vòng di chuyển — bỏ nó ra thì người dùng trình đọc màn hình không biết thao tác đó có mà đang không làm được, và vì sao. Mục khoá nói ở đây là khoá vì trạng thái; mục thiếu quyền do nơi dùng ẩn (hàng 60 bảng dịch). Lý do khoá tới trình đọc màn hình qua `aria-describedby` do [`Tooltip.md`](./Tooltip.md) nối khi lời chú hiện (focus hiện đồng bộ nên mô tả có mặt khi mục được đọc) |
| Chạm ngoài | Bấm ra ngoài đóng menu; cú bấm **không** bị chặn tới đích của nó nếu đích là một control khác |
| Menu rỗng | Dòng chữ của `chung.menu.trong` là một mục `role="menuitem"` có `aria-disabled="true"`, nhận focus theo vòng di chuyển (roving), không kích hoạt được. Chốt 2026-11-11 (phiên chính, theo uỷ quyền duyệt chung a11y): quy tắc axe `aria-required-children` — `role="menu"` không có `menuitem` là vi phạm — nên không để chữ trần |
| Mục liên kết | `<a>` thật có `href` do `routerLink` sinh, `role="menuitem"` — không `menuitemradio`, không `aria-checked`; đúng vai điều hướng trong menu của APG. Tên đọc lên là nhãn mục. `Enter` **và** `Space` đều điều hướng và đóng menu (anchor gốc chỉ nhận `Enter` — mã bù `Space`, `Cần chốt` 9). Không chặn hành vi mặc định của trình duyệt với `Ctrl`+bấm, chuột giữa (mở tab mới) |
| Focus sau khi chọn mục liên kết | Menu đóng và focus về nút đã mở (như mọi mục); điều hướng thành công thì việc đưa focus lên trang mới thuộc khung ứng dụng; điều hướng bị chặn hay huỷ thì focus ở lại nút đã mở |
| Icon trong mục | Trang trí, `aria-hidden` |
| Dấu chọn của mục radio | `Icon` `check`, trang trí, `aria-hidden`; hiện ở chế độ màu cưỡng bức vì là SVG theo `currentColor` — không vẽ bằng nền và mặt nạ |
| Chữ | Mọi chữ mặc định qua khoá dịch — mục *Khoá i18n* |

## API

Checklist ở [`../../wiki-core/fe/05-component-library.md`](../../wiki-core/fe/05-component-library.md) §6.1, luật F70 — đúng tám dòng:

| # | Mục | Có / không áp dụng | Tên input, output, slot, khoá dịch, token hoặc lý do |
| --- | --- | --- | --- |
| 1 | Bốn quy ước | Có | `input()`/`output()` dạng hàm; `input.required` cho `ariaLabel`, `coreMenuTriggerFor`; tên trung tính nghiệp vụ; không `ViewChild` |
| 2 | Điểm mở rộng bằng content projection | Có | lớp theo template — `[coreMenu]` nhận nội dung tuỳ ý, `ng-template` truyền vào `coreMenuTriggerFor`; `core-menu-list` cho ca dữ liệu |
| 3 | `ControlValueAccessor` | Không áp dụng | menu phát hành động, không mang giá trị biểu mẫu — mục *Khi nào dùng / khi nào KHÔNG dùng* |
| 4 | `input()`, `model()`, `output()` | Có | `input()` và `output()`; không `model()` — trạng thái mở do CDK giữ, đọc qua `aria-expanded` của nút; `selectedKey` do nơi dùng giữ |
| 5 | Chuỗi ghi đè qua khoá dịch | Có | khoá `chung.menu.trong` — mục *Khoá i18n* |
| 6 | Token tầng component | Có | nhóm `--core-menu-*` ở bảng *Token dùng*, hàng `menu` ở [`../DESIGN.md`](../DESIGN.md) §12.4 |
| 7 | Harness | Có | mục *Harness* |
| 8 | API công khai ổn định | Có | đổi tên hay kiểu một input, output, selector, hay trường của `UiMenuItem` là thay đổi phá vỡ: mục *Dự án phải làm gì* trong `CHANGELOG.md` ([`../../quy-uoc/repo-artifact.md`](../../quy-uoc/repo-artifact.md) §15.2). Bỏ `variant`, `size`, `open`, `openChange`, `anchorEvent`, `group` và chuyển `selectedKey` sang `core-menu-list` là phá vỡ của chính lượt này |

Các lớp:

| Lớp | Selector | Vai |
| --- | --- | --- |
| `CoreMenuTrigger` | `[coreMenuTriggerFor]` | Nút mở menu; bọc `CdkMenuTrigger` |
| `CoreMenu` | `[coreMenu]` | Hộp menu; bọc `CdkMenu`, mỗi hộp một `UniqueSelectionDispatcher` riêng để radio ở menu khác không bị bỏ chọn |
| `CoreMenuItem`, `CoreMenuItemRadio` | `[coreMenuItem]`, `[coreMenuItemRadio]` | Mục |
| `CoreMenuGroup`, `CoreMenuLabel`, `CoreMenuSeparator` | `[coreMenuGroup]`, `[coreMenuLabel]`, `[coreMenuSeparator]` | Nhóm radio có tên; nhãn không tương tác; vạch ngăn |
| `CoreMenuList` | `core-menu-list` | Menu **theo dữ liệu**, dựng trên các lớp trên |

### `CoreMenuList`

Đặt trong `<ng-template>` của `coreMenuTriggerFor`; phần tử chủ là gốc `CdkMenu` của template đó.

| Tên | Chiều | Kiểu | Mặc định | Ghi chú |
| --- | --- | --- | --- | --- |
| `items` | `input` | `ReadonlyArray<UiMenuItem>` | `[]` | Mục. Rỗng thì hiện dòng chữ của trạng thái `empty` |
| `ariaLabel` | `input.required` | `string` | — | Không có mặc định; một menu không nhãn là một menu vô danh với trình đọc màn hình |
| `header` | `input` | `string \| null` | `null` | **Đích: gỡ** — menu hàng không có tiêu đề. Mã hôm nay còn input, không nơi dùng nào truyền. `null` = không có |
| `selectedKey` | `input` | `string \| null` | `null` | Khác `null` → menu chọn một giá trị (mục *Accessibility*) |
| `selected` | `output` | `string` | — | Khoá của mục được chọn. **Không phát khi mục đang khoá**; không phát khi chọn lại mục đang `aria-checked` — chặn ở component, không bắt mỗi nơi dùng tự nhớ |

`UiMenuItem`: `key` (`string`), `label` (`string`), `icon` (`CoreIconName`, tuỳ chọn — tên icon ổn định, kiểu của [`Icon.md`](./Icon.md); tên đến lúc chạy qua `toIconName`), `disabled` (tuỳ chọn), `disabledReason` (`string`, tuỳ chọn; đã dịch, có tham số do nơi dùng điền), `danger` (tuỳ chọn). Trường `group` của bản cũ bỏ — hàng 18. Chữ ký công khai ở [`../../quy-uoc/fe-ui-conventions.md`](../../quy-uoc/fe-ui-conventions.md) §9 — chủ của kiểu; đổi ở đó.

**Quy tắc xếp:** mục thường theo thứ tự mảng, rồi — nếu có mục `danger` — một vạch ngăn, rồi các mục `danger` cùng hình mục thường. Vạch chỉ có khi **cả hai** nhóm đều có mục. Thứ tự của mảng không phải thứ tự hiện của mục `danger`: nơi dùng không phải tự đẩy chúng xuống.

### `CoreMenuTrigger`

| Tên | Chiều | Kiểu | Mặc định | Ghi chú |
| --- | --- | --- | --- | --- |
| `coreMenuTriggerFor` | `input.required` | `TemplateRef<unknown>` | — | Template chứa `[coreMenu]` hay `core-menu-list` |
| `coreMenuPosition` | `input` | `ConnectedPosition[]` | Vị trí mặc định của CDK | Vị trí ưu tiên |
| `open()`, `close()` | phương thức | `() => void` | — | Mở, đóng bằng mã — ca hai lớp nổi nối tiếp của khu tài khoản |

**Mục liên kết không có API mới:** `coreMenuItem` đặt trên `<a routerLink="…">`, nhận `triggered` như mục thường — phát khi chọn, **trước** khi router điều hướng; nơi dùng không bắt buộc nghe nó. Thêm kiểu này không đổi chữ ký nào của `CoreMenuItem`, không phá vỡ.

Mục theo template: `coreMenuItem` nhận `tone` (`'default' \| 'danger'`, mặc định `'default'`), `disabled` (`false`), output `triggered`; `coreMenuItemRadio` nhận `checked`, `disabled`, output `triggered`; `coreMenuGroup` nhận `label`. Mọi hành vi — lớp nổi, focus, phím — đến từ `@angular/cdk/menu` qua `hostDirectives`.

### Khoá i18n

| Khoá | Câu | Chỗ dùng |
| --- | --- | --- |
| `chung.menu.trong` | Không có hành động nào | Dòng chữ của menu rỗng |

Nhãn mục, `header`, `ariaLabel` và `disabledReason` do nơi gọi truyền đã dịch. Dự án ghi đè bằng tệp dịch của mình.

### Harness

| Lớp | `hostSelector` | Thành viên |
| --- | --- | --- |
| `MenuTriggerHarness` | `[coreMenuTriggerFor]` | `with({ ariaLabel? })`; `open()`, `close()`, `isOpen()`, `getMenu()` |
| `MenuHarness` | `[role="menu"]`, tìm bằng `documentRootLocatorFactory()` | `getLabel()`, `getHeader()`; `getItems(filter?)`; `pressKey(key)` |
| `MenuItemHarness` | `[role^="menuitem"]` | `with({ text? })`; `getText()`, `isDisabled()`, `isChecked()`, `isFocused()`; `click()`, `hover()`; `getDescription()` — chữ của lời chú khi hiện |

Panel nằm trong vùng chứa lớp nổi ngoài cây của nút, nên harness tìm nó bằng `documentRootLocatorFactory()`. Nơi dùng đo "mục khoá vẫn nhận focus" bằng `isFocused()` thật, không bằng thuộc tính ảo.

## Ngoại lệ so với nguồn hình thức

Chuẩn đo là `menus`, `pull-down-buttons` đã dịch theo [`../DESIGN.md`](../DESIGN.md) §1.2.

| # | Chỗ | Nguồn hình thức | CoreAndSkill | Lý do | Vì sao |
| --- | --- | --- | --- | --- | --- |
| 1 | Dòng "menu rỗng" | `menus` không nêu menu rỗng; hàng 59 bảng dịch: mục không dùng được hiện mờ, không ẩn | Một dòng chữ không bấm được nói vì sao rỗng (`chung.menu.trong`) | `nghiep-vu` | Giữ chức năng đang có ở menu hàng khi người xem không còn quyền nào (ADR-0141 quyết định 42) |

Mục khoá vẫn nhận focus kèm lời chú lý do đã là hàng 59, 68 của bảng dịch (`dịch`), không còn là ngoại lệ. Bề rộng theo nhãn dài nhất, không cắt chữ tiếng Việt: luật web LW10 (hàng 73) — người dùng duyệt 2026-11-16, ghi ở *Cần chốt* 8. Nhãn viết hoa chữ đầu câu thay kiểu tiêu đề của `menus`: LW10. Menu một cấp, mục phá huỷ dồn cuối sau vạch ngăn, nhóm bằng vạch: hàng 61, spec đã theo.

## Ổn định bố cục, hiệu năng

- **Bố cục:** menu là lớp nổi neo qua CDK, không chiếm chỗ — kể cả lúc đang ra, còn trong DOM; mở, đóng, lật hướng, cuộn trang không đổi kích thước hay vị trí của nút neo và phần tử liền kề; dấu chọn của mục radio giữ chỗ sẵn nên chọn mục không đổi bề rộng; quá chiều cao tối đa thì cuộn trong menu.
- **Hiệu năng:** theo [ADR-0146](../../adr/0146-ngan-sach-hieu-nang-fe-co-trang-toi-da-100-dom-luoi-3000-do-cpu-4x-tren-may-dev-cam-backdrop-filter-bong-hai-lop.md): không `backdrop-filter`; một bóng `--core-elevation-pop` (≤ 2 lớp). Chuyển động chỉ `transform`, `opacity` của panel và màu của mục (§7); đo ở ô *mở, đóng menu trên màn danh sách có lưới 100 dòng* của ADR-0173 qđ 9.

## Do / Don't

- ✅ Mục phá huỷ **cuối cùng, sau một vạch ngăn** — `core-menu-list` tự dồn chúng.
- ✅ Mục khoá vì **trạng thái** của đối tượng (vai trò hệ thống, còn người đang dùng) giữ trong menu, mờ, kèm lý do ngắn — ẩn đi thì người dùng không biết vì sao thao tác đó không làm được (hàng 59, 68 bảng dịch).
- ✅ Mục người dùng **không có quyền** thì ẩn: nơi dùng tính quyền rồi truyền vào mảng, menu không tự xét quyền (hàng 60 bảng dịch, suy diễn; `Templates/ListScreen.md` §2). Không còn mục nào thì hiện dòng menu rỗng.
- ✅ `Escape` luôn trả focus về nút đã mở menu.
- ✅ Nhãn mục là **động từ** cộng đối tượng, sentence case: "Nhân bản hợp đồng", không phải "Nhân bản".
- ✅ Mục mở hộp thoại có ô nhập hay chọn, hoặc cần người dùng nhập thêm trước khi chạy: nhãn kết thúc bằng `…` ngay trong giá trị khoá dịch — "Đổi tên…", "Gán vai trò…" (hàng 42 bảng dịch, người dùng chốt 2026-11-16). Mục chạy ngay và mục mở hộp xác nhận (chỉ Huỷ / xác nhận) không có `…`.
- ✅ Icon trong menu dùng dè xẻn và đồng nhất: cùng một nhóm mục, hoặc mọi mục đều có icon, hoặc không mục nào (hàng 61 bảng dịch).
- ✅ Đặt nút mở là `<button>` thật; `aria-label` nói hành động và đối tượng.
- ✅ Đăng ký `cdkScrollable` cho vùng cuộn chứa nút mở menu.
- ❌ Không dùng menu để chọn giá trị cho form.
- ❌ Không nhét form, đoạn văn, bảng vào menu.
- ❌ Không mở menu rỗng mà không nói vì sao rỗng.
- ❌ Không tự mở menu khi rê chuột. Menu mở bằng chủ ý, không bằng con trỏ đi ngang qua.
- ❌ Không ghi `z-index` bằng số cho lớp nổi.

## Cần chốt

| # | Câu hỏi | Ai trả lời được |
| --- | --- | --- |
| 1 | Các vùng cuộn của khung ứng dụng — `main` và khung bảng — không phải `window`. Chiến lược `reposition` của CDK chỉ theo dõi vùng cuộn đã đăng ký `cdkScrollable`; thiếu thì menu **không** bám nút và trôi khỏi nó khi cuộn. Việc đăng ký thuộc spec `app-shell` (pha 4) và `Table`; cùng câu hỏi với `Cần chốt` 2 của [`Tooltip.md`](./Tooltip.md) | `design-expert`, lượt `app-shell` và `Table`; `frontend-expert` khi dựng |
| 2 | **Đã chốt 2026-11-13:** mục khoá mờ cả mục `--core-opacity-disabled` (token có sẵn); bậc nguyên thuỷ `--nxt-space-1` hết cùng NXT, bo mục là `--core-radius-segment-thumb` | Đã trả lời |
| 3 | `Space` trên mục radio giữ menu mở (CDK), còn `Enter` chọn và đóng; bản cũ đóng ở cả hai phím. Có muốn đóng ở cả hai không — cần `closeOnSpacebarTrigger` đặt tay | Người dùng, ở lần duyệt cuối |
| 4 | Hình thức dòng *menu rỗng*: spec đích là chữ `--core-menu-label-text`, con trỏ mặc định, không đổi nền khi rê chuột; mã hôm nay không còn quy tắc cho lớp `menu__empty` nên dòng chữ vẽ như mục khoá thường. Thêm quy tắc (lệch mã sinh thêm một ngoại lệ lớp `core.fiori`) hay bỏ hình thức riêng, giữ mục khoá thường | Người dùng; `frontend-expert` thi công |
| 5 | **Đã trả lời 2026-11-10:** các ô từng mang tiền tố chờ duyệt đều thuộc giao diện, hành vi tương tác, accessibility, token hay câu chữ hiển thị; người dùng đã duyệt chung (dòng 2026-11-10 về lời duyệt chung ở [`../../adr/nhat-ky-quyet-dinh.md`](../../adr/nhat-ky-quyet-dinh.md)) và tiền tố đã gỡ | Đã trả lời |
| 6 | **Đã trả lời 2026-11-16 (người dùng):** mục `danger` chữ `--core-color-text-danger`. Tính tương phản 2026-11-16: chữ đó trên nền menu và nền rê chuột ≥ 5.0 ở cả hai theme | Đã trả lời |
| 7 | **Đã trả lời 2026-11-17 (người dùng):** nền rê chuột dùng `--core-color-bg-surface-raised-hover`. Lời chốt 2026-11-16 chọn `--core-color-bg-surface-hover`, nhưng ở theme tối token đó tối hơn nền menu — dải rê lõm, gần như không thấy (kiểm HIG-web 2026-11-16) | Đã trả lời |
| 8 | **Đã trả lời 2026-11-16 (người dùng):** bề rộng tối thiểu `--core-menu-min-width`, rộng theo nhãn dài nhất (từng là ngoại lệ #3, `tro-nang`; từ lượt ADR-0153 thuộc LW10, hàng ngoại lệ gỡ) | Đã trả lời |
| 9 | **Đã trả lời (2026-11-16, đo bằng bàn phím thật ở `menu.spec.ts`; từ 2026-11-24 ca canh: Enter thật trên `<a>` ở `src/FE/e2e/trung-bay/menu-muc-lien-ket.spec.ts`, ca `Enter trên mục <a routerLink>: URL đổi sang đích, menu đóng, focus về nút gọi`; Space ở `menu.spec.ts` bằng sự kiện tự phát):** trên `<a>`, `CdkMenuItem` chỉ coi `Enter` là phím gây bấm gốc; với `Space` nó đóng menu và phát `triggered` nhưng **không** điều hướng và không chặn cuộn trang. Mã bù ở `CoreMenuItem` (nghe `keydown` ở pha bắt trên chính mục, vì CDK đóng menu — huỷ mục và trình nghe thường của nó — ngay trong lúc sự kiện còn đang chuyển; chặn xử lý `Space` của CDK rồi bấm mục đúng một lần, để `triggered` không phát hai lần) | Đã trả lời |
| 10 | **Đã chốt 2026-11-16 (người dùng):** `…` chỉ cho mục mở hộp có ô nhập hay chọn thêm; mục mở hộp xác nhận — "Xoá" (vai trò), "Khoá tài khoản", "Ngưng hoạt động" — giữ nhãn động từ trần. Hộp xác nhận chỉ hỏi Có hay Không, không xin thêm thông tin | Đã trả lời |

## Danh sách hành vi của bản cũ và phân loại

[ADR-0131](../../adr/0131-thay-primeng-bang-component-tu-so-huu-theo-nxt-design-go-primeng-trong-lo-dau-roi-thay-tai-cho-trong-shared-components.md) quyết định 17, [`../../wiki-core/fe/05-component-library.md`](../../wiki-core/fe/05-component-library.md) §11.2. Nguồn: spec `Menu` cũ, unit test của lớp bọc cũ, spec ghim ở `platform/`, `shared/components/`, `e2e/`, khảo sát API 2026-11-09.

Viết tắt tệp ca, đường dẫn tính từ `src/FE/`: **[MN]** = `src/app/shared/ui/menu/menu.component.spec.ts` — tệp ca của bản cũ, đã xoá cùng bản cũ 2026-11-10; tên ca ở bảng giữ làm nguồn gốc hành vi; **[VM]** = `src/app/platform/quan-tri/vai-tro/pages/danh-sach/danh-sach-vai-tro.giu-hanh-vi-menu.spec.ts`; **[DV]** = `src/app/platform/he-thong/don-vi/pages/danh-sach/danh-sach-don-vi.giu-hanh-vi-menu.spec.ts`; **[TB]** = `src/app/shared/components/app-shell/topbar.giu-hanh-vi-menu.spec.ts`; **[LN]** = `e2e/giu-hanh-vi/lop-noi-menu-tooltip.spec.ts`; **[E10]** = `e2e/man/10-nguoi-dung.spec.ts`; **[E11]** = `e2e/man/11-vai-tro.spec.ts`. Nơi dùng hôm nay: menu hàng ở danh sách đơn vị, danh sách người dùng, danh sách vai trò, cùng hai menu ở `Topbar` (tài khoản, theme).

**Ca `it.fails` đã thành `it`** ở lượt chuyển nơi dùng 2026-11-10 — `grep -c 'it.fails(' <tệp [VM]>` in `0` (đọc mã 2026-11-10). Ba ca đó: hai ca lý do khoá không hiện (hàng 5) và một ca `↓` nhảy qua mục khoá (hàng 7). Điều kiện đổi `.fails` thành bình thường: lời chú của mục khoá hiện bằng `Tooltip` với đúng lý do (kể cả số người dùng của hàng), và `↓` tới được mục khoá; ca vẫn đỏ vì một lý do khác lỗi đã ghi thì **không** đổi — `it.fails` xanh với mọi lý do gây đỏ, nên người đổi phải đọc lý do đỏ trước. Ca `↓` đo bằng `aria-activedescendant` của `p-menu`; CDK dùng focus thật nên đổi phép đo sang `document.activeElement`, giữ nguyên mong đợi: tới được mục "Xoa".

| # | Hành vi của bản cũ | Phân loại | Ca đang ghim |
| --- | --- | --- | --- |
| 1 | Menu **theo dữ liệu**: `key`, `label`, `icon`, `disabled`, `disabledReason`, `danger`; output `selected(key)` | **giữ** — `core-menu-list`; lệch NXT (menu theo template) | [VM] `mục menu sinh từ dữ liệu của màn: vai trò thường có "Đổi tên" rồi "Xoá", cả hai bật`. [DV] khối `giữ hành vi Menu (mục danger dồn cuối, mục khoá khi đang xử lý)` |
| 2 | Mục `danger` **tự dồn xuống cuối**, sau một vạch ngăn; vạch chỉ khi cả hai nhóm có mục | **giữ** — `core-menu-list` tự xếp | [DV] `đơn vị đang hoạt động: dữ liệu để "Ngưng" (danger) ĐẦU, menu dồn nó xuống CUỐI sau một vạch ngăn`; `đơn vị đã ngưng: không có mục danger nên không có vạch ngăn; "Bật lại" đứng đầu`. [TB] `mục "Đăng xuất" (danger) có trong dữ liệu ĐẦU danh sách → menu dồn xuống CUỐI sau một vạch ngăn` |
| 3 | `header` là tên đối tượng của hàng, hiện trong lớp nổi; `ariaLabel` có tham số tên | `ariaLabel` **giữ**; `header` **bỏ** (2026-11-12) — tên đối tượng còn ở `aria-label` của hộp | [VM] `bấm nút ⋯ → đúng MỘT menu; menu có tên truy cập mang tên vai trò; nút báo aria-expanded=true`; `tên đối tượng của hàng hiện trong lớp nổi (header) — ngoài vùng của chính màn` |
| 4 | **Mục khoá** vẫn hiện, `aria-disabled`, nhận focus; bấm không phát `selected`; mục khoá theo dữ liệu của hàng — vai trò hệ thống, vai trò đang có người dùng, hàng đang gửi dở | **giữ** | [VM] `mục khoá của vai trò hệ thống: cả hai mục aria-disabled=true và vẫn hiện trong menu`; `vai trò đang có người dùng: "Đổi tên" bật, "Xoá" khoá`; `đối chứng cách bấm: …`; `bấm mục khoá → không mở hộp thoại nào (output selected không phát cho mục khoá)`. [DV] `đang có thao tác gửi dở trên một hàng → mọi mục menu CỦA HÀNG ĐÓ khoá lại (aria-disabled), hàng khác vẫn bật` |
| 5 | **Lý do khoá hiện ra** khi rê chuột hay focus — bản cũ không hiện (lỗi); câu *Có* trong spec sai | **giữ** — sửa lỗi cũ: lời chú của [`Tooltip.md`](./Tooltip.md), hướng `start`, kèm `aria-describedby` khi hiện. Cách trình bày: spec cũ đòi "một dòng lý do ở mép phải của mục", mã dùng lời chú nổi bên trái — chốt **lời chú**, theo mã và theo `Tooltip` | [VM] `mục khoá của vai trò hệ thống: rê chuột lên mục → lời chú hiện đúng lý do hệ thống` — `it.fails`, thành `it`; `mục khoá vì đang có người dùng: lời chú có SỐ người dùng của hàng (tham số dịch đi qua)` — `it.fails`, thành `it`; `mục đang bật: rê chuột KHÔNG sinh lời chú nào` — xanh rỗng ở bản cũ, có nghĩa khi lời chú chạy. `aria-describedby` của mục khoá: *chưa có ca* — `test-engineer` thêm: focus mục khoá → mô tả là lý do |
| 6 | Mô tả của lời chú **luôn có mặt** (bản cũ) hay chỉ khi lời chú hiện (NXT); độ trễ rê chuột 320 ms hay 300 ms; `Escape` của lời chú trong `drawer` | **giữ** theo [`Tooltip.md`](./Tooltip.md) hàng 8, 2, 3 — chủ là spec đó; menu không đặt luật riêng | Ca của `Tooltip.md` |
| 7 | **Phím `↑` `↓` đi qua cả mục khoá**, vòng đầu–cuối; `Home`, `End`; gõ chữ nhảy mục | **giữ** — sửa lỗi cũ: `↓` bản cũ bỏ qua mục khoá | [VM] `phím ↓ đi tới được cả mục khoá (mục khoá vẫn nằm trong thứ tự di chuyển)` — `it.fails`, thành `it`, đổi phép đo |
| 8 | Nút ⋯ đồng bộ `aria-expanded`; bấm lại đúng nút thì đóng; mở menu hàng B khi A đang mở → còn **đúng một** menu, của B, và nó ở lại; chọn mục → menu đóng, hộp của đúng đối tượng mở | **giữ** — CDK giữ trạng thái mở; trang không còn `open`, `phanTuNeo`, `mucMoMenuId` | [VM] `bấm mục bật "Đổi tên" → menu đóng, nút ⋯ aria-expanded=false, mở hộp thoại của đúng vai trò`; `mở menu hàng A rồi bấm nút hàng B → còn ĐÚNG MỘT menu, là của B, và nó ở lại (không "mở xong đóng ngay")`; `bấm lại đúng nút đang mở menu → menu đóng, nút aria-expanded=false`. [DV] `bấm "Ngưng" (danger) → mở hộp xác nhận, CHƯA gọi API; menu đóng, nút ⋯ aria-expanded=false`; `bấm "Bật lại" trên đơn vị đã ngưng → gọi API với (id, true) NGAY, không hộp xác nhận`; `bấm "Khôi phục" → mở hộp của đúng thao tác, menu đóng` |
| 9 | `Escape` đóng menu, `aria-expanded=false`, focus về nút đã mở | **giữ** | [VM] `Escape đóng menu, nút aria-expanded=false và focus trở về nút đã mở`. [TB] `Escape đóng menu theme và trả focus về nút theme` |
| 10 | Lớp nổi gắn **ngoài khung cuộn** của trang, không bị khung cắt hay cuộn theo; **mở xong còn mở**; nằm trong khung nhìn, sát nút neo | **giữ** — CDK dựng lớp nổi ở vùng chứa riêng | [MN] `mở menu từ nút trong khung cuộn: .p-menu là con của body, không nằm trong khung` — đổi selector. [VM] `lớp nổi nằm NGOÀI vùng của màn (không bị khung cuộn của bảng cắt hay cuộn theo)`. [LN] `menu tài khoản của Topbar: mở xong còn mở, nằm trong khung nhìn, sát nút tài khoản`. [E10], [E11] `menu hàng: mở xong còn mở, role=menu, chọn được mục`; `e2e/man/ca-lop-noi-neo.ts` |
| 11 | Cuộn vùng cuộn khi menu đang mở: đóng hẳn **hoặc** vẫn sát nút, không mồ côi (ca chấp nhận cả hai) | **giữ**, chốt **bám theo nút** — theo NXT (CDK `reposition`); đòi vùng cuộn đăng ký `cdkScrollable` — `Cần chốt` 1 | [LN] `cuộn main (vùng cuộn của trang) 40px`; `cuộn vùng cuộn GẦN NHẤT quanh nút (thân bảng) 40px` — ca đã khẳng định cuộn được bằng `cuonCacVungCha`; sau chốt, đổi "đóng hoặc sát" thành "sát" |
| 12 | Menu **chọn một giá trị** (`selectedKey`): mọi mục `menuitemradio`; mục trùng khoá `aria-checked="true"` và nhận focus khi mở; chọn lại mục đang chọn không phát `selected`; chọn mục khác thì phát | **giữ** — `menuitemradio` của CDK, focus thật | [TB] khối `menu theme (chọn MỘT giá trị)`: `mở menu theme → ba mục menuitemradio theo dữ liệu, KHÔNG mục menuitem thường`; `đúng mục trùng giá trị đang áp mang aria-checked=true, các mục khác aria-checked=false`; `khi menu mở, focus đứng sẵn ở mục đang chọn`; `nút theme: aria-expanded=true khi menu mở`; `bấm một giá trị KHÁC → phát themeChangeRequested với giá trị đó, menu đóng, focus về nút theme`; `bấm lại GIÁ TRỊ ĐANG ÁP → không phát themeChangeRequested, menu đóng`. [MN] `chọn lại mục đang aria-checked → không phát selected; mục khác → phát`; `khi overlay hiện: mọi mục menuitemradio, đúng mục mang aria-checked=true và nhận focus ảo` — đổi "focus ảo" thành focus thật; `mở menu thật → mọi mục là menuitemradio, đúng mục đang chọn mang aria-checked=true` |
| 13 | Menu tài khoản **không** phải menu chọn giá trị: mục là `menuitem`, không `aria-checked`; chọn mục → phát khoá, menu đóng, focus về nút; bấm ra ngoài đóng | **giữ** | [TB] khối `menu tài khoản`: `menu tài khoản KHÔNG phải menu chọn giá trị: mục là menuitem, không có aria-checked`; `bấm một mục → phát menuItemSelected với khoá của mục, menu đóng, focus về nút tài khoản`; `bấm mục danger "Đăng xuất" → phát menuItemSelected("dang-xuat")`; `bấm ra ngoài menu → menu đóng và nút tài khoản trả aria-expanded=false` |
| 14 | Hai lớp nổi **nối tiếp**, không lồng: dưới `$bp-xs`, mục "Giao diện" vào menu tài khoản; chọn nó thì menu tài khoản đóng và menu theme mở thay, không phát khoá nào | **nơi dùng tự lo** — `Topbar` (sau này `app-shell`), dùng `open()` và `close()` của `MenuTriggerDirective` | [TB] khối `khổ hẹp dưới $bp-xs`: `menu tài khoản có mục "Giao diện" ĐỨNG ĐẦU, trước các mục thường`; `chọn "Giao diện" → menu tài khoản đóng, menu theme mở thay (hai lớp nổi nối tiếp, không lồng), KHÔNG phát menuItemSelected` |
| 15 | Icon mục là tên trần, ghép `pi pi-${icon}` | **giữ** ý — tên icon ổn định, `CoreIconName`; tên lạ từ máy chủ đi qua `toIconName` | Ca icon: `src/app/platform/quan-tri/vai-tro/pages/danh-sach/danh-sach-vai-tro.giu-hanh-vi-icon.spec.ts`, `topbar` — do lượt `Icon` đổi phép đo |
| 16 | Hai cỡ `sm`/`md` (`sm` cho menu mở từ control `sm`); mục nâng lên `--size-control-lg` dưới `$bp-sm` | **bỏ có chủ đích** — theo NXT một cỡ, chiều cao mục theo mật độ; vùng chạm ≥ 24px ở mật độ gọn | *chưa có ca* |
| 17 | Biến thể `context` (mở bằng chuột phải) khai trong kiểu nhưng không render khác — và `anchored` | **bỏ có chủ đích** — không màn nào cần, NXT không có; hết nghĩa khi menu luôn neo vào nút | *chưa có ca* |
| 18 | `groups` nhiều nhóm có nhãn; trường `group` của `UiMenuItem` khai mà mã không đọc | **bỏ có chủ đích** — trường chết; nhóm radio có nhãn dựng bằng `coreMenuGroup` và `coreMenuLabel` ở lớp theo template | *chưa có ca* |
| 19 | `loading`, `error`, `empty` — spec cũ khai; mã **không** dựng, menu rỗng mở ra trống trơn | `empty` **giữ**, chốt: một dòng chữ khi rỗng, là một mục `menuitem` khoá (mục *Trạng thái* `empty`). `loading`, `error`: **nơi dùng tự lo** bằng `[coreMenu]` — chưa nơi dùng nào có menu tải theo yêu cầu. Input `loadingTemplate`, `errorTemplate` **bỏ có chủ đích** — thân của `[coreMenu]` đã là điểm mở rộng | `empty`: `src/FE/src/app/shared/components/menu-list/menu-list.component.spec.ts`, chuỗi `items rỗng → đúng MỘT dòng chữ là mục menuitem khoá`. `loading`, `error`: *chưa có ca* |
| 20 | Mục bật/tắt `role="menuitemcheckbox"` kèm `aria-checked` (spec cũ khai) | **bỏ có chủ đích** — chưa nơi dùng nào, NXT chưa có (`CdkMenuItemCheckbox` có sẵn ở CDK); thêm khi có nơi dùng | *chưa có ca* |
| 21 | `Space` trên mục radio chọn và đóng menu | **bỏ có chủ đích** — theo CDK và NXT, `Space` chọn và giữ menu mở, `Enter` chọn và đóng — `Cần chốt` 3 | *chưa có ca* |
| 22 | Chuyển động lớp nổi neo: bung `--dur-base` + `--ease-decelerate`, thu `--dur-base` + `--ease-accelerate` | Bung và thu **giữ ý**, nhịp mới theo *Lớp nổi neo* của [`../DESIGN.md`](../DESIGN.md) §7 (mức Rõ, ADR-0173; trước đó bỏ có chủ đích, tức thì) | [MN] `pha bung: --dur-base, --ease-decelerate`, `pha thu: --dur-base, --ease-accelerate` — tệp đã xoá; ca chiều ra, mở lại khi đang ra theo ADR-0173 qđ 10 — `test-engineer` |
| 23 | Bề rộng tối thiểu bằng bề rộng nút neo, tối đa `--layout-sidebar-w`, nhãn dài cắt bằng dấu ba chấm; bo `--radius-md`, bóng `--shadow-3` | **bỏ có chủ đích** — theo NXT tối thiểu `--core-menu-min-width`, rộng theo nhãn dài nhất, không cắt, cuộn trong menu quá mười bốn mục | *chưa có ca* |
| 24 | Hình thức trạng thái mục: hover nền `--color-surface-2`; active nền `--color-surface-3`; chữ khoá `--color-text-disabled` | **bỏ có chủ đích** — theo NXT hover và focus cùng nền `--core-menu-item-bg-hover`, không nền riêng cho active; khoá mờ `--core-opacity-disabled` | *chưa có ca* |
| 25 | Menu giữ popover ở mọi khổ, không đổi sang `Drawer` đáy | **giữ** | *chưa có ca* |
| 26 | Không bẫy focus; `Tab` đóng menu và đi tiếp; menu không mở khi rê chuột | **giữ** — CDK và NXT | *chưa có ca* |
| 27 | Lớp nổi của menu mở từ trong `dialog` hiện trên hộp; thang lớp quyết thứ tự | **giữ** — top layer, thứ tự mở: [`../DESIGN.md`](../DESIGN.md) §6.4 luật 1 | *chưa có ca* cho menu |

## Lịch sử quyết định

| Ngày | Giá trị cũ → giá trị mới | Vì sao |
| --- | --- | --- |
| 2026-11-11 | Mục `danger` chữ đỏ; nhãn nhóm `[coreMenuLabel]` và `header`; lớp nổi mờ vào theo NXT → mục phá huỷ hình như mục thường, vẫn dồn cuối sau vạch ngăn; không nhãn nhóm, không tiêu đề; mở tức thì, đóng mờ 200 ms | Fiori `sap.m.Menu`, `sap.m.Popover` (lô 0b) |
| 2026-11-11 | Bảng *Độ lệch so với NXT* → bảng *Ngoại lệ so với Fiori* | Thứ bậc Fiori → NXT |
| 2026-11-12 | Đóng menu: mờ 200 ms theo `sap.m.Popover` → **đóng tức thì**; menu hàng không có tiêu đề (bỏ `header` ở nơi dùng; input còn trong mã chờ gỡ); neo đổi theo mã (`CoreMenu*`, `menu-list/`, radio khai báo thay vá `role` sau khi hiện) | Số đo runtime Fiori 1.154 (`dong-menu` không chuyển động) thắng câu chữ cũ; phiên chính chốt theo uỷ quyền 2026-11-12 |
| 2026-11-13 | Hình Horizon (mục `danger` chữ thường theo Fiori, bóng `--core-elevation-overlay`, mở tức thì kèm đóng tức thì theo số đo Fiori) → hình iOS: bóng `--core-elevation-pop`, bo `--core-radius-overlay`, mục bo `--core-radius-segment-thumb`, khoá mờ `--core-opacity-disabled`; hai bảng ngoại lệ → bảng *Ngoại lệ so với nguồn hình thức*; mục `danger` chờ `Cần chốt` #6 | ADR-0143 quyết định 5, 10, 11 |
| 2026-11-16 | Mục `danger` hình như mục thường (chờ chốt) → chữ `--core-color-text-danger`; ngoại lệ #3 chờ duyệt → đã duyệt; nền rê chuột chốt `--core-color-bg-surface-hover` | Người dùng chốt `Cần chốt` #6, #7, #8 |
| 2026-11-16 | Menu không có mục điều hướng → thêm kiểu *mục liên kết*: `coreMenuItem` trên `<a routerLink>`, vai `menuitem`, không khoá, không API mới | Người dùng chốt liên kết sang trang phụ nằm trong menu `…` của [`Toolbar.md`](./Toolbar.md) |
| 2026-11-16 | Dòng *Mốc nguồn* theo bản xem trước → trỏ HIG `menus`, `pull-down-buttons`; ngoại lệ #2 (mục khoá), #3 (bề rộng) gỡ vì đã là hàng 59, 68 và LW10 của bảng dịch; thêm nhãn `…` cho mục mở hộp có ô nhập (hàng 42) và quy tắc icon đồng nhất (hàng 61) | ADR-0153 quyết định 11, 12; người dùng chốt hàng 42 ngày 2026-11-16 |
| 2026-11-16 (lượt sau) | `…` cho mục menu: chưa rõ có áp cho mục mở hộp xác nhận không → không áp; `…` chỉ cho mục mở hộp nhập hay chọn | Người dùng chốt `Cần chốt` #10 ngày 2026-11-16 |
| 2026-11-17 | Nền rê `--core-color-bg-surface-hover` → `--core-color-bg-surface-raised-hover`; menu trộn mục radio và mục lệnh: chỉ mục radio có cột dấu tick → cả hộp giữ cột | Bậc `-raised` người dùng chốt 2026-11-17 (theme tối dải rê lõm); căn thẳng mép chữ — mặc định theo đề xuất, người dùng chưa duyệt riêng; kiểm HIG-web 2026-11-16 |
| 2026-11-26 | Bung, thu tức thì; đổi nền mục tức thì → nhịp lớp nổi neo và vai rê mục danh sách của [`../DESIGN.md`](../DESIGN.md) §7 | Người dùng chọn mức Rõ trên bản xem trước chuyển động; ADR-0173, LW15; chỉ trên nhánh dự án |
