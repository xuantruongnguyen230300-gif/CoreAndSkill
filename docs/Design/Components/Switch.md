---
kind: luat
scope: core
verified: chua-doi-chieu
---

# Switch

🚧 **ĐÃ CHỐT — ĐANG THI CÔNG.** Mã `Switch` đã về ngày 2026-11-10 — component và harness theo entry point `switch` của NXT; không thay component cũ nào ([ADR-0131](../../adr/0131-thay-primeng-bang-component-tu-so-huu-theo-nxt-design-go-primeng-trong-lo-dau-roi-thay-tai-cho-trong-shared-components.md) quyết định 10, pha 3). **Hình thức trong mã còn kiểu Horizon chép từ NXT**; hình đích là spec này, theo [ADR-0143](../../adr/0143-nguon-hinh-thuc-ios-don-gian-tu-dung-tren-token-va-cdk-bo-fiori-nxt-ha-co-tep-sinh-go-cong-cu-chep-mat-do-gon-menu-thu-hep.md). Nhãn còn `🚧` vì chưa ai mở tệp này ra đối chiếu trọn từng mục với mã (bảng dưới đọc lại neo 2026-11-12); `verified:` giữ `chua-doi-chieu`.

**Hình đích (ADR-0143):** rãnh viên thuốc `--core-radius-pill` với núm trượt bằng `transform`; rãnh tắt `--core-color-bg-switch-off`, bật `--core-color-bg-primary`; vô hiệu = cả công tắc mờ `--core-opacity-disabled`; vòng focus là bóng quanh rãnh. Hình khối: [`../DESIGN.md`](../DESIGN.md) §5.1.

| Mục trong spec | Có thật hôm nay (đọc mã 2026-11-12) | Còn nợ → sẽ thành |
| --- | --- | --- |
| Lớp và selector | Mã chép từ NXT: `src/FE/src/app/shared/components/switch/src/switch.ts`, chuỗi `selector: 'core-switch',`, chuỗi `export class CoreSwitch implements ControlValueAccessor` | Không còn nợ |
| `ControlValueAccessor` | `switch/src/switch.ts`, chuỗi `implements ControlValueAccessor` | Không còn nợ |
| Nút công tắc, tên truy cập | `switch/src/switch.ts`, chuỗi `role="switch"`, chuỗi `[attr.aria-checked]="checked()"`, chuỗi `aria-hidden="true">{{ checked() ? onText() : offText() }}` (chữ trạng thái ẩn với trình đọc, vì `aria-checked` đã nói) | Không còn nợ |
| API vào–ra | `switch.ts`, chuỗi `readonly checked = model(false);`, chuỗi `readonly label = input.required<string>();`, chuỗi `readonly onText = input('Bật');` | `onText`, `offText` là chữ tiếng Việt cài sẵn trong mã sinh, không qua `TranslateService`; khoá `chung.bat`, `chung.tat` đã có ở `src/FE/public/i18n/vi.json` (chuỗi `"bat": "Bật"`) — nơi dùng truyền vào hai input khi cần |
| Style | `src/FE/src/app/shared/components/switch/src/switch.css`, chuỗi `@layer core.components`, chuỗi `--core-switch-track-height`; chỉ đọc `--core-switch-*` và token ngữ nghĩa. Không còn `_token.scss` riêng | Không còn nợ |
| Harness | **Không còn.** Không tệp `*.harness.ts` dưới `src/FE/src/app/shared/components/switch/` (đọc mã 2026-11-12) | `test-engineer` quyết |
| Test | `src/FE/src/app/shared/components/switch/src/switch.spec.ts`, chuỗi `describe('CoreSwitch'`, chuỗi `describe('CoreSwitch with Angular forms'` | Không còn nợ |
| Nơi dùng | Chưa màn nào dùng ngoài trang trưng bày (đọc mã 2026-11-12: `<core-switch` chỉ ở `platform/trung-bay/`) | Không còn nợ |
| Hình thức | `src/FE/src/app/shared/components/switch/src/switch.scss`, chuỗi `transition: transform var(--core-motion-duration-normal) var(--core-motion-ease-standard);`, chuỗi `transform: translateX(#{tp.$knob-travel});` | Chưa đối chiếu lại với bảng *Token dùng* |
| Chỉ đọc: rãnh trong suốt viền nét đứt, vòng focus vẫn hiện (viết 2026-11-17; mục *Trạng thái riêng*, dòng `readonly`) | Có (đọc mã 2026-11-17): `switch/src/switch.scss`, chuỗi `border: var(--core-border-width-default) dashed tp.$track-border-readonly;` — viền nét đứt thật, vòng focus là bóng; `switch/src/_token.scss`, chuỗi `$thumb-bg-readonly: var(--core-switch-thumb-bg-readonly, var(--core-color-icon-subtle));` — sửa sau lần đo 2026-11-16 thấy vòng focus bị viền chỉ đọc đè | Chưa đo lại bằng trình duyệt — `test-engineer` |
| Nhãn trên (`labelPosition="top"`) màu nhãn trường (viết 2026-11-17) | Có (đọc mã 2026-11-17): `switch/src/_token.scss`, chuỗi `$label-text-top: var(--core-switch-label-text, var(--core-color-text-label));` — sửa sau lần đo 2026-11-16 thấy nhãn trên đậm hơn nhãn `FormField` | Chưa đo lại bằng trình duyệt — `test-engineer` |

**Nền:** tự dựng — một `<button role="switch">` gốc của trình duyệt, không bọc thư viện, không cần CDK. Hành vi bàn phím (Space, Enter) là hành vi native của `<button>`, nên không có phần "khó" nào theo [`../COMPONENTS.md`](../COMPONENTS.md) §4. Thư mục `src/FE/src/app/shared/components/switch/`.

**Mốc nguồn:** HIG `toggles`, mục công tắc của macOS (đọc 2026-11-16); giá trị: bản xem trước đã duyệt 2026-11-13, khối "Hàng cài đặt có công tắc kiểu iOS"; token: nhóm `--core-switch-*`.

---

## Mục đích

Bật hoặc tắt **một** thiết lập và thấy ngay nó đang bật hay tắt, với thay đổi có hiệu lực tức thì — không chờ bấm Lưu.

## Khi nào dùng / khi nào KHÔNG dùng

| Dùng | Không dùng |
| --- | --- |
| Thiết lập áp dụng ngay: nhận thông báo qua email, tự chuyển sang đơn kế tiếp sau khi duyệt, hiện cột đã ẩn | 🛑 Lựa chọn trong form chỉ có hiệu lực khi bấm Lưu → [`Checkbox.md`](./Checkbox.md). Công tắc hứa "xong rồi"; ô đánh dấu nói "chờ Lưu" |
| Trang cài đặt, panel tuỳ chọn, hộp thoại cấu hình — nơi trạng thái hiện tại phải nhìn thấy được | 🛑 Không rõ công tắc thể hiện trạng thái hay hành động → [`Checkbox.md`](./Checkbox.md) hoặc [`Button.md`](./Button.md) |
| | 🛑 Chọn đúng một trong nhiều giá trị → [`RadioGroup.md`](./RadioGroup.md) hoặc [`Segmented.md`](./Segmented.md); chọn nhiều → `core-checkbox-group` của [`Checkbox.md`](./Checkbox.md) |
| | 🛑 Hành động phá huỷ hay tốn kém cần xác nhận (khoá tài khoản nhân viên) → nút [`Button.md`](./Button.md) cộng hộp xác nhận của [`Dialog.md`](./Dialog.md). Một cú gạt không phải chỗ cho câu hỏi "chắc chứ?" |

**Vì sao ranh giới nằm ở "hiệu lực ngay":** người dùng đọc công tắc như một công tắc đèn — gạt là xong. Đặt công tắc vào form có nút Lưu làm họ gạt rồi rời trang, tưởng đã lưu.

## Biến thể

Không có biến thể hình thức. Hai cách đặt nhãn và một công tắc phụ:

| Cấu hình | Dùng khi | Không dùng khi |
| --- | --- | --- |
| `labelPosition="start"` (mặc định) | Danh sách thiết lập: nhãn bên trái, công tắc ngay sau nhãn | Đứng trong lưới form cạnh các ô có nhãn trên |
| `labelPosition="top"` | Lưới form, hộp thoại cấu hình, cạnh [`FormField.md`](./FormField.md) — nhãn trên, cùng kiểu chữ **và cùng màu** nhãn của ô nhập (`--core-color-text-label`) | Danh sách thiết lập dài |
| `showState` | Nhãn là danh từ chưa nói bật nghĩa là gì ("Chế độ duyệt nhanh") — hiện chữ "Bật"/"Tắt" sau công tắc | Nhãn đã là câu khẳng định rõ ("Tự chuyển sang đơn kế tiếp") |

**Không đặt chữ trong rãnh** (khó bản địa hoá) và **không có biến thể màu** xanh/đỏ: dùng màu trạng thái để trang trí một lựa chọn làm màu mất nghĩa — [`../DESIGN.md`](../DESIGN.md) §2.

## Kích thước

**Một cỡ duy nhất, không có `sm`/`md`** — công tắc không ở trong hàng control.

| Khoản | Token |
| --- | --- |
| Bề rộng · chiều cao rãnh | `--core-switch-width` · `--core-switch-height` |
| Cỡ núm · khoảng hở núm tới mép rãnh · quãng trượt | `--core-switch-knob-size` · `--core-switch-knob-offset` · `--core-switch-knob-travel` |
| Vùng bấm tối thiểu của nút | Cao `--core-size-control-sm`, nới bằng `padding` quanh rãnh ([`../DESIGN.md`](../DESIGN.md) §5.2) — nút là vùng bấm, rãnh bên trong là thứ nhìn thấy |
| Khe nhãn – công tắc – chữ trạng thái | `--core-space-gap-sm`; khe hàng gợi ý `--core-space-gap-xs` |

Giá trị hàng `switch` ở [`../DESIGN.md`](../DESIGN.md) §12.4. Rãnh, núm, vùng bấm không đổi theo mật độ — Core chỉ có một mật độ ([`../DESIGN.md`](../DESIGN.md) §5.1).

## Trạng thái

| Trạng thái | Xử lý | Áp dụng |
| --- | --- | --- |
| `default` | Rãnh tắt `--core-switch-track-bg`, bo `--core-radius-pill`; núm `--core-switch-thumb-bg`, bóng `--core-elevation-xs`; nhãn `--core-switch-label-text`, vai chữ `--core-typography-body-md-size`/`-weight` (nhãn trên là **nhãn trường**: `--core-typography-label-xs-size`/`-weight`, màu `--core-color-text-label` như nhãn `FormField` — mặc định theo đề xuất 2026-11-17, người dùng chưa duyệt riêng); gợi ý `--core-switch-hint-text`, vai chữ `--core-typography-caption-sm-size`/`-weight`; chữ trạng thái `--core-switch-state-text` | Có |
| `hover` | Bọc `@media (hover: hover)`. Chỉ khi **bật**: rãnh `--core-switch-track-bg-checked-hover`. Khi tắt: **không đổi màu** — giữ tương phản của núm với rãnh ở mọi theme. Con trỏ `pointer` trên nút và nhãn. Đổi tức thì, không chuyển tiếp | Có |
| `focus-visible` | Bóng `--core-focus-ring-width` màu `--core-focus-ring-color` **quanh rãnh**, không quanh vùng bấm lớn hơn | Có |
| `active` | **Không áp dụng.** Công tắc đổi ngay lúc thả; không có trạng thái nhấn riêng | — |
| `disabled` | Thuộc tính `disabled` gốc (từ `disabled` của component hoặc `setDisabledState` của form control). Không nhận focus, bị bỏ qua khi Tab. **Cả công tắc mờ** `--core-opacity-disabled`, con trỏ `not-allowed`, giữ màu bật/tắt — **vẫn thấy vị trí bật/tắt**. Cần cho người dùng bàn phím đọc được lý do khoá thì dùng `readonly` | Có |
| `loading` | **Không áp dụng.** NXT không có: thiết lập lưu nền thì nơi dùng khoá công tắc bằng `disabled`, báo kết quả bằng vùng đọc-lên (`Alert.md`), và trả công tắc về giá trị cũ khi lưu hỏng. Xem `Cần chốt` #2 | — |
| `error` | **Không áp dụng.** Công tắc có hiệu lực ngay và không có giá trị "sai"; lỗi lưu báo ở cấp trang bằng [`Alert.md`](./Alert.md) | — |
| `empty` | **Không áp dụng.** Luôn có giá trị bật hoặc tắt | — |

| Trạng thái riêng | Xử lý |
| --- | --- |
| Bật (`checked`) | `checked` `true`: rãnh `--core-switch-track-bg-checked`, núm trượt về cuối hướng đọc bằng `transform: translateX` quãng `--core-switch-knob-travel`, đảo dấu ở chữ viết phải-sang-trái |
| Chỉ đọc (`readonly`) | Thấy giá trị, **vẫn nhận focus**, bấm / Space / Enter không đổi, `aria-readonly="true"`. Hình chỉ đọc chung của control nhập ([`FormField.md`](./FormField.md), dòng `readonly`; người dùng chốt 2026-11-17): rãnh **nền trong suốt** `--core-switch-track-bg-readonly`, **viền nét đứt** `--core-border-width-default` màu `--core-switch-track-border-readonly`; núm `--core-switch-thumb-bg-readonly` → `--core-color-icon-subtle` — màu thấy được trên rãnh trong suốt, như dấu tick của ô tick chỉ đọc — giữ vị trí bật/tắt; con trỏ mặc định. **Vòng focus vẫn vẽ** như `focus-visible`: viền nét đứt là viền thật, vòng focus là bóng quanh rãnh — hai thứ không đè nhau |

**Bật và tắt phân biệt bằng vị trí núm, không chỉ bằng màu rãnh** — WCAG 1.4.1. Núm trượt `transform` trong `--core-motion-duration-normal` với `--core-motion-ease-standard`; về 0 khi `prefers-reduced-motion: reduce` theo [`../DESIGN.md`](../DESIGN.md) §7 *Giảm chuyển động* (không nhánh riêng).

## Token dùng

Tầng component — [`../DESIGN.md`](../DESIGN.md) §12.4 hàng `switch`, không chép giá trị:

| Nhóm | Token (mặc định) |
| --- | --- |
| Hình | `--core-switch-width`, `--core-switch-height`, `--core-switch-knob-size`, `--core-switch-knob-offset`, `--core-switch-knob-travel`, `--core-switch-radius` → `--core-radius-pill` |
| Rãnh | `--core-switch-track-bg` → `--core-color-bg-switch-off`; `--core-switch-track-bg-checked` → `--core-color-bg-primary`; `--core-switch-track-bg-checked-hover` → `--core-color-bg-primary-hover`; `--core-switch-track-bg-readonly` → `--core-color-bg-input-readonly` (trong suốt); `--core-switch-track-border-readonly` → `--core-color-border-input-readonly` |
| Núm | `--core-switch-thumb-bg` → `--core-color-bg-switch-thumb`; `--core-switch-thumb-bg-readonly` → `--core-color-icon-subtle` |
| Chữ | `--core-switch-label-text` → `--core-color-text-default` (nhãn cạnh công tắc); nhãn trên dùng thẳng `--core-color-text-label`; `--core-switch-hint-text`, `--core-switch-state-text` → `--core-color-text-subtle` |

Tầng ngữ nghĩa đọc thẳng ([ADR-0133](../../adr/0133-css-component-doc-moi-token-ngu-nghia-khong-doc-nguyen-thuy-khong-doc-token-component-khac.md)):

| Nhóm | Token |
| --- | --- |
| Khoảng cách, kích thước | `--core-space-gap-xs`, `--core-space-gap-sm`, `--core-size-control-sm` (vùng bấm) |
| Chữ | `--core-typography-body-md-size`/`-weight`, `--core-typography-label-xs-size`/`-weight`, `--core-typography-caption-sm-size`/`-weight` |
| Đổ bóng, bo | `--core-elevation-xs` (núm), `--core-radius-pill` |
| Focus | `--core-focus-ring-width`, `--core-focus-ring-color` |
| Chuyển động, mờ | `--core-motion-duration-normal`, `--core-motion-ease-standard`, `--core-opacity-disabled` |

Chế độ màu cưỡng bức (`forced-colors: active`): rãnh viền `ButtonText`, tay gạt `ButtonText`, rãnh bật tô `Highlight`, khoá `GrayText` — màu hệ thống, không phải giá trị thô.

## Responsive

Component không có ngưỡng `$bp-*` riêng.

| Điều kiện | Hành vi |
| --- | --- |
| Nhãn dài | Tự xuống dòng; ở `labelPosition="start"` công tắc **giữ kích thước, không co** và đứng ngay sau nhãn |
| Không đủ chỗ cho nhãn và công tắc trên một hàng | Đổi sang `labelPosition="top"` — nơi dùng quyết, component không tự đổi |
| Chữ viết phải-sang-trái | Tay gạt trượt theo hướng đọc nhờ thuộc tính logic |

## Accessibility

| Khoản | Yêu cầu |
| --- | --- |
| Thẻ | `<button type="button" role="switch">` cộng `aria-checked="true\|false"`. 🛑 Không `<div role="switch">`, không `<input type="checkbox">` mặc áo công tắc |
| Tên truy cập | `<label for>` trỏ vào nút — `<button>` là phần tử gắn nhãn được, nên bấm vào nhãn cũng đổi trạng thái. `hideLabel` ẩn bằng lớp ẩn-về-thị-giác `.sr-only` nhưng **giữ trong cây accessibility** |
| Mô tả | `aria-describedby` = id của gợi ý khi có `hint` |
| Chỉ đọc | `aria-readonly="true"` (ARIA 1.2: `switch` kế thừa từ `checkbox`) |
| Chữ trạng thái | "Bật"/"Tắt" mang `aria-hidden="true"` — trình đọc màn hình đã đọc bật/tắt từ `aria-checked`, đọc thêm sẽ lặp |
| Rãnh, núm | Trang trí, `aria-hidden` |
| Focus | `:focus-visible` trên nút, vòng quanh rãnh (bảng `Trạng thái`) |
| Vùng bấm | ≥ 24×24px (WCAG 2.2 SC 2.5.8) — nút cao `--core-size-control-sm` |
| Kéo | Không bắt buộc kéo tay gạt: bấm là đủ (WCAG 2.5.7). Kéo bằng chuột / chạm chưa làm — `Cần chốt` #3 |
| Chữ | Mọi chuỗi đi qua i18n — [`../../wiki-core/fe/08-i18n.md`](../../wiki-core/fe/08-i18n.md); nơi gọi truyền nhãn, gợi ý đã dịch |

### Bản đồ phím

Mẫu WAI-ARIA APG *Switch*.

| Phím | Hành vi |
| --- | --- |
| `Tab` / `Shift+Tab` | Vào / ra nút. `disabled` bị bỏ qua; `readonly` vẫn nhận focus |
| `Space` | Đổi trạng thái (hành vi native của `<button>`) |
| `Enter` | Đổi trạng thái (native; APG cho phép) |
| `Space` / `Enter` khi `readonly` | Không đổi |

Không tự viết xử lý phím: cả hai đến từ sự kiện `click` native của `<button>`.

## API

Selector `core-switch`, lớp `SwitchComponent`, tệp `switch.component.ts` ([`../../quy-uoc/fe-ui-conventions.md`](../../quy-uoc/fe-ui-conventions.md) §1.5). Cài `ControlValueAccessor`: nhận `[formControl]`, `formControlName`, `[(checked)]`; đăng ký bằng `inject(NgControl, { self: true, optional: true })` rồi `valueAccessor = this` ([`../../quy-uoc/fe-ui-conventions.md`](../../quy-uoc/fe-ui-conventions.md) §6.1), không `providers` với `NG_VALUE_ACCESSOR`.

Checklist ở [`../../wiki-core/fe/05-component-library.md`](../../wiki-core/fe/05-component-library.md) §6.1, luật F70 — đúng tám dòng:

| # | Mục | Có / không áp dụng | Tên input, output, slot, khoá dịch, token hoặc lý do |
| --- | --- | --- | --- |
| 1 | Bốn quy ước | Có | `input()`/`model()` dạng hàm; `input.required` chỉ cho `label`; tên trung tính nghiệp vụ; không `ViewChild` |
| 2 | Điểm mở rộng | Không áp dụng | nhãn và gợi ý là chuỗi ngắn, không có thân, ô hay mục do nơi dùng quyết; lý do ở đoạn trên |
| 3 | `ControlValueAccessor` | Có | — |
| 4 | `input()`, `model()`, `output()` | Có | `model` cho `checked`; còn lại `input()`; không `output` riêng |
| 5 | Chuỗi ghi đè qua khoá dịch | Có | hai chuỗi mặc định `onText`, `offText` — khoá `chung.bat`, `chung.tat` |
| 6 | Token tầng component | Có | nhóm `--core-switch-*` ở bảng *Token dùng*; hàng `switch` ở [`../DESIGN.md`](../DESIGN.md) §12.4 |
| 7 | Harness | Có | mục dưới |
| 8 | API công khai ổn định | Có | Đổi tên hay kiểu một input, bỏ một khoá dịch là thay đổi phá vỡ: mục *Dự án phải làm gì* trong `CHANGELOG.md` ([`../../quy-uoc/repo-artifact.md`](../../quy-uoc/repo-artifact.md) §15.2) |

Chi tiết:

| Tên | Chiều | Kiểu | Mặc định | Ghi chú |
| --- | --- | --- | --- | --- |
| `checked` | `model` | `boolean` | `false` | Hai chiều `[(checked)]`. Gắn control thì giá trị đến qua `writeValue` (`null` coi là `false`). Mặc định `false`: quên khai thì ra công tắc tắt — hướng an toàn |
| `label` | `input.required` | `string` | — | Thiết lập được điều khiển, dạng khẳng định: "Nhận thông báo qua email". Bắt buộc: công tắc không nhãn là công tắc không tên |
| `labelPosition` | `input` | `'start' \| 'top'` | `'start'` | Xem bảng *Biến thể* |
| `hideLabel` | `input` | `boolean` | `false` | Ẩn nhãn khỏi màn hình, giữ cho trình đọc màn hình — công tắc trong ô bảng đã có tiêu đề cột. Khi dùng, đặt `coreTooltip` trùng nhãn ở nơi dùng |
| `hint` | `input` | `string \| null` | `null` | Hệ quả tức thì của thiết lập, nối bằng `aria-describedby` |
| `showState` | `input` | `boolean` | `false` | Hiện chữ trạng thái sau công tắc |
| `onText` | `input` | `string \| null` | `null` | Chữ khi bật; `null` = câu từ khoá `chung.bat` |
| `offText` | `input` | `string \| null` | `null` | Chữ khi tắt; `null` = câu từ khoá `chung.tat` |
| `disabled` | `input` | `boolean` | `false` | Gộp với `disabled` của form control; vẫn thấy giá trị |
| `readonly` | `input` | `boolean` | `false` | Thấy giá trị, focus được, không đổi được |

Không có `output` riêng: sự kiện đổi giá trị đi qua `checkedChange` của `model()` và `valueChanges` của form control. **`checkedChange` phát khi người dùng đổi hoặc nơi dùng đặt `checked`**, không phát khi `disabled` hay `readonly` chặn cú bấm. Công tắc **lưu lên máy chủ** nghe `checkedChange` rồi gọi API; nếu lưu hỏng, nơi dùng đặt `checked` về giá trị cũ.

Không có nội dung chiếu: nhãn và gợi ý là chuỗi. Lý do: nhãn công tắc là một câu khẳng định ngắn, không chứa liên kết; cần nhãn có liên kết là dấu hiệu nên dùng [`Checkbox.md`](./Checkbox.md) cộng `<ng-content>`.


### Khoá i18n

| Khoá | Câu | Dùng ở |
| --- | --- | --- |
| `chung.bat` | Bật | Chữ trạng thái khi bật, nếu `onText` là `null` |
| `chung.tat` | Tắt | Chữ trạng thái khi tắt, nếu `offText` là `null` |

Hai khoá thêm vào cả `vi.json` lẫn mọi ngôn ngữ khác của tầng `public/i18n/` cùng lượt dựng (luật F23). Dự án hạ nguồn ghi đè bằng khai lại đúng khoá ở tầng dự án.

### Harness

Dựng trên `@angular/cdk/testing`, để spec nơi dùng thao tác công tắc mà không bám DOM bên trong.

| Lớp | `hostSelector` | Thành viên |
| --- | --- | --- |
| `SwitchHarness` | `core-switch` | `with({ label?, checked? })`; `isChecked()`, `isDisabled()`, `isReadonly()`; `getLabelText()`, `getHint()`, `getStateText()`; `toggle()`, `check()`, `uncheck()`, `focus()`, `blur()`, `isFocused()` |

`toggle()`, `check()`, `uncheck()` không làm gì khi công tắc `readonly` hay `disabled`; `isChecked()` đọc `aria-checked` của nút.

## Ngoại lệ so với nguồn hình thức

Không có. Rãnh với núm trượt, nhãn đi cùng và phạm vi "thiết lập muốn nhấn mạnh" khớp mục công tắc của `toggles` ở macOS; rãnh tắt dưới ngưỡng không phải chữ là ngoại lệ có tên của LW3 (bảng dịch hàng 10, `../DESIGN.md` §12.7 hàng 4).

## Ổn định bố cục, hiệu năng

- **Bố cục:** không trạng thái nào đổi kích thước hay vị trí của công tắc hay nhãn liền kề: núm trượt bằng `transform` trong rãnh cố định; chữ trạng thái `showState` đứng sau công tắc (cuối hàng), nên đổi "Bật"/"Tắt" không đẩy công tắc hay nhãn; `disabled`, `readonly` chỉ đổi màu và độ mờ. Dòng gợi ý `hint` **giữ chỗ cố định** chiều cao một dòng chữ `--core-typography-caption-sm-size` (rỗng khi không dùng); gợi ý dài hơn một dòng cắt bằng "…" và mô tả đầy đủ nằm trong `aria-describedby` (người dùng chốt 2026-11-13).
- **Hiệu năng:** theo [ADR-0146](../../adr/0146-ngan-sach-hieu-nang-fe-co-trang-toi-da-100-dom-luoi-3000-do-cpu-4x-tren-may-dev-cam-backdrop-filter-bong-hai-lop.md): núm trượt chỉ `transform`; bóng duy nhất là `--core-elevation-xs` của núm; không `backdrop-filter`.

## Do / Don't

- ✅ Nhãn khẳng định, nói thiết lập được điều khiển: "Nhận thông báo qua email". Không "Bật/tắt thông báo" (chữ "bật/tắt" thừa), không câu phủ định.
- ✅ Không đổi nhãn theo trạng thái ("Đang bật" / "Đang tắt" không thuộc nhãn).
- ✅ `hint` nói hệ quả tức thì: "Áp dụng ngay cho mọi đơn đang chờ bạn duyệt."
- ✅ Thiết lập lưu lên máy chủ: báo kết quả ngắn bằng vùng đọc-lên ("Đã bật thông báo qua email.") và trả công tắc về giá trị cũ nếu lưu hỏng.
- ✅ Gắn qua `[formControl]` / `formControlName` trong form cài đặt; `[(checked)]` cho trạng thái cục bộ.
- ❌ Không đặt công tắc vào form có nút Lưu — dùng [`Checkbox.md`](./Checkbox.md).
- ❌ Không đặt công tắc trong `Toolbar` hay thanh trạng thái — đặt ở thân trang, form, hộp thoại (hàng 76 bảng dịch, HIG `toggles` mục macOS).
- ❌ Không đặt chữ trong rãnh; không tô màu xanh/đỏ cho lựa chọn.
- ❌ Không dùng công tắc cho hành động phá huỷ.
- ❌ Không để công tắc `disabled` mang lý do khoá chỉ trong tooltip — người dùng bàn phím không tới được; dùng `readonly` cộng `hint`.

## Cần chốt

| # | Câu hỏi | Ai trả lời được |
| --- | --- | --- |
| 1 | **Đã trả lời 2026-11-16 (người dùng):** cặp *rãnh công tắc tắt trên bề mặt* dưới 3:1 ở cả hai theme là ngoại lệ có tên của LW3 — [`../DESIGN.md`](../DESIGN.md) §12.7 hàng 4; kênh thứ hai là vị trí núm và nhãn chữ bên cạnh (SC 1.4.1). Spec dùng `--core-color-bg-switch-off` như đã duyệt | Đã trả lời |
| 2 | Có thêm input `busy` (khoá + `aria-busy`) cho thiết lập lưu nền không? Mã hôm nay để nơi dùng tự khoá bằng `disabled`. Rủi ro: mỗi nơi dùng tự bịa một kiểu "đang lưu" | Dự án đầu tiên có thiết lập lưu nền |
| 3 | Kéo tay gạt bằng chuột / chạm — chưa làm. Bấm đủ và đạt WCAG 2.5.7 | Khi có phản hồi người dùng cảm ứng |
| 4 | Công tắc `disabled` không nhận focus nên người dùng bàn phím không đọc được lý do khoá; `readonly` thay được nhưng đổi hình thức. Chấp nhận như `Checkbox`, hay chuẩn hoá một quy tắc chung cho mọi control khoá | `design-expert`, cùng câu hỏi ở [`Checkbox.md`](./Checkbox.md) |

## Danh sách hành vi của bản cũ và phân loại

[ADR-0131](../../adr/0131-thay-primeng-bang-component-tu-so-huu-theo-nxt-design-go-primeng-trong-lo-dau-roi-thay-tai-cho-trong-shared-components.md) quyết định 17, [`../../wiki-core/fe/05-component-library.md`](../../wiki-core/fe/05-component-library.md) §11.2: **không có.** Cột *thay cho* của hàng `switch` là `—`; không component cũ nào bị xoá, không nơi dùng nào phải chuyển, không ca ghim nào đổi. Khi một màn dùng công tắc lần đầu, hành vi của nó là bảng *Trạng thái* và *Bản đồ phím* ở trên.

## Lịch sử quyết định

| Ngày | Giá trị cũ → giá trị mới | Vì sao |
| --- | --- | --- |
| 2026-11-11 | Thời lượng trượt theo token NXT → 125 ms `ease-in-out`; vòng focus vẽ trong; vô hiệu mờ 0.4 | Fiori `Switch.less` (lô 0b) |
| 2026-11-11 | Bảng *Độ lệch so với NXT* → bảng *Ngoại lệ so với Fiori* | Thứ bậc Fiori → NXT (ADR-0139, ADR-0140) |
| 2026-11-12 | Bảng *có thật hôm nay* theo mã sinh (`switch/src/switch.ts`); trượt 125 ms và cỡ Compact từ "chưa đối chiếu" → có; harness không còn; khoá `chung.bat`, `chung.tat` đã vào `vi.json` (nơi dùng truyền vào `onText`, `offText`) | Mã đã về (lô 2 Form 3B); phiên chính chốt theo uỷ quyền 2026-11-12 |
| 2026-11-13 | Hình Horizon (`sap.m.Switch`: rãnh 2.75rem, núm viên thuốc, trượt 125 ms `ease-in-out`, vòng focus vẽ trong, mờ 0.4) → hình iOS: rãnh/núm theo token `--core-switch-*` (hàng `switch` §12.4), trượt `transform` `--core-motion-duration-normal`, vòng focus là bóng, mờ `--core-opacity-disabled`. Bỏ hai bảng ngoại lệ, thêm bảng *Ngoại lệ so với nguồn hình thức* (không có) | ADR-0143 quyết định 5, 10, 11 |
| 2026-11-16 | Dòng *Mốc nguồn* bản xem trước → trang HIG `toggles` (mục công tắc của macOS); `Cần chốt` 1 (rãnh tắt dưới 3:1) chuyển thành đã trả lời — ngoại lệ có tên của LW3; bảng *Ngoại lệ* giữ *Không có* | Đọc `toggles` ngày 2026-11-16; `../DESIGN.md` §12.7 hàng 4; không đổi giá trị token; [ADR-0153](../../adr/0153-nguon-hinh-thuc-la-apple-hig-components-dich-sang-web-muc-macos-la-chuan-luat-web-giu-tren-hig-khong-vat-lieu-kinh-khong-tai-san-apple.md) quyết định 11, 12 |
| 2026-11-17 | Chỉ đọc: rãnh nền ô chỉ đọc, viền vẽ bằng bóng trong, núm `--core-color-bg-switch-thumb` → rãnh trong suốt, viền nét đứt, núm `--core-color-icon-subtle`, vòng focus vẫn hiện; nhãn trên `--core-color-text-default` → `--core-color-text-label` như nhãn trường | Người dùng chốt hình chỉ đọc chung 2026-11-17; nhãn trường một màu — mặc định theo đề xuất, người dùng chưa duyệt riêng (bảng dịch hàng 13); kiểm HIG-web 2026-11-16 |
