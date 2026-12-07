---
kind: luat
scope: core
verified: chua-doi-chieu
---

# DatePicker

🚧 **ĐÃ CHỐT — ĐANG THI CÔNG.** Mã `DatePicker` đã về ngày 2026-11-10 — hai component `core-date-picker`, `core-date-range-picker`, lớp nền chung và hàm kiểm lỗi; không có tệp cũ nào để thay ([ADR-0131](../../adr/0131-thay-primeng-bang-component-tu-so-huu-theo-nxt-design-go-primeng-trong-lo-dau-roi-thay-tai-cho-trong-shared-components.md) quyết định 10, pha 3, nhóm D lượt 3). **Hình thức trong mã đã viết lại theo hình đích** (`date-picker/src/date-picker.scss`, chuỗi `box-shadow: var(--core-elevation-pop);`), là tệp này, theo [ADR-0143](../../adr/0143-nguon-hinh-thuc-ios-don-gian-tu-dung-tren-token-va-cdk-bo-fiori-nxt-ha-co-tep-sinh-go-cong-cu-chep-mat-do-gon-menu-thu-hep.md). Chưa có người mở tệp này ra đối chiếu trọn với mã nên `verified:` giữ `chua-doi-chieu`; nhãn còn `🚧` vì nợ ở cột *Còn nợ → sẽ thành*.

**Hình đích (ADR-0143):** khung ô là khung của [`FormField.md`](./FormField.md); nút lịch icon `calendar` ở cuối ô; lịch mở trong lớp nổi bo `--core-radius-overlay`, bóng `--core-elevation-pop`, mở và đóng theo nhịp lớp nổi neo của [`../DESIGN.md`](../DESIGN.md) §7 (mức Rõ, [ADR-0173](../../adr/0173-nhanh-du-an-chuyen-dong-muc-ro-tran-350-ms-chieu-ra-theo-duong-dong-cua-cdk-chuyen-trang-view-transitions-goc-do-tren-gpu-vuot-ngan-sach-thi-giam-dung-cho.md), chỉ trên nhánh dự án), **không chiếm chỗ** trong trang; lưới ngày theo [`Calendar.md`](./Calendar.md). Định dạng ngày, giới hạn `min`/`max`, luật nhập tay giữ nguyên.

Đọc mã 2026-11-13, chỉ bằng đọc mã (không chạy ứng dụng). Neo bằng chuỗi tìm được trong tệp; thư mục `src/FE/src/app/shared/components/date-picker/`.

| Mục trong spec | Có thật hôm nay (đọc mã 2026-11-13) | Còn nợ → sẽ thành |
| --- | --- | --- |
| Lớp và selector | `src/FE/src/app/shared/components/date-picker/src/date-picker.ts`, chuỗi `selector: 'core-date-picker'`, chuỗi `selector: 'core-date-range-picker'`, chuỗi `export class CoreDatePicker`, chuỗi `export class CoreDateRangePicker` | Mục *API* còn tên `DatePickerComponent`, `DateRangePickerComponent` và input `texts`, `label`; mã có `labels` — *Cần chốt* 7 |
| Ô nhập, nút lịch | `date-picker/src/date-picker.ts`, chuỗi `coreInput`, chuỗi `autocomplete="off"`, chuỗi `spellcheck="false"`, chuỗi `aria-haspopup="dialog"`, chuỗi `<core-icon name="calendar" />`. Không có chuỗi `inputmode` trong tệp | Không còn nợ |
| Gõ tay, CVA, validator | `date-picker/src/date-picker.ts`, chuỗi `protected commit() {`, chuỗi `{ provide: NG_VALUE_ACCESSOR, useExisting: forwardRef(() => CoreDatePicker), multi: true },` | Không còn nợ |
| Panel | `date-picker/src/date-picker.ts`, chuỗi `flexibleConnectedTo(anchor)`, chuỗi `.withPush(true)`, chuỗi `scrollStrategies.reposition()`, chuỗi `ariaModal: true,`, chuỗi `backdropClass: 'cdk-overlay-transparent-backdrop',` | Không còn nợ |
| Lỗi validator | `date-picker/src/date-picker.ts`, chuỗi `return { coreDateMin: { min, actual: value } };`; khoá lỗi hôm nay `coreDateParse`, `coreDateMin`, `coreDateMax`, `coreDateFilter`; `src/FE/public/i18n/vi.json`, chuỗi `"VALIDATION_DATEMIN":` | Mục *Lỗi của validator* còn tên `dateInvalid`, `dateMin`… — đối chiếu ánh xạ khoá `core*` sang khoá dịch ở nơi dùng khi màn đầu tiên có trường ngày |
| Lối tắt khoảng | **Không có trong mã:** không chuỗi `preset` trong `date-picker/src/date-picker.ts` | *Cần chốt* 6 |
| Hình thức | `src/FE/src/app/shared/components/date-picker/src/date-picker.scss`, chuỗi `box-shadow: var(--core-elevation-pop);`; `date-picker/src/_token.scss`, chuỗi `$panel-radius: var(--core-date-picker-panel-radius, var(--core-radius-overlay));` | Chưa đối chiếu lại: không viền panel — *Cần chốt* 5 |
| Khung khi đứng ngoài `core-form-field` | `src/FE/src/app/shared/components/date-picker/src/date-picker.scss`, chuỗi `.core-date-picker:not(.core-form-field__control > .core-date-picker) {` | Cơ chế dùng lại khung: *Cần chốt* 1; chiều cao `sm` đứng riêng chưa đối chiếu lại với mã |
| Harness | **Không còn:** không tệp `*.harness.ts` dưới `src/FE/src/app/shared/components/date-picker/` | Nợ — `test-engineer` quyết cần hay không, `frontend-expert` dựng: mục *Harness* |
| Test | `date-picker/src/date-picker.spec.ts`, chuỗi `describe('CoreDatePicker'`, chuỗi `describe('CoreDateRangePicker'` | — |
| Nơi dùng | Chưa màn nào dùng ngoài trang trưng bày: chuỗi `<core-date-picker` ở `src/FE/src/app/platform/trung-bay/components/mau-date-picker/mau-date-picker.component.html` | Màn đầu tiên có trường ngày — spec màn |
| Ô `sm` cao đúng cỡ control (viết 2026-11-17; mục *Kích thước*) | Có (đọc mã 2026-11-17): `date-picker.scss`, chuỗi `--core-button-height-sm: min(` — nút lịch thu theo khung; sửa sau lần đo 2026-11-16 thấy ô `sm` cao hơn `--core-size-control-sm` hai lần viền | Chưa đo lại bằng trình duyệt — `test-engineer` |
| Chỉ đọc không nút lịch, không mở lịch (mục *Trạng thái*, dòng `readonly`) | Có (đọc mã 2026-11-17): `date-picker.ts`, chuỗi `protected readonly isReadonly = computed(() => this.readonly() || this.field?.readonly() === true);` — nút lịch (`@if (!isReadonly()) {`), `open()` và `PageUp`/`PageDown` đều theo nó, nên `readonly` của `core-form-field` bao quanh cũng tính; khung theo hình chỉ đọc chung của `FormField` (`form-field/src/_form-field-khung.scss`). Ca `date-picker/src/date-picker.hinh-thuc.spec.ts` (ngày đơn, khoảng, đứng riêng) | Không còn nợ |
| Một chỉ báo focus (viết 2026-11-17; mục *Trạng thái*, dòng `focus-visible`) | Có (đọc mã 2026-11-17): `form-field/src/_form-field-khung.scss`, chuỗi `&:focus-within:where(:not(:has(.core-date-picker__trigger:focus))) {` — khung bỏ vòng khi focus ở nút lịch (cả trong `core-form-field` lẫn đứng riêng), nút tự vẽ vòng theo `Button`; focus ở ô gõ: `date-picker.hinh-thuc.spec.ts`; Tab thật sang nút lịch: `src/FE/e2e/trung-bay/chi-bao-focus.spec.ts`, ca `DatePicker trong FormField: focus ở ô gõ thì khung vẽ quầng; Tab sang nút lịch thì khung về nghỉ, chỉ nút vẽ vòng` và `DatePicker đứng riêng: focus ở ô gõ thì khung vẽ quầng; Tab sang nút lịch thì khung về nghỉ` | Không còn nợ |
| Khung ô và ô ngày trong panel trên lớp nổi (theme tối; viết 2026-11-17) | Có (đọc mã 2026-11-17): khung ô — `form-field/src/_form-field-khung.scss`, chuỗi `:where(.cdk-overlay-container) & {` đọc `--core-color-bg-input-raised` (nghỉ và rê); ô ngày trong panel — `calendar/src/calendar.scss`, chuỗi `:where(.cdk-overlay-container) .core-calendar__cell:hover` đọc `--core-color-bg-surface-raised-hover`. Ca `date-picker.hinh-thuc.spec.ts`, `calendar.hinh-thuc.spec.ts`; rê thật: `src/FE/e2e/trung-bay/re-chuot-hinh-thuc.spec.ts`, ca `FormField trong lớp nổi: rê khung ô vẫn đọc bg-input-raised` và `Calendar trong lớp nổi: ô rê đọc bg-surface-raised-hover` | Không còn nợ |
| Chuyển động (🚧 đã chốt 2026-11-26, đang thi công — ADR-0173) | Panel mở, đóng tức thì: `date-picker/src/date-picker.scss` không có quy tắc `animation` hay `transition` (đọc mã 2026-11-26). Panel mở qua CDK Dialog: `date-picker/src/date-picker.ts`, chuỗi `private readonly dialog = inject(Dialog);` | Panel `.core-date-picker__panel` theo [`../DESIGN.md`](../DESIGN.md) §7 *Lớp nổi neo*; chiều ra giữ bằng cùng một điểm chặn đóng của hộp thoại trong Core, không logic chờ riêng (ADR-0173 qđ 4 mục 2); lớp che trong suốt không chuyển động — `frontend-expert` |

**Nền:** tự dựng, không thư viện UI. Ô nhập là `input[coreInput]` của [`FormField.md`](./FormField.md); lịch là [`Calendar.md`](./Calendar.md); panel là một hộp thoại không nền, neo dưới ô, dựng trên `@angular/cdk/dialog` và `@angular/cdk/overlay` (gói CDK đã có) — bẫy focus, trả focus, lật lên khi thiếu chỗ do CDK giải. Nút mở lịch là [`Button.md`](./Button.md) chỉ icon. Lý do **không** dùng `<input type="date">` gốc: định dạng theo locale trình duyệt (có thể ra `11/06/2026`), không gõ được `ddMMyyyy`, lịch không có ngày lễ. Thư mục: `src/FE/src/app/shared/components/date-picker/`. **D26:** nằm ở nhánh tải chậm, không mang từ vựng ngành — [ADR-0019](../../adr/0019-ba-component-nang-thuoc-core.md) ràng buộc 2, 3; mục *API dự kiến*, đoạn D26.

**Mốc nguồn:** HIG `pickers` (đọc 2026-11-16); giá trị: tự dựng, bản xem trước không có mẫu; token: nhóm `--core-date-picker-*`.

---

## Mục đích

Nhập một ngày hay một khoảng ngày nhanh bằng bàn phím hoặc chọn trên lịch, luôn hiện `dd/mm/yyyy` và lưu thành chuỗi ISO — không bao giờ hiểu nhầm ngày với tháng.

## Khi nào dùng / khi nào KHÔNG dùng

| Dùng | Không dùng |
| --- | --- |
| `DatePickerComponent`: một mốc ngày — ngày sinh, ngày ký, ngày hiệu lực, ngày vào làm | 🛑 Hai mốc của **một** khoảng → `DateRangePickerComponent` |
| `DateRangePickerComponent`: hai mốc của một khoảng — kỳ nghỉ, đợt công tác, kỳ chấm công, lọc danh sách theo kỳ | 🛑 Hai mốc có luật riêng từng mốc, cần nhãn riêng ("Ngày ký", "Ngày hiệu lực") → hai `DatePickerComponent`, ô "đến" có `min` = ô "từ" |
| Ô ngày trong form, dialog, panel [`Filter.md`](./Filter.md) | 🛑 Lịch luôn hiện trên trang, chọn ngày là việc chính → [`Calendar.md`](./Calendar.md) |
| | 🛑 Ô nhập chữ, số, danh sách → [`FormField.md`](./FormField.md). 🛑 Chọn tháng hay năm đơn thuần → `select[coreInput]` của `FormField` (kiểu tháng `MM/yyyy`, năm `yyyy` — NXT còn mở) |
| | 🛑 Hiển thị ngày chỉ đọc ở trang chi tiết → mô tả giá trị (`Descriptions`, `Format`), không dùng picker `readonly` |
| | 🛑 Giờ, ngày kèm giờ — chưa có component; tạm dùng hai trường |

**Tầng lồng nhau** ([`../COMPONENTS.md`](../COMPONENTS.md) §2.4): tầng 1 (control). Nó **lồng** `Calendar` (cùng tầng) và `Button`, và đứng **trong** [`FormField.md`](./FormField.md) (tầng 2) — luật chống lồng chỉ cấm tầng thấp chứa tầng cao; `FormField` là khung, `DatePicker` là control đứng trong khung theo [`FormField.md`](./FormField.md) *Khi nào dùng*. Panel là lớp nổi tầng 5.

## Biến thể

Hai component, một thư mục — chép đúng cách NXT chia, thay cho một component có `mode` của spec cũ:

| Component | Selector | Giá trị | Dùng khi |
| --- | --- | --- | --- |
| `DatePickerComponent` | `core-date-picker` | `IsoDate \| null` | Một mốc ngày |
| `DateRangePickerComponent` | `core-date-range-picker` | `DateRange \| null` | Một khoảng ngày — một trường, một giá trị `{ start, end }`; **bao gồm cả ngày cuối** |

Cả hai đứng bên trong `core-form-field` (nhãn, gợi ý, lỗi, dấu bắt buộc, viền, focus do `FormField` vẽ) và cài `ControlValueAccessor` lẫn `Validator`.

Mục macOS của `pickers` nêu hai kiểu chọn ngày — văn bản khi chỗ hẹp và người dùng biết ngày cần nhập, đồ hoạ khi cần xem lịch hay chọn khoảng. Hai component ghép cả hai: ô gõ cộng lịch đồ hoạ mở ngay dưới ô trong một lớp nổi, đúng ý "hiện chỗ người dùng đang sửa, không chuyển sang view khác" của trang đó.

### Bốn luật riêng — áp cho cả hai

1. 🛑 **Định dạng là `dd/mm/yyyy`, không thương lượng.** Hiện `mm/dd` ở bất cứ đâu là tạo lỗi nhập liệu im lặng: không sai cú pháp, chỉ sai ngày. Phép phân tích **luôn ngày–tháng–năm**, không bao giờ đoán `MM/dd`.
2. **Giá trị lưu là ISO `yyyy-MM-dd`**, tách khỏi cách hiển thị — ngày lịch, không giờ, không múi giờ.
3. **Gõ tay phải chấp nhận được:** `06112026`, `6/11/2026`, `06-11-2026` đều được; không ép mở lịch mới chọn được. Giá trị **xác nhận khi rời ô**, bấm `Enter`, mở lịch hay dùng `PageUp`/`PageDown` — gõ không đổi giá trị ngay.
4. **Chữ gõ sai không bị nuốt:** giá trị thành `null`, ô **giữ nguyên chữ** để người dùng sửa, và validator gắn lỗi `dateInvalid`.

Trạng thái "khoảng đã chọn bị khoá sửa" vì lý do nghiệp vụ **không** phải trạng thái của ô: ô vẫn hợp lệ, trang cảnh báo bằng [`Alert.md`](./Alert.md) vai `warning`.

## Kích thước

Theo `size` của `core-form-field` — `sm` (`--core-size-control-sm`) hay `md` (`--core-size-control-md`); nút lịch là `Button` chỉ icon cỡ `sm`. Ô `sm` — đứng riêng hay trong `core-form-field` — cao **đúng** `--core-size-control-sm`, như `form-field` cỡ `sm`: nút lịch và ô gõ bên trong cao tối đa chiều cao khung trừ hai lần `--core-border-width-default`, không nâng khung (bảng dịch hàng 2, 40 — ô cạnh nhau cùng cỡ). Không có cỡ `lg` — *Danh sách hành vi*, hàng 19. Bề rộng ô do bố cục của nơi đặt quyết: `dd/mm/yyyy` (mười ký tự) luôn vừa; ô khoảng cần chỗ cho chuỗi dài hơn gấp đôi nên đặt ở cột rộng. Panel không có cỡ: rộng đúng bảy ô lịch cộng cột số tuần.

## Trạng thái

| Trạng thái | Xử lý | Áp dụng |
| --- | --- | --- |
| `default` | Ô như `default` của [`FormField.md`](./FormField.md), placeholder `dd/mm/yyyy` (khoảng: `dd/mm/yyyy – dd/mm/yyyy`) — mẫu định dạng, không phải ngày mẫu. Nút lịch cuối ô, icon `calendar` màu `--core-date-picker-trigger-icon`. Panel (lớp nổi): nền `--core-date-picker-panel-bg`, bo `--core-date-picker-panel-radius`, bóng `--core-elevation-pop`, đệm `--core-space-inset-md`; ngày trong lưới theo [`Calendar.md`](./Calendar.md) | Có |
| `hover` | Ô: theo `FormField`, đổi **tức thì**. Nút lịch: theo `Button` — nền ghost; nút nằm trong khung ô nên chỉ đổi màu, không nổi, không bóng ([`../DESIGN.md`](../DESIGN.md) §7 hàng *Nút trang; nút nằm trong khung ô nhập*, người dùng chốt 2026-11-26). Ngày trong lưới: theo `Calendar`, tức thì. **Bọc trong `@media (hover: hover)`** | Có |
| `focus-visible` | **Một chỉ báo focus một lúc** (bảng dịch hàng 28): focus ở ô gõ thì khung vẽ khung focus của `FormField` — nền, viền, quầng nhạt; focus ở nút lịch (kể cả khi `Esc` trả focus về nút) thì **chỉ** nút vẽ vòng focus theo `Button`, khung giữ hình nghỉ — không hai vòng lồng nhau. Ngày trong lưới: theo `Calendar` | Có |
| `active` | Ô: không áp dụng — cùng lý do với `FormField`. Nút lịch: nền `--core-date-picker-trigger-bg-open` và viền `--core-date-picker-trigger-border-open` suốt lúc panel mở (`aria-expanded="true"`) — *Cần chốt* 4 | Có (nút) |
| `disabled` | `disabled` native trên ô; nút lịch `aria-disabled`; không mở được panel. Cả control mờ `--core-opacity-disabled`. Ngày bị khoá trong lưới: theo `Calendar` — vẫn nhận focus | Có |
| `loading` | Không áp dụng. Giá trị đồng bộ, lịch tính tại chỗ | Không |
| `error` | Nơi dùng truyền chuỗi lỗi cho `error` của `core-form-field` (từ `fieldErrorText`): viền, icon, dòng chân, `aria-invalid`, `aria-describedby` do `FormField` vẽ. Picker **không tự vẽ lỗi** — chỉ gắn lỗi lên control: `dateInvalid`, `dateMin`, `dateMax`, `dateFilter` — mục *Lỗi của validator* | Có |
| `empty` | Ô trống là bình thường; placeholder đã xử lý. Mở panel khi trống: focus vào `startAt`, không có thì hôm nay | Có |
| `readonly` (thêm) | Hình chỉ đọc chung của control nhập — nền trong suốt, viền nét đứt ([`FormField.md`](./FormField.md), dòng `readonly`; người dùng chốt 2026-11-17). Ô focus và sao chép được; **không** có nút lịch trong DOM — kể cả `readonly` nhận từ `FormField` bao quanh; **không** mở lịch bằng đường nào (bấm ô, phím); `PageUp`/`PageDown` không đổi giá trị | Có |
| *đang mở* (thêm) | `aria-expanded="true"` trên nút; panel hiện, nút nền `--core-date-picker-trigger-bg-open` và viền `--core-date-picker-trigger-border-open` | Có |

**Đứng ngoài `core-form-field` — ô lọc, ô trên thanh công cụ.** Ô có khung ô, và khung đó **là khung của `FormField`**: mọi trạng thái của khung (`default`, `hover`, `focus-visible`, `readonly`, `disabled`) đọc ở [`FormField.md`](./FormField.md) mục *Trạng thái* và đoạn *Khung ô dùng chung*; spec này không tả lại (người dùng chốt 2026-11-11). `error` không áp cho khung: không có field thì không có chuỗi `error`, nơi dùng đặt lỗi cạnh ô. Cơ chế dùng lại khung: *Cần chốt* 1. Đứng trong `core-form-field` thì khung là của field và picker không vẽ gì thêm.

**Mở và đóng panel:** nhịp theo bộ chung của lớp nổi neo — [`../DESIGN.md`](../DESIGN.md) §7 *Lớp nổi neo*; spec này không đặt số riêng và không khai khối đè riêng cho `DatePicker`.

## Token dùng

Tầng component `--core-date-picker-*`; mặc định theo [`../DESIGN.md`](../DESIGN.md) §6.5, không chép giá trị; màu ô lịch trong panel lấy từ nhóm `--core-calendar-*` của [`Calendar.md`](./Calendar.md):

| Nhóm | Token (mặc định) |
| --- | --- |
| Panel | `--core-date-picker-panel-bg` → `--core-color-bg-surface-raised`; `--core-date-picker-panel-radius` → `--core-radius-overlay`; bóng `--core-elevation-pop` |
| Nút lịch | `--core-date-picker-trigger-icon` → `--core-color-icon-subtle`; `--core-date-picker-trigger-bg-open` → `--core-color-bg-selected`; `--core-date-picker-trigger-border-open` → `--core-color-border-selected` |
| Ngữ nghĩa đọc thẳng | `--core-space-gap-{xs,sm}` · `--core-space-inset-{sm,md}` · `--core-border-width-default` · `--core-opacity-disabled` |
| Khung khi đứng một mình | Khung của `FormField` — token `--core-form-field-control-*` ở [`FormField.md`](./FormField.md) mục *Token dùng*; picker không khai token khung riêng và không viết `var(--core-form-field-…)` nào |

## Responsive

| Ngưỡng | Hành vi |
| --- | --- |
| Mọi điểm ngắt | Ô theo cột của `FormField`; panel neo vào khung ô và **đẩy vào trong màn hình** (`withPush`), lật lên khi thiếu chỗ dưới. Lịch là lớp nổi, không chiếm chỗ trong trang. Màn rất hẹp vẫn là một popover rộng bảy ô lịch cộng cột số tuần |
| < `$bp-sm` | Không thành tấm dính đáy như `Dialog` — NXT chưa làm; hộp thoại/bottom sheet toàn màn cho màn hẹp là việc còn mở của NXT — *Danh sách hành vi*, hàng 16 |

## Accessibility

APG: [`datepicker-dialog`](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/examples/datepicker-dialog/) — nút mở một hộp thoại chứa lưới ngày.

| Khoản | Yêu cầu |
| --- | --- |
| Ô nhập | `input[coreInput]` `type="text"`, **không** `inputmode` — theo Fiori (`DatePickerRenderer.js`, `InputBaseRenderer.js` của bản ghim không có chuỗi `inputmode`), `autocomplete="off"`; `id`, `aria-describedby`, `aria-invalid`, `aria-required` do `FormField` và `coreInput` đặt — picker lấy field bằng `inject(FormFieldComponent, { optional: true })` ([`FormField.md`](./FormField.md) mục *Control ghép*) |
| Nút lịch | `<button type="button">` thật; tên **"Chọn ngày, <nhãn trường>"** ("Chọn ngày, Ngày sinh") để phân biệt khi form có nhiều trường ngày; `aria-haspopup="dialog"`, `aria-expanded`. Ẩn khi `readonly` |
| Panel | `role="dialog"`, `aria-modal="true"`, `aria-label` "Chọn ngày" hay "Chọn khoảng ngày"; focus ban đầu là ô `tabindex="0"` của lưới; đóng thì CDK trả focus về phần tử đã mở (nút hay ô) |
| Lưới ngày | Theo [`Calendar.md`](./Calendar.md) §Accessibility |
| Mở bằng chuột từ nút | Cũng xác nhận chữ đang gõ (sự kiện `blur` xảy ra trước) |
| Lỗi | `aria-invalid="true"` chỉ khi `FormField` có chuỗi lỗi; dòng lỗi mang `role="alert"` do `FormField` vẽ |
| Định dạng | `dd/mm/yyyy` ở placeholder và đọc lên; giá trị đọc lên là ngày đầy đủ, không phải chuỗi số |
| Chữ | Tên nút, tên panel, "Hôm nay", năm lối tắt mặc định qua khoá dịch — bảng *Khoá i18n* |

**Bản đồ phím**

| Phím | Nơi | Hành vi |
| --- | --- | --- |
| `Tab` | ô → nút | Ô nhập, rồi nút lịch; panel vẫn đóng. Gõ xong `Tab` đi tiếp mà không phải qua lịch |
| `Alt+↓` | ô nhập | Xác nhận chữ đang gõ, mở lịch, focus vào ngày đã chọn (trống: `startAt`, không có thì hôm nay) |
| `Enter` / `Space` | nút | Mở lịch như trên |
| `Enter` | ô nhập | Xác nhận chữ đang gõ — **không chặn** gửi form |
| `PageUp` / `PageDown` | ô nhập | +1 / −1 ngày (ô trống: bắt đầu từ hôm nay); bỏ qua ngày bị `dateFilter` khoá, dừng ở `min`/`max`. Khoảng: đổi ngày ở phía con trỏ (đầu hay cuối) |
| `Shift+PageUp` / `Shift+PageDown` | ô nhập | +1 / −1 tháng (31/01 → 28/02) |
| `Esc` | ô nhập | Có chữ gõ dở: trả ô về giá trị đã xác nhận, **không lan ra** drawer/dialog cha. Không có: để sự kiện lan (drawer đóng như thường) |
| Phím lưới | lịch | Theo `Calendar`: mũi tên, `Home`/`End`, `PageUp`/`PageDown` tháng, `Shift+PageUp`/`Shift+PageDown` năm |
| `Enter` / `Space` | lịch | Chọn ngày → điền ô, đóng, focus về nơi đã mở. Khoảng: lần một đặt ngày đầu, lần hai hoàn tất và đóng |
| `Tab` / `Shift+Tab` | panel | Đi vòng trong panel (bẫy focus) |
| `Esc` / `Alt+↑` | panel | Đóng, **không** đổi giá trị (khoảng: bỏ ngày đầu đang chọn dở), trả focus |
| Bấm ra ngoài | panel | Đóng, không đổi giá trị |

`PageUp` tăng ngày trong **ô nhập** (như spinbutton), còn trong **lưới** `PageUp` lùi về tháng trước (như APG grid): hai quy ước của hai vai trò khác nhau, cố ý.

## API

Checklist ở [`../../wiki-core/fe/05-component-library.md`](../../wiki-core/fe/05-component-library.md) §6.1, luật F70 — đúng tám dòng:

| # | Mục | Có / không áp dụng | Tên input, output, slot, khoá dịch, token hoặc lý do |
| --- | --- | --- | --- |
| 1 | Bốn quy ước | Có | `input()`, `model()`, `output()` dạng hàm; không `ViewChild` để với vào con; tên trung tính nghiệp vụ; không `input.required` — mọi input có mặc định an toàn |
| 2 | Điểm mở rộng | Không áp dụng | Panel là lưới ngày, không có phần nội dung do nơi dùng quyết; lối tắt và ngày đặc biệt vào bằng dữ liệu (`presets`, `specialDays`) |
| 3 | `ControlValueAccessor` | Có | Cả hai component, kèm `Validator` |
| 4 | `input()`, `model()`, `output()` | Có | `value` là `model()`; không `output()` riêng — `valueChange` có sẵn từ `model()` |
| 5 | Chuỗi ghi đè qua khoá dịch | Có | Bảng *Khoá i18n*; `texts` ghi đè một thể hiện |
| 6 | Token tầng component | Có | Các token `--core-date-picker-*` ở mục *Token dùng* |
| 7 | Harness | Không áp dụng | Mã không có harness; nợ — mục *Harness* |
| 8 | API công khai ổn định | Có | Đổi tên hay kiểu một input, khoá lỗi `date*`, kiểu `IsoDate`/`DateRange`, hay khoá dịch là thay đổi phá vỡ: mục *Dự án phải làm gì* trong `CHANGELOG.md` ([`../../quy-uoc/repo-artifact.md`](../../quy-uoc/repo-artifact.md) §15.2) |

Hai component cùng thư mục, mỗi cái có tệp riêng ([`../../quy-uoc/fe-ui-conventions.md`](../../quy-uoc/fe-ui-conventions.md) §1.5): `DatePickerComponent` — `date-picker/date-picker.component.ts`; `DateRangePickerComponent` — `date-picker/date-range-picker.component.ts`. Kiểu `IsoDate`, `DateRange` **xuất từ** [`Calendar.md`](./Calendar.md) để một form chỉ cần một import. Cả hai cài `ControlValueAccessor` (đăng ký `NG_VALUE_ACCESSOR`) và `Validator` (`NG_VALIDATORS`): gắn bằng `[formControl]`, `formControlName` hay `[(value)]`.

| Tên | Chiều | Kiểu | Mặc định | Ghi chú |
| --- | --- | --- | --- | --- |
| `value` | `model` | `IsoDate \| null` · `DateRange \| null` | `null` | Giá trị đã xác nhận. Dùng cho ô ngoài form (ô lọc); trong form thì đi qua control |
| `min` · `max` | `input` | `IsoDate \| null` | `null` | Chặn trên lịch; gõ ngoài khoảng → lỗi `dateMin`, `dateMax`. Khoảng: kiểm ngày đầu với `min`, ngày cuối với `max` |
| `dateFilter` | `input` | `((date: IsoDate) => boolean) \| null` | `null` | Khoá ngày rời rạc; khoảng: kiểm hai đầu |
| `specialDays` · `nonWorkingWeekdays` | `input` | như `Calendar` | `[]` | Ngày lễ, ngày nghỉ hiện trên lịch — nơi dùng truyền, Core không viết cứng |
| `startAt` | `input` | `IsoDate \| null` | `null` | Tháng mở ra khi ô trống (ô "đến" mở ở tháng của ô "từ") |
| `today` | `input` | `IsoDate` | Ngày hôm nay | Cố định cho test |
| `todayButton` | `input` | `boolean` | `false` | Nút "Hôm nay" trong panel: chọn hôm nay rồi đóng; khoá nếu hôm nay không chọn được |
| `disabled` | `input` | `boolean` | `false` | Cùng với trạng thái `disabled` của control: gắn control thì vô hiệu hoá đến qua `setDisabledState` |
| `readonly` | `input` | `boolean` | `false` | Ô chỉ đọc, ẩn nút lịch. Nhận `readonly` của `FormField` khi đứng trong khung |
| `label` | `input` | `string \| null` | `null` | Tên truy cập của ô và nút lịch khi **đứng ngoài** `core-form-field` — trong khung thì tên lấy từ nhãn của field. Không có field và không có `label` thì ô không có tên: nơi dùng phải truyền |
| `placeholder` | `input` | `string \| null` | `null` | `null` = chữ mặc định `dd/mm/yyyy`. Là mẫu định dạng, không phải ngày mẫu |
| `presets` | `input` | `readonly DateRangePreset[]` | `[]` | **Chỉ `DateRangePickerComponent`; thêm so với NXT.** Lối tắt hiện thành hàng nút phía trên lịch — mục *Lối tắt của khoảng* |
| `texts` | `input` | `Partial<DatePickerTexts>` | `{}` | Ghi đè từng chuỗi cho **một** thể hiện; chuỗi vắng lấy từ khoá dịch. `calendar` lồng `Partial<CalendarTexts>` |
| `parseError` | readonly `signal` | `string \| null` | `null` | Chữ người dùng gõ mà không đọc được — để hiện lỗi khi **không** dùng forms |
| `open()` · `close()` · `focus()` | method | `() => void` | — | Mở, đóng panel; đưa focus vào ô |

`DateRangePreset` = `{ key: string; label: string; start: IsoDate; end: IsoDate }` — `label` là câu đã dịch. Core khai **bộ mặc định độc lập nghiệp vụ** bằng hàm `defaultDateRangePresets(today)`: hôm nay · 7 ngày qua · tháng này · quý này · năm nay; nơi dùng truyền vào `presets` nếu muốn, vì mặc định là `[]`. Lối tắt mang nghĩa nghiệp vụ ("kỳ lương", "quý tài chính") sống ở `spec/<feature>/ui-spec.md` và được truyền vào — [`../CLAUDE.md`](../CLAUDE.md) §1.

**Lỗi của validator** — khoá trong `control.errors`, dịch bằng `loi.CORE.CLIENT.VALIDATION_<KHOÁ VIẾT HOA>` ([`../../quy-uoc/fe-ui-conventions.md`](../../quy-uoc/fe-ui-conventions.md) §6.5; tham số dịch là chính object lỗi):

| Khoá | Khi nào | Dữ liệu | Khoá dịch · câu |
| --- | --- | --- | --- |
| `dateInvalid` | Chữ gõ không đọc được thành ngày — gồm `31/02/2026`, năm hai chữ số, `MM/dd` | `{ text }` | `VALIDATION_DATEINVALID` · Chưa đọc được ngày “{{text}}”. Nhập theo dạng dd/mm/yyyy, ví dụ 06/11/2026. |
| `dateMin` | Ngày (khoảng: ngày đầu) trước `min` | `{ min, minText, actual, actualText }` | `VALIDATION_DATEMIN` · Ngày phải từ {{minText}} trở đi. |
| `dateMax` | Ngày (khoảng: ngày cuối) sau `max` | `{ max, maxText, actual, actualText }` | `VALIDATION_DATEMAX` · Ngày không được sau {{maxText}}. |
| `dateFilter` | `dateFilter` trả `false` | `{ actual, actualText }` | `VALIDATION_DATEFILTER` · Ngày này không chọn được. |

`…Text` là ngày đã định dạng `dd/mm/yyyy` — câu lỗi không được hiện ISO. Lỗi **không nói** "Ngày không hợp lệ" trơ trụi: luôn nói cách sửa hay giới hạn. Câu mới, nhãn trường (nếu cần) do nơi dùng ghép bên cạnh.

**Form.** Giá trị đi qua form control là `IsoDate` (hay `DateRange`), **không** `Date`, không chuỗi đã định dạng. Gõ không thành ngày: giá trị `null`, `invalid` khác `pristine`/ô trống nên `fieldErrorText` phân biệt "chưa nhập" với "nhập sai". Viền lỗi và `aria-invalid` suy từ chuỗi `error` của `FormField`, không từ control — [`FormField.md`](./FormField.md) mục *Nối lỗi BE*. Component **dumb**: không biết kỳ nghiệp vụ.

**D26.** Không import từ `app.config.ts`, `core/`, `platform/shell/`; không qua barrel mà code khởi động import; màn có ô ngày nằm ở route tải chậm hay dùng `@defer`. [`Filter.md`](./Filter.md) chiếu nội dung nên không kéo `DatePicker` vào mọi màn danh sách. Luật D26 ([`../../RULES-FE.md`](../../RULES-FE.md)) do review canh, chưa có cổng.

### Khoá i18n

Khoá nằm dưới `chung.chonNgay`; tên tháng, thứ, nút lịch lấy từ `chung.lich` của `Calendar`.

| Khoá | Câu | Dùng ở |
| --- | --- | --- |
| `chung.chonNgay.nutMoNgay` | Chọn ngày | Tên nút lịch của ô một ngày. Tên đầy đủ nối nhãn trường: "Chọn ngày, {{nhan}}" |
| `chung.chonNgay.nutMoKhoang` | Chọn khoảng ngày | Tên nút lịch của ô khoảng |
| `chung.chonNgay.hopThoaiNgay` · `hopThoaiKhoang` | Chọn ngày · Chọn khoảng ngày | `aria-label` panel |
| `chung.chonNgay.nutNhanTruong` | {{ten}}, {{nhan}} | Ghép tên nút với nhãn trường |
| `chung.chonNgay.goiYNgay` · `goiYKhoang` | dd/mm/yyyy · dd/mm/yyyy – dd/mm/yyyy | Placeholder mặc định |
| `chung.chonNgay.homNay` | Hôm nay | Nút `todayButton` |
| `chung.chonNgay.loiTat.{homNay,bayNgayQua,thangNay,quyNay,namNay}` | Hôm nay · 7 ngày qua · Tháng này · Quý này · Năm nay | Bộ lối tắt mặc định |
| `loi.CORE.CLIENT.VALIDATION_DATEINVALID` · `…DATEMIN` · `…DATEMAX` · `…DATEFILTER` | Bảng *Lỗi của validator* | Câu lỗi |

Bốn khoá `VALIDATION_DATE*` đã có dòng trong danh mục mã `CORE.CLIENT.*` ở [`../../quy-uoc/be-cqrs-handler.md`](../../quy-uoc/be-cqrs-handler.md) §7.4 — *Cần chốt* 3. Khoá dịch của chúng do lượt dựng `DatePicker` thêm vào tệp dịch; BE không mang mã `CLIENT`.

### Harness

**Không có harness ở mã** — không tệp `*.harness.ts` dưới `src/FE/src/app/shared/components/date-picker/` (đọc mã 2026-11-13); entry point NXT không mang harness.

**Nợ — `test-engineer` quyết cần hay không, `frontend-expert` dựng:** `DatePickerHarness` (`core-date-picker`) và `DateRangePickerHarness` (`core-date-range-picker`) — đọc chữ trong ô và giá trị ISO, gõ chữ, trạng thái mở, khoá, chỉ đọc; mở, đóng; chọn ngày, chọn khoảng; đọc lỗi phân tích. Panel nằm trong lớp phủ nên harness lấy nó qua bộ định vị gốc của tài liệu.

## Danh sách hành vi của bản cũ

[ADR-0131](../../adr/0131-thay-primeng-bang-component-tu-so-huu-theo-nxt-design-go-primeng-trong-lo-dau-roi-thay-tai-cho-trong-shared-components.md) quyết định 17. **Không có ca ghim:** bản cũ chỉ là spec — chưa mã, chưa unit test, chưa nơi dùng, chưa spec ghim `*.giu-hanh-vi-*` nào (đọc 2026-11-10: dưới `src/FE` chỉ có nhánh `kind` ngày của `filter-panel.component.ts` (đã xoá) — nhánh `'daterange'` — khai nhưng không vẽ gì, và tên icon `calendar` ở `icon.data.ts`). Nguồn danh sách là spec cũ nguyên văn (còn trong git); mục *ca đang ghim* ghi *chưa có ca* hay ca của bản chụp NXT sẽ chép theo (`date-picker.spec.ts`, `calendar.spec.ts`). Mục bỏ có chủ đích thuộc giao diện và hành vi tương tác nên đã duyệt theo dòng 2026-11-10 *Người dùng duyệt gom các mục … không thuộc nghiệp vụ* ([`../../adr/nhat-ky-quyet-dinh.md`](../../adr/nhat-ky-quyet-dinh.md)), không mang nhãn chờ.

| # | Hành vi bản cũ | Phân loại | Ca đang ghim |
| --- | --- | --- | --- |
| 1 | Định dạng `dd/mm/yyyy` không thương lượng; placeholder là chính chuỗi đó; `mm/dd` không xuất hiện ở bất kỳ locale nào | **Giữ** | *chưa có ca ở bản cũ*; ca NXT chép theo: parse từ chối `MM/dd` không hợp lệ, năm hai chữ số, ngày không tồn tại |
| 2 | `range` chặn khoảng ngược ngay lúc chọn: chọn ngày đầu xong mọi ngày trước đó bị làm mờ | **Bỏ có chủ đích** — theo NXT, ngày thứ hai trước ngày đầu thì **tự đảo** (`orderRange`) và không làm mờ gì: kết quả luôn là khoảng hợp lệ, người dùng không cần biết luật | *chưa có ca* |
| 3 | Gõ tay chấp nhận được: `01092026` tự chèn dấu gạch chéo; không ép mở lịch | **Giữ ý**: `ddMMyyyy`, `d/M/yyyy`, `dd-MM-yyyy`, `dd.MM.yyyy` đều đọc được, chuẩn hoá về `dd/mm/yyyy` **khi xác nhận** (rời ô, `Enter`). Không chèn dấu **trong lúc đang gõ** — NXT không dùng mặt nạ | *chưa có ca* |
| 4 | Lối tắt của `range`: Core khai bộ mặc định độc lập nghiệp vụ (hôm nay · 7 ngày qua · tháng này · quý này · năm nay); lối tắt nghiệp vụ truyền qua `presets`, thêm **sau** bộ mặc định | **Giữ ý**, thêm so với NXT: input `presets` (mặc định `[]`) cùng hàm `defaultDateRangePresets`; hiện thành hàng nút phía trên lịch, không phải cột trái — hàng 17 | *chưa có ca* |
| 5 | "Khoảng đã chọn bị khoá sửa" vì nghiệp vụ không phải trạng thái ô; trang cảnh báo bằng banner | **Nơi dùng tự lo**: màn đặt `Alert` vai `warning` | *chưa có ca* |
| 6 | Giá trị qua form control là `Date`, không phải chuỗi đã định dạng | **Bỏ có chủ đích** — theo NXT là chuỗi ISO `yyyy-MM-dd` (ngày lịch, không múi giờ): không có lỗi lệch ngày khi đổi múi giờ hay khi `Date` mang giờ. `DateRangePreset.from`, `.to` thành `start`, `end` | *chưa có ca* |
| 7 | Gõ không thành ngày: validator gắn lỗi `dateInvalid`, giá trị `null`, câu `loi.CORE.CLIENT.VALIDATION_DATEINVALID` (người dùng duyệt 2026-09-16) | **Giữ** tên khoá và câu; thêm `dateMin`, `dateMax`, `dateFilter` của NXT | *chưa có ca*; ca NXT: «nxtDateParse/Min/Max/Filter» đổi tên khoá |
| 8 | `error`: viền `--color-danger-border`, `aria-invalid`, `aria-describedby` khi control `invalid && touched` | **Nơi dùng tự lo** phần *khi nào hiện* — `fieldErrorText` ở `shared/forms/`, [`FormField.md`](./FormField.md) hàng 9. Phần *vẽ* do `FormField` | *chưa có ca* |
| 9 | `disabled` chỉ khi ô không gắn control; gắn control thì qua `setDisabledState` | **Giữ**: CVA | *chưa có ca*; ca NXT: «CVA + validator với FormControl: … disabled» |
| 10 | `valueChange` chỉ khi ô không gắn control — ô lọc ngoài form | **Giữ ý**: `value` là `model()`, có `valueChange` sẵn | *chưa có ca* |
| 11 | Trường `date`, `daterange` của `FilterField` vẽ bằng `DatePicker` `single`/`range` — mã `FilterPanel` chưa dựng, không vẽ gì | **Nơi dùng tự lo**: màn chiếu `DatePicker` vào panel [`Filter.md`](./Filter.md) | `src/FE/src/app/shared/components/filter-panel/filter-panel.component.spec.ts` «kind chưa dựng (date) → không vẽ trường, không làm hỏng các trường còn lại» — ca **hết nghĩa** khi `FilterField` bỏ (xoá cùng lượt `filter`, không phải lượt này) |
| 12 | Phím: mũi tên đi giữa ngày, `PageUp`/`PageDown` đổi tháng, `Home`/`End` đầu/cuối tuần, `Enter` chọn, `Escape` đóng và trả focus về ô | **Giữ**: phím lưới của `Calendar`; thêm `Alt+↓` mở lịch, `PageUp`/`PageDown` đổi ngày **trong ô nhập** | *chưa có ca*; ca NXT: «keyboard map §6» |
| 13 | Mở panel → focus vào ngày đang chọn hay hôm nay; đóng → về ô; không bẫy focus khi gõ tay | **Giữ**: panel modal chỉ lúc mở; khi gõ tay `Tab` đi tiếp không qua lịch | *chưa có ca* |
| 14 | Nút mở lịch là `<button type="button">` có `aria-label`, `aria-expanded`, `aria-haspopup="dialog"` | **Giữ**; tên nối nhãn trường | *chưa có ca*; ca NXT: «ARIA: … aria-haspopup/aria-expanded» |
| 15 | Mở/đóng panel theo bộ nhịp chung của lớp nổi neo; không khối đè riêng | **Giữ** — [`../DESIGN.md`](../DESIGN.md) §7 | *chưa có ca* |
| 16 | Dưới `$bp-sm` panel dính đáy màn hình như `Dialog` | **Bỏ có chủ đích** — theo NXT là popover neo vào ô, đẩy vào trong màn hình; bottom sheet cho màn hẹp là việc còn mở của NXT | *chưa có ca* |
| 17 | `range`: panel hai tháng cạnh nhau, cột lối tắt bên trái | **Bỏ có chủ đích** — một tháng, như NXT (hai tháng là việc còn mở của `calendar`); lối tắt thành hàng nút phía trên lịch | *chưa có ca* |
| 18 | `min`, `max`: ngày ngoài biên bị làm mờ, `aria-disabled`, vẫn nằm trong lưới bàn phím | **Giữ**: `Calendar`. Thêm so với bản cũ: gõ ngoài khoảng thì lỗi `dateMin`, `dateMax` | *chưa có ca* |
| 19 | Ba cỡ `sm`/`md`/`lg`; `width` `full`/`md`/`sm` | **Bỏ có chủ đích** cỡ `lg` — `FormField` chỉ có `sm`, `md`. `width` là **nơi dùng tự lo**: bố cục của nơi đặt | *chưa có ca* |
| 20 | Icon nút mở lịch `pi-calendar` | **Giữ ý**: icon `calendar` ([`../Icons.md`](../Icons.md), Lucide `calendar`) | *chưa có ca* |

## Ngoại lệ so với nguồn hình thức

| # | Chỗ | Nguồn hình thức | CoreAndSkill | Lý do | Vì sao |
| --- | --- | --- | --- | --- | --- |
| 1 | Định dạng ngày hiển thị | `pickers`: giá trị hiện trong picker và thứ tự của chúng theo ngôn ngữ, vùng của thiết bị | Cố định `dd/mm/yyyy` ở mọi ngôn ngữ — mục *Bốn luật riêng*, luật 1 | `nghiep-vu` | `mm/dd` là lỗi nhập liệu im lặng: không sai cú pháp, chỉ sai ngày. Người dùng duyệt giữ hành vi hiện tại, mã `nghiep-vu`, 2026-11-16: **chỉ ô nhập của `DatePicker`** cố định `dd/mm/yyyy` ở mọi ngôn ngữ; phần hiển thị ngày ở chỗ khác (`displayDate` của [`Format.md`](./Format.md), cột ngày của bảng, mô tả…) theo `LOCALE_ID` và ngôn ngữ hiện hành — hai tệp không còn nói ngược nhau, `Cần chốt` #8 đã đóng |

## Ổn định bố cục, hiệu năng

- **Bố cục:** lịch là lớp nổi neo vào khung ô (CDK `Dialog` có `positionStrategy`), nên mở, đóng, đổi tháng không chiếm chỗ và không đổi vị trí phần tử liền kề; ô ngày nằm trong `core-form-field` nên lỗi `dateInvalid`, `dateMin`… hiện ở dòng chân giữ chỗ của field, không đẩy form. Lưới ngày luôn 6 hàng nên panel không nhảy chiều cao giữa các tháng; khối chú giải của lịch giữ chỗ cố định nên panel cũng không đổi chiều cao theo ngày đặc biệt của tháng ([`Calendar.md`](./Calendar.md) mục *Kích thước*; số đo chờ *Cần chốt* 2 ở đó).
- **Chuyển động** — 🚧 đã chốt, đang thi công: mở, đóng theo [`../DESIGN.md`](../DESIGN.md) §7 *Lớp nổi neo*, spec không đặt số; đổi tháng tức thì. Focus về ô nhập ngay khi đóng; panel đang ra mang `inert`. Giảm chuyển động: §7 *Giảm chuyển động*.
- **Hiệu năng:** theo [ADR-0146](../../adr/0146-ngan-sach-hieu-nang-fe-co-trang-toi-da-100-dom-luoi-3000-do-cpu-4x-tren-may-dev-cam-backdrop-filter-bong-hai-lop.md): chuyển động chỉ `transform`, `opacity` của panel (§7); bóng duy nhất `--core-elevation-pop`; lớp che sau panel trong suốt, không `backdrop-filter`; DOM của lịch nhỏ (một tháng), không danh sách dài.

## Do / Don't

- ✅ Luôn hiện và đọc `dd/mm/yyyy`; placeholder là chính chuỗi đó.
- ✅ Cho gõ tay; chuẩn hoá khi rời ô; trả `IsoDate` qua form control.
- ✅ Đặt trong `core-form-field` — nhãn, gợi ý, lỗi do khung vẽ.
- ✅ Gợi ý ràng buộc ở `hint` của `FormField`: "Không sau hôm nay.", "Tính cả ngày cuối."
- ✅ Dùng hai `DatePickerComponent` khi hai mốc có luật và nhãn riêng.
- ❌ Không khai lối tắt mang nghĩa nghiệp vụ trong Core.
- ❌ Không dùng `<input type="date">` gốc — mất `dd/mm/yyyy` và ngày lễ.
- ❌ Không viết nhãn "(dd/mm/yyyy)" vào nhãn trường — định dạng ở placeholder và gợi ý.
- ❌ Không để `mm/dd` xuất hiện ở bất kỳ locale nào.
- ❌ Không `import` `DatePicker` từ code khởi động — D26.

## Cần chốt

| # | Câu hỏi | Ai trả lời được |
| --- | --- | --- |
| 1 | **Cơ chế dùng lại khung ô của `FormField` cho ô đứng riêng** — hôm nay mã dùng lại mixin khung của `FormField` (`date-picker/src/date-picker.scss`, chuỗi `@use '../../form-field/src/form-field-khung' as khung;`) ([ADR-0143](../../adr/0143-nguon-hinh-thuc-ios-don-gian-tu-dung-tren-token-va-cdk-bo-fiori-nxt-ha-co-tep-sinh-go-cong-cu-chep-mat-do-gon-menu-thu-hep.md) bảng chuyển tiếp); mixin `o-khung` đã bỏ từ trước. Cần một cơ chế mới mà vẫn một định nghĩa khung (người dùng chốt 2026-11-11). Câu hỏi: dùng chung một lớp CSS của `FormField` hay một component khung mỏng | `architect`, với `frontend-expert` |
| 2 | Chưa card ở [`../../contracts/`](../../contracts/) nào khai bộ lọc ngày hay trường chỉ-ngày. Khi màn đầu tiên có trường ngày, card của nó phải nói: định dạng `yyyy-MM-dd`, đó là **ngày lịch** không múi giờ, và khoảng **tính cả ngày cuối**. Việc BE của lượt màn, không phải của component | `architect`, khi viết card đầu tiên có trường ngày |
| 3 | Không làm lúc này, thêm khi một nơi dùng cần: bottom sheet cho màn hẹp, hai tháng cạnh nhau, kiểu tháng `MM/yyyy` và năm `yyyy`, phím tắt chữ ("hôm nay", "+3"), chân "Áp dụng / Huỷ" cho khoảng trong panel lọc nhiều thay đổi | Dự án đầu tiên gặp nhu cầu |
| 4 | Nút lịch lúc panel mở: nền cộng viền chọn (`--core-date-picker-trigger-bg-open`, `-border-open`, chốt 2026-11-10 theo 3:1 của chỉ báo trạng thái); mã hôm nay chỉ có nền. Giữ viền hay chỉ nền — kênh thứ hai (panel mở kề dưới, `aria-expanded`) có sẵn. **Khuyến nghị: giữ viền** như đã duyệt, cần xem bằng mắt ở giao diện mới | Người dùng |
| 5 | Panel không viền hairline, tách bằng bóng `--core-elevation-pop` (theme tối: viền sáng mảnh theo [`../DESIGN.md`](../DESIGN.md) §5.1) như popup của [`Combobox.md`](./Combobox.md); mã hôm nay còn viền `--core-date-picker-panel-border`. Xác nhận bỏ viền | Người dùng |
| 6 | Lối tắt khoảng `presets` cùng bộ mặc định (hôm nay · 7 ngày qua · tháng này · quý này · năm nay) không có trong mã; spec còn tả. Giữ chức năng (thêm mã) hay bỏ khỏi spec — chưa nơi dùng nào đòi | Người dùng |
| 7 | Tên API: spec khai `texts`, `label`; mã có `labels` (gộp tên nút, tên panel, "Hôm nay", chuỗi lịch) và không có `label`. ADR-0143 quyết định 12 giữ API đã duyệt — sửa mã theo spec, hay sửa spec theo mã | Người dùng, `frontend-expert` |
| 8 | **Đã chốt 2026-11-16 (người dùng):** ô nhập của `DatePicker` giữ cố định `dd/mm/yyyy` ở mọi ngôn ngữ (ngoại lệ #1, `nghiep-vu`, đã duyệt); phần hiển thị ngày ở chỗ khác theo `LOCALE_ID` và ngôn ngữ hiện hành như [`Format.md`](./Format.md) — hai tệp không mâu thuẫn: một bên nói về **ô nhập**, một bên nói về **hiển thị**. Mã `calendar/src/date.ts`, chuỗi `coreFormatDate`, vẫn luôn `dd/MM/yyyy` và chỉ dùng cho ô nhập, chữ đọc lên của ô nhập, câu lỗi nhập | Đã trả lời |

## Lịch sử quyết định

| Ngày | Giá trị cũ → giá trị mới | Vì sao |
| --- | --- | --- |
| 2026-11-11 | Ô `sm` đứng riêng cao thực 26 px (nút lịch 24 px cộng 2 px viền, khung `min-block-size` token sm) — *Cần chốt* 9 mở → ô `sm` đứng riêng cao đúng `--core-form-field-control-height-sm`, nút và ô bên trong thu cho vừa, không nâng token | Phiên chính chốt hướng B của *Cần chốt* 9: chiều cao của ô `sm` đứng riêng bằng `form-field` cỡ `sm`. Cái giá: nút lịch, ô bên trong của ô `sm` đứng riêng nhỏ hơn trước (nút lịch thu từ 24 px về lòng ô). Đã về mã 2026-11-11 — `date-picker.component.scss` (tệp của bản chép trước — đã xoá, không còn neo) |
| 2026-11-11 | Picker đứng ngoài `core-form-field` tự vẽ khung bằng token ngữ nghĩa, lặp khung của `FormField` (khuyến nghị A: giữ, ghi nợ) → một định nghĩa khung, `FormField` làm chủ, picker dùng lại; bảng khung ở *Trạng thái* (sau đó thay bằng một đoạn trỏ `FormField.md`, chống hai nơi tả một khung) và dòng *Khung khi đứng một mình* ở *Token dùng* viết bằng token khung của `form-field`. Giá trị token không đổi — mỗi token khung là bí danh tới đúng token ngữ nghĩa picker đang đọc — nhưng ba trạng thái biên đổi khi mixin vào mã: nền `readonly` đang focus và viền nét đứt `readonly` ở `forced-colors` (picker đổi theo `FormField`), rê chuột lên ô `disabled` (`FormField` đổi theo spec: loại `disabled` khỏi hover) | Người dùng chốt `Cần chốt` 7 phương án B: hai nơi cùng định nghĩa một khung thì sửa một nơi là hai ô cạnh nhau lệch ([`../COMPONENTS.md`](../COMPONENTS.md) §1). Cơ chế dùng lại: kiến trúc sư chốt mixin 2026-11-11 (`Cần chốt` 8, hướng b) |
| 2026-11-11 | Khung ô, icon lịch theo NXT → khung ô Horizon, icon `appointment-2`; vòng focus vẽ trong; vô hiệu mờ 0.4 | Fiori `DatePicker` (lô 0b) |
| 2026-11-11 | Bảng *Độ lệch so với NXT* → bảng *Ngoại lệ so với Fiori* | Thứ bậc Fiori → NXT (ADR-0139, ADR-0140) |
| 2026-11-12 | Bảng *có thật hôm nay* theo mã sinh (`date-picker/src/date-picker.ts`, lớp `CoreDatePicker`, `CoreDateRangePicker`); khung đứng riêng: mixin `o-khung` → lớp `core.fiori`; khoá lỗi `dateMin`… → `coreDateMin`…; ghi hai chỗ mã sinh không còn khớp spec (`inputmode`, `presets`) thành *Cần chốt* 11, 12; không sửa mô tả đích | Mã đã về (lô 2 Form 3B); phiên chính chốt theo uỷ quyền 2026-11-12 |
| 2026-11-12 | Ô ngày `inputmode="numeric"` → **không** `inputmode`, theo Fiori `sap.m.DatePicker`; *Cần chốt* 11 đóng. Mục *Harness* tả hai harness như đã có → ghi là nợ. `presets` giữ ở *Cần chốt* 12 | Fiori bản ghim không đặt `inputmode` cho ô ngày; mã sinh cũng không; phiên chính chốt theo uỷ quyền 2026-11-12 |
| 2026-11-13 | Panel viền hairline `--core-date-picker-panel-border`, bóng `--core-elevation-overlay`, nút lịch icon `appointment-2`, vòng focus vẽ trong, vô hiệu mờ 0.4, khung đứng riêng theo lớp  → panel nền `--core-color-bg-surface-raised`, bo `--core-radius-overlay`, bóng `--core-elevation-pop`, không viền; icon `calendar`; focus là bóng quanh; vô hiệu mờ `--core-opacity-disabled`; khung đứng riêng là khung của `FormField`; hai bảng *Ngoại lệ so với NXT*, *so với Fiori* → *Ngoại lệ so với nguồn hình thức* | [ADR-0143](../../adr/0143-nguon-hinh-thuc-ios-don-gian-tu-dung-tren-token-va-cdk-bo-fiori-nxt-ha-co-tep-sinh-go-cong-cu-chep-mat-do-gon-menu-thu-hep.md) quyết định 5, 10, 11; lịch là lớp nổi không chiếm chỗ (người dùng chốt 2026-11-13) |
| 2026-11-16 | Panel đổi chiều cao theo chú giải của lịch (chờ chốt) → khối chú giải của lịch giữ chỗ cố định, panel không đổi chiều cao | Người dùng chốt [`Calendar.md`](./Calendar.md) *Cần chốt* 2 |
| 2026-11-16 | Bảng *Ngoại lệ* *Không có* → một hàng `nghiep-vu` (định dạng ngày cố định, khác `pickers`); thêm `Cần chốt` 8 về chỗ `Format.md` nói ngược; dòng *Mốc nguồn* *tự dựng* → trang HIG `pickers` | Đọc `pickers` ngày 2026-11-16; không đổi giá trị token nào; [ADR-0153](../../adr/0153-nguon-hinh-thuc-la-apple-hig-components-dich-sang-web-muc-macos-la-chuan-luat-web-giu-tren-hig-khong-vat-lieu-kinh-khong-tai-san-apple.md) quyết định 11, 12 |
| 2026-11-16 (lượt sau) | Hàng ngoại lệ #1 `nghiep-vu` (định dạng ngày cố định) chờ duyệt → được duyệt, phạm vi chỉ ô nhập; `Cần chốt` 8 (xung đột với `Format.md`) đóng | Người dùng chốt ngày 2026-11-16 |
| 2026-11-17 | Ô `readonly` không nêu hình → hình chỉ đọc chung (nền trong suốt, viền nét đứt), không nút lịch, không mở lịch; khung vẽ vòng theo `:focus-within` → một chỉ báo focus một lúc; ô `sm` cao đúng `--core-size-control-sm` ở cả hai cách đặt | Người dùng chốt hình chỉ đọc 2026-11-17; bảng dịch hàng 2, 28, 40; kiểm HIG-web 2026-11-16 |
| 2026-11-26 | Lịch mở, đóng tức thì → nhịp lớp nổi neo của [`../DESIGN.md`](../DESIGN.md) §7; đổi tháng vẫn tức thì | Người dùng chọn mức Rõ trên bản xem trước chuyển động; ADR-0173; chỉ trên nhánh dự án |
