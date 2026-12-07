---
kind: luat
scope: core
verified: chua-doi-chieu
---

# Tabs

🚧 **ĐÃ CHỐT — ĐANG THI CÔNG.** Mã `Tabs` đã về ngày 2026-11-10 — `core-tabs`, `core-tab`; không thay component cũ nào ([ADR-0131](../../adr/0131-thay-primeng-bang-component-tu-so-huu-theo-nxt-design-go-primeng-trong-lo-dau-roi-thay-tai-cho-trong-shared-components.md) quyết định 10, pha 3, lượt C); spec viết đè hình thức ngày 2026-11-13 theo [ADR-0143](../../adr/0143-nguon-hinh-thuc-ios-don-gian-tu-dung-tren-token-va-cdk-bo-fiori-nxt-ha-co-tep-sinh-go-cong-cu-chep-mat-do-gon-menu-thu-hep.md). Chưa có người mở tệp này ra đối chiếu trọn với mã nên `verified:` giữ `chua-doi-chieu`; nhãn còn `🚧` vì nợ ở cột *Còn nợ → sẽ thành*.

**Hình đích (ADR-0143):** dải tab là đường trượt `--core-color-bg-track` bo `--core-radius-segment`; tab đang chọn là núm `--core-color-bg-thumb` bo `--core-radius-segment-thumb` nổi `--core-elevation-xs`; rê chuột đổi chữ; đổi tab thì núm trượt tới tab mới, chữ đổi màu cùng nhịp (mức Rõ, [`../DESIGN.md`](../DESIGN.md) §7, LW15, chỉ trên nhánh dự án); vòng focus là bóng quanh tab; bỏ vạch dưới (người dùng chốt 2026-11-16). Tab nào có ở màn nào và điều kiện quyền của từng tab giữ nguyên.

Đọc mã 2026-11-13, chỉ bằng đọc mã (không chạy ứng dụng). Neo bằng chuỗi tìm được trong tệp; thư mục `src/FE/src/app/shared/components/tabs/`.

| Mục trong spec | Có thật hôm nay (đọc mã 2026-11-13) | Còn nợ → sẽ thành |
| --- | --- | --- |
| Lớp và selector | `tabs/src/tabs.ts`, chuỗi `selector: 'core-tabs',`, chuỗi `selector: 'core-tab',`, chuỗi `export class CoreTabs`, chuỗi `export class CoreTab` | Không còn nợ |
| Ngữ nghĩa và phím | `tabs/src/tabs.ts`, chuỗi `role="tablist"`, chuỗi `role="tab"`, chuỗi `role="tabpanel"`, chuỗi `event.key === 'ArrowRight'`; bộ nghe phím đặt trên từng nút tab | Không còn nợ |
| API vào–ra | `tabs/src/tabs.ts`, chuỗi `readonly label = input.required<string>();`, chuỗi `readonly value = model<string>();`, chuỗi `readonly panels = input(true`. **Không có** input `busy`; `icon`, `count` mặc định `undefined` | Thêm `busy` theo mục *API* — `frontend-expert` |
| Tràn bề rộng | `tabs/src/tabs.ts`, chuỗi `new ResizeObserver(`, chuỗi `private layout() {`, chuỗi `[coreMenuTriggerFor]="moreMenu"` (nút "Xem thêm" nằm ngoài `tablist`) | Không còn nợ |
| Chữ "Xem thêm" | `tabs/src/tabs.ts`, chuỗi `'Xem thêm ' + overflow().size + ' tab'` — chữ trần trong mã; khoá `chung.tabs.xemThem`, `chung.tabs.xemThemSo` đã có ở `src/FE/public/i18n/vi.json`, chuỗi `"xemThemSo": "Xem thêm {{so}} tab"` | Đọc khoá qua i18n (luật F8) — `frontend-expert` |
| Hình thức | `tabs/src/tabs.css`, chuỗi `.core-tabs__tab[aria-selected='true']::after` (vạch dưới), chuỗi `var(--core-border-width-strong)` và `var(--core-size-control-lg)` (hai token đã gỡ), chuỗi `opacity: 0.5;` (tab khoá) | CSS đường trượt, núm theo bảng *Token dùng*; tab khoá mờ `--core-opacity-disabled` — `frontend-expert` |
| Harness, test | Không tệp `*.harness.ts` dưới `tabs/`; `tabs/src/tabs.spec.ts`, chuỗi `describe('CoreTabs'` | `test-engineer` quyết cần harness hay không |
| Nơi dùng | `<core-tabs` chỉ ở `src/FE/src/app/platform/trung-bay/components/mau-tabs/mau-tabs.component.html` và `mau-page-header` (trang trưng bày); luật `tab=<key>` ở trang cha chưa có trang nào | Không còn nợ |
| Chuyển động (🚧 đã chốt 2026-11-26, đang thi công — ADR-0173) | Đổi tab, rê chuột tức thì: `tabs/src/tabs.scss` không có quy tắc `transition` hay `animation` (đọc mã 2026-11-26) | Núm chung trượt, chữ chuyển màu — dòng *đổi tab* ở mục *Trạng thái* — `frontend-expert` |

**Nền:** tự dựng, không thư viện UI. Ngữ nghĩa `tablist`, `tab`, `tabpanel` và bản đồ phím theo APG dựng trên `<button role="tab">` gốc cộng một vòng nghe phím ngắn. Phần "Xem thêm" dựng trên [`Menu.md`](./Menu.md) (`coreMenuTriggerFor`). Thư mục `src/FE/src/app/shared/components/tabs/`; hai component cùng thư mục — `core-tabs` và `core-tab`.

**Mốc nguồn:** HIG `tab-views` (đọc 2026-11-16); giá trị: bản xem trước đã duyệt 2026-11-13, khối "Segmented (mật độ hàng, tab nhỏ)"; token: nhóm `--core-tabs-*`.

---

## Mục đích

Chia một trang thành vài phần cùng cấp và chuyển nhanh giữa chúng mà không rời trang, mỗi lần hiện đúng một phần.

## Khi nào dùng / khi nào KHÔNG dùng

| Dùng | Không dùng |
| --- | --- |
| Hai đến bảy phần ngang hàng của một bản ghi: Thông tin chung, Hợp đồng, Lịch sử — người dùng thường chỉ cần xem một phần mỗi lúc | 🛑 Chọn một giá trị hiển thị — bảng hay thẻ, tháng hay quý → [`Segmented.md`](./Segmented.md) |
| Nhóm nội dung trong một [`Card.md`](./Card.md) hay [`Dialog.md`](./Dialog.md) | 🛑 Các bước có thứ tự bắt buộc → luồng nhiều bước (`stepper`, chưa có spec) |
| Lọc nhanh một danh sách theo nhóm trạng thái có số đếm ("Chờ duyệt 12") — `panels` tắt | 🛑 Điều hướng sang tuyến khác (đổi URL) → mục điều hướng của `app-shell` hay `<a routerLink>` |
| | 🛑 Nội dung cần so sánh cạnh nhau → hiện cùng lúc, đừng chia tab |

### Ranh giới với `Segmented`

| | `Tabs` | `Segmented` |
| --- | --- | --- |
| Đổi cái gì | **Phần nội dung** — mỗi tab một khối khác hẳn | **Một giá trị** hiển thị hay lọc của cùng khối nội dung |
| Ví dụ | Thông tin chung ↔ Lịch sử thay đổi | Bảng ↔ thẻ; tháng ↔ quý ↔ năm |
| Ngữ nghĩa, phím | `tablist`/`tab`/`tabpanel`; mũi tên **chọn ngay**, `Tab` đi vào panel | Nhóm `radio` gốc; mũi tên chọn ngay, `Tab` đi qua cả nhóm một lần |
| Số đếm | Có (`count`) | Không |

Nhầm hai cái là lỗi hay gặp và hỏng ở phần nghe được: trình đọc màn hình đọc "tab 2 trên 3" cho một thứ thật ra là bộ lọc. `panels` tắt là ngoại lệ có chủ đích cho **tab lọc có số đếm** — xem `Cần chốt` #1.

## Biến thể

Không có biến thể hình thức: một kiểu đường trượt cộng núm, một cỡ. Hai cách dùng:

| Cách dùng | Cấu hình | Dùng khi |
| --- | --- | --- |
| Tab có panel (mặc định) | `panels` bật | Trang chi tiết chia phần; nội dung của tab đang chọn hiện trong `tabpanel` |
| Tab lọc | `panels` tắt, kèm `count` | Lọc danh sách theo trạng thái; trang tự vẽ danh sách theo `value`, không có `tabpanel` |

## Kích thước

Một cỡ: chiều cao một tab `--core-tabs-height` → mặc định `--core-size-control-sm`; đệm ngang mỗi tab `--core-space-inset-lg`; đệm trong đường trượt và khe giữa hai tab `--core-space-gap-xs`. Nhãn **không xuống dòng và không cắt chữ** — hết chỗ thì tab cuối vào "Xem thêm" (mục *Responsive*). Icon `--core-size-icon-sm`; icon, nhãn, số đếm cách nhau `--core-space-gap-xs`.

## Trạng thái

| Trạng thái | Xử lý | Áp dụng |
| --- | --- | --- |
| `default` | Đường trượt `--core-tabs-track-bg` → `--core-color-bg-track`, bo `--core-radius-segment`. Tab chưa chọn: chữ `--core-tabs-text`, kiểu `--core-typography-label-sm-size`/`-weight`. Tab đang chọn: núm `--core-tabs-thumb-bg` → `--core-color-bg-thumb`, bo `--core-radius-segment-thumb`, bóng `--core-elevation-xs`, chữ `--core-tabs-text-selected` | Có |
| `hover` | Tab chưa bị khoá: chữ `--core-tabs-text-hover`, chuyển màu cùng nhịp núm — hàng *Núm* của [`../DESIGN.md`](../DESIGN.md) §7 (🚧 mã hôm nay tức thì). **Bọc trong `@media (hover: hover)`** | Có |
| *đổi tab* (thêm) | 🚧 Đã chốt, đang thi công ([ADR-0173](../../adr/0173-nhanh-du-an-chuyen-dong-muc-ro-tran-350-ms-chieu-ra-theo-duong-dong-cua-cdk-chuyen-trang-view-transitions-goc-do-tren-gpu-vuot-ngan-sach-thi-giam-dung-cho.md)). Núm của tab đang chọn vẽ bằng **một núm chung** — phần tử trang trí `aria-hidden`, định vị tuyệt đối dưới các tab, cùng nền, bo, bóng của dòng `default`; tab đang chọn bỏ nền riêng. Đổi tab: núm trượt bằng `transform` tới tab mới, thêm `scaleX` theo bề rộng tab — góc bo và bóng méo nhẹ trong lúc trượt; chữ đổi màu cùng nhịp — hàng *Núm* của §7, spec không đặt số. Panel đổi tức thì. Lần vẽ đầu và khi dải đổi cỡ: núm đặt thẳng vào chỗ. Giảm chuyển động: núm nhảy thẳng (§7 *Giảm chuyển động*) | Có |
| `focus-visible` | Bóng `--core-focus-ring-width` màu `--core-focus-ring-color` quanh tab; chỉ `:focus-visible`. Panel cũng nhận vòng khi người dùng `Tab` vào nó | Có |
| `active` | **Không áp dụng riêng.** Kích hoạt tự động: bấm hay mũi tên là chọn luôn, nên "đang nhấn" trùng "đang chọn"; không `scale` | — |
| `disabled` | Thuộc tính `disabled` gốc của `<button>`: không chọn được, không nhận focus, **bị bỏ qua** khi mũi tên hay `Tab`; cả tab mờ `--core-opacity-disabled`, con trỏ `not-allowed`. Tab vĩnh viễn không dùng được thì bỏ hẳn khỏi danh sách | Có |
| `loading` | **Dải tab giữ nguyên và vẫn bấm được.** Input `busy` đặt `aria-busy="true"` lên `tabpanel`; nơi dùng đặt `skeleton` vào nội dung tab. Khoá cả dải khi một panel đang tải là giam người dùng trong tab họ vừa rời | Có |
| `error` | **Không áp dụng cho dải.** Panel tải hỏng thì nơi dùng đặt `alert` kèm nút thử lại vào nội dung tab. Một tab chứa lỗi cần chú ý thì đặt số lỗi vào `count`; không đổi màu nhãn | Có, ở nơi dùng |
| `empty` | Panel không có gì: nơi dùng đặt [`EmptyState.md`](./EmptyState.md) vào nội dung tab. Chỉ có **một** phần thì đừng dùng `Tabs` | Có, ở nơi dùng |

Tab đang chọn mang `aria-selected="true"`; không phải trạng thái thứ chín mà là thuộc tính của `default`.

## Token dùng

> 📖 Giá trị: [`../DESIGN.md`](../DESIGN.md) §12.3. Tabs chưa có hàng ở §12.4 vì không có số đo cục bộ; tệp này chỉ gọi tên.

| Nhóm | Token |
| --- | --- |
| Đường trượt, núm, chữ | `--core-tabs-track-bg`, `--core-tabs-thumb-bg`, `--core-tabs-text`, `--core-tabs-text-hover`, `--core-tabs-text-selected` — mặc định `--core-color-bg-track`, `--core-color-bg-thumb`, `--core-color-text-subtle`, `--core-color-text-default`, `--core-color-text-default` |
| Chuyển động núm, chữ | `--core-motion-duration-thumb`, `--core-motion-ease-thumb` ([`../DESIGN.md`](../DESIGN.md) §7, §12.3) |
| Kích thước | `--core-tabs-height` → `--core-size-control-sm` |
| Viên số đếm | `--core-tabs-count-height`, `-count-radius`, `-count-bg`, `-count-text`, `-count-bg-selected`, `-count-text-selected` — mặc định `--core-size-icon-md`, `--core-radius-pill`, `--core-color-bg-muted`, `--core-color-text-default`, `--core-color-bg-primary`, `--core-color-text-on-primary` |

Ngữ nghĩa dùng thẳng:

| Nhóm | Token |
| --- | --- |
| Khoảng cách | `--core-space-gap-xs`, `--core-space-gap-lg` (khe trên panel), `--core-space-inset-lg`, `--core-space-inset-xs` |
| Kích thước, góc, bóng | `--core-size-icon-sm`, `--core-radius-segment`, `--core-radius-segment-thumb`, `--core-radius-pill`, `--core-elevation-xs` |
| Chữ | `--core-typography-label-sm-size`, `--core-typography-label-sm-weight`, `--core-typography-label-xs-size`, `--core-typography-label-xs-weight` (số đếm) |
| Vô hiệu, focus | `--core-opacity-disabled`, `--core-focus-ring-width`, `--core-focus-ring-color` |

Tab đang chọn khác tab khác ở **hai kênh**: núm nổi và chữ `--core-color-text-default` thay `--core-color-text-subtle`; núm trên đường trượt dưới 3:1 — ngoại lệ không-chữ số 6 ở [`../DESIGN.md`](../DESIGN.md) §12.7.

## Responsive

Component không có ngưỡng `$bp-*`: nó đo bề rộng của chính nó bằng `ResizeObserver`.

| Điều kiện | Hành vi |
| --- | --- |
| Đủ chỗ | Mọi tab hiện, xếp ngang, khe `--core-space-gap-xs` |
| Không đủ chỗ | Các tab ở **cuối** dồn vào nút "Xem thêm N tab" (priority-plus); tab đang chọn **luôn hiện**. Nút "Xem thêm" nằm **ngoài** `tablist`, mở một [`Menu.md`](./Menu.md) liệt kê các tab bị ẩn kèm số đếm |
| Phím mũi tên | Chỉ đi qua các tab đang hiện; chọn từ menu thì tab đó hiện ra và nhận focus |
| Dải tab | Có bề rộng nội tại bằng 0, nên không bao giờ làm trang rộng ra |
| Nhãn | Không xuống dòng, không bị cắt; `--core-typography-label-sm-size` đủ chỗ cho dấu chồng tiếng Việt |

🛑 **Không tự chuyển `Tabs` thành ô chọn thả xuống ở màn nhỏ.** "Xem thêm" chỉ nhận phần tràn và nằm ngoài `tablist`; còn đổi cả dải thành ô chọn thì `tabpanel` mất phần tử điều khiển tương ứng và người dùng trình đọc màn hình gặp hai giao diện tuỳ bề rộng cửa sổ.

## Accessibility

Mẫu WAI-ARIA APG *Tabs*, kích hoạt tự động, hướng ngang.

| Khoản | Yêu cầu |
| --- | --- |
| Thẻ | `tablist` là phần tử mang `role="tablist"`; mỗi tab là `<button type="button" role="tab">`; mỗi panel là phần tử mang `role="tabpanel"` |
| Tên | `tablist` mang `aria-label` = `label`, nói nó nhóm cái gì ("Chi tiết người dùng") — bắt buộc. Số đếm nằm **trong** tên tab ("Chờ duyệt 12"); icon `aria-hidden` |
| Liên kết hai chiều | Khi `panels` bật: tab mang `aria-controls` trỏ `id` panel; panel mang `aria-labelledby` trỏ `id` tab đang chọn. `id` dựng từ **chỉ số**, không từ `value` — `value` là chữ tự do ("Nghỉ phép") và sẽ thành `id` không hợp lệ |
| Roving tabindex | Đúng một điểm dừng `Tab`: tab đang chọn, hoặc tab bật đầu tiên khi `value` không khớp hay tab đang chọn bị khoá (WCAG 2.1.1). Tab khác `tabindex="-1"` |
| Panel | `tabindex="0"` để nhận focus khi `Tab` vào, kể cả khi bên trong không có control nào |
| `panels` tắt | Không có `tabpanel`, không có `aria-controls` — lệch APG, xem `Cần chốt` #1 |
| Chế độ màu cưỡng bức | Tab đang chọn có viền màu hệ thống `Highlight` |
| Chuyển tab | Núm trượt, panel hiện tức thì, không trượt panel ([`../DESIGN.md`](../DESIGN.md) §7); núm chung `aria-hidden`, không đổi thứ tự đọc hay vai `tab` |
| Chữ | "Xem thêm" và tên nút đi qua khoá dịch; nhãn tab do nơi dùng truyền đã dịch |

### Bản đồ phím

| Phím | Hành vi |
| --- | --- |
| `Tab` | Vào `tablist` tại tab đang chọn (một điểm dừng duy nhất); `Tab` tiếp theo tới nút "Xem thêm" nếu có, rồi tới panel |
| `→` | Chọn **và** focus tab kế tiếp đang hiện, bỏ qua tab khoá, vòng về đầu |
| `←` | Chọn và focus tab trước đó, bỏ qua tab khoá, vòng về cuối |
| `Home` · `End` | Chọn và focus tab đầu · cuối trong các tab đang hiện, không khoá |
| `Enter` · `Space` | Kích hoạt tab (đã được chọn từ lúc focus; để giữ hành vi của `<button>` gốc) |
| Trong menu "Xem thêm" | `↑`/`↓` chọn tab, `Enter` mở tab đó, `Esc` đóng và trả focus về nút — hành vi của [`Menu.md`](./Menu.md) |

## API

Tên theo [`../../quy-uoc/fe-ui-conventions.md`](../../quy-uoc/fe-ui-conventions.md) §1.5: `CoreTabs` (`core-tabs`) và `CoreTab` (`core-tab`), cùng tệp `tabs/src/tabs.ts`.

### `core-tabs`

| Tên | Chiều | Kiểu | Mặc định | Ghi chú |
| --- | --- | --- | --- | --- |
| `label` | `input.required` | `string` | — | Tên truy cập của `tablist`. Không có mặc định: thiếu là lỗi lúc chạy |
| `value` | `model` | `string \| undefined` | `undefined` | Tab đang chọn, hai chiều `[(value)]`. Bỏ trống thì là tab đầu tiên |
| `panels` | `input` | `boolean` | `true` | `false`: không dựng `tabpanel`; tab chỉ điều khiển `value` (tab lọc) |
| `busy` | `input` | `boolean` | `false` | Đặt `aria-busy="true"` lên `tabpanel` khi nội dung tab đang tải; không khoá dải tab |
| (nội dung mặc định) | `<ng-content>` | các `core-tab` | — | Các tab, theo thứ tự hiển thị |

### `core-tab`

| Tên | Chiều | Kiểu | Mặc định | Ghi chú |
| --- | --- | --- | --- | --- |
| `value` | `input.required` | `string` | — | Giá trị của tab; chữ tự do được |
| `label` | `input.required` | `string` | — | Nhãn hiển thị |
| `icon` | `input` | `CoreIconName \| null` | `null` | Icon trước nhãn, trang trí |
| `count` | `input` | `number \| string \| null` | `null` | Số đếm cạnh nhãn, dùng cho số cần chú ý — không gắn cho mọi tab. Nơi dùng truyền chuỗi đã định dạng (`coreNumber` của [`Format.md`](./Format.md)) |
| `disabled` | `input` | `boolean` | `false` | Không chọn được, bị bỏ qua khi duyệt phím |
| (nội dung mặc định) | `<ng-content>` | bất kỳ | — | Nội dung panel; chỉ **gắn** vào panel khi tab được chọn |

Quy ước thêm cho hướng an toàn: `panels` mặc định `true` — quên khai thì ra tab có panel, đúng ngữ nghĩa APG, không phải tab lọc thiếu panel.

**Nội dung tab khác không bị huỷ khi đổi tab.** Nội dung là nội dung chiếu nên sống cùng view của nơi dùng và chỉ bị gỡ khỏi panel: chữ đang nhập vẫn còn khi quay lại. Hệ quả: nội dung **không** lười — nơi dùng muốn dựng hay nạp dữ liệu của một tab chỉ khi tab đó được mở thì bọc nội dung bằng `@defer` hay `@if` theo `value`.

**Tab đang mở phản ánh lên URL bằng tham số truy vấn `tab=<key>`** — việc của trang cha, không phải của `Tabs`. `Tabs` là component **dumb** ([`../COMPONENTS.md`](../COMPONENTS.md) §5): chỉ phát `valueChange`, không đọc route. Trang đọc `queryParamMap` đưa vào `value`, nghe `valueChange` rồi ghi lại `tab`; `ListStateStore` bỏ qua tên đó theo [`../../quy-uoc/fe-architecture.md`](../../quy-uoc/fe-architecture.md) §2.8 luật 8. Không có nó, người dùng ở tab "Lịch sử" bấm F5 sẽ về tab đầu, và liên kết gửi đồng nghiệp luôn mở tab đầu. Cái giá: mỗi lần đổi tab sinh một mục lịch sử; trang nên thay mục thay vì đẩy thêm khi người dùng bấm qua lại.

### Điểm mở rộng

- **Nội dung panel:** `<ng-content>` của `core-tab` — bất cứ thứ gì, kể cả form; khối đang tải, lỗi, trống do nơi dùng đặt trong đó.
- **Danh sách tab:** khai bằng thẻ `core-tab` lồng, không bằng mảng — vì nội dung mỗi tab là template, không phải dữ liệu.
- **Chuỗi:** khoá dịch ở mục dưới.
- **Hình thức:** token tầng component ở bảng `Token dùng`.

### Khoá i18n

| Khoá | Câu | Dùng ở |
| --- | --- | --- |
| `chung.tabs.xemThem` | Xem thêm | Chữ nhìn thấy của nút tràn |
| `chung.tabs.xemThemSo` | Xem thêm {{so}} tab | Tên truy cập của nút tràn; `so` là số tab đang bị ẩn |

### Checklist API — [`../../wiki-core/fe/05-component-library.md`](../../wiki-core/fe/05-component-library.md) §6.1, luật F70

| # | Mục | Ở `Tabs` |
| --- | --- | --- |
| 1 | Bốn quy ước | Có: `input()` dạng hàm; `input.required` cho `label` của `tabs` và `value`, `label` của `tab`; tên trung tính nghiệp vụ; không `ViewChild` để với vào component con — `tabs` đọc `core-tab` bằng `contentChildren` |
| 2 | Điểm mở rộng | Có: nội dung panel qua `<ng-content>` của `core-tab`. `ng-template`: không áp dụng — nội dung tab đã là nội dung chiếu |
| 3 | `ControlValueAccessor` | Không áp dụng — không phải control nhập liệu; trạng thái chọn đi `model()` |
| 4 | `input()`, `model()`, `output()` | Có: `model` cho `value`; không có `output` riêng — `valueChange` của `model` |
| 5 | Chuỗi ghi đè qua khoá dịch | Có: hai khoá `chung.tabs.*` |
| 6 | Token tầng component | Có: nhóm `--core-tabs-*` ở bảng *Token dùng* |
| 7 | Harness | Có — mục dưới |
| 8 | API công khai ổn định | Đổi tên hay kiểu của input, `model`, khoá dịch là thay đổi phá vỡ: mục *Dự án phải làm gì* trong `CHANGELOG.md` ([`../../quy-uoc/repo-artifact.md`](../../quy-uoc/repo-artifact.md) §15.2) |

### Harness

| Lớp | `hostSelector` | Thành viên |
| --- | --- | --- |
| `TabsHarness` | `core-tabs` | `getName()`; `getTabs(filter?)`, `getSelectedTab()`; `selectTab({ label? \| value? })`; `getPanelText()`, `isPanelBusy()`; `hasOverflow()`, `getOverflowLabels()` |
| `TabButtonHarness` | `[role="tab"]` trong `core-tabs` | `with({ label?, selected? })`; `getLabel()`, `getCount()`, `isSelected()`, `isDisabled()`; `select()`, `focus()`, `isFocused()` |

## Danh sách hành vi của bản cũ và phân loại

[ADR-0131](../../adr/0131-thay-primeng-bang-component-tu-so-huu-theo-nxt-design-go-primeng-trong-lo-dau-roi-thay-tai-cho-trong-shared-components.md) quyết định 17, [`../../wiki-core/fe/05-component-library.md`](../../wiki-core/fe/05-component-library.md) §11.2. Nguồn: spec `Tabs` cũ (ghi ở lượt viết đè này), `src/FE`. **Bản cũ chỉ là đặc tả**: đọc 2026-11-10, dưới `src/FE/src/app/` và `src/FE/e2e/` không có component, selector, `p-tabs`, unit test hay màn nào dùng tab; luật `tab=<key>` ghi ở [`../../quy-uoc/fe-architecture.md`](../../quy-uoc/fe-architecture.md) §2.8 luật 8 mới có phía store — `src/FE/src/app/core/list/list-state.store.ts`, chuỗi `TEN_DUNG_CHUNG` — còn trang nào đọc hay ghi `tab` thì chưa có. Vì thế cột *ca đang ghim* là *chưa có ca* ở mọi hàng — nơi viết ca là unit test của component mới và, khi trang đầu tiên dùng `Tabs`, ca ở mức màn.

Các hàng *bỏ có chủ đích* của `Tabs` đổi kiểu tab, kích hoạt phím, cách xử lý tab tràn — thuộc giao diện và hành vi tương tác, theo hướng NXT đã duyệt ở dòng 2026-11-10 của [`../../adr/nhat-ky-quyet-dinh.md`](../../adr/nhat-ky-quyet-dinh.md); không hàng nào đổi nghiệp vụ nên không có tiền tố chờ duyệt.

| # | Hành vi của bản cũ | Phân loại | Ca đang ghim |
| --- | --- | --- | --- |
| 1 | Tab đang mở phản ánh lên URL bằng `tab=<key>`; trang cha đọc và ghi, `Tabs` chỉ phát sự kiện | **nơi dùng tự lo.** Luật hiện hành ở `fe-architecture.md` §2.8 luật 8 (quyết định 2026-09-24 của bộ khung): trang đọc `queryParamMap` đưa vào `value`, nghe `valueChange` rồi ghi lại. Nơi dùng hôm nay: không có | *chưa có ca* |
| 2 | `tablist`/`tab`/`tabpanel` thật; `aria-controls` và `aria-labelledby` hai chiều; roving tabindex; panel `tabindex="0"`; `aria-label` bắt buộc trên `tablist`; icon `aria-hidden` | **giữ.** NXT làm đủ; `panels` tắt bỏ `aria-controls` (độ lệch của NXT, `Cần chốt` #1) | *chưa có ca* |
| 3 | Mũi tên trái/phải vòng ở hai đầu, `Home`, `End`; `Tab` từ dải vào panel | **giữ** | *chưa có ca* |
| 4 | Kích hoạt **thủ công**: mũi tên chỉ dời focus, `Enter`/`Space` mới mở | **bỏ có chủ đích.** Theo NXT kích hoạt tự động — mũi tên chọn luôn. Hệ quả cho nơi dùng nạp dữ liệu theo tab: nạp trễ trong `@defer`/`@if`; `Cần chốt` #2 | *chưa có ca* |
| 5 | Tab khoá mang `aria-disabled`, **vẫn nằm trong dãy mũi tên** để người dùng biết nó tồn tại | **bỏ có chủ đích.** Theo NXT tab khoá là `disabled` gốc, bị bỏ qua khi duyệt phím. Muốn người dùng bàn phím biết lý do một phần bị khoá thì lý do ghi trên trang, không trên tab | *chưa có ca* |
| 6 | Biến thể `page` (gạch dưới) và `section` (nền brand nhạt); hai cỡ `sm`, `md` | **bỏ có chủ đích.** Theo NXT một kiểu gạch dưới, một cỡ. Kiểu `section` dùng nền `--color-brand-subtle` chỉ chênh nền 1.25:1 — kênh thứ hai bắt buộc là chữ và nét đậm; kiểu gạch dưới tự có kênh thứ hai | *chưa có ca* |
| 7 | `keepAlive`: panel đã dựng giữ trong DOM khi đổi tab, chữ đang nhập không mất | **giữ** ý. Nội dung chiếu sống cùng view của nơi dùng, chỉ bị gỡ khỏi panel (NXT, `SPEC.md` mục *Đã xử lý* 2026-10-19) — mặc định tương đương `keepAlive` bật, không có cờ tắt | *chưa có ca* |
| 8 | `lazy`: chỉ dựng panel khi tab được mở lần đầu | **nơi dùng tự lo.** Nội dung chiếu dựng cùng nơi dùng; muốn lười thì `@defer`/`@if` theo `value` (Do/Don't). Nơi dùng hôm nay: không có | *chưa có ca* |
| 9 | Dải tab giữ nguyên và bấm được khi panel đang tải; panel `aria-busy="true"` | **giữ.** Input `busy` (độ lệch hàng 7); `skeleton` do nơi dùng đặt | *chưa có ca* |
| 10 | Một tab đơn độc thì không vẽ dải tab | **nơi dùng tự lo.** Nơi dùng không dùng `Tabs` khi chỉ có một phần (Khi nào dùng: từ hai đến bảy phần) | *chưa có ca* |
| 11 | Màn nhỏ: dải **cuộn ngang** trong chính nó, tab hiện hành tự cuộn vào tầm nhìn; nhãn rút gọn nhưng không thay bằng icon trần | **bỏ có chủ đích.** Theo NXT: tab tràn dồn vào nút "Xem thêm N tab" (priority-plus), tab đang chọn luôn hiện, nhãn không rút gọn không cắt. Giữ nguyên cấm "đổi cả dải thành ô chọn thả xuống" | *chưa có ca* |
| 12 | `TabItem.badge`: số đếm trên nhãn tab | **giữ** — input `count` | *chưa có ca* |
| 13 | Không trượt panel ngang khi chuyển tab; chỉ đổi màu và hiện panel | **giữ** — NXT không có hoạt ảnh chuyển panel | *chưa có ca* |
| 14 | Cấm dùng `Tabs` để lọc hoặc đổi cách trình bày cùng một tập dữ liệu | **bỏ có chủ đích.** Theo NXT `panels` tắt cho tab lọc có số đếm; ranh giới với `Segmented` giữ ở mục *Khi nào dùng*. Rủi ro đã nêu: trình đọc màn hình đọc "tab"; `Cần chốt` #1 | *chưa có ca* |

Việc cho `test-engineer` ở lượt thay: viết các ca ở mức unit test của component mới (hàng 2, 3, 7, 9, 11, 12); ca nơi dùng cho hàng 1, 8 khi có trang đầu tiên dùng `Tabs`.

## Ngoại lệ so với nguồn hình thức

Không có hàng đã chốt. Chuẩn đo là `tab-views` đã dịch ([`../DESIGN.md`](../DESIGN.md) §1.2, hàng 57, 58).

- **Theo bảng dịch, không lặp ở đây:** chuyển giữa các phần nội dung khác nhau dùng `Tabs`, đổi cách hiện cùng một khối dùng `Segmented`; dải tab vẽ đường trượt cộng núm như `Segmented` — người dùng chốt 2026-11-16 (hàng 57); mỗi panel tự đủ, control trong một panel chỉ tác động panel đó, nhãn tab là danh từ qua khoá dịch (hàng 58, *Do / Don't*); không dùng ô chọn thả xuống để chuyển tab — nút "Xem thêm N tab" chỉ chứa tab tràn, tab đang chọn luôn hiện (`tab-views` coi ô chọn là lối thay hợp lý khi quá nhiều panel). Mục iOS, iPadOS của `tab-views` (dùng segmented thay tab view) không là chuẩn.
- **Núm trên đường trượt dưới 3:1** là một trong sáu cặp ngoại lệ có tên của LW3 ([`../DESIGN.md`](../DESIGN.md) §12.7, hàng 10), kênh thứ hai là chữ đậm màu hơn và `aria-selected` — không là hàng ở đây.
- **Điểm va chưa chốt, chờ người dùng:** số tab — spec cho hai tới bảy phần, `tab-views` khuyên không quá sáu ([`../DESIGN.md`](../DESIGN.md) §10 câu 6) — `Cần chốt` 5; `panels` tắt cho tab lọc có số đếm: tab không có panel đi kèm, trong khi `tab-views` định nghĩa tab là các panel loại trừ nhau — `Cần chốt` 3.

## Ổn định bố cục, hiệu năng

- **Bố cục:** đổi tab chỉ đổi núm và nội dung panel; dải tab không đổi cao hay rộng (bề rộng nội tại bằng 0, cao cố định `--core-tabs-height`). Số đếm đổi giá trị chỉ đổi bề rộng tab trong dải; không đổi chỗ component ngoài dải. Panel `aria-busy` giữ chỗ bằng `skeleton` của nơi dùng. Núm chung định vị tuyệt đối, không chiếm chỗ; trượt bằng `transform`, không đổi hộp bố cục của tab nào.
- **Hiệu năng:** [ADR-0146](../../adr/0146-ngan-sach-hieu-nang-fe-co-trang-toi-da-100-dom-luoi-3000-do-cpu-4x-tren-may-dev-cam-backdrop-filter-bong-hai-lop.md) — không `backdrop-filter`; bóng một khai báo `--core-elevation-xs`. Chuyển động: `transform` của núm, `color` của chữ (§7); ô đo *đổi lựa chọn `Segmented` và `Tabs`* của ADR-0173 qđ 9.
- **Núm chung đổi DOM:** harness, ảnh ghim, ca màu cưỡng bức phải theo; ở chế độ màu cưỡng bức, tab đang chọn vẫn có kênh không chỉ bằng nền (bảng dịch hàng 11) — `frontend-expert`, `test-engineer`.

## Do / Don't

- ✅ Dùng `tablist`/`tab`/`tabpanel` thật, đủ `aria-controls` và `aria-labelledby` khi `panels` bật.
- ✅ Nhãn tab là danh từ ngắn một đến ba từ: "Thông tin chung", "Hợp đồng", "Lịch sử phê duyệt"; cùng loại từ, cùng độ dài tương đối, không dùng động từ.
- ✅ Phản ánh tab đang mở lên URL bằng `tab=<key>` ở trang cha.
- ✅ Nạp dữ liệu của một tab trong `@defer` hay `@if` theo `value` khi dữ liệu nặng — mũi tên chọn ngay nên lướt phím qua nhiều tab là chọn nhiều lần.
- ✅ `count` chỉ cho số cần chú ý (việc chờ xử lý), định dạng bằng `coreNumber`.
- ❌ Không dùng `Tabs` cho một giá trị hiển thị — đó là `Segmented`.
- ❌ Không nhồi biểu mẫu nhiều bước vào `Tabs`: không hứa thứ tự, và lỗi ở tab này người dùng không thấy khi bấm Lưu ở tab khác.
- ❌ Không dùng `Tabs` khi chỉ có một phần.
- ❌ Không đổi `Tabs` thành ô chọn thả xuống ở màn nhỏ, không trượt panel ngang.

## Cần chốt

| # | Câu hỏi | Ai trả lời được |
| --- | --- | --- |
| 1 | **Đã trả lời 2026-11-16 (người dùng):** hình dải tab theo bản xem trước — đường trượt cộng núm, cùng hình `Segmented`; ranh giới `Tabs` ↔ `Segmented` giữ ở ngữ nghĩa (`tabpanel`, số đếm), không ở hình | Đã trả lời |
| 2 | **Đã trả lời 2026-11-16 (người dùng):** thêm cặp núm trên đường trượt vào [`../DESIGN.md`](../DESIGN.md) §12.6 và ngoại lệ không-chữ số 6 ở §12.7; kênh thứ hai: chữ đậm màu hơn, `aria-selected` | Đã trả lời |
| 3 | `panels` tắt cho `role="tab"` không có `tabpanel` đi kèm, lệch APG. Bản cũ của spec này cấm hẳn dùng `Tabs` làm bộ lọc. Giữ ngoại lệ này cho tab lọc có số đếm, hay chuyển ca đó sang `Segmented` khi `Segmented` có số đếm | Dự án đầu tiên có màn lọc theo trạng thái kèm số đếm |
| 4 | Bản cũ kích hoạt thủ công (mũi tên chỉ dời focus, `Enter`/`Space` mới mở) để lướt phím không nạp nhiều tab; mã hiện kích hoạt tự động. Đã chọn kích hoạt tự động; nạp dữ liệu theo tab là việc của nơi dùng — xem Do/Don't. Còn đúng khi một tab nạp rất nặng không | `frontend-expert`, màn đầu tiên dùng `Tabs` nạp dữ liệu theo tab |
| 5 | Số tab tối đa: spec ghi hai tới bảy phần (mục *Khi nào dùng*), `tab-views` khuyên không quá sáu, và nêu lối khác khi nhiều hơn — ô chọn thả xuống. Đề xuất ở [`../DESIGN.md`](../DESIGN.md) §10 câu 6: theo HIG, hạ trần một bậc xuống hai tới sáu phần. [`ObjectPage.md`](./ObjectPage.md) chế độ `tabs` cùng điểm va **Trạng thái 2026-11-16: mặc định theo đề xuất (hạ trần xuống hai tới sáu phần; mô tả ở mục *Khi nào dùng* còn ghi hai tới bảy cho tới khi người dùng duyệt), người dùng chưa duyệt riêng** — chưa là quyết định cuối. | Người dùng |

## Lịch sử quyết định

| Ngày | Giá trị cũ → giá trị mới | Vì sao |
| --- | --- | --- |
| 2026-11-11 | Hình tab chọn, hover theo NXT → `IconTabBar` Horizon, đổi tức thì | Fiori (lô 0b) |
| 2026-11-11 | Bảng *Độ lệch so với NXT* → bảng *Ngoại lệ so với Fiori* | Thứ bậc Fiori → NXT (ADR-0139, ADR-0140) |
| 2026-11-13 | Vạch dưới `IconTabBar`, hover tức thì, ngoại lệ phông `phap-ly` → đường trượt `--core-color-bg-track` cộng núm `--core-color-bg-thumb`, tab khoá mờ `--core-opacity-disabled`; dòng *Mốc nguồn* thay *Nguồn gốc*, *Mốc Fiori* | ADR-0143 — hình theo khối "tab nhỏ" của bản xem trước; `Cần chốt` 1 |
| 2026-11-16 | Hình dải tab và núm dưới 3:1 từ "chờ chốt" → theo bản xem trước; cặp `bg-thumb` / `bg-track` vào DESIGN.md §12.6, ngoại lệ 6 ở §12.7 | Người dùng chốt `Cần chốt` 1, 2 |
| 2026-11-16 | Dòng *Mốc nguồn* trỏ bản xem trước → HIG `tab-views` (giá trị vẫn từ bản xem trước); bảng ngoại lệ "Không có" → "Không có hàng đã chốt" đo theo `tab-views`, kèm hai điểm va chưa chốt (số tab, `panels` tắt). Giá trị, hành vi không đổi | ADR-0153 quyết định 11, 12; [`../DESIGN.md`](../DESIGN.md) §10 câu 6 |
| 2026-11-26 | Đổi tab chỉ đổi núm, không trượt; rê đổi chữ tức thì → một núm chung trượt (`translateX` cộng `scaleX`), chữ chuyển màu cùng nhịp; panel vẫn tức thì (hàng *Núm* của [`../DESIGN.md`](../DESIGN.md) §7); đường cong nảy của núm — người dùng chốt giữ cùng ngày | Người dùng chọn mức Rõ trên bản xem trước chuyển động; ADR-0173, LW15; chỉ trên nhánh dự án |
| 2026-11-26 (giảm theo đo) | Núm, chữ: `--core-motion-duration-thumb` 350ms → 250ms; `--core-motion-ease-thumb` `--core-ease-overshoot` → `--core-ease-overshoot-soft` (giảm về mức Vừa theo đo hiệu năng — [`../DESIGN.md`](../DESIGN.md) §12.3) | Người dùng chốt 2026-11-26 sau phép đo; ADR-0173 qđ 9 |
