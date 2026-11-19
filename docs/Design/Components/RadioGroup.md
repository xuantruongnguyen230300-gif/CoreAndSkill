---
kind: luat
scope: core
verified: chua-doi-chieu
---

# RadioGroup

🚧 **ĐÃ CHỐT — ĐANG THI CÔNG.** Mã `RadioGroup` đã về — hai component theo entry point `radio-group` của NXT, thay nhánh `type="radio"` của `Check` ([ADR-0131](../../adr/0131-thay-primeng-bang-component-tu-so-huu-theo-nxt-design-go-primeng-trong-lo-dau-roi-thay-tai-cho-trong-shared-components.md) quyết định 10; phần ô đánh dấu ở [`Checkbox.md`](./Checkbox.md)). Spec `Check` đã rút ngày 2026-11-10 theo [`../COMPONENTS.md`](../COMPONENTS.md) §8. **Hình thức trong mã còn kiểu NXT** (nút gốc tô bằng `accent-color`); hình đích là spec này, theo [ADR-0143](../../adr/0143-nguon-hinh-thuc-ios-don-gian-tu-dung-tren-token-va-cdk-bo-fiori-nxt-ha-co-tep-sinh-go-cong-cu-chep-mat-do-gon-menu-thu-hep.md). Chưa có người mở tệp này ra đối chiếu trọn với mã nên `verified:` giữ `chua-doi-chieu`; nhãn còn `🚧` vì bảng dưới mới đọc lại các mục nó nêu.

**Hình đích (ADR-0143):** nút tròn `--core-radius-pill`, viền `--core-border-width-control` màu `--core-color-border-strong`, đã chọn nền `--core-color-bg-primary` kèm chấm giữa; vòng focus là bóng quanh nút; vô hiệu = cả control mờ `--core-opacity-disabled`. Phương án và điều kiện của từng nhóm ở các màn giữ nguyên.

| Mục trong spec | Có thật hôm nay (đọc mã 2026-11-13) | Còn nợ → sẽ thành |
| --- | --- | --- |
| Hai lớp và selector | `src/FE/src/app/shared/components/radio-group/src/radio-group.ts`, chuỗi `selector: 'core-radio-group',`, chuỗi `selector: 'core-radio',`, chuỗi `export class CoreRadioGroup<T = unknown> implements ControlValueAccessor`, chuỗi `export class CoreRadio` | Không còn nợ |
| Cấu trúc và `name` chung | `radio-group/src/radio-group.ts`, chuỗi `role="radiogroup"`, chuỗi `readonly name = this.id;` | Không còn nợ |
| `touched` khi rời hẳn nhóm | `radio-group/src/radio-group.ts`, chuỗi `if (!this.host.contains(event.relatedTarget as Node \| null)) this.onTouched();` | Không còn nợ |
| Chỉ đọc | `radio-group/src/radio-group.ts`, chuỗi `protected guardClick(event: MouseEvent)`, chuỗi `protected guardKeys(event: KeyboardEvent)`, chuỗi `[attr.aria-readonly]="readonly() \|\| null"` | Không còn nợ |
| API vào–ra | `radio-group/src/radio-group.ts`, chuỗi `readonly orientation = input<'vertical' \| 'horizontal'>('vertical');`, chuỗi `readonly hideLabel = input(false, { transform: booleanAttribute });` | Không còn nợ |
| Style | `radio-group/src/radio-group.css`, chuỗi `accent-color: var(--core-radio-group-accent`; còn đọc `--core-border-width-strong` (token đã gỡ — [`../DESIGN.md`](../DESIGN.md) §12.5) | Vẽ nút bằng CSS theo bảng *Token dùng* — **nợ FE** |
| Harness | **Không còn:** không tệp `*.harness.ts` dưới `src/FE/src/app/shared/components/radio-group/` (đọc mã 2026-11-13) | Dựng lại harness theo mục *Harness* — `frontend-expert`, `test-engineer` |
| Test | `radio-group/src/radio-group.spec.ts`, chuỗi `describe('CoreRadioGroup'`, chuỗi `describe('CoreRadioGroup with Angular forms'` | Hàng 7 (Tab một điểm dừng, mũi tên chọn ngay) chưa có ca: phím thật của trình duyệt không bắn được từ spec khi chưa import `vitest/browser` (ADR-0130) |
| Luật F11 | `radio-group/src/radio-group.ts`, chuỗi `protected readonly group = inject(CoreRadioGroup);` | Chưa kiểm lại F11 — cần quyết định của `architect` về token inject trong bảng ở `05-gate.md` §8.8 |
| Nơi dùng | Chỉ trang trưng bày: `src/FE/src/app/platform/trung-bay/components/mau-radio-group/mau-radio-group.component.html`, chuỗi `core-radio-group` | — |

**Nền:** tự dựng — các `<input type="radio">` gốc dùng chung một `name` (`appearance: none`, nút vẽ bằng CSS), trong `<fieldset>` mang `role="radiogroup"`. Không bọc thư viện, không cần CDK: Tab một điểm dừng và phím mũi tên do trình duyệt lo, nên **không tự viết roving tabindex**. Lý do bỏ lớp bọc của bản cũ: nó bọc PrimeNG cho cả hai biến thể của `Check`, mà nhánh radio chưa từng có nơi dùng. Thư mục `src/FE/src/app/shared/components/radio-group/`.

**Mốc nguồn:** HIG `toggles`, mục nút chọn của macOS (đọc 2026-11-16); giá trị: tự dựng, bản xem trước không có mẫu, hình nút suy ra từ ô tick của [`Checkbox.md`](./Checkbox.md) (`Cần chốt` #5); token: nhóm `--core-radio-group-*`.

---

## Mục đích

Chọn **đúng một** trong vài phương án loại trừ nhau, thấy hết các phương án cùng lúc để so sánh trước khi chọn, trong một form sẽ được lưu.

## Khi nào dùng / khi nào KHÔNG dùng

| Dùng | Không dùng |
| --- | --- |
| Ba đến tám phương án, cần thấy hết cùng lúc; nhãn có thể dài hoặc phương án cần gợi ý riêng: hình thức làm việc, loại hợp đồng, cách tính phép | 🛑 Chỉ hai phương án có/không → [`Checkbox.md`](./Checkbox.md) (chờ Lưu) hoặc [`Switch.md`](./Switch.md) (có hiệu lực ngay) |
| Trường trong form cần báo lỗi ("bắt buộc chọn"), khoá, và chạy với Angular forms | 🛑 Hơn tám phương án, hoặc người dùng thường chọn phương án phổ biến → ô chọn có giá trị mặc định; danh sách dài cần tìm → `combobox` |
| | 🛑 Đổi **chế độ xem** hay bộ lọc nhanh có hiệu lực ngay, nhãn một–hai từ → [`Segmented.md`](./Segmented.md). Radio chọn một **giá trị** trong form, không đổi cái đang nhìn |
| | 🛑 Chọn nhiều → `core-checkbox-group` trong [`Checkbox.md`](./Checkbox.md) |

Quy ước của mẫu radio: nhóm hoạt động như **một control** (Tab vào thẳng phương án đang chọn, mũi tên đi trong nhóm); trong form luôn xếp **dọc**; chọn sẵn phương án ít rủi ro nhất, **trừ khi** chọn sẵn gây giả định sai (giới tính, tình trạng hôn nhân) — khi đó để trống, `required`, và báo lỗi lúc gửi; được phép bỏ trống thì thêm phương án "Không áp dụng".

## Biến thể

| Biến thể | Dùng khi | Không dùng khi |
| --- | --- | --- |
| Dọc (mặc định) | Mọi nhóm trong form; nhãn dài ngắn khác nhau | — |
| `orientation="horizontal"` | Hai–ba phương án nhãn một từ ("Nam · Nữ · Khác") ở vùng rộng | Nhãn dài; cột form hẹp. Khi hết chỗ nhóm tự xuống dòng — dấu hiệu nên dùng dọc |

**Hình tròn là hợp đồng với người dùng:** tròn = chọn được một, vuông = chọn được nhiều ([`Checkbox.md`](./Checkbox.md)). Nút giữ đúng hình đó; đừng vẽ nút radio thành hình vuông cho "đồng bộ" — đó là xoá tín hiệu duy nhất báo trước rằng chọn cái này sẽ bỏ cái kia.

## Kích thước

**Một cỡ, không có `sm`/`md`.**

| Khoản | Token |
| --- | --- |
| Cạnh nút | `--core-radio-group-size` ([`../DESIGN.md`](../DESIGN.md) §12.4, hàng `radio-group`, cùng cạnh với ô tick) |
| Vùng bấm tối thiểu của `<label>` | `--core-size-control-sm` ([`../DESIGN.md`](../DESIGN.md) §5.2) — nới bằng `padding`/`min-block-size` trên `<label>`, không bằng `margin` |
| Khe giữa các phương án (dọc) | `--core-space-gap-xs` |
| Khe giữa các cột phương án (ngang) | `--core-space-gap-lg` |
| Khe nút – nhãn | `--core-space-gap-sm` |

## Trạng thái

| Trạng thái | Xử lý | Áp dụng |
| --- | --- | --- |
| `default` | Nút tròn `--core-radio-group-size`, nền `--core-color-bg-surface`, viền `--core-border-width-control` màu `--core-radio-group-border` → `--core-color-border-strong`; đã chọn: nền `--core-radio-group-accent` → `--core-color-bg-primary` kèm chấm giữa `--core-color-text-on-primary`. Legend chữ `--core-radio-group-label-text`, vai chữ `--core-typography-label-xs-size`/`-weight`; nhãn phương án `--core-radio-group-option-text`, vai chữ `--core-typography-body-md-size`/`-weight`; gợi ý `--core-radio-group-hint-text`, vai chữ `--core-typography-caption-size`/`-weight` | Có |
| `hover` | Không đổi hình nút; `<label>` mang con trỏ `pointer` | Có |
| `focus-visible` | Bóng `--core-focus-ring-width` màu `--core-focus-ring-color` **quanh nút** đang focus | Có |
| `active` | **Không áp dụng.** Nút đổi ngay lúc thả; không có hình nhấn riêng | — |
| `disabled` | Cả nhóm: `disabled` của `<fieldset>` hoặc của form control. Riêng phương án: `disabled` của `core-radio`, lý do ghi trong `hint` của phương án. Không nhận focus, bị phím mũi tên bỏ qua. **Cả control mờ** `--core-opacity-disabled`, con trỏ `not-allowed` | Có |
| `loading` | **Không áp dụng.** Lựa chọn tại chỗ; việc lưu thuộc về nút Lưu của form | — |
| `error` | `error` của nhóm: thông điệp có icon `error` ([`../Icons.md`](../Icons.md)) + chữ `--core-radio-group-error-text` → `--core-color-text-danger` **dưới cả nhóm**; `aria-invalid="true"` trên nhóm; viền **từng nút** màu `--core-radio-group-border-invalid` → `--core-color-border-danger`. Viền đỏ chỉ là tín hiệu phụ — [`../DESIGN.md`](../DESIGN.md) §2. Cũng bật khi form control `invalid && touched` | Có |
| `empty` | **Có, theo nghĩa khác bản cũ:** `value` là `null` — chưa phương án nào được chọn; Tab vào phương án đầu (Shift+Tab: phương án cuối). Một nhóm **không có phương án nào** là lỗi dữ liệu ở nơi gọi; danh sách đến từ dữ liệu rỗng thì nơi gọi hiện [`EmptyState.md`](./EmptyState.md) thay cho cả nhóm | Có |

| Trạng thái riêng | Xử lý |
| --- | --- |
| Đã chọn | `checked` gốc; so giá trị bằng `===`. Radio không tự bỏ chọn bằng bấm lại — hành vi gốc |
| Chỉ đọc (`readonly`) | Nhóm chỉ đọc: nút đã chọn nhận focus nhưng click, phím mũi tên, `Space` **không** đổi gì (`preventDefault`); `aria-readonly="true"` trên nhóm; nút đã chọn nền `--core-radio-group-accent-readonly` → `--core-color-icon-subtle`. Nút chưa chọn trông như nút thường — xem `Cần chốt` #2 |

## Token dùng

Tầng component — hàng `radio-group` chưa có ở [`../DESIGN.md`](../DESIGN.md) §12.4; mặc định theo §6.5, không chép giá trị:

| Nhóm | Token (mặc định) |
| --- | --- |
| Nút | `--core-radio-group-size`; `--core-radio-group-accent` → `--core-color-bg-primary`; `--core-radio-group-accent-readonly` → `--core-color-icon-subtle`; `--core-radio-group-border` → `--core-color-border-strong`; `--core-radio-group-border-invalid` → `--core-color-border-danger` |
| Chữ | `--core-radio-group-label-text` → `--core-color-text-label` (legend là nhãn trường, cùng màu nhãn `FormField` — mặc định theo đề xuất 2026-11-17, người dùng chưa duyệt riêng; mã đã đọc token này: `radio-group/src/_token.scss`, chuỗi `$label-text: var(--core-radio-group-label-text, var(--core-color-text-label));`, đọc 2026-11-17); `--core-radio-group-option-text` → `--core-color-text-default`; `--core-radio-group-hint-text` → `--core-color-text-subtle`; `--core-radio-group-error-text`, `--core-radio-group-required-text` → `--core-color-text-danger` |

Ngữ nghĩa dùng thẳng: `--core-space-gap-xs`, `--core-space-gap-sm`, `--core-space-gap-lg`, `--core-size-control-sm`, `--core-size-icon-sm`, `--core-typography-label-xs-size`/`-weight`, `--core-typography-body-md-size`/`-weight`, `--core-typography-caption-size`/`-weight`, `--core-border-width-control`, `--core-radius-pill`, `--core-focus-ring-width`, `--core-focus-ring-color`, `--core-opacity-disabled`, `--core-color-bg-surface`, `--core-color-text-on-primary`.

## Responsive

Không có ngưỡng `$bp-*` riêng — hướng bố trí do nơi dùng chọn bằng `orientation`.

| Điều kiện | Hành vi |
| --- | --- |
| Mặc định | Dọc, một cột |
| `orientation="horizontal"` | `flex-wrap`; hết chỗ thì xuống dòng. Trong form hẹp dùng dọc |
| Nhãn phương án | Viết **một dòng** về nội dung; nếu vẫn dài thì tự xuống dòng, không cắt. Gợi ý thụt thẳng hàng chữ nhãn, tự xuống dòng |

## Accessibility

| Khoản | Yêu cầu |
| --- | --- |
| Cấu trúc | `<fieldset role="radiogroup">` (ARIA in HTML cho phép; vai trò `group` mặc định không nhận `aria-required`, `aria-invalid`, `aria-readonly`) chứa `<legend>` và các `<input type="radio">` gốc dùng chung một `name` duy nhất do nhóm tự sinh |
| Tên nhóm | `aria-labelledby` trỏ id của `<legend>` — chắc chắn có tên dù vai trò bị đổi. `hideLabel` ẩn legend bằng lớp ẩn-về-thị-giác, **giữ trong cây accessibility** khi một tiêu đề ngay phía trên đã nói rõ nhóm |
| Mô tả | `aria-describedby` của nhóm = id gợi ý nhóm, rồi id lỗi nhóm. `aria-describedby` của từng nút = id gợi ý của riêng phương án đó. Gợi ý và lỗi nằm ngoài `<label>`, không thành một phần của tên |
| Lỗi, bắt buộc, chỉ đọc | `aria-invalid="true"` (khi có `error`), `aria-required="true"`, `aria-readonly="true"` — **trên nhóm**. `*` sau legend mang `aria-hidden="true"` |
| Vùng bấm | ≥ 24×24px tính cả `<label>` (WCAG 2.2 SC 2.5.8) |
| Focus | `:focus-visible` trên nút; chế độ màu cưỡng bức: viền lỗi dùng màu hệ thống |
| Chữ | Mọi chuỗi do nơi dùng truyền đã dịch; component không có chuỗi mặc định nào — [`../../wiki-core/fe/08-i18n.md`](../../wiki-core/fe/08-i18n.md) |

### Bản đồ phím

Mẫu WAI-ARIA APG *Radio Group*. Toàn bộ do trình duyệt xử lý trên các radio gốc chung `name`.

| Phím | Hành vi |
| --- | --- |
| `Tab` | Vào nhóm tại phương án đang chọn; chưa chọn thì tại phương án **đầu**. Cả nhóm là **một** điểm dừng Tab |
| `Shift+Tab` | Vào nhóm tại phương án đang chọn; chưa chọn thì tại phương án **cuối**. Ra khỏi nhóm khi bấm tiếp |
| `↓` / `→` | Chuyển tới **và chọn luôn** phương án kế, vòng về đầu; bỏ qua phương án `disabled` |
| `↑` / `←` | Chuyển tới và chọn phương án trước, vòng về cuối; bỏ qua phương án `disabled` |
| `Space` | Chọn phương án đang focus nếu chưa chọn |
| Mọi phím trên khi `readonly` | Không đổi gì; focus đứng yên ở phương án đang chọn |

Mũi tên **chọn ngay**, không chỉ chuyển focus — cố ý giữ hành vi gốc và APG. Lựa chọn trong form chỉ có hiệu lực khi lưu nên chọn ngay không gây hệ quả. Nếu một nơi dùng chọn có hiệu lực ngay thì nó không nên là radio.

## API

Hai lớp cùng thư mục `shared/components/radio-group/`: `RadioGroupComponent<T = unknown>` (`core-radio-group`) và `RadioComponent` (`core-radio`) — [`../../quy-uoc/fe-ui-conventions.md`](../../quy-uoc/fe-ui-conventions.md) §1.5; tên tệp do `frontend-expert` đặt. `core-radio` phải nằm trong một `core-radio-group`.

Checklist ở [`../../wiki-core/fe/05-component-library.md`](../../wiki-core/fe/05-component-library.md) §6.1, luật F70 — đúng tám dòng:

| # | Mục | Có / không áp dụng | Tên input, output, slot, khoá dịch, token hoặc lý do |
| --- | --- | --- | --- |
| 1 | Bốn quy ước | Có | `input()` dạng hàm; `input.required` cho `label` của nhóm và `value` của phương án; tên trung tính nghiệp vụ; không `ViewChild` |
| 2 | Điểm mở rộng | Có | nhãn phương án và danh sách phương án qua `<ng-content>`. `ng-template`: không áp dụng |
| 3 | `ControlValueAccessor` | Có | ở `core-radio-group` |
| 4 | `input()`, `model()`, `output()` | Có | `model` cho `value`; không `output()` riêng — `valueChange` của `model` là sự kiện duy nhất; còn lại `input()` |
| 5 | Chuỗi ghi đè qua khoá dịch | Không áp dụng | component không có chuỗi mặc định nào |
| 6 | Token tầng component | Có | nhóm `--core-radio-group-*` ở bảng *Token dùng* |
| 7 | Harness | Có | mục dưới |
| 8 | API công khai ổn định | Có | Đổi tên hay kiểu của một input, hay `name` tự sinh, là thay đổi phá vỡ: mục *Dự án phải làm gì* trong `CHANGELOG.md` ([`../../quy-uoc/repo-artifact.md`](../../quy-uoc/repo-artifact.md) §15.2) |

### `core-radio-group` — cài `ControlValueAccessor`

Nhận `[formControl]`, `formControlName`, `[(value)]`. Đăng ký accessor theo [`../../quy-uoc/fe-ui-conventions.md`](../../quy-uoc/fe-ui-conventions.md) §6.1 — `inject(NgControl, { self: true, optional: true })`, gán `valueAccessor = this`. **Nhóm là accessor duy nhất**: mọi phương án ghi chung một giá trị qua nhóm.

| Tên | Chiều | Kiểu | Mặc định | Ghi chú |
| --- | --- | --- | --- | --- |
| `value` | `model` | `T \| null` | `null` | Giá trị phương án đang chọn, so bằng `===`; `null` là chưa chọn. Gắn control thì giá trị đến qua `writeValue` |
| `label` | `input.required` | `string` | — | Tên nhóm (`legend`) — câu hỏi ngắn hoặc danh từ: "Hình thức làm việc" |
| `hint` | `input` | `string \| null` | `null` | Hướng dẫn dưới legend |
| `error` | `input` | `string \| null` | `null` | Lỗi cấp nhóm, hiện dưới nhóm. Nói cách sửa: "Chọn hình thức làm việc." Cộng với `invalid && touched` của control |
| `required` | `input` | `boolean` | `false` | `*` sau legend + `aria-required` trên nhóm |
| `orientation` | `input` | `'vertical' \| 'horizontal'` | `'vertical'` | Dọc là mặc định, hướng an toàn |
| `disabled` | `input` | `boolean` | `false` | Khoá cả nhóm; gộp với `disabled` của form control |
| `readonly` | `input` | `boolean` | `false` | Xem bảng trạng thái riêng |
| `hideLabel` | `input` | `boolean` | `false` | Ẩn legend khỏi màn hình |
| `name` | thuộc tính chỉ đọc | `string` | tự sinh, duy nhất mỗi nhóm | Mọi `core-radio` trong nhóm dùng chung nó |
| (nội dung mặc định) | `<ng-content>` | các `core-radio` | — | |

`touched` của control bật khi focus **rời hẳn nhóm** (sang phần tử ngoài nhóm), không khi chuyển giữa các phương án.

### `core-radio`

| Tên | Chiều | Kiểu | Mặc định | Ghi chú |
| --- | --- | --- | --- | --- |
| `value` | `input.required` | `unknown` | — | Giá trị ghi vào `value` của nhóm khi chọn |
| `label` | `input` | `string \| null` | `null` | Nhãn hiển thị và tên truy cập; **một dòng**. Bắt buộc trừ khi có nội dung chiếu |
| `hint` | `input` | `string \| null` | `null` | Gợi ý dưới nhãn: chọn phương án này nghĩa là gì; nối bằng `aria-describedby` |
| `disabled` | `input` | `boolean` | `false` | Khoá riêng phương án; lý do ghi trong `hint` |
| (nội dung mặc định) | `<ng-content>` | nội dung nhãn | — | Thay chuỗi `label` khi nhãn cần liên kết hay nhấn mạnh |

### Điểm mở rộng

- **Nhãn phương án:** nội dung chiếu mặc định của `core-radio`.
- **Danh sách phương án:** `<ng-content>` của nhóm; nhóm không nhận mảng lựa chọn nên không có `ng-template`.
- **So sánh giá trị đối tượng:** chưa có `compareWith` — `Cần chốt` #3.
- **Hình thức:** token tầng component.


### Khoá i18n

Không áp dụng — không chuỗi mặc định nào. `label`, `hint`, `error` do nơi gọi dịch trước khi truyền. Chữ ẩn "(bắt buộc)" mà `core-checkbox-group` đọc sau legend **không có** ở đây: `aria-required` đã đặt trên nhóm `radiogroup`, nên trình đọc màn hình báo được mà không cần chữ.

### Harness

| Lớp | `hostSelector` | Thành viên |
| --- | --- | --- |
| `RadioGroupHarness` | `core-radio-group` | `with({ label? })`; `getLabelText()`, `getHint()`, `getError()`, `isRequired()`, `isDisabled()`, `isReadonly()`, `isInvalid()`; `getRadios(filter?)`; `getSelectedLabel()` (`null` khi chưa chọn); `selectByLabel(text)` |
| `RadioHarness` | `core-radio` | `with({ label?, checked? })`; `getLabelText()`, `getHint()`, `isChecked()`, `isDisabled()`; `select()`, `focus()`, `isFocused()` |

`select()` và `selectByLabel()` không làm gì khi nhóm `readonly` hay `disabled`. Harness không trả giá trị `T` — DOM không giữ nó; nơi dùng so giá trị qua model hay form control.

## Ngoại lệ so với nguồn hình thức

Không có.

## Ổn định bố cục, hiệu năng

- **Bố cục:** Chỗ một dòng chữ `--core-typography-caption-size` dưới nhóm cho dòng lỗi (gợi ý dùng chung chỗ) **chỉ được giữ khi nơi dùng nối `[error]`, kể cả `null`**; không nối `[error]` thì không giữ chỗ — nút chọn trong hàng bảng không phình chiều cao. Chỗ đã giữ cố định (rỗng khi không dùng) nên không đẩy phần tử bên dưới; lỗi dài hơn một dòng cắt bằng "…" và mô tả đầy đủ vẫn nằm trong `aria-describedby` cho trình đọc màn hình (người dùng chốt 2026-11-13). Mọi trạng thái khác (hover, focus, disabled, readonly, đã chọn) không đổi cỡ nút.
- **Hiệu năng:** theo [ADR-0146](../../adr/0146-ngan-sach-hieu-nang-fe-co-trang-toi-da-100-dom-luoi-3000-do-cpu-4x-tren-may-dev-cam-backdrop-filter-bong-hai-lop.md): nút không bóng, không chuyển tiếp; không `backdrop-filter`.

## Do / Don't

- ✅ Nhãn nhóm là câu hỏi ngắn hoặc danh từ: "Hình thức làm việc", "Cách tính ngày phép".
- ✅ Nhãn phương án ngắn, cùng loại từ, không lặp phần chung của nhóm: "Tại văn phòng · Kết hợp · Từ xa".
- ✅ Thứ tự theo logic — rủi ro thấp tới cao, hay dùng tới ít dùng — không theo bảng chữ cái.
- ✅ Chọn sẵn phương án an toàn nhất; không chọn sẵn khi việc đó gây giả định sai.
- ✅ Cho phép bỏ trống thì thêm phương án "Không áp dụng", thay vì để người dùng không chọn lại được.
- ✅ Ghi hệ quả của phương án vào `hint` của chính nó.
- ❌ Không dùng radio để đổi chế độ xem — việc của [`Segmented.md`](./Segmented.md).
- ❌ Không đặt nút chọn trong `Toolbar` hay thanh trạng thái — đặt ở thân trang, form, hộp thoại (hàng 76 bảng dịch, HIG `toggles` mục macOS).
- ❌ Không bo vuông nút radio.
- ❌ Không bọc từng radio riêng lẻ ngoài `core-radio-group`: thiếu nhóm thì không có `name` chung, và chúng thành các ô tròn chọn được nhiều cái.
- ❌ Không viết lại roving tabindex hay chặn phím mũi tên của trình duyệt.
- ❌ Không dùng hơn tám phương án.

## Cần chốt

| # | Câu hỏi | Ai trả lời được |
| --- | --- | --- |
| 1 | `core-radio-group` tự vẽ legend, gợi ý và lỗi nhóm, như `core-checkbox-group`. Spec `form-field` — thay `FormRow`, vốn có biến thể `group` vẽ `fieldset` + `legend` — không được vẽ nhóm lần hai | `design-expert`, lượt `form-field` |
| 2 | Nút `readonly` chưa chọn trông như nút thường. Chấp nhận, hay vẽ thêm tín hiệu nhìn thấy (ví dụ nền `--core-color-bg-input-readonly`) | Người dùng, ở lần duyệt mắt cuối của đợt |
| 3 | Chưa có `compareWith` cho giá trị là đối tượng: so bằng `===`. Không nơi dùng nào cần hôm nay (chưa nơi dùng nào dựng radio) — thêm khi có nơi dùng đầu tiên | `frontend-expert`, nơi dùng đầu tiên |
| 4 | Thuộc tính "số cột" (xếp phương án thành n cột) chưa làm; nhóm quá tám phương án nên đổi sang ô chọn hoặc `combobox`. Giữ như vậy | Không còn — ghi lại để người sau không mở lại |
| 5 | **Đã chốt 2026-11-13 (người dùng):** `--core-radio-group-size` dùng chung cạnh với ô tick (hàng `radio-group` đã có ở [`../DESIGN.md`](../DESIGN.md) §12.4, 2026-11-16) | Đã trả lời |
| 6 | **Đã chốt 2026-11-13 (người dùng):** dòng lỗi và gợi ý giữ chỗ cố định một dòng, chỉ khi nơi dùng nối `[error]` (mục *Ổn định bố cục*; người dùng chấp nhận 2026-11-16) | Đã trả lời |
| 5 | **Đã trả lời 2026-11-10:** các ô từng mang tiền tố chờ duyệt đều thuộc giao diện, hành vi tương tác, accessibility, token hay câu chữ hiển thị; người dùng đã duyệt chung (dòng 2026-11-10 về lời duyệt chung ở [`../../adr/nhat-ky-quyet-dinh.md`](../../adr/nhat-ky-quyet-dinh.md)) và tiền tố đã gỡ | Đã trả lời |
| 7 | **Trần số phương án.** Spec cho tới tám (mục *Khi nào dùng*, *Do / Don't*); `toggles` mục macOS nói nút chọn thường đi nhóm hai tới năm, quá khoảng năm thì dùng ô chọn kiểu `pop-up-buttons` (bảng dịch hàng 54, hàng 72). Con số tám đến từ NXT, chưa ai chốt riêng. Đề xuất: hạ trần xuống năm, sáu tới tám phương án dùng ô chọn; giữ tám thì cần một mã lý do mà bốn mã của ADR-0143 quyết định 11 chưa có — nên hỏi trước khi thành ngoại lệ. Hiện trạng giữ **Trạng thái 2026-11-16: mặc định theo đề xuất (hạ trần xuống năm, sáu tới tám phương án dùng ô chọn; mô tả ở mục *Khi nào dùng* còn ghi tám cho tới khi người dùng duyệt), người dùng chưa duyệt riêng** — chưa là quyết định cuối. | Người dùng |

## Danh sách hành vi của bản cũ và phân loại

[ADR-0131](../../adr/0131-thay-primeng-bang-component-tu-so-huu-theo-nxt-design-go-primeng-trong-lo-dau-roi-thay-tai-cho-trong-shared-components.md) quyết định 17, [`../../wiki-core/fe/05-component-library.md`](../../wiki-core/fe/05-component-library.md) §11.2. Nguồn: spec `Check` cũ (biến thể `radio`), `check.component.spec.ts`, khảo sát API 2026-11-09. **Không nơi dùng nào** dưới `src/FE/src/app/platform/` hay `src/FE/e2e/` dựng radio hôm nay; mọi ca ghim nằm ở unit test của chính `Check`. Viết tắt: **[CK]** = `src/FE/src/app/shared/ui/check/check.component.spec.ts` — tệp ca của bản cũ, đã xoá cùng bản cũ 2026-11-10; tên ca ở bảng giữ làm nguồn gốc hành vi.

| # | Hành vi của bản cũ | Phân loại | Ca đang ghim |
| --- | --- | --- | --- |
| 1 | `aria-label` và `aria-describedby` nằm trên `<input type="radio">` thật, không trên host | **giữ.** Tên từ `label`; mô tả của phương án từ `hint`; nhóm có tên từ `legend` | [CK] `aria-label nằm trên <input type="radio">, KHÔNG nằm trên host <p-radiobutton>`; `aria-describedby nằm trên <input type="radio">, KHÔNG nằm trên host <p-radiobutton>` — ca đổi phép đo theo DOM mới |
| 2 | Trạng thái đã chọn / chưa chọn tới công nghệ trợ giúp mà **không có hai nguồn cùng ghi** `aria-checked` (thư viện và `pt`) | **giữ** ý: `<input>` gốc tự mang trạng thái, component không ghi `aria-checked`. Hết đối tượng ở phần thư viện | [CK] `radio ĐÃ CHỌN → aria-checked="true" của thư viện còn nguyên trên <input>`; `radio CHƯA CHỌN → aria-checked="false" của thư viện vẫn có mặt, pt không gỡ mất` — phép đo đổi sang thuộc tính `checked` của `<input>` |
| 3 | `indeterminate` đặt nhầm lên radio không sinh `aria-checked="mixed"` | **bỏ có chủ đích.** hết đối tượng — `core-radio` không có input `indeterminate`, nên không có cách đặt nhầm | [CK] `indeterminate đặt nhầm lên radio KHÔNG sinh ra aria-checked="mixed" đè lên thư viện` |
| 4 | Giá trị từ form control vẽ lại được sau lượt dựng đầu (zoneless, `OnPush`) | **giữ** — theo NXT: mỗi phương án đặt lại `checked` theo giá trị của nhóm sau mỗi lần vẽ | [CK] `control.setValue("a") SAU lượt dựng đầu → <input>.checked thành true`; `control chuyển sang lựa chọn khác SAU lượt dựng đầu → <input>.checked về false` |
| 5 | Mọi lựa chọn trong một nhóm ghi **cùng một** form control, so giá trị với `value` của từng lựa chọn | **giữ** — nhóm là accessor duy nhất, mỗi phương án chỉ có `value` | [CK] hai ca hàng 4 (ghi theo `value`); ghi vào control chung chưa có ca riêng — *chưa có ca* ở mức nơi dùng vì không nơi dùng nào |
| 6 | Radio không tự bỏ chọn khi bấm lại; `name` chung, thiếu `name` thì thành các ô tròn chọn nhiều | **giữ** — hành vi gốc; `name` tự sinh, hết input `name` bắt buộc | *chưa có ca* — ca ở unit test của component mới |
| 7 | Tab vào cả nhóm một lần; phím mũi tên di chuyển và chọn | **giữ** — hành vi gốc của trình duyệt trên radio chung `name`; bản đồ phím ở trên | *chưa có ca* — jsdom không mô phỏng, ca chạy trong Chromium (ADR-0130) |
| 8 | `error` suy từ control (`invalid && touched`): viền và `aria-invalid` trên **từng** `<input>` radio cùng nhóm | **giữ** ý, đổi chỗ: `aria-invalid` lên nhóm `radiogroup`, viền lỗi vẫn quanh từng nút | *chưa có ca* |
| 9 | `describedBy` — id dòng lỗi hay gợi ý do `FormRow` vẽ | **bỏ có chủ đích.** gợi ý và lỗi nay do chính nhóm vẽ và nối (`hint`, `error`); `FormRow` hết vai quanh nhóm | *chưa có ca* |
| 10 | Nhãn qua nội dung chiếu | **giữ** | *chưa có ca* |
| 11 | Xếp ngang từ `$bp-md` trở lên với khe riêng, dưới `$bp-md` xếp dọc một cột, dưới `$bp-xs` vùng bấm kéo hết bề rộng | **bỏ có chủ đích.** theo NXT — hướng do nơi dùng chọn bằng `orientation`, không đổi theo điểm ngắt; nhóm ngang tự xuống dòng khi hết chỗ. Spec cũ đòi, mã cũ chưa làm | *chưa có ca* |
| 12 | Cỡ `sm`/`md` của `Check`, `inputId`, `type`, `checked`/`checkedChange` không-control | **bỏ có chủ đích.** một cỡ theo NXT; `inputId` và `type` hết nghĩa khi tách component; nhóm luôn là accessor nên không có chế độ không-control | *chưa có ca* |
| 13 | Nhóm tối đa "khoảng bảy" lựa chọn (spec cũ) | **bỏ có chủ đích.** theo NXT: tối đa tám. Hướng dẫn, không phải điều kiện máy kiểm | — |

Việc cho `test-engineer` ở lượt thay: các ca *chưa có ca* viết ở unit test của component mới, vì không có nơi dùng để viết ở mức màn; đổi các ca hàng 1, 2 theo bảng.

## Lịch sử quyết định

| Ngày | Giá trị cũ → giá trị mới | Vì sao |
| --- | --- | --- |
| 2026-11-11 | Vòng focus ngoài; vô hiệu đổi màu → vòng 2px vẽ trong; vô hiệu mờ 0.4 | Fiori Horizon (lô 0b) |
| 2026-11-11 | Bảng *Độ lệch so với NXT* → bảng *Ngoại lệ so với Fiori* | Thứ bậc Fiori → NXT (ADR-0139, ADR-0140) |
| 2026-11-13 | Hình Horizon (`sap.m.RadioButton`: focus vẽ trong, mờ 0.4) → hình iOS suy ra từ ô tick: nút tròn, viền `--core-color-border-strong`, đã chọn nền `--core-color-bg-primary`, focus là bóng, mờ `--core-opacity-disabled`. Bảng *có thật hôm nay* đọc lại theo `radio-group/src/radio-group.ts`; harness không còn | ADR-0143 quyết định 5, 10, 11 |
| 2026-11-16 | Dòng *Mốc nguồn* *tự dựng* → trang HIG `toggles` (mục nút chọn của macOS); thêm `Cần chốt` 7 về trần số phương án; bảng *Ngoại lệ* giữ *Không có* | Bảng dịch hàng 54; hiện trạng giữ theo [ADR-0153](../../adr/0153-nguon-hinh-thuc-la-apple-hig-components-dich-sang-web-muc-macos-la-chuan-luat-web-giu-tren-hig-khong-vat-lieu-kinh-khong-tai-san-apple.md) quyết định 9 tới khi người dùng chốt; không đổi giá trị token |
| 2026-11-17 | Legend `--core-radio-group-label-text` → `--core-color-text-default` thành `--core-color-text-label` | Nhãn trường một màu trong form (bảng dịch hàng 13); kiểm HIG-web 2026-11-16 thấy legend đậm hơn nhãn `FormField` đặt cạnh. Mặc định theo đề xuất, người dùng chưa duyệt riêng |
