---
kind: luat
scope: core
verified: chua-doi-chieu
---

# Checkbox

🚧 **ĐÃ CHỐT — ĐANG THI CÔNG.** Mã `Checkbox` đã về — hai component và harness theo entry point `checkbox` của NXT, thay phần ô đánh dấu của `Check` ([ADR-0131](../../adr/0131-thay-primeng-bang-component-tu-so-huu-theo-nxt-design-go-primeng-trong-lo-dau-roi-thay-tai-cho-trong-shared-components.md) quyết định 10; phần nút chọn một đi sang [`RadioGroup.md`](./RadioGroup.md)). Spec `Check` đã rút ngày 2026-11-10 theo [`../COMPONENTS.md`](../COMPONENTS.md) §8. **Hình thức trong mã còn kiểu NXT** (ô gốc tô bằng `accent-color`); hình đích là spec này, theo [ADR-0143](../../adr/0143-nguon-hinh-thuc-ios-don-gian-tu-dung-tren-token-va-cdk-bo-fiori-nxt-ha-co-tep-sinh-go-cong-cu-chep-mat-do-gon-menu-thu-hep.md). Chưa có người mở tệp này ra đối chiếu trọn với mã nên `verified:` giữ `chua-doi-chieu`; nhãn còn `🚧` vì bảng dưới mới đọc lại các mục nó nêu.

**Hình đích (ADR-0143):** ô vuông bo `--core-radius-check`, viền `--core-border-width-control` màu `--core-color-border-strong`; đã chọn nền `--core-color-bg-primary` kèm dấu tick; vòng focus là bóng quanh ô; vô hiệu = cả control mờ `--core-opacity-disabled`; nhãn bên phải. Nhãn và điều kiện của từng ô ở các màn (ma trận phân quyền D12) giữ nguyên.

| Mục trong spec | Có thật hôm nay (đọc mã 2026-11-13) | Còn nợ → sẽ thành |
| --- | --- | --- |
| Hai lớp và selector | `src/FE/src/app/shared/components/checkbox/src/checkbox.ts`, chuỗi `selector: 'core-checkbox',`, chuỗi `selector: 'core-checkbox-group',`, chuỗi `export class CoreCheckbox implements ControlValueAccessor`, chuỗi `export class CoreCheckboxGroup` | Không còn nợ |
| Ô gốc, hỗn hợp, chỉ đọc | `checkbox/src/checkbox.ts`, chuỗi `type="checkbox"`, chuỗi `readonly indeterminate = input(false, { transform: booleanAttribute });`, chuỗi `[attr.aria-readonly]="isReadonly() \|\| null"` | Không còn nợ |
| API vào–ra | `checkbox/src/checkbox.ts`, chuỗi `readonly toggled = output<{ checked: boolean; shiftKey: boolean }>();`, chuỗi `readonly error = input<string \| null>();`, chuỗi `readonly hint = input<string>();` | Không còn nợ |
| Chữ ẩn của nhóm | `checkbox/src/checkbox.ts`, chuỗi `readonly requiredLabel = input('(bắt buộc)');` — chữ tiếng Việt cài sẵn trong mã, không qua khoá dịch | Nơi dùng truyền chữ từ khoá `chung.batBuoc` (mục *Khoá i18n*) — `frontend-expert` |
| Style | `checkbox/src/checkbox.css`, chuỗi `@layer core.components`, chuỗi `accent-color: var(--core-checkbox-accent`; còn đọc `--core-border-width-strong` (token đã gỡ — [`../DESIGN.md`](../DESIGN.md) §12.5) | Vẽ ô và dấu tick bằng CSS theo bảng *Token dùng* — `frontend-expert` |
| Harness | `src/FE/src/app/shared/components/checkbox/checkbox.harness.ts`, chuỗi `export class CheckboxHarness` và `export class CheckboxGroupHarness` | Không còn nợ |
| Test | `checkbox/src/checkbox.spec.ts`, chuỗi `describe('CoreCheckbox'`, chuỗi `describe('CoreCheckboxGroup'` | Ca của hàng 5 và 12–14 ở bảng hành vi là *bỏ* nên không có ca ở đây |
| Luật F11 | `checkbox/src/checkbox.ts`, chuỗi `inject(CoreCheckboxGroup, { optional: true })` | Chưa kiểm lại F11 — cần quyết định của `architect`: thêm token cha của control ghép vào bảng *Token được inject trong component dumb* ở `05-gate.md` §8.8, hay đổi cách ô tìm nhóm |
| Nơi dùng | `src/FE/src/app/platform/quan-tri/phan-quyen/pages/ma-tran/ma-tran-phan-quyen.page.html`, chuỗi `<core-checkbox` | Không còn nợ |
| Hình thức | **Còn kiểu NXT**: `checkbox/src/checkbox.css`, chuỗi `accent-color: var(--core-checkbox-accent` | Ô vẽ bằng CSS, vòng focus là bóng, vô hiệu mờ — **nợ FE** |
| Chỉ đọc: ô trong suốt, viền nét đứt (người dùng chốt 2026-11-17; mục *Trạng thái riêng*, dòng `readonly`) | Có (đọc mã 2026-11-17): `checkbox/src/checkbox.scss`, chuỗi `.core-checkbox[data-readonly] .core-checkbox__input {` mang `border-style: dashed;` — sửa sau lần đo 2026-11-16 thấy ô chỉ đọc chưa chọn không phân biệt được | Chưa đo lại bằng trình duyệt (ma trận phân quyền ở chế độ chỉ xem) — `test-engineer` |
| Legend của nhóm màu nhãn trường (viết 2026-11-17) | Có (đọc mã 2026-11-17): `checkbox/src/_token.scss`, chuỗi `$group-label-text: var(--core-checkbox-group-label-text, var(--core-color-text-label));` — sửa sau lần đo 2026-11-16 thấy legend đậm hơn nhãn `FormField` | Chưa đo lại bằng trình duyệt — `test-engineer` |
| Nhóm con của "Chọn tất cả" thụt vào (viết 2026-11-17; mục *Biến thể*) | Có (đọc mã 2026-11-17): `checkbox/src/checkbox.scss`, chuỗi `.core-checkbox + .core-checkbox-group {` — nhóm đứng ngay sau một ô thụt `padding-inline-start` đúng `--core-checkbox-size` cộng `--core-space-gap-sm`; ca `checkbox/src/checkbox.hinh-thuc.spec.ts` đo mép ô con − mép ô cha (Chromium). Trang trưng bày `mau-checkbox` đã đặt ô cha ngay trước nhóm | Không còn nợ ở component |

**Nền:** tự dựng — ô `<input type="checkbox">` gốc của trình duyệt (`appearance: none`, ô và dấu tick vẽ bằng CSS), không bọc thư viện nào, không cần CDK. Lý do bỏ lớp bọc của bản cũ: bản cũ bọc PrimeNG vì `indeterminate` chỉ đặt được bằng property DOM; ở đây chính `<input>` gốc là phần tử nhận property đó, nên không còn hành vi "khó" nào theo [`../COMPONENTS.md`](../COMPONENTS.md) §4. Thư mục `src/FE/src/app/shared/components/checkbox/`.

**Mốc nguồn:** HIG `toggles` (đọc 2026-11-16); giá trị: bản xem trước đã duyệt 2026-11-13, khối "DATAGRID" (ô tick của cột chọn); token: nhóm `--core-checkbox-*`.

---

## Mục đích

Bật/tắt một lựa chọn độc lập, hoặc chọn nhiều mục trong một nhóm ngắn, có hiển thị trạng thái hỗn hợp của ô cha — rồi xác nhận bằng một hành động khác (Lưu, thao tác hàng loạt).

## Khi nào dùng / khi nào KHÔNG dùng

| Dùng | Không dùng |
| --- | --- |
| Lựa chọn có/không trong form, hiệu lực sau khi bấm Lưu — "Gửi email thông báo" | 🛑 Bật/tắt có hiệu lực **ngay**, không chờ Lưu → [`Switch.md`](./Switch.md) |
| Chọn nhiều giá trị trong một nhóm ngắn → `core-checkbox-group` | 🛑 Chọn đúng một trong vài giá trị → [`RadioGroup.md`](./RadioGroup.md); đổi chế độ xem → [`Segmented.md`](./Segmented.md) |
| Ô xác nhận bắt buộc trước khi gửi — `required` kèm `error` | 🛑 Danh sách lựa chọn dài (quá khoảng tám) hoặc cần tìm → `combobox` chọn nhiều |
| Chọn hàng trong [`Table.md`](./Table.md) và ô "chọn tất cả" ở tiêu đề cột (trạng thái hỗn hợp), nhãn ẩn bằng `hideLabel` | 🛑 Thực thi hành động có tác dụng phụ ngay khi bấm → [`Button.md`](./Button.md). Ô đánh dấu đổi giá trị mà gọi máy chủ luôn là bẫy cho người dùng bàn phím đang lướt qua |
| | 🛑 "Tất cả" ở cột chọn của bảng phân trang phía máy chủ — phạm vi "tất cả" (trang này hay toàn bộ kết quả) là quyết định nghiệp vụ của chủ bảng, không của ô |

**Bấm vào chữ phải ăn.** Nhãn là `<label>` bọc `<input>`, nên cả cụm ô + chữ là một vùng bấm. Một `<span>` đặt cạnh `<input>` trông giống hệt nhưng bấm không ăn, và không ai phát hiện cho tới khi có người dùng thật.

## Biến thể

Không có biến thể hình thức. Hai thành phần, và các cách dùng chúng:

| Thành phần | Dùng khi |
| --- | --- |
| `core-checkbox` | Một ô: có/không, ô xác nhận, ô chọn hàng |
| `core-checkbox-group` | Nhiều ô cùng một câu hỏi: `fieldset` + `legend`, gợi ý nhóm, **một** lỗi cho cả nhóm đặt dưới nhóm |

| Cách dùng | Cấu hình |
| --- | --- |
| Trong form | `label` hiển thị |
| Nhóm nhiều lựa chọn | `core-checkbox-group label="…"` bọc các `core-checkbox` |
| Ô xác nhận bắt buộc | `required` + `error` khi chưa chọn lúc gửi |
| Chọn hàng trong bảng | `hideLabel`, `label` nêu đủ hàng — "Chọn Nguyễn Văn An" |
| Chọn tất cả | `hideLabel`, `indeterminate` khi chọn một phần, `label` "Chọn tất cả". Khi ô cha đứng trên nhóm ô con (ngoài bảng), nhóm con **thụt vào** đúng `--core-checkbox-size` cộng `--core-space-gap-sm` — cùng phép cộng của gợi ý — để cấp cha, con thấy được bằng bố cục (bảng dịch hàng 18, 54) |
| Lựa chọn cần giải thích hệ quả | `label` + `hint` |

**Hình vuông là hợp đồng với người dùng, không phải trang trí:** vuông = chọn được nhiều, tròn = chọn được một ([`RadioGroup.md`](./RadioGroup.md)). Ô giữ hình vuông bo `--core-radius-check`; không bo tròn.

Nhãn đặt **bên phải** ô, khe `--core-space-gap-sm`. Không đặt nhãn bên trái: người dùng quét cột ô theo chiều dọc, nhãn bên trái làm mép ô so le theo độ dài chữ.

## Kích thước

**Một cỡ duy nhất, không có `sm`/`md`.**

| Khoản | Token |
| --- | --- |
| Cạnh ô | `--core-checkbox-size` (hàng `checkbox`, [`../DESIGN.md`](../DESIGN.md) §12.4) |
| Vùng bấm tối thiểu của `<label>` | `--core-size-control-sm` — nới bằng `min-block-size` và `min-inline-size` trên `<label>`, không bằng `margin` (`margin` không nhận sự kiện chuột — [`../DESIGN.md`](../DESIGN.md) §5.2) |
| Khe ô – nhãn | `--core-space-gap-sm` |
| Thụt của gợi ý và lỗi | Bề rộng ô cộng khe ô – nhãn, để chữ thẳng hàng với chữ nhãn chứ không với ô |

Ô và vùng bấm không đổi theo mật độ; Core chỉ có một mật độ — [`../DESIGN.md`](../DESIGN.md) §5.1.

## Trạng thái

Bảng đủ tám dòng; ba trạng thái riêng của control này (đã chọn, hỗn hợp, chỉ đọc) ngay dưới bảng.

| Trạng thái | Xử lý | Áp dụng |
| --- | --- | --- |
| `default` | Ô vuông cạnh `--core-checkbox-size`, nền `--core-color-bg-surface`, viền `--core-border-width-control` màu `--core-checkbox-border` → `--core-color-border-strong`, bo `--core-radius-check`; chữ nhãn `--core-checkbox-label-text`, vai chữ `--core-typography-body-md-size`/`-weight`. Gợi ý (`hint`) chữ `--core-checkbox-hint-text`, vai chữ `--core-typography-caption-size`/`-weight`, nằm **ngoài** `<label>` | Có |
| `hover` | Không đổi hình ô; `<label>` mang con trỏ `pointer`. Không đổi nền nhãn | Có |
| `focus-visible` | Bóng `--core-focus-ring-width` màu `--core-focus-ring-color` **quanh chính ô**, không ôm cả dòng | Có |
| `active` | **Không áp dụng.** Ô đổi ngay lúc thả; không có hình nhấn riêng | — |
| `disabled` | Thuộc tính `disabled` gốc — từ `disabled` của ô, `setDisabledState` của form control, hoặc `disabled` của nhóm. Không nhận focus, bị bỏ qua khi Tab. **Cả control mờ** `--core-opacity-disabled`, con trỏ `not-allowed`. Lý do khoá ghi vào nhãn hoặc `hint`; cần cho người dùng bàn phím đọc được lý do thì dùng `readonly` (dòng dưới bảng) | Có |
| `loading` | **Không áp dụng cho chính ô.** Lựa chọn xảy ra tại chỗ, không chờ máy chủ; việc lưu thuộc về nút Lưu của form. Bật/tắt phải gọi máy chủ ngay thì đó là [`Switch.md`](./Switch.md), không phải ô đánh dấu | — |
| `error` | Bật khi có `error`, hoặc `invalid`, hoặc nhóm cha có `error`, hoặc form control `invalid && touched`. Viền ô màu `--core-checkbox-border-invalid` → `--core-color-border-danger`; `aria-invalid="true"`. Kênh thứ hai là **chữ**: thông điệp có icon `error` ([`../Icons.md`](../Icons.md)) + chữ `--core-checkbox-error-text` → `--core-color-text-danger` — viền đỏ một mình không đủ ([`../DESIGN.md`](../DESIGN.md) §2). Lỗi của ô nằm dưới ô, **trên** gợi ý; lỗi của nhóm nằm dưới **cả nhóm** | Có |
| `empty` | **Không áp dụng.** Một nhóm không có ô nào là lỗi dữ liệu ở nơi gọi, không phải trạng thái của control; danh sách đến từ dữ liệu rỗng thì nơi gọi hiện [`EmptyState.md`](./EmptyState.md) thay cho cả nhóm | — |

| Trạng thái riêng | Xử lý |
| --- | --- |
| Đã chọn | `checked` `true`: nền `--core-checkbox-accent` → `--core-color-bg-primary`, viền cùng màu, dấu tick màu `--core-color-text-on-primary` |
| Hỗn hợp (`indeterminate`) | Property `indeterminate` trên `<input>` gốc; ô vẽ gạch ngang cùng nền đã chọn, trình duyệt báo `mixed` cho công nghệ trợ giúp. Gạch ngang phân biệt được với `disabled` kể cả với người mù màu. 🛑 **Hỗn hợp không phải giá trị thứ ba:** là cách hiển thị của ô cha khi các ô con không đồng nhất. Bấm ô đang hỗn hợp phát `toggled` với `checked = true` (chọn tất cả); không bao giờ chuyển ngược vào hỗn hợp — người dùng không nhập được trạng thái đó, chỉ máy suy ra được |
| Chỉ đọc (`readonly`) | Trong form đang sửa: ô **vẫn nhận focus** và nằm trong thứ tự Tab, bấm hay Space không đổi (chặn bằng `preventDefault` trên `click`), `aria-readonly="true"`. Hình chỉ đọc chung của control nhập ([`FormField.md`](./FormField.md), dòng `readonly`; người dùng chốt 2026-11-17): ô **nền trong suốt**, **viền nét đứt** `--core-border-width-control` màu `--core-color-border-input-readonly` — ở cả ô chưa chọn, nên ô chỉ đọc khác ô thường ngay khi nhìn; ô đã chọn vẽ dấu tick, ô hỗn hợp vẽ gạch, màu `--core-checkbox-accent-readonly` → `--core-color-icon-subtle`, không nền chủ đạo — không mời bấm. Con trỏ mặc định; vòng focus vẽ như `focus-visible`. Khác `disabled`: nhãn vẫn đủ tương phản |

## Token dùng

Tầng component — [`../DESIGN.md`](../DESIGN.md) §12.4 hàng `checkbox`, không chép giá trị:

| Nhóm | Token (mặc định) |
| --- | --- |
| Ô | `--core-checkbox-size`; `--core-checkbox-accent` → `--core-color-bg-primary`; `--core-checkbox-accent-readonly` → `--core-color-icon-subtle`; `--core-checkbox-border` → `--core-color-border-strong`; `--core-checkbox-border-invalid` → `--core-color-border-danger` |
| Chữ | `--core-checkbox-label-text` → `--core-color-text-default`; `--core-checkbox-group-label-text` → `--core-color-text-label` (legend là nhãn trường, cùng màu nhãn `FormField` — mặc định theo đề xuất 2026-11-17, người dùng chưa duyệt riêng); `--core-checkbox-hint-text` → `--core-color-text-subtle`; `--core-checkbox-error-text`, `--core-checkbox-required-text` → `--core-color-text-danger` |

Ngữ nghĩa dùng thẳng (nhóm ngữ nghĩa component được đọc là câu hỏi mở — [`../DESIGN.md`](../DESIGN.md) §10):

| Nhóm | Token |
| --- | --- |
| Khoảng cách | `--core-space-gap-xs`, `--core-space-gap-sm` |
| Kích thước | `--core-size-control-sm` (vùng bấm), `--core-size-icon-sm` (icon lỗi) |
| Chữ | `--core-typography-body-md-size`/`-weight` (nhãn), `--core-typography-label-xs-size`/`-weight` (legend), `--core-typography-caption-size`/`-weight` (gợi ý, lỗi) |
| Viền, bo | `--core-border-width-control`, `--core-radius-check` |
| Focus, mờ | `--core-focus-ring-width`, `--core-focus-ring-color`, `--core-opacity-disabled` |
| Màu | `--core-color-bg-surface`, `--core-color-text-on-primary` |

Không giá trị thô nào đứng không có token đằng sau; `Cần chốt` ghi các chỗ cần xét.

## Responsive

Component không có ngưỡng `$bp-*` riêng.

| Điều kiện | Hành vi |
| --- | --- |
| Nhãn dài | Tự xuống dòng, ô căn giữa theo dòng đầu; **không cắt bằng dấu ba chấm** — nhãn thường là một câu điều kiện, cắt nó là giấu thứ người dùng đang đồng ý |
| `hint`, lỗi | Thụt thẳng hàng chữ nhãn, tự xuống dòng |
| Nhóm `orientation="horizontal"` | `flex-wrap`; hết chỗ thì tự xuống dòng — dấu hiệu nên dùng dọc. Chỉ dùng ngang cho hai–ba nhãn ngắn |
| Dọc (mặc định) | Mọi nhóm trong form |

## Accessibility

| Khoản | Yêu cầu |
| --- | --- |
| Thẻ | `<input type="checkbox">` gốc trong `<label>` bọc. 🛑 Không `<div role="checkbox">` |
| Tên truy cập | Nhãn của `<label>` bọc — từ `label`, hoặc từ nội dung chiếu. `hideLabel` ẩn bằng lớp ẩn-về-thị-giác nhưng **giữ trong cây accessibility** |
| Trạng thái hỗn hợp | Property DOM `indeterminate` trên `<input>`. Không thêm `aria-checked` |
| Mô tả | `aria-describedby` của `<input>` = id lỗi riêng (nếu có), rồi id gợi ý (nếu có), rồi `describedBy` nơi gọi truyền. Gợi ý và lỗi nằm **ngoài** `<label>`, nên không thành một phần của tên |
| Lỗi, bắt buộc, chỉ đọc | `aria-invalid="true"` khi có lỗi (của ô, của nhóm, hoặc của control); `aria-required="true"` khi `required` — không dùng `required` gốc, để tránh bong bóng lỗi của trình duyệt; `aria-readonly="true"` khi `readonly` |
| Nhóm | `<fieldset>` (vai trò `group`) lấy tên từ `<legend>`; `aria-describedby` của `fieldset` = id gợi ý nhóm rồi id lỗi nhóm. Vai trò `group` không nhận `aria-required` nên bắt buộc của nhóm đọc qua chữ ẩn trong legend (khoá `chung.batBuoc`); dấu `*` mang `aria-hidden="true"` |
| Focus | `:focus-visible` trên ô, vòng ở bảng `Trạng thái`. Chế độ màu cưỡng bức: viền lỗi dùng màu hệ thống |
| Vùng bấm | ≥ 24×24px tính cả `<label>` (WCAG 2.2 SC 2.5.8) |
| Chữ | Mọi chuỗi đi qua i18n — [`../../wiki-core/fe/08-i18n.md`](../../wiki-core/fe/08-i18n.md); nơi gọi truyền chuỗi đã dịch |

### Bản đồ phím

Mẫu WAI-ARIA APG *Checkbox* (không có mẫu riêng cho nhóm ô đánh dấu).

| Phím | Hành vi |
| --- | --- |
| `Tab` / `Shift+Tab` | Vào hoặc ra **từng** ô — mỗi ô độc lập. Ô `disabled` bị bỏ qua; ô `readonly` vẫn nhận focus |
| `Space` | Đổi trạng thái; ô hỗn hợp thành đã chọn. Khi `readonly`: không đổi |
| `Shift` giữ khi bấm hoặc `Space` | `toggled.shiftKey = true` — nơi dùng chọn cả dải hàng trong bảng; component chỉ báo, không tự chọn dải |

Không có phím mũi tên: mỗi ô là một điểm dừng Tab riêng (khác nhóm radio).

## API

Hai lớp cùng thư mục `shared/components/checkbox/`. Tên tệp, lớp, selector theo [`../../quy-uoc/fe-ui-conventions.md`](../../quy-uoc/fe-ui-conventions.md) §1.5: `CheckboxComponent` (`core-checkbox`) và `CheckboxGroupComponent` (`core-checkbox-group`); tên tệp do `frontend-expert` đặt theo khuôn đó.

Checklist ở [`../../wiki-core/fe/05-component-library.md`](../../wiki-core/fe/05-component-library.md) §6.1, luật F70 — đúng tám dòng:

| # | Mục | Có / không áp dụng | Tên input, output, slot, khoá dịch, token hoặc lý do |
| --- | --- | --- | --- |
| 1 | Bốn quy ước | Có | `input()` dạng hàm; `input.required` chỉ cho `label` của nhóm; tên trung tính nghiệp vụ; không `ViewChild` |
| 2 | Điểm mở rộng | Có | nhãn ô qua `<ng-content>`, danh sách ô qua `<ng-content>` của nhóm. `ng-template`: không áp dụng — không có danh sách dữ liệu |
| 3 | `ControlValueAccessor` | Có | ở `core-checkbox` |
| 4 | `input()`, `model()`, `output()` | Có | `model` cho `checked`; `output` cho `toggled`; còn lại `input()` |
| 5 | Chuỗi ghi đè qua khoá dịch | Có | một chuỗi mặc định, chữ ẩn bắt buộc của nhóm — khoá `chung.batBuoc` |
| 6 | Token tầng component | Có | nhóm `--core-checkbox-*` ở bảng *Token dùng*; hàng `checkbox` ở [`../DESIGN.md`](../DESIGN.md) §12.4 |
| 7 | Harness | Có | mục dưới |
| 8 | API công khai ổn định | Có | Đổi tên hay kiểu của một input, output, hay bỏ một khoá dịch là thay đổi phá vỡ: mục *Dự án phải làm gì* trong `CHANGELOG.md` ([`../../quy-uoc/repo-artifact.md`](../../quy-uoc/repo-artifact.md) §15.2) |

### `core-checkbox` — cài `ControlValueAccessor`

Nhận `[formControl]`, `formControlName`, `[(checked)]`. Đăng ký accessor theo [`../../quy-uoc/fe-ui-conventions.md`](../../quy-uoc/fe-ui-conventions.md) §6.1 — `inject(NgControl, { self: true, optional: true })` rồi gán `valueAccessor = this`, không `providers` với `NG_VALUE_ACCESSOR`.

| Tên | Chiều | Kiểu | Mặc định | Ghi chú |
| --- | --- | --- | --- | --- |
| `checked` | `model` | `boolean` | `false` | Hai chiều `[(checked)]`. Gắn control thì giá trị đến qua `writeValue` (`null` coi là `false`) |
| `toggled` | `output` | `{ checked: boolean; shiftKey: boolean }` | — | **Chỉ do người dùng bấm hay `Space`.** Không phát khi `disabled`, khi `readonly`, hay khi giá trị đến từ form. `shiftKey` lấy từ sự kiện con trỏ/phím thật, không từ `change` |
| `indeterminate` | `input` | `boolean` | `false` | Hiển thị một chiều: component ghi lại property lên `<input>` sau mỗi lần vẽ, để nó không lệch khi người dùng bấm. Đặt cùng `checked = true` là mâu thuẫn — `indeterminate` thắng và bản dev ghi cảnh báo |
| `label` | `input` | `string \| null` | `null` | Tên truy cập và nhãn hiển thị. **Bắt buộc, trừ khi có nội dung chiếu** (bản dev báo lỗi nếu thiếu cả hai) |
| `hideLabel` | `input` | `boolean` | `false` | Ẩn nhãn khỏi màn hình, giữ cho trình đọc màn hình |
| `hint` | `input` | `string \| null` | `null` | Gợi ý dưới nhãn: chọn ô này nghĩa là gì. Đọc sau tên và trạng thái |
| `error` | `input` | `string \| null` | `null` | Lỗi của riêng ô, hiện dưới ô. Nói cách sửa: "Đánh dấu ô xác nhận để gửi bảng công." |
| `invalid` | `input` | `boolean` | `false` | Đánh dấu lỗi không kèm câu (câu ở nhóm hay chỗ khác). Cộng với `error`, lỗi của nhóm, và `invalid && touched` của control |
| `required` | `input` | `boolean` | `false` | `*` sau nhãn + `aria-required` |
| `readonly` | `input` | `boolean` | `false` | Xem bảng trạng thái riêng |
| `disabled` | `input` | `boolean` | `false` | Gộp với `disabled` của form control và của nhóm |
| `describedBy` | `input` | `string \| null` | `null` | Danh sách id cách nhau bằng dấu cách, ghép vào **cuối** `aria-describedby` của `<input>`. Dùng khi ô bọc trong [`Tooltip.md`](./Tooltip.md): `id` lời chú đi vào đây — luật đầy đủ ở đó, không chép lại |

Mặc định `false`/`null` là hướng an toàn: quên khai thì ra ô thường, không ra ô khoá hay ô đang lỗi.

### `core-checkbox-group`

Không giữ giá trị — mỗi ô một control hay một `[(checked)]`; nhóm chỉ đặt tên, hướng dẫn, lỗi và trạng thái chung. Ô tìm nhóm cha bằng DI tuỳ chọn, không bằng `ViewChild`.

| Tên | Chiều | Kiểu | Mặc định | Ghi chú |
| --- | --- | --- | --- | --- |
| `label` | `input.required` | `string` | — | Câu hỏi chung (`legend`). Quy tắc chọn ghi trong ngoặc: "Kênh nhận thông báo (chọn ít nhất một)" |
| `hint` | `input` | `string \| null` | `null` | Hướng dẫn ngay dưới legend |
| `error` | `input` | `string \| null` | `null` | Lỗi cấp nhóm, hiện **dưới** nhóm; mọi ô trong nhóm `aria-invalid` và có viền lỗi |
| `required` | `input` | `boolean` | `false` | `*` sau legend + chữ ẩn từ khoá `chung.batBuoc` |
| `orientation` | `input` | `'vertical' \| 'horizontal'` | `'vertical'` | Ngang chỉ cho hai–ba nhãn ngắn |
| `disabled` | `input` | `boolean` | `false` | Khoá cả nhóm |
| `readonly` | `input` | `boolean` | `false` | Mọi ô trong nhóm chỉ đọc |
| (nội dung mặc định) | `<ng-content>` | các `core-checkbox` | — | |

### Điểm mở rộng

- **Nhãn của ô:** nội dung chiếu mặc định (`<ng-content>`) thay chuỗi `label` khi nhãn cần liên kết — "Tôi đồng ý với **điều khoản**". Chuỗi `label` vẫn là cách thường dùng.
- **Danh sách ô của nhóm:** `<ng-content>`; nhóm không nhận mảng lựa chọn, nên không có `ng-template`.
- **Hình thức:** token tầng component ở bảng `Token dùng`.


### Khoá i18n

| Khoá | Câu | Dùng ở |
| --- | --- | --- |
| `chung.batBuoc` | (bắt buộc) | Chữ ẩn đọc sau legend của nhóm khi `required`. Dự án ghi đè bằng khai lại đúng khoá ở tầng dự án |

Mọi chuỗi còn lại — `label`, `hint`, `error` — do nơi gọi dịch trước khi truyền.

### Harness

Dựng trên `@angular/cdk/testing`, để spec nơi dùng thao tác ô mà không bám DOM bên trong.

| Lớp | `hostSelector` | Thành viên |
| --- | --- | --- |
| `CheckboxHarness` | `core-checkbox` | `with({ label?, checked? })`; `isChecked()`, `isIndeterminate()`, `isDisabled()`, `isReadonly()`, `isRequired()`, `isInvalid()`; `getLabelText()`, `getHint()`, `getError()`, `getDescription()` (chữ mà `aria-describedby` trỏ tới); `check()`, `uncheck()`, `toggle({ shift? })`, `focus()`, `blur()`, `isFocused()` |
| `CheckboxGroupHarness` | `core-checkbox-group` | `with({ label? })`; `getLabelText()`, `getHint()`, `getError()`, `isRequired()`, `isDisabled()`, `getCheckboxes(filter?)` |

`check()` và `uncheck()` không làm gì khi ô `readonly` hay `disabled`; `isChecked()` là câu trả lời của `<input>` gốc.

## Ngoại lệ so với nguồn hình thức

Không có. Ô vuông, dấu tick, gạch hỗn hợp và nhãn bên phải khớp mục macOS của `toggles`; viền ô tick dưới ngưỡng không phải chữ là ngoại lệ có tên của LW3 (bảng dịch hàng 10, `../DESIGN.md` §12.7 hàng 3), không lặp lại ở đây.

## Ổn định bố cục, hiệu năng

- **Bố cục:** Chỗ một dòng chữ `--core-typography-caption-size` dưới ô cho dòng lỗi (gợi ý dùng chung chỗ) **chỉ được giữ khi nơi dùng nối `[error]`, kể cả `null`**; không nối `[error]` thì không giữ chỗ — ô chọn trong hàng bảng không phình chiều cao. Chỗ đã giữ cố định (rỗng khi không dùng) nên không đẩy phần tử bên dưới; lỗi dài hơn một dòng cắt bằng "…" và mô tả đầy đủ vẫn nằm trong `aria-describedby` cho trình đọc màn hình (người dùng chốt 2026-11-13). Mọi trạng thái khác (hover, focus, disabled, readonly, đã chọn, hỗn hợp) không đổi cỡ ô.
- **Danh sách:** nhóm ô nằm trong lưới chọn hàng thì đếm vào ngân sách DOM của lưới ([`../DESIGN.md`](../DESIGN.md) §9.2).
- **Hiệu năng:** theo [ADR-0146](../../adr/0146-ngan-sach-hieu-nang-fe-co-trang-toi-da-100-dom-luoi-3000-do-cpu-4x-tren-may-dev-cam-backdrop-filter-bong-hai-lop.md): ô không bóng, không chuyển tiếp; không `backdrop-filter`. Một ô là một phần tử — lưới chọn hàng không thêm nút phụ.

## Do / Don't

- ✅ Nhãn khẳng định, nói điều sẽ xảy ra khi chọn: "Gửi email thông báo cho nhân viên". Không câu phủ định ("Không gửi email").
- ✅ Nhãn ẩn trong bảng vẫn cụ thể: "Chọn Nguyễn Văn An", không chỉ "Chọn".
- ✅ Nhóm có `label` nêu câu hỏi; quy tắc chọn ghi trong ngoặc ở nhãn nhóm.
- ✅ Lỗi nói cách sửa: "Chọn ít nhất một kênh nhận thông báo."
- ✅ Dùng `readonly` cho ô khoá cần đọc được lý do bằng bàn phím; ghi lý do vào `hint` hoặc nối `describedBy`.
- ✅ Gắn qua `[formControl]` / `formControlName` trong form; `[(checked)]` và `toggled` cho ô chọn hàng.
- ❌ Không cho người dùng nhập vào trạng thái hỗn hợp.
- ❌ Không đặt ô tick trong `Toolbar` hay thanh trạng thái — đặt ở thân trang, form, hộp thoại (hàng 76 bảng dịch, HIG `toggles` mục macOS).
- ❌ Không bo tròn ô đánh dấu.
- ❌ Không thực thi hành động có tác dụng phụ ngay khi ô đổi giá trị.
- ❌ Không nghe `checkedChange` của `model()` để ghi dữ liệu lên máy chủ: nó phát cả khi giá trị đến từ form. Dùng `toggled`.
- ❌ Không đặt thông tin bắt buộc chỉ trong tooltip của ô.

## Cần chốt

| # | Câu hỏi | Ai trả lời được |
| --- | --- | --- |
| 1 | Khoá `chung.batBuoc` dùng chung cho `Checkbox`, `RadioGroup` và nhãn bắt buộc của `form-field`. Spec `form-field` do lượt khác viết; hai nơi không được cùng định nghĩa một chữ "(bắt buộc)" bằng hai khoá | `design-expert`, lượt `form-field` |
| 2 | **Đã chốt (người dùng 2026-11-17):** ô `readonly` vẽ hình chỉ đọc chung — nền trong suốt, viền nét đứt — ở cả ô chưa chọn (mục *Trạng thái riêng*) | Đã trả lời |
| 3 | `core-checkbox-group` tự vẽ legend, gợi ý và lỗi nhóm. `FormRow` biến thể `group` của bản cũ cũng vẽ `fieldset` + `legend`; `form-field` thay `FormRow`. Spec `form-field` không được vẽ nhóm lần thứ hai quanh `core-checkbox-group` | `design-expert`, lượt `form-field` |
| 4 | Khoảng cách thụt của gợi ý và lỗi tính bằng bề rộng ô cộng khe — một phép cộng hai token chứ không phải một token. Có cần token riêng không | `design-expert`, khi xét [`../DESIGN.md`](../DESIGN.md) §10 câu 6 |
| 5 | **Đã trả lời 2026-11-10:** các ô từng mang tiền tố chờ duyệt đều thuộc giao diện, hành vi tương tác, accessibility, token hay câu chữ hiển thị; người dùng đã duyệt chung (dòng 2026-11-10 về lời duyệt chung ở [`../../adr/nhat-ky-quyet-dinh.md`](../../adr/nhat-ky-quyet-dinh.md)) và tiền tố đã gỡ | Đã trả lời |
| 6 | **Đã chốt 2026-11-13 (người dùng):** dòng lỗi và gợi ý giữ chỗ cố định một dòng, chỉ khi nơi dùng nối `[error]` (mục *Ổn định bố cục*; người dùng chấp nhận 2026-11-16) | Đã trả lời |
| 7 | **Đã trả lời 2026-11-16 (người dùng):** viền ô tick `--core-color-border-strong` trên bề mặt dưới 3:1 ở cả hai theme là ngoại lệ có tên của LW3 — [`../DESIGN.md`](../DESIGN.md) §12.7 hàng 3; kênh thứ hai là dấu tick và nền chủ đạo khi đã chọn | Đã trả lời |

## Danh sách hành vi của bản cũ và phân loại

[ADR-0131](../../adr/0131-thay-primeng-bang-component-tu-so-huu-theo-nxt-design-go-primeng-trong-lo-dau-roi-thay-tai-cho-trong-shared-components.md) quyết định 17, [`../../wiki-core/fe/05-component-library.md`](../../wiki-core/fe/05-component-library.md) §11.2. Nguồn: spec `Check` cũ, `check.component.spec.ts`, các spec ghim của màn ma trận phân quyền, khảo sát API 2026-11-09. Phần `Radio` của `Check` ở [`RadioGroup.md`](./RadioGroup.md).

Viết tắt tệp ca, đều dưới `src/FE/src/app/`: **[CK]** = `shared/ui/check/check.component.spec.ts` — tệp ca của bản cũ, đã xoá cùng bản cũ 2026-11-10; tên ca ở bảng giữ làm nguồn gốc hành vi; **[MT-NL]** = `platform/quan-tri/phan-quyen/pages/ma-tran/ma-tran-phan-quyen.page.giu-hanh-vi-nhap-lieu.spec.ts`; **[MT-B]** = `platform/quan-tri/phan-quyen/pages/ma-tran/ma-tran-phan-quyen.giu-hanh-vi-bang.spec.ts`; **[MT-TT]** = `platform/quan-tri/phan-quyen/pages/ma-tran/ma-tran-phan-quyen.giu-hanh-vi-tooltip.spec.ts`. Nơi dùng duy nhất hôm nay: trang ma trận phân quyền, `platform/quan-tri/phan-quyen/pages/ma-tran/ma-tran-phan-quyen.page.html`.

| # | Hành vi của bản cũ | Phân loại | Ca đang ghim |
| --- | --- | --- | --- |
| 1 | Ba thuộc tính trợ năng — tên, mô tả, trạng thái hỗn hợp — nằm trên `<input>` thật, không trên phần tử host | **giữ.** `<input>` gốc là phần tử nhận mọi thuộc tính. Hỗn hợp đi bằng property `indeterminate`, không bằng `aria-checked="mixed"` (bảng *Độ lệch*); tên đi bằng `label` + `hideLabel` thay `ariaLabel`. Ca đổi phép đo, không đổi ý khẳng định | [CK] `aria-label nằm trên <input>, KHÔNG nằm trên host <p-checkbox>`; `aria-describedby nằm trên <input>, KHÔNG nằm trên host <p-checkbox>`; `indeterminate → aria-checked="mixed" nằm trên <input>, KHÔNG nằm trên host <p-checkbox>`; `KHÔNG indeterminate → <input> không mang aria-checked`; `indeterminate true → false lúc chạy: aria-checked bị GỠ khỏi <input>, không sót lại "mixed"`; `cả ba thuộc tính cùng tới <input> một lượt`. [MT-NL] `mỗi ô (quyền × vai trò) là một checkbox có tên "Cấp quyền <quyền> cho vai trò <vai trò>"`. [MT-B] `ô vai trò nhận đúng ngữ cảnh column: nhãn ô nêu quyền của HÀNG và vai trò của CỘT` |
| 2 | Giá trị và trạng thái khoá từ form control vẽ lại được sau lượt dựng đầu (zoneless, `OnPush`) | **giữ** — theo NXT: component đặt lại ô gốc theo `checked` sau mỗi lần vẽ | [CK] `control.setValue(true) SAU lượt dựng đầu → <input>.checked thành true`; `control.setValue(false) SAU khi đang chọn → <input>.checked về false`; `nửa chọn và giá trị control là hai đường ghi độc lập, không lệch nhịp nhau`; `control.disable() SAU lượt dựng đầu → <input> mang disabled`; `đổi input checked SAU lượt dựng đầu → <input>.checked đi theo`. [MT-NL] `lưu xong, trong lúc GET tải lại còn treo mọi ô khoá; GET về thì ô thường mở lại, ô khoá hệ thống vẫn khoá`. [MT-B] `tải lại trên dữ liệu cũ → mọi ô tick bị khoá tới khi tải xong` |
| 3 | Chế độ không gắn form control: ô nhận `checked`, `disabled`, và báo thay đổi ra ngoài | **giữ.** `[(checked)]`, `disabled`, `toggled`. Nơi dùng đổi `(checkedChange)` thành `(toggled)` | [MT-NL] `bấm ô chưa cấp → ô thành đã chọn, hiện dấu "đã đổi, chưa lưu" đúng một chỗ, nút Lưu và Huỷ mở`; `bấm lại cùng ô → trở về giá trị máy chủ…`; `bấm ô đang cấp → bỏ chọn và đánh dấu đã đổi…`; `chỉ ô vừa bấm đổi — các ô còn lại giữ nguyên`; `trạng thái chọn của ô theo đúng ma trận máy chủ trả về` |
| 4 | Ô khoá không đổi giá trị và không phát thay đổi khi bấm | **giữ.** Chặn bằng `disabled` gốc hoặc `readonly` | [MT-NL] `ô khoá không đổi được: bấm không đổi giá trị, không dấu "đã đổi", không mở nút Lưu`; `mọi ô khoá, bấm không đổi gì, không có nút Lưu` |
| 5 | Ô khoá của ma trận là `<input disabled>`: không nhận focus, báo khoá cho công nghệ trợ giúp bằng `disabled` | **bỏ có chủ đích.** theo NXT, ô bị khoá vì thiếu quyền hay vì bất biến dùng `readonly` — ô nhận focus, người dùng bàn phím tới được và nghe được lý do; `aria-readonly` thay `disabled` làm tín hiệu khoá. `disabled` vẫn có cho ô khoá không cần giải thích. Nơi dùng đổi: trang ma trận đặt `readonly` thay `disabled` cho ô `oBiKhoa`. Hệ quả: thêm các ô vào thứ tự Tab của trang ma trận | [MT-TT] `ô khoá thật sự bị khoá: <input> disabled — người dùng không tick được`; [MT-NL] `ô khoá báo trạng thái khoá cho công nghệ trợ giúp (disabled hoặc aria-disabled); ô thường thì không` — hai ca đổi giá trị mong đợi theo quyết định được duyệt |
| 6 | Lý do khoá nối vào ô bằng `aria-describedby`; cảnh báo lúc phát triển khi quên nối | **giữ.** Input `describedBy` — NXT không có, thêm theo checklist API; cảnh báo lúc phát triển thuộc [`Tooltip.md`](./Tooltip.md). Cách mô tả hiện **khi nào** đổi theo `Tooltip` (hàng 8 của bảng đó) | [MT-NL] `lý do khoá được NỐI vào ô qua aria-describedby: mô tả của ô khoá là câu lý do`; `ô thường KHÔNG mang câu lý do khoá trong mô tả`. [MT-TT] `ô khoá (vai trò hệ thống × quyền ghi phân quyền): <input> thật mang mô tả = lý do khoá, có sẵn từ đầu` — vế *có sẵn từ đầu* thuộc quyết định ở `Tooltip` |
| 7 | Trạng thái `error` suy từ form control: `invalid && touched` → viền lỗi + `aria-invalid` | **giữ.** Cộng thêm `error`, `invalid` của NXT | *chưa có ca* — không nơi dùng nào gắn control vào ô hôm nay; ca viết ở unit test của component mới |
| 8 | Nhãn qua nội dung chiếu, để chứa được liên kết | **giữ.** `<ng-content>` thay `label` khi cần | *chưa có ca* — chưa nơi dùng nào có liên kết trong nhãn |
| 9 | Bấm vào chữ nhãn bật/tắt ô | **giữ** — `<label>` bọc `<input>` | *chưa có ca* |
| 10 | Bấm ô đang hỗn hợp thì thành "chọn tất cả", không bao giờ vào hỗn hợp; hỗn hợp cùng `checked = true` thì `indeterminate` thắng, bản dev cảnh báo | **giữ.** Sửa chỗ NXT chưa làm: NXT `SPEC.md` mục 11 — sau khi bấm, `<input>` tự bỏ hỗn hợp mà tín hiệu vẫn `true` | *chưa có ca* — ca ở unit test của component mới |
| 11 | Hai kênh trợ năng không giẫm nhau: `aria-checked` của radio là của thư viện, `pt` không đè | **giữ** ý — `<input>` gốc tự mang trạng thái, component không ghi `aria-checked`. Phần đo hết đối tượng cùng PrimeNG | [CK] các ca nhánh `radio` ghi ở [`RadioGroup.md`](./RadioGroup.md) |
| 12 | Cỡ `sm`/`md`: ma trận dùng `sm`; spec cũ đòi cạnh ô 14px/16px | **bỏ có chủ đích.** một cỡ duy nhất theo NXT — spec cũ không thi công được: code cũ chỉ đổi cỡ chữ nhãn, cạnh ô do preset PrimeNG quyết. Nơi dùng bỏ `size="sm"` | *chưa có ca* |
| 13 | Spec cũ đòi nhiều hình thức mà mã cũ chưa làm: vùng bấm ≥ 28×28px, nền `<label>` đổi khi hover, viền đậm khi `active`, ô vuông bo `--radius-xs` | **bỏ có chủ đích.** theo NXT — ô gốc của trình duyệt, vùng bấm 24px, không nền hover. Không phải mất hành vi: mã cũ chưa từng làm | *chưa có ca* |
| 14 | `inputId` tự sinh, `name`, `value`, `type` của `Check` | **bỏ có chủ đích.** `<label>` bọc `<input>` nên không cần `id`; `name` và `value` chỉ có nghĩa với radio ([`RadioGroup.md`](./RadioGroup.md)); `type` hết nghĩa khi tách hai component | *chưa có ca* |

Việc cho `test-engineer` ở lượt thay: viết các ca *chưa có ca* ở mức nơi dùng khi có nơi dùng, còn lại ở unit test của component mới; đổi các ca hàng 1, 5, 6 theo bảng trên — ca hàng 5 chỉ đổi sau khi người dùng duyệt.

## Lịch sử quyết định

| Ngày | Giá trị cũ → giá trị mới | Vì sao |
| --- | --- | --- |
| 2026-11-11 | Vòng focus ngoài có khoảng hở; vô hiệu đổi màu → vòng 2px vẽ trong; vô hiệu mờ 0.4 | Fiori Horizon (lô 0b) |
| 2026-11-11 | Bảng *Độ lệch so với NXT* → bảng *Ngoại lệ so với Fiori* | Thứ bậc Fiori → NXT (ADR-0139, ADR-0140) |
| 2026-11-13 | Hình Horizon (`sap.m.CheckBox`: vòng focus vẽ trong, mờ 0.4, nhãn phải) → hình iOS: ô vuông bo `--core-radius-check`, viền `--core-color-border-strong`, đã chọn nền `--core-color-bg-primary`, focus là bóng, mờ `--core-opacity-disabled`. Bảng *có thật hôm nay* đọc lại neo theo `checkbox/src/checkbox.ts` | ADR-0143 quyết định 5, 10, 11 |
| 2026-11-17 | Ô `readonly` chưa chọn vẽ như ô thường, ô đã chọn nền `--core-checkbox-accent-readonly` → nền trong suốt, viền nét đứt `--core-color-border-input-readonly`, dấu tick màu `--core-checkbox-accent-readonly`; legend `--core-color-text-default` → `--core-color-text-label`; nhóm con của "Chọn tất cả" thụt vào | Người dùng chốt hình chỉ đọc chung (`Cần chốt` #2) 2026-11-17; legend một màu với nhãn trường — mặc định theo đề xuất, người dùng chưa duyệt riêng; thụt nhóm con theo bảng dịch hàng 18 |
