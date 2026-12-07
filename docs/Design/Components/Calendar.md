---
kind: luat
scope: core
verified: chua-doi-chieu
---

# Calendar

🚧 **ĐÃ CHỐT — ĐANG THI CÔNG.** Mã `Calendar` đã về ngày 2026-11-10 — component, hàm ngày thuần và bản đồ phím; không thay component cũ nào ([ADR-0131](../../adr/0131-thay-primeng-bang-component-tu-so-huu-theo-nxt-design-go-primeng-trong-lo-dau-roi-thay-tai-cho-trong-shared-components.md) quyết định 10, pha 3, nhóm D lượt 3). **Hình thức trong mã còn vài chỗ lệch hình đích** (bảng dưới, hàng *Hình thức*); hình đích là tệp này, theo [ADR-0143](../../adr/0143-nguon-hinh-thuc-ios-don-gian-tu-dung-tren-token-va-cdk-bo-fiori-nxt-ha-co-tep-sinh-go-cong-cu-chep-mat-do-gon-menu-thu-hep.md). Chưa có người mở tệp này ra đối chiếu trọn với mã nên `verified:` giữ `chua-doi-chieu`; nhãn còn `🚧` vì nợ ở cột *Còn nợ → sẽ thành*.

**Hình đích (ADR-0143):** ô ngày hình vuông cạnh `--core-calendar-cell-size`, bo `--core-radius-control`; hôm nay viền `--core-calendar-today-border`; ngày chọn nền `--core-calendar-selected-bg`; khoảng chọn là dải `--core-calendar-range-bg`; rê chuột đổi nền tức thì; focus là bóng `--core-focus-ring-*` quanh ô. Luật chọn ngày, ngày bị khoá giữ nguyên.

Đọc mã 2026-11-13, chỉ bằng đọc mã (không chạy ứng dụng). Neo bằng chuỗi tìm được trong tệp; thư mục `src/FE/src/app/shared/components/calendar/`.

| Mục trong spec | Có thật hôm nay (đọc mã 2026-11-13) | Còn nợ → sẽ thành |
| --- | --- | --- |
| Lớp và selector | `src/FE/src/app/shared/components/calendar/src/calendar.ts`, chuỗi `selector: 'core-calendar'`, chuỗi `export class CoreCalendar` | Mục *API* còn tên `CalendarComponent` và input `texts`; mã có `labels` — *Cần chốt* 5 |
| Hàm ngày thuần | `calendar/src/date.ts`, chuỗi `export function coreParseDate(`, chuỗi `export function coreParseDateRange(`, chuỗi `export function coreFormatDate(`, chuỗi `export function coreAddMonths(`; `coreFormatDate` luôn `dd/MM/yyyy` | Không còn nợ |
| Bản đồ phím | `calendar/src/calendar.ts`, chuỗi `Day grid: arrows ±1 day / ±1 week, Home/End Monday/Sunday, PageUp/PageDown ±1 month (Shift: ±1 year).` | Không còn nợ |
| Lưới ba mức, ô, dấu hiệu | `calendar.ts`, chuỗi `protected readonly weeks = computed<DayCell[][]>(` (mức tháng, năm cùng tệp) | Không còn nợ |
| Thông báo đổi tháng | `calendar.ts`, chuỗi `this.announcer.announce(this.title(), 'polite');` | Không còn nợ |
| Cột số tuần | `calendar.ts`, chuỗi `readonly showWeekNumbers = input(true, { transform: booleanAttribute });`, chuỗi `role="rowheader"`, chuỗi `week: 'Tuần',`; `src/FE/public/i18n/vi.json`, chuỗi `"tuan": "Tuần"` — không nơi nào cấp nhãn từ khoá dịch, lịch dùng bộ nhãn tiếng Việt cài sẵn | Cấp nhãn từ khoá dịch khi có ngôn ngữ thứ hai — ngoài phạm vi hiện tại; mặc định bật: *Cần chốt* 3 |
| Ô rê trong panel của `DatePicker` (lớp nổi) ở theme tối (viết 2026-11-17; token ở [`../DESIGN.md`](../DESIGN.md) §2) | Có (đọc mã 2026-11-17): `calendar/src/calendar.scss`, chuỗi `:where(.cdk-overlay-container) .core-calendar__cell:hover` — nền rê `--core-color-bg-surface-raised-hover` (`calendar/src/_token.scss`, chuỗi `$cell-bg-hover-raised`); ngoài lớp nổi vẫn `--core-color-bg-surface-hover`. Rê thật: `src/FE/e2e/trung-bay/re-chuot-hinh-thuc.spec.ts`, ca `Calendar ngoài lớp nổi: ô rê đọc bg-surface-hover` và `Calendar trong lớp nổi: ô rê đọc bg-surface-raised-hover`; hai bậc token khác nhau: `calendar/src/calendar.hinh-thuc.spec.ts` | Không còn nợ |
| Hình thức | `calendar/src/calendar.css`, chuỗi `@layer core.components`, chuỗi `--core-calendar-cell-size`, chuỗi `.core-calendar__marker[data-kind='holiday']`; **còn lệch hình đích:** chuỗi `outline-offset: var(--core-focus-ring-offset);` (vòng focus ngoài ô, token đã gỡ — [`../DESIGN.md`](../DESIGN.md) §12.5), chuỗi `var(--core-border-width-strong)` (token đã gỡ), không chuỗi `selected-border` trong tệp | Focus là bóng `--core-focus-ring-*`; dấu sự kiện theo token còn lại; vòng ô đã chọn — *Cần chốt* 4 — **nợ FE** |
| Khối chú giải | **Chưa giữ chỗ** (đọc mã 2026-11-16): `calendar/src/calendar.ts`, chuỗi `@if (legend() && legendKinds().length) {` (cả khối chỉ vẽ khi tháng có ngày đặc biệt), chuỗi `@if (level() === 'day' && monthSpecials().length) {` (danh sách theo tháng) | Khối luôn chiếm chỗ cố định khi `legend` bật — mục *Kích thước*; token `--core-calendar-legend-height` = 4 × `--core-size-row-md` (người dùng chấp nhận 2026-11-16, `Cần chốt` 2) — `frontend-expert` |
| Harness | **Không còn:** không tệp `*.harness.ts` dưới `src/FE/src/app/shared/components/calendar/` | `test-engineer` quyết — mục *Harness* |
| Test | `calendar/src/calendar.spec.ts`, chuỗi `describe('CoreCalendar'`, chuỗi `describe('date helpers'`; `calendar/src/calendar-cot-so-tuan.spec.ts`, chuỗi `describe('CoreCalendar — cột số tuần, ô ngày đổi nền tức thì'` | — |
| Nơi dùng | `src/FE/src/app/shared/components/date-picker/src/date-picker.ts`, chuỗi `<core-calendar`; trang trưng bày `src/FE/src/app/platform/trung-bay/components/mau-calendar/mau-calendar.component.html` | Chưa màn nào đặt lịch luôn hiện trên trang — việc của spec màn |

**Nền:** tự dựng. Một lưới ngày là bảng nút và bản đồ phím; không có hành vi "khó" của [`../COMPONENTS.md`](../COMPONENTS.md) §4 (không lớp nổi, không bẫy focus). Dùng `LiveAnnouncer` của `@angular/cdk/a11y` (gói CDK đã có) để đọc lên tháng mới, và [`Button.md`](./Button.md), [`Icon.md`](./Icon.md) cho nút điều hướng. Thư mục: `src/FE/src/app/shared/components/calendar/`. Entry point còn xuất các hàm ngày thuần mà `DatePicker` dùng lại — mục *Hàm ngày thuần*. **D26:** `DatePicker` nằm ở nhánh tải chậm ([ADR-0019](../../adr/0019-ba-component-nang-thuoc-core.md) ràng buộc 2) và kéo `Calendar` theo, nên `Calendar` cũng không được vào gói khởi động — mục *API dự kiến*, đoạn D26.

**Mốc nguồn:** HIG `pickers` (đọc 2026-11-16), kiểu đồ hoạ của mục macOS; giá trị: tự dựng, bản xem trước không có mẫu; token: nhóm `--core-calendar-*`.

---

## Mục đích

Chọn một ngày hoặc một khoảng ngày trên lưới tháng, thấy được thứ trong tuần, ngày hôm nay, ngày nghỉ và ngày lễ — dựng sẵn cho `DatePicker`, và đặt thẳng trên trang khi chọn ngày là việc chính của màn.

## Khi nào dùng / khi nào KHÔNG dùng

| Dùng | Không dùng |
| --- | --- |
| Bên trong [`DatePicker.md`](./DatePicker.md) (`DatePickerComponent`, `DateRangePickerComponent`) — nơi dùng không gọi trực tiếp | 🛑 Ô nhập ngày trong form hay bộ lọc → [`DatePicker.md`](./DatePicker.md): lịch mặc định đóng, gõ được. Lịch luôn hiện không dành cho màn nhập nhiều trường hay khi bàn phím là cách nhập chính |
| Lịch luôn hiện trên trang khi chọn ngày là **trọng tâm**: chọn ngày nghỉ trong màn đăng ký nghỉ phép, xem ngày lễ của tháng | 🛑 Khoảng ngày là việc chính của một trường → `DateRangePickerComponent` |
| | 🛑 So lịch nhiều người, ca làm (planning calendar) — NXT chưa có, Core chưa có |
| | 🛑 Chọn ngày kèm giờ — chưa có component; tạm dùng hai trường |

**Tầng lồng nhau** ([`../COMPONENTS.md`](../COMPONENTS.md) §2.4): tầng 1 (control), cùng tầng với `DatePicker`. `Calendar` không lồng component nào ngoài `Button`, `Icon`.

## Biến thể

Không có biến thể màu. Hai chế độ chọn và ba mức xem:

| Công tắc | Giá trị | Dùng khi |
| --- | --- | --- |
| `mode` | `single` (mặc định) | Một ngày cụ thể: ngày sinh, ngày hiệu lực |
| | `range` | Hai mốc liên quan nhau: kỳ nghỉ phép, kỳ chấm công, lọc theo kỳ. Hai ngày không liên quan thì dùng hai trường |
| mức xem `level` | `day` · `month` · `year` | Bấm tiêu đề để lên mức tháng rồi mức năm, chọn một ô thì xuống một mức. Mức ngày luôn **6 hàng × 7 cột** để chiều cao không nhảy giữa các tháng; mức tháng 4 × 3; mức năm 5 × 4, 20 năm một trang |

Dấu hiệu của ô ngày — không dấu hiệu nào chỉ dựa vào màu (WCAG 2.2 SC 1.4.1): **hôm nay** (vòng viền, chữ đậm), **đã chọn** (nền đặc, chữ đậm), **trong khoảng** (dải nền), **ngày nghỉ** (nền xám nhạt), **ngày lễ** (chấm tròn kèm chữ màu), **sự kiện** (gạch ngang). Chú giải bằng chữ và danh sách ngày đặc biệt của tháng nằm trong một khối giữ chỗ cố định (mục *Kích thước*); nội dung chỉ hiện khi tháng đang xem có ngày nghỉ hay ngày đặc biệt.

## Kích thước

Không có `size`. Ô ngày là hình vuông cạnh `--core-calendar-cell-size` (mặc định `--core-size-control-md`, mật độ gọn duy nhất của Core). Lịch rộng bảy ô cộng một ô cho cột số tuần khi `showWeekNumbers`, không co giãn; đặt trong một vùng chứa tự lo bề rộng.

**Khối chú giải giữ chỗ cố định (người dùng chốt 2026-11-16):** khi `legend` bật, dưới lưới ngày luôn có một khối cao đúng `--core-calendar-legend-height` ở cả ba mức xem; chú giải và danh sách ngày đặc biệt của tháng nằm trong khối, **cuộn trong khối** khi dài hơn, rỗng khi tháng không có gì. Đổi tháng hay đổi mức xem không đổi chiều cao lịch. Số đo của token còn chờ — `Cần chốt` 2.

## Trạng thái

| Trạng thái | Xử lý | Áp dụng |
| --- | --- | --- |
| `default` | Ô: chữ `--core-calendar-cell-text`, nền trong suốt, bo `--core-calendar-cell-radius`. Ngày của tháng kề chữ `--core-calendar-cell-text-muted`, vẫn bấm được (bấm là chuyển tháng). Hàng tên thứ chữ `--core-calendar-weekday-text`; tiêu đề `--core-calendar-title-text`; chú giải `--core-calendar-legend-text` | Có |
| `hover` | Ô nền `--core-calendar-cell-bg-hover`, đổi **tức thì**. Chế độ `range` sau khi chọn ngày đầu: tô khoảng tạm từ ngày đầu tới ô đang hover hay đang focus. **Bọc trong `@media (hover: hover)`** | Có |
| `focus-visible` | Một ô là điểm dừng Tab (roving `tabindex`); ô đó có bóng `--core-focus-ring-width` màu `--core-focus-ring-color` quanh hình ô ngày. Nút điều hướng và tiêu đề theo [`Button.md`](./Button.md) | Có |
| `active` | Không áp dụng. Chọn là xong — không có trạng thái nhấn riêng | Không |
| `disabled` | Ô ngoài `min`, `max` hay bị `dateFilter` khoá: chữ `--core-calendar-cell-text-disabled`, `aria-disabled="true"`, **vẫn nhận focus** — đọc "không chọn được" để di chuyển theo tuần luôn đoán trước được. Cả lịch khi `disabled`: mờ `--core-opacity-disabled`, vẫn xem và đi focus được, không chọn được. Nút trước/sau khi chạm `min`/`max`: `aria-disabled`, không `disabled`, để không mất focus | Có |
| `loading` | Không áp dụng. Ngày lễ, ngày đặc biệt là input đồng bộ; component không chờ dữ liệu | Không |
| `error` | Không áp dụng. Lịch không nhận giá trị sai — chỉ chọn được ngày hợp lệ. Lỗi thuộc ô nhập của `DatePicker` | Không |
| `empty` | Chưa chọn: không ô nào `aria-selected="true"`; tháng mở ra và ô focus ban đầu là `startAt`, không có thì hôm nay | Có |
| *đã chọn* (thêm) | Nền `--core-calendar-selected-bg`, chữ `--core-calendar-selected-text` đậm `--core-typography-label-md-*` (hai đầu khoảng có, ô giữa dải không); vòng `--core-calendar-selected-border` — mã hôm nay không vẽ, *Cần chốt* 4. Khoảng: hai đầu nền đặc; giữa là dải `--core-calendar-range-bg`, chữ `--core-calendar-range-text`; `aria-selected="true"`. Chấm ngày lễ và gạch sự kiện trong ô đã chọn lấy màu `--core-calendar-selected-text` (ô khác giữ `holiday-marker`, `event-marker`) | Có |
| *hôm nay* (thêm) | Viền `--core-calendar-today-border`, chữ `--core-calendar-today-text`, `aria-current="date"`. **Ô vừa hôm nay vừa đã chọn:** viền hôm nay và nền đã chọn cùng tông chủ đạo nên viền không còn phân biệt ô này với ô đã chọn khác; kênh còn lại là `aria-current="date"` | Có |
| *ngày nghỉ, ngày lễ, sự kiện* (thêm) | Nền `--core-calendar-non-working-bg`; chữ `--core-calendar-holiday-text` kèm chấm `--core-calendar-holiday-marker`; gạch `--core-calendar-event-marker`. Mỗi loại có tên bằng chữ ở chú giải, `aria-label` và `title`. Trong ô đã chọn: xem dòng *đã chọn* | Có |
| *chỉ đọc* | Không áp dụng. Muốn lịch chỉ xem thì không cần component tương tác; muốn khoá thì dùng `disabled` | Không |

Đổi nền ô tức thì: không `transition`, không `transform`.

## Token dùng

Tầng component `--core-calendar-*`; mặc định theo [`../DESIGN.md`](../DESIGN.md) §6.5, không chép giá trị:

| Nhóm | Token (mặc định) |
| --- | --- |
| Ô | `--core-calendar-cell-size` → `--core-size-control-md`; `-cell-radius` → `--core-radius-control`; `-cell-text` → `--core-color-text-default`; `-cell-text-muted` → `--core-color-text-subtle`; `-cell-text-disabled` → `--core-color-text-disabled`; `-cell-bg-hover` → `--core-color-bg-surface-hover` |
| Chọn | `--core-calendar-selected-bg` → `--core-color-bg-primary`; `-selected-text` → `--core-color-text-on-primary`; `-selected-border` → `--core-color-border-selected` (*Cần chốt* 4); `-range-bg` → `--core-color-bg-selected`; `-range-text` → `--core-color-text-default` |
| Dấu hiệu | `--core-calendar-today-border` → `--core-color-border-selected`; `-today-text` → `--core-color-text-strong`; `-non-working-bg` → `--core-color-bg-subtle`; `-holiday-text` → `--core-color-text-danger`; `-holiday-marker` → `--core-color-icon-danger`; `-event-marker` → `--core-color-icon-info` |
| Chữ phụ | `--core-calendar-weekday-text` → `--core-color-text-subtle`; `-title-text` → `--core-color-text-strong`; `-legend-text` → `--core-color-text-subtle`; `-legend-height` → 4 × `--core-size-row-md` (số đo chính thức, người dùng chấp nhận 2026-11-16) |
| Ngữ nghĩa đọc thẳng | `--core-typography-{label-md,label-sm,body-md,caption}-size`/`-weight` · `--core-space-gap-{xs,sm,md}` · `--core-space-inset-sm` · `--core-border-width-default` · `--core-size-control-sm` · `--core-size-icon-{sm,md}` · `--core-focus-ring-{width,color}` |

Tương phản: các cặp của lịch chưa có ở [`../DESIGN.md`](../DESIGN.md) §12.6 — *Cần chốt* 6.

## Responsive

| Ngưỡng | Hành vi |
| --- | --- |
| Mọi điểm ngắt | Không có điểm ngắt riêng: lịch không truy vấn bề rộng. Lịch rộng bảy ô cộng cột số tuần, không co; nơi đặt (panel của `DatePicker`, một cột của trang) tự lo bề rộng. Panel của `DatePicker` ở màn hẹp vẫn rộng đúng bấy nhiêu — [`DatePicker.md`](./DatePicker.md) §Responsive |

## Accessibility

APG: [`datepicker-dialog`](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/examples/datepicker-dialog/), phần lưới ngày.

| Khoản | Yêu cầu |
| --- | --- |
| Lưới ngày | `<table role="grid">`, `aria-labelledby` = tiêu đề; chế độ `range` thêm `aria-multiselectable="true"`. Hàng tên thứ là `th scope="col"` có `abbr` đầy đủ ("Thứ Hai") |
| Lưới tháng, năm | Dựng bằng `div role="grid"` / `role="row"` / `role="gridcell"` — không có hàng tiêu đề cột nên tránh luật "ô bảng dữ liệu phải có tiêu đề" của axe; cùng hành vi phím |
| Ô ngày | `td` có `tabindex` (`0` cho ô đang active, `-1` cho ô khác), `aria-selected`, `aria-current="date"` cho hôm nay, `aria-disabled="true"` cho ô khoá. Tên ô là ngày đầy đủ: "Thứ Sáu, 6 tháng 11 năm 2026", nối thêm ", Ngày lễ: Quốc khánh", ", ngày bắt đầu", ", ngày kết thúc" khi có |
| Nút trước, sau | [`Button.md`](./Button.md) chỉ icon có `aria-label` ("Tháng trước", "Năm trước", "20 năm trước" theo mức xem); chạm biên thì `aria-disabled`, không `disabled` |
| Tiêu đề | Là nút; tên = chữ nhìn thấy + hành động ("Tháng 11 năm 2026, chọn tháng") — WCAG 2.5.3 |
| Thông báo | Đổi tháng hay năm bằng nút trước/sau/tiêu đề được `LiveAnnouncer` đọc (`polite`). Đổi bằng phím trong lưới thì tên ô mới đã chứa tháng, năm nên không đọc thêm |
| Focus ban đầu | `focusActiveCell()` đặt focus sau lần render kế tiếp; chọn ở mức tháng, năm chuyển mức và **giữ focus trong lưới** |
| Chú giải | `role="group"` có tên; mỗi loại có swatch `aria-hidden` kèm chữ |
| Không chỉ màu | Mọi dấu hiệu có hình dạng (vòng, chấm, gạch, nền) **và** chữ (chú giải, `aria-label`, `title`) |
| Chữ | Mọi chuỗi qua khoá dịch — bảng *Khoá i18n* |

**Bản đồ phím**

| Phím | Hành vi |
| --- | --- |
| `Tab` / `Shift+Tab` | Nút trước → tiêu đề → nút sau → **một** ô của lưới → nút "Hôm nay" |
| `←` `→` | Ngày trước, sau; qua ranh giới tháng thì lịch chuyển tháng. Mức tháng, năm: ô trước, sau |
| `↑` `↓` | Cùng thứ tuần trước, sau. Mức tháng: ±3 tháng; mức năm: ±4 năm |
| `Home` `End` | Thứ Hai, Chủ Nhật của tuần đang focus. Mức tháng, năm: đầu, cuối hàng |
| `PageUp` `PageDown` | Tháng trước, sau, giữ số ngày — tháng ngắn hơn thì về ngày cuối tháng (31/01 → 28/02). Mức tháng: ±1 năm; mức năm: ±20 năm |
| `Shift+PageUp` `Shift+PageDown` | Năm trước, sau (29/02 → 28/02) |
| `Enter` / `Space` | Mức ngày: chọn ngày (`range`: lần một đặt ngày đầu, lần hai hoàn tất). Mức tháng: vào mức ngày của tháng đó. Mức năm: vào mức tháng của năm đó |
| `Enter` / `Space` trên tiêu đề | Lên mức tháng → mức năm → về mức ngày |

Focus bị giữ trong `[min, max]`: phím đưa focus ra ngoài thì dừng ở biên. Ô bị `dateFilter` khoá vẫn nhận focus — khác Fiori (bỏ qua ô khoá rời rạc), theo thực hành APG cho ô lưới bị vô hiệu.

## API

Checklist ở [`../../wiki-core/fe/05-component-library.md`](../../wiki-core/fe/05-component-library.md) §6.1, luật F70 — đúng tám dòng:

| # | Mục | Có / không áp dụng | Tên input, output, slot, khoá dịch, token hoặc lý do |
| --- | --- | --- | --- |
| 1 | Bốn quy ước | Có | `input()`, `model()`, `output()` dạng hàm; không `ViewChild` để với vào con; tên trung tính nghiệp vụ (`specialDays`, không "ngày lễ công ty") |
| 2 | Điểm mở rộng | Không áp dụng | Lưới ngày không có phần nội dung do nơi dùng quyết; ngày đặc biệt vào qua `specialDays` (dữ liệu), không qua `ng-template` |
| 3 | `ControlValueAccessor` | Không áp dụng | `Calendar` là lịch hiển thị-chọn, không phải control form; `DatePicker` mới cài CVA |
| 4 | `input()`, `model()`, `output()` | Có | `value`, `range` là `model()`; `dateSelected`, `rangeSelected` là `output()` |
| 5 | Chuỗi ghi đè qua khoá dịch | Có | Bảng *Khoá i18n*; `texts` ghi đè từng thể hiện |
| 6 | Token tầng component | Có | Các token `--core-calendar-*` ở mục *Token dùng* |
| 7 | Harness | Không áp dụng | Mã không có harness; nợ — mục *Harness* |
| 8 | API công khai ổn định | Có | Đổi tên hay kiểu một input, output, kiểu `IsoDate`, `DateRange`, tên hàm ngày, hay khoá dịch là thay đổi phá vỡ: mục *Dự án phải làm gì* trong `CHANGELOG.md` ([`../../quy-uoc/repo-artifact.md`](../../quy-uoc/repo-artifact.md) §15.2) |

Selector `core-calendar` — lịch không cần ngữ nghĩa của một phần tử gốc nào nên không dùng selector thuộc tính. Lớp `CalendarComponent`, tệp `calendar/calendar.component.ts` ([`../../quy-uoc/fe-ui-conventions.md`](../../quy-uoc/fe-ui-conventions.md) §1.5). **Ngày luôn là chuỗi ISO `yyyy-MM-dd`** — ngày lịch, không giờ, không múi giờ, nên không có lỗi lệch ngày khi đổi múi giờ.

| Tên | Chiều | Kiểu | Mặc định | Ghi chú |
| --- | --- | --- | --- | --- |
| `mode` | `input` | `'single' \| 'range'` | `'single'` | Quên khai thì ra lịch chọn một ngày — sai theo hướng an toàn |
| `value` | `model` | `IsoDate \| null` | `null` | Ngày đã chọn, `mode = 'single'` |
| `range` | `model` | `DateRange \| null` | `null` | `{ start, end }`, `start ≤ end`, tính cả ngày cuối. `mode = 'range'` |
| `min` · `max` | `input` | `IsoDate \| null` | `null` | Ngày ngoài khoảng bị khoá; focus giữ trong khoảng |
| `dateFilter` | `input` | `((date: IsoDate) => boolean) \| null` | `null` | Trả `false` để khoá ngày rời rạc (ngày đã có đơn) |
| `specialDays` | `input` | `readonly CalendarSpecialDay[]` | `[]` | `{ date, kind: 'holiday' \| 'non-working' \| 'event', label }`. **Do nơi dùng truyền từ cấu hình lịch làm việc** — Core không viết cứng ngày lễ nào |
| `nonWorkingWeekdays` | `input` | `readonly number[]` | `[]` | `1` = Thứ Hai … `7` = Chủ Nhật; thứ nghỉ cố định, ví dụ `[6, 7]` |
| `today` | `input` | `IsoDate` | Ngày hôm nay theo giờ máy | Ghi đè để test, ví dụ cố định |
| `startAt` | `input` | `IsoDate \| null` | `null` | Tháng mở ra và ô focus ban đầu khi chưa chọn (ngày kết thúc mở ở tháng của ngày bắt đầu) |
| `showWeekNumbers` | `input` | `boolean` | `true` | Cột số tuần bên trái lưới ngày — *Cần chốt* 3. Mỗi ô số tuần là `role="rowheader"` gắn nhãn `chung.lich.tuan`, không nhận focus |
| `showToday` | `input` | `boolean` | `false` | Nút "Hôm nay": đưa lịch về hôm nay và focus vào đó, **không chọn** |
| `legend` | `input` | `boolean` | `true` | Bật khối chú giải giữ chỗ cố định; nội dung hiện khi tháng có ngày nghỉ hay đặc biệt |
| `disabled` | `input` | `boolean` | `false` | Khoá cả lịch; vẫn xem và đi focus được |
| `texts` | `input` | `Partial<CalendarTexts>` | `{}` | Ghi đè từng chuỗi cho **một** thể hiện; chuỗi vắng lấy từ khoá dịch |
| `dateSelected` | `output` | `IsoDate` | — | Mỗi lần người dùng chọn một ngày, cả hai chế độ, kể cả chọn lại ngày đang chọn |
| `rangeSelected` | `output` | `DateRange` | — | Khoảng vừa hoàn tất (ngày thứ hai được chọn). Ngày thứ hai trước ngày đầu thì tự đảo |
| `focusActiveCell()` | method | `() => void` | — | Đưa focus vào ô `tabindex="0"` — `DatePicker` gọi khi mở panel |

Kiểu cùng thư mục: `IsoDate` (= `string`), `DateRange` = `{ start: IsoDate; end: IsoDate }`, `CalendarMode`, `CalendarLevel`, `CalendarSpecialDay`, `CalendarSpecialKind`, `CalendarTexts`.

**D26.** `Calendar` không được vào gói khởi động: không import từ `app.config.ts`, `core/`, `platform/shell/`; không qua tệp barrel mà code khởi động import; màn dùng nó nằm ở route tải chậm hay sau `@defer`. Luật D26 ([`../../RULES-FE.md`](../../RULES-FE.md)) do review canh, chưa có cổng.

### Hàm ngày thuần

Xuất từ cùng thư mục, `DatePicker` dùng lại; tên theo mã (tiền tố `core`).

| Hàm | Làm gì |
| --- | --- |
| `coreParseDate(text)` (spec cũ: `parseDateInput`) | `{ value: IsoDate \| null }` hay `{ error: true }`. Nhận `d/M/yyyy`, `dd-MM-yyyy`, `dd.MM.yyyy`, `ddMMyyyy`, ISO `yyyy-MM-dd`; khoảng trắng quanh dấu phân cách bỏ qua. **Luôn ngày–tháng–năm, không bao giờ đoán `MM/dd`**; năm phải đủ bốn chữ số (không đoán thế kỷ cho `85`); ngày không tồn tại (`31/02/2026`) là lỗi; chuỗi rỗng là `{ value: null }` |
| `coreParseDateRange(text)` | Hai ngày như trên, phân cách bằng `–`, `—`, `-`, `~` hoặc "đến"; một ngày duy nhất = khoảng một ngày; ngày cuối trước ngày đầu thì tự đảo |
| `coreFormatDate(iso)` | `dd/MM/yyyy`. **Không** dùng `Intl` `dateStyle: 'short'` của `vi-VN` — ra `6/11/26` |
| `coreFormatDateRange(range)` | `dd/MM/yyyy – dd/MM/yyyy`, gạch en có khoảng trắng |
| `coreAddDays`, `coreAddMonths` | `addMonths` giữ số ngày, tháng ngắn hơn thì lùi về ngày cuối tháng |
| `coreCompareDate`, `coreIsoWeekday`, `coreTodayIso`, `coreClampDate`, `coreDaysInMonth`, `coreDateParts`, `coreIsoDate`, `coreOrderRange`, `coreRangeTokenAt` | Hàm phụ — chữ ký theo bản chụp, `rangeTokenAt` cho `DateRangePicker` biết con trỏ ở ngày đầu hay cuối |

### Khoá i18n

Khoá nằm dưới `chung.lich`. Không dùng `Intl` để sinh tên tháng, thứ (`vi` cho "tháng 11", thứ "Th 2"): mọi chuỗi đến từ khoá. Tuần bắt đầu **Thứ Hai** (ISO 8601), không lấy mặc định `en-US`. Lịch chỉ Gregorian.

| Khoá | Câu | Tham số |
| --- | --- | --- |
| `chung.lich.thuNgan.{t2…t7,cn}` | T2 T3 T4 T5 T6 T7 CN | — |
| `chung.lich.thuDai.{t2…t7,cn}` | Thứ Hai … Chủ Nhật | — |
| `chung.lich.thang.{1…12}` | Tháng 1 … Tháng 12 | — |
| `chung.lich.tieuDeNgay` · `tieuDeThang` · `tieuDeNam` | Tháng {{thang}} năm {{nam}} · Năm {{nam}} · {{tu}} – {{den}} | `thang`, `nam`, `tu`, `den` |
| `chung.lich.nhanNgay` · `nhanThang` | {{thu}}, {{ngay}} tháng {{thang}} năm {{nam}} · Tháng {{thang}} năm {{nam}} | như tên |
| `chung.lich.ngayDacBiet` | {{loai}}: {{ten}} | `loai`, `ten` — nối vào tên ô |
| `chung.lich.thangTruoc` · `thangSau` · `namTruoc` · `namSau` · `haiMuoiNamTruoc` · `haiMuoiNamSau` | Tháng trước · Tháng sau · Năm trước · Năm sau · 20 năm trước · 20 năm sau | — |
| `chung.lich.chonThang` · `chonNam` · `veLichNgay` | chọn tháng · chọn năm · về lịch ngày | — |
| `chung.lich.homNay` | Hôm nay | — |
| `chung.lich.tuan` | Tuần | — · nhãn của ô số tuần, nối với số tuần thành tên đọc lên (phiên chính chốt theo uỷ quyền 2026-11-11 — *Cần chốt* 12) |
| `chung.lich.ngayBatDau` · `ngayKetThuc` | ngày bắt đầu · ngày kết thúc | — |
| `chung.lich.chuGiai` · `ngayLe` · `ngayNghi` · `suKien` | Chú giải · Ngày lễ · Ngày nghỉ · Sự kiện | — |

Nhãn ngày đặc biệt do nơi dùng truyền **ngắn, danh từ**: "Quốc khánh", "Nghỉ bù Quốc khánh". Không viết "Ngày lễ Quốc khánh" — loại đã có ở chú giải.

### Harness

Không có harness ở mã — không tệp `*.harness.ts` dưới `src/FE/src/app/shared/components/calendar/` (đọc mã 2026-11-13). Nợ: `test-engineer` quyết cần harness hay ca đọc DOM trực tiếp.

## Danh sách hành vi của bản cũ

[ADR-0131](../../adr/0131-thay-primeng-bang-component-tu-so-huu-theo-nxt-design-go-primeng-trong-lo-dau-roi-thay-tai-cho-trong-shared-components.md) quyết định 17. **Không áp dụng:** cột *thay cho* của hàng `calendar` là `—`, không component cũ nào bị xoá, và dưới `src/FE/src/app/` không có mã, unit test hay nơi dùng nào của một lịch (đọc 2026-11-10, trước khi mã `Calendar` về: dưới `src/FE` chỉ có tên icon `calendar`; từ 2026-11-11 `Calendar` có mã). Mọi hành vi của [`DatePicker.md`](./DatePicker.md) cũ — gồm cách chọn ngày, định dạng `dd/mm/yyyy`, chặn khoảng ngược — đã phân loại ở bảng *Danh sách hành vi* của spec `DatePicker`.

## Ngoại lệ so với nguồn hình thức

Không có.

## Ổn định bố cục, hiệu năng

- **Bố cục:** mức ngày luôn 6 hàng × 7 cột, mức tháng và mức năm giữ tổng chiều cao bằng mức ngày, nên đổi tháng hay đổi mức xem không nhảy; chọn ngày, ngày hôm nay, ngày khoá không đổi cỡ ô (viền trong suốt giữ chỗ cho viền hôm nay). Khối chú giải và danh sách ngày đặc biệt của tháng giữ chỗ cố định `--core-calendar-legend-height` (mục *Kích thước*), nên không còn chỗ nào đổi chiều cao; số đo chờ `Cần chốt` 2. Trong `DatePicker` lịch nằm trên lớp nổi nên không đẩy trang.
- **Hiệu năng:** theo [ADR-0146](../../adr/0146-ngan-sach-hieu-nang-fe-co-trang-toi-da-100-dom-luoi-3000-do-cpu-4x-tren-may-dev-cam-backdrop-filter-bong-hai-lop.md): một tháng chỉ vài chục ô, xa mức DOM tối đa của lưới; rê chuột và focus đổi nền, bóng tức thì, không `transition`, không `transform`; không `backdrop-filter`, không bóng riêng trên ô.

## Do / Don't

- ✅ Truyền `specialDays` từ cấu hình lịch làm việc; nhãn ngắn, danh từ.
- ✅ Truyền `min`, `max`, `dateFilter` để khoá ngày không chọn được — ô vẫn nhận focus và đọc "không chọn được".
- ✅ Đặt `Calendar` thẳng trên trang chỉ khi chọn ngày là trọng tâm của màn.
- ✅ Giữ ngày là chuỗi `yyyy-MM-dd` từ giao diện tới hợp đồng.
- ❌ Không viết cứng ngày lễ vào Core.
- ❌ Không đặt lịch luôn hiện trong form nhiều trường — dùng [`DatePicker.md`](./DatePicker.md).
- ❌ Không dùng `Intl` để sinh tên tháng, thứ hay ngày hiển thị.
- ❌ Không để `MM/dd` xuất hiện ở bất kỳ locale nào.
- ❌ Không `import` `Calendar` từ code khởi động — D26.

## Cần chốt

| # | Câu hỏi | Ai trả lời được |
| --- | --- | --- |
| 1 | Hai tháng cạnh nhau cho khoảng vắt qua cuối tháng, chọn nhiều ngày rời, ngày đầu tuần cấu hình được. Không làm lúc này; thêm một input khi một nơi dùng cần | Dự án đầu tiên gặp nhu cầu |
| 2 | **Đã chốt (người dùng 2026-11-16):** danh sách ngày đặc biệt của tháng giữ chỗ cố định, không đổi chiều cao; `--core-calendar-legend-height` = 4 × `--core-size-row-md` là số đo chính thức (một hàng chú giải cộng vài dòng ngày đặc biệt; danh sách dài cuộn trong khối) | Đã trả lời |
| 3 | `showWeekNumbers` mặc định `true` từ thời nguồn Fiori; bản xem trước không có lịch. Giữ mặc định bật hay `false`. **Khuyến nghị: giữ `true`** — chức năng đã có và có ca ghim | Người dùng |
| 4 | Vòng `--core-calendar-selected-border` quanh ô đã chọn (chốt 2026-11-10 để ô đạt 3:1 ở theme tối theo số đo Horizon; mã hôm nay không vẽ). Số đo mới của nền `--core-color-bg-primary` trên panel `--core-color-bg-surface-raised` chưa có ở [`../DESIGN.md`](../DESIGN.md) §12.6. Giữ vòng hay bỏ token. **Khuyến nghị: tính cặp trước; đạt ≥ 3 thì bỏ vòng** | `design-expert` tính; người dùng quyết |
| 5 | Tên API: spec khai `texts`, mã có `labels`; spec khai lớp `CalendarComponent` ở `calendar.component.ts`, mã là `CoreCalendar` ở `src/calendar.ts`. ADR-0143 quyết định 12 giữ API đã duyệt — sửa mã theo spec hay spec theo mã | Người dùng, `frontend-expert` |
| 6 | Cặp tương phản của lịch chưa có ở [`../DESIGN.md`](../DESIGN.md) §12.6: chữ ngày lễ trên nền ngày nghỉ, dải khoảng, chữ ngày khoá, hover trên panel; ba chỗ từng chấp nhận theo số đo cũ (dải, ngày nghỉ, chữ ngày khoá) cần tính lại. Chưa quét axe sáng, tối | `design-expert` thêm cặp; `test-engineer` quét axe |
| 7 | Một màu một nghĩa (bảng dịch hàng 12, `color`): viền hôm nay, nền ngày đã chọn và gạch sự kiện `--core-color-icon-info` đều ra tông chủ đạo, vì màu `info` suy ra từ `--core-color-bg-primary`. Ô vừa hôm nay vừa đã chọn chỉ còn `aria-current` phân biệt (dòng *hôm nay*). Cùng câu hỏi với [`../DESIGN.md`](../DESIGN.md) §10 câu 5; chưa đề xuất riêng cho lịch **Còn mở thật 2026-11-16:** không có đề xuất riêng cho lịch; đi cùng [`../DESIGN.md`](../DESIGN.md) §10 câu 5, mà câu đó chỉ xử lý ô nhập `info` của `FormField`, không xử lý ô vừa hôm nay vừa đã chọn của lịch — hiện trạng giữ. | Người dùng, cùng lúc §10 câu 5 |

## Lịch sử quyết định

| Ngày | Giá trị cũ → giá trị mới | Vì sao |
| --- | --- | --- |
| 2026-11-11 | Hover ở tối: `--core-color-bg-surface-hover` → `--core-color-neutral-800`, trùng nền panel `bg.surface-raised` (1.00:1) → `--core-color-neutral-750`, chênh panel 1.18:1 (`Cần chốt` 8) | Người dùng chốt hướng *sáng hơn panel*; phiên chính chốt bậc nguyên thuỷ mới theo uỷ quyền chung vì không bậc có sẵn nào vừa sáng hơn panel vừa giữ chữ phụ, chữ liên kết ≥ 4.5:1 trên nền hover — số đo lúc đó ghi ở một câu §10 của `DESIGN.md` nay đã gỡ; tỉ lệ tương phản hiện hành ở `DESIGN.md` §12.6 |
| 2026-11-11 | Vòng ô đã chọn ở theme sáng chìm vào nền, để ngỏ hai hướng (`Cần chốt` 10) → giữ phương án A: không đổi token, dòng *đã chọn* ghi rõ vòng thấy ở tối, chìm ở sáng | Người dùng chốt theo khuyến nghị: chỗ hụt 3:1 duy nhất (tối, 2.95:1) đã được vòng lấp; ở sáng ô đặc đạt 5.14:1 trên panel bằng nền, nên vòng thứ hai chỉ để nhìn thấy là trang trí không có chức năng WCAG nào; NXT không vẽ vòng quanh ô đã chọn |
| 2026-11-11 | Hình ô ngày theo NXT → theo `ui5-calendar`; vòng focus vẽ trong; hover tức thì | Fiori (lô 0b) |
| 2026-11-11 | Bảng *Độ lệch so với NXT* → bảng *Ngoại lệ so với Fiori* | Thứ bậc Fiori → NXT (ADR-0139, ADR-0140) |
| 2026-11-11 | Mốc Fiori chỉ có `ui5-calendar` → thêm `sap.ui.unified.Calendar` sau khi gói vào bản ghim; cột số tuần chờ lô 0a | Gói `sap.ui.unified` 1.154.0 tải ngày 2026-11-11 |
| 2026-11-11 | Không có cột số tuần → `showWeekNumbers` mặc định `true`, hiện cột số tuần. Gỡ *Cần chốt* 11; *Cần chốt* 3 bỏ ý cột số tuần | Phiên chính chốt theo uỷ quyền: theo `sap.ui.unified.Calendar` 1.154 — OpenUI5 là bản ghim chính khi hai nguồn Fiori khác; ở điểm này `ui5-calendar` cũng hiện số tuần |
| 2026-11-12 | Bảng *có thật hôm nay*: "Chưa" cột số tuần → **Có**: `showWeekNumbers` mặc định `true`, hàng `rowheader` "Tuần n" ISO 8601, `CoreCalendarLabels.week` bắt buộc, khoá `chung.lich.tuan`; neo đổi theo mã sinh (`calendar/src/calendar.ts`, `date.ts`; hàm `core*`); harness không còn | Mã đã về (lô 2 Form 3B); phiên chính chốt theo uỷ quyền 2026-11-12; nhãn "Tuần" lệch bản dịch vi OpenUI5 ("Lịch tuần") vì sai nghĩa |
| 2026-11-13 | Hình ô ngày theo `ui5-calendar`, vòng focus vẽ trong, bảng *Ngoại lệ so với Fiori* (phông Plus Jakarta Sans) → hình theo token iOS đơn giản: focus là bóng `--core-focus-ring-*` quanh ô, đổi nền tức thì không `transition`, bảng *Ngoại lệ so với nguồn hình thức* ghi *Không có*; mặc định các token `--core-calendar-*` ghi ở mục *Token dùng*; bỏ các hàng *Cần chốt* đã chốt theo số đo Horizon | [ADR-0143](../../adr/0143-nguon-hinh-thuc-ios-don-gian-tu-dung-tren-token-va-cdk-bo-fiori-nxt-ha-co-tep-sinh-go-cong-cu-chep-mat-do-gon-menu-thu-hep.md) quyết định 5, 10, 11; số đo tương phản cũ tính trên bảng token Horizon, nay thuộc *Cần chốt* 6 |
| 2026-11-16 | Danh sách ngày đặc biệt của tháng đổi chiều cao theo tháng → khối chú giải giữ chỗ cố định `--core-calendar-legend-height`, cuộn trong khối | Người dùng chốt `Cần chốt` 2 (CLS = 0); số đo 4 × `--core-size-row-md` đã chấp nhận |
| 2026-11-16 | Dòng *Mốc nguồn* *tự dựng* → trang HIG `pickers`; thêm `Cần chốt` 7 về một màu hai nghĩa; bảng *Ngoại lệ* giữ *Không có* | Đọc `pickers` ngày 2026-11-16, kiểu đồ hoạ khớp lưới ngày; bảng dịch hàng 12; không đổi giá trị token; [ADR-0153](../../adr/0153-nguon-hinh-thuc-la-apple-hig-components-dich-sang-web-muc-macos-la-chuan-luat-web-giu-tren-hig-khong-vat-lieu-kinh-khong-tai-san-apple.md) quyết định 11, 12 |
