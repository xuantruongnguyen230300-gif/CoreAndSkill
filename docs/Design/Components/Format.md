---
kind: luat
scope: core
verified: chua-doi-chieu
---

# Format

🚧 **ĐÃ CHỐT — ĐANG THI CÔNG.** Mã `format` đã về ngày 2026-11-10 ở `shared/pipes/format/` — lượt thay hàng `format` của [`../COMPONENTS.md`](../COMPONENTS.md) §3.1 (pha 3, [ADR-0131](../../adr/0131-thay-primeng-bang-component-tu-so-huu-theo-nxt-design-go-primeng-trong-lo-dau-roi-thay-tai-cho-trong-shared-components.md) quyết định 10). **Thư mục này không phải component:** là hàm thuần và pipe không có giao diện, ở chỗ của pipe thuần theo [`../../quy-uoc/fe-architecture.md`](../../quy-uoc/fe-architecture.md) §2.2. Cột *thay cho* của hàng đó là `—`: không có component cũ nên không xoá gì. Thư viện thứ hai cùng vai ở `shared/components/format/` (hằng ngôn ngữ riêng, trùng tên pipe) đã gỡ ngày 2026-11-16 — người dùng chốt giữ thư mục này; mọi nơi dùng đã chuyển sang đây. Chưa có người mở tệp này ra đối chiếu trọn với mã nên `verified:` giữ `chua-doi-chieu`; nhãn còn `🚧` vì nợ ở cột *Còn nợ → sẽ thành*.

| Mục trong spec | Có thật hôm nay (đọc mã 2026-11-10) | Còn nợ → sẽ thành |
| --- | --- | --- |
| Hàm thuần | `src/FE/src/app/shared/pipes/format/format-number.ts`, chuỗi `export function displayMoney`; `format-date.ts`, chuỗi `export function displayRelative`; `format-core.ts`, chuỗi `export function toFiniteNumber`, chuỗi `export function toValidDate`, chuỗi `export const EMPTY_DISPLAY` | Không còn nợ |
| Pipe, mặc định, `provideFormat` | `format-pipes.ts`, chuỗi `export const FORMAT_DEFAULTS`, chuỗi `export function provideFormat`, chuỗi `@Pipe({ name: 'coreNumber' })`; `format-label-pipes.ts`, chuỗi `export const FORMAT_PIPES`, chuỗi `@Pipe({ name: 'coreRelative', pure: false })` | Không còn nợ |
| `timeFirst` mặc định `true` | `format-date.ts`, chuỗi `o?.timeFirst === false` | Không còn nợ |
| Ngoại lệ `Intl` ở một chỗ | `format-core.ts`, chuỗi `new Intl.NumberFormat(locale, options)`, chuỗi `new Intl.DateTimeFormat(locale, options)`; hai lệnh tự rà ở `fe-ui-conventions.md` §5.5 không in dòng nào (đọc mã 2026-11-10) | Không còn nợ |
| Ca đối chiếu `\| date` với `coreDate` ở `vi` | `format-pipes.spec.ts`, chuỗi `đối chiếu pipe date với coreDate ở ngôn ngữ vi` | Không còn nợ |
| Ngôn ngữ của pipe theo seam, không hằng riêng | `format-pipes.spec.ts`, chuỗi `defaultLanguage en: displayNumber(1234) ra "1,234" và ngày theo en` | Không còn nợ |
| Khoá dịch `chung.dinhDang.*` | `format-label-pipes.ts`, chuỗi `chung.dinhDang.soGon.nghin` | Khoá chưa có trong `src/FE/public/i18n/vi.json` — phiên chính gộp từ tệp khoá đề xuất của lượt (luật F23). Thiếu khoá thì pipe rơi về `Intl`, không in khoá thô |
| Nơi dùng (đọc mã 2026-11-16) | `shared/components/card/src/card.ts`, `shared/components/data-grid/data-grid.component.ts`, `shared/components/pagination/pagination.component.ts`, `shared/components/toolbar/toolbar.component.ts`, `shared/components/value-help/src/value-help.ts`, `shared/components/view-manager/src/view-manager.ts`, `shared/components/form-field/src/form-field.ts`, mỗi tệp chuỗi `displayNumber(`; `platform/he-thong/don-vi/pages/danh-sach/danh-sach-don-vi.page.ts`, chuỗi `DisplayDatePipe`; `platform/ho-so/pages/ho-so/ho-so.page.ts`, chuỗi `DisplayTextPipe`; hai tệp còn lại của khu `platform/quan-tri/` (danh sách người dùng, danh sách vai trò) và thẻ thông tin người dùng cùng dùng hai pipe đó | Không còn nợ — không nơi nào còn `\| date` hay chuỗi ngôn ngữ viết cứng; component lấy `locale` từ `FORMAT_DEFAULTS` |

**Nền:** tự dựng, không thư viện: hàm thuần trên `Intl` của trình duyệt, cộng pipe standalone gọi chúng. Không CDK, không `@angular/common` ngoài `LOCALE_ID` và `InjectionToken` của `@angular/core`. Tiêu chí "bọc hay tự dựng" của [`../COMPONENTS.md`](../COMPONENTS.md) §4 không áp được — không có hành vi tương tác nào để bọc. Thư mục `src/FE/src/app/shared/pipes/format/`.

**Mốc nguồn:** HIG không có trang tương ứng — suy diễn từ `text-fields` (đọc 2026-11-16), mục dùng bộ định dạng cho dữ liệu số và không giả định cách trình bày theo vùng; giá trị: tự dựng, bản xem trước không có mẫu; token: không có, tiện ích không có style.

---

## Mục đích

Hiển thị mọi ngày, giờ, số, tiền, phần trăm, đơn vị, kích thước tệp và danh sách theo một khuôn nhất quán của ngôn ngữ hiện hành, với một ký hiệu duy nhất cho giá trị rỗng.

## Khi nào dùng / khi nào KHÔNG dùng

| Dùng | Không dùng |
| --- | --- |
| Mọi giá trị hiển thị cho người đọc: ngày, giờ, khoảng ngày giờ, thời gian tương đối, số, tiền, phần trăm, số gọn cho chỉ số, đơn vị đo, thời lượng, kích thước tệp, danh sách liệt kê, chữ có thể rỗng | 🛑 Mã định danh — mã nhân viên, số căn cước, số điện thoại, số tài khoản → hiển thị nguyên chuỗi, không phân cách hàng nghìn; trong bảng thêm `tabular-nums` |
| Cùng một con số, cùng một ngày phải trông giống nhau ở mọi bảng, thẻ, màn chi tiết | 🛑 Nhập liệu → [`DatePicker.md`](./DatePicker.md) cho ngày, control nhập số; định dạng ở đây chỉ để **hiển thị** |
| | 🛑 Làm tròn tiền lương, thuế → luật nghiệp vụ, máy chủ quyết. Giao diện chỉ hiện số đã chốt |
| | 🛑 Ghép chuỗi ngày hay chèn dấu phân cách hàng nghìn bằng tay ở màn — [`../../quy-uoc/fe-ui-conventions.md`](../../quy-uoc/fe-ui-conventions.md) §5.5 đã cấm |

## Biến thể

Không có biến thể hình thức. Mỗi định dạng là một **cặp**: một hàm thuần và một pipe `core*` cùng tên:

| Hàm | Pipe | Kết quả mẫu (ngôn ngữ `vi`) |
| --- | --- | --- |
| `displayNumber(v)` | `coreNumber` | `1.590.000,99` |
| `displayMoney(v)` | `coreMoney` | `15.000.000 ₫` · `{ display: 'none' }` → `15.000.000` · `{ display: 'code' }` → `15.000.000 VND` |
| `displayPercent(v)` | `corePercent` | `0.022` → `2,2%` · `{ ratio: false }`: `96.4` → `96,4%` |
| `displayCompact(v)` | `coreCompact` | `1600000` → `1,6 triệu` · `{ display: 'short' }` → `1,6 tr` · `3400000000` → `3,4 tỷ` |
| `displayUnit(v, unit)` | `coreUnit` | `12.5, 'kg'` → `12,5 kg` |
| `displayFileSize(bytes)` | `coreFileSize` | `1258291` → `1,2 MB` |
| `displayDuration(phút)` | `coreDuration` | `510` → `8 giờ 30 phút` |
| `displayDate(d)` | `coreDate` | `17/08/2023` · `{ time: true }` → `14:05 17/08/2023` · `{ style: 'text' }` → `17 tháng 8, 2023` · `{ style: 'weekday' }` → `Thứ Năm, 17/08/2023` |
| `displayTime(d)` | `coreTime` | `14:05` · `{ seconds: true }` → `14:05:09` |
| `displayDateRange(a, b)` | `coreDateRange` | `17/08/2023 – 19/08/2023` · một đầu: `Từ 17/08/2023`, `Đến 19/08/2023` |
| `displayTimeRange(a, b)` | `coreTimeRange` | `08:00 – 17:30` |
| `displayRelative(d, { now })` | `coreRelative` | `Vừa xong` · `3 phút trước` · `2 giờ trước` · `Hôm qua` · `3 ngày trước` · ngoài ±6 ngày → ngày đầy đủ |
| `displayList(items)` | `coreList` | `Hà Nội, Đà Nẵng và TP.HCM` · `{ type: 'disjunction' }` → `A, B hoặc C` |
| `displayText(v)` | `coreText` | `'  Kế toán  '` → `Kế toán` · `''` → `—` |

Ví dụ mẫu là kết quả của hàm với ngôn ngữ `vi`, không phải chuỗi giao diện. Ngày giờ ở cột trên giờ đứng **trước** ngày — theo quyết định 2026-11-06, xem mục *Quyết định hiện thực đã chốt* hàng 4. Hằng `EMPTY_DISPLAY` (ký hiệu rỗng, một dấu gạch dài) và mảng `FORMAT_PIPES` gom mọi pipe để đưa vào `imports`.

## Kích thước

Không áp dụng: không có giao diện nên không có ba cỡ `sm`/`md`/`lg`.

## Trạng thái

| Trạng thái | Xử lý | Áp dụng |
| --- | --- | --- |
| `default` | Đầu vào hợp lệ → chuỗi theo ngôn ngữ hiện hành (`LOCALE_ID`) | Có |
| `hover` | **Không áp dụng.** Không có phần tử nào | — |
| `focus-visible` | **Không áp dụng.** Không có phần tử nào | — |
| `active` | **Không áp dụng.** Không có phần tử nào | — |
| `disabled` | **Không áp dụng.** Không có phần tử nào | — |
| `loading` | **Không áp dụng.** Hàm và pipe chạy đồng bộ; giá trị chưa đến thì nơi dùng hiện `skeleton` (spec do lượt khác viết), không gọi pipe | — |
| `error` | Đầu vào sai — chuỗi không phải số, ngày không có thật, `NaN` — **thành giá trị rỗng**, không ném lỗi, không in "Invalid Date" | Có |
| `empty` | `null`, `undefined`, chuỗi rỗng hay toàn khoảng trắng, `NaN`, ngày không hợp lệ → `empty` (mặc định `EMPTY_DISPLAY`). Không bao giờ "N/A", "null", số 0 giả, "Invalid Date". Bảng và [`Descriptions.md`](./Descriptions.md) dùng cùng ký hiệu | Có |

Hai quy tắc đi kèm trạng thái rỗng: `displayText` bỏ khoảng trắng đầu và cuối (dữ liệu dán từ bảng tính) rồi mới xét rỗng; `displayList` bỏ phần tử rỗng, danh sách rỗng thành `empty`.

## Token dùng

Không áp dụng: tiện ích không có style, không token nào. Nơi hiển thị số tự thêm `tabular-nums` và căn phải; phần đó thuộc component hiển thị.

## Responsive

Không áp dụng: không có giao diện. Số chữ, độ dài chuỗi do nơi hiển thị xử lý. Một ràng buộc đi cùng: khoảng cách giữa số và đơn vị là khoảng trắng **không ngắt** (`U+00A0`) và dấu gạch của khoảng ngày giờ có khoảng trắng không ngắt đứng trước, để dấu và đơn vị không rơi xuống đầu dòng sau.

## Accessibility

Không có phần tử tương tác, không phím tắt, không vai trò ARIA.

| Khoản | Yêu cầu |
| --- | --- |
| Ký hiệu rỗng | Trình đọc màn hình đọc "gạch ngang dài" hay bỏ qua. Nơi hiển thị (bảng, `Descriptions`) cần nói "chưa có" cho người dùng trình đọc thì thêm chữ ẩn — việc của component hiển thị |
| Thời gian tương đối | `coreRelative` đi cùng ngày tuyệt đối: một phần tử `<time>` mang `datetime` máy đọc được và `title` là ngày giờ tuyệt đối. Hạn chót, ngày hiệu lực luôn là ngày tuyệt đối |
| Số gọn kiểu viết tắt | `{ display: 'short' }` ("1,2 tr") đọc kém bằng trình đọc màn hình; dùng `long` khi chữ là nội dung chính |
| Chữ | Mọi chữ có trong kết quả — "Từ", "Đến", "Vừa xong", "giờ", "phút", tên đơn vị số gọn — đến từ khoá dịch hay từ `Intl` theo ngôn ngữ hiện hành; xem mục *Khoá i18n* |

## API

Checklist [`../../wiki-core/fe/05-component-library.md`](../../wiki-core/fe/05-component-library.md) §6.1, luật F70 — hàm thuần và pipe, không phải component:

| # | Mục | Có / không áp dụng | Tên input, output, slot, khoá dịch, token hoặc lý do |
| --- | --- | --- | --- |
| 1 | Bốn quy ước | Có, phần áp được | Tên trung tính nghiệp vụ; không `ViewChild`. `input()`/`output()`: không áp dụng — không phải component |
| 2 | Điểm mở rộng | Không áp dụng | Không có giao diện; điểm mở rộng là `options` và `provideFormat` (mục *Điểm mở rộng*) |
| 3 | `ControlValueAccessor` | Không áp dụng | Không phải control form |
| 4 | `input()`, `model()`, `output()` | Không áp dụng | Không phải component |
| 5 | Chuỗi ghi đè qua khoá dịch | Có | Các khoá `chung.dinhDang.*` — mục *Khoá i18n* |
| 6 | Token tầng component | Không áp dụng | Không style |
| 7 | Harness | Không áp dụng | Không phần tử DOM; kiểm bằng gọi hàm và dựng pipe trong `TestBed` |
| 8 | API công khai ổn định | Có | Đổi tên hàm, pipe, tuỳ chọn hay khoá dịch là thay đổi phá vỡ: mục *Dự án phải làm gì* trong `CHANGELOG.md` ([`../../quy-uoc/repo-artifact.md`](../../quy-uoc/repo-artifact.md) §15.2) |

Thư mục `shared/pipes/format/` — tên theo [`../../quy-uoc/fe-ui-conventions.md`](../../quy-uoc/fe-ui-conventions.md) §1.5 (tên tệp, lớp, selector do `frontend-expert` đặt theo khuôn đó; lớp pipe `Display<Tên>Pipe`, ví dụ `DisplayMoneyPipe`; tên pipe theo [`../../quy-uoc/fe-ui-conventions.md`](../../quy-uoc/fe-ui-conventions.md) §1.5). Tệp tách theo ngưỡng của F22 khi chép: số, ngày, pipe không nằm chung một tệp.

### Đầu vào chấp nhận

| Loại | Chấp nhận | Không chấp nhận |
| --- | --- | --- |
| Số | `number`, chuỗi số dạng JavaScript (`"15000000"` từ API), `null`, `undefined` | Chuỗi đã định dạng (`"1.250.000"`, `"1,25"`, `"15.000 ₫"`) — mơ hồ giữa các ngôn ngữ, thành rỗng. **Riêng `"1.250"` là chuỗi số hợp lệ của JavaScript** (1,25) nên đọc là 1,25 — `Cần chốt` #6 |
| Ngày | `Date`, epoch mili-giây, chuỗi ISO. Chuỗi chỉ có ngày `yyyy-MM-dd` là **ngày theo giờ máy** — không lệch một ngày ở múi giờ âm như `new Date('2026-11-06')`; ngày không có thật (`2026-13-45`) là rỗng chứ không tràn sang năm sau | Chuỗi định dạng riêng |

Hàm phụ `toFiniteNumber(v)` và `toValidDate(v)` xuất cùng thư mục: trả số hữu hạn hay `Date` hợp lệ, hoặc `null`.

### Tuỳ chọn

Mọi hàm nhận `options` tuỳ chọn; mọi pipe nhận cùng `options` làm tham số cuối (`{{ v | coreMoney: { display: 'none' } }}`); pipe khoảng nhận đầu cuối làm tham số thứ nhất (`{{ start | coreDateRange: end }}`). Mặc định của mỗi tuỳ chọn hướng tới kết quả an toàn: quên khai thì ra định dạng thường dùng nhất, không ra dạng viết gọn hay dạng chỉ-có-số.

| Của | Tên | Kiểu | Mặc định | Ghi chú |
| --- | --- | --- | --- | --- |
| Chung | `locale` | `string` | `LOCALE_ID` | Ngôn ngữ của `Intl` |
| Chung | `empty` | `string` | `EMPTY_DISPLAY` | Chữ thay cho giá trị rỗng |
| `displayNumber` | `minimumFractionDigits`, `maximumFractionDigits` | `number` | theo `Intl` | |
| `displayNumber` | `fractionDigits` | `number` | — | Cố định số chữ số thập phân (cả tối thiểu và tối đa), dùng cho một cột hay một biểu đồ |
| `displayMoney` | `currency` | `string` (ISO 4217) | `FORMAT_DEFAULTS.currency` (mặc định `'VND'`) | Số lẻ theo loại tiền |
| `displayMoney` | `display` | `'symbol' \| 'code' \| 'none'` | `'symbol'` | `none` cho ô bảng khi đơn vị đã ở tiêu đề cột |
| `displayMoney` | `compact` | `boolean \| 'long' \| 'short'` | `false` | Số gọn cho chỉ số tổng hợp |
| `displayPercent` | `ratio` | `boolean` | `true` | `true`: `0.25` → `25%`; `false`: `25` → `25%` |
| `displayPercent` | `maximumFractionDigits`, `fractionDigits` | `number` | `1` · — | |
| `displayCompact` | `display` | `'long' \| 'short'` | `'long'` | |
| `displayCompact` | `maximumFractionDigits` | `number` | `1` | |
| `displayCompact` | `unit` | `string` | — | Nối sau số gọn: "1,2 nghìn người" |
| `displayCompact` | `labels` | `{ thousand?, million?, billion?, trillion?, millionShort? }` | từ khoá `chung.dinhDang.soGon.*` | Chỉ cho ngôn ngữ `vi`; ngôn ngữ khác dùng cách viết gọn của `Intl` |
| `displayUnit` | `unit` (tham số) | `string` | — (bắt buộc) | Đơn vị đã dịch: `ngày`, `kg`, `₫/kg` |
| `displayFileSize` | `maximumFractionDigits` | `number` | `1` | Cơ số 1024: B, KB, MB, GB, TB |
| `displayDuration` | `hourLabel`, `minuteLabel` | `string` | từ `Intl` hay khoá `chung.dinhDang.gio`, `.phut` | Đầu vào là **số phút** |
| `displayDate` | `style` | `'numeric' \| 'text' \| 'weekday'` | `'numeric'` | |
| `displayDate` | `time` | `boolean` | `false` | Thêm giờ ngày cạnh ngày |
| `displayDate` | `timeFirst` | `boolean` | `true` | `true`: giờ đứng trước ngày — `HH:mm dd/MM/yyyy`; `false`: ngày trước giờ. Mặc định `true` giữ khuôn đã chốt 2026-11-06 |
| `displayDate`, `displayTime` | `seconds` | `boolean` | `false` | |
| Mọi hàm ngày giờ | `timeZone` | `string` (IANA) | giờ máy | Ví dụ `'Asia/Ho_Chi_Minh'` |
| `displayDateRange` | `fromLabel`, `toLabel` | `string` | từ khoá `chung.dinhDang.tu`, `.den` | Khi chỉ có một đầu |
| `displayRelative` | `now` | `Date \| string \| number` | `new Date()` | Mốc so sánh; truyền cố định trong test và ví dụ |
| `displayRelative` | `maxDays` | `number` | `6` | Ngoài ±`maxDays` ngày trả ngày tuyệt đối |
| `displayRelative` | `justNow` | `string` | từ khoá `chung.dinhDang.vuaXong` | Dưới một phút ở quá khứ |
| `displayRelative` | `precision` | `'time' \| 'day'` | `'time'` | `day`: chỉ theo ngày lịch ("Hôm nay", "Ngày mai") cho giá trị chỉ có ngày — sinh nhật, hạn |
| `displayList` | `type` | `'conjunction' \| 'disjunction'` | `'conjunction'` | "và" hay "hoặc" |
| DI | `FORMAT_DEFAULTS` | `InjectionToken<FormatDefaults>` | `locale` từ `LOCALE_ID`, `empty` từ `EMPTY_DISPLAY`, `currency` `'VND'` | Mặc định của mọi pipe; thêm `timeZone` tuỳ chọn |
| DI | `provideFormat(defaults)` | `Provider` | — | Đổi `locale`, `empty`, `currency`, `timeZone` cho cả ứng dụng hay một nhánh component |

**Cách viết hàm ngày giờ.** Ghép tay từ hai lần định dạng `Intl`, không dùng `dateStyle: 'short'` (cho `17/8/23`, không số 0, năm hai chữ số) và không dùng `formatRange` (bỏ số 0 đứng đầu). Giờ luôn 24 giờ (`hourCycle: 'h23'`), không AM/PM. Khoảng ngày giờ dùng gạch ngang en "–", không rút gọn khi cùng tháng hay cùng năm — hai đầu đầy đủ giữ cột thẳng hàng; cùng một ngày thì `displayDateRange` trả một ngày, và có `time` thì ghép khoảng giờ cạnh ngày (giờ trước: `08:00 – 17:30 06/11/2026`). `displayRelative` chỉ dùng `numeric: 'auto'` cho ±1 ngày ("Hôm qua", "Ngày mai") — ở ±2 ICU đọc "Hôm kia", không phải ai cũng biết; còn lại là "2 ngày trước", "sau 2 ngày nữa". Số gọn của `vi` dùng bảng riêng — nghìn, triệu, tỷ, nghìn tỷ — vì `notation: 'compact'` cho `1,6 Tr`, `1,6 T` và chữ `T` dễ hiểu nhầm; nhích lên một bậc khi làm tròn chạm 1.000 (999.960 thành "1 triệu", không phải "1.000 nghìn"). `Intl` làm tròn **nửa lên**: hiển thị số đã chốt từ máy chủ.

### Điểm mở rộng

- **Nhãn chữ** (`Từ`, `Đến`, `Vừa xong`, đơn vị số gọn…): option của hàm hay `provideFormat`; mặc định từ khoá dịch ở mục dưới. Hàm thuần không biết ngx-translate — pipe cấp nhãn đã dịch vào hàm.
- **Ngôn ngữ, ký hiệu rỗng, loại tiền, múi giờ:** `provideFormat`.
- **Pipe mới:** thêm một cặp hàm và pipe, thêm vào `FORMAT_PIPES`.
- `ng-content`, `ng-template`: không áp dụng — không có giao diện.

### Khoá i18n

| Khoá | Câu | Dùng ở |
| --- | --- | --- |
| `chung.dinhDang.tu` · `chung.dinhDang.den` | Từ · Đến | `displayDateRange` khi chỉ có một đầu |
| `chung.dinhDang.vuaXong` | Vừa xong | `displayRelative` dưới một phút |
| `chung.dinhDang.gio` · `chung.dinhDang.phut` | giờ · phút | `displayDuration` |
| `chung.dinhDang.soGon.nghin` · `.trieu` · `.trieuNgan` · `.ty` · `.nghinTy` | nghìn · triệu · tr · tỷ · nghìn tỷ | `displayCompact` ở ngôn ngữ `vi`; `trieuNgan` là dạng `short` |

Các chữ còn lại trong kết quả (`Hôm qua`, `3 phút trước`, `và`, `hoặc`, tên tháng, tên thứ) do `Intl` sinh theo `locale`, không qua khoá. Dự án ghi đè bằng khai lại đúng khoá ở tầng dự án.

## Quyết định hiện thực đã chốt

| # | Chỗ | Mặc định ban đầu | CoreAndSkill | Vì sao |
| --- | --- | --- | --- | --- |
| 1 | Tên | — | Hàm `displayNumber`…, pipe `coreNumber`…, lớp `DisplayNumberPipe`…, `FORMAT_DEFAULTS`, `provideFormat`, `FORMAT_PIPES`, `EMPTY_DISPLAY`, `toFiniteNumber`, `toValidDate`; thư mục `shared/pipes/format/`; không có `NXT_DEFAULT_LOCALE` (xem hàng 2) | ADR-0131 quyết định 7; luật F69. Tên hàm không dùng `formatNumber`, `formatDate` để khỏi trùng hàm cùng tên của `@angular/common` khi nhập cùng một tệp |
| 2 | Ngôn ngữ mặc định | Hằng `vi-VN` | Giá trị của `LOCALE_ID` | Luật F36 / [ADR-0063](../../adr/0063-locale-id-den-tu-seam-core-i18n.md): ngôn ngữ của pipe đến từ seam `CORE_I18N`; một hằng thứ hai là chỗ thứ ba nói mã ngôn ngữ |
| 3 | Chuỗi mặc định | `Từ`, `Đến`, `Vừa xong`, `giờ`, `phút`, nghìn, triệu, tỷ, nghìn tỷ, `tr` viết cứng tiếng Việt trong mã; đổi qua option hay `provideNxtFormat` | Khoá `chung.dinhDang.*`; pipe cấp nhãn đã dịch vào hàm | F8; checklist API mục 5 |
| 4 | Thứ tự ngày giờ | Ngày trước giờ: `dd/MM/yyyy HH:mm` | Thêm `timeFirst`, mặc định `true`: giờ trước ngày `HH:mm dd/MM/yyyy`; khoảng ngày giờ cùng một ngày: `08:00 – 17:30 06/11/2026` | Người dùng chốt ngày 2026-11-06 khuôn `HH:mm dd/MM/y` cho `vi` ([`../../quy-uoc/fe-ui-conventions.md`](../../quy-uoc/fe-ui-conventions.md) §5.5, nhật ký cùng ngày). Spec này giữ quyết định đó ; hai đường định dạng ngày giờ không được cho hai kết quả khác nhau |
| 5 | Loại tiền mặc định | Hằng `'VND'` ở hàm | `VND` ở `FORMAT_DEFAULTS.currency`; dự án đổi một lần bằng `provideFormat` | Core dùng được ở dự án khác loại tiền; hằng ở hàm buộc mỗi lời gọi ghi đè |
| 6 | Nơi dùng `Intl` | Không có luật hạn chế | Thư mục `shared/pipes/format/` là nơi **duy nhất ngoài** `core-i18n.ts` được gọi `Intl.DateTimeFormat`, `Intl.NumberFormat` | Cần ngoại lệ có tên ở [`../../quy-uoc/fe-ui-conventions.md`](../../quy-uoc/fe-ui-conventions.md) §5.5 — `Cần chốt` #1 |
| 7 | Pipe có nhãn khi đổi ngôn ngữ lúc chạy | Pipe thuần; `provideNxtFormat` đặt một lần | Năm pipe có nhãn đã dịch (`coreMoney`, `coreCompact`, `coreDuration`, `coreDateRange`, `coreRelative`) là `pure: false` kèm bộ nhớ: chỉ tính lại khi giá trị, tuỳ chọn hay `TranslateService.currentLang()` đổi; chín pipe còn lại thuần — `Cần chốt` #2 | Nhãn đến từ khoá dịch đổi được lúc chạy, còn pipe thuần chỉ tính lại khi đầu vào đổi |
| 8 | `locale` khi gọi hàm thuần không nêu | Hằng `vi-VN` | `undefined` → `Intl` dùng ngôn ngữ của trình duyệt; pipe luôn cấp `LOCALE_ID` | Hàng 2: Core không giữ mã ngôn ngữ thứ hai; ca test của hàm thuần nêu `locale` tường minh |
| 9 | Chữ mặc định khi hàm thuần không có nhãn | `Từ`, `Đến`, `Vừa xong`, `giờ`, `phút`, nghìn, triệu… viết cứng | Không nhãn thì rơi về `Intl`: số gọn theo `notation: 'compact'`, thời lượng theo `style: 'unit'`, "vừa xong" theo `RelativeTimeFormat` ("bây giờ"); khoảng ngày một đầu chỉ còn dấu gạch. Pipe cấp nhãn từ khoá dịch và coi khoá trả về nguyên chữ (chưa có bản dịch) là *không nhãn* | Hàng 3: không chữ tiếng Việt viết cứng; không in khoá thô khi tệp dịch chưa về |
| 10 | Nhãn số gọn của `coreMoney` | `displayMoney` gọi nhánh compact không nhãn | `MoneyOptions.labels` cấp nhãn cho nhánh `compact`; thêm khoá `millionShort` cho dạng `short` của hàng triệu | Pipe `coreMoney` cần chữ "tỷ", "triệu" đã dịch như `coreCompact` |

## Ngoại lệ so với nguồn hình thức

Không có ở chính tệp này. Hiển thị ngày theo `LOCALE_ID` và ngôn ngữ hiện hành qua bộ định dạng, không ghép chuỗi bằng tay; **ô nhập ngày của [`DatePicker.md`](./DatePicker.md) là ngoại lệ duy nhất** — cố định `dd/mm/yyyy` ở mọi ngôn ngữ, người dùng duyệt 2026-11-16 (mã `nghiep-vu`, ghi ở bảng của `DatePicker.md`), không kéo pipe, hàm ở đây theo. Phần còn lại khớp ý `text-fields` về dữ liệu số; không hàng nào của bảng dịch hiện đổi hành vi của hàm hay pipe ở đây.

## Ổn định bố cục, hiệu năng

Không áp dụng cho trạng thái hay vị trí: hàm và pipe không có phần tử, nên không đổi kích thước hay vị trí của gì. Hai ràng buộc cho nơi hiển thị: số và đơn vị cách nhau bằng khoảng trắng không ngắt (mục *Responsive*), cột số `tabular-nums` căn phải để không nhảy bề rộng khi giá trị đổi. Luật CSS của [ADR-0146](../../adr/0146-ngan-sach-hieu-nang-fe-co-trang-toi-da-100-dom-luoi-3000-do-cpu-4x-tren-may-dev-cam-backdrop-filter-bong-hai-lop.md) không áp dụng — không có style. Pipe có nhãn đã dịch là pipe không thuần kèm bộ nhớ một ô (*Cần chốt* 2) để không tính lại `Intl` mỗi lần phát hiện thay đổi.

## Do / Don't

- ✅ Mọi giá trị hiển thị đi qua pipe hay hàm của thư mục này — không `toLocaleString`, không `+ '%'`, không ghép ngày bằng tay.
- ✅ Bảng: đơn vị chung của cột ghi ở tiêu đề cột ("Lương cơ bản (₫)"), ô chỉ có số — `coreMoney: { display: 'none' }`.
- ✅ Số chữ số thập phân cố định trong một cột hay biểu đồ (`fractionDigits`).
- ✅ Đơn vị viết đầy đủ tiếng Việt (`ngày`, `giờ`, `người`, `hồ sơ`); dạng ngắn chỉ cho `₫`, `kg`, `km`, `%`. Đơn giá dùng dấu gạch chéo: `1.200 ₫/kg`.
- ✅ Hạn chót, ngày hiệu lực luôn là `coreDate`; `coreRelative` chỉ cho hoạt động gần đây — và kèm ngày tuyệt đối.
- ❌ Không viết "N/A", "null", "0" giả cho giá trị rỗng.
- ❌ Không dùng `coreCompact` cho bảng hay số cần chính xác.
- ❌ Không truyền chuỗi đã định dạng (`"1.250"`) vào pipe số.
- ❌ Không gọi `Intl` thẳng ở màn để "làm khác" — thêm tuỳ chọn vào đây.

## Cần chốt

| # | Câu hỏi | Ai trả lời được |
| --- | --- | --- |
| 1 | **Đã chốt 2026-11-10 (kiến trúc sư, dòng nhật ký cùng ngày):** `shared/pipes/format/` là ngoại lệ có tên của [`../../quy-uoc/fe-ui-conventions.md`](../../quy-uoc/fe-ui-conventions.md) §5.5 — được gọi `Intl`; màn và component khác vẫn không gọi, dùng pipe của thư mục đó. Pipe `date` của Angular không đổi và giữ luật không đối số; các màn từng dùng `\| date` đã chuyển sang `coreDate` (2026-11-16) | Đã trả lời |
| 2 | **Đã chốt 2026-11-10 (`frontend-expert`, lượt dựng):** pipe có nhãn đã dịch là pipe không thuần kèm bộ nhớ một ô — chi phí mỗi lần phát hiện thay đổi là một lần so sánh tham chiếu và một lần đọc signal `currentLang`; `Intl` chỉ chạy khi đầu vào đổi. `FORMAT_DEFAULTS` không phản ứng theo ngôn ngữ vì `LOCALE_ID` của Angular cố định lúc khởi động | Đã trả lời |
| 3 | `timeFirst` mặc định `true` giữ khuôn `vi` đã chốt. Ngôn ngữ khác (seam đã khai `fr` trong test với `dd/MM/y HH:mm`) cần thứ tự khác: đặt `timeFirst` theo ngôn ngữ ở `FORMAT_DEFAULTS`, hay đọc thẳng `dateTimeFormat` của seam để một nơi giữ khuôn | `architect`, khi dự án hạ nguồn đầu tiên đổi ngôn ngữ |
| 4 | `displayRelative` so ngày theo giờ máy, không theo `timeZone` Chấp nhận khi người dùng và máy chủ cùng múi giờ; cần sửa khi khác | `frontend-expert`, khi có dự án nhiều múi giờ |
| 5 | Component hiển thị (`table`, `descriptions`, `tag`, `pagination`, `timeline`) vẫn nhận chuỗi đã định dạng; có để chúng nhận số trực tiếp (ví dụ `tag` định dạng số) không | `design-expert`, khi dựng lại màn (pha 6) |
| 6 | Chuỗi một nhóm hàng nghìn (`"1.250"`) không phân biệt được với số thập phân `1.250` ở dạng JavaScript, nên không thể thành rỗng như bảng *Đầu vào chấp nhận* của bản nháp đầu; cổng dữ liệu (mapper) phải đổi chuỗi API thành `number` trước khi gọi pipe | `architect`, nếu muốn cấm hẳn chuỗi làm đầu vào số |
| 7 | **Đã chốt 2026-11-16 (người dùng):** ngày ở ngôn ngữ ngoài `vi` — `Format` theo `LOCALE_ID` và ngôn ngữ hiện hành cho mọi chỗ **hiển thị** ngày; riêng **ô nhập** của [`DatePicker.md`](./DatePicker.md) cố định `dd/mm/yyyy` ở mọi ngôn ngữ (ngoại lệ `nghiep-vu` đã duyệt, `DatePicker.md` *Cần chốt* 8) | Đã trả lời |

## Danh sách hành vi của bản cũ và phân loại

[ADR-0131](../../adr/0131-thay-primeng-bang-component-tu-so-huu-theo-nxt-design-go-primeng-trong-lo-dau-roi-thay-tai-cho-trong-shared-components.md) quyết định 17, [`../../wiki-core/fe/05-component-library.md`](../../wiki-core/fe/05-component-library.md) §11.2. **Không có component cũ cùng vai** — cột *thay cho* của hàng `format` là `—` — nên không có mã nào bị xoá. Danh sách dưới ghi phần định dạng ngày và số **đang chạy** ở app hôm nay: spec này đứng cạnh nó và phải giữ nó đúng. Đọc 2026-11-10; mọi đường dẫn dưới `src/FE/src/app/`.

| # | Hành vi hôm nay | Phân loại | Ca đang ghim |
| --- | --- | --- | --- |
| 1 | `{{ x \| date }}` **không đối số** ra khuôn `HH:mm dd/MM/y` của ngôn ngữ `vi` — `03:12 10/09/2026` (người dùng chốt 2026-11-06); khuôn đến từ `dateTimeFormat` của seam qua `DATE_PIPE_DEFAULT_OPTIONS` | **giữ**, ngoài component này: `date` của Angular và seam `core/config/core-i18n.ts` không đổi. `coreDate: { time: true }` cho **cùng đầu ra** (hàng độ lệch 4) — unit test của `format` có ca đối chiếu `displayDate(d, { time: true })` với pipe `date` cho `vi` | `app.config.spec.ts`: `nạp app.config.ts là đã đăng ký locale vi và khuôn ngày giờ vi (pipe date không đối số ra giờ:phút ngày/tháng/năm)`; `core/config/core-i18n.spec.ts`: `` `{{ t \| date }}` không đối số ra khuôn của vi khi mặc định là vi ``, `cấp DATE_PIPE_DEFAULT_OPTIONS chỉ có dateFormat của ngôn ngữ mặc định — không có timezone` |
| 2 | `LOCALE_ID` và dữ liệu locale chỉ đến từ seam `CORE_I18N` (luật F36) | **giữ.** Mặc định `locale` của mọi hàm lấy từ `LOCALE_ID`; `format` không gọi `registerLocaleData` | `core/config/core-i18n.spec.ts`: `cấp LOCALE_ID bằng ĐÚNG defaultLanguage của seam, không phải một giá trị viết cứng` |
| 3 | Ba trang danh sách và thẻ thông tin người dùng hiện ngày bằng `coreDate` — tự trả "—" cho rỗng, cùng ký hiệu với `EMPTY_DISPLAY` — và email bằng `coreText`: danh sách đơn vị, danh sách người dùng, danh sách vai trò, thẻ thông tin người dùng, hồ sơ — các tệp `*.page.html`, `the-thong-tin-nguoi-dung.component.html`, chuỗi `colNgayTao` | **giữ.** Nơi dùng đã chuyển từ `\| date` sang pipe của thư mục này (2026-11-16) | `platform/he-thong/don-vi/pages/danh-sach/danh-sach-don-vi.che-do-xem.spec.ts` và `platform/quan-tri/vai-tro/pages/danh-sach/danh-sach-vai-tro.che-do-xem.spec.ts`: `cột "Ngày tạo" căn cuối và hiện ngày theo định dạng chung (coreDate)`; `platform/ho-so/pages/ho-so/ho-so.page.giu-hanh-vi-nhap-lieu.spec.ts`: `hồ sơ không có email (null) → mục Email hiện ký hiệu rỗng "—" (coreText), không chữ "null"` |
| 4 | `pagination` hiện số bằng `displayNumber` với `FORMAT_DEFAULTS`: `41–60 / 12.345` | **giữ.** Số theo ngôn ngữ của seam, không `DecimalPipe` | `shared/components/pagination/pagination.component.spec.ts`: `dòng a–b / N theo locale, không mang aria-live` |
| 5 | `form-field` định dạng bộ đếm ký tự bằng `displayNumber` với `FORMAT_DEFAULTS` | **giữ.** Không còn `Intl.NumberFormat('vi-VN')` viết cứng | `shared/components/form-field/src/form-field.spec.ts`: ca `CoreFormField counter` (bộ đếm `13/500`) |
| 6 | Luật "không tự ghép chuỗi ngày, không tự chèn dấu phân cách hàng nghìn" (`fe-ui-conventions.md` §5.5) | **giữ.** Chính mục đích của spec này; mục *Do / Don't* nhắc lại | *chưa có ca* — luật chỉ có lệnh dò tự rà ở §5.5, chưa có cổng |

Việc cho `test-engineer` ở lượt thay: viết unit test cho mọi hàm và pipe (giá trị thường, rỗng, không hợp lệ, số âm, ranh giới làm tròn số gọn, ngôn ngữ khác, `provideFormat`) cùng ca đối chiếu hàng 1; không có ca ghim nào cần chạy xanh trên bản cũ vì không có bản cũ.
