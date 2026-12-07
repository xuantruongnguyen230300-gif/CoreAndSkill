---
kind: luat
scope: core
verified: chua-doi-chieu
---

# Filter

🚧 **ĐÃ CHỐT — ĐANG THI CÔNG.** Mã `Filter` đã về ngày 2026-11-10 và viết lại ở lô khung của đợt đổi giao diện (đọc 2026-11-16) — `core-filter`, `core-filter-chips`, lớp signal `FilterState` — cho lượt thay hàng `filter` của [`../COMPONENTS.md`](../COMPONENTS.md) §3.1 ([ADR-0131](../../adr/0131-thay-primeng-bang-component-tu-so-huu-theo-nxt-design-go-primeng-trong-lo-dau-roi-thay-tai-cho-trong-shared-components.md) quyết định 10), pha 3; hình thức viết lại theo [ADR-0143](../../adr/0143-nguon-hinh-thuc-ios-don-gian-tu-dung-tren-token-va-cdk-bo-fiori-nxt-ha-co-tep-sinh-go-cong-cu-chep-mat-do-gon-menu-thu-hep.md) và bảng token của [`../DESIGN.md`](../DESIGN.md). Chưa có người mở tệp này ra đối chiếu trọn với mã nên `verified:` giữ `chua-doi-chieu`. Nhãn còn `🚧` vì nợ ở cột *Còn nợ → sẽ thành*: chip `+N` chưa theo quyết định 2026-11-16 (`Cần chốt` 11), chưa có harness, chưa ai chạy lại ca ghim để so số ca, và mới một màn (người dùng) dùng `core-filter`. Spec này thay hai spec cùng lượt: `FilterPanel` và `FilterChip`, rút theo [`../COMPONENTS.md`](../COMPONENTS.md) §8; và nhận phần nút lọc, badge đếm, hàng chip, nút xoá bộ lọc của `Toolbar` — mục *Chỗ của Toolbar*.

**Hình thức theo bản xem trước đã duyệt 2026-11-13:** nút lọc là nút viền (`outline`) mang số điều kiện; panel là lớp nổi bo `--core-radius-overlay` không viền; chip viên thuốc nền `--core-filter-chip-bg`, nút gỡ tròn ở cuối chip. Cấu trúc nút, panel, hàng chip giữ như hôm nay. Tiêu chí lọc, giá trị trên URL, "Xoá bộ lọc" và luật bỏ giá trị lạ giữ nguyên (nghiệp vụ — spec màn). Nút trong panel theo [`Button.md`](./Button.md), ô theo [`FormField.md`](./FormField.md), [`Combobox.md`](./Combobox.md).

Đọc mã 2026-11-16, chỉ bằng đọc mã (không chạy ứng dụng, không chạy unit test). Entry point `filter` đã viết lại tay, không còn tệp sinh (ADR-0143 quyết định 8); phần không thuộc entry point — chip chỉ đọc, cầu nối URL của `FilterState` — là **mã riêng** ở `src/FE/src/app/shared/components/list-view/`. Neo bằng chuỗi tìm được trong tệp.

| Mục trong spec | Có thật hôm nay (đọc mã 2026-11-16; đường dẫn tính từ `src/FE/src/app/`) | Còn nợ → sẽ thành |
| --- | --- | --- |
| Lớp và selector — mã viết tay | `shared/components/filter/src/filter.ts`, chuỗi `selector: 'core-filter'`; `filter-chips.ts` cùng thư mục, chuỗi `selector: 'core-filter-chips'`; `filter-state.ts` cùng thư mục, chuỗi `export class CoreFilterState<T extends object>`; `shared/components/filter/public-api.ts`, chuỗi `export { CoreFilterState } from './src/filter-state';` | — |
| Panel là popover không modal neo dưới nút | `shared/components/filter/src/filter.ts`, chuỗi `this.overlay.create({`, chuỗi `.withPush(true)`, chuỗi `scrollStrategy: this.overlay.scrollStrategies.reposition(),`, chuỗi `role="dialog"`, chuỗi `<form class="core-filter__panel" novalidate role="search"`, nút "Áp dụng" chuỗi `type="submit"`; tệp không có `aria-modal` (`grep -c aria-modal` in `0`) | — |
| `panelId`, `aria-controls` khi panel mở | `filter.ts`, chuỗi `readonly panelId = input<string \| null>(null);`, chuỗi `[attr.aria-controls]="isOpen() ? resolvedPanelId() : null"`; ca `filter.spec.ts` cùng thư mục, chuỗi `panelId names the panel` | — |
| "Xoá hết" giữ panel, focus trường đầu; "Áp dụng" luôn bật, "Xoá hết" không tự khoá | `filter.ts`, chuỗi `protected resetDraft(): void {` — phát `reset`, rồi focus trường tương tác đầu của `.core-filter__body`; hai nút không mang `disabled`. Ca `filter.spec.ts`, chuỗi `"Áp dụng" is never locked` | — |
| "Xoá bộ lọc" từ hai chip | `filter-chips.ts`, chuỗi `@if (chips().length >= 2) {` | — |
| Chữ qua khoá dịch | `shared/components/filter/src/filter-dich.ts`, chuỗi `export function taoDichLoc(` — `TranslateService` tiêm tuỳ chọn, không có thì hiện chính khoá; khoá ở mục *Khoá i18n* | — |
| Nút chỉ icon, số nổi ở góc, không đổi màu, chú giải | `filter.ts`, chuỗi `coreIconButton`, chuỗi `aria-haspopup="dialog"`, chuỗi `[coreTooltip]="nhanNut()"`, chuỗi `'chung.loc.nutLocCoDieuKien'`, chuỗi `class="core-filter__count" aria-hidden="true"`; `filter.css` cùng thư mục, chuỗi `.core-filter__count` | — |
| API `core-filter` | `filter.ts`: input `title`, `panelId`, `activeCount`, `size`; output `opened`, `applied`, `reset`; phương thức `open()`, `close()`, `focus()` | Không có `disabled` (hàng 27) — *Cần chốt* 7 |
| Hàng chip gỡ được | `filter-chips.ts`, chuỗi `role="group"`, chuỗi `role="list"`; kiểu `CoreFilterChip` chỉ có `key`, `label` (chuỗi `export interface CoreFilterChip {`) | — |
| Chip tràn `+N` bấm mở danh sách chip còn lại | `filter-chips.ts`, chuỗi `class="core-filter-chips__more"`, chuỗi `protected moDanhSach(): void {`, chuỗi `panelClass: 'core-filter-chips-pane',`, chuỗi `'chung.loc.conLai'`; ca `filter.spec.ts`, chuỗi `gỡ chip trong popover "+N": phát remove đúng khoá; hết chip còn lại thì popover đóng`. Đo bề rộng tự nhiên của chip khi quyết gộp (đọc mã 2026-11-17): `filter-chips.ts`, chuỗi `data-do`, chuỗi `sanChipCat`; `filter-chips.css`, chuỗi `.core-filter-chips[data-do]`; ca `filter.spec.ts`, chuỗi `hàng quá hẹp để chứa nổi một chip: gộp thành "+N"` — ngưỡng cắt chip đầu: `Cần chốt` 14 | — (quyết định 2026-11-16 đã về; `Toolbar` không còn vẽ `+n` riêng) |
| Chip chỉ đọc — mã riêng | `shared/components/list-view/chip-khoa.component.ts`, chuỗi `selector: 'core-chip-khoa'`, chuỗi `tabindex="0"`, chuỗi `aria-disabled="true"`, chuỗi `[coreTooltip]="c.lockReason ?? ''"`; mô hình và hàm tách ở `shared/components/list-view/chip-loc.ts`, chuỗi `export interface ChipLoc {`, chuỗi `export function chipGoDuoc(`, chuỗi `export function chipKhoa(`. Nơi dùng: `platform/quan-tri/nguoi-dung/pages/danh-sach/danh-sach-nguoi-dung.page.html`, chuỗi `<core-chip-khoa` | — |
| `FilterState` có cầu nối URL — mã riêng | `shared/components/list-view/filter-state.ts`, chuỗi `export class FilterState<T extends object>`, chuỗi `readonly source?: () => Partial<T>;`, chuỗi `readonly commit?: (value: T) => void;`; `CoreFilterState` (không `source`, `commit`) vẫn xuất ở entry point | — |
| Harness | **Không có** — không tệp `*.harness.ts` dưới `src/FE/src/app/shared/components/filter/` (đọc mã 2026-11-16) | Nợ — `test-engineer` quyết cần hay không, `frontend-expert` dựng: mục *Harness* |
| Nơi dùng | `platform/quan-tri/nguoi-dung/pages/danh-sach/danh-sach-nguoi-dung.page.html`, chuỗi `<core-filter` và chuỗi `<core-filter-chips`; trang trưng bày `platform/trung-bay/components/mau-filter/mau-filter.component.html`, chuỗi `<core-filter` | — |
| Test | `shared/components/filter/src/filter.spec.ts`; `shared/components/list-view/filter-state.spec.ts`; ca màn `danh-sach-nguoi-dung.giu-hanh-vi-drawer.spec.ts`, `danh-sach-nguoi-dung.giu-hanh-vi-loc.spec.ts` dưới `platform/quan-tri/nguoi-dung/pages/danh-sach/`. Ca panel không modal: `filter.spec.ts`, chuỗi `nút lọc chỉ có icon phễu, tên truy cập là aria-label, mở bảng hộp thoại KHÔNG modal có tên` | Chưa ai chạy lại để so số ca, số khẳng định với cột *Ca đang ghim* của bảng hành vi — `test-engineer` |
| Hình thức panel, chip theo token | `shared/components/filter/src/filter.css`, chuỗi `var(--core-filter-panel-width, var(--core-size-popover-sm))`, chuỗi `box-shadow: var(--core-elevation-pop);`, chuỗi `var(--core-filter-panel-radius, var(--core-radius-overlay))`; `filter-chips.css` cùng thư mục, chuỗi `block-size: var(--core-filter-chip-height, 1.5rem);`, chuỗi `background: var(--core-filter-chip-bg, var(--core-color-bg-subtle));` | — |
| Chuyển động (🚧 đã chốt 2026-11-26, đang thi công — [ADR-0173](../../adr/0173-nhanh-du-an-chuyen-dong-muc-ro-tran-350-ms-chieu-ra-theo-duong-dong-cua-cdk-chuyen-trang-view-transitions-goc-do-tren-gpu-vuot-ngan-sach-thi-giam-dung-cho.md), chỉ trên nhánh dự án) | Panel và popover chip "+N" mở, đóng tức thì, đóng bằng gỡ hẳn lớp nổi: `filter/src/filter.ts`, chuỗi `this.ref?.dispose()`; `filter-chips.ts`, chuỗi `ref.dispose();` (đọc mã 2026-11-26) | Panel `.core-filter__surface` và popover chip "+N" theo [`../DESIGN.md`](../DESIGN.md) §7 *Lớp nổi neo*; đóng đổi sang `detach()`, giữ `OverlayRef` tới khi chủ bị huỷ, chiều ra giữ bằng `animate.leave` (ADR-0173 qđ 4) — `frontend-expert` |

**Nền:** tự dựng, trên `@angular/cdk/overlay` (qua [`Popover.md`](./Popover.md); gói CDK đã có), không thư viện UI. Panel neo dưới nút là lớp nổi — nhóm hành vi "khó" của [`../COMPONENTS.md`](../COMPONENTS.md) §4 — nhưng CDK đã giải: định vị, lật lên khi thiếu chỗ, trả focus. Nút và icon là [`Button.md`](./Button.md), [`Icon.md`](./Icon.md); chip chỉ đọc mượn [`Tooltip.md`](./Tooltip.md). Thư mục: `src/FE/src/app/shared/components/filter/`.

**Mốc nguồn:** HIG `popovers`, `search-fields` (đọc 2026-11-16), chip điều kiện ứng với phần *tokens* của `search-fields`; giá trị: bản xem trước đã duyệt 2026-11-13, khối "Toolbar" (nút lọc, popover bộ lọc, chip); token: `--core-filter-*`.

---

## Mục đích

Thu hẹp một danh sách theo nhiều tiêu chí mà thanh công cụ vẫn gọn — một nút lọc (icon phễu, số điều kiện nổi ở góc) mở panel áp một lần, và hàng chip luôn cho thấy đang lọc gì và gỡ được bằng một cú bấm.

## Khi nào dùng / khi nào KHÔNG dùng

| Dùng | Không dùng |
| --- | --- |
| Mọi màn danh sách có từ **một** tiêu chí lọc trở lên — luôn, không theo ngưỡng số trường. Mọi tiêu chí vào một panel, áp bằng nút; không trộn ô áp ngay với ô có nút áp dụng | 🛑 Danh sách không có tiêu chí lọc nào người dùng đặt được → chỉ [`Search.md`](./Search.md), không đặt `core-filter`. 🛑 Không đặt ô lọc thẳng vào dải công cụ, dù chỉ một hai trường |
| Điều kiện do hệ thống áp, người dùng không gỡ được (giới hạn theo đơn vị của tài khoản): hiện bằng chip `removable: false` | 🛑 Đổi phạm vi dữ liệu mà người dùng chuyển qua lại liên tục (“Chờ tôi duyệt / Đã xử lý”) → [`Tabs.md`](./Tabs.md) đặt phía trên thanh công cụ |
| Bỏ từng điều kiện ngay ngoài panel, không phải mở panel ra | 🛑 Bộ lọc dài hơn khoảng tám trường hay có điều kiện lồng nhau (và/hoặc) → màn lọc nâng cao riêng, là pattern chưa có component — *Cần chốt* 1 |
| | 🛑 Tìm theo một chuỗi tự do → [`Search.md`](./Search.md). 🛑 Form nhập dữ liệu → [`Dialog.md`](./Dialog.md) chứa [`FormField.md`](./FormField.md): lọc **không đổi dữ liệu**, form thì có — hai thứ không dùng chung nút |

### Ba phần, ba vai

| Phần | Sở hữu gì |
| --- | --- |
| `core-filter` | **Nút** lọc (icon phễu, số điều kiện đang áp nổi ở góc) và **panel** chứa các trường — nơi người dùng nhập điều kiện, áp một lần |
| `core-filter-chips` | **Kết quả** — mỗi điều kiện đang áp thành một chip gỡ được, và nút "Xoá bộ lọc" |
| `FilterState<T>` | Lớp signal giữ điều kiện **đang áp** và **bản nháp** trong panel; không bắt buộc dùng |

Bản cũ chia ba vai ra ba component (`Toolbar` giữ nút, `FilterPanel` giữ ô nhập, `FilterChip` giữ chip) và panel là một `Drawer` do `FilterPanel` tự đặt. Bản mới dồn thành một thư mục: nút và panel là **một** component, vì panel neo vào chính nút của nó.

**Tầng lồng nhau** ([`../COMPONENTS.md`](../COMPONENTS.md) §2.4): `core-filter-chips` ở tầng 2 (cụm), `core-filter` ở tầng 3 (vùng) và mở một panel ở tầng 5 (nổi). Panel không mở lớp nổi cùng loại; lớp nổi của các trường bên trong — gợi ý của `Combobox`, lịch của `DatePicker` — mở sau nên nằm trên panel.

### Chỗ của `Toolbar`

`Toolbar` có ba phần ứng với ba entry point NXT: ô tìm (`search`), bố cục dải (`layout`), nút và bảng lọc (`filter`, spec này). Quyết định 10 của ADR-0131 buộc xoá `Toolbar` ở lượt mang entry point **cuối cùng** của nó; ba màn danh sách dựng lại bằng component mới xong thì `Toolbar` rút (đọc mã 2026-11-10: `src/FE/src/app/shared/components/` không còn thư mục `toolbar`; `grep -rl app-toolbar src/FE/src` chỉ còn một ca kiểm vắng mặt trong `danh-sach-nguoi-dung.hanh-dong-dong.spec.ts`). Hai biến thể `actions`, `selection` chưa dựng bao giờ và không entry point nào nhận.

## Biến thể

Không có biến thể màu. Nút là [`Button.md`](./Button.md) `outline` chỉ icon `filter` (hình phễu), chú giải [`Tooltip.md`](./Tooltip.md) hiện khi rê chuột và khi focus; có điều kiện đang áp thì số điều kiện nổi ở góc nút. Nút **không** đổi màu khi đang lọc.

| Thành phần | Công tắc | Hiệu ứng |
| --- | --- | --- |
| `core-filter` | `size` — `md` (mặc định), `sm` | Cỡ nút, khớp [`Search.md`](./Search.md) đứng cạnh |
| `core-filter-chips` | — | Một cỡ, `sm` — chip là nhãn phụ, không được cao bằng ô tìm |

🛑 **Không có biến thể nằm thẳng (`inline`)** trong dải: một khu bung ra ngay dưới dải đẩy bảng xuống nên bảng nhảy mỗi lần mở panel — giữ quyết định của bản cũ (2026-10-08).

🛑 **Không có chip `toggle`** (lọc nhanh bật/tắt) — bản cũ có, nơi dùng không có; *Danh sách hành vi*, hàng 31.

## Kích thước

| Khoản | Giá trị |
| --- | --- |
| Nút | Chiều cao theo `size` của [`Button.md`](./Button.md): `sm` hay `md` |
| Số điều kiện trên nút | Hình tròn nhỏ; cạnh tối thiểu `--core-size-icon-md`, bo `--core-radius-pill` |
| Panel | Bề rộng tối đa `--core-filter-panel-width`, không vượt khung nhìn trừ hai lề `--core-space-inset-lg`; cao tối đa bảy phần mười khung nhìn, thân panel cuộn dọc |
| Chip | Cao `--core-filter-chip-height`; icon gỡ `--core-size-icon-xs`; vùng bấm nút gỡ nới bằng `padding` tới 24×24px ([`../DESIGN.md`](../DESIGN.md) §5.2) |
| Khe | Giữa hai trường trong panel `--core-space-gap-lg`; giữa các chip `--core-space-gap-md` |

## Trạng thái

Một bảng cho cả nút, panel và chip; dòng nào khác nhau giữa chúng thì nói rõ.

| Trạng thái | Xử lý | Áp dụng |
| --- | --- | --- |
| `default` | Nút `outline`, chỉ icon `filter`; panel đóng. Chưa điều kiện nào: không số trên nút, không hàng chip. Chip gỡ được: nền `--core-filter-chip-bg`, chữ `--core-filter-chip-text` theo `--core-typography-label-xs-size`, `--core-typography-label-xs-weight`, bo `--core-filter-chip-radius`, cao `--core-filter-chip-height`, không viền | Có |
| `hover` | Nút theo [`Button.md`](./Button.md). Chip: nút gỡ đổi nền sang `--core-color-bg-subtle-hover`, tức thì ([`../DESIGN.md`](../DESIGN.md) §7); con trỏ `pointer`; chip chỉ đọc: con trỏ mặc định, không `not-allowed` — nó là thứ cố định, không phải thứ hỏng. **Bọc trong `@media (hover: hover)`** | Có |
| `focus-visible` | Nút theo `Button`. Chip và nút "Xoá bộ lọc": vòng `--core-focus-ring-width` màu `--core-focus-ring-color` quanh phần tử ([`../DESIGN.md`](../DESIGN.md) §2). Chip gỡ được là **một** điểm dừng Tab; chip chỉ đọc cũng là một điểm dừng Tab | Có |
| `active` | Nút theo `Button`. Chip, "Xoá bộ lọc": không áp dụng — không phản hồi nhấn riêng, bấm là gỡ | Có (nút) |
| `disabled` | Nút lọc là [`Button.md`](./Button.md) nên khoá bằng `aria-disabled="true"` (không thuộc tính `disabled` native, vẫn nhận focus), không `pointer-events: none`; panel không mở được. Chip chỉ đọc cũng `aria-disabled="true"` để nhận focus và đọc được lý do — nhưng nó không phải nút bị khoá, là thứ cố định | Có ở spec; **chưa có ở mã** — `core-filter` sinh không có input `disabled`: *Cần chốt* 7 |
| `loading` | Không áp dụng. Nút không chờ dữ liệu; danh sách đang tải do `Table` hiện tiến trình. Danh mục tải theo yêu cầu của một trường trong panel là trạng thái `loading` của **riêng trường đó** ([`Combobox.md`](./Combobox.md)), panel không khoá | Không |
| `error` | Không áp dụng cho chính component. Lỗi tải danh mục của một trường chỉ làm hỏng trường đó, panel **không** đóng; lỗi tải danh sách hiện ở khối lỗi của bảng. Một điều kiện không hợp lệ thì không bao giờ thành chip | Không |
| `empty` | Chưa điều kiện nào: hàng chip không tồn tại (không để hàng cao rỗng), nút không mang số. Panel luôn có nội dung — nó không có "trạng thái rỗng" kiểu `EmptyState` | Có |
| *đang lọc* (thêm) | `activeCount` > 0: số điều kiện hiện trong hình tròn `--core-filter-count-bg` chữ `--core-filter-count-text`, nổi ở góc nút (không đổi bề rộng nút); nút không đổi màu; tên truy cập nói số điều kiện | Có |
| *đang mở* (thêm) | `aria-expanded="true"` trên nút; panel hiện với nền `--core-filter-panel-bg`, không viền, bo `--core-filter-panel-radius`, bóng `--core-elevation-pop`; bung, thu theo nhịp lớp nổi neo của [`../DESIGN.md`](../DESIGN.md) §7 — spec không đặt số; panel đang ra mang `inert`, focus về nút lọc ngay khi đóng | Có |

Thứ tự ưu tiên khi nhiều trạng thái: `disabled` thắng mọi thứ; số điều kiện và màu chọn đứng cùng nhau.

## Token dùng

> 📖 Giá trị: [`../DESIGN.md`](../DESIGN.md) §12.3, §12.4 (`filter-chip-height`). Token tầng component `--core-filter-*` đọc kèm mặc định ở `filter/src/filter.css`; tệp này gọi tên và nêu token ngữ nghĩa làm mặc định.

| Nhóm | Token |
| --- | --- |
| Panel | `--core-filter-panel-bg` (mặc định `--core-color-bg-surface-raised`) · `--core-filter-panel-radius` (`--core-radius-overlay`) · `--core-filter-panel-width` (`--core-size-popover-sm`) |
| Số điều kiện | `--core-filter-count-bg` (mặc định `--core-color-bg-primary`) · `--core-filter-count-text` (`--core-color-text-on-primary`) |
| Chip | `--core-filter-chip-bg` (`--core-color-bg-subtle`) · `--core-filter-chip-text` (`--core-color-text-default`) · `--core-filter-chip-radius` (`--core-radius-pill`) · `--core-filter-chip-height` (§12.4) |
| Ngữ nghĩa đọc thẳng (ADR-0133) | `--core-typography-{heading-xs,label-xs}-{size,weight}` · `--core-space-gap-{xs,sm,md,lg}` · `--core-space-inset-{xs,sm,md,lg}` · `--core-border-width-default` · `--core-elevation-pop` · `--core-color-bg-subtle-hover` · `--core-size-control-sm` · `--core-size-icon-{xs,md}` · `--core-focus-ring-{width,color}` |

Chế độ màu cưỡng bức (`forced-colors: active`): viền chip và panel `CanvasText`. Nút và icon lấy token của [`Button.md`](./Button.md), [`Icon.md`](./Icon.md) qua `--core-icon-size`.

## Responsive

| Ngưỡng | Hành vi |
| --- | --- |
| ≥ `$bp-md` | Nút nằm cạnh ô tìm trong dải; panel neo dưới nút, bề rộng tối đa `--core-filter-panel-width`; chip xuống dòng khi hết chỗ |
| `$bp-sm` … `$bp-md` | Như trên; panel đẩy vào trong khung nhìn (`withPush`) khi nút gần mép |
| < `$bp-sm` | Panel co về chiều rộng tối đa của màn (trừ hai lề); vẫn neo dưới nút, lật lên khi thiếu chỗ |
| Mọi ngưỡng | Hàng chip **một dòng** trong khung thanh công cụ, không xuống dòng, không cuộn ngang: chip tràn gộp thành chip "+N" bấm mở danh sách chip còn lại (mỗi chip gỡ được) để không giấu điều kiện đang bật ([`../DESIGN.md`](../DESIGN.md) §9.1 mục 1). Nhãn chip dài cắt bằng dấu ba chấm ở phần **giá trị**, giữ nguyên phần tên điều kiện; `title` mang chữ đầy đủ |

Bản cũ có chip cuộn ngang dưới `$bp-md` và panel neo đáy dưới `$bp-sm` — *Độ lệch*, hàng 5, 6.

## Accessibility

APG: hộp thoại **không modal** ([`dialog`](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/) không `aria-modal`), áp trong phạm vi panel.

| Khoản | Yêu cầu |
| --- | --- |
| Nút | `<button type="button">` thật, chỉ icon. `aria-haspopup="dialog"`; `aria-expanded` theo panel; `aria-controls` = `panelId` **khi panel đang mở**. Tên truy cập là `aria-label`: `activeCount` = 0 từ khoá `chung.loc.nutLoc`; `activeCount` > 0 từ khoá `chung.loc.nutLocCoDieuKien`; chú giải `Tooltip` cùng chữ, hiện khi rê chuột và khi focus bàn phím. Số nổi ở góc nút mang `aria-hidden="true"` |
| Panel | Popover nổi ngay dưới nút ([`Popover.md`](./Popover.md)): `role="dialog"`, **không** `aria-modal`, `aria-labelledby` trỏ tiêu đề `<h2>`. Tên nói **lọc cái gì** ("Lọc người dùng"), không chỉ "Bộ lọc". Không bẫy focus toàn trang, không lớp nền; nền trang không `inert` |
| Form trong panel | `<form novalidate role="search">` — `Enter` trong một trường áp bộ lọc (kỳ vọng thông thường). Nút "Áp dụng" nằm **trong** form, `type="submit"` |
| Nhãn trường | `<label>` thật, nhìn thấy, cho mọi trường — qua [`FormField.md`](./FormField.md). Placeholder không thay nhãn |
| Nhóm trường | Trường liên quan nhau (từ ngày / đến ngày) bọc trong `<fieldset>` với `<legend>`; **nơi dùng** viết, panel chỉ chiếu |
| Focus khi mở | Vào bảng: **trường đầu tiên** có thể focus, không có thì chính panel; không có nút đóng để rơi vào |
| Focus khi đóng | Mọi đường đóng — `Esc`, "Huỷ", "Áp dụng", bấm ra ngoài — trả focus về **nút lọc** (`restoreFocus`) |
| Thứ tự Tab trong panel | Trường đầu → … → trường cuối → "Xoá hết" → "Huỷ" → "Áp dụng". "Áp dụng" đứng **cuối** vì là hành động kết thúc |
| Chip | Nhóm `role="group"`, `aria-label` từ khoá `chung.loc.nhomDangApDung`; danh sách `<ul role="list">`, mỗi chip một `<li>`. Nút gỡ có tên nói **cả tên điều kiện lẫn giá trị**: "Gỡ lọc Trạng thái: Hoạt động" |
| Sau khi gỡ chip | Focus sang chip kế tiếp; hết chip thì về `returnFocusTo`. Gỡ chip cuối: chuyển focus **trước** khi phát `remove`, vì nơi dùng thường gỡ hàng chip khỏi DOM bằng `@if` |
| Chip chỉ đọc | Hợp đồng ở mục *Chip chỉ đọc của Filter* ở §API dự kiến |
| Thông báo kết quả | `core-filter` và `core-filter-chips` **không** mang vùng `aria-live`. Số kết quả, kể cả "không có kết quả", do vùng `role="status"` của bảng đọc to ([`Table.md`](./Table.md), mục *Vùng báo kết quả*). Báo thêm ở đây thì trình đọc màn hình đọc hai lần |
| Vùng bấm | Chip, nút gỡ và "Xoá bộ lọc": vùng bấm tối thiểu 24×24px ([`../DESIGN.md`](../DESIGN.md) §5.2), nới bằng `padding` |
| Chữ | Mọi chuỗi mặc định đến từ khoá dịch — bảng *Khoá i18n* |

**Bản đồ phím**

| Phím | Hành vi |
| --- | --- |
| `Enter` / `Space` trên nút | Mở panel; focus vào trường đầu. Mở rồi bấm lần nữa: đóng, **không** áp |
| `Tab` | Đi trong panel theo [`Popover.md`](./Popover.md); không bẫy focus toàn trang |
| `Enter` trong một trường | Áp dụng (gửi form): phát `applied`, đóng, focus về nút. "Áp dụng" luôn bật nên `Enter` luôn áp (theo NXT) |
| `Esc`, bấm ra ngoài, "Huỷ" | Đóng, **không** áp bản nháp; focus về nút |
| "Áp dụng" | Phát `applied`, đóng, focus về nút |
| "Xoá hết" | Phát `reset`, panel **giữ mở**, focus về trường tương tác đầu của panel; nút không tự khoá |
| `Enter` / `Space` trên nút gỡ của chip | Gỡ điều kiện; focus theo dòng "Sau khi gỡ chip" |

## API dự kiến

Hai component cùng thư mục, một lớp signal và hai kiểu. Tên tệp, lớp, selector: [`../../quy-uoc/fe-ui-conventions.md`](../../quy-uoc/fe-ui-conventions.md) §1.5.

Bảng checklist — [`../../wiki-core/fe/05-component-library.md`](../../wiki-core/fe/05-component-library.md) §6.1, luật F70:

| # | Mục | Có / không áp dụng | Tên input, output, slot, khoá dịch, token hoặc lý do |
| --- | --- | --- | --- |
| 1 | Bốn quy ước | Có | `input()`, `output()` dạng hàm; không `ViewChild` để với vào con; tên trung tính nghiệp vụ; `input.required`: không — mọi input có mặc định an toàn |
| 2 | Điểm mở rộng | Có | Panel là `<ng-content>`, nơi dùng chiếu trường vào; không `FilterField[]` |
| 3 | `ControlValueAccessor` | Không áp dụng | `Filter` không phải control; giá trị của từng trường đi qua control của trường |
| 4 | `input()`, `model()`, `output()` | Có | Không `model()` — panel mở, đóng bằng phương thức `open()`, `close()`; `opened`, `applied`, `reset`, `remove`, `clearAll` là `output()` |
| 5 | Chuỗi qua khoá dịch | Có | Bảng *Khoá i18n* |
| 6 | Token tầng component | Có | Bảng *Token dùng*: `--core-filter-*` kèm token ngữ nghĩa làm mặc định |
| 7 | Harness | Chưa có ở mã | Nợ — mục *Harness* |
| 8 | API công khai ổn định | Có | Đổi tên hay kiểu một input, output, `CoreFilterChip`, `ChipLoc` hay `FilterState`, hay đổi khoá dịch, là thay đổi phá vỡ: mục *Dự án phải làm gì* trong `CHANGELOG.md` ([`../../quy-uoc/repo-artifact.md`](../../quy-uoc/repo-artifact.md) §15.2). Bỏ `FilterField` và `FilterPanelComponent` đã là một thay đổi phá vỡ của lượt này |

Bảng chi tiết:

### `core-filter` — `CoreFilter`

| Tên | Chiều | Kiểu | Mặc định | Ghi chú |
| --- | --- | --- | --- | --- |
| `title` | `input` | `string \| null` | `null` | Tiêu đề và tên truy cập của panel; **nên truyền** chữ nói lọc cái gì ("Lọc người dùng"). `null` thì đọc khoá `chung.loc.tieuDe` qua dịch vụ dịch tiêm tuỳ chọn. Host đặt `[attr.title]` về `null` để không để lại tooltip native trên nút |
| `activeCount` | `input` | `number` | `0` | Số điều kiện **người dùng đặt** đang áp. Không đếm chip chỉ đọc, không đếm từ khoá ô tìm — hàng 4. Bằng `0` thì không hiện số |
| `size` | `input` | `'sm' \| 'md'` | `'md'` | Cỡ nút, khớp `Search` cạnh nó |
| `panelId` | `input` | `string \| null` | `null` | **Giữ của CoreAndSkill.** `id` của panel — đích `aria-controls`, chỉ đặt khi panel mở; `null` thì tự sinh, duy nhất mỗi thể hiện. Lưới e2e bám `id` ổn định nên nơi dùng được đặt |
| `opened` | `output` | `void` | — | Panel vừa mở: nơi dùng chép điều kiện đang áp sang bản nháp (`FilterState.edit()`) |
| `applied` | `output` | `void` | — | Bấm "Áp dụng" hoặc `Enter` trong panel; phát **một lần** rồi đóng panel, không phát ở mỗi lần đổi một trường. "Áp dụng" luôn bật — theo NXT |
| `reset` | `output` | `void` | — | Bấm "Xoá hết": nơi dùng đưa điều kiện của panel về trống **và áp ngay**; component giữ panel mở, chuyển focus về trường tương tác đầu (NXT để focus ở nút). Nút không tự khoá |
| `disabled`, `applyDisabled`, `clearDisabled`, `open` (`model`), `cleared` | — | — | — | **Không có ở mã.** `applyDisabled`, `clearDisabled` bỏ theo NXT (bảng NXT A19 người dùng đã duyệt); `cleared` thành `reset` — tên NXT; `open` hai chiều thành phương thức `open()`, `close()` của NXT; `disabled` — *Cần chốt* 7 |
| Nội dung | content projection | `<ng-content>` | — | Các trường — [`FormField.md`](./FormField.md) chứa `coreInput`, `Combobox`, `Checkbox`, `RadioGroup`, `DatePicker`, `DateRangePicker`. **Không có** mảng cấu hình trường — mục *Độ lệch*, hàng 1 |
| `open()`, `close()` | method | `() => void` | — | Mở, đóng panel (NXT). Đóng bằng `close()` vẫn trả focus về nút |
| `focus()` | method | `() => void` | — | Focus nút lọc — sau khi xoá bộ lọc bằng nút ngoài |

### `core-filter-chips` — `CoreFilterChips`

| Tên | Chiều | Kiểu | Mặc định | Ghi chú |
| --- | --- | --- | --- | --- |
| `chips` | `input` | `CoreFilterChip[]` | `[]` | Chip **gỡ được**; rỗng thì không dựng gì. `CoreFilterChip` = `{ key: string; label: string }` — `label` là "Tên điều kiện: giá trị" đã ghép |
| `returnFocusTo` | `input` | `{ focus(): void } \| undefined` | `undefined` | Nhận focus khi chip cuối bị gỡ hay khi bấm "Xoá bộ lọc" — thường là `core-filter` |
| `remove` | `output` | `string` | — | Khoá chip vừa gỡ. Chip chỉ đọc không đi qua component này nên không bao giờ phát cho nó |
| `clearAll` | `output` | `void` | — | Bấm "Xoá bộ lọc" — nút chỉ hiện từ **hai chip**. Chỉ gỡ chip gỡ được; nơi dùng giữ chip chỉ đọc và từ khoá ô tìm |

Mô hình chip của màn là `ChipLoc` (mã riêng, `src/FE/src/app/shared/components/list-view/chip-loc.ts`) = `{ key: string; label: string; value?: string \| null; removable?: boolean; lockReason?: string }`. `label` là tên điều kiện ("Trạng thái"), `value` là giá trị ("Hoạt động"). `removable` mặc định `true`; `removable: false` thì `lockReason` **bắt buộc** (câu đã dịch). Màn tách bằng hai hàm cùng tệp: `chipGoDuoc` ghép nhãn rồi đưa vào `core-filter-chips`; `chipKhoa` đưa chip chỉ đọc vào `core-chip-khoa` — mục dưới. "Xoá bộ lọc" hiện khi có **từ hai chip gỡ được** — hàng 12.

### Chip chỉ đọc của Filter — định nghĩa gốc

Điều kiện do hệ thống áp — ví dụ giới hạn theo đơn vị — phải **thấy được** mà người dùng không gỡ được: đó là luật phân quyền, giấu nó thì người đọc tưởng danh sách đang đầy đủ. Chip chỉ đọc là cách `core-filter-chips` hiện điều kiện đó; mục này là nơi duy nhất định nghĩa nó, các mục khác chỉ trỏ tới.

| Khoản | Luật |
| --- | --- |
| Khai báo | `ChipLoc` mang `removable: false` cùng `lockReason` — câu đã dịch, **bắt buộc** khi `removable: false`. Vẽ bằng `core-chip-khoa` — mã riêng ở `src/FE/src/app/shared/components/list-view/`, vì `core-filter-chips` sinh từ NXT chỉ vẽ chip gỡ được |
| Phần tử | `<span tabindex="0" aria-disabled="true">`, không phải `<button disabled>`: phải nhận focus để đọc được lý do |
| Lý do | Vào directive `coreTooltip` ([`Tooltip.md`](./Tooltip.md)) trên chính chip; `aria-describedby` do directive gắn **khi lời chú đang hiện**, gỡ khi ẩn — chip không đọc id nào của tooltip. Hộp chú hiện ngay khi focus, hiện sau độ trễ khi rê chuột, `Esc` ẩn mà focus ở lại chip, rời focus thì ẩn |
| Không có | Nút gỡ, icon khoá; `core-chip-khoa` không có output nào |
| Với "Xoá bộ lọc" | Chỉ gỡ chip gỡ được; chip chỉ đọc ở lại, nơi dùng giữ nó cùng từ khoá ô tìm |
| Thứ tự | Đứng **trước** chip gỡ được, cùng một hàng, giữ thứ tự tương đối — màn đặt `core-chip-khoa` trước `core-filter-chips`; `chipKhoa`, `chipGoDuoc` giữ thứ tự tương đối |

Nguồn của hành vi: hành vi đang ghim ở VT1 (bảy ca «chip đơn vị: …») — hàng 32, 33 của *Danh sách hành vi*; chỗ lệch khỏi NXT ở *Độ lệch*, hàng 2.

### `FilterState<T extends object>`

Lớp signal, không phụ thuộc DOM, khởi tạo `new FilterState(defaults, options?)` — **mã riêng** `src/FE/src/app/shared/components/list-view/filter-state.ts`; `CoreFilterState` sinh từ NXT cùng hình nhưng không có `options`, màn danh sách dùng bản mã riêng. Một tiêu chí "đang áp" khi khác giá trị mặc định của nó, nên `''` và `[]` đều là "không lọc".

| Option | Kiểu | Mô tả |
| --- | --- | --- |
| `source` | `() => Partial<T>` | **Thêm so với NXT.** Nguồn của điều kiện đang áp — ở màn danh sách là `query().filters` của `ListStateStore`. Có `source` thì `applied` luôn bằng `defaults` gộp với các khoá của `defaults` mà `source()` mang; khoá ngoài `defaults` bị bỏ. Mỗi khi giá trị đó đổi — so theo giá trị, không theo tham chiếu — `draft` về theo `applied` và phần đang sửa bị bỏ. Phái sinh bằng `linkedSignal`, không `effect()` ghi signal (luật `K15`) |
| `commit` | `(value: T) => void` | **Thêm so với NXT.** Có `commit` thì `apply()`, `clear(key)`, `clearAll()` **không** ghi `applied`: chúng tính giá trị mới rồi gọi `commit` đúng một lần, và `applied` đổi khi `source` đổi. Ở màn danh sách, `commit` gọi `setFilters` |

Không option nào thì `FilterState` giữ điều kiện đang áp trong chính nó, như NXT.

| Thành viên | Mô tả |
| --- | --- |
| `applied`, `draft` | `WritableSignal<T>` — điều kiện đang áp và bản nháp panel đang sửa |
| `activeCount` | `computed` — số khoá khác mặc định ở `applied` |
| `dirty`, `draftActive` | **Thêm so với NXT.** `computed<boolean>`: `draft` khác `applied` · `draft` khác `defaults`. Không còn nút nào của `core-filter` đọc hai cờ này — "Áp dụng", "Xoá hết" luôn bật |
| `isActive(key)` | Khoá đó đang áp |
| `edit()` | Chép `applied` sang `draft` — gọi ở `opened` |
| `set(key, value)`, `toggle(key, item, on)` | Sửa `draft`; `toggle` thêm hay bỏ một phần tử của tiêu chí kiểu mảng (nhóm checkbox) |
| `apply()` | `applied` ← `draft` |
| `resetDraft()` | `draft` ← mặc định. Không áp |
| `clear(key)`, `clearAll()` | Gỡ một / mọi điều kiện **đang áp** — nuôi chip |

Chỉ có `T` là kiểu của nơi dùng. Điều kiện đang áp sống trên URL ([`../../quy-uoc/fe-architecture.md`](../../quy-uoc/fe-architecture.md) §2.8 luật 1): `ListStateStore` là nguồn sự thật. Cầu nối là hai option trên, do màn truyền — luật 12 của §2.8: `source` trả `query().filters`, `commit` gọi `setFilters` với giá trị nhận được. Khoá của `T` là tên trên dây (luật 2), nên màn danh sách của Core không cần ánh xạ. `setFilters` gỡ khoá mang `''` (luật 11), nên trường trống không lên URL; đổi bộ lọc thì `page` về 1 (luật 3). `Filter` không import `core/`: cầu nối nằm ở chỗ màn truyền hai hàm.

### Khoá i18n

Khoá nằm dưới `chung.loc`, `chung.locChip` — mọi khoá ở bảng dưới **đã có** trong `vi.json` (đọc 2026-11-10); cột *Có sẵn* giữ để biết khoá nào có từ bản cũ.

| Khoá | Câu | Tham số | Dùng ở | Có sẵn |
| --- | --- | --- | --- | --- |
| `chung.loc.nutLoc` | Bộ lọc | — | `aria-label` và chú giải nút khi chưa có điều kiện | Có |
| `chung.loc.nutLocCoDieuKien` | Bộ lọc, {{soLuong}} điều kiện đang bật | `soLuong` | `aria-label` nút khi có điều kiện | Có |
| `chung.loc.tieuDe` | Bộ lọc | — | Tiêu đề panel khi `title` là `null` | Có |
| `chung.loc.apDung` | Áp dụng | — | Nút áp | Có |
| `chung.loc.xoaHet` | Xoá hết | — | Nút gỡ mọi điều kiện của panel | Có |
| `chung.huy` | Huỷ | — | Nút huỷ | Có |
| `chung.loc.nhomDangApDung` | Bộ lọc đang áp dụng | — | Tên nhóm chip | Có |
| `chung.loc.conLai` | Xem thêm {{soLuong}} điều kiện đang áp dụng | `soLuong` | Tên đọc lên của chip `+N` | Mới (2026-11-16, ngoài bảng spec cũ) |
| `chung.locChip.go` | Gỡ lọc {{nhan}}: {{giaTri}} | `nhan`, `giaTri` | Tên nút gỡ chip có `value` | Có |
| `chung.locChip.goKhongGiaTri` | Gỡ lọc {{nhan}} | `nhan` | Tên nút gỡ chip không có `value` | Có |
| `chung.xoaBoLoc` | Xoá bộ lọc | — | Nút gỡ mọi chip | Có |

### Harness

**Không có harness ở mã** — không tệp `*.harness.ts` dưới `src/FE/src/app/shared/components/filter/` (đọc mã 2026-11-12); entry point NXT không mang harness và không ngoại lệ nào thêm.

**Nợ — `test-engineer` quyết cần hay không, `frontend-expert` dựng:** `FilterHarness` (`core-filter`) và `FilterChipsHarness` (`core-filter-chips`) khi ca màn cần — đọc trạng thái mở, số điều kiện, tên truy cập panel, các trường; bấm "Áp dụng", "Xoá hết", "Huỷ"; liệt kê chip theo nhãn, gỡ chip, "Xoá bộ lọc". Panel nằm trong lớp phủ nên harness lấy nó qua bộ định vị gốc của tài liệu. Chip chỉ đọc vẽ bằng `core-chip-khoa`, ngoài hai harness này.

**D26.** Panel chiếu nội dung nên `Filter` **không** import `DatePicker` — nếu import thì mọi màn danh sách kéo `DatePicker` vào, và D26 ([ADR-0019](../../adr/0019-ba-component-nang-thuoc-core.md) ràng buộc 2) không thành. Chỉ màn có trường ngày mới import `DatePicker`.

## Danh sách hành vi của bản cũ

[ADR-0131](../../adr/0131-thay-primeng-bang-component-tu-so-huu-theo-nxt-design-go-primeng-trong-lo-dau-roi-thay-tai-cho-trong-shared-components.md) quyết định 17. Nguồn: spec `FilterPanel`, spec `FilterChip` (hai tệp lịch sử cùng thư mục, còn nguyên văn) và phần nút lọc, chip của spec `Toolbar` (đã rút); unit test của `FilterPanel` và `Toolbar`; spec ghim của trang danh sách người dùng và vai trò; lưới e2e. Phân loại: **giữ** · **nơi dùng tự lo** · **bỏ có chủ đích**. Mục bỏ có chủ đích thuộc giao diện và hành vi tương tác nên đã duyệt theo dòng 2026-11-10 *Người dùng duyệt gom các mục … không thuộc nghiệp vụ* ([`../../adr/nhat-ky-quyet-dinh.md`](../../adr/nhat-ky-quyet-dinh.md)), không mang nhãn chờ.

Tệp ca ghim — khoá dùng ở cột cuối:

| Khoá | Tệp |
| --- | --- |
| FP1 | `src/FE/src/app/shared/components/filter-panel/filter-panel.component.spec.ts` |
| FP2 | `src/FE/src/app/shared/components/filter-panel/filter-panel.giu-hanh-vi-nhap-lieu.spec.ts` |
| TB1 | `src/FE/src/app/shared/components/toolbar/toolbar.component.khoi-danh-sach.spec.ts` |
| ND1 | `src/FE/src/app/platform/quan-tri/nguoi-dung/pages/danh-sach/danh-sach-nguoi-dung.giu-hanh-vi-drawer.spec.ts` |
| ND2 | `src/FE/src/app/platform/quan-tri/nguoi-dung/pages/danh-sach/danh-sach-nguoi-dung.giu-hanh-vi-icon.spec.ts` |
| ND3 | `src/FE/src/app/platform/quan-tri/nguoi-dung/pages/danh-sach/danh-sach-nguoi-dung.page.spec.ts` |
| VT1 | `src/FE/src/app/platform/quan-tri/vai-tro/pages/danh-sach/danh-sach-vai-tro.giu-hanh-vi-tooltip.spec.ts` |
| E1 | `src/FE/e2e/man/10-nguoi-dung.spec.ts` |
| LS | `src/FE/src/app/core/list/list-state.store.spec.ts` |

| # | Hành vi bản cũ | Phân loại | Ca đang ghim |
| --- | --- | --- | --- |
| 1 | Nút lọc là `<button type="button">` thật, `aria-haspopup="dialog"`, `aria-expanded` theo panel, `aria-controls` trỏ id panel | **Giữ**; `aria-controls` qua `panelId`, chỉ đặt khi panel mở | TB1 «variant full: <button> thật, aria-haspopup="dialog", aria-expanded theo panel, aria-controls trỏ id panel» · ND1 «nút Lọc đồng bộ với bảng: đóng aria-expanded=false, mở aria-expanded=true, bảng là role=dialog mang đúng id» |
| 2 | 0 điều kiện: không badge, không `aria-label` — tên đọc lên là chữ nhìn thấy | **Giữ** | TB1 «0 điều kiện: không badge, không aria-label — tên đọc lên là chữ nhìn thấy» |
| 3 | N điều kiện: số `aria-hidden`; `aria-label` mở đầu bằng đúng chữ nhìn thấy | **Giữ**. Số vẽ bằng hình tròn của `Filter`, không còn `Badge` — *Độ lệch*, hàng 4 | TB1 «3 điều kiện: badge neutral sm aria-hidden mang con số; aria-label mở đầu bằng đúng chữ nhìn thấy» |
| 4 | Số trên nút không đếm chip chỉ đọc và không đếm từ khoá ô tìm | **Giữ**: `activeCount` do nơi dùng truyền, hoặc `FilterState.activeCount` — chỉ đếm khoá của state, mà điều kiện hệ thống áp không nằm trong state | E1 «áp lọc: … nút lọc mang số điều kiện» (số 1 khi có thêm chip đơn vị chỉ đọc). Chưa có ca đếm trực tiếp |
| 5 | Bấm nút phát `filterPanelToggled(!filterPanelOpen)`; trang cha đổi `open` rồi truyền `filterPanelOpen` xuống | **Giữ ý**: component tự mở/đóng và phản chiếu qua `open` hai chiều — không còn cặp input-output | TB1 «bấm phát filterPanelToggled với !filterPanelOpen» — ca đổi theo `open` |
| 6 | `disabled` của dải khoá nút lọc thật; `variant="search"` không có nút lọc | **Giữ** `disabled` ở `core-filter`. "Không có nút lọc" là **nơi dùng tự lo**: màn không đặt `core-filter` | TB1 «disabled của dải → nút lọc disabled thật; variant search → không có nút lọc» |
| 7 | Nút giữ nền như `hover` khi panel đang mở | **Bỏ có chủ đích** — NXT không có; `aria-expanded` không đổi hình. Cùng quyết định với nút ở [`Button.md`](./Button.md) | Chưa có ca — hình thức thuần CSS |
| 8 | Thứ tự Tab: ô tìm → nút lọc → chip → nhóm hành động | **Nơi dùng tự lo**: thứ tự DOM của dải do bố cục (`layout`) đặt; `Filter` bảo đảm nút lọc là một điểm dừng Tab và chip đứng sau nút | TB1 «thứ tự Tab (thứ tự DOM): ô tìm → nút lọc → chip → nhóm hành động» |
| 9 | Panel là hộp thoại có tên nói lọc cái gì ("Lọc người dùng"); form `role="search"`; mỗi trường có `<label>` thật | **Giữ**. Tên qua input `title`; nhãn trường do `FormField` | FP1 «mở: Drawer là hộp thoại có tên "Lọc người dùng", form role="search", mỗi trường có <label> thật» |
| 10 | Focus vào **trường đầu**, không vào nút đóng | **Giữ**: `first-tabbable`, panel không có nút đóng | FP1 «mở: focus vào TRƯỜNG ĐẦU TIÊN, không vào nút đóng» · ND1 «Escape rồi mở lại ngay: mở được lần hai, vẫn focus vào trường đầu» |
| 11 | Thứ tự Tab trong panel: trường → … → Xoá hết → Áp dụng (Áp dụng cuối) | **Giữ**; thêm "Huỷ" trước "Áp dụng" | FP1 «thứ tự Tab: trường → … → Xoá hết → Áp dụng (Áp dụng đứng cuối)» |
| 12 | "Xoá bộ lọc" từ **hai chip gỡ được** trở lên, tên truy cập bằng chữ, một icon trang trí | **Giữ** ngưỡng hai; NXT hiện nút này ngay từ chip đầu, một chip thì trùng nút gỡ của chính nó. Icon trang trí: bỏ — nút là liên kết chữ như NXT, ca đổi số icon theo spec mới | ND2 «từ hai chip gỡ được trở lên: nút "Bỏ hết" có chữ làm tên truy cập, icon trong nút là trang trí» |
| 13 | "Áp dụng" khoá khi chưa có gì đổi so với điều kiện đang áp; mở khoá khi đổi một trường | **Đổi theo NXT** (bảng NXT A19 người dùng đã duyệt): "Áp dụng" **luôn bật**, không input `applyDisabled` | FP1 «khoá khi chưa có gì đổi so với value; mở khoá khi đổi một trường» · E1 «áp lọc: …» (nút khoá rồi mở) |
| 14 | Áp một lần, không phát `applied` ở mỗi lần đổi một trường | **Giữ** | FP1 «KHÔNG phát applied ở mỗi lần đổi một trường» |
| 15 | "Áp dụng" → `applied` mang giá trị **mọi** trường (trống là `null`), rồi `closed`; panel đóng | **Giữ** phần phát rồi đóng. **Nơi dùng tự lo** phần giá trị: component không còn biết trường, `applied` là `void`; nơi dùng đọc `FilterState.draft` | FP1 «bấm Áp dụng → applied mang giá trị MỌI trường (trống là null), rồi closed; panel đóng» · ND1 «nút Áp dụng nằm ngoài <form> nhưng bấm vẫn gửi: URL mang điều kiện, bảng đóng, focus về nút Lọc» |
| 16 | `Enter` trong một trường cũng áp; form gửi khi chưa đổi thì không phát `applied` | **Giữ** phần form thật, `Enter` áp. Phần *không phát khi chưa đổi* **đổi theo NXT** cùng hàng 13 — "Áp dụng" luôn bật nên `Enter` luôn phát `applied` | FP1 «Enter trong một trường (gửi form) cũng áp bộ lọc» · «form gửi khi chưa có gì đổi thì không phát applied» |
| 17 | Nút "Áp dụng" nằm ngoài `<form>` nên cần thuộc tính `form` của `Button` | **Bỏ** có chủ đích — nút nằm trong form của panel, không cần thuộc tính `form` | ND1 (cùng ca hàng 15) |
| 18 | "Xoá hết": phát `cleared`, **áp ngay**, đưa mọi trường về trống, panel **giữ mở**, focus về trường đầu, nút tự khoá | **Giữ** áp ngay, giữ mở, focus trường đầu — ngoại lệ `nghiep-vu`; lệch NXT — "Đặt lại" của NXT chỉ đưa bản nháp về mặc định, focus ở nút. Output là `reset` (tên NXT); nơi dùng áp ngay. Phần *nút tự khoá* **đổi theo NXT** — không khoá (bảng NXT A19) | FP1 «phát cleared, đưa mọi trường về trống, panel GIỮ MỞ, focus về trường đầu, nút tự khoá» · E1 «Xoá hết: gỡ điều kiện ngay, hộp thoại giữ mở, focus về trường đầu» |
| 19 | "Xoá hết" chỉ gỡ điều kiện của panel; từ khoá ô tìm không thuộc panel, giữ nguyên | **Nơi dùng tự lo**: bộ xử lý `reset` của màn chỉ gọi gỡ cho khoá trong panel | *chưa có ca* |
| 20 | Đóng mà chưa áp — nút đóng, `Esc`, bấm nền: bỏ phần chưa áp, **không** hỏi xác nhận; lần mở sau hiện lại đúng điều kiện đang áp; URL không đổi | **Giữ**: "Huỷ", `Esc`, bấm ra ngoài; nháp nạp lại ở `opened` | FP1 «nút đóng: phát closed, KHÔNG hỏi xác nhận, bỏ phần chưa áp — lần mở sau hiện lại đúng value» · ND1 «bấm nền: bảng đóng, focus về nút Lọc, aria-expanded về false, URL không đổi» · ND1 «bấm nền khi đã chọn dở một trường: bỏ phần chưa áp, URL không đổi, mở lại thấy trường trống» · E1 «đóng mà chưa áp: bỏ phần chưa áp, không đổi URL» |
| 21 | Nút đóng `×` ở đầu panel | **Bỏ có chủ đích** — theo NXT, panel không có nút đóng; "Huỷ" và `Esc` thay | Chưa có ca riêng |
| 22 | Focus về nút lọc ở **mọi** đường đóng, kể cả nơi dùng đặt `open = false` | **Giữ**: `restoreFocus`; `open` hai chiều | ND1 «bấm nền: …focus về nút Lọc…» · E1 «Escape đóng hộp thoại và trả focus về nút lọc» |
| 23 | Bẫy focus: `Tab`, `Shift+Tab` không ra khỏi panel | **Bỏ có chủ đích** (2026-11-13): panel là popover không modal, không bẫy focus toàn trang | E1 «bẫy focus: Tab và Shift+Tab không bao giờ ra khỏi hộp thoại» — ca đổi theo |
| 24 | Đổi route (Back) khi panel đang mở: không còn hộp thoại, lớp phủ hay khoá cuộn nền | **Giữ**: huỷ panel khi component bị huỷ (`DestroyRef`) | ND1 «bấm Back khi bảng đang mở: màn rời đi, không còn hộp thoại, lớp phủ hay khoá cuộn nền nào ở lại» · «rời màn NGAY sau Escape…» |
| 25 | Panel không tự báo số kết quả; vùng báo kết quả thuộc bảng | **Giữ**; spec ghi ở mục *Accessibility* | E1 «lọc ra 0 bản ghi: vùng role=status có câu "không có kết quả", không còn aria-live nào khác» |
| 26 | Giá trị đổi từ ngoài khi panel đang mở (URL đổi) → các ô về đúng giá trị mới, phần đang gõ bị bỏ; `fields` đổi → ô mới xuất hiện, phần đang gõ ở ô cũ giữ | Vế URL đổi: **giữ** — `FilterState` có `source` thì `draft` về theo `applied` khi giá trị nguồn đổi. Vế trường đổi: **nơi dùng tự lo** — màn chiếu trường mới; component không giữ trường | FP1 «value đổi khi panel đang mở → các ô về đúng value mới, phần đang gõ bị bỏ» · «fields đổi khi đang mở → ô mới xuất hiện, phần đang gõ ở ô cũ được giữ» |
| 27 | `disabled`: mọi trường và nút "Áp dụng" khoá thật | **Giữ** nút lọc `disabled`. Trường khoá là **nơi dùng tự lo** (`FormField` `disabled`) | FP1 «disabled: mọi trường khoá thật và nút Áp dụng khoá» · «disabled bật rồi tắt khi đang mở → ô khoá rồi mở lại» |
| 28 | Kiểu trường `text`, `select`, `autocomplete` vẽ từ mảng `FilterField`; `date`, `daterange`, `number`, `multiselect`, `tree`, `check` **không vẽ gì** — kiểu `FilterField` khai nhưng mã chưa dựng | **Nơi dùng tự lo**: nơi dùng chiếu `coreInput`, `select[coreInput]`, `Combobox` `single`, `DatePicker`, `DateRangePicker`, `Combobox` `multiple`, `Checkbox`. Kiểu `FilterField` bỏ cùng lượt | FP1 «trường text: gõ rồi Áp dụng → applied mang chuỗi» · «kind chưa dựng (date) → không vẽ trường, không làm hỏng các trường còn lại» · «trường kind chưa dựng: điều kiện đang áp đi qua nguyên vẹn khi áp dụng» |
| 29 | Trường `autocomplete`: ngưỡng hai ký tự, một lần phát lời tìm cho một nhịp gõ, chuỗi đi ra nguyên văn không bỏ dấu, chọn bằng bàn phím, chữ gõ dở không tính là điều kiện, xoá hết chữ rồi rời ô thì điều kiện về trống, ô chưa có nhãn thì trống, không hiện khoá thô | **Nơi dùng tự lo** — là hành vi của [`Combobox.md`](./Combobox.md) (`minChars`, `debounce`, `query`) và của trang (tra nhãn, khoá thay vì chữ). Spec `Combobox` đã phân loại các hàng đó | FP2 cả khối «khi nào phát lời tìm (fieldSearch)», «chọn từ danh sách gợi ý»; FP1 khối «trường autocomplete» |
| 30 | Lỗi tải danh mục của **một** trường: chỉ trường đó hiện câu lỗi kèm "Thử lại"; panel không đóng; "Thử lại" phát lại lời tìm gần nhất | **Nơi dùng tự lo**: `Combobox` có `error`; khối lỗi và "Thử lại" do màn đặt cạnh ô — [`Combobox.md`](./Combobox.md) hàng 16 | FP1 «lỗi tải: CHỈ trường đó hiện câu lỗi kèm "Thử lại"…» · FP2 «lỗi tải → câu lỗi (role=alert) và nút "Thử lại" hiện cạnh ô…» |
| 31 | Chip `toggle` — bật/tắt một lọc nhanh đặt sẵn, `aria-pressed` | **Bỏ có chủ đích**: chỉ spec khai; không nơi dùng nào (Toolbar chỉ vẽ `applied`, `readonly`); NXT không có. Lọc nhanh bật/tắt dùng `Segmented`, `Switch` | Chưa có ca |
| 32 | Chip chỉ đọc: nhận focus (`tabindex="0"`), báo khoá bằng `aria-disabled`, mô tả = lý do, hộp chú hiện ngay khi focus, hiện sau độ trễ khi rê chuột, `Esc` ẩn mà focus ở lại, rời focus thì ẩn; không nút gỡ; không icon khoá; `removed` không bao giờ phát | **Giữ**: `ChipLoc.removable: false` + `lockReason`, vẽ bằng `core-chip-khoa` (mã riêng) + `coreTooltip`; thêm vì NXT không có chip chỉ đọc — mục *Chip chỉ đọc của Filter* | VT1 cả bảy ca «chip đơn vị: …», «focus bàn phím vào chip → hộp lời chú hiện NGAY…», «Escape khi hộp đang hiện → hộp ẩn nhưng focus VẪN ở chip»… |
| 33 | Chip chỉ đọc đứng **trước** chip gỡ được, cùng một hàng | **Giữ**: component xếp | *chưa có ca* |
| 34 | Nhãn nút gỡ chip nói cả tên điều kiện và giá trị ("Gỡ lọc Trạng thái: Hoạt động"); nút gỡ của bản cũ chỉ có icon, mang `aria-label` không rỗng, icon trang trí | **Giữ** tên truy cập (khoá `chung.locChip.go`); **hình đổi theo NXT**: chip gỡ được là **một nút mang chữ nhìn thấy** ("Trạng thái: Hoạt động") **kèm icon `x` trang trí**, không còn nút chỉ icon riêng bên trong chip. Tên truy cập chứa trọn chữ nhìn thấy nên đạt WCAG 2.5.3. Neo: `filter-chips.component.html`, chuỗi `<core-icon name="x" />`, chuỗi `class="chip__label"`; NXT `packages/ui/filter/src/filter.ts`, chuỗi `nxt-filter-chip__text` | ND2 «chip gỡ được: nút gỡ chỉ có icon nhưng có aria-label không rỗng; icon trong nút là trang trí» |
| 35 | Gỡ chip → focus sang chip kế tiếp; gỡ chip cuối → focus về nút lọc | **Giữ**: `returnFocusTo`; chuyển trước khi phát `remove` | *chưa có ca ở bản cũ*; ca của NXT chép theo (bản chụp `filter.spec.ts`, «chip bỏ từng tiêu chí và trả focus») |
| 36 | Chip chỉ vẽ khi đã có **tên** của giá trị (id vai trò tra xong), không hiện id thô; Back giữ tên | **Nơi dùng tự lo**: màn truyền `chips` chỉ khi có tên — [`../Screens/10-nguoi-dung.md`](../Screens/10-nguoi-dung.md) | ND3 «vai trò: mở liên kết có sẵn roleId → ô lọc và chip cùng hiện TÊN, không hiện id thô; Back giữ tên» · «vai trò: Back tới roleId mà tra tên hỏng → không vẽ chip, tên của lần lọc sau KHÔNG ở lại» |
| 37 | Hàng chip biến mất hẳn khi không điều kiện nào (kể cả chip chỉ đọc) | **Giữ**: `@if (chips().length)` | E1 «áp lọc: … URL và chip cập nhật» (một phần). Chưa có ca cho nhánh rỗng |
| 38 | Chip luôn cỡ `sm`; xuống dòng ≥ `$bp-md`, **cuộn ngang** dưới `$bp-md`; cắt phần giá trị | **Giữ** cỡ `sm` và cắt phần giá trị. Cuộn ngang: **bỏ có chủ đích** — theo NXT chip luôn xuống dòng | Chưa có ca |
| 39 | Panel là `Drawer` cỡ `lg` neo phải, dưới `$bp-sm` neo đáy; không popover vì bị cắt ở mép vùng cuộn | **Bỏ có chủ đích** — theo NXT panel neo dưới nút bằng popover ([`Popover.md`](./Popover.md)). Lý do cũ (bị cắt ở mép vùng chứa) không còn: lớp nổi CDK nằm ngoài vùng cuộn của bảng. Hình dạng đổi; mọi hành vi tương tác ở hàng 9–11, 13–16, 18, 20, 22–24 giữ | E1 và ND1 đổi cách tìm phần tử (`.p-drawer-*` → panel mới); số ca, số khẳng định không giảm |
| 40 | Bộ lọc áp dụng chỉ sống trên URL, không lưu theo người dùng cho lần mở sau | **Giữ** cho `Filter`; lưu theo người dùng là việc của [`ViewManager.md`](./ViewManager.md) (pha 5) | LS «gõ liên tục → chỉ một lần ghi URL sau khi ngừng gõ, từ khoá đã trim, page về 1» (đổi bộ lọc thì page về 1) |

## Ngoại lệ so với nguồn hình thức

| # | Chỗ | Nguồn hình thức | CoreAndSkill | Lý do | Vì sao |
| --- | --- | --- | --- | --- | --- |
| 1 | Bản nháp khi popover tự đóng | `popovers`: popover không modal tự đóng (bấm ra ngoài) thì lưu việc người dùng đã làm, chỉ bỏ khi họ bấm Huỷ rõ ràng | `Esc`, bấm ra ngoài và "Huỷ" đều đóng và **bỏ** bản nháp; chỉ "Áp dụng" mới ghi điều kiện — mục *Bản đồ phím* | `nghiep-vu` | Áp bộ lọc đổi danh sách và URL: điều kiện chỉ nên vào khi người dùng chủ ý bấm "Áp dụng". Hành vi bản cũ giữ (bảng hành vi hàng 20). Người dùng duyệt giữ hành vi hiện tại, mã `nghiep-vu`, 2026-11-16 |

Chip "+N", chip chỉ đọc, nút "Xoá bộ lọc" từ hai chip và `panelId` không là chỗ khác nguồn: `popovers` và `search-fields` không nói gì về chúng — hợp đồng của chúng ở mục *Chip chỉ đọc của Filter*.

## Ổn định bố cục, hiệu năng

Mở, đóng panel không đổi kích thước hay vị trí của phần tử nào: panel là lớp nổi neo (CDK), không lớp nền ([`../DESIGN.md`](../DESIGN.md) §9.1 mục 3). Hàng chip nằm trong khung thanh công cụ cao cố định `--core-layout-toolbar-height`: thêm, bớt chip, hay số điều kiện đổi, không được làm đổi chiều cao thanh — chip tràn gộp thành "+N"; số trên nút nổi ở góc, không đổi bề rộng nút. Chiều cao hàng chip khi rỗng: hàng không tồn tại, không để hàng cao rỗng. Tuân luật CSS của [ADR-0146](../../adr/0146-ngan-sach-hieu-nang-fe-co-trang-toi-da-100-dom-luoi-3000-do-cpu-4x-tren-may-dev-cam-backdrop-filter-bong-hai-lop.md): không `backdrop-filter`, panel một bóng `--core-elevation-pop` (≤ 2 lớp); chuyển động chỉ `transform`, `opacity` của panel theo §7 *Lớp nổi neo* — panel đang ra còn trong DOM, vẫn nổi, không chiếm chỗ; chip đổi nền tức thì. Panel và popover chip "+N" đổi cỡ khi nội dung đổi — gỡ chip, đổi số trường — cũng **tức thì**, không hoạt cảnh `width` hay `height` (LW11, bảng dịch hàng 25; mã hôm nay không có `transition` nào ở `filter/src/`). Ngân sách DOM: không áp dụng — số chip bằng số điều kiện đang áp, không phải danh sách dữ liệu.

## Do / Don't

- ✅ Truyền `title` nói lọc cái gì: "Lọc người dùng".
- ✅ Áp một lần bằng nút.
- ✅ Mỗi điều kiện đã áp hiện thành một chip ngoài panel — đóng panel rồi vẫn thấy mình đang lọc gì.
- ✅ Hiện điều kiện do hệ thống áp bằng chip `removable: false` kèm `lockReason`, thay vì giấu.
- ✅ Chiếu trường vào panel; lỗi tải của một trường chỉ làm hỏng trường đó.
- ❌ Không đặt trường lọc thẳng vào dải công cụ.
- ❌ Không hỏi xác nhận khi đóng panel chưa áp — lọc không đổi dữ liệu.
- ❌ Không để "Áp dụng" đứng trước các trường trong thứ tự Tab.
- ❌ Không `import` `DatePicker` vào `Filter` — D26.
- ❌ Không thêm vùng `aria-live` vào `Filter` — bảng đọc to kết quả.
- ❌ Không đếm chip chỉ đọc hay từ khoá ô tìm vào số trên nút.

## Cần chốt

| # | Câu hỏi | Ai trả lời được |
| --- | --- | --- |
| 1 | Màn lọc nâng cao — hơn khoảng tám trường, điều kiện và/hoặc — là pattern NXT chưa có component. Chưa màn nào của Core cần; dựng khi có nhu cầu thật | Dự án đầu tiên gặp nhu cầu |
| 2 | **Đã trả lời 2026-11-10** (dòng nhật ký *cầu nối trạng thái danh sách* ở [`../../adr/nhat-ky-quyet-dinh.md`](../../adr/nhat-ky-quyet-dinh.md)): cầu nối là option `source`, `commit` của `FilterState`, màn truyền — mục `FilterState`; luật ở [`../../quy-uoc/fe-architecture.md`](../../quy-uoc/fe-architecture.md) §2.8 luật 11, 12. Back đổi URL thì `applied` và `draft` theo `source`, không ai gọi `applied.set(...)` | Đã trả lời |
| 3 | **Đã xong (đọc mã 2026-11-10):** [`../../quy-uoc/fe-ui-conventions.md`](../../quy-uoc/fe-ui-conventions.md) §9 ghi `FilterChipItem` thay `ToolbarChip` và việc gỡ `FilterField`; mã đã gỡ cả ba cùng lượt thay — không còn chuỗi `export interface FilterField`, `export interface ToolbarChip` dưới `src/FE/src`, và `shared/components/` không còn thư mục `filter-chip`. `shared/ui/types.ts` đã xoá cùng lô gỡ PrimeNG | Không còn |
| 4 | **Đã trả lời 2026-11-10:** bảng token `filter` ở [`../DESIGN.md`](../DESIGN.md) §12.5 đã có và đã vào mã ở `src/FE/src/app/shared/components/filter/_token.scss`, bí danh khớp từng hàng; nhãn `📐` ở tiêu đề bảng đã gỡ | Đã trả lời |
| 5 | Màu nút đang lọc: gán token công khai của `Button` thay vì biến nội bộ — chi tiết ở *Độ lệch* hàng 19 và [`Button.md`](./Button.md) *Cần chốt* 4. **Mã đã sửa** (đọc 2026-11-10): `filter.component.scss` gán `--core-button-secondary-border`, `--core-button-secondary-text`, không còn ghi `--button-*` | Đã chốt 2026-11-10 theo `Button.md` *Cần chốt* 4 (b); mã đã theo — đã trả lời |
| 6 | **Đã trả lời 2026-11-13 (người dùng):** panel lọc là popover không modal theo [`Popover.md`](./Popover.md), như bản xem trước — thay câu trả lời 2026-11-10 (hộp thoại modal) | Đã trả lời |
| 7 | Hai chỗ spec có mà mã còn từ lượt chép NXT không có, ngoài các ngoại lệ đã ghi: (a) input `disabled` của `core-filter` (mục *Trạng thái*, hàng 6 và 27 bảng hành vi) — không màn Core nào truyền, trang trưng bày đặt thuộc tính `disabled` trần không có tác dụng; (b) `role="search"` trên form panel — **đã có ở mã** (đọc 2026-11-16), chỉ còn (a). Hai đường cho (a): thêm vào mã (lý do `nghiep-vu`) hay bỏ khỏi spec — ca ghim cũ (FP1, TB1) đã xoá cùng `filter-panel/`, `toolbar/` | Người dùng; `frontend-expert` thi công nếu thêm |
| 8 | **Đã chốt (người dùng):** nút lọc là icon phễu, số nổi ở góc, không đổi màu, theo bản xem trước | Đã trả lời |
| 9 | **Đã chốt (người dùng):** chip tràn gộp thành chip "+N", không xuống dòng | Đã trả lời |
| 10 | **Đã chốt (người dùng 2026-11-13):** panel là popover không modal | Đã trả lời |
| 11 | **Đã chốt (người dùng 2026-11-16), mã đã về:** chip `+N` bấm được, mở popover danh sách chip còn lại có nút gỡ; `Filter` làm chủ `+N`, `Toolbar` không vẽ `+n` | Đã trả lời |
| 12 | **Số trường tối đa trong panel.** Spec cho tới khoảng tám trường rồi mới đổi sang màn lọc nâng cao (mục *Khi nào dùng*); `popovers` nói popover chỉ nên giữ một lượng nhỏ chức năng, vài việc liên quan (bảng dịch hàng 65). Giữ tám hay hạ trần — chưa ai chốt con số. Hiện trạng giữ. **Trạng thái 2026-11-16: mặc định theo đề xuất (giữ hiện trạng), người dùng chưa duyệt riêng** — chưa thành quyết định cuối | Người dùng |
| 13 | **Đã chốt 2026-11-16 (người dùng):** tên truy cập và chữ `Tooltip` của nút lọc (`chung.loc.nutLoc`, "Bộ lọc") **không** có `…` — `…` chỉ cho nút có chữ mở hộp nhập hay chọn ([`Button.md`](./Button.md) *Cần chốt* 8); nút lọc là nút chỉ-icon và nơi dùng đã tự gắn `coreTooltip` (`Button.md` *Cần chốt* 7). Không đổi khoá nào | Đã trả lời |
| 14 | **Chip đầu ở khổ hẹp (viết 2026-11-17, mặc định theo đề xuất, người dùng chưa duyệt riêng).** Spec nói chip tràn gộp thành "+N" và nhãn dài cắt `…` ở phần giá trị, nhưng chưa nói khổ hẹp tới mức không chip nào vừa trọn. Mã chọn: không chip nào vừa trọn thì chip đầu hiện cắt `…` nếu hàng còn ít nhất `--core-layout-item-min-sm` chỗ cho nó (cùng "+N", "Xoá bộ lọc"), không thì chỉ còn "+N" — không để chip cắt còn một hai ký tự. Ngưỡng đang mượn token ngữ nghĩa có sẵn; cần một bậc riêng ở bảng token không | Người dùng |
| 15 | **Panel giữ mở khi "Áp dụng" bị từ chối — `CoreFilter` chưa làm** (đọc mã 2026-11-18). [`../Screens/13-nhat-ky-hoat-dong.md`](../Screens/13-nhat-ky-hoat-dong.md) mục *Kiểm ở panel* cần: bấm "Áp dụng" mà điều kiện sai thì panel giữ mở, không áp, không gọi API. Spec này nói "Áp dụng" luôn phát `applied` rồi đóng (hàng 15 của *Danh sách hành vi*, input `applied`), và mã theo đúng đó: `src/FE/src/app/shared/components/filter/src/filter.ts`, chuỗi `this.applied.emit();` rồi `this.close();`. Hôm nay màn Nhật ký mở lại panel sau khi nó đóng: `src/FE/src/app/platform/quan-tri/nhat-ky-hoat-dong/pages/danh-sach/danh-sach-nhat-ky.page.ts`, chuỗi `queueMicrotask(() => this.boLoc()?.open());` — panel đóng rồi mở lại, bản nháp giữ ở store của màn. Có thêm cách cho nơi dùng từ chối trước khi đóng (đổi API của component) hay giữ cách mở lại — người dùng quyết | Người dùng (hình dạng thư viện); rồi `frontend-expert` |

## Lịch sử quyết định

| Ngày | Giá trị cũ → giá trị mới | Vì sao |
| --- | --- | --- |
| 2026-11-11 | — → giữ tạm cấu trúc lọc, ngoại lệ `cho-nguon`; control con theo Horizon | Q7 (lô 0b) |
| 2026-11-11 | Bảng *Độ lệch so với NXT* → bảng *Ngoại lệ so với Fiori* | Thứ bậc Fiori → NXT (ADR-0139, ADR-0140) |
| 2026-11-12 | "Áp dụng" khoá theo `applyDisabled`, "Xoá hết" tự khoá theo `clearDisabled` → **luôn bật** cả hai, theo NXT; `cleared` → `reset`, `open` hai chiều → phương thức `open()`, `close()` (tên NXT). Giữ của CoreAndSkill (`nghiep-vu`): `panelId` và `aria-controls` khi mở, "Xoá hết" giữ panel và trả focus trường đầu, "Xoá bộ lọc" chỉ từ hai chip, chữ qua khoá dịch. Chip chỉ đọc: mô tả qua `describedById` của tooltip → `aria-describedby` do `coreTooltip` gắn khi lời chú hiện, chip vẽ bằng `core-chip-khoa` (mã riêng); `FilterChipItem` → `CoreFilterChip` cộng `ChipLoc` của màn; harness ghi là nợ | Mã sinh về (lô 2); bảng NXT A19 người dùng đã duyệt; phiên chính chốt theo uỷ quyền 2026-11-12 |
| 2026-11-13 | Chip có viền, nút gỡ mang chữ; panel có viền và bóng `--core-elevation-overlay`; vòng focus vẽ bên trong → chip nền `--core-filter-chip-bg` không viền, panel không viền bóng `--core-elevation-pop`, vòng focus `--core-focus-ring-*`; "giữ tạm cấu trúc lọc chờ nguồn Fiori" **hết** | Bản xem trước đã duyệt 2026-11-13; [ADR-0143](../../adr/0143-nguon-hinh-thuc-ios-don-gian-tu-dung-tren-token-va-cdk-bo-fiori-nxt-ha-co-tep-sinh-go-cong-cu-chep-mat-do-gon-menu-thu-hep.md) quyết định 13 |
| 2026-11-13 | Nút mang chữ "Bộ lọc" và số trong nút, viền và chữ màu chọn khi đang lọc; chip xuống dòng → nút icon phễu, số nổi ở góc, không đổi màu; chip tràn gộp thành "+N" | Người dùng chốt 2026-11-13, theo bản xem trước |
| 2026-11-13 | Panel là hộp thoại modal (bẫy focus, nền trong suốt bắt bấm ra ngoài) → popover không modal ngay dưới nút | Người dùng chốt, theo bản xem trước |
| 2026-11-16 | Bảng *Ngoại lệ* một hàng `nghiep-vu` (chip "+N", chip chỉ đọc, `panelId`) → một hàng `nghiep-vu` mới (bấm ra ngoài đóng popover và bỏ bản nháp, khác `popovers`); chip "+N" và chip chỉ đọc hết là ngoại lệ vì HIG không nói; thêm `Cần chốt` 12 (số trường trong panel), 13 (`…` ở nút chỉ-icon); dòng *Mốc nguồn* → trang HIG `popovers`, `search-fields` | Bảng dịch hàng 25, 42, 65; hiện trạng giữ theo [ADR-0153](../../adr/0153-nguon-hinh-thuc-la-apple-hig-components-dich-sang-web-muc-macos-la-chuan-luat-web-giu-tren-hig-khong-vat-lieu-kinh-khong-tai-san-apple.md) quyết định 9; hàng ngoại lệ mới chờ người dùng duyệt theo mã |
| 2026-11-16 (lượt sau) | Hàng ngoại lệ #1 `nghiep-vu` (bấm ra ngoài, `Esc` bỏ bản nháp) chờ duyệt → được duyệt, giữ hành vi hiện tại; `Cần chốt` 13: nút lọc không `…`; `Cần chốt` 12 (số trường) mặc định giữ hiện trạng, chưa duyệt riêng | Người dùng chốt ngày 2026-11-16 |
| 2026-11-26 | Panel bung tức thì → nhịp lớp nổi neo của [`../DESIGN.md`](../DESIGN.md) §7, cả panel lẫn popover chip "+N"; chip, đổi cỡ panel vẫn tức thì | Người dùng chọn mức Rõ trên bản xem trước chuyển động; ADR-0173; chỉ trên nhánh dự án |
