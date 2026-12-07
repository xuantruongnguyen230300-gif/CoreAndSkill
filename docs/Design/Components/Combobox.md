---
kind: luat
scope: core
verified: chua-doi-chieu
---

# Combobox

🚧 **ĐÃ CHỐT — ĐANG THI CÔNG.** Mã `Combobox` đã về ngày 2026-11-10, theo entry point `combobox` của NXT ([ADR-0131](../../adr/0131-thay-primeng-bang-component-tu-so-huu-theo-nxt-design-go-primeng-trong-lo-dau-roi-thay-tai-cho-trong-shared-components.md) quyết định 9, 10). **Hình thức trong mã còn kiểu Horizon chép từ NXT**; hình đích là spec này, theo [ADR-0143](../../adr/0143-nguon-hinh-thuc-ios-don-gian-tu-dung-tren-token-va-cdk-bo-fiori-nxt-ha-co-tep-sinh-go-cong-cu-chep-mat-do-gon-menu-thu-hep.md). Chưa có người mở tệp này ra đối chiếu trọn với mã nên `verified:` giữ `chua-doi-chieu`. Mã `Autocomplete` cũ đã xoá cùng thư mục `shared/ui/`. Nhãn còn `🚧` vì bảng dưới mới đọc lại các mục nó nêu.

**Hình đích (ADR-0143):** khung ô như [`FormField.md`](./FormField.md) (nền xám nhạt không viền, focus nền trắng cộng viền chủ đạo cộng quầng nhạt mỏng); mũi tên `slim-arrow-down` ([`../Icons.md`](../Icons.md)) ở cuối; danh sách mở trong lớp nổi bo `--core-radius-overlay`, bóng `--core-elevation-pop`, mở và đóng theo nhịp lớp nổi neo của [`../DESIGN.md`](../DESIGN.md) §7 (mức Rõ, [ADR-0173](../../adr/0173-nhanh-du-an-chuyen-dong-muc-ro-tran-350-ms-chieu-ra-theo-duong-dong-cua-cdk-chuyen-trang-view-transitions-goc-do-tren-gpu-vuot-ngan-sach-thi-giam-dung-cho.md), chỉ trên nhánh dự án). Tìm phía máy chủ, giá trị gửi đi và câu "không có kết quả" của từng ô giữ nguyên.

| Mục trong spec | Có thật hôm nay (đọc mã 2026-11-13) | Còn nợ → sẽ thành |
| --- | --- | --- |
| Component | `src/FE/src/app/shared/components/combobox/src/combobox.ts`, chuỗi `selector: 'core-combobox',`, chuỗi `export class CoreCombobox<K = string> implements ControlValueAccessor` | Không còn nợ |
| Kiểu và hàm thuần | `combobox/src/combobox.ts`, chuỗi `export interface CoreComboboxOption<K = string>`, chuỗi `export interface CoreComboboxTexts`, chuỗi `export function coreHighlight(` | Mục *API* còn tên `ComboboxComponent`, `ComboboxOption`, `highlightMatch` — đọc lại khi mở mục đó ra sửa |
| API vào–ra | `combobox/src/combobox.ts`, chuỗi `readonly searchMode = input<'local' \| 'server'>('local');`, chuỗi `readonly query = output<string>();`, chuỗi `readonly valueHelpRequested = output<string>();`, chuỗi `readonly minChars = input(0, { transform: numberAttribute });`, chuỗi `readonly error = input(false, { transform: booleanAttribute });` (đọc mã 2026-11-19; hai input này về theo `Cần chốt` #7). Ca: `combobox/src/combobox.chuan-moi.spec.ts`, mô tả `CoreCombobox — minChars, error, khung một hàng, harness` | Không còn nợ |
| Chuỗi mặc định | `combobox/src/combobox.ts`, chuỗi `noResults: 'Không có kết quả phù hợp',` — chữ tiếng Việt cài sẵn, không qua `TranslateService`; không nơi dùng nào truyền `texts` (đọc 2026-11-19) | `Cần chốt` #9 — `architect` chọn phương án |
| Harness | **Không còn:** không tệp `*.harness.ts` dưới `src/FE/src/app/shared/components/combobox/` (đọc mã 2026-11-13) | Dựng lại harness theo mục *Harness* — `frontend-expert`, `test-engineer` |
| Nối `FormField` | `combobox/src/combobox.ts`, chuỗi `coreInput` — ô gõ tự đăng ký với field | Không còn nợ |
| `cdkScrollable` | Chưa vùng cuộn nào đăng ký (`combobox/src/combobox.ts`, chuỗi `scrollStrategies.reposition()`) | `Cần chốt` #4: lượt dựng `Dialog`, khung ứng dụng, `DataGrid` |
| Nơi dùng (đọc 2026-11-22; lệnh `grep -rl '<core-combobox' src/FE/src/app --include=*.html`) | Màn đăng nhập `src/FE/src/app/platform/xac-thuc/pages/dang-nhap/dang-nhap.page.html`; quản trị người dùng `src/FE/src/app/platform/quan-tri/nguoi-dung/components/hop-tao-nguoi-dung/hop-tao-nguoi-dung.component.html`, `src/FE/src/app/platform/quan-tri/nguoi-dung/components/hop-sua-nguoi-dung/hop-sua-nguoi-dung.component.html`, `src/FE/src/app/platform/quan-tri/nguoi-dung/pages/danh-sach/danh-sach-nguoi-dung.page.html`; nhật ký hoạt động `src/FE/src/app/platform/quan-tri/nhat-ky-hoat-dong/pages/danh-sach/danh-sach-nhat-ky.page.html`; trưng bày `src/FE/src/app/platform/trung-bay/components/mau-combobox/mau-combobox.component.html`, `src/FE/src/app/platform/trung-bay/components/mau-filter/mau-filter.component.html`; module `trung-tam` (các tệp `.html` dưới `src/FE/src/app/modules/trung-tam/`: `attendance/pages/attendance/attendance.page.html`, `classes/pages/class-form/class-form.page.html`, `enrollments/components/enrollment-filter-panel/enrollment-filter-panel.component.html`, `enrollments/components/enrollment-form-dialog/enrollment-form-dialog.component.html`, `receivables/components/receivable-create-dialog/receivable-create-dialog.component.html`, `receivables/components/receivable-filter-panel/receivable-filter-panel.component.html`, `teachers/components/teacher-form-dialog/teacher-form-dialog.component.html`) | Không còn nợ |
| Hình thức | `src/FE/src/app/shared/components/combobox/src/combobox.scss`, chuỗi `.core-combobox[data-framed]:focus-within` | Chưa đối chiếu lại với bảng *Token dùng* |
| Mũi tên chung của mọi ô chọn — bảng dịch hàng 72, HIG `pop-up-buttons` (đọc 2026-11-16) | `combobox/src/combobox.ts`, chuỗi `<core-icon name="slim-arrow-down" />` và `src/FE/src/app/shared/components/form-field/src/form-field.ts`, chuỗi `core-form-field__chevron` đã chung hình. Ô chọn cỡ trang của `Pagination` chưa: `src/FE/src/app/shared/components/pagination/pagination.component.html`, chuỗi `class="chon"` là `<select>` trần, `pagination.component.scss`, chuỗi `.chon {` không `appearance: none`, không icon — mũi tên gốc của trình duyệt | Cả ba nơi dùng một hình `slim-arrow-down`; sửa ở `Pagination` — `frontend-expert`; spec `Pagination.md` ngoài nhóm lượt này, báo `design-expert` giữ nó |
| Giá trị mặc định có ích — hàng 72 (đọc 2026-11-16) | Spec chưa nói gì về giá trị khởi đầu của ô; chưa đối chiếu từng nơi dùng ở hàng *Nơi dùng* | Mục *Do / Don't*: nơi dùng truyền sẵn giá trị hợp lý khi có; không có thì ô trống kèm `placeholder` — không mục giả "(Chưa chọn)" |
| Khung cao đúng cỡ control kể cả viền (mục *Kích thước*; viết 2026-11-17) | Có (đọc mã 2026-11-17): `combobox/src/combobox.scss`, chuỗi `block-size: calc(var(--_h) - 2 * var(--core-border-width-default));` ở `.core-combobox__values {` và ô gõ — sau lần đo 2026-11-16 thấy khung cao hơn hai lần viền | Chưa đo lại bằng trình duyệt — `test-engineer` |
| Popup rộng tối thiểu bằng khung (mục *Kích thước*, *Responsive*) | Có (đọc mã 2026-11-17): `combobox/src/combobox.ts`, chuỗi `ref.updateSize({ width: origin.getBoundingClientRect().width });` — popup lấy bề rộng khung lúc mở | Chưa đo lại bằng trình duyệt — `test-engineer` |
| Hình chỉ đọc chung (người dùng chốt 2026-11-17; mục *Trạng thái riêng*, dòng `readonly`) | Có (đọc mã 2026-11-17): `combobox/src/combobox.scss`, chuỗi `.core-combobox[data-framed][data-readonly]:not(:focus-within) {` mang `border-style: dashed;` và nền `--core-color-bg-input-readonly` — ô đứng một mình; trong `core-form-field` khung là của field (`_form-field-khung.scss`). Ca `combobox/src/combobox.hinh-thuc.spec.ts` đo cả hai cách đặt, cỡ khung không đổi | Không còn nợ |
| Chuyển động (🚧 đã chốt 2026-11-26, đang thi công — ADR-0173) | Popup mở, đóng và mục đổi nền tức thì: `combobox/src/combobox-popup.scss` không có quy tắc `animation` hay `transition` (đọc mã 2026-11-26); đóng bằng `combobox/src/combobox.ts`, chuỗi `this.overlayRef?.detach();` | Panel `.core-combobox__popup` theo [`../DESIGN.md`](../DESIGN.md) §7 *Lớp nổi neo*, gốc phóng qua `withTransformOriginOn`, chiều ra giữ bằng `animate.leave` (ADR-0173 qđ 3, 4); mục đổi nền theo hàng *Mục danh sách* của §7 — `frontend-expert` |

**Nền:** tự dựng, không thư viện UI. Cấu tạo (đọc mã 2026-11-19): **một component** `CoreCombobox<K>` trong một tệp `combobox/src/combobox.ts` — ô gõ, phím, forms, popup (hai `ng-template` trong template của chính nó, dựng bằng `TemplatePortal`), dòng token — cộng hàm đo token tràn `measureTokenOverflow` ở `combobox/src/token-overflow.ts`; không có component con tách riêng. Cấu tạo dùng `@angular/cdk` — `overlay` cho popup, `a11y` cho `ListKeyManager` (↑/↓, PageUp/PageDown) và `LiveAnnouncer` — nên định vị lớp nổi khi cuộn hay tràn khung nhìn, thứ nhóm "khó" ở [`../COMPONENTS.md`](../COMPONENTS.md) §4 nêu, do CDK giữ chứ không do tay viết. Thư mục `src/FE/src/app/shared/components/combobox/`; lớp `CoreCombobox<K>`, selector `core-combobox` ([`../../quy-uoc/fe-ui-conventions.md`](../../quy-uoc/fe-ui-conventions.md) §1.5). Bản cũ bọc `primeng/autocomplete`.

**Mốc nguồn:** HIG `pop-up-buttons`, `combo-boxes` (đọc 2026-11-16); giá trị: bản xem trước đã duyệt 2026-11-13, khối "Ô NHẬP / SELECT" cho khung ô và khối "Popover / menu / flyout" cho danh sách; token: nhóm `--core-combobox-*`.

---

## Mục đích

Cho người dùng chọn đúng một mục — hoặc vài mục — trong một danh sách vài chục đến vài trăm mục bằng cách gõ vài chữ, có dấu hay không dấu, rồi chọn bằng phím hay chuột; giá trị lưu là **khoá**, không phải chữ đã gõ.

## Khi nào dùng / khi nào KHÔNG dùng

| Dùng | Không dùng |
| --- | --- |
| Chọn một mục trong khoảng 13–200 mục, nhận ra mục bằng một hai thuộc tính (tên cộng mã): phòng ban, chức danh, đơn vị | 🛑 Tối đa 5 lựa chọn, cần thấy hết ngay → [`Segmented.md`](./Segmented.md) hoặc [`RadioGroup.md`](./RadioGroup.md). Bắt người dùng gõ để tìm trong năm lựa chọn là thêm việc |
| Chọn nhiều mục từ danh sách định sẵn — `multiple`: gán nhiều vai trò cho một tài khoản, chọn người nhận trong một nhóm nhỏ | 🛑 Tối đa khoảng 12 lựa chọn, không cần gõ → ô `select` gốc của [`FormField.md`](./FormField.md): bàn phím, điện thoại, trình đọc màn hình do trình duyệt lo |
| Danh mục lớn tải từ máy chủ theo chữ gõ — `searchMode="server"` — như vai trò, người dùng; trang gọi API, component chỉ phát `query` | 🛑 Chọn nhiều trong khoảng bảy mục trở xuống → nhóm [`Checkbox.md`](./Checkbox.md): thấy hết, một lần bấm một mục |
| Ô nhập có nút mở danh sách đầy đủ — `valueHelp` — khi cần tìm theo nhiều cột | 🛑 Trên 200 mục, hoặc phải thấy từ ba thuộc tính trở lên mới phân biệt được (nhân viên trùng tên) → [`ValueHelp.md`](./ValueHelp.md); combobox chỉ gợi ý kèm nút mở nó |
| | 🛑 Ô tìm không lưu giá trị mà lọc một danh sách đang hiện → [`Search.md`](./Search.md) |
| | 🛑 Nhập chữ tự do có gợi ý — giá trị không có trong danh mục vẫn hợp lệ — và danh mục phân cấp → chưa có component nào: `Cần chốt` #2; ô chọn theo cây đã rút theo TK-D8 |

🛑 **Không có biến thể "gõ tự do".** Một ô vừa chọn từ danh mục vừa nhận chuỗi bất kỳ sinh ra dữ liệu không tham chiếu được — hôm nay "Nguyễn Văn An", mai "nguyen van an", và không truy vấn nào gộp được hai dòng đó. Cần chuỗi tự do thì đó là ô nhập chữ của [`FormField.md`](./FormField.md).

## Biến thể

Ba trục độc lập, không phải bốn component.

| Biến thể | Khác gì | Dùng khi |
| --- | --- | --- |
| Một giá trị | **Mặc định.** Ô gõ hiện nhãn của mục đã chọn; `value` mang khoá | Chọn đơn vị, chọn một người |
| `multiple` | Mỗi giá trị thành một **token** nằm trước ô gõ, theo thứ tự chọn, **một hàng duy nhất**: token tràn gộp thành chip "+N" (tooltip và mô tả cho trình đọc màn hình liệt kê đủ các mục đã chọn); `values` mang các khoá. Token là phần cấu trúc của chính component — hình thức theo [`Filter.md`](./Filter.md) (chip điều kiện lọc) qua token `--core-combobox-token-*` | Gán nhiều vai trò, chọn nhiều người nhận |
| `searchMode="server"` | Danh sách là **nguyên văn** `options` do trang tải theo output `query`; component không lọc lại. Mặc định `local`: lọc `options` ngay trong trình duyệt | Hơn 200 mục, hoặc danh mục chỉ có ở máy chủ |
| `valueHelp` | Thêm nút mở danh sách đầy đủ; bấm thì phát `valueHelpRequested` kèm chữ đã gõ | Cần tìm theo nhiều cột trước khi chọn |
| `clearable` | Thêm nút xoá giá trị — chỉ khi chọn một | Trường tuỳ chọn. Trường bắt buộc không cần |

**Mũi tên mở danh sách** là `slim-arrow-down` ở cuối khung — cùng một hình với `select[coreInput]` của [`FormField.md`](./FormField.md) và ô chọn cỡ trang của [`Pagination.md`](./Pagination.md); không ô chọn nào dùng mũi tên gốc của trình duyệt (bảng dịch hàng 72).

## Kích thước

**Hai cỡ**, chỉ có nghĩa khi combobox **đứng một mình**; đặt trong [`FormField.md`](./FormField.md) thì cỡ theo cỡ của field.

| Cỡ | Chiều cao khung | Dùng khi |
| --- | --- | --- |
| `sm` | `--core-combobox-height-sm` | Ô lọc trong thanh công cụ cỡ nhỏ |
| `md` | `--core-combobox-height` | **Mặc định** |

Cao theo mật độ gọn duy nhất của Core ([`../DESIGN.md`](../DESIGN.md) §5.1): `--core-combobox-height` → `--core-size-control-md`, `--core-combobox-height-sm` → `--core-size-control-sm` — **khung cao đúng** token đó kể cả viền, trong field hay đứng một mình: vùng giá trị, ô gõ, nút bên trong cao tối đa chiều cao khung trừ hai lần `--core-border-width-default`, để `Combobox` đặt cạnh ô nhập thường trong `form-grid` thẳng đáy (bảng dịch hàng 2, 40). Ở `multiple`, token cao bằng khung trừ hai lần `--core-space-inset-xs` nên khung giữ chiều cao một hàng ở mọi số token — token tràn gộp thành chip "+N", không xuống dòng. Popup rộng **tối thiểu bằng khung** — không bao giờ hẹp hơn khung dù chữ các mục ngắn — cao tối đa khoảng tám rưỡi mục rồi cuộn; mỗi mục cao tối thiểu `--core-combobox-option-height` → `--core-size-control-sm` (suy ra; chưa có hàng ở [`../DESIGN.md`](../DESIGN.md) §12.4). **Không có cỡ `lg`** — hàng 29 bảng hành vi.

## Trạng thái

| Trạng thái | Xử lý | Áp dụng |
| --- | --- | --- |
| `default` | Khung: nền `--core-combobox-bg` → `--core-color-bg-input`, viền trong suốt `--core-border-width-default`, bo `--core-combobox-radius` → `--core-radius-control` (đứng một mình; trong field thì khung là của field). Chữ `--core-combobox-text` → `--core-color-text-default`, vai chữ `--core-typography-body-md-size`/`-weight`; placeholder `--core-combobox-placeholder` → `--core-color-text-subtle`. Popup đóng | Có |
| `hover` | Nền khung `--core-color-bg-input-hover`; mục trong popup nền `--core-combobox-option-bg-hover` → `--core-color-bg-surface-raised-hover` — popup là lớp nổi, theme tối nền rê sáng hơn nền popup (bậc `-raised`, người dùng chốt 2026-11-17, [`../DESIGN.md`](../DESIGN.md) §2); khung đứng một mình trong hộp thoại, popover đọc `--core-color-bg-input-raised`. **Bọc trong `@media (hover: hover)`**; khung đổi nền tức thì, mục trong popup đổi nền theo hàng *Mục danh sách* của [`../DESIGN.md`](../DESIGN.md) §7 (LW15) | Có |
| `focus-visible` | Khung (`:focus-within`, không phải ô gõ riêng): nền `--core-color-bg-input-focus`, viền `--core-color-border-input-focus`, quầng `--core-focus-halo-width` màu `--core-color-border-input-focus-halo` (chuột hay phím). Mục đang được bàn phím tô: nền `--core-combobox-option-bg-hover` cộng bóng focus **bên trong** mục; token đang focus có bóng riêng. Focus DOM **luôn ở ô gõ**; mục đang tô chỉ ra bằng `aria-activedescendant` | Có |
| `active` | **Không áp dụng.** Chọn một mục là đóng popup hoặc đổi trạng thái chọn ngay — không có khoảnh khắc "đang giữ" nào để tạo hình | — |
| `disabled` | Thuộc tính `disabled` thật trên ô gõ; **cả control mờ** `--core-opacity-disabled`; không nút nào; token không có nút bỏ. Nhận cả từ Angular forms (`setDisabledState`) | Có |
| `loading` | `loading = true`: popup hiện dòng "Đang tải…" (chữ `--core-combobox-message-text` → `--core-color-text-subtle`; vòng quay `--core-motion-duration-loop`) và `aria-busy="true"` trên listbox; **giữ kích thước popup**, không khoá ô — khoá sẽ nuốt chữ người dùng đang gõ | Có |
| `error` | **Lỗi xác thực của trường** do [`FormField.md`](./FormField.md) vẽ: viền, biểu tượng, câu lỗi, `aria-invalid`. **Lỗi của lần tìm** (`error = true`): popup **không** hiện "không có kết quả" — lần tìm hỏng không có nghĩa là không có gì — và khối lỗi cùng nút "Thử lại" do **màn** đặt cạnh ô, hàng 16 bảng hành vi | Có |
| `empty` | Ô trống: placeholder. Popup không có mục: dòng "Không có kết quả phù hợp", đọc lên qua `LiveAnnouncer` một lần mỗi khi danh sách lọc thành rỗng. `searchMode="server"` dưới `minChars`: dòng "Gõ ít nhất {n} ký tự" thay cho danh sách — chữ chưa đủ thì kết quả cũ không còn khớp | Có |

| Trạng thái riêng | Xử lý |
| --- | --- |
| `readonly` | Hình chỉ đọc chung của control nhập — nền trong suốt, viền nét đứt ([`FormField.md`](./FormField.md), dòng `readonly`; người dùng chốt 2026-11-17), cả khi đứng một mình. Không mở popup, không nút, token không nút bỏ; vẫn focus và sao chép được. `readonly` của `FormField` cũng được tôn trọng. Style chỉ đọc của field chọn `:has(> …[readonly])` con trực tiếp, nên `readonly` đặt trên combobox (không qua field) chưa có style của field — `Cần chốt` #5 |
| Mục đã chọn | Một giá trị: dấu ✓ màu `--core-combobox-option-check` → `--core-color-icon-primary`. Nhiều giá trị: ô check như ô tick của [`Checkbox.md`](./Checkbox.md) (`--core-combobox-check-border` → `--core-color-border-strong`, nền `--core-combobox-check-bg` → `--core-color-bg-primary`, dấu `--core-combobox-check-mark` → `--core-color-text-on-primary`, bo `--core-radius-check`) và `aria-selected="true"` |
| Đoạn khớp | Chữ trong nhãn khớp chữ đang gõ: màu `--core-combobox-match-text` → `--core-color-text-strong` và đậm hơn, **không** đổi nền; tính trên chữ đã bỏ dấu nên "nguyen" vẫn tô "Nguyễn" |

**Mở và đóng popup:** theo bộ chung của mọi lớp nổi neo — [`../DESIGN.md`](../DESIGN.md) §7 *Lớp nổi neo*; spec này không đặt số riêng — 🚧 đã chốt, đang thi công (ADR-0173; mã hôm nay tức thì). Focus ở lại ô nhập; popup đang ra mang `inert`; mở lại khi bản cũ đang ra thì bản cũ gỡ ngay. 🛑 Popup **không** chuyển động mỗi lần danh sách đổi nội dung — người dùng gõ tiếp một ký tự thì nội dung thay ngay, không mờ vào mờ ra: mỗi phím là một lần đổi, và chớp ở mỗi phím làm mắt mất chỗ đang đọc.

**Chặn giá trị tự nhập.** Một giá trị: rời ô mà chữ không trùng nhãn hay mã của mục nào thì chữ **trở về** nhãn của giá trị đang có; ô trống thì giá trị là `null`; chữ trùng đúng một nhãn hay mã (không phân biệt dấu, hoa thường) thì chọn mục đó. Nhiều giá trị: rời ô thì bỏ chữ đang gõ dở — token là thứ duy nhất được lưu, nên không có gì mất âm thầm.

## Token dùng

Tầng component — hàng `combobox` chưa có ở [`../DESIGN.md`](../DESIGN.md) §12.4; mặc định theo §6.5, không chép giá trị:

| Nhóm | Token (mặc định) |
| --- | --- |
| Khung (đứng một mình) | `--core-combobox-bg` → `--core-color-bg-input`; `--core-combobox-bg-disabled` → `--core-color-bg-input`; `--core-combobox-text` → `--core-color-text-default`; `--core-combobox-placeholder`, `--core-combobox-icon` → `--core-color-text-subtle`, `--core-color-icon-subtle`; `--core-combobox-radius` → `--core-radius-control`; `--core-combobox-height` → `--core-size-control-md`; `--core-combobox-height-sm` → `--core-size-control-sm` |
| Popup | `--core-combobox-popup-bg` → `--core-color-bg-surface-raised`; `--core-combobox-popup-radius` → `--core-radius-overlay` |
| Mục | `--core-combobox-option-height` → `--core-size-control-sm`; `--core-combobox-option-text` → `--core-color-text-default`; `--core-combobox-option-description`, `--core-combobox-group-text`, `--core-combobox-message-text` → `--core-color-text-subtle`; `--core-combobox-option-bg-hover` → `--core-color-bg-surface-hover`; `--core-combobox-option-check` → `--core-color-icon-primary`; `--core-combobox-check-border` → `--core-color-border-strong`; `--core-combobox-check-bg` → `--core-color-bg-primary`; `--core-combobox-check-mark` → `--core-color-text-on-primary`; `--core-combobox-match-text` → `--core-color-text-strong` |
| Token giá trị | `--core-combobox-token-bg` → `--core-color-bg-primary-subtle`; `--core-combobox-token-text` → `--core-color-text-on-primary-subtle`; `--core-combobox-token-radius` → `--core-radius-pill` |

Ngữ nghĩa dùng thẳng: `--core-space-inset-xs`, `--core-space-inset-sm`, `--core-space-gap-xs`, `--core-size-icon-sm`, `--core-border-width-default`, `--core-elevation-pop`, `--core-typography-body-md-size`/`-weight`, `--core-typography-body-sm-size`/`-weight`, `--core-typography-label-sm-size`/`-weight`, `--core-focus-ring-width`, `--core-focus-ring-color`, `--core-color-bg-input-hover`, `--core-color-bg-input-focus`, `--core-color-border-input-focus`, `--core-opacity-disabled`, `--core-motion-duration-loop` (icon "Đang tải" quay, vẫn quay chậm khi giảm chuyển động — [`../DESIGN.md`](../DESIGN.md) §7).

## Responsive

Không có ngưỡng `$bp-*` riêng.

| Điều kiện | Hành vi |
| --- | --- |
| Mọi bề rộng | Popup neo vào **khung** của field, rộng tối thiểu bằng khung (đo lúc mở), mở xuống dưới, thiếu chỗ thì lật lên. Nhãn mục dài xuống dòng; mô tả phụ không xuống dòng |
| Nhiều token | Token xuống dòng trong khung; token dài cắt "…" kèm `title`. Không có nhãn "+N" gom token — hàng 33 |
| Màn hẹp | Popup **không** đổi thành ngăn kéo đáy — hàng 34 |
| Vùng cuộn bao ngoài | Popup dùng chiến lược `reposition` của CDK: nó bám theo ô khi trang cuộn **chỉ với vùng cuộn đã đăng ký `cdkScrollable`**. Thân hộp thoại, thân ngăn kéo, vùng nội dung của khung ứng dụng phải đăng ký — `Cần chốt` #4 |

## Accessibility

APG pattern *Combobox* (ô gõ, danh sách tự gợi ý, popup listbox): [APG Combobox](https://www.w3.org/WAI/ARIA/apg/patterns/combobox/).

| Khoản | Yêu cầu |
| --- | --- |
| Ô gõ | `role="combobox"`, `aria-autocomplete="list"`, `aria-haspopup="listbox"`, `aria-expanded`, `aria-controls` (chỉ khi mở, trỏ tới listbox), `aria-activedescendant` (chỉ khi có mục đang tô), `autocomplete="off"` |
| Tên | `label[for]` do `FormField` nối; đứng một mình thì `aria-label` lấy từ input `label`. Placeholder **không** thay được nhãn. Đứng một mình — không nhãn thấy được — chỉ ở chỗ ngữ cảnh đã nói ô chọn gì (thanh công cụ có tiêu đề, ô lọc cạnh tên cột); trong form luôn đặt trong `FormField` có nhãn thấy được (`combo-boxes`: nhãn dẫn, bảng dịch hàng 72) |
| Mô tả | Trong `FormField`, field nối `aria-describedby` (hướng dẫn, thông điệp), `aria-invalid`, `aria-required`. Component **không** có input `describedBy` riêng — hàng 27 |
| Listbox | `role="listbox"`, `aria-label` lấy tên của field hay input `label`; `aria-multiselectable="true"` khi `multiple`; `aria-busy` khi `loading`. Mục `role="option"`, `id` ổn định; `aria-selected`: một giá trị → `true` ở mục **đang tô** (đúng APG), nhiều giá trị → trạng thái đã chọn |
| Nhóm | Mục có `group` nằm trong `role="group"` kèm `aria-labelledby` trỏ tới tiêu đề nhóm (`role="presentation"`); tiêu đề không tương tác. Các mục cùng nhóm phải liền nhau trong `options` |
| Danh sách token | `<ul role="list">` có tên "Đã chọn"; nút bỏ token có tên "Bỏ {nhãn}" — nói cả tên mục — và `tabindex="-1"`: tới bằng `←` từ ô gõ, giữ **một** điểm dừng Tab cho cả trường |
| Thông báo | `LiveAnnouncer` mức lịch sự: "Đã thêm {nhãn}" / "Đã bỏ {nhãn}" khi chọn nhiều; "Không có kết quả phù hợp" khi lọc ra rỗng |
| Trong hộp thoại | Popup nằm trong lớp phủ CDK, ngoài DOM của hộp thoại. Khi combobox ở trong phần tử `aria-modal="true"`, `id` của popup được thêm vào `aria-owns` của phần tử đó **trong lúc mở**, để trình đọc màn hình coi popup là một phần của modal; gỡ khi đóng |
| Chuột | Bấm vào mục hay nút không làm ô gõ mất focus (`mousedown` bị chặn mặc định) |
| Gõ tiếng Việt | Không tự điền nốt chữ trong ô — với bộ gõ Telex hay VNI, điền nốt khi đang gõ dễ phá chữ có dấu; chỉ **tô** mục khớp đầu tiên. `Enter` và phím đang trong lúc soạn chữ (`isComposing`) bị bỏ qua |
| Vùng bấm | Nút trong khung và nút bỏ token không nhỏ hơn cạnh control của mật độ gọn — [`../DESIGN.md`](../DESIGN.md) §6.2; WCAG 2.2 SC 2.5.8 đòi ≥ 24px |
| Màu cưỡng bức | Hỗ trợ `forced-colors: active` |
| Chữ | Mọi chuỗi mặc định đến từ khoá dịch — bảng khoá bên dưới; `texts` ghi đè từng chuỗi |

### Bản đồ phím

| Phím | Hành vi |
| --- | --- |
| Gõ chữ | Mở popup, lọc (không phân biệt dấu, mọi từ khớp ở đâu cũng được), tô mục khớp đầu tiên; phát `query` sau `debounce` |
| `↓` | Đóng: mở và tô mục đã chọn, hoặc mục đầu. Mở: tô mục kế, vòng về đầu |
| `↑` | Đóng: mở và tô mục cuối. Mở: tô mục trước, vòng về cuối |
| `Alt`+`↓` · `Alt`+`↑` | Mở popup không đổi mục đang tô · đóng popup không chọn |
| `PageUp` · `PageDown` | Mở: tô lùi · tới 10 mục |
| `Enter` | Có mục đang tô: một giá trị → chọn rồi đóng; nhiều giá trị → chọn hoặc bỏ chọn mục đó, xoá chữ đang gõ, **giữ** popup mở. Popup đóng: một giá trị → chốt chữ như khi rời ô. **Không chặn** việc gửi form |
| `Esc` | Mở: đóng popup, và **không lan** lên hộp thoại hay ngăn kéo bao ngoài. Đóng mà có chữ: xoá chữ (một giá trị: giá trị thành `null`). Đóng và trống: không chặn, để `Esc` đóng hộp bao ngoài |
| `Tab` | Một giá trị: có mục đang tô thì chọn mục đó rồi rời ô (đúng APG). Nhiều giá trị: rời ô, không chọn. Nút mở danh sách và nút xoá **không** nằm trong thứ tự Tab; nút `valueHelp` **có** |
| `Backspace` (nhiều giá trị, ô gõ trống) | Bỏ token cuối |
| `←` (nhiều giá trị, ô gõ trống) | Focus vào token cuối |
| `←` · `→` trên token | Token trước · sau; `→` ở token cuối về ô gõ |
| `Delete` trên token | Bỏ token, focus token kế — hết thì về ô gõ |
| `Backspace` trên token | Bỏ token, focus token trước — không còn thì token kế hay ô gõ |
| `Enter` · `Space` trên token | Bỏ token (nút gốc), focus như `Delete` |

Mục đang tô do `ListKeyManager` của CDK giữ. Phần viết tay: `Alt`+mũi tên, `Enter`, `Esc`, `Tab`, `Backspace` và `←`/`→` giữa các token — CDK không có combobox hay tokenizer ổn định.

## API

Generic `ComboboxComponent<K = string>` — `K` là kiểu khoá. Kiểu xuất cùng thư mục: `ComboboxOption<K>`, `ComboboxTexts`, `HighlightPart`; hàm thuần `highlightMatch(text, query)`. Lọc cục bộ dùng `matchesQuery` và `foldText` của [`Search.md`](./Search.md) — tên chọn ở đó để thay hai hàm mang tiền tố `nxt` bị luật F69 cấm.

Checklist ở [`../../wiki-core/fe/05-component-library.md`](../../wiki-core/fe/05-component-library.md) §6.1, luật F70 — đúng tám dòng:

| # | Mục | Có / không áp dụng | Tên input, output, slot, khoá dịch, token hoặc lý do |
| --- | --- | --- | --- |
| 1 | Bốn quy ước | Có | `input()`, `output()` dạng hàm; không `input.required` — mọi input có mặc định an toàn; tên trung tính nghiệp vụ (`key`, `label`, `description`); không `ViewChild` |
| 2 | Điểm mở rộng | Không áp dụng | ở v1, kèm lý do: mục `optionTemplate` chưa có nơi dùng — mục *Điểm mở rộng*; khối lỗi và khối trống do nơi dùng đặt cạnh |
| 3 | `ControlValueAccessor` | Có | mục *Forms* |
| 4 | `input()`, `model()`, `output()` | Có | `model` cho `value`, `values`; `output` cho `query`, `valueHelpRequested`; còn lại `input()` |
| 5 | Chuỗi ghi đè qua khoá dịch | Có | bảng khoá bên dưới; chữ "Đang tải…" dùng khoá `chung.dangTai` đã có |
| 6 | Token tầng component | Có | các token `--core-combobox-*` ở mục *Token dùng* |
| 7 | Harness | Có | mục dưới |
| 8 | API công khai ổn định | Có | Đổi tên hay kiểu của một input, output, method, đổi khoá dịch, hay đổi chữ ký `highlightMatch` là thay đổi phá vỡ: mục *Dự án phải làm gì* trong `CHANGELOG.md` ([`../../quy-uoc/repo-artifact.md`](../../quy-uoc/repo-artifact.md) §15.2). **Đổi từ `Autocomplete` là thay đổi phá vỡ** — hàng 29 bảng hành vi |

| Tên | Chiều | Kiểu | Mặc định | Ghi chú |
| --- | --- | --- | --- | --- |
| `options` | `input` | `readonly ComboboxOption<K>[]` | `[]` | Danh sách lựa chọn, **đã sắp xếp** do nơi dùng (`Intl.Collator('vi')`); mục cùng nhóm phải liền nhau. Component **nhớ** mọi mục từng thấy — `searchMode="server"` thay `options` mỗi lần tìm mà khoá đã chọn vẫn giữ nhãn |
| `multiple` | `input` | `boolean` | `false` | Chọn nhiều, hiện token. Quên khai thì ra ô chọn một — sai theo hướng an toàn |
| `value` | `model` | `K \| null` | `null` | Giá trị khi chọn một |
| `values` | `model` | `K[]` | `[]` | Giá trị khi `multiple`, theo **thứ tự chọn**, **không bao giờ có khoá trùng** — hàng 14. Hai `model` tách để kiểu rõ ràng với `strictTemplates`: `[(value)]` gắn với `signal<string \| null>`, `[(values)]` với `signal<string[]>`, không ép kiểu hợp |
| `placeholder` | `input` | `string` | `''` | Ví dụ giá trị hay gợi ý cách tìm; ẩn khi đã có token. Không lặp lại nhãn. Bản cũ bắt buộc — bảng *Độ lệch* |
| `label` | `input` | `string \| undefined` | `undefined` | Tên truy cập khi **không** đặt trong `FormField` (`aria-label`). Không có mặc định: đứng một mình mà thiếu `label` là ô không tên |
| `size` | `input` | `'sm' \| 'md'` | `'md'` | Chỉ khi đứng một mình |
| `disabled` | `input` | `boolean` | `false` | Nhận cả từ Angular forms |
| `readonly` | `input` | `boolean` | `false` | Xem mục *Trạng thái riêng* |
| `loading` | `input` | `boolean` | `false` | Đang tải `options`: dòng "Đang tải…", `aria-busy` |
| `error` | `input` | `boolean` | `false` | Lần tìm gần nhất hỏng: popup không hiện "không có kết quả". Khối lỗi do màn đặt — hàng 16 |
| `searchMode` | `input` | `'local' \| 'server'` | `'local'` | `local`: lọc `options` bằng `matchesQuery` trên nhãn, mô tả, `keywords`. `server`: hiện nguyên `options`, nơi dùng tải lại theo `query` |
| `minChars` | `input` | `number` | `0` | Chỉ có nghĩa ở `server`: chữ hiện tại ngắn hơn ngưỡng thì **không** phát `query` — kể cả lúc mở popup — và popup hiện dòng "Gõ ít nhất {n} ký tự". Kiểm **lúc phát**, trên chữ hiện tại: gõ "ke" rồi xoá về "k" trước khi hết `debounce` thì không phát gì. `0` = phát cả chuỗi rỗng khi mở. Không template sản phẩm nào truyền `minChars` (đọc 2026-11-19): ô chọn vai trò dùng ngưỡng 0 do người dùng chốt 2026-11-18 ([`../Screens/10-nguoi-dung.md`](../Screens/10-nguoi-dung.md):316), và màn giữ ngưỡng ở lớp giao diện — `src/FE/src/app/platform/quan-tri/nguoi-dung/models/nguong-tim-vai-tro.ts`, chuỗi `duNguongTimVaiTro`; trang trưng bày `mau-combobox.component.html` chỉ ghi nhãn `minChars=2` quanh một ô không truyền input — hàng 2 |
| `debounce` | `input` | `number` | `250` | Mili giây chờ trước khi phát `query` khi gõ; `0` phát ngay. Không ảnh hưởng lọc cục bộ. Bản cũ 300 — bảng *Độ lệch* |
| `clearable` | `input` | `boolean` | `false` | Nút xoá giá trị, chỉ khi chọn một |
| `valueHelp` | `input` | `boolean` | `false` | Nút mở danh sách đầy đủ |
| `texts` | `input` | `Partial<ComboboxTexts>` | `{}` | Ghi đè từng chuỗi cho **một** thể hiện; chuỗi vắng lấy từ khoá dịch — bảng khoá bên dưới |
| `query` | `output` | `string` | — | Chữ người dùng gõ sau `debounce`; **phát ngay** chữ hiện tại khi mở popup (trừ khi dưới `minChars`). Trang dùng nó để tải `options` |
| `valueHelpRequested` | `output` | `string` | — | Bấm nút `valueHelp`; mang chữ người dùng **đã gõ**, không phải nhãn đã chọn |
| `focus(lucMo?)` | method | `boolean` | `false` | Đưa focus vào ô gõ — sau khi `valueHelp` đóng, sau khi xoá. `lucMo = true`: màn tự đặt focus lúc mở (không do người dùng chọn) → đi qua `datFocusLucMo`, rời ô chưa sửa thì control không `touched` ([`fe-ui-conventions.md`](../../quy-uoc/fe-ui-conventions.md) §6.5); ô gõ mất focus gọi `onTouched` chỉ khi `roiOLaCham` trả `true` |
| `open()` · `close()` | method | — | — | Mở · đóng popup |

`ComboboxOption<K>` = `{ key: K; label: string; description?: string; group?: string; keywords?: string }`. `description` là thông tin phụ ngắn (mã, viết tắt, "Vai trò hệ thống"), căn cuối dòng và **cũng được tìm**; `keywords` chỉ để tìm (tên cũ, tên tiếng Anh). **Không có mục bị khoá** — mục không chọn được thì không đưa vào `options`. Bản cũ gọi `description` là `hint`.

**Forms.** Cài `ControlValueAccessor`: giá trị là khoá hay mảng khoá khi `multiple`. `onChange` chỉ phát khi giá trị **đổi thật** — chọn, bỏ token, xoá — gõ chữ không đổi giá trị. `onTouched` khi rời ô — qua `roiOLaCham`, xem hàng `focus(lucMo?)`. Giá trị rỗng `''` (control `new FormControl('')`) và `null` cùng nghĩa "chưa chọn": đổi qua lại không phải sửa nên không phát `onChange`, không làm control dirty (`combobox.ts`, chuỗi `setValue`). Nối form với lỗi BE ở lại `shared/forms/` — component chỉ nhận trạng thái lỗi qua `FormField`.

**Component dumb** ([`../COMPONENTS.md`](../COMPONENTS.md) §5): không tự gọi HTTP, không tự bỏ kết quả của lời tìm cũ. Nó phát `query`; trang gọi API, giữ **một** dòng yêu cầu (`switchMap` huỷ lời tìm đang bay) và truyền `options` mới — hàng 17. Cái giá: mỗi nơi dùng phải nhớ luật đó; cái mua được là cùng một combobox chạy với dữ liệu từ máy chủ, từ bộ nhớ tạm hay từ mảng dựng sẵn trong test.

### Điểm mở rộng

- **Chuỗi:** khoá dịch; `texts` cho từng thể hiện.
- **Mục:** dòng cấu trúc cố định — nhãn, mô tả căn cuối, dấu chọn. Nội dung riêng cho từng mục (avatar, biểu tượng) **chưa có** `ng-template`: không nơi dùng nào cần; thêm `optionTemplate` khi có nơi dùng đầu tiên.
- **Khối lỗi, khối trống riêng:** nơi dùng đặt cạnh component — không có input `errorTemplate` hay `emptyTemplate`.
- **Hình thức:** token tầng component.


### Khoá i18n

Khoá nằm dưới `chung.combobox` — dùng ở mọi miền có ô chọn ([`../../quy-uoc/fe-ui-conventions.md`](../../quy-uoc/fe-ui-conventions.md) §5.3). Câu mặc định tiếng Việt, trừ khoá ghi khác. Các chuỗi PrimeNG cấp ở nhánh `thuVienUi` — `emptyMessage`, `emptySearchMessage`, `searchMessage`, `selectionMessage`, `aria.listLabel`, `aria.removeLabel` — hết đối tượng cùng phần PrimeNG; nhánh đó gỡ cùng lô.

| Khoá | Câu | Tham số | Dùng ở |
| --- | --- | --- | --- |
| `chung.combobox.hienDanhSach` | Hiện danh sách | — | Tên nút mở popup |
| `chung.combobox.xoaLuaChon` | Xoá lựa chọn | — | Tên nút xoá |
| `chung.combobox.moDanhSachDayDu` | Mở danh sách đầy đủ | — | Tên nút `valueHelp` |
| `chung.combobox.khongCoKetQua` | Không có kết quả phù hợp | — | Dòng trong popup và câu đọc lên |
| `chung.combobox.canKyTu` | Gõ ít nhất {{soKyTu}} ký tự | `soKyTu` | Dòng trong popup khi dưới `minChars`. Câu mới: bản cũ chưa bao giờ hiện câu nào ở ca này |
| `chung.combobox.daChon` | Đã chọn | — | Tên danh sách token |
| `chung.combobox.bo` | Bỏ {{nhan}} | `nhan` | Tên nút bỏ token |
| `chung.combobox.daThem` | Đã thêm {{nhan}} | `nhan` | Câu đọc lên khi chọn thêm |
| `chung.combobox.daBo` | Đã bỏ {{nhan}} | `nhan` | Câu đọc lên khi bỏ chọn |
| `chung.dangTai` | Đang tải… | — | Dòng "Đang tải…" — khoá **đã có** trong `vi.json` |

### Harness

| Lớp | `hostSelector` | Thành viên |
| --- | --- | --- |
| `ComboboxHarness` | `core-combobox` | `with({ label? })`; `getValue()`, `getValues()` (nhãn từng token theo thứ tự); `getText()`; `isOpen()`, `isDisabled()`, `isReadonly()`, `isBusy()`; `open()`, `close()`; `typeText(chữ)`; `getOptions()` (nhãn, mô tả, đã chọn), `getMessage()` (dòng "Đang tải…", "Không có kết quả", "Gõ ít nhất…"); `selectOption(nhãn)`, `removeToken(nhãn)`, `clear()`; `isFocused()` |

`typeText` gõ từng ký tự như người dùng nên `debounce` và `minChars` chạy thật; harness không bỏ qua chúng. Popup nằm trong lớp phủ, nên harness lấy nó qua bộ định vị gốc của tài liệu chứ không qua `hostSelector`.

## Ngoại lệ so với nguồn hình thức

| # | Chỗ | Nguồn hình thức | CoreAndSkill | Lý do | Vì sao |
| --- | --- | --- | --- | --- | --- |
| 1 | Giá trị gõ tự do | `combo-boxes`: người dùng nhập giá trị tuỳ ý vào ô, giá trị đó không vào danh sách | Không nhận chữ tự do: rời ô mà chữ không khớp mục nào thì chữ trở về nhãn đang chọn; giá trị lưu là **khoá** — mục *Chặn giá trị tự nhập* | `nghiep-vu` | Chuỗi tự do sinh dữ liệu không tham chiếu được ("Nguyễn Văn An" và "nguyen van an" là hai dòng không truy vấn nào gộp). Hành vi bản cũ hàng 12 giữ. Người dùng duyệt giữ hành vi hiện tại, mã `nghiep-vu`, 2026-11-16; `Cần chốt` #2 giữ chỗ cho `allowCustom` |

## Ổn định bố cục, hiệu năng

- **Bố cục:** mở popup, đổi danh sách lọc, dòng "Đang tải…" đều nằm trong lớp nổi (`overlay`), không đổi cỡ khung hay phần tử liền kề; popup giữ kích thước khi `loading`. Dòng lỗi và gợi ý của ô (do `FormField` vẽ) giữ chỗ cố định một dòng. Ở `multiple` khung cao cố định một hàng, token tràn gộp thành chip "+N" nên thêm token không đổi cỡ khung.
- **Hiệu năng:** theo [ADR-0146](../../adr/0146-ngan-sach-hieu-nang-fe-co-trang-toi-da-100-dom-luoi-3000-do-cpu-4x-tren-may-dev-cam-backdrop-filter-bong-hai-lop.md): danh sách popup cuộn trong khung cao tối đa khoảng tám rưỡi mục, không dựng toàn bộ danh mục dài ngoài cửa sổ nhìn; bóng duy nhất `--core-elevation-pop`; không `backdrop-filter`. Chuyển động chỉ `transform`, `opacity` của popup và màu của mục (§7); popup đang ra còn trong DOM, vẫn nổi, không chiếm chỗ.

## Do / Don't

- ✅ Truyền `searchMode="server"`, `minChars` và `query` cho danh mục lớn; trang giữ một dòng yêu cầu `switchMap`.
- ✅ Giá trị lưu là khoá; hiện nhãn.
- ✅ Hiện `description` để phân biệt mục trùng tên.
- ✅ Đặt combobox trong `FormField` để có nhãn, mô tả, lỗi.
- ✅ Truyền sẵn giá trị khởi đầu hợp lý khi nơi dùng biết; không biết thì để ô trống kèm `placeholder` nói loại mục sẽ chọn (bảng dịch hàng 72).
- ✅ Đặt khối lỗi của lần tìm cạnh ô, kèm nút "Thử lại" phát lại lời tìm gần nhất.
- ✅ Đăng ký `cdkScrollable` cho vùng cuộn bao combobox.
- ❌ Không gọi máy chủ ở mỗi phím.
- ❌ Không khoá ô khi đang tải.
- ❌ Không cho gõ tự do rồi lưu thẳng chuỗi đó thành dữ liệu.
- ❌ Không tự lọc lại kết quả máy chủ ở trình duyệt; tìm không dấu là việc của máy chủ — FE gửi nguyên văn.
- ❌ Không tô nền cho đoạn khớp.
- ❌ Không đưa mục "(Chưa chọn)" vào danh sách — ô trống là chưa chọn; trường tuỳ chọn dùng `clearable`.
- ❌ Không để `values` mang khoá trùng.

## Cần chốt

| # | Câu hỏi | Ai trả lời được |
| --- | --- | --- |
| 1 | Hiện vài mục gợi ý **trước khi gõ** — mục dùng gần đây — rút ngắn thao tác lặp lại, nhưng cần một chỗ lưu lịch sử theo người dùng mà Core chưa có. Với `minChars = 0` và `searchMode="server"`, popup đã nạp danh sách ban đầu khi mở — gần đủ cho nhu cầu đó | Dự án hạ nguồn đầu tiên đo được thao tác lặp |
| 2 | Giá trị tự nhập — `allowCustom`, một giá trị là chữ, nhiều giá trị tạo token từ chữ cộng hàm kiểm — và dán nhiều dòng từ bảng tính thành nhiều token: chưa làm | Người dùng, khi có màn đầu tiên cần |
| 3 | **Đã chốt 2026-11-18 (người dùng):** ô chọn vai trò dùng ngưỡng 0, không phải 2 — [`../Screens/10-nguoi-dung.md`](../Screens/10-nguoi-dung.md):316. Ngưỡng nằm ở nơi dùng, không ở component; câu hỏi cho danh mục khác (họ tên bắt đầu bằng "Ng", "Tr" trả về hàng trăm dòng) vẫn mở khi có màn đầu tiên cần | Đã trả lời cho ô vai trò |
| 4 | Vùng cuộn bao ngoài phải đăng ký `cdkScrollable` thì popup mới bám theo ô khi cuộn; hôm nay không vùng nào đăng ký. Đăng ký ở thân `Dialog`, vùng nội dung khung ứng dụng và vùng cuộn của `Table` — việc của lượt dựng từng component đó | `architect` với `frontend-expert`, ở lượt dựng |
| 5 | Ba chỗ combobox còn thiếu: style chỉ đọc của field chọn con trực tiếp nên `readonly` đặt trên combobox chưa có style; `FormField` ghi đè `aria-describedby` của ô gõ nên chưa thêm được câu hướng dẫn ẩn "Nhấn ← để tới các mục đã chọn"; cách nối popup với khung của field — class hay DI — chưa chốt, vì lớp `core-` không tiền tố cho class của component | `frontend-expert` ở lượt dựng `combobox` và `form-field`; sửa bên `FormField` thì [`FormField.md`](./FormField.md) |
| 6 | Hai cặp tương phản chưa nằm trong bảng cặp dùng chung: viền ô check trên nền popup, viền token trên nền surface. Bảng cặp ở [`../DESIGN.md`](../DESIGN.md) §12.6 thuộc `design-expert` — thêm cặp là mở rộng bảng | `design-expert`, khi sửa `DESIGN.md` |
| 7 | **Đã chốt 2026-11-13 (người dùng):** thêm `error`, `minChars` vào mã — cột *Còn nợ → sẽ thành* ở bảng đầu tệp | Đã trả lời |
| 8 | **Đã chốt 2026-11-13, theo tiền lệ chip lọc (người dùng chốt):** `multiple` giữ khung cao cố định một hàng, token tràn gộp thành chip "+N", không cao dần | Đã trả lời |
| 9 | Cách gỡ nợ chuỗi mặc định (hàng *Chuỗi mặc định* ở bảng đầu tệp): hôm nay không nơi dùng nào truyền `texts` (màn đăng nhập cũng không) và mã không đọc khoá `chung.combobox.*` — chữ tiếng Việt cài sẵn trong `combobox.ts`. Có phải ngoại lệ chấp nhận của luật F70 mục 5 (chuỗi ghi đè qua khoá dịch), hay combobox tự đọc khoá dịch? Chưa chọn phương án | `architect` |

## Danh sách hành vi của bản cũ và phân loại

[ADR-0131](../../adr/0131-thay-primeng-bang-component-tu-so-huu-theo-nxt-design-go-primeng-trong-lo-dau-roi-thay-tai-cho-trong-shared-components.md) quyết định 17, [`../../wiki-core/fe/05-component-library.md`](../../wiki-core/fe/05-component-library.md) §11.2. Nguồn: spec `Autocomplete` cũ (đã rút) (đã rút), unit test của bản cũ, các spec ghim `*.giu-hanh-vi-nhap-lieu.spec.ts`, spec của store tra cứu, lưới giao diện, khảo sát API ngày 2026-11-09.

Viết tắt tệp ca, đường dẫn tính từ `src/FE/src/app/` trừ khi ghi khác: **[AC]** = `shared/ui/autocomplete/autocomplete.component.spec.ts` — tệp ca của bản cũ, đã xoá cùng bản cũ 2026-11-10; tên ca ở bảng giữ làm nguồn gốc hành vi; **[HT]** = `platform/quan-tri/nguoi-dung/components/hop-tao-nguoi-dung/hop-tao-nguoi-dung.giu-hanh-vi-nhap-lieu.spec.ts`; **[HG]** = `platform/quan-tri/nguoi-dung/components/hop-gan-vai-tro/hop-gan-vai-tro.giu-hanh-vi-nhap-lieu.spec.ts`; **[FP]** = `shared/components/filter-panel/filter-panel.giu-hanh-vi-nhap-lieu.spec.ts`; **[TC]** = `platform/quan-tri/vai-tro/state/tra-cuu-vai-tro.store.spec.ts`; **[NL]** = `src/FE/e2e/giu-hanh-vi/nhap-lieu.spec.ts`; **[E2E]** = `src/FE/e2e/man/10-nguoi-dung.spec.ts`. Nơi dùng hôm nay: `platform/quan-tri/nguoi-dung/components/hop-gan-vai-tro/` và `hop-tao-nguoi-dung/` (`multiple`), `shared/components/filter-panel/` (một giá trị).

| # | Hành vi của bản cũ | Phân loại | Ca đang ghim |
| --- | --- | --- | --- |
| 1 | Component không gọi HTTP; phát `search`, trang gọi API và truyền `options` | **Giữ**: `searchMode="server"` cộng `query`; `options` hiện **nguyên văn**, không lọc lại | [HT] `combobox: khi nào gọi API` · [HG] `lời gọi API khi gõ` · [FP] `khi nào phát lời tìm (fieldSearch)` |
| 2 | Ngưỡng `minChars` = 2: gõ một ký tự không gọi API; gõ đủ hai ký tự gọi **đúng một lần** | **Giữ input `minChars`** (thêm so với bản cũ, mặc định 0), **đổi ngưỡng ở ô chọn vai trò theo người dùng chốt 2026-11-18** ([`../Screens/10-nguoi-dung.md`](../Screens/10-nguoi-dung.md):316): ngưỡng 0 thay 2 — ngưỡng 2 làm ô mở ra trống, trông như không tải được. Nơi dùng không truyền `minChars`; lớp giao diện giữ ngưỡng 0 bằng `duNguongTimVaiTro` (hàng `minChars` ở mục *API*). Gõ vẫn gọi **đúng một lần** mỗi nhịp, mang chuỗi cuối | [HT] «gõ 1 ký tự → đúng MỘT lần GET /core/roles với searchText đúng ký tự đó» · «gõ đủ 2 ký tự → đúng MỘT lần GET /core/roles với page=1, pageSize=20, searchText đúng chuỗi gõ» · [NL] «gõ 1 ký tự (ngưỡng 0) → có request mang đúng ký tự đó, đúng MỘT lần; gõ tiếp tới 2 ký tự → thêm đúng MỘT request mang cả chuỗi» · `platform/quan-tri/nguoi-dung/models/nguong-tim-vai-tro.spec.ts` «ngưỡng chốt là 0 ký tự» · `platform/quan-tri/nguoi-dung/pages/danh-sach/danh-sach-nguoi-dung.giu-hanh-vi-loc.spec.ts` «gõ 1 ký tự (ngưỡng 0) → gọi đúng MỘT lần với đúng ký tự đó» · unit `shared/components/combobox/src/combobox.chuan-moi.spec.ts` «minChars = 0: phát cả chuỗi rỗng khi mở popup» |
| 3 | Mở ô khi chuỗi rỗng — nhấp, focus, mũi tên xuống — **không** gọi API | **Đổi theo người dùng chốt 2026-11-18** (cùng căn cứ hàng 2): ngưỡng 0 — **mở** ô (nhấp, mũi tên xuống) khi chuỗi rỗng gọi máy chủ với `searchText` rỗng, danh sách vai trò hiện ngay; chỉ focus (chưa mở, chưa gõ) thì chưa gọi. Giữ hành vi NXT: `query` phát ngay lúc mở popup | [HT] «mở combobox bằng nhấp khi chuỗi rỗng → đúng MỘT lần GET /core/roles với searchText rỗng, page=1, pageSize=20» · «mở combobox bằng mũi tên xuống khi chuỗi rỗng → đúng MỘT lần GET /core/roles với searchText rỗng» · «chỉ focus vào ô (chưa mở danh sách, chưa gõ) → CHƯA gọi API» · «mở ô (lời tìm rỗng đang bay) rồi gõ tiếp "k" → lời tìm rỗng bị HUỶ, lời tìm mới mang "k"» · [NL] «nhấp vào ô khi ô rỗng (ngưỡng 0) → đúng MỘT request tìm vai trò với searchText rỗng, danh sách hiện ngay» · «mũi tên xuống khi ô rỗng (ngưỡng 0) → mở danh sách, đúng MỘT request tìm vai trò với searchText rỗng» · «chỉ focus vào ô (chưa mở danh sách, chưa gõ) → CHƯA gọi API tìm vai trò» |
| 4 | Chờ ngừng gõ: gõ liền k → ke → ket trong một nhịp thì **một** lần, mang chuỗi cuối; gõ "ke" rồi xoá về "k" trước khi hết nhịp thì không gọi | **Giữ** phần một lần mang chuỗi cuối, qua `debounce`; **đổi phần "không gọi"** theo ngưỡng 0 (người dùng chốt 2026-11-18): gõ "ke" rồi xoá về "k" trước khi hết nhịp thì **một** request mang "k". Mặc định 300 → 250 theo NXT; mọi ca chờ dài hơn cả hai (hằng `CHO_QUA_DEBOUNCE_MS` 700 ms ở [HT] và 800 ms ở [NL], đã ghi sẵn "NXT dự kiến 250 ms") nên không đổi | [HT] «gõ liền k → ke → ket trong một nhịp → chỉ MỘT request, mang chuỗi cuối "ket" (debounce)» · «gõ "ke" rồi xoá về "k" trước khi hết debounce → chỉ MỘT request, mang chuỗi cuối "k"» · «gõ "ke" rồi xoá hết về rỗng trước khi hết debounce → chỉ MỘT request, mang searchText rỗng» |
| 5 | Chữ đi lên **nguyên văn** — không bỏ dấu, không đổi hoa thường, không cắt khoảng trắng; tìm không dấu nằm ở máy chủ; gợi ý máy chủ trả hiện đủ, kể cả mục không khớp chữ gõ | **Giữ**: `searchMode="server"` hiện nguyên `options`; lọc không dấu chỉ có ở `local` | [HT] «gõ không dấu "ke toan" → chuỗi đi lên NGUYÊN VĂN; gợi ý máy chủ trả … hiện đủ» · «chữ gõ hoa/thường lẫn khoảng trắng đầu-cuối vẫn đi lên đúng như người dùng gõ» · [FP] «gõ không dấu "ke toan" → chuỗi đi ra nguyên văn…; gợi ý do trang trả hiện đủ, không bị lọc lại» · [NL] «gõ không dấu "nhan vien" → chuỗi đi lên nguyên văn một lần…» |
| 6 | Giá trị là **khoá**; ô hiện nhãn; `Áp dụng`, `roleIds` mang khoá, không mang nhãn | **Giữ** | [HT] «bấm một gợi ý → form.roleIds mang KHOÁ của nó, mục hiện thành chip có đúng nhãn» · [FP] «bấm một gợi ý → ô hiện NHÃN của nó; Áp dụng → applied mang KHOÁ, không mang nhãn» |
| 7 | Chọn bằng bàn phím — `↓` rồi `Enter` — chọn đúng mục đang sáng | **Giữ** | [HT] «chọn bằng bàn phím (mũi tên xuống rồi Enter)…» · [FP] «chọn bằng bàn phím…» · [NL] «chọn bằng bàn phím (mũi tên xuống, Enter) một vai trò hộp CHƯA có → số mục mang nhãn đó tăng đúng 1; ô nhập trống lại» |
| 8 | Nhiều giá trị giữ **thứ tự chọn** | **Giữ** | [HT] «chọn hai mục lần lượt → roleIds giữ cả hai theo thứ tự chọn» |
| 9 | `Backspace` ở ô trống gỡ mục chọn cuối | **Giữ** | [HT] «Backspace khi ô nhập trống → gỡ mục chọn cuối…» · [HG] «chọn thêm một gợi ý → chip mới + dirty bật; gỡ chip đó bằng Backspace → về đúng tập ban đầu, dirty tắt» |
| 10 | Nút gỡ trên token bỏ **đúng mục đó**, các mục khác giữ nguyên | **Giữ** | [HG] «nút gỡ của chip → bỏ đúng mục đó, các mục khác giữ nguyên; dirty bật» |
| 11 | Khoá đã chọn **giữ nhãn** khi `options` đổi sang tập khác, hay rỗng; khoá có sẵn lúc mở hiện đúng nhãn ngay khi chưa gõ; nhãn của một khoá đổi thì ô hiện nhãn mới; khoá chưa có nhãn thì hiện chính khoá | **Giữ**: component nhớ mọi mục từng thấy. Nơi dùng vẫn nên đưa mục đã chọn vào `options` lúc mở form sửa | [AC] năm ca `AutocompleteComponent — cache nhãn` (chuyển sang unit test của component mới) · [HT] «mục đã chọn giữ NHÃN khi kết quả tìm đổi sang tập khác không còn chứa nó» · [HG] «vai trò hiện có hiện thành mục đã chọn với đúng NHÃN (không phải khoá), ngay khi chưa gõ gì» |
| 12 | Không nhận chữ tự do (`forceSelection`): gõ chữ không khớp mục nào rồi rời ô thì không thành khoá, không thành token | **Giữ**, chốt theo NXT ở chỗ bản cũ không đồng nhất. **nhiều giá trị** — chữ gõ dở bị bỏ khi rời ô (bản cũ để chữ nằm lại trong ô); **một giá trị** — rời ô mà chữ không khớp thì chữ trở về nhãn đang chọn, giá trị không mất (bản cũ xoá lựa chọn); chữ trùng đúng nhãn hay mã thì chọn mục đó (mới). Ô trống thì giá trị về `null` — như cũ | [HT] «forceSelection: gõ chữ không khớp gợi ý nào rồi rời ô → roleIds KHÔNG nhận chữ tự do…» · [NL] «gõ chữ không khớp mục nào rồi Tab rời ô → không mục nào được chọn thêm (chữ tự do không thành giá trị)» · [FP] «đang áp một vai trò, xoá hết chữ trong ô rồi rời ô → điều kiện vai trò về trống (Áp dụng mở, applied mang null)» |
| 13 | Gợi ý máy chủ chưa về, ô vẫn gõ và chọn tiếp được | **Giữ** — `loading` không khoá ô | *chưa có ca* |
| 14 | **V-01 — lỗi của bản cũ:** chọn lại một mục đã chọn **sinh mục trùng** ở `multiple`, và danh sách gửi lên máy chủ mang khoá trùng (`['r-kt','r-ns','r-kt']`) | **Giữ, sửa lỗi của bản cũ**: bản mới **không cho chọn trùng** — `values` là tập khoá không trùng; chọn lại mục đã chọn là **bỏ chọn** mục đó (`Enter` hay bấm, như NXT). Phía máy chủ **không** tự lọc trùng mà **từ chối**: cả `PUT` gán vai trò lẫn `POST` tạo người dùng trả 400 `CORE.USER.DUPLICATE_ROLE_ENTRY`, kiểm đứng **đầu** mọi phép kiểm của handler — `src/BE/Core/CoreAndSkill.Core.Application/Users/UserRoleAssignmentRules.cs`, chuỗi `EnsureNoDuplicateRoleIds`; hợp đồng ở [`../../contracts/users.md`](../../contracts/users.md) §5, §7. Nên lỗi cũ không làm hỏng dữ liệu — người dùng chỉ nhận câu lỗi "Danh sách vai trò có mục trùng lặp." ở lúc gửi. Luật đó giữ làm lớp phòng thủ; bản mới làm cho nó không bao giờ đỏ vì FE | *chưa có ca* — `test-engineer` viết ở mức hộp "Gán vai trò" và hộp "Thêm người dùng", chạy xanh trên bản cũ **sau khi** ghim lỗi bằng `it.fails` hay xác nhận lỗi, rồi xanh trên bản mới: chọn lại vai trò đã chọn → số mục không tăng, danh sách gửi đi không trùng |
| 15 | `Esc` khi danh sách đang mở chỉ đóng danh sách; hộp thoại bao ngoài vẫn mở | **Giữ**: popup đóng, `Esc` **không lan**. `Esc` lần hai (đóng mà có chữ) xoá chữ — như spec cũ | [NL] «Escape khi danh sách gợi ý đang mở → chỉ đóng danh sách, hộp thoại VẪN mở» |
| 16 | Lỗi của lần tìm: câu lỗi (`role="alert"`) cùng nút "Thử lại" hiện **cạnh ô**; "Thử lại" phát lại lời tìm với **chuỗi gõ gần nhất**; lần tìm sau thành công thì lỗi biến mất; mở lại hộp thì lỗi cũ bị xoá | **Nơi dùng tự lo**: màn đặt khối lỗi cạnh ô (`FilterPanel`, hai hộp ở `platform/quan-tri/nguoi-dung/`), nối nút "Thử lại" với lời tìm gần nhất của **màn**. Component chỉ nhận cờ `error` để không hiện "không có kết quả" bên cạnh một lần tìm hỏng. Input `errorTemplate` của bản cũ **bỏ** — khối đó vẽ ở cạnh ô, trong luồng, vì ca ghim đo trong thân panel, không trong lớp phủ | [FP] «lỗi tải → câu lỗi (role=alert) và nút "Thử lại" hiện cạnh ô; bấm "Thử lại" phát lại fieldSearch với CHUỖI GÕ GẦN NHẤT» · «hết lỗi (lần tìm sau thành công) → câu lỗi và nút "Thử lại" biến mất» · [HT] «tìm hỏng (mất kết nối) → câu lỗi hiện cạnh ô; tìm lại thành công → câu lỗi biến mất» · «tìm hỏng rồi hộp mở lại (moHop) → câu lỗi cũ bị xoá…» · [TC] `giữ lỗi của lần tìm` |
| 17 | **Bỏ kết quả của lời tìm cũ** khi lời mới đã về; huỷ thật yêu cầu đang bay | **Nơi dùng tự lo**: `TraCuuVaiTroStore` — `Subject` cộng `switchMap`, `catchError` nằm **trong** `switchMap` | [TC] «gõ tiếp khi request cũ chưa về → kết quả của request cũ tới muộn KHÔNG ghi đè kết quả mới» · `reset() — … request bị HUỶ thật` |
| 18 | Dòng phụ phân biệt mục trùng tên; vai trò hệ thống có chú thích "Vai trò hệ thống" | **Giữ**, đổi tên trường `hint` → `description`; căn cuối dòng, **cũng được tìm** | [HT] «vai trò hệ thống có chú thích "Vai trò hệ thống" trong dòng gợi ý; vai trò thường thì không» |
| 19 | Vai trò hệ thống của **chính mình** đứng ngoài ô — dòng riêng, không thành mục đã chọn — và bị lọc khỏi gợi ý; xem người khác thì là mục chọn thường | **Nơi dùng tự lo**: `GanVaiTroChonStore`, `HopGanVaiTroComponent` | [HG] «xem CHÍNH MÌNH: vai trò hệ thống đứng ngoài ô…» · «xem chính mình: gợi ý máy chủ trả về vai trò hệ thống của mình thì bị lọc khỏi danh sách gợi ý» · «xem người khác: vai trò hệ thống của họ là mục đã chọn bình thường (gỡ được qua ô)» |
| 20 | Mở hộp lần nữa thì lựa chọn của lần trước và gợi ý cũ không còn | **Nơi dùng tự lo**: `reset()` của store | [HG] «mở hộp lần nữa (moHop) → lựa chọn của lần trước không còn, gợi ý cũ bị xoá» · [TC] `reset() — mở lại hộp không mang dấu vết của lần mở trước` |
| 21 | Lỗi xác thực từ máy chủ (`fieldErrors`) gắn đúng ô Vai trò: câu dịch, `aria-invalid`, `aria-describedby` đúng | **Nơi dùng tự lo**: `FormField` bọc combobox, nối `shared/forms/` | [HT] «nhiều khoá cùng lúc: mỗi ô nhận ĐÚNG câu của mình…, kể cả ô combobox Vai trò» |
| 22 | Lớp nổi gắn vào `body`, ngoài khung cuộn; còn mở sau khi hiện, kể cả khi người dùng bật giảm chuyển động; chạy được trong hộp thoại và ngăn kéo | **Giữ**: lớp phủ CDK; trong hộp thoại, `aria-owns` — mục *Accessibility* | [AC] «có gợi ý: .p-autocomplete-overlay là phần tử ngoài khung cuộn của host» — hết đối tượng cùng bộ chọn, ca viết lại ở unit test component mới · [E2E] «bảng gợi ý trong hộp "Gán vai trò": hiện, còn mở, chọn được gợi ý» — đổi bộ chọn `ul.p-autocomplete-list`, `.p-autocomplete-chip` sang `role="listbox"` và token; giữ `aria-expanded="true"` |
| 23 | Tên truy cập của danh sách gợi ý là "Danh sách lựa chọn" (chuỗi của PrimeNG, `thuVienUi.aria.listLabel`) | **Bỏ có chủ đích.** Theo NXT, listbox lấy **tên của field** (hay input `label`) — "Danh sách lựa chọn" là chuỗi thư viện, không phải nghiệp vụ. Ca đổi giá trị mong đợi sang tên của field | [HG] «danh sách gợi ý có tên truy cập tiếng Việt, không phải "Option List"» |
| 24 | Nút gỡ token có tên "Gỡ" (`thuVienUi.aria.removeLabel`) | **Bỏ có chủ đích.** Theo NXT, "Bỏ {nhãn}" — nói cả tên mục, đúng điều spec `Autocomplete` cũ đòi mà chuỗi thư viện không làm | [HG] «nút gỡ mục đã chọn có tên "Gỡ", không phải "Remove"» |
| 25 | Vùng đọc `role="status"` báo "Đã chọn 2 mục" khi popup mở (`thuVienUi.selectionMessage`); spec cũ đòi thêm "{n} kết quả" khi ngừng gõ | **Bỏ có chủ đích.** Theo NXT, `LiveAnnouncer` báo **từng thay đổi** — "Đã thêm {nhãn}", "Đã bỏ {nhãn}" — và "Không có kết quả phù hợp". Không còn câu đếm tổng; vùng đọc là `aria-live`, không `role="status"` nên ca đổi cách đo. `searchMessage` ("Có {0} kết quả") chưa bao giờ tới người dùng — không có ca và không chép | [HG] «danh sách gợi ý đang mở → vùng đọc (role=status) báo số mục đã chọn bằng tiếng Việt ("Đã chọn 2 mục")…» |
| 26 | Input `loading` nhận nhưng **không nối vào gì** — không vòng quay, không `aria-busy` | **Giữ ý, sửa lỗi của bản cũ**: dòng "Đang tải…" trong popup và `aria-busy` trên listbox | *chưa có ca* — viết ở unit test component mới |
| 27 | `describedBy` nối nhầm vào `aria-labelledby`: biến dòng lỗi thành **tên** của ô, không phải phần mô tả | **Lỗi của bản cũ, không chép.** Component không có input `describedBy`: trong `FormField`, field nối `aria-describedby` đúng chỗ | *chưa có ca* — ca của `FormField` |
| 28 | Cỡ chữ và chiều cao theo ba cỡ; ô trong thanh công cụ lấy cỡ của thanh | **Giữ ý**, hai cỡ — hàng 29; ô trong dải đầu khung theo cỡ của thanh | *chưa có ca* |
| 29 | API: `variant` (`single`, `multiple`), `value` một chuỗi hay mảng, `(valueChange)`, `placeholder` bắt buộc, `inputId`, `Option.hint`, ba cỡ | **Giữ ý, đổi hình** — thay đổi phá vỡ: `variant="multiple"` thành `multiple`; `[value]` cộng `(valueChange)` thành `[(value)]` hay `[(values)]` hay `formControl`; `hint` thành `description`; `inputId` hết đối tượng (nhãn nối qua `FormField`); `placeholder` không bắt buộc. **Bỏ có chủ đích.** Cỡ `lg` — không nơi dùng nào dùng, theo NXT hai cỡ | mọi ca ở trên — ca đổi cách ráp component, không đổi khẳng định |
| 30 | Biến thể `allowCreate` cộng output `createRequested` — dòng "Tạo mới '…'" khi không có kết quả | **Bỏ có chủ đích.** Spec cũ khai, mã chưa bao giờ dựng, không màn nào cần; NXT cũng chưa có (`allowCustom` ghi P2) | *chưa có ca* |
| 31 | Ba ca rỗng — "Gõ ít nhất N ký tự", "Không tìm thấy '…'", danh mục rỗng — spec cũ đòi, mã cũ chưa phân biệt ca nào | **Giữ ý, chốt theo NXT**: hai câu — "Gõ ít nhất {n} ký tự" (câu mới) và "Không có kết quả phù hợp". Ca danh mục rỗng hoàn toàn dùng câu thứ hai | *chưa có ca* |
| 32 | Tô đậm đoạn khớp trong nhãn gợi ý — spec cũ đòi, mã cũ chưa dựng | **Giữ ý**: `highlightMatch`; màu `--core-combobox-match-text`, không đổi nền | *chưa có ca* |
| 33 | Quá năm chip thì hiện bốn chip cộng một chip "và N mục khác" bấm để bung — spec cũ đòi, mã cũ chưa dựng | **Bỏ có chủ đích.** Theo NXT, token xuống dòng, khung cao dần; nhãn "+N" NXT ghi P2 | *chưa có ca* |
| 34 | Dưới `$bp-sm` lớp nổi thành ngăn kéo đáy với ô gõ dính đỉnh — spec cũ đòi, mã cũ chưa dựng | **Bỏ có chủ đích.** Theo NXT, popup neo ô ở mọi bề rộng; NXT ghi "popup chưa chuyển sang dạng toàn màn" là việc còn mở | *chưa có ca* |

Việc cho `test-engineer` ở lượt thay: viết các ca *chưa có ca* ở mức màn (hàng 14) và ở unit test của component mới (hàng 13, 26, 28, 31, 32); đổi bộ chọn các ca hàng 22 theo bảng; đổi giá trị mong đợi của ca hàng 23, 24, 25 **chỉ sau khi** người dùng duyệt. Ca hàng 12 giữ nguyên khẳng định — chúng xanh trên cả hai hành vi.

## Lịch sử quyết định

| Ngày | Giá trị cũ → giá trị mới | Vì sao |
| --- | --- | --- |
| 2026-11-11 | Khung ô viền bốn cạnh, thông điệp dòng dưới ô → khung ô Horizon, thông điệp popup khi focus; vòng focus vẽ trong; vô hiệu mờ 0.4 | Fiori `ComboBox`, `InputBase` (lô 0b) |
| 2026-11-11 | Bảng *Độ lệch so với NXT* → bảng *Ngoại lệ so với Fiori* | Thứ bậc Fiori → NXT (ADR-0139, ADR-0140) |
| 2026-11-13 | Hình Horizon (`sap.m.ComboBox`: khung vạch đáy, thông điệp popup, danh sách mờ đóng 200 ms, focus vẽ trong, mờ 0.4) → hình iOS: khung nền `--core-color-bg-input` không viền, focus bóng, popup bo `--core-radius-overlay` bóng `--core-elevation-pop` mở/đóng tức thì, mờ `--core-opacity-disabled`. Bảng *có thật hôm nay* đọc lại theo `combobox/src/combobox.ts`; harness không còn | ADR-0143 quyết định 5, 10, 11 |
| 2026-11-16 | Bảng *Ngoại lệ* *Không có* → một hàng `nghiep-vu` (không nhận chữ tự do, khác `combo-boxes`); thêm câu mũi tên `slim-arrow-down` chung cho mọi ô chọn và câu giá trị khởi đầu hợp lý; dòng *Mốc nguồn* bản xem trước → trang HIG `pop-up-buttons`, `combo-boxes` | Bảng dịch hàng 72; hàng ngoại lệ mới chờ người dùng duyệt theo mã; [ADR-0153](../../adr/0153-nguon-hinh-thuc-la-apple-hig-components-dich-sang-web-muc-macos-la-chuan-luat-web-giu-tren-hig-khong-vat-lieu-kinh-khong-tai-san-apple.md) quyết định 11, 12 |
| 2026-11-16 (lượt sau) | Hàng ngoại lệ #1 `nghiep-vu` (không nhận chữ tự do) chờ duyệt → được duyệt, giữ hành vi hiện tại | Người dùng chốt ngày 2026-11-16 |
| 2026-11-17 | Khung cao "theo token" → cao đúng token kể cả viền, con bên trong thu; popup "rộng bằng khung" → rộng tối thiểu bằng khung; `readonly` → hình chỉ đọc chung; đứng một mình không nhãn chỉ ở chỗ ngữ cảnh đã nói ô chọn gì | Người dùng chốt hình chỉ đọc 2026-11-17; bảng dịch hàng 2, 40, 72; kiểm HIG-web 2026-11-16 |
| 2026-11-17 | Focus ô nhập: viền chủ đạo cộng vòng đặc 3px → viền chủ đạo 1px cộng quầng nhạt mỏng `--core-color-border-input-focus-halo` (`--core-focus-halo-width`), khung không đổi cỡ | Người dùng chốt 2026-11-17 *giống macOS: mỏng mờ khi click, rõ khi dùng phím* (`DESIGN.md` §11) |
| 2026-11-19 | Hàng *API vào–ra* "không có `error`, `minChars`" → có cả hai input, không còn nợ; hàng *Nơi dùng* neo tệp đã xoá `hop-gan-vai-tro` → danh sách theo lệnh `grep` (thêm đăng nhập, hộp sửa người dùng, nhật ký hoạt động, trưng bày, mẫu module) | Mã `combobox.ts` đã có `minChars`, `error`; review FE F-03 |
| 2026-11-19 | Đoạn *Nền* ba khối (`app-combobox-popup`, `app-combobox-tokens`, `ComboboxModel`…) → một component `CoreCombobox<K>` trong một tệp cộng `measureTokenOverflow` | Đọc mã: các tên cũ không còn trong `src/FE` (review FE F-03) |
| 2026-11-19 | Ngưỡng `minChars` 2 ở ba nơi dùng (hàng 2–4 của danh sách hành vi, mục *API*, `Cần chốt` #3) → ngưỡng 0 ở ô chọn vai trò, nơi dùng không truyền `minChars`; mở ô rỗng gọi API; tên ca đổi theo ca hiện có | Người dùng chốt 2026-11-18 ([`../Screens/10-nguoi-dung.md`](../Screens/10-nguoi-dung.md):316), ADR-0159 |
| 2026-11-19 | Thêm câu `''` và `null` cùng là "chưa chọn" ở mục *Forms*; hàng *Chuỗi mặc định* trỏ `Cần chốt` mới #9 (cách gỡ nợ `texts` — ghi nhận, chưa chọn phương án) | Đối chiếu `setValue`, `onBlur` ở `combobox.ts`; V-02 của review FE |
| 2026-11-26 | Popup bung, thu tức thì; mục đổi nền tức thì → nhịp lớp nổi neo và vai rê mục danh sách của [`../DESIGN.md`](../DESIGN.md) §7; danh sách đổi theo phím gõ vẫn tức thì | Người dùng chọn mức Rõ trên bản xem trước chuyển động; ADR-0173, LW15; chỉ trên nhánh dự án |
