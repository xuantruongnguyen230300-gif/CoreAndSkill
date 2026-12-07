---
kind: luat
scope: core
verified: chua-doi-chieu
---

# Search

🚧 **ĐÃ CHỐT — ĐANG THI CÔNG.** Mã `Search` đã về ngày 2026-11-10 và viết lại ở lô khung của đợt đổi giao diện (đọc 2026-11-16) ([ADR-0131](../../adr/0131-thay-primeng-bang-component-tu-so-huu-theo-nxt-design-go-primeng-trong-lo-dau-roi-thay-tai-cho-trong-shared-components.md) quyết định 9, bước dựng 2); hình thức viết lại theo [ADR-0143](../../adr/0143-nguon-hinh-thuc-ios-don-gian-tu-dung-tren-token-va-cdk-bo-fiori-nxt-ha-co-tep-sinh-go-cong-cu-chep-mat-do-gon-menu-thu-hep.md) và bảng token của [`../DESIGN.md`](../DESIGN.md). Chưa có người mở tệp này ra đối chiếu trọn với mã nên `verified:` giữ `chua-doi-chieu`. Nhãn còn `🚧` vì lớp `core.fiori` còn ghi đè khung ô và chưa có harness (bảng dưới). Ô tìm của ba màn danh sách đứng ở `Toolbar` mới: `core-search` được dựng trong `src/FE/src/app/shared/components/toolbar/toolbar.component.html` (chuỗi `<core-search`), ba màn khai `search: { placeholderKey: … }` ở `*.page.ts` (đọc mã 2026-11-16); `Toolbar` cũ với ô tìm riêng đã rút ngày 2026-11-10.

**Hình thức theo bản xem trước đã duyệt 2026-11-13:** ô nền `--core-search-bg`, không viền; kính lúp `search` đứng **đầu** ô, trang trí, không là nút; có chữ thì có nút xoá `x`; Enter phát tìm; focus = nền sáng + viền + vòng focus. Cách màn đưa từ khoá lên URL, độ trễ tìm khi gõ và luật "tìm không dấu" giữ nguyên.

| Mục trong spec | Có thật hôm nay (đọc mã 2026-11-16; đường dẫn dưới `src/FE/src/app/shared/components/search/src/`) | Còn nợ → sẽ thành |
| --- | --- | --- |
| Component, mã viết tay | `search.ts`, chuỗi `selector: 'core-search',`, chuỗi `export class CoreSearch`; tệp không còn dòng tệp sinh (`grep -c "TỆP SINH"` in `0`); `search.spec.ts`, chuỗi `describe('CoreSearch'` | — |
| Trần số ký tự `maxLength` (mặc định 200) | `search.ts`, chuỗi `readonly maxLength = input<number \| null>(200);`, chuỗi `[attr.maxlength]="maxLength()"`; ca `search.spec.ts`, chuỗi `describe('CoreSearch maxLength'` | — |
| Hai hàm thuần | `search.ts`, chuỗi `export function coreFold`, chuỗi `export function coreMatches` | — |
| Harness | **Không có.** Không tệp `*.harness.ts` dưới `src/FE/src/app/shared/components/search/` (đọc mã 2026-11-16) | `test-engineer` quyết |
| Khoá i18n | `search.ts`, chuỗi `inject(TranslateService, { optional: true })`, chuỗi `dich('chung.timKiem.goiY')`, chuỗi `dich('chung.timKiem.xoa')`; `src/FE/public/i18n/vi.json`, chuỗi `"timKiem": {` — `placeholder` là `null` thì đọc `chung.timKiem.goiY`, nút xoá đọc `chung.timKiem.xoa` | — |
| Kính lúp đầu ô trang trí, không có nút tìm cuối ô, nút xoá khi có chữ | `search.ts`, chuỗi `<core-icon class="core-search__icon" name="search" />`, chuỗi `class="core-search__clear"`, chuỗi `tabindex="-1"`; Enter phát `submitted` | — |
| Khung ô theo token mới | `search.css`, chuỗi `background: var(--core-search-bg, var(--core-color-bg-subtle));`, chuỗi `.core-search__control:focus-within`, chuỗi `box-shadow: 0 0 0 var(--core-focus-halo-width) var(--core-color-border-input-focus-halo);` | Lớp `core.fiori` từng ghi đè nền và độ rộng viền của ô (quy tắc `.core-search__control` của lớp phủ) — gỡ ở lượt gỡ cuối của [ADR-0150](../../adr/0150-datagrid-doi-co-cot-bang-tay-cam-o-tieu-de-go-lop-core-fiori-cuoi-dot-component.md) quyết định 5, quy tắc còn cần chuyển về `search.css` cùng lô — `frontend-expert` |
| Nhãn `showLabel` màu nhãn trường (viết 2026-11-17) | Có (đọc mã 2026-11-17): `search.css`, chuỗi `color: var(--core-search-label-text, var(--core-color-text-label));` — sửa sau lần đo 2026-11-16 thấy khác màu nhãn `FormField` | Chưa đo lại bằng trình duyệt — `test-engineer` |
| Nút xoá đổi nền khi rê (viết 2026-11-17) | Có (đọc mã 2026-11-17): `search.css`, chuỗi `.core-search__clear:hover {` mang `background: var(--core-color-bg-subtle-hover);`, bọc `@media (hover: hover)`; trong lớp nổi `-bg-subtle-raised-hover` (nền ô đã lên bậc `-raised`). Ca `search/src/search.hinh-thuc.spec.ts` (trạng thái nghỉ); rê thật: `src/FE/e2e/trung-bay/re-chuot-hinh-thuc.spec.ts`, ca `Search: nút xoá rê thì nền bg-subtle-hover, icon lên text-default` và `Search trong lớp nổi: nút xoá rê đọc bg-subtle-raised-hover, khác nền ô` | Không còn nợ |
| Nơi dùng | `core-search` được dựng một chỗ ở `src/FE/src/app/shared/components/toolbar/toolbar.component.html` (chuỗi `<core-search`) — ba trang danh sách không còn đặt thẻ riêng trong `*.page.html`, chỉ khai cấu hình `search` ở `*.page.ts` — và ở trang trưng bày `src/FE/src/app/platform/trung-bay/components/mau-search/mau-search.component.html`; liệt kê bằng `grep -rl "<core-search" src/FE/src --include=*.html` (đọc mã 2026-11-16) | — |
| Gợi ý trong ô nói tìm được theo trường nào — bảng dịch hàng 33, HIG `search-fields` (đọc 2026-11-16) | Ba màn danh sách đều khai khoá gợi ý riêng, ví dụ `src/FE/src/app/platform/he-thong/don-vi/pages/danh-sach/danh-sach-don-vi.page.ts`, chuỗi `search: { placeholderKey: 'donVi.timKiem.nhan' }`, chữ `src/FE/public/i18n/vi.json`, chuỗi `"nhan": "Tìm theo mã hoặc tên đơn vị"`. Chữ mặc định của component còn chung chung: chuỗi `"goiY": "Tìm kiếm"` ở khoá `chung.timKiem` | Màn danh sách mới cũng khai `placeholderKey` nói trường tìm; chữ mặc định chỉ là dự phòng, không thay câu của màn — mục *Accessibility*, hàng *Placeholder*. Rà bằng `grep -rn "placeholderKey" src/FE/src/app/platform --include=*.page.ts` |
| `loading` (hàng 3 bảng hành vi) | **Không có — chốt bỏ.** `search.ts` không có input `loading` (`grep -c loading` in `0`). Chỉ báo tải lại danh sách là lớp phủ bận của bảng, không ở ô tìm; ô không bao giờ khoá | Phiên chính chốt theo uỷ quyền 2026-11-12 — xem *Lịch sử quyết định* |

**Nền:** tự dựng, không bọc thư viện nào, không dùng CDK. Một ô nhập cộng icon và nút xoá không có hành vi "khó" nào theo [`../COMPONENTS.md`](../COMPONENTS.md) §4. Thư mục: `src/FE/src/app/shared/components/search/`.

**Mốc nguồn:** HIG `search-fields` (đọc 2026-11-16); giá trị: bản xem trước đã duyệt 2026-11-13, khối "Ô nhập / select" (ô tìm) và "Toolbar"; token: `--core-search-*`.

---

## Mục đích

Tìm nhanh một bản ghi trong danh sách bằng vài ký tự — một ô có kính lúp, nút xoá, và phím `Esc` xoá nội dung.

## Khi nào dùng / khi nào KHÔNG dùng

| Dùng | Không dùng |
| --- | --- |
| Ô tìm của thanh công cụ một danh sách — đứng đầu thanh, lọc chính danh sách bên dưới (LW13, người dùng giữ 2026-11-16) | 🛑 Trường nhập có giá trị lưu lại — mã, tên → [`FormField.md`](./FormField.md) với `coreInput`. Ô tìm không có dấu bắt buộc, không có thông điệp trạng thái |
| Ô tìm bên trong panel chọn: danh sách nhân viên, phòng ban | 🛑 Chọn một giá trị từ danh sách gợi ý để **lưu** → entry point `combobox` |
| Ô tìm trong một thư viện nhỏ: icon, mẫu | 🛑 Tìm toàn hệ thống — trang, bản ghi gần đây, hành động → bảng lệnh `Ctrl+K`, chưa có trong Core |

## Biến thể

Không có biến thể màu. Hai cỡ và hai công tắc:

| Công tắc | Hiệu ứng |
| --- | --- |
| `size` — `md` (mặc định), `sm` | Chiều cao theo mục *Kích thước* |
| `showLabel` | Hiện nhãn phía trên ô — dùng trong form hay panel. Nhãn là **nhãn trường**: chữ `--core-typography-label-xs-size`/`-weight`, màu `--core-color-text-label`, như nhãn [`FormField.md`](./FormField.md) (mặc định theo đề xuất 2026-11-17, người dùng chưa duyệt riêng). Mặc định nhãn chỉ còn cho trình đọc màn hình |
| `debounce` | Chờ ngừng gõ trước khi cập nhật `value`: `0` cho dữ liệu tại máy, cỡ 250 ms khi mỗi lần gõ gọi máy chủ |
| `loading` | **Bỏ** (2026-11-12): mã sinh NXT không có; tải lại báo bằng lớp phủ bận của bảng, ô không đổi hình |

## Kích thước

| `size` | Chiều cao | Dùng khi |
| --- | --- | --- |
| `md` — **mặc định** | `--core-search-height` (mặc định `--core-size-control-md`) | Thanh công cụ danh sách |
| `sm` | `--core-search-height-sm` (mặc định `--core-size-control-sm`) | Panel lọc, menu, bảng nhỏ trong hộp thoại |

Bề rộng do bố cục của cha quyết; ô không có bề rộng riêng. Trong thanh công cụ ô rộng cố định `--core-layout-toolbar-search-width` ([`../DESIGN.md`](../DESIGN.md) §9.1 mục 4), hẹp thì co theo truy vấn vùng chứa của thanh công cụ (§6.3) — **trang** đặt `max-inline-size` bằng token ngữ nghĩa đó; `Search` không đọc nó, nên ô tìm ở chỗ khác (hộp thoại chọn giá trị) vẫn trải hết hàng.

## Trạng thái

| Trạng thái | Xử lý | Áp dụng |
| --- | --- | --- |
| `default` | Khung nền `--core-search-bg`, viền `--core-border-width-default` trong suốt (giữ chỗ cho viền focus), bo `--core-search-radius`; kính lúp `--core-search-icon`; chữ `--core-search-text` theo `--core-typography-body-md-size`, `--core-typography-body-md-weight`; placeholder `--core-search-placeholder` | Có |
| `hover` | Khung không đổi hình khi rê chuột. **Nút xoá** (khi có chữ) là control bấm được: rê thì nền `--core-color-bg-subtle-hover`, bọc `@media (hover: hover)`, đổi tức thì, không chuyển tiếp (bảng dịch hàng 26; [`../DESIGN.md`](../DESIGN.md) §7) | Có (nút xoá) |
| `focus-visible` | Nền `--core-color-bg-input-focus`, viền `--core-color-border-input-focus` dày `--core-border-width-default`, cộng quầng `--core-focus-halo-width` màu `--core-color-border-input-focus-halo` quanh khung (chuột hay phím; không vòng đặc, không `outline`) ([`../DESIGN.md`](../DESIGN.md) §2, dòng *Focus*). Kích thước khung không đổi. Focus bám `:focus-within` của khung, nên cả nút xoá khi được bấm bằng chuột cũng nằm trong | Có |
| `active` | Không áp dụng. Ô nhập không có trạng thái "đang bị nhấn" phân biệt được với focus | Không |
| `disabled` | Không áp dụng. Ô tìm không khoá: nếu danh sách không tìm được lúc này thì ẩn ô hay giải thích lý do. Bản cũ có `disabled` ở `Toolbar` nhưng không màn nào đặt — mục *Danh sách hành vi*, hàng 11 | Không |
| `loading` | **Bỏ (2026-11-12).** Bản cũ của dòng này: `loading` bật: một icon `loader-2` thứ hai quay ở đuôi ô, trước nút xoá; quay một vòng mỗi `--core-motion-duration-loop`, mang dấu chung của chỉ báo chờ lặp ([`../DESIGN.md`](../DESIGN.md) §7 *Giảm chuyển động*) — chậm lại, không đứng yên, khi giảm chuyển động. **Ô không khoá**: khoá nuốt ký tự đang gõ, lỗi tệ hơn việc huỷ một request thừa. `aria-busy` đặt ở **vùng kết quả** của nơi dùng, không ở ô | Có |
| `error` | Không áp dụng. Lỗi của lần tìm hiện ở vùng kết quả của trang, không ở ô | Không |
| `empty` | Ô rỗng: placeholder hiện, **không có nút xoá**, `Esc` không bị chặn — để `Esc` đóng hộp thoại hay panel bao quanh | Có |

Nút xoá chỉ hiện khi ô có nội dung.

## Token dùng

> 📖 Giá trị: [`../DESIGN.md`](../DESIGN.md) §12.3. Token tầng component `--core-search-*` đọc kèm mặc định ở chỗ đọc ([`../DESIGN.md`](../DESIGN.md) §6.5); tệp này gọi tên và nêu token ngữ nghĩa làm mặc định.

| Nhóm | Token |
| --- | --- |
| Khung | `--core-search-bg` (mặc định `--core-color-bg-subtle`) · `--core-search-radius` (`--core-radius-control`) |
| Chữ và icon | `--core-search-text` (`--core-color-text-default`) · `--core-search-placeholder` (`--core-color-text-subtle`) · `--core-search-icon` (`--core-color-text-subtle`) |
| Cỡ | `--core-search-height` (`--core-size-control-md`) · `--core-search-height-sm` (`--core-size-control-sm`) |
| Ngữ nghĩa đọc thẳng | `--core-color-bg-input-focus` · `--core-color-border-input-focus` · `--core-focus-ring-{width,color}` · `--core-typography-{body-md,label-xs}-{size,weight}` · `--core-typography-leading` · `--core-space-gap-{xs,sm}` · `--core-space-inset-{xs,md}` · `--core-border-width-default` · `--core-size-control-sm` (nút xoá) · `--core-size-icon-{sm,md}` |

Chế độ màu cưỡng bức (`forced-colors: active`): viền khung `CanvasText`. Icon trong ô đặt cỡ bằng `--core-size-icon-md` qua `--core-icon-size` ([`Icon.md`](./Icon.md) mục *Kích thước*).

## Responsive

| Ngưỡng | Hành vi |
| --- | --- |
| Mọi điểm ngắt | Ô không có điểm ngắt riêng. Trần bề rộng, trải hết hàng ở màn hẹp, xếp xuống hàng riêng — việc của bố cục nơi đặt; trong thanh công cụ, ô co lại theo truy vấn vùng chứa ≤ 700px ([`../DESIGN.md`](../DESIGN.md) §6.3), mục *Danh sách hành vi* hàng 6 |

## Accessibility

| Khoản | Yêu cầu |
| --- | --- |
| Phần tử | `<input type="search">` có `<label for>` thật. **Không** thêm `role="searchbox"` — native đã có. `autocomplete="off"`, `spellcheck="false"`; `maxlength` theo input `maxLength` |
| Nhãn | `label` bắt buộc, nói hành động và đối tượng: "Tìm chức danh". Ẩn thị giác bằng lớp `.sr-only` đang có (không thêm lớp thứ hai) trừ khi `showLabel`. Mỗi thể hiện một `id` duy nhất, `for` trỏ đúng ô của chính nó |
| Placeholder | Nói tìm theo trường nào, qua khoá dịch: "Mã hoặc tên chức danh" (bảng dịch hàng 33). Không lặp nhãn, không thay nhãn; màn danh sách luôn truyền câu của mình, chữ mặc định chỉ là dự phòng |
| Landmark | `role="search"` **do nơi đặt**: khối bọc ô tìm cùng các điều khiển liên quan mang vai đó; `Search` không tự mang |
| Kết quả | Báo ở vùng `role="status"` của trang ("Tìm thấy 4 chức danh"), vì chỉ trang biết số kết quả — [`Table.md`](./Table.md) giữ vùng này |
| Nút xoá | `<button type="button" tabindex="-1">`; tên truy cập từ khoá dịch ("Xoá nội dung tìm kiếm"); icon `x` trang trí. **Ngoài thứ tự Tab** — `Esc` làm cùng việc, nên ô vẫn là một điểm dừng Tab; chuột và cảm ứng vẫn bấm được. Vùng bấm bằng `--core-size-control-sm` |
| Nút xoá của trình duyệt | Ẩn đi, để chỉ có một nút xoá nhất quán |
| Icon | Kính lúp là trang trí (`aria-hidden`), đứng **trước** ô nhập trong DOM |
| Tương phản | Ranh giới ô so với nền thẻ: mục tiêu ≥ 3:1 ở [`../DESIGN.md`](../DESIGN.md) §2; tỉ lệ từng cặp ở §12.6 — nền ô không viền trên nền thẻ dưới 3:1 là ngoại lệ có tên của LW3 ([`../DESIGN.md`](../DESIGN.md) §12.7 hàng 1, người dùng giữ 2026-11-16); focus có viền và vòng đạt ngưỡng |
| Chữ | Placeholder mặc định và tên nút xoá qua khoá dịch ở mục *API dự kiến*; nhãn và placeholder riêng của màn do màn truyền, đã dịch |

**Bản đồ phím**

| Phím | Hành vi |
| --- | --- |
| Gõ | Cập nhật `value` theo `debounce` — `0` thì mỗi ký tự |
| `Esc` | Ô có nội dung: xoá nội dung, giữ focus, **không lan lên** — để không đóng hộp thoại bao quanh. Ô rỗng: không chặn |
| `Enter` | Chốt `value` ngay không chờ `debounce`, rồi phát `submitted` — cho tìm kiếm chỉ chạy khi bấm |
| `Tab` | Vào ô rồi ra; nút xoá không nằm trong thứ tự Tab |

## API dự kiến

Bảng checklist — [`../../wiki-core/fe/05-component-library.md`](../../wiki-core/fe/05-component-library.md) §6.1, luật F70:

| # | Mục | Có / không áp dụng | Tên input, output, slot, khoá dịch, token hoặc lý do |
| --- | --- | --- | --- |
| 1 | Bốn quy ước | Có | `input()`, `model()`, `output()` dạng hàm; `input.required` cho `label`; tên trung tính nghiệp vụ; không `ViewChild` để với vào con |
| 2 | Điểm mở rộng bằng content projection | Không áp dụng | Ô tìm không có phần nội dung nào do nơi dùng quyết; nút lọc, chip đứng cạnh ô do bố cục của nơi dùng |
| 3 | `ControlValueAccessor` | Không áp dụng | Đoạn *Form* dưới bảng chi tiết |
| 4 | `input()`, `model()`, `output()` | Có | `value` là `model()` — trạng thái hai chiều duy nhất; còn lại `input()`; một `output()` là `submitted` |
| 5 | Chuỗi ghi đè qua khoá dịch | Có | `chung.timKiem.goiY`, `chung.timKiem.xoa` |
| 6 | Token tầng component | Có | Bảng *Token dùng*: `--core-search-*` kèm token ngữ nghĩa làm mặc định |
| 7 | Harness | Có ở spec; chưa có ở mã | `SearchHarness`, hostSelector `core-search` — `getValue()`, `setValue()`, `getLabel()`, `getPlaceholder()`, `clear()`, `focus()`, `pressEscape()`, `pressEnter()`; nợ ở bảng đầu tệp |
| 8 | API công khai ổn định | Có | Đổi tên hay kiểu một input, đổi chữ ký hai hàm thuần hay harness là thay đổi phá vỡ — `CHANGELOG.md`, mục *Dự án phải làm gì* |

Bảng chi tiết:

Selector `core-search` — ô tìm không cần ngữ nghĩa của một phần tử gốc nào, nên không dùng selector thuộc tính. Lớp `SearchComponent`, tệp `search/search.component.ts` ([`../../quy-uoc/fe-ui-conventions.md`](../../quy-uoc/fe-ui-conventions.md) §1.5). Thư mục còn xuất: hai hàm thuần `foldText`, `matchesQuery`, và lớp harness `SearchHarness`.

| Tên | Chiều | Kiểu | Mặc định | Ghi chú |
| --- | --- | --- | --- | --- |
| `label` | `input.required` | `string` | Không có mặc định — bắt buộc | Tên truy cập; chuỗi đã dịch |
| `placeholder` | `input` | `string \| null` | `null` | `null` = chữ mặc định của khoá `chung.timKiem.goiY`. Màn có thể nói tìm theo gì |
| `showLabel` | `input` | `boolean` | `false` | |
| `size` | `input` | `'sm' \| 'md'` | `'md'` | |
| `debounce` | `input` | `number` — mili giây | `0` | `0` cho dữ liệu tại máy; cỡ 250 khi gọi máy chủ. Màn danh sách của Core để `0` và giữ nhịp chờ ở store của màn (hàng 4) |
| `maxLength` | `input` | `number \| null` | `200` | **Thêm so với NXT.** Trần số ký tự, đặt thành thuộc tính `maxlength` của `<input>`: trình duyệt chặn gõ và cắt phần dán vượt trần, nên chuỗi người dùng gõ không vượt trần và không lần phát `value` nào mang chuỗi vượt trần. Mặc định bằng trần `searchText` mà card của ba danh sách Core khai — "Tối đa 200 ký tự" ở [`../../contracts/users.md`](../../contracts/users.md) §3, [`../../contracts/roles.md`](../../contracts/roles.md) §1, [`../../contracts/tenants.md`](../../contracts/tenants.md) §1. Màn gọi endpoint có trần khác truyền trần của card đó; `null` bỏ trần — chỉ cho lọc tại máy. `value` đặt từ ngoài mà dài hơn trần — URL mang chuỗi dài — thì **không** bị cắt: URL là nguồn sự thật, máy chủ trả 400 và màn vào khối lỗi ([`../../quy-uoc/fe-architecture.md`](../../quy-uoc/fe-architecture.md) §2.8 luật 2) |
| `value` | `model` | `string` | `''` | Nội dung ô, hai chiều. Cập nhật sau `debounce`; đổi từ ngoài — "Xoá bộ lọc", URL mất `searchText` — thì ô đổi theo và một lần chờ còn treo bị huỷ để chữ cũ không quay lại. Trả đúng chuỗi người dùng gõ, **không** cắt khoảng trắng, không bỏ dấu |
| ~~`loading`~~ | — | — | — | **Bỏ** theo chốt 2026-11-12 (bảng đầu tệp, dòng `loading`); tên giữ trong bảng để người đọc spec cũ biết nó không còn |
| `submitted` | `output` | `string` | — | Bấm `Enter` |
| `focus()` | phương thức | `() => void` | — | Đưa focus vào ô — chẳng hạn sau khi xoá bộ lọc |
| `clear()` | phương thức | `() => void` | — | Xoá nội dung, chốt `value` ngay, giữ focus — cùng việc của nút xoá và `Esc` |
| Nội dung | content projection | — | Không có | Không áp dụng — mục 2 của checklist |

**Hai hàm thuần**, dùng ở mọi nơi, kể cả ngoài component — `combobox`, `table`, `value-help` của NXT import chúng:

| Hàm | Làm gì |
| --- | --- |
| `foldText(text)` | Chữ thường, bỏ dấu tiếng Việt, `đ` thành `d` — "Nguyễn Đức" thành "nguyen duc" |
| `matchesQuery(query, ...fields)` | Mọi từ của `query` có trong ít nhất một trường, không phân biệt hoa thường, dấu, thứ tự từ: "ke toan tong" khớp "Kế toán tổng hợp". Truy vấn rỗng khớp mọi thứ |

**Khoá i18n:**

| Khoá | Chữ đề xuất | Dùng ở |
| --- | --- | --- |
| `chung.timKiem.goiY` | Tìm kiếm | Placeholder mặc định khi nơi dùng không truyền |
| `chung.timKiem.xoa` | Xoá nội dung tìm kiếm | Tên truy cập của nút xoá |

**Form:** ô tìm không phải control biểu mẫu — nó không lưu giá trị vào form nghiệp vụ, nên không cài `ControlValueAccessor`; giá trị đi qua `model()`. Màn cần gắn form thì dùng [`FormField.md`](./FormField.md). Tìm không dấu là việc của BE: FE gửi nguyên văn chuỗi người dùng gõ và không lọc lại kết quả máy chủ; `matchesQuery` chỉ cho lọc dữ liệu đã nằm sẵn ở máy.

## Danh sách hành vi của bản cũ

[ADR-0131](../../adr/0131-thay-primeng-bang-component-tu-so-huu-theo-nxt-design-go-primeng-trong-lo-dau-roi-thay-tai-cho-trong-shared-components.md) quyết định 17. Nguồn: phần ô tìm của spec `Toolbar` (đã rút); unit test của `Toolbar`; spec ghim `*.giu-hanh-vi-icon.spec.ts` của các trang danh sách. Phân loại: **giữ** · **nơi dùng tự lo** · **bỏ có chủ đích** kèm . Nguyên tắc tạm của đợt: điểm lệch chưa chốt thì theo NXT; lỗi của bản cũ thì sửa ([`../../adr/nhat-ky-quyet-dinh.md`](../../adr/nhat-ky-quyet-dinh.md), dòng 2026-11-10 gom mục chờ duyệt).

Tệp ca ghim — khoá `T<n>` dùng ở cột cuối:

| Khoá | Tệp |
| --- | --- |
| T1 | `src/FE/src/app/shared/components/toolbar/toolbar.component.spec.ts` |
| T2 | `src/FE/src/app/shared/components/toolbar/toolbar.component.khoi-danh-sach.spec.ts` |
| T3 | `src/FE/src/app/platform/quan-tri/vai-tro/pages/danh-sach/danh-sach-vai-tro.giu-hanh-vi-icon.spec.ts` |
| T4 | `src/FE/src/app/platform/quan-tri/nguoi-dung/pages/danh-sach/danh-sach-nguoi-dung.giu-hanh-vi-icon.spec.ts` |
| T5 | `src/FE/src/app/core/list/list-state.store.spec.ts` |
| T6 | `src/FE/e2e/man/ca-khoi-danh-sach.ts` |

| # | Hành vi bản cũ | Phân loại | Ca đang ghim |
| --- | --- | --- | --- |
| 1 | `<label for>` thật, ẩn thị giác; mỗi thể hiện một `id` duy nhất; ô có tên truy cập là nhãn, không phải icon | **Giữ** | T2 «mỗi thể hiện một id duy nhất; <label for> trỏ đúng ô của chính nó» · T3 «ô tìm có tên truy cập là nhãn (label gắn với input) không rỗng, không phải icon» · T4 «ô tìm: đúng một icon trang trí đứng TRƯỚC ô nhập; ô có tên truy cập là nhãn không rỗng» |
| 2 | Đúng **một** icon trang trí khi ô đứng yên, đứng **trước** ô nhập | **Giữ**. Lưu ý lỗi của ca ghim (F-01): khẳng định "đứng trước" luôn xanh khi icon không còn là con trực tiếp của khối cũ, vì `indexOf` trả −1. `test-engineer` sửa bằng `compareDocumentPosition(...) & Node.DOCUMENT_POSITION_FOLLOWING` **trước** lượt thay | T3 «ô tìm: đúng một icon trang trí khi đứng yên, đứng TRƯỚC ô nhập» · T4 như hàng 1 |
| 3 | `loading`: một icon quay thứ hai ở đuôi ô; tải xong chỉ còn một icon, không animation; **ô không khoá** | **Bỏ có chủ đích (2026-11-12)** — mã sinh NXT không có `loading`; báo tải lại bằng lớp phủ bận của bảng; vế "ô không khoá" giữ | T3 «đang tải lại: thêm một icon trang trí thứ hai (spinner) và nó quay; tải xong thì còn một, không animation» |
| 4 | Component **không** debounce, phát mỗi lần nội dung đổi; chờ ngừng gõ, bỏ truy vấn trùng, bỏ kết quả cũ, cắt khoảng trắng thuộc `setSearchText` của màn | **Giữ** `debounce` mặc định `0` và `value` trả chuỗi thô. Phần còn lại là **nơi dùng tự lo** — store danh sách ở `core/list/` | T5 «gõ liên tục → chỉ một lần ghi URL sau khi ngừng gõ, từ khoá đã trim, page về 1» |
| 5 | Ô lấy nội dung từ trang cha, đổi theo khi trang đổi từ ngoài (URL mất `searchText`, "Xoá bộ lọc") | **Giữ**, bằng `value` hai chiều | T5 «F3 — URL mất searchText (bấm mục menu) rồi gõ lại đúng từ cũ → từ khoá lên URL lại và lưới lọc lại» |
| 6 | Trần bề rộng ô `--toolbar-search-w-max` từ `$bp-md` trở lên; dưới ngưỡng ô trải hết hàng | **Nơi dùng tự lo**: `layout`, `filter` ở pha 3 đặt bề rộng; `Search` không có bề rộng riêng. Token trần nay là `--core-layout-toolbar-search-width` ([`../DESIGN.md`](../DESIGN.md) §12.4), trang đọc; `--toolbar-search-w-max` bị thay | T2 «trần --toolbar-search-w-max (360px) từ $bp-md; dưới ngưỡng trải hết hàng, không trần» · T6 «Ô tìm không vượt trần (đo ở khung rộng ≥ $bp-md)» — hàm `kiemKhoiDanhSach` |
| 7 | Khu tìm mang `role="search"`; khối ngoài thanh công cụ không mang vai trò | **Nơi dùng tự lo**: bố cục bọc `Search` trong phần tử `role="search"` | Chưa có ca |
| 8 | `Esc` trong ô tìm xoá nội dung ô — spec cũ đòi, **mã cũ chưa làm** | **Giữ** (NXT có); `Esc` không chặn khi ô rỗng | Chưa có ca ở bản cũ; ca của NXT chép theo |
| 9 | Một đường biên khi focus, kích thước khung không đổi giữa nghỉ và focus | **Đổi (2026-11-13)** — focus = nền `--core-color-bg-input-focus` + viền `--core-color-border-input-focus` + vòng `--core-focus-ring-*` ([`../DESIGN.md`](../DESIGN.md) §2); kích thước khung vẫn không đổi | T1 «có focus: không outline ngoài, viền 1px + bóng trong 1px = 2px màu --color-text» — ca đổi theo phép đo mới · «kích thước hộp ô không đổi giữa nghỉ và focus» giữ |
| 10 | Ô dùng họ chữ giao diện, không rơi về font hệ thống của `<input>` | **Giữ**; ca đo tên họ chữ đổi theo họ chữ mới | T1 «font-family tính ra bắt đầu bằng Be Vietnam Pro (không rơi về font hệ thống của <input>)» |
| 11 | `disabled` của thanh công cụ khoá ô tìm | **Bỏ có chủ đích** — theo NXT ô tìm không khoá; không màn nào đặt `disabled` cho thanh công cụ | Chưa có ca |
| 12 | Placeholder bằng chính nhãn của ô | **Nơi dùng tự lo**: màn truyền `placeholder` nói tìm theo gì, hay dùng chữ mặc định. Chữ mặc định và chữ placeholder của từng màn danh sách | Chưa có ca |
| 13 | `aria-busy` trên vùng kết quả khi đang tìm — không đặt ở ô | **Nơi dùng tự lo**: `DataTable` giữ vùng kết quả | Chưa có ca |
| 14 | Nút xoá nội dung — spec cũ không khai, mã cũ không có | **Giữ** như điểm bổ sung của NXT, không phải hành vi cũ: `tabindex="-1"`, tên từ khoá dịch | Chưa có ca ở bản cũ |

## Ngoại lệ so với nguồn hình thức

Không có. `search-fields` không nói gì về độ dài tối đa nên input `maxLength` (trần `searchText` của card hợp đồng, mục *API dự kiến*) không là chỗ khác nguồn. Ô tìm đứng đầu thanh công cụ thay vì cuối thanh, và việc vào màn danh sách thì focus vào ô, đã có ở LW13 (bảng dịch hàng 31, 32), không lặp lại ở đây.

## Ổn định bố cục, hiệu năng

Không trạng thái nào của ô đổi kích thước hay vị trí của phần tử liền kề: ô cao cố định `--core-search-height`, rộng theo bố cục; nút xoá hiện, ẩn nằm trong khung ô, không đẩy phần tử khác; focus chỉ đổi màu viền và vòng bóng `--core-focus-ring-*`, không đổi kích thước khung ([`../DESIGN.md`](../DESIGN.md) §9.1). Tuân luật CSS của [ADR-0146](../../adr/0146-ngan-sach-hieu-nang-fe-co-trang-toi-da-100-dom-luoi-3000-do-cpu-4x-tren-may-dev-cam-backdrop-filter-bong-hai-lop.md): không `backdrop-filter`, vòng focus một lớp bóng, chuyển động chỉ `transform`, `opacity`. Ô không có danh sách nên không có ngân sách DOM.

## Do / Don't

- ✅ Luôn truyền `label` nói hành động và đối tượng: "Tìm chức danh".
- ✅ Truyền `placeholder` nói tìm theo gì: "Mã hoặc tên".
- ✅ Đặt `debounce` cỡ 250 chỉ khi mỗi lần gõ gọi máy chủ; để `0` khi lọc tại máy hoặc khi store của màn đã chờ.
- ✅ Bọc khu có ô tìm trong phần tử `role="search"`, và báo số kết quả ở vùng `role="status"` của trang.
- ❌ Không khoá ô khi đang tải — tải lại báo bằng lớp phủ bận của bảng.
- ❌ Không thêm một lớp chờ ngừng gõ thứ hai bên trong màn khi store đã có — hai lớp chờ cộng thành độ trễ không ai khai.
- ❌ Không bỏ dấu hay cắt khoảng trắng chuỗi trước khi gửi — việc của BE và của store.
- ❌ Không dùng `Search` cho trường lưu giá trị — dùng `FormField`.

## Cần chốt

| # | Câu hỏi | Ai trả lời được |
| --- | --- | --- |
| 1 | **Đã đóng 2026-11-13:** focus theo `--core-focus-ring-*` và `--core-color-border-input-focus` của [`../DESIGN.md`](../DESIGN.md) §12.3; hai token đề xuất `--core-search-border-focus`, `--core-search-border-width-focus` **bỏ** | Đã trả lời |
| 2 | Tên hai hàm thuần `foldText`, `matchesQuery` — chọn ở spec này để thay `nxtFold`, `nxtMatches` bị luật F69 cấm. Đổi tên thì đổi ở spec `combobox`, `table`, `value-help` | `frontend-expert`, lượt dựng `search` |
| 3 | **Đã xong (đọc mã 2026-11-16):** `maxLength` (mặc định 200) và khoá dịch `chung.timKiem.*` đã vào mã; chỉ còn harness (`test-engineer` quyết) và lớp `core.fiori` ghi đè khung ô — hàng *Khung ô* ở bảng đầu tệp | `test-engineer`; `frontend-expert` |

## Lịch sử quyết định

| Ngày | Giá trị cũ → giá trị mới | Vì sao |
| --- | --- | --- |
| 2026-11-11 | Icon tìm ở đầu ô, không là nút; viền bốn cạnh → icon `search` ở cuối ô là nút tìm, nút xoá `decline`; khung ô Horizon | Fiori `sap.m.SearchField` (lô 0b) |
| 2026-11-11 | Bảng *Độ lệch so với NXT* → bảng *Ngoại lệ so với Fiori* | Thứ bậc Fiori → NXT (ADR-0139, ADR-0140) |
| 2026-11-12 | Input `loading` (icon quay ở đuôi ô, không khoá ô) → **bỏ**; tải lại danh sách báo bằng lớp phủ bận của bảng | Mã sinh NXT không có `loading`; ô tìm Fiori không có chỉ báo chờ; phiên chính chốt theo uỷ quyền 2026-11-12 |
| 2026-11-12 | Bảng *có thật hôm nay* theo mã sinh (`search/src/search.ts`, `coreFold`, `coreMatches`); ghi bốn chỗ mã sinh không còn khớp spec (`maxLength`, khoá dịch, icon cuối ô, harness) thành *Cần chốt* 3 — không sửa mô tả đích | Mã đã về (lô 1–2); phiên chính chốt theo uỷ quyền 2026-11-12 |
| 2026-11-13 | Icon tìm ở cuối ô là nút tìm, khung ô Horizon, một đường biên khi focus → icon `search` ở **đầu** ô trang trí, nền `--core-search-bg` không viền, focus = nền sáng + viền + vòng `--core-focus-ring-*` | Bản xem trước đã duyệt 2026-11-13; ADR-0143 |
| 2026-11-16 | Bảng *Ngoại lệ* một hàng `nghiep-vu` (trần `maxLength`) → *Không có*, input `maxLength` giữ; placeholder của màn danh sách bắt buộc nói trường tìm, chữ mặc định chỉ dự phòng; dòng *Mốc nguồn* → trang HIG `search-fields` | `search-fields` không nói về độ dài tối đa nên không còn là chỗ khác nguồn; bảng dịch hàng 31, 32 (LW13), 33; [ADR-0153](../../adr/0153-nguon-hinh-thuc-la-apple-hig-components-dich-sang-web-muc-macos-la-chuan-luat-web-giu-tren-hig-khong-vat-lieu-kinh-khong-tai-san-apple.md) quyết định 11, 12 |
| 2026-11-17 | Nhãn `showLabel` không nêu màu → `--core-color-text-label` như nhãn trường; nút xoá không đổi khi rê → nền `--core-color-bg-subtle-hover` | Nhãn trường một màu (bảng dịch hàng 13) — mặc định theo đề xuất, người dùng chưa duyệt riêng; control bấm được đổi nền khi rê (hàng 26); kiểm HIG-web 2026-11-16 |
| 2026-11-17 | Focus ô nhập: viền chủ đạo cộng vòng đặc 3px → viền chủ đạo 1px cộng quầng nhạt mỏng `--core-color-border-input-focus-halo` (`--core-focus-halo-width`), khung không đổi cỡ | Người dùng chốt 2026-11-17 *giống macOS: mỏng mờ khi click, rõ khi dùng phím* (`DESIGN.md` §11) |
