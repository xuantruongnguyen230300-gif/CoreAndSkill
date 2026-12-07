---
kind: luat
scope: core
verified: chua-doi-chieu
---

# ValueHelp

🚧 **ĐÃ CHỐT — ĐANG THI CÔNG.** Mã `ValueHelp` đã về ngày 2026-11-10 — component, hàm lọc và dựng hàng, harness theo entry point `value-help` của NXT; không thay component cũ nào ([ADR-0131](../../adr/0131-thay-primeng-bang-component-tu-so-huu-theo-nxt-design-go-primeng-trong-lo-dau-roi-thay-tai-cho-trong-shared-components.md) quyết định 10, pha 3, nhóm D lượt 3). Chưa có người mở tệp này ra đối chiếu trọn với mã nên `verified:` giữ `chua-doi-chieu`. Nhãn còn `🚧` vì nợ ở cột *Còn nợ → sẽ thành*.

**Viết lại theo Fiori Horizon 1.154 ngày 2026-11-11 (lô 0b) — `sap.m.SelectDialog`, `sap.m.TableSelectDialog`; ô mở bằng icon `value-help` (`sap.m.Input` `showValueHelp`).** Hộp chọn là một hộp thoại riêng: chân theo [`Dialog.md`](./Dialog.md) — Huỷ **trước**, nút chính "Chọn" **sau**, dồn phải (bảng dịch hàng 35, `sheets` và `alerts`); không nút ✕. Theo Q2 không còn ngăn kéo, nên chế độ "một bước trong ngăn kéo" (`step`) hết; từ hộp thoại form, hộp chọn mở chồng lên. Tìm cục bộ hay phía máy chủ, chọn một hay nhiều, giá trị trả về giữ nguyên.

Đọc mã 2026-11-10, chỉ bằng đọc mã (không chạy ứng dụng). Neo bằng chuỗi tìm được trong tệp; thư mục `src/FE/src/app/shared/components/value-help/`.

| Mục trong spec | Có thật hôm nay (đọc mã 2026-11-10) | Còn nợ → sẽ thành |
| --- | --- | --- |
| Lớp và selector | `src/FE/src/app/shared/components/value-help/value-help.component.ts`, chuỗi `selector: 'core-value-help'`, chuỗi `export class ValueHelpComponent<T, K = string>` | Không còn nợ |
| Ghép component có sẵn | `src/FE/src/app/shared/components/value-help/value-help.component.html`, chuỗi `<core-search`, chuỗi `<core-checkbox`, chuỗi `<core-empty-state`, chuỗi `table coreTable`, chuỗi `<core-table-scroll` | Không còn nợ |
| Lọc không dấu và tô đoạn khớp | `src/FE/src/app/shared/components/value-help/value-help-model.ts`, chuỗi `matchesQuery(query`, chuỗi `highlightMatch(` | Không còn nợ |
| Chọn nhiều, dải Shift | `src/FE/src/app/shared/components/value-help/value-help-model.ts`, chuỗi `export function applySelection<K>(` | Không còn nợ |
| Số theo ngôn ngữ | `src/FE/src/app/shared/components/value-help/value-help.component.ts`, chuỗi `injectCoreLocale()`, chuỗi `displayNumber(` | Không còn nợ — *Cần chốt* 2 đã trả lời |
| Bước trong ngăn kéo | `src/FE/src/app/shared/components/value-help/value-help.component.ts`, chuỗi `readonly step = input(`, chuỗi `readonly cancelled = output<void>()` | Chưa có nơi chứa nào (hộp thoại, ngăn kéo) dùng — spec màn |
| Style và token | `src/FE/src/app/shared/components/value-help/value-help.component.scss`, chuỗi `@layer core.components`; `src/FE/src/app/shared/components/value-help/_token.scss`, chuỗi `$row-height: var(--core-value-help-row-height,` | Cặp tương phản `text.link` / `bg.selected` §12.6: đã tính 2026-11-10 — *Cần chốt* 1. **Dải đầu hàng đang chọn — đã kiểm 2026-11-11 (*Cần chốt* 6 (2)):** hàng `aria-current="true"` của `ValueHelp` (chọn một) **nhận** dải `--core-table-row-current-indicator` (`src/FE/src/app/shared/components/table/_token.scss`, chuỗi `$row-current-indicator: var(--core-table-row-current-indicator,`) mà `src/FE/src/app/shared/components/table/table-native.component.scss`, chuỗi `#{tp.$row-current-indicator};`, vẽ cho `tbody tr[aria-current='true'] > :first-child`: test-engineer đo trên trang trưng bày `/trung-bay` mục `#value-help`, ở cả hai theme, màu dải khớp màu đã giải của `border.selected`; nền `--core-value-help-current-bg` (`value-help.component.scss`, chuỗi `.value-help__row[aria-current='true']`) thắng nền hàng của `Table`. Nên **không** thêm `--core-value-help-current-indicator`: `grep -rn 'value-help-current-indicator' src/FE/src` không in dòng nào. **Giới hạn của phép kiểm:** đo tại chỗ trên trang trưng bày, **chưa đo trong hộp thoại** — các tỉ lệ của dải trên nền hộp thoại (`bg.surface-raised`) ở *Cần chốt* 6 là số tính từ màu đã giải, chưa phải số đo lúc chạy trong hộp thoại |
| Hàng chọn nhiều cao bằng hàng chọn một (mục *Kích thước*; viết 2026-11-17) | Có (đọc mã 2026-11-17): `src/FE/src/app/shared/components/value-help/src/value-help.scss`, chuỗi `.core-value-help td.core-table__select {` mang `padding-block: 0` — sửa sau lần đo 2026-11-16 thấy hàng chọn nhiều cao hơn | Chưa đo lại bằng trình duyệt — `test-engineer` |
| Dấu ✓ của hàng hiện tại (chốt 2026-11-10, *Cần chốt* 6) | `value-help.component.html`, chuỗi `<core-icon name="check" class="value-help__current" />` đứng sau `.value-help__pick`, trong nhánh chọn một, khi `row.current`; chuỗi `[attr.aria-current]="row.current ? 'true' : null"`. `value-help.component.scss`, chuỗi `.value-help__current` (cỡ `--core-size-icon-sm`, lề đầu `--core-space-gap-xs`, màu `--core-value-help-pick-text`, `vertical-align: middle`) và chuỗi `.value-help__row[aria-current='true']` đặt nền `--core-value-help-current-bg`. Không token mới. Icon trang trí, không `label`. Ca ở `value-help.component.spec.ts`, khối `ValueHelpComponent — dấu ✓ của hàng hiện tại` | Không còn nợ |
| Harness | `src/FE/src/app/shared/components/value-help/value-help.harness.ts`, chuỗi `export class ValueHelpHarness` | Không còn nợ |
| Test | `value-help.component.spec.ts` cùng thư mục | Không còn nợ |
| Thứ tự nút ở chân hộp chọn — bảng dịch hàng 35, HIG `sheets`, `alerts` (đọc 2026-11-16) | Spec cũ của tệp này ghi "Chọn trước, Huỷ sau" theo Fiori; mã `Dialog` còn đặt nút xác nhận trước Huỷ ở hộp xác nhận (`Dialog.md`, hàng *Thứ tự nút ở chân* — chưa theo spec). Chân hộp chọn do nơi dùng đặt, không ở `value-help.component.html` | Huỷ trước, "Chọn" sau, dồn phải — theo `Dialog.md`; `frontend-expert` khi dựng hộp chọn đầu tiên ở một màn |
| Hộp chọn mở chồng trên hộp thoại form; `step` hết (Fiori, Q2) | **Chưa** — `src/FE/src/app/shared/components/value-help/value-help.component.ts`, chuỗi `readonly step = input(false, { transform: booleanAttribute });` (đọc mã 2026-11-11) | **Nợ FE lô 2–3:** bỏ `step`; nơi dùng trong form tạo mở hộp chọn chồng lên hộp thoại |

**Nền:** tự dựng — chép từ entry point `value-help` của NXT. Component là **nội dung** của một hộp thoại (một bước trong ngăn kéo — hết theo Q2), **không tự mở lớp phủ**: nó chỉ ghép [`Search.md`](./Search.md), thẻ `<table>` gốc cùng lớp kiểu dáng bảng ở CSS toàn cục — **không** dùng [`DataGrid.md`](./DataGrid.md), vì hộp có ô tìm riêng, thu hẹp bằng gõ, không lật trang (ADR-0145 quyết định 1) —, [`Checkbox.md`](./Checkbox.md), [`EmptyState.md`](./EmptyState.md) và [`Button.md`](./Button.md). Không CDK riêng, không thư viện UI. Thư mục: `src/FE/src/app/shared/components/value-help/`. **Phụ thuộc:** `search` (đã có), `table` (đã có), `checkbox` (đã có), `empty-state` (pha 3, nhóm khác) và hai hàm `matchesQuery`, `highlightMatch` của [`Search.md`](./Search.md), [`Combobox.md`](./Combobox.md).

**Mốc nguồn:** HIG không có trang tương ứng — suy diễn từ `sheets` và `lists-and-tables` (đọc 2026-11-16); giá trị: tự dựng, bản xem trước không có mẫu; token: nhóm `--core-value-help-*`.

---

## Mục đích

Chọn đúng một hay nhiều mục từ một danh mục lớn có nhiều thuộc tính — tìm theo mọi cột không phân biệt dấu, thấy đủ thuộc tính để phân biệt hai mục trùng tên, rồi chọn.

## Khi nào dùng / khi nào KHÔNG dùng

| Dùng | Không dùng |
| --- | --- |
| Hơn khoảng 200 mục, **hoặc** cần từ ba thuộc tính trở lên mới nhận ra mục — nhân viên, hợp đồng, tài sản; tên dễ trùng ("Nguyễn Văn An – Kế toán" với "Nguyễn Văn An – Kho hàng") | 🛑 Không quá 200 mục, một hai thuộc tính → [`Combobox.md`](./Combobox.md): gõ để lọc ngay trong ô |
| Mở từ nút "Mở danh sách đầy đủ" của `Combobox` (`valueHelp`), hoặc từ nút "Chọn …", "Thêm …" cạnh danh sách đã chọn | 🛑 Lọc danh sách của trang — không chọn giá trị để lưu → [`Search.md`](./Search.md) cộng [`Filter.md`](./Filter.md) |
| | 🛑 Cần tab, bộ lọc nâng cao theo điều kiện (khoảng, loại trừ), nút "Thêm mới" ngay trong lúc chọn → dựng trang riêng |

**Tầng lồng nhau** ([`../COMPONENTS.md`](../COMPONENTS.md) §2.4): tầng 3 (vùng) — nó lồng `Search` (tầng 1), bảng và `EmptyState` (tầng 2). Nó nằm **trong** một lớp nổi tầng 5 của nơi đặt, không phải lớp nổi.

### Đặt ở đâu — một quyết định, hai nơi

| Trường nằm ở | Đặt `core-value-help` trong | Lý do |
| --- | --- | --- |
| Trang (form trang, thanh công cụ) | `DialogService.open` với `core-dialog-layout [closable]="false"`, `size="lg"` — [`Dialog.md`](./Dialog.md) | Một lớp modal. Hộp không có nút "Đóng" nên ô tìm là phần tử đầu tiên nhận focus; `Esc` = "Huỷ"; đóng thì focus về nút đã mở |
| Hộp thoại form tạo, sửa | `DialogService.open` — **hộp chọn riêng mở chồng lên hộp thoại form**, cùng khung như dòng trên; [`Dialog.md`](./Dialog.md) cho phép đúng ca này | Fiori `sap.m.SelectDialog`, `sap.m.TableSelectDialog` là một hộp thoại riêng. Đóng hộp chọn thì focus về ô của form. `step` (một bước trong ngăn kéo) hết theo Q2 |

Đã cân và loại, theo NXT: popover lớn không modal neo vào trường — chật trong ngăn kéo, focus và `Esc` phức tạp, che mất form. Trong bước: `Esc` khi ô tìm trống (`step`) phát `cancelled` để quay lại form, **không** đóng ngăn kéo; khi vào bước, focus vào ô tìm; khi quay lại, nơi dùng đưa focus về trường đã mở (`combobox.focus()`).

## Biến thể

Không có biến thể màu. Hai chế độ chọn và hai cách tìm:

| Công tắc | Giá trị | Dùng khi · chân của nơi chứa |
| --- | --- | --- |
| `multiple` | `false` (mặc định) | Một người phê duyệt, một quản lý trực tiếp. Chân chỉ có "Huỷ": chọn một hàng là xong, không cần nút "Chọn" |
| | `true` | Nhiều người nhận, nhiều nhân viên áp dụng. Chân: "Huỷ" + "Chọn N …" (`primary`, khoá khi N = 0). `values` là **bản nháp**; nơi dùng chỉ áp vào trường khi bấm "Chọn"; "Huỷ" bỏ bản nháp |
| `searchMode` | `local` (mặc định) | `items` là toàn bộ danh mục; lọc bằng `matchesQuery` trên **mọi cột đang hiện** |
| | `server` | `items` là kết quả máy chủ trả; component hiện nguyên `items`, nơi dùng tải lại khi `query` đổi. Tìm không dấu lúc này là việc của **BE** — FE gửi nguyên chuỗi gõ |

Ngoài ra `step` — **hết** theo Q2 (không còn ngăn kéo). Không có cỡ riêng: bảng theo mật độ gọn.

## Kích thước

| Khoản | Giá trị |
| --- | --- |
| Hàng bảng | Cao `--core-data-grid-row-height` — cùng token hàng với [`DataGrid.md`](./DataGrid.md); không khai lại. **Chọn một và chọn nhiều cùng cao:** ô của cột ô tick không đệm dọc — vùng bấm `--core-size-control-sm` của ô tick nằm gọn trong hàng, ô tick không phình hàng ([`Checkbox.md`](./Checkbox.md) mục *Ổn định bố cục*, như cột chọn của `DataGrid`) |
| Vùng bảng trong hộp thoại | Cao đúng mười lần `--core-value-help-row-height`, cố định: hộp **không đổi chiều cao khi gõ lọc** |
| Số cột | Tối đa bốn đến năm; mã và tên đứng hai cột đầu |

## Trạng thái

| Trạng thái | Xử lý | Áp dụng |
| --- | --- | --- |
| `default` | Kết quả **nạp sẵn khi mở** (không đòi gõ trước). Ô tìm; dòng kết quả chữ `--core-value-help-summary-text`; bảng tiêu đề dính; chữ `ghi chú` (`hint`) dưới ô tìm cùng màu. Đoạn khớp chữ tìm tô đậm hơn, chữ `--core-value-help-match-text` | Có |
| `hover` | Hàng nền hover của `Table`, đổi mượt hai chiều theo hàng *Mục danh sách* của [`../DESIGN.md`](../DESIGN.md) §7 — vai `item-hover`, LW15 (người dùng chốt 2026-11-26, [ADR-0173](../../adr/0173-nhanh-du-an-chuyen-dong-muc-ro-tran-350-ms-chieu-ra-theo-duong-dong-cua-cdk-chuyen-trang-view-transitions-goc-do-tren-gpu-vuot-ngan-sach-thi-giam-dung-cho.md), chỉ trên nhánh dự án; 🚧 mã chưa đổi); khác hàng `DataGrid`, vốn tức thì. Nút tên chọn một gạch chân, chữ `--core-value-help-pick-text-hover`. **Bọc trong `@media (hover: hover)`** | Có |
| `focus-visible` | Vòng focus `--core-focus-ring-*` trên ô tìm, nút tên, ô đánh dấu, nút "Bỏ chọn tất cả"; hàng chứa focus nền hover | Có |
| `active` | Không áp dụng. Chọn là xong, không có trạng thái nhấn riêng | Không |
| `disabled` | Không áp dụng. Danh mục chỉ chứa mục chọn được; mục không chọn được thì **lọc ra ở nguồn**, không hiện xám | Không |
| `loading` | `loading` bật: `<table>` `aria-busy="true"` và mờ; chưa có hàng nào thì hiện hàng giữ chỗ `tbody[coreTablePlaceholder]` — sau luật chờ `deferredLoading()` (chờ 1000ms, giữ tối thiểu 500ms; [`Skeleton.md`](./Skeleton.md) *Cần chốt* 4; đọc mã 2026-11-11: `value-help.component.ts`, chuỗi `hienKhungCho = deferredLoading(`); dòng kết quả đọc "Đang tải…" đặt ngay theo `loading` thật | Có |
| `error` | Không áp dụng cho chính component. Lỗi tải danh mục do **nơi dùng** hiện bằng `Alert` trong thân của nơi chứa | Không |
| `empty` | `EmptyState` cỡ gọn: "Không có kết quả khớp “…”" kèm gợi ý và nút "Xoá tìm kiếm"; danh mục thật sự trống (không chữ tìm) thì "Chưa có dữ liệu" | Có |
| *đã chọn* (thêm) | Chọn nhiều: ô đánh dấu + `aria-selected` + nền chọn của bảng; "Đã chọn: N" trên nền `--core-value-help-bar-bg` chữ `--core-value-help-bar-text`, đứng yên trên bảng (không cuộn đi). Chọn một: hàng là giá trị hiện tại mang `aria-current="true"`, nền `--core-value-help-current-bg` và **dấu ✓** (`core-icon` tên `check`, chữ `--core-value-help-pick-text`, cỡ `--core-size-icon-sm`, cách nút tên `--core-space-gap-xs`) đứng sau nút tên — kênh hình dạng, không chỉ màu (chốt 2026-11-10; *Cần chốt* 6) | Có |
| `readonly` | Không áp dụng. Chỉ xem một danh mục thì dùng bảng, không dùng ValueHelp | Không |

## Token dùng

> 📖 Giá trị token ngữ nghĩa: [`../DESIGN.md`](../DESIGN.md) §12.3; token riêng chỉ là bí danh tới chúng, mặc định ở `_token.scss` của component. Hàng bảng, tiêu đề dính, nền chọn lấy token của bảng `table`.

| Nhóm | Token |
| --- | --- |
| Riêng | `--core-value-help-row-height` · `--core-value-help-summary-text` · `--core-value-help-bar-bg` · `--core-value-help-bar-text` · `--core-value-help-pick-text` · `--core-value-help-pick-text-hover` · `--core-value-help-current-bg` · `--core-value-help-radius` · `--core-value-help-match-text` |
| Ngữ nghĩa đọc thẳng (ADR-0133) | `--core-typography-{caption,label-sm}` · `--core-space-gap-{xs,sm}` · `--core-space-inset-{xs,sm}` · `--core-size-icon-sm` · `--core-layout-scroll-region-min` |
| Bảng, ô tìm, ô đánh dấu, `EmptyState` | Token của chính chúng — `ValueHelp` **không** đọc, chỉ ghép |

Cặp tương phản cần có ở §12.6: chữ nút tên (`text.link`) trên nền hàng đang chọn (`bg.selected`) — NXT đo được cao hơn 5,4:1 ở mọi chế độ nhưng chưa ghi trong danh mục cặp.

## Responsive

| Ngưỡng | Hành vi |
| --- | --- |
| Hộp thoại | Cỡ `lg` của `Dialog`; chiều cao vùng bảng cố định theo hàng |
| Mọi ngưỡng, màn hẹp | Bảng **cuộn ngang** trong vùng cuộn; ô không xuống dòng; cột tên là cột thứ hai nên vẫn thấy cùng cột mã. NXT chưa đổi bảng thành danh sách hai dòng trên màn hẹp — việc còn mở |

## Accessibility

APG: [`table`](https://www.w3.org/WAI/ARIA/apg/patterns/table/) (bảng native) đặt trong [`dialog-modal`](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/) do nơi chứa lo.

| Khoản | Yêu cầu |
| --- | --- |
| Focus khi mở | Ô tìm — phần tử tương tác đầu tiên. Hộp thoại: `first-tabbable` (hộp không có nút "Đóng"); bước ngăn kéo: `step` tự focus |
| Bảng | `<table>` gốc có `aria-label` = `caption`; vùng cuộn có tên và nhận focus để cuộn bằng phím. Cột tên là `th scope="row"` (cột `rowHeader`) |
| Chọn một | Nút trong ô tên có tên "Chọn <tên>" — chứa chữ nhìn thấy (WCAG 2.2 SC 2.5.3). Bấm vào bất kỳ đâu trên hàng cũng chọn (tiện cho chuột); bàn phím và trình đọc màn hình luôn có nút. Hàng hiện tại có `aria-current="true"` (nguồn trạng thái cho trình đọc màn hình); dấu ✓ là icon trang trí, không `label`, không tên truy cập thêm |
| Chọn nhiều | Ô đánh dấu từng hàng tên "Chọn <tên>"; ô ở tiêu đề "Chọn tất cả kết quả đang hiện", có trạng thái hỗn hợp. Hàng đã chọn `aria-selected="true"` (để tô nền; trạng thái đọc qua ô đánh dấu) |
| Vùng báo | Dòng kết quả `role="status"`: "128 kết quả", "Hiện 200 / 1.250 kết quả. Gõ thêm để thu hẹp.", "Đang tải…". "Đã chọn: N" cũng `role="status"` |
| Thứ tự Tab | Ô tìm → nút "Bỏ chọn tất cả" → ô đánh dấu ở tiêu đề → nút/ô đánh dấu từng hàng → chân của nơi chứa |
| Số | Định dạng `vi-VN`: "1.250 kết quả" |
| Chữ | Mọi chuỗi qua khoá dịch — bảng *Khoá i18n* |

**Bản đồ phím** — `↑`/`↓` giữa hàng là phím tắt **thêm** trên thứ tự Tab thường (bảng không phải grid); tự viết vì phần tử nhận focus của mỗi hàng là nút hay ô đánh dấu native nằm trong component khác.

| Phím | Hành vi |
| --- | --- |
| Gõ | Lọc trên mọi cột, không phân biệt dấu; dòng kết quả đọc số kết quả |
| `↓` trong ô tìm | Tới nút / ô đánh dấu của hàng đầu |
| `↓` / `↑` trong bảng | Hàng kế, hàng trước; `↑` ở hàng đầu về ô tìm |
| `Home` / `End` trong bảng | Hàng đầu, hàng cuối |
| `Enter` trong ô tìm, chọn một | Còn đúng **một** kết quả: chọn luôn |
| `Enter` / `Space` | Trên nút tên (chọn một): chọn hàng → `picked`. Trên ô đánh dấu (nhiều): chọn / bỏ hàng |
| `Shift+Space` / `Shift`+bấm, chọn nhiều | Áp cùng trạng thái cho cả dải từ hàng bấm trước tới hàng này |
| `Esc` | Ô tìm có chữ: xoá chữ ([`Search.md`](./Search.md)). Trống: hộp thoại → đóng (= "Huỷ"); `step` → `cancelled`, **không** đóng ngăn kéo |

## API

Selector `core-value-help` — không cần ngữ nghĩa của một phần tử gốc nên không dùng selector thuộc tính. Generic `ValueHelpComponent<T, K = string>` (`T` kiểu bản ghi, `K` kiểu khoá), tệp `value-help/value-help.component.ts` ([`../../quy-uoc/fe-ui-conventions.md`](../../quy-uoc/fe-ui-conventions.md) §1.5). Kiểu xuất cùng thư mục: `ValueHelpColumn<T>`, `ValueHelpTexts`.

| Tên | Chiều | Kiểu | Mặc định | Ghi chú |
| --- | --- | --- | --- | --- |
| `items` | `input` | `readonly T[]` | `[]` | Bản ghi: toàn bộ (`local`) hay kết quả máy chủ trả (`server`) |
| `columns` | `input.required` | `readonly ValueHelpColumn<T>[]` | Không có mặc định — bắt buộc | Cột hiển thị, tối đa bốn đến năm; mã và tên đứng đầu |
| `itemKey` | `input.required` | `(item: T) => K` | Không có mặc định — bắt buộc | Khoá lưu lại |
| `itemLabel` | `input.required` | `(item: T) => string` | Không có mặc định — bắt buộc | Tên đọc lên: "Chọn Nguyễn Văn An" |
| `caption` | `input.required` | `string` | Không có mặc định — bắt buộc | Tên bảng và vùng cuộn: "Nhân viên". Chuỗi đã dịch |
| `multiple` | `input` | `boolean` | `false` | Quên khai thì ra chọn một — sai theo hướng an toàn |
| `value` | `model` | `K \| null` | `null` | Chọn một: giá trị hiện tại (hàng có `aria-current`); đổi khi chọn |
| `values` | `model` | `K[]` | `[]` | Chọn nhiều: **bản nháp** lựa chọn |
| `query` | `model` | `string` | `''` | Chữ tìm; đặt sẵn bằng chữ người dùng đã gõ ở ô gốc (`valueHelpRequested` của `Combobox`) |
| `searchMode` | `input` | `'local' \| 'server'` | `'local'` | Mục *Biến thể* |
| `debounce` | `input` | `number` — mili giây | `0` | Độ trễ cập nhật `query`; cỡ 250 khi mỗi lần gõ gọi máy chủ |
| `loading` | `input` | `boolean` | `false` | Bảng `aria-busy`; hàng giữ chỗ khi chưa có hàng nào |
| `total` | `input` | `number \| undefined` | `undefined` | `server`: tổng số kết quả máy chủ có — để nói "Hiện 50 / 1.250" |
| `limit` | `input` | `number` | `200` | `local`: số hàng hiện tối đa; nhiều hơn thì nhắc gõ thêm để thu hẹp |
| `hint` | `input` | `string \| undefined` | `undefined` | Ghi chú dưới ô tìm, ví dụ lọc cố định ẩn: "Chỉ hiện nhân viên đang làm việc". Chuỗi đã dịch |
| `step` | — | — | — | **Hết** theo Q2 — không còn ngăn kéo; hộp chọn mở chồng lên hộp thoại form. Gỡ ở lô 2 |
| `texts` | `input` | `Partial<ValueHelpTexts>` | `{}` | Ghi đè từng chuỗi cho **một** thể hiện; chuỗi vắng lấy từ khoá dịch |
| `picked` | `output` | `T` | — | Chọn một: người dùng đã chọn một hàng (`value` đã đổi). Nơi chứa đóng hộp hay quay lại form |
| `cancelled` | `output` | `void` | — | Chỉ khi `step`: `Esc` khi ô tìm trống |
| `focus()` | method | `() => void` | — | Focus ô tìm |

`ValueHelpColumn<T>` = `{ id: string; header: string; value: (item: T) => string \| number \| null \| undefined; numeric?: boolean; rowHeader?: boolean }`. Ô trống hiện "—". `numeric` căn phải với chữ số cùng độ rộng. Cột `rowHeader` (mặc định cột đầu) là `th scope="row"`. `header` là chuỗi đã dịch.

**Lọc cục bộ** dùng `matchesQuery(query, ...mọi cột)` — mọi từ của chữ tìm có trong ít nhất một cột, không phân biệt hoa thường, dấu, thứ tự từ — và tô đậm đoạn khớp bằng `highlightMatch` ([`Combobox.md`](./Combobox.md)). **Lọc phía máy chủ** (`searchMode = 'server'`) thì tìm không dấu nằm ở BE: FE gửi nguyên văn chuỗi gõ, không lọc lại kết quả — cùng luật với [`Search.md`](./Search.md) mục *Form*.

**Form:** không cài `ControlValueAccessor` — nó là nội dung của hộp chọn, giá trị đi qua `model()` và nơi chứa áp vào trường (`Combobox` hay ô của form) khi người dùng chốt. Component **dumb** ([`../COMPONENTS.md`](../COMPONENTS.md) §5): không gọi HTTP, không biết endpoint; nơi dùng tải `items`, giữ **một** dòng yêu cầu và bỏ kết quả của lời tìm cũ.

### Khoá i18n

Khoá nằm dưới `chung.chonGiaTri`; "Đang tải…" dùng khoá **đã có** `chung.dangTai`, "Huỷ" là `chung.huy`.

| Khoá | Câu | Tham số | Dùng ở |
| --- | --- | --- | --- |
| `chung.chonGiaTri.tim` | Tìm kiếm | — | Nhãn ô tìm |
| `chung.chonGiaTri.goiY` | Tìm theo mọi cột | — | Placeholder ô tìm |
| `chung.chonGiaTri.khongCoKetQua` | Không có kết quả | — | Dòng kết quả khi tổng bằng 0 |
| `chung.chonGiaTri.hienMotPhan` | Hiện {{hien}} / {{tong}} kết quả. Gõ thêm để thu hẹp. | `hien`, `tong` | Dòng kết quả khi chưa hiện hết |
| `chung.chonGiaTri.tongKetQua` | {{tong}} kết quả | `tong` | Dòng kết quả khi hiện hết |
| `chung.chonGiaTri.daChon` | Đã chọn: {{soLuong}} | `soLuong` | Thanh "Đã chọn" |
| `chung.chonGiaTri.boChonTatCa` | Bỏ chọn tất cả | — | Nút trên thanh "Đã chọn" |
| `chung.chonGiaTri.chonTatCa` | Chọn tất cả kết quả đang hiện | — | Tên ô đánh dấu ở tiêu đề |
| `chung.chonGiaTri.chon` | Chọn {{ten}} | `ten` | Tên ô đánh dấu của hàng và nút tên chọn một |
| `chung.chonGiaTri.trongTieuDe` | Không có kết quả khớp “{{chuoi}}” | `chuoi` | Tiêu đề `EmptyState` khi có chữ tìm |
| `chung.chonGiaTri.trongChuaCoDuLieu` | Chưa có dữ liệu | — | Tiêu đề `EmptyState` khi danh mục trống |
| `chung.chonGiaTri.trongGoiY` | Thử tìm theo mã, hoặc gõ ít chữ hơn. | — | Mô tả `EmptyState` |
| `chung.chonGiaTri.xoaTimKiem` | Xoá tìm kiếm | — | Nút của `EmptyState` |

Chữ của **nơi chứa** — tiêu đề hộp ("Chọn người phê duyệt" khi chọn một; "Chọn các nhân viên áp dụng" khi chọn nhiều), nút "Chọn 3 nhân viên" (không "OK") — do màn truyền, đã dịch.

### Harness

| Lớp | `hostSelector` | Thành viên |
| --- | --- | --- |
| `ValueHelpHarness` | `core-value-help` | `getQuery()`; `setQuery(chữ)`; `getSummary()`; `getRows()` (ô từng cột, đã chọn, hiện tại); `pick(khoá)`, `toggle(khoá)`; `getSelectedCount()`; `clearSelection()`; `isLoading()`; `isEmpty()`; `focus()` |

### Checklist API

[`../../wiki-core/fe/05-component-library.md`](../../wiki-core/fe/05-component-library.md) §6.1, luật F70:

| # | Mục | Ở `ValueHelp` |
| --- | --- | --- |
| 1 | Bốn quy ước | Có: `input()`, `model()`, `output()` dạng hàm; `input.required` cho `columns`, `itemKey`, `itemLabel`, `caption`; tên trung tính nghiệp vụ ("nhân viên" chỉ là ví dụ minh hoạ, không vào mô hình); không `ViewChild` để với vào con |
| 2 | Điểm mở rộng | Có, hạn chế: cột khai bằng `ValueHelpColumn.value` (dữ liệu). Ô tuỳ biến bằng `ng-template` **chưa có** — NXT không có, chưa nơi dùng cần; thêm `cellTemplate` khi cần |
| 3 | `ControlValueAccessor` | Không áp dụng — đoạn *Form* ở trên |
| 4 | `input()`, `model()`, `output()` | Có: `value`, `values`, `query` là `model()`; `picked`, `cancelled` là `output()` |
| 5 | Chuỗi qua khoá dịch | Có: bảng *Khoá i18n*; `texts` ghi đè một thể hiện |
| 6 | Token tầng component | Có: bảng `value-help` |
| 7 | Harness | Có: `ValueHelpHarness` |
| 8 | API công khai ổn định | Đổi tên hay kiểu một input, output, `ValueHelpColumn`, hay khoá dịch là thay đổi phá vỡ: mục *Dự án phải làm gì* trong `CHANGELOG.md` ([`../../quy-uoc/repo-artifact.md`](../../quy-uoc/repo-artifact.md) §15.2) |

## Danh sách hành vi của bản cũ

[ADR-0131](../../adr/0131-thay-primeng-bang-component-tu-so-huu-theo-nxt-design-go-primeng-trong-lo-dau-roi-thay-tai-cho-trong-shared-components.md) quyết định 17. **Không áp dụng:** cột *thay cho* của hàng `value-help` là `—`; không component cũ nào bị xoá. Đọc 2026-11-10: dưới `src/FE/src/app` không có mã, unit test, spec ghim hay nơi dùng nào của "chọn từ danh sách đầy đủ"; chọn nhân viên, vai trò hôm nay đi qua `Autocomplete`, được phân loại ở [`Combobox.md`](./Combobox.md). Hành vi chọn một giá trị lưu lại — `forceSelection`, chữ gõ dở không thành khoá — ở `Combobox`; nơi hai component gặp nhau là nút `valueHelp`.

## Ngoại lệ so với nguồn hình thức

Không có. Hộp chọn mở chồng trên hộp thoại form là ca có tên mà `Dialog.md` cho phép, nên không thành ngoại lệ của hàng 66 (`sheets`: một sheet một lúc); chân hộp theo hàng 35.

## Ổn định bố cục, hiệu năng

| Trạng thái | Dời bố cục? | Vì sao |
| --- | --- | --- |
| Gõ lọc, tải, rỗng | Không | Vùng bảng cao cố định mười hàng; tải và rỗng hiện trong vùng đó |
| Hộp thoại, tooltip | Không | Lớp nổi, không chiếm chỗ |
| Thanh *Đã chọn: N* | Chưa chốt | `Cần chốt` 8 |

Luật CSS ADR-0146: không `backdrop-filter`; `box-shadow` tối đa hai lớp; chuyển động chỉ `transform`, `opacity` và nền hàng khi rê theo vai `item-hover` (§7, LW15). Ngân sách DOM của hộp (`limit` mặc định 200 hàng) chưa đo — `Cần chốt` 7.

## Do / Don't

- ✅ Nạp sẵn kết quả khi mở; đặt chữ đã gõ ở ô gốc vào `query`.
- ✅ Hiện đủ thuộc tính để phân biệt hai mục trùng tên: tối đa bốn đến năm cột, mã và tên đứng đầu.
- ✅ Lọc cố định ẩn (chỉ nhân viên đang làm việc, đúng pháp nhân, trong phạm vi quyền) **không** hiện thành bộ lọc sửa được; có thể gây bất ngờ thì nói ở `hint`.
- ✅ Chọn nhiều: nơi chứa có "Huỷ" và "Chọn N …"; huỷ thì bỏ bản nháp.
- ✅ Từ hộp thoại form, mở hộp chọn chồng lên — đóng thì đưa focus về trường đã mở.
- ❌ Không dựng hộp chọn thành một bước thay nội dung form (`step` hết theo Q2).
- ❌ Không tự mở lớp phủ — `ValueHelp` chỉ là nội dung.
- ❌ Không `import` `ValueHelp` để chọn ≤ 200 mục hai thuộc tính — dùng `Combobox`.
- ❌ Không lọc lại kết quả máy chủ ở FE, không bỏ dấu chuỗi trước khi gửi.
- ❌ Không nút "OK": nút xác nhận nói việc làm ("Chọn 3 nhân viên").

## Cần chốt

| # | Câu hỏi | Ai trả lời được |
| --- | --- | --- |
| 1 | ~~Hàng tương phản `text.link` / `bg.selected` vào §12.6~~ **Đã tính 2026-11-10 (`design-expert`):** bảng token `value-help` ở [`../DESIGN.md`](../DESIGN.md) §12.5 đã vào mã (`value-help/_token.scss`). `text.link` / `bg.selected` 6.07:1 sáng, 5.49:1 tối (bảng đầu §12.6, số của NXT); nút tên và đoạn khớp trên các nền thật của hàng (hộp thoại, hover, hàng hiện tại) có ở bảng thứ hai và đạt. Cặp trượt: hàng 6 | Đã trả lời |
| 2 | `ValueHelp` định dạng số `1.250` theo `vi-VN`; spec `Format` (pha 3, nhóm khác) quyết đường định dạng số chung. Hai bên chốt cùng một đường, không để `ValueHelp` giữ `Intl` riêng | `design-expert` nhóm `format`; `frontend-expert` |
| 3 | Chưa nơi dùng nào ở Core. Khi màn đầu tiên dùng `searchMode = 'server'`, **card hợp đồng của endpoint danh mục đó** phải khai: tìm không dấu trên những cột nào, mọi từ khớp ở đâu cũng được, trả `total`, và giới hạn số hàng một lần. Đây là việc BE của lượt màn, không thuộc pha 5 | `architect`, khi viết card của endpoint đầu tiên |
| 4 | Dịch vụ tiện dụng `ValueHelpDialog.open(config)` (dựng sẵn hộp thoại và chân) — NXT cân nhắc "khi dùng thật". Chưa làm; thêm khi hai nơi dùng lặp cùng một khuôn | `frontend-expert`, khi có nơi dùng thứ hai |
| 5 | NXT ghi việc còn mở: bộ lọc theo cột (ẩn sau nút "Bộ lọc") và "Chỉ xem mục đã chọn" (P2); bảng dạng danh sách hai dòng trên màn hẹp; `FocusKeyManager` thay phím `↑`/`↓` tự viết khi bảng có roving `tabindex`; `aria-labelledby` của ngăn kéo trỏ tiêu đề bước. Không làm trong lượt này | Dự án đầu tiên gặp nhu cầu |
| 6 | **Đã chốt 2026-11-10, hai phần (phiên chính, theo lời duyệt chung của người dùng về giao diện theo NXT, nhật ký ở [`../../adr/nhat-ky-quyet-dinh.md`](../../adr/nhat-ky-quyet-dinh.md)).** (1) **Dấu ✓ — chốt, theo NXT:** hàng là giá trị hiện tại (chọn một) vẽ dấu ✓ (`core-icon` tên `check`) cạnh nút tên. Nguồn NXT: `packages/ui/value-help/src/value-help.ts` vẽ `nxt-icon` tên `check` lớp `nxt-value-help__current` sau nút tên, `value-help.css` ghi chú "selected background + check, not colour alone"; cỡ icon `--nxt-size-icon-sm`, lề đầu `--nxt-space-gap-xs`, màu `--nxt-value-help-pick-text` — cả ba đã có tương ứng ở bảng `value-help` và token ngữ nghĩa của spec này, **không token mới**. Dấu ✓ là kênh hình dạng không phụ thuộc màu (WCAG 1.4.1). Đã ghi vào dòng *đã chọn* ở *Trạng thái* và mục *Accessibility*; mã đã theo 2026-11-10 (hàng *Dấu ✓ của hàng hiện tại* ở đầu tệp). (2) **Dải đầu hàng `--core-value-help-current-indicator` — điều kiện đã đóng 2026-11-11, không thêm token:** điều kiện là bản chạy cho thấy hàng không nhận dải `aria-current` của `Table`; test-engineer đo trên trang trưng bày (`#value-help`, hai theme) thì hàng **nhận** dải — chi tiết và giới hạn (chưa đo trong hộp thoại) ở cột *Còn nợ → sẽ thành* hàng *Style và token*. Mô tả và số đo dưới đây giữ làm bằng chứng cho phần (2). Hàng đang là giá trị của trường (chọn một): nền `--core-value-help-current-bg` (`bg.selected`) trên nền hộp thoại (`bg.surface-raised`) là 1.09:1 sáng, 1.04:1 tối — dưới 3:1 nếu nền là chỉ báo duy nhất (WCAG 1.4.11). Kênh thứ hai dự kiến: dải đầu hàng `--core-table-row-current-indicator` (`border.selected`, 5.14:1 sáng, 5.69:1 tối trên `bg.surface-raised`) mà `table-native.component.scss` vẽ cho `tr[aria-current='true']`, cộng `aria-current="true"`. Đã kiểm khi chạy 2026-11-11: hàng của `ValueHelp` nhận dải đó (đo tại chỗ trên trang trưng bày, chưa đo trong hộp thoại) nên bí danh `--core-value-help-current-indicator` → `--core-color-border-selected` **không cần**. Hover ở tối: nguyên nhân cũ (`bg.surface-hover` trùng `bg.surface-raised`, 1.00:1, nên rê chuột vào hàng trong hộp thoại không đổi màu) đã gỡ theo quyết định 2026-11-11 *Hover ở tối: thêm bậc `neutral-750`* ([`../DESIGN.md`](../DESIGN.md) §11): `--core-color-bg-surface-hover` ở tối đọc `--core-color-neutral-750`. Mã đã có (đọc mã 2026-11-11): `src/FE/src/styles/_ngu-nghia-mau.scss`, chuỗi `--core-color-bg-surface-hover: var(--core-color-neutral-750);` trong `@mixin khoi-toi`, và `src/FE/src/styles/_nguyen-thuy.scss`, chuỗi `--core-color-neutral-750:`. **Chưa đo trên trình duyệt:** hàng của `ValueHelp` đổi nền khi rê chuột ở tối, trong hộp thoại — xem [`Calendar.md`](./Calendar.md) hàng 8 | Phần (1) và (2) đã trả lời; hover ở tối: đã chốt ở `Calendar.md` hàng 8, mã đã về, chưa đo hàng `ValueHelp` trong hộp thoại |
| 7 | Đo DOM của hộp ở `limit` 200 hàng so với ngân sách ADR-0146 quyết định 2 (tối đa 3.000 phần tử) — chưa đo; nếu vượt thì hạ `limit` | `test-engineer`, khi hộp có nơi dùng |
| 8 | Thanh *Đã chọn: N* hiện khi N > 0 hay giữ chỗ khi `multiple`? Mục tiêu bố cục không dời; khuyến nghị giữ chỗ | Người dùng |

## Lịch sử quyết định

| Ngày | Giá trị cũ → giá trị mới | Vì sao |
| --- | --- | --- |
| 2026-11-11 | Trong form tạo: hộp chọn là một bước trong ngăn kéo (`step`) → hộp chọn riêng mở chồng lên hộp thoại form; chân: "Chọn" trước, Huỷ sau | Fiori `SelectDialog`; Q2 (lô 0b) |
| 2026-11-11 | Bảng *Độ lệch so với NXT* → bảng *Ngoại lệ so với Fiori* | Thứ bậc Fiori → NXT (ADR-0139, ADR-0140) |
| 2026-11-13 | Dòng *Nguồn gốc*, *Mốc Fiori*, bảng *Ngoại lệ so với Fiori* (một hàng `phong`) → dòng *Mốc nguồn*, bảng *Ngoại lệ so với nguồn hình thức* (không có); vòng focus Fiori → vòng focus của `DESIGN.md` | Nguồn hình thức đổi — ADR-0143 quyết định 2, 10, 11 |
| 2026-11-16 | Chân hộp chọn "Chọn trước, Huỷ sau" (câu của Fiori trong đoạn đầu) → Huỷ trước, "Chọn" sau, dồn phải; dòng *Mốc nguồn* *tự dựng* → suy diễn từ `sheets`, `lists-and-tables`; bảng *Ngoại lệ* giữ *Không có*, nêu rõ ca hộp chồng là ca có tên | Bảng dịch hàng 35, 66; đọc `sheets` ngày 2026-11-16; [ADR-0153](../../adr/0153-nguon-hinh-thuc-la-apple-hig-components-dich-sang-web-muc-macos-la-chuan-luat-web-giu-tren-hig-khong-vat-lieu-kinh-khong-tai-san-apple.md) quyết định 11, 12 |
| 2026-11-17 | Hàng bảng một token, không nói chế độ chọn nhiều → nêu rõ chọn nhiều cùng cao hàng chọn một, ô cột tick không đệm dọc | Kiểm HIG-web 2026-11-16: hàng chọn nhiều cao hơn hàng chọn một (bảng dịch hàng 18 — nhịp hàng đều) |
| 2026-11-26 | Hàng của hộp chọn đổi nền tức thì khi rê → mượt hai chiều theo vai `item-hover` của [`../DESIGN.md`](../DESIGN.md) §7; hàng `DataGrid` vẫn tức thì | Người dùng chốt 2026-11-26 (LW15, ADR-0173); chỉ trên nhánh dự án |
