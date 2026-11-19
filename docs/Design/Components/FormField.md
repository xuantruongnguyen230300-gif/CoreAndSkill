---
kind: luat
scope: core
verified: chua-doi-chieu
---

# FormField

🚧 **ĐÃ CHỐT — ĐANG THI CÔNG.** Component, directive, harness, style và ba tệp spec test đã về `src/FE` ngày 2026-11-10 (lô gỡ PrimeNG, bước dựng 2 — [ADR-0131](../../adr/0131-thay-primeng-bang-component-tu-so-huu-theo-nxt-design-go-primeng-trong-lo-dau-roi-thay-tai-cho-trong-shared-components.md) quyết định 9). Chưa đối chiếu trọn tệp và chưa nơi dùng nào chuyển sang: ba component cũ — `Input`, `FormRow`, `AuthField`, đã rút theo [`../COMPONENTS.md`](../COMPONENTS.md) §8 — còn sống tới lượt chuyển nơi dùng; ca ghim ở `platform/` và `src/FE/e2e/` vẫn chạy trên chúng. **Hình thức trong mã đã viết lại theo hình đích** (`form-field/src/_form-field-khung.scss`, chuỗi `--core-focus-ring-color`), là tệp này, theo [ADR-0143](../../adr/0143-nguon-hinh-thuc-ios-don-gian-tu-dung-tren-token-va-cdk-bo-fiori-nxt-ha-co-tep-sinh-go-cong-cu-chep-mat-do-gon-menu-thu-hep.md). Bảng dưới khai phần đã mở source ra so.

**Hình đích (ADR-0143):** nhãn **trên** ô, chữ `--core-typography-label-xs-*` màu `--core-color-text-subtle`, dấu `*` màu `--core-color-text-required`; ô nền `--core-color-bg-input` không viền, bo `--core-radius-control`, hai cỡ; focus nền `--core-color-bg-input-focus` cộng viền `--core-color-border-input-focus` cộng quầng nhạt mỏng `--core-color-border-input-focus-halo`; vô hiệu mờ `--core-opacity-disabled`. Dưới ô là **một dòng chân giữ chỗ cố định** cho thông điệp hoặc hướng dẫn. Luật kiểm hợp lệ, câu lỗi, trường bắt buộc của từng form giữ nguyên.

| Mục trong spec | Có thật hôm nay (đọc mã 2026-11-13) | Còn nợ → sẽ thành |
| --- | --- | --- |
| Component, directive | `src/FE/src/app/shared/components/form-field/src/form-field.ts`, chuỗi `selector: 'core-form-field',`, chuỗi `readonly label = input.required<string>();`, chuỗi `readonly messageId =`, chuỗi `export type CoreFieldStatus`; `form-field/public-api.ts` xuất `CoreFormField`, `CoreInput` | Mục *API* còn tên `FormFieldComponent`, `InputDirective`, `FieldStatus` — đọc lại khi mở mục đó ra sửa |
| Khung nhãn–ô–thông điệp | `form-field.ts`, chuỗi `[for]="controlId()"`, chuỗi `class="core-form-field__required" aria-hidden="true"`; lỗi mang vùng alert: chuỗi `role="alert" data-status="error"` (chỉ vẽ khi có lỗi). Thông điệp nằm **trong** khung ô: chuỗi `<p class="core-form-field__message"` sau chuỗi `class="core-form-field__control"` | Dòng chân giữ chỗ cố định **ngoài** khung ô, cắt "…" — mục *Trạng thái* |
| Directive: `touched`, `<select>` | `form-field.ts`, chuỗi `selector: 'input[coreInput], textarea[coreInput], select[coreInput]',`, chuỗi `roiOLaCham(this.el, this.ngControl?.control ?? null)`, chuỗi `SELECT_CHANGE_KEYS`; cờ ô tự nhận focus: `src/FE/src/app/shared/forms/focus-luc-mo.ts`, chuỗi `export function datFocusLucMo(` | Không còn nợ |
| Nhãn luôn trên ô, không đổi vị trí theo bề rộng cột | `src/FE/src/app/shared/components/form-field/src/form-field-bo-cuc.spec.ts`, chuỗi `describe('CoreFormField — nhãn luôn trên ô'` | — |
| Thông điệp là dòng chân giữ chỗ | `src/FE/src/app/shared/components/form-field/src/form-field-bo-cuc.spec.ts`, chuỗi `describe('CoreFormField — dòng chân giữ chỗ cố định'`; `form-field/src/form-field-footer.scss` | — |
| Hình thức khung | `src/FE/src/app/shared/components/form-field/src/_form-field-khung.scss`, chuỗi `box-shadow: 0 0 0 var(--core-focus-halo-width) var(--core-color-border-input-focus-halo);` | Chưa đối chiếu lại từng trạng thái với mục *Trạng thái*, *Token dùng* |
| Harness | **Không còn:** không tệp `*.harness.ts` dưới `src/FE/src/app/shared/components/form-field/` | `test-engineer` quyết — đoạn *Harness* |
| Spec test | `form-field/src/form-field.spec.ts`, chuỗi `describe('CoreFormField + CoreInput'`; `form-field/src/form-field-bo-cuc.spec.ts`, chuỗi `describe('CoreFormField — nhãn luôn trên ô'`, chuỗi `describe('CoreFormField — dòng chân giữ chỗ cố định'` | — |
| Nút hiện/ẩn mật khẩu | Component riêng `src/FE/src/app/shared/components/password-reveal/password-reveal.component.ts`, chuỗi `selector: 'core-password-reveal',`, đặt vào khe `[coreSuffix]`: chuỗi `<core-password-reveal coreSuffix` ở `src/FE/src/app/platform/ho-so/pages/ho-so/ho-so.page.html` | Chưa có spec riêng ở `Components/` |
| Khoá dịch `chung.truongNhap.*` | `src/FE/public/i18n/vi.json`, chuỗi `"truongNhap": {`; mã đọc chữ qua input `statusLabels`, `counterText`, không qua `TranslateService` — nơi dùng truyền | Không còn nợ |
| API còn dấu vết cũ | `form-field.ts`, chuỗi `readonly errorId = this.messageId;` kèm `@deprecated` | Gỡ khi dựng lại; nơi dùng chuyển sang `messageId` |
| Bề rộng ô theo lượng chữ dự kiến — bảng dịch hàng 46, HIG `text-fields` (đọc 2026-11-16) | Ô luôn trải hết cột của cha: mục *Responsive*, hàng *Mọi bề rộng* ("co giãn theo bề rộng của cha"); không input hay token chỉ bề rộng. Bản cũ giao `width` cho nơi dùng (hàng 12 bảng hành vi) | Ô có lượng chữ ngắn — mã, ngày, số — không bắt buộc trải hết cột; cách đặt bề rộng chưa chốt — `Cần chốt` #7 |
| Thứ tự Tab theo thứ tự đọc — hàng 46 | Thư mục `form-field/src/` không có chuỗi `tabindex`, nên Tab đi theo DOM; `src/FE/src/styles/styles.scss`, chuỗi `.form-grid {` xếp ô theo hàng | Mục *Accessibility*: DOM đặt theo thứ tự đọc, không dùng `tabindex` dương; màn hai cột kiểm Tab đi theo hàng — nơi dùng canh, `test-engineer` thêm ca ở màn có `form-grid` |
| Hình chỉ đọc: nền trong suốt, viền nét đứt (người dùng chốt 2026-11-17; mục *Trạng thái*, dòng `readonly`) | Có (đọc mã 2026-11-17): bảng token đổi `--core-color-bg-input-readonly` thành trong suốt ([`../DESIGN.md`](../DESIGN.md) §12.3); `form-field/src/_form-field-khung.scss`, chuỗi `border-style: dashed;` ở khối chỉ đọc — sửa sau lần đo 2026-11-16 thấy ô chỉ đọc trông y hệt ô sửa được | Chưa đo lại bằng trình duyệt ở hai theme — `test-engineer` |
| Màu viền trạng thái `info` — hàng 12, HIG `color` (đọc 2026-11-16) | `form-field/src/form-field.scss`, chuỗi `.core-form-field__control[data-status='info']` gán `--_border` bằng `--core-form-field-control-border-info`, ra cùng tông với viền focus | Giữ tới khi người dùng chốt — `Cần chốt` #5, [`../DESIGN.md`](../DESIGN.md) §10 câu 5 (đề xuất: bỏ viền màu ở `info`, giữ chữ và icon) |

**Nền:** tự dựng, gồm hai thứ: component `core-form-field` (khung nhãn, ô, thông điệp) và directive `coreInput` đặt trên `<input>`, `<textarea>`, `<select>` native. Ô nhập là phần tử native, không bọc thư viện nào; không có hành vi "khó" nào theo [`../COMPONENTS.md`](../COMPONENTS.md) §4. Thư mục: `src/FE/src/app/shared/components/form-field` — hàng `form-field` của bảng đối chiếu ở [`../COMPONENTS.md`](../COMPONENTS.md) §3.1, cột *thay cho* ghi `Input`, `FormRow`, `AuthField`.

**Mốc nguồn:** HIG `text-fields`, riêng ô chọn theo `pop-up-buttons` (đọc 2026-11-16); giá trị: bản xem trước đã duyệt 2026-11-13, khối "Ô NHẬP / SELECT"; token: nhóm `--core-form-field-*`.

---

## Mục đích

Gói một ô nhập native cùng nhãn luôn nhìn thấy, dấu bắt buộc, thông điệp trạng thái giá trị, hướng dẫn và bộ đếm ký tự — và tự nối `id`, `aria-*` giữa chúng.

## Khi nào dùng / khi nào KHÔNG dùng

| Dùng | Không dùng |
| --- | --- |
| Mọi trường nhập một dòng, nhiều dòng hay chọn từ danh sách native trong form, hộp thoại, trang sửa, **kể cả form của màn xác thực** | 🛑 Ô tìm kiếm của một danh sách → [`Search.md`](./Search.md). Ô tìm không lưu giá trị, không có dấu bắt buộc, không có thông điệp trạng thái |
| Khung cho control ghép có ô nhập bên trong — ô ngày, combobox, ô chọn đối tượng: đặt chúng **trong** `core-form-field` để có nhãn, dấu bắt buộc, trạng thái giá trị, chỉ đọc như mọi trường | 🛑 Ô đánh dấu, nhóm lựa chọn → [`Checkbox.md`](./Checkbox.md), [`RadioGroup.md`](./RadioGroup.md). `core-checkbox-group` và `core-radio-group` tự vẽ legend, hướng dẫn và lỗi của nhóm — **không bọc chúng trong `core-form-field`**, field không vẽ nhóm lần hai. Field chỉ bọc **một** control `coreInput` hay một control ghép có ô nhập |
| Trường nhập số tiền, số lượng, số giờ — bật `numeric` trên ô: căn cuối, chữ số cùng độ rộng | 🛑 Chọn ngày, chọn từ danh mục dài có gõ để tìm → không giả bằng `input type="date"` hay `datalist`; dùng ô ngày, combobox, vẫn đặt trong field. `numeric` không dùng cho mã, số điện thoại, số căn cước |
| Trường không sửa được **trong một form đang sửa**, cạnh các trường sửa được — `readonly`; ví dụ tên đăng nhập khi sửa hồ sơ | 🛑 Hiển thị giá trị ở màn chi tiết, chế độ xem → entry point `descriptions` (không dấu `*`, trống hiện dấu gạch). Trường không bao giờ sửa được thì hiện chữ, không dựng ô |

## Biến thể

Loại control — một phần tử native trong field:

| Loại | Phần tử | Khác gì |
| --- | --- | --- |
| Một dòng | `<input coreInput>` | Mặc định. `type` native: `text`, `password`, `email`, `tel` … nút hiện/ẩn mật khẩu là `core-password-reveal` đặt vào `[coreSuffix]` |
| Nhiều dòng | `<textarea coreInput>` | Cao tối thiểu 2,5 lần chiều cao ô, kéo giãn **chỉ theo chiều dọc** — kéo ngang làm ô tràn khỏi lưới. Bộ đếm khi bật `counter` và ô có `maxlength` |
| Chọn từ danh sách | `<select coreInput>` | Không `appearance` của trình duyệt; mũi tên chỉ xuống do field vẽ (icon `slim-arrow-down`, Lucide `chevron-down`), ẩn khi `readonly`; chữ không đè lên mũi tên. Hình mũi tên này là hình chung của mọi ô chọn — `Combobox` và ô chọn cỡ trang của `Pagination` dùng đúng nó (bảng dịch hàng 72, `pop-up-buttons`). Mục chọn là `<option>` do nơi dùng viết |

Công tắc trên `core-form-field`:

| Công tắc | Hiệu ứng |
| --- | --- |
| `required` | Dấu `*` sau chữ nhãn — màu `--core-form-field-required-text`; `aria-required` trên ô; bỏ khi `readonly` |
| `readonly` | Ô đọc, chọn, copy được, không sửa được; hình thức riêng |
| `hideLabel` | Nhãn chỉ còn cho trình đọc màn hình. Chỉ cho ô có mục đích hiển nhiên; form thường để nhãn nhìn thấy |
| `counter` | Bộ đếm ký tự theo `maxlength` native của ô |
| `revealable` | **Hết** — nút hiện/ẩn mật khẩu là component `core-password-reveal` (đọc mã 2026-11-13) |
| `size` | `md` (mặc định) hoặc `sm` — chiều cao ô, mục *Kích thước* |

Trên `coreInput`: `numeric` — căn cuối và dùng chữ số cùng độ rộng (`tabular-nums`).

**Ô mật khẩu tạm — hai nút phụ "Tạo mật khẩu" và "Sao chép"** 🚧 *ĐÃ CHỐT — ĐANG THI CÔNG* (người dùng chốt 2026-11-18). Mã đã về cùng ngày (đọc mã 2026-11-18, chưa chạy test, chưa chạy với BE thật): component `core-temp-password-field` ở `src/FE/src/app/shared/components/temp-password-field/temp-password-field.component.ts`, chuỗi `selector: 'core-temp-password-field',`; hàm sinh ở `src/FE/src/app/shared/forms/sinh-mat-khau-tam.ts`, chuỗi `export function sinhMatKhauTam(`; năm nơi dùng — hộp tạo và hộp đặt lại của [`../Screens/10-nguoi-dung.md`](../Screens/10-nguoi-dung.md), ba hộp của [`../Screens/20-don-vi.md`](../Screens/20-don-vi.md). Lý do: hệ thống chỉ giữ bản băm nên không hiện được mật khẩu cũ; quên mật khẩu thì người quản trị đặt lại, sinh mật khẩu ngẫu nhiên, chép gửi cho người dùng, người đó phải đổi ở lần đăng nhập đầu (cờ `mustChangePassword`, luồng đã có — [`../../contracts/auth.md`](../../contracts/auth.md) §7). Thư mục này **không có spec riêng** — là thành phần con của `FormField`, hàng ở bảng *Thư mục không có spec riêng* của [`../COMPONENTS.md`](../COMPONENTS.md) §3.2; khối này là spec của nó.

| Khoản | Quyết định | Có thật hôm nay (đọc mã 2026-11-18) |
| --- | --- | --- |
| Dùng khi | Ô mật khẩu mà **người nhập là người khác** với chủ tài khoản — mật khẩu tạm do quản trị đặt hộ. Không dùng cho ô mật khẩu của chính người dùng (đăng nhập, đổi mật khẩu, hồ sơ) — họ tự chọn, không sinh hộ | Năm nơi dùng nêu trên; ô đăng nhập, đổi mật khẩu, hồ sơ không dùng |
| Cấu trúc | Ô **giữ nguyên** như ô mật khẩu thường: `core-form-field`, `<input coreInput type="password">` do màn chiếu vào, `core-password-reveal` ở `[coreSuffix]`, nhãn, gợi ý, lỗi dưới ô. Thêm **hai `Button` `variant="ghost"` `size="sm"` `type="button"`** trong một hàng riêng **ngay dưới khung ô** (dưới cả dòng chân của field), không vào `[coreSuffix]`, không gửi form | `temp-password-field.component.html`: chuỗi `<ng-content />` trong `<core-form-field`, chuỗi `variant="ghost"`, `size="sm"`, `type="button"`; `.scss`: chuỗi `.core-temp-password-field__actions` với `margin-block-start: var(--core-space-gap-xs);` và `gap: var(--core-space-gap-sm);`. Control lấy từ `[formControl]` của ô chiếu vào — màn không truyền control hai lần |
| "Tạo mật khẩu" | Điền vào ô một mật khẩu ngẫu nhiên **16 ký tự**: có chữ hoa, chữ thường, chữ số và ký tự đặc biệt thuộc `@#$%&*?!`; **bỏ** các ký tự dễ nhầm `0` `O` `o` `1` `l` `I`. Đồng thời chuyển ô sang **hiện chữ** (nút hiện/ẩn đổi theo: tên truy cập "Ẩn mật khẩu"). Bấm lại thì sinh mật khẩu mới thay giá trị cũ. Vì sao 16 và đủ bốn lớp: chính sách mật khẩu của máy chủ cấu hình được, FE không biết cấu hình thật, nên sinh sao cho đạt mọi chính sách hợp lý | `sinh-mat-khau-tam.ts`: chuỗi `export const DO_DAI_MAT_KHAU_TAM = 16;`, `KY_TU_DAC_BIET_MAT_KHAU_TAM = '@#$%&*?!'`, mỗi lớp một ký tự rồi xáo; nguồn `crypto.getRandomValues`; component: hàm `taoMatKhau` gọi `c.setValue(sinhMatKhauTam())`, `c.markAsDirty()`, `c.markAsTouched()`, `this.hien.set(true)` |
| "Sao chép" | Chép giá trị đang có trong ô vào bộ nhớ tạm. **`disabled` khi ô rỗng.** Phản hồi: nhãn nút đổi thành "Đã sao chép" khoảng 2 giây rồi trở lại "Sao chép"; cùng lúc báo trình đọc màn hình qua một live region lịch sự (`aria-live="polite"`). **Không toast** — hộp đang mở | Chuỗi `[cdkCopyToClipboard]="giaTri()"`, `[disabled]="khoa() || !giaTri()"`; chuỗi `export const THOI_GIAN_BAO_DA_SAO_CHEP_MS = 2000;`; hàm `daSaoChep` gọi `this.announcer.announce(` với `'polite'` (`LiveAnnouncer` của CDK); không lời gọi toast |
| Khi form khoá lúc gửi | Hai nút `disabled` theo ô (cùng hành vi nút hiện/ẩn — mục *Danh sách hành vi*, hàng 17) | Chuỗi `protected readonly khoa = signal(false);` đồng bộ từ `c.disabled`; cả hai nút `[disabled]="khoa()…"` |
| Đặt lại form | Ô trở về chế độ ẩn; nhãn "Đã sao chép" tắt | Hàm constructor, chuỗi `e instanceof FormResetEvent` |
| Chữ, khoá dịch, icon | Nhãn "Tạo mật khẩu", "Sao chép", "Đã sao chép"; câu live region "Đã sao chép mật khẩu". Khoá ở mục *Khoá i18n*. Icon trên nút: `key` (Tạo mật khẩu), `copy` rồi `accept` khi đã sao chép — đều tên có ở [`../Icons.md`](../Icons.md); icon trang trí, tên truy cập là chữ nhãn | `src/FE/public/i18n/vi.json`, nhánh `chung.matKhauTam` (bốn khoá); `.html`: chuỗi `<core-icon name="key" />`, `[name]="vuaSaoChep() ? 'accept' : 'copy'"` |
| Accessibility | Tên truy cập là nhãn nút, đổi theo khi nhãn đổi thành "Đã sao chép". Thứ tự Tab: ô → nút hiện/ẩn → "Tạo mật khẩu" → "Sao chép" → trường kế tiếp. Focus **ở lại** nút vừa bấm, không chuyển sang ô; live region không cướp focus. Nút `disabled` bị bỏ qua khỏi thứ tự Tab theo [`Button.md`](./Button.md) | Thứ tự theo DOM trong `.html` (field rồi hai nút); chưa đo bằng trình đọc màn hình |
| Ổn định bố cục | Hai nút ở hàng riêng dưới khung ô, "Sao chép" đứng **cuối** hàng nên đổi nhãn "Sao chép" ↔ "Đã sao chép" không dịch phần tử nào; chiều cao hàng không đổi giữa hai nhãn | Thứ tự DOM: nút "Tạo mật khẩu" trước nút "Sao chép"; chưa đo CLS |
| Mật khẩu vừa sinh | Chỉ nằm trong ô cho tới khi gửi; không lưu ở đâu khác, không ghi log; sau khi gửi thành công không hiện lại ở đâu (card của từng màn đã nói) | Chú thích đầu `sinh-mat-khau-tam.ts`: không gọi máy chủ, không ghi log, không giữ giá trị |
| Chưa có | Ca kiểm của component; đo bằng trình duyệt hai theme | Không có tệp `*.spec.ts` dưới `temp-password-field/`; hàm sinh có tệp `src/FE/src/app/shared/forms/sinh-mat-khau-tam.spec.ts` (đọc mã 2026-11-18, chưa so nội dung) — `test-engineer` |

## Kích thước

**Hai cỡ** theo mật độ gọn của Core ([`../DESIGN.md`](../DESIGN.md) §5.1): `md` mặc định, `sm`. Chữ trong ô `--core-typography-body-md-*`, nhãn `--core-typography-label-xs-*`, hướng dẫn và thông điệp `--core-typography-caption-*`.

| Khoản | Token |
| --- | --- |
| Chiều cao ô `md` · `sm` | `--core-form-field-control-height` → `--core-size-control-md` · `--core-form-field-control-height-sm` → `--core-size-control-sm` |
| Đệm ngang `md` · `sm` | `--core-space-inset-lg` · `--core-space-inset-md` |
| Bo | `--core-form-field-control-radius` → `--core-radius-control` |
| Khe nhãn → ô | `--core-space-gap-md` |
| Khe ô → dòng chân | `--core-space-gap-xs` — tính vào chiều cao giữ chỗ của dòng chân |
| `textarea` | Cao tối thiểu 2,5 lần chiều cao ô, kéo giãn theo chiều dọc |

## Trạng thái

| Trạng thái | Xử lý | Áp dụng |
| --- | --- | --- |
| `default` | Khung nền `--core-form-field-control-bg`, viền trong suốt `--core-border-width-default`, bo `--core-form-field-control-radius`; chữ `--core-form-field-control-text`; placeholder `--core-form-field-control-placeholder`. Dòng chân giữ chỗ, rỗng | Có |
| `hover` | Nền `--core-form-field-control-bg-hover`. Đổi **tức thì**, không `transition`. **Bọc trong `@media (hover: hover)`**; chỉ khi ô không focus, không `readonly`, không `disabled` | Có |
| `focus-visible` | Khung (`:focus-within`): nền `--core-form-field-control-bg-focus`, viền `--core-form-field-control-border-focus`, quầng `--core-focus-halo-width` màu `--core-color-border-input-focus-halo` (nhạt, mỏng — kiểu macOS, người dùng chốt 2026-11-17); khi focus bằng chuột hay phím, khung không đổi cỡ; không `outline`, không vòng đặc. Ô mang trạng thái giá trị giữ màu viền của trạng thái — *Cần chốt* 5 | Có |
| `active` | Không áp dụng. Ô nhập không có trạng thái "đang bị nhấn" phân biệt được với focus | Không |
| `disabled` | Control native `disabled`. Chỉ khung điều khiển **mờ** `--core-opacity-disabled`; nhãn, hướng dẫn và lỗi không mờ; con trỏ `not-allowed`; giá trị không gửi | Có |
| `loading` | Không áp dụng. Field chưa có trạng thái chờ và chưa nơi dùng nào cần. Ô cần chờ dữ liệu (gợi ý, kiểm tra trùng) là combobox hay ô chọn đối tượng, tự mang chỉ báo chờ | Không |
| `error` | `error` khác rỗng: viền `--core-form-field-control-border-invalid`, **không** tô nền; `aria-invalid="true"`; câu lỗi ở dòng chân kèm icon `error`, màu `--core-form-field-error-text` | Có |
| `empty` | Không áp dụng như một trạng thái riêng. Ô rỗng là trạng thái khởi đầu bình thường — placeholder xử lý nó. Ô **bắt buộc mà rỗng** thành `error` khi nơi dùng truyền chuỗi lỗi: *lúc nào* hiện là luật của `fieldErrorText` ([`../../quy-uoc/fe-ui-conventions.md`](../../quy-uoc/fe-ui-conventions.md) §6.5), không của field | Không |
| `readonly` | **Nền trong suốt, viền nét đứt** (người dùng chốt 2026-11-17): nền `--core-form-field-control-bg-readonly` → `--core-color-bg-input-readonly` (trong suốt, [`../DESIGN.md`](../DESIGN.md) §12.3); viền `--core-border-width-default` kiểu nét đứt (từ khoá CSS `dashed`, không phải token) màu `--core-color-border-input-readonly`. Ô sửa được không viền, nền xám — nên ô chỉ đọc khác hẳn ngay khi nhìn, không chờ người dùng gõ mới biết (bảng dịch hàng 11). Không đổi khi rê chuột; mũi tên của `<select>` ẩn. Ô vẫn nhận Tab, focus (vòng như `focus-visible`, vẽ cùng viền nét đứt), chọn, copy. Hình này là **hình chỉ đọc chung** của mọi control nhập — `Combobox`, `DatePicker` dùng đúng khung này; `Checkbox`, `Switch` theo cùng tín hiệu ở spec của chúng | Có |

**Dòng chân field — giữ chỗ cố định.** Dưới khung ô luôn có **một dòng** cao `--core-form-field-message-height`, rỗng khi không dùng, nên hiện lỗi không đẩy phần tử bên dưới ([`../DESIGN.md`](../DESIGN.md) §9.1). Dòng hiện thông điệp trạng thái đang thắng; không có thì hiện hướng dẫn — *Cần chốt* 4; bộ đếm cùng dòng, cuối dòng. Thông điệp dài hơn một dòng bị cắt bằng "…"; toàn văn vẫn nằm trong phần tử `aria-describedby` trỏ tới nên trình đọc màn hình đọc đủ; người nhìn xem toàn văn bằng [`Tooltip.md`](./Tooltip.md) mở khi ô có focus (người dùng chốt 2026-11-16). Thông điệp không còn là popup khi focus.

## Token dùng

Tầng component `--core-form-field-*`; mặc định theo [`../DESIGN.md`](../DESIGN.md) §6.5, không chép giá trị:

| Nhóm | Token (mặc định) |
| --- | --- |
| Chữ | `--core-form-field-label-text` → `--core-color-text-label` (nhãn trường — một màu cho mọi nhãn trường của Core, [`../DESIGN.md`](../DESIGN.md) §2); `-hint-text`, `-counter-text` → `--core-color-text-subtle`; `-required-text` → `--core-color-text-required`; `-control-text` → `--core-color-text-default`; `-control-placeholder` → `--core-color-text-subtle` |
| Thông điệp | `--core-form-field-{error,warning,info,success}-text` → `--core-color-text-{danger,warning,info,success}`; icon đọc `--core-color-icon-{danger,warning,info,success}` |
| Dòng chân | `--core-form-field-message-height` → một dòng vai `--core-typography-caption-*` nhân `--core-typography-leading` |
| Ô | `--core-form-field-control-bg` → `--core-color-bg-input`; `-control-bg-hover` → `--core-color-bg-input-hover`; `-control-bg-focus` → `--core-color-bg-input-focus`; `-control-bg-readonly` → `--core-color-bg-input-readonly` (trong suốt); viền chỉ đọc → `--core-color-border-input-readonly`; **khung trên lớp nổi** (hộp thoại, popover, panel lọc) — nền nghỉ và rê → `--core-color-bg-input-raised`, focus giữ `--core-color-bg-input-focus` ([`../DESIGN.md`](../DESIGN.md) §2, hàng *trên lớp nổi*; cách khung biết mình nằm trên lớp nổi do `frontend-expert` chọn trong luật ADR-0133); `-control-radius` → `--core-radius-control`; `-control-height` → `--core-size-control-md`; `-control-height-sm` → `--core-size-control-sm`; `-affix-color` → `--core-color-icon-subtle` |
| Viền | `--core-form-field-control-border-focus` → `--core-color-border-input-focus`; `-control-border-{invalid,warning,info,success}` → `--core-color-border-{danger,warning,info,success}`; viền nghỉ trong suốt `--core-border-width-default` |
| Ngữ nghĩa đọc thẳng | `--core-typography-{label-xs,body-md,caption}-size`/`-weight` · `--core-space-gap-{xs,md}` · `--core-space-inset-{md,lg}` · `--core-size-icon-sm` · `--core-focus-ring-{width,color}` · `--core-opacity-disabled` |

**Khung ô dùng chung** (người dùng chốt 2026-11-11): khung ô của `FormField` — nền, viền, bo, chiều cao, hover, focus, `readonly`, `disabled` — là định nghĩa **duy nhất** của khung ô nhập trong Core; [`DatePicker.md`](./DatePicker.md) đứng ngoài `core-form-field` dùng lại, không định nghĩa khung thứ hai. Đổi hình khung ở đây là đổi cho cả ô đứng riêng. Cơ chế dùng lại hôm nay là lớp `core.fiori` — đọc `DatePicker.md` *Cần chốt*.

Chế độ màu cưỡng bức (`forced-colors: active`): viền ô `CanvasText`; ô `readonly` viền nét đứt — từ khoá của CSS, không phải token. Icon cỡ `--core-size-icon-sm`: field đặt `--core-icon-size` cho icon bên trong ([`Icon.md`](./Icon.md) mục *Kích thước*).

## Responsive

| Ngưỡng | Hành vi |
| --- | --- |
| Mọi bề rộng | Field co giãn theo bề rộng của cha, `min-inline-size: 0`. Thông điệp và hướng dẫn tự xuống dòng; bộ đếm không xuống dòng. Field không có điểm ngắt riêng |
| Ô có lượng chữ ngắn | Bề rộng ô nên tương xứng lượng chữ người dùng sẽ nhập — mã, ngày, số lượng không phải trải hết cột như họ tên hay địa chỉ (bảng dịch hàng 46): cỡ ô giúp người dùng đoán được cần nhập bao nhiêu. Field chưa có cách đặt bề rộng ngoài cột của cha — `Cần chốt` #7 |

**Lưới form — lớp tiện ích `form-grid`.** Lớp toàn cục, khai một lần ở `src/FE/src/styles/styles.scss` ([`../../quy-uoc/fe-ui-conventions.md`](../../quy-uoc/fe-ui-conventions.md) §4.3); nó **không** thuộc component. Giá trị của lớp — trước đây ghi ở spec `FormRow` cũ — nay ở đây:

| Khoản | Luật |
| --- | --- |
| Số cột | Theo bề rộng **thật của vùng chứa**, tối đa hai cột ở màn Core |
| Khe | Khe giữa hai trường bằng khe cột và khe hàng. Dưới `$bp-xs` khe hẹp lại một bậc. Giữ token cũ `--sp-6`, `--sp-5` tới khi lưới được thay bằng entry point `layout` ở pha 3 |
| Trường chiếm cả hàng | Mô tả, địa chỉ: nơi dùng đặt `grid-column: 1 / -1` trên host `core-form-field` bằng lớp của màn mình. Field không có input `span` |
| Form một cột | Form một cột ở mọi ngưỡng không dùng `form-grid`; màn không tự viết `grid-template-columns` |
| Nhãn trái hay trên | Nhãn luôn **trên** ô ở mọi bề rộng, như bản xem trước. Không có nhãn bên trái ở cột rộng hơn 600 px (người dùng chốt 2026-11-16); mã hôm nay còn làm — bảng đầu tệp |

## Accessibility

| Khoản | Yêu cầu |
| --- | --- |
| Nhãn | `<label for>` thật, **nhìn thấy được**, `for` bằng `id` của ô — bấm nhãn đặt focus vào ô. Ô có `id` tĩnh do nơi dùng đặt thì field **giữ** và dùng nó; không có thì field sinh một `id`. Ô đứng ngoài field không nhận `id="null"`. `hideLabel` ẩn bằng lớp `.sr-only` đang có, không thêm lớp thứ hai |
| Bắt buộc | `*` có `aria-hidden="true"`; trạng thái đi qua `aria-required="true"` trên ô. Dấu ":" cũng `aria-hidden` — tên đọc lên là chữ nhãn |
| Nối mô tả | `aria-describedby` của ô = id thông điệp, rồi hướng dẫn, rồi bộ đếm, rồi `id` tĩnh nơi dùng tự đặt (**nối vào cuối**, không bị ghi đè). Không có gì thì bỏ thuộc tính. `id` hay `aria-describedby` nơi dùng **bind động** xung đột với host binding của directive; chỉ giá trị tĩnh được nối |
| Lỗi | `aria-invalid="true"` chỉ ở `error`. Câu lỗi nằm trong phần tử mà `aria-describedby` của ô trỏ tới, có mặt suốt lúc có lỗi và **đủ toàn văn kể cả khi hiển thị bị cắt "…"** — đọc khi focus vào ô. Lỗi **vừa xuất hiện** được đọc một lần qua `role="alert"` gắn trên dòng lỗi, chỉ khi có lỗi (không đặt trên chỗ giữ sẵn rỗng) |
| Cảnh báo, thông tin, thành công | Có chữ ẩn đọc trước thông điệp để phân biệt với hướng dẫn; không `role="alert"` — chúng không chặn việc người dùng đang làm |
| Bộ đếm | "120/500" mang `aria-hidden`; câu đầy đủ ẩn nằm trong `aria-describedby`, nên đọc khi focus vào ô, **không đọc mỗi lần gõ** |
| `readonly` | `<input>`, `<textarea>` nhận `readonly` native; `<select>` nhận `aria-readonly="true"` và bị chặn phím, chuột đổi giá trị. Vẫn nằm trong thứ tự Tab. `readonly` khác `disabled`: nhận focus, đọc rõ đủ tương phản, copy được, và **gửi lên khi submit** |
| `autocomplete` | Nơi dùng khai đúng giá trị chuẩn: `username`, `current-password`, `new-password`, `one-time-code`, `organization`, `email`. 🛑 Thiếu thì trình quản lý mật khẩu không điền; `current-password` đặt cho ô mật khẩu **mới** làm trình quản lý điền đè mật khẩu cũ. Không có input riêng — là thuộc tính native |
| Nút hiện/ẩn mật khẩu | Component `core-password-reveal` đặt vào `[coreSuffix]`, không còn thuộc field. `type="button"` bắt buộc; `aria-label` **đổi theo trạng thái** "Hiện mật khẩu" ↔ "Ẩn mật khẩu", **không** `aria-pressed`; icon `show` ↔ `hide` ([`../Icons.md`](../Icons.md), Lucide `eye`, `eye-off`) trang trí; nằm trong thứ tự Tab ngay sau ô. Chưa có spec riêng |
| Tương phản | Nền ô không viền trên bề mặt dưới 3:1 — ngoại lệ có chủ ý ở [`../DESIGN.md`](../DESIGN.md) §12.7 hàng 1; khi focus, viền `--core-color-border-input-focus` và vòng focus đạt ≥ 3:1 (§12.6). Chữ nhãn, hướng dẫn, placeholder ≥ 4.5. Chữ lỗi `--core-color-text-danger` trên bề mặt đạt; cặp cảnh báo, thông tin, thành công — *Cần chốt* 6 |
| Chữ | Nhãn, hướng dẫn, thông điệp từ nơi dùng, đã dịch. Chữ mặc định của field qua khoá dịch ở mục *API* |

**Bản đồ phím**

| Phím | Hành vi |
| --- | --- |
| `Tab` / `Shift+Tab` | Vào ô native. Ô `disabled` bị bỏ qua; ô `readonly` vẫn nhận. Từ ô mật khẩu, `Tab` tới nút hiện/ẩn rồi trường kế tiếp. Thứ tự đi theo thứ tự người dùng đọc form — DOM đặt đúng thứ tự đó, không `tabindex` dương (bảng dịch hàng 46) |
| `Enter` trong ô một dòng | Hành vi native: gửi form chứa nó qua nút gửi mặc định |
| Phím đổi giá trị trên `<select>` `readonly` — `↑ ↓ ← →`, `Home`, `End`, `PageUp`, `PageDown`, `Space`, `Enter`, `F4`, ký tự gõ | Bị chặn: giá trị không đổi. `Tab` và phím tắt trình duyệt (`Ctrl` hay `⌘` cộng phím) vẫn chạy. Bấm chuột vào `<select>` `readonly` chỉ đặt focus, không mở danh sách |
| Mọi phím khác | Hành vi native của `<input>`, `<textarea>`, `<select>` |

## API

Checklist ở [`../../wiki-core/fe/05-component-library.md`](../../wiki-core/fe/05-component-library.md) §6.1, luật F70 — đúng tám dòng:

| # | Mục | Có / không áp dụng | Tên input, output, slot, khoá dịch, token hoặc lý do |
| --- | --- | --- | --- |
| 1 | Bốn quy ước | Có | `input()` dạng hàm; `input.required` cho `label`; tên trung tính nghiệp vụ; không `ViewChild` |
| 2 | Điểm mở rộng | Có | content projection `[corePrefix]`, ô hay control ghép, `[coreSuffix]` |
| 3 | `ControlValueAccessor` | Có | ở `coreInput` — field không giữ giá trị; control ghép tự cài của chúng |
| 4 | `input()`, `model()`, `output()` | Có | `input()` cho mọi thứ nơi dùng quyết; không `model()` — giá trị nằm ở form; không `output()` |
| 5 | Chuỗi ghi đè qua khoá dịch | Có | bốn khoá `chung.truongNhap.*` và hai khoá `xacThuc.matKhau.*` ở mục *Khoá i18n* |
| 6 | Token tầng component | Có | các token `--core-form-field-*` ở mục *Token dùng* |
| 7 | Harness | Không áp dụng | Mã không có harness; nợ — đoạn *Harness* bên dưới |
| 8 | API công khai ổn định | Có | Đổi tên hay kiểu một input, bỏ một khoá dịch, đổi chữ ký là thay đổi phá vỡ — `CHANGELOG.md`, mục *Dự án phải làm gì* |
Hai thành phần cùng thư mục. Selector `core-form-field` (phần tử) và `input[coreInput], textarea[coreInput], select[coreInput]` (thuộc tính, trên phần tử native — [ADR-0131](../../adr/0131-thay-primeng-bang-component-tu-so-huu-theo-nxt-design-go-primeng-trong-lo-dau-roi-thay-tai-cho-trong-shared-components.md) quyết định 7). Lớp `FormFieldComponent`, tệp `form-field/form-field.component.ts`; directive `InputDirective` — tên và tệp `input.directive.ts` theo bảng đặt tên ở [`../../quy-uoc/fe-ui-conventions.md`](../../quy-uoc/fe-ui-conventions.md) §1.5, directive nhận `appTen`. Thư mục còn xuất: kiểu `FieldStatus`.

`core-form-field`:

| Tên | Chiều | Kiểu | Mặc định | Ghi chú |
| --- | --- | --- | --- | --- |
| `label` | `input.required` | `string` | Không có mặc định — bắt buộc | Nhãn nhìn thấy và tên truy cập. Chuỗi đã dịch. Không gõ tay `*` vào nhãn |
| `hint` | `input` | `string \| null` | `null` | Hướng dẫn dưới ô: định dạng, ràng buộc. Ở lại khi có thông điệp |
| `error` | `input` | `string \| null` | `null` | Lỗi, **chặn lưu**. Chuỗi khác rỗng → trạng thái `error`. Nơi dùng truyền chuỗi đã dịch từ `fieldErrorText`; field **không** biết luật hiện lúc nào, và chỉ vẽ chuỗi nhận được |
| `warning` | `input` | `string \| null` | `null` | Hợp lệ nhưng cần xem lại; không chặn lưu |
| `info` | `input` | `string \| null` | `null` | Giá trị do hệ thống đề xuất; lưu ý |
| `success` | `input` | `string \| null` | `null` | Hệ thống vừa xác nhận giá trị |
| `required` | `input` | `boolean` | `false` | Dấu `*` và `aria-required`; bỏ khi `readonly` |
| `readonly` | `input` | `boolean` | `false` | Chỉ đọc trong form đang sửa |
| `counter` | `input` | `boolean` | `false` | Bộ đếm theo `maxlength` native của ô |
| `hideLabel` | `input` | `boolean` | `false` | Ẩn nhãn khỏi màn hình, vẫn đọc được |
| `size` | `input` | `'sm' \| 'md'` | `'md'` | |
| Nội dung | content projection | `[corePrefix]`, mặc định, `[coreSuffix]` | — | Tiền tố (icon dẫn, đơn vị), ô `coreInput` hay control ghép, hậu tố (nút, đơn vị). Icon dẫn là một `Icon` mang `corePrefix` |
| Output | — | — | Không có | Field không giữ giá trị, không phát sự kiện |

Để control ghép đọc: field phơi `label()`, `status()`, `statusMessage()`, `describedIds()`, `readonly()`, `isRequired()`, `controlId()`, và `messageId`, `hintId`; control ghép lấy field bằng `inject(FormFieldComponent, { optional: true })`. Thành viên `errorId` **bỏ** (đã deprecated) — dùng `messageId`.

`coreInput`:

| Tên | Chiều | Kiểu | Mặc định | Ghi chú |
| --- | --- | --- | --- | --- |
| `numeric` | `input` | `boolean` | `false` | Căn cuối, chữ số cùng độ rộng |
| `focus()` | phương thức | `() => void` | — | Đặt focus **lúc mở màn** — gắn cờ ô tự đặt focus lúc mở qua `datFocusLucMo` rồi `focus()`. Ô mang cờ mà chưa sửa thì rời ô không làm control `touched`. Luật cờ: [`../../quy-uoc/fe-ui-conventions.md`](../../quy-uoc/fe-ui-conventions.md) §6.5, đoạn *Ô tự đặt focus lúc mở* |
| `focusLai()` | phương thức | `() => void` | — | Trả focus vì **lý do khác** — sau lỗi máy chủ, về ô sai đầu tiên: `focus()` thường, **không** gắn cờ |
| `kind` | thành viên đọc | `'input' \| 'textarea' \| 'select'` | theo thẻ | Cho field vẽ mũi tên chọn, kiểu `textarea` |
| `id` | `input`  | `string \| null` | `null` | `id` **động** — `[id]="…"` — cho ô có id theo ngữ cảnh chạy, chẳng hạn id ghép từ mã panel và khoá trường. `id` tĩnh vẫn đặt thẳng như thuộc tính native. Cái nào có thì ô dùng cái đó làm `id` của mình, `label[for]` của field đi theo; ô đứng ngoài field không nhận `id` giả |
| `placeholder`, `autocomplete`, `inputmode`, `maxlength`, `aria-label`, `readonly`, `disabled` … | thuộc tính native | — | — | Nơi dùng đặt thẳng trên phần tử native; không có input riêng |

**Form.** `coreInput` cài `ControlValueAccessor`, gắn bằng `[formControl]` hay `formControlName` trực tiếp trên phần tử native, theo khuôn đăng ký ở [`../../quy-uoc/fe-ui-conventions.md`](../../quy-uoc/fe-ui-conventions.md) §6.1 (lấy `NgControl`, không `providers` với `NG_VALUE_ACCESSOR`). Lý do cần accessor riêng thay vì accessor mặc định của Angular: accessor mặc định đánh dấu `touched` mỗi lần rời ô, còn luật ô tự đặt focus lúc mở đòi `touched` chỉ khi `roiOLaCham` trả `true` — mục *Danh sách hành vi*, hàng 2. Cách dựng cụ thể do `frontend-expert` chọn; các ca ghim ở hàng đó là phép thử. `<select>`: `<option>` mang `value` chuỗi; kiểu giá trị khác chuỗi do nơi dùng ánh xạ. Giá trị có sẵn trong `FormControl` **trước** khi các `<option>` được vẽ phải hiện đúng mục đó.

**Nối lỗi BE.** `applyFieldErrors`, `applyFormFailure`, `fieldErrorText` ở lại `shared/forms/`. Field chỉ nhận **chuỗi lỗi** qua `error`; viền lỗi và `aria-invalid` suy từ chính chuỗi đó, không từ control — một nguồn, hai dấu hiệu bật cùng lúc.

**Khoá i18n.** Chữ mặc định của field qua `ngx-translate`, ghi đè được bằng tệp dịch của dự án (F8):

| Khoá | Chữ đề xuất | Dùng ở |
| --- | --- | --- |
| `xacThuc.matKhau.hien` | Hiện mật khẩu | `aria-label` nút hiện/ẩn khi mật khẩu đang ẩn — khoá **đã có** |
| `xacThuc.matKhau.an` | Ẩn mật khẩu | `aria-label` khi đang hiện — khoá **đã có** |
| `chung.batBuoc` | (bắt buộc) | Khoá **dùng chung**, định nghĩa ở [`Checkbox.md`](./Checkbox.md) mục *Khoá i18n*; `Checkbox` và `RadioGroup` đọc nó cho chữ ẩn sau legend. **Field không đọc khoá này**: `aria-required` trên ô native đã báo bắt buộc, và `*` mang `aria-hidden`. Ghi ở đây để khi field cần chữ ẩn thì dùng đúng khoá đó, không thêm khoá thứ hai cho cùng một chữ |
| `chung.truongNhap.canhBao` | Cảnh báo | Chữ ẩn đọc trước thông điệp `warning` |
| `chung.truongNhap.thongTin` | Thông tin | Chữ ẩn đọc trước thông điệp `info` |
| `chung.truongNhap.thanhCong` | Thành công | Chữ ẩn đọc trước thông điệp `success` |
| `chung.truongNhap.demKyTu` | Đã nhập {{dem}} trên {{toiDa}} ký tự | Câu ẩn của bộ đếm |
| `chung.matKhauTam.tao` · `chung.matKhauTam.saoChep` · `chung.matKhauTam.daSaoChep` | Tạo mật khẩu · Sao chép · Đã sao chép | Nhãn hai nút của ô mật khẩu tạm — khoá **đã có** (đọc `vi.json` 2026-11-18) |
| `chung.matKhauTam.daSaoChepThongBao` | Đã sao chép mật khẩu | Câu live region sau khi chép — khoá **đã có** |

**Harness:** không có ở mã — không tệp `*.harness.ts` dưới `src/FE/src/app/shared/components/form-field/` (đọc mã 2026-11-13). Nợ: `test-engineer` quyết cần hay không; nếu cần, đọc nhãn, trạng thái, thông điệp, hướng dẫn, bộ đếm của field và giá trị, `disabled`, `readonly` của ô.

## Danh sách hành vi của bản cũ

[ADR-0131](../../adr/0131-thay-primeng-bang-component-tu-so-huu-theo-nxt-design-go-primeng-trong-lo-dau-roi-thay-tai-cho-trong-shared-components.md) quyết định 17. Nguồn: spec cũ của `Input`, `FormRow`, `AuthField`; unit test của bản cũ; spec ghim `*.giu-hanh-vi-*.spec.ts`; lưới `src/FE/e2e/`. Phân loại: **giữ** · **nơi dùng tự lo** · **bỏ có chủ đích** kèm . Nguyên tắc tạm của đợt: điểm lệch chưa chốt thì theo NXT; lỗi của bản cũ thì sửa ([`../../adr/nhat-ky-quyet-dinh.md`](../../adr/nhat-ky-quyet-dinh.md), dòng 2026-11-10 gom mục chờ duyệt).

Tệp ca ghim — khoá `T<n>` dùng ở cột cuối:

| Khoá | Tệp |
| --- | --- |
| T1 | `src/FE/src/app/shared/components/input/input.component.cham.spec.ts` |
| T2 | `src/FE/src/app/shared/components/input/input.component.spec.ts` |
| T3 | `src/FE/src/app/shared/components/input/input.component.select.spec.ts` |
| T4 | `src/FE/src/app/shared/components/input/input.component.o-nhap.spec.ts` |
| T5 | `src/FE/src/app/shared/components/input/input.component.truy-cap.spec.ts` |
| T6 | `src/FE/src/app/shared/components/form-row/form-row.component.spec.ts` |
| T7 | `src/FE/src/app/shared/components/form-row/form-grid.spec.ts` |
| T8 | `src/FE/src/app/shared/components/auth-field/auth-field.component.cham.spec.ts` |
| T9 | `src/FE/src/app/shared/components/auth-field/auth-field.component.o-nhap.spec.ts` |
| T10 | `src/FE/src/app/shared/components/auth-field/auth-field.component.spec.ts` |
| T11 | `src/FE/src/app/platform/xac-thuc/pages/dang-nhap/dang-nhap.giu-hanh-vi-icon.spec.ts` |
| T12 | `src/FE/src/app/platform/ho-so/pages/ho-so/ho-so.giu-hanh-vi-icon.spec.ts` |
| T13 | `src/FE/src/app/platform/ho-so/pages/ho-so/ho-so.page.giu-hanh-vi-nhap-lieu.spec.ts` |
| T14 | `src/FE/src/app/platform/quan-tri/nguoi-dung/components/hop-tao-nguoi-dung/hop-tao-nguoi-dung.giu-hanh-vi-nhap-lieu.spec.ts` |
| T15 | `src/FE/src/app/platform/quan-tri/vai-tro/pages/danh-sach/danh-sach-vai-tro.giu-hanh-vi-icon.spec.ts` |
| T16 | `src/FE/e2e/man/01-dang-nhap.spec.ts` |

| # | Hành vi bản cũ | Phân loại | Ca đang ghim |
| --- | --- | --- | --- |
| 1 | Ô nhận giá trị từ `FormControl` và đẩy giá trị gõ về control; `FormControl.disable()` làm ô `disabled` **thật**, không chỉ đổi màu | **Giữ** | T2 «gõ vào ô → giá trị đi vào FormControl» · «FormControl.setValue() → ô nhập hiện đúng giá trị» · «FormControl.disable() → ô nhập bị disabled thật, không chỉ đổi màu» |
| 2 | `touched` đặt khi rời ô — **trừ** ô màn tự đặt focus lúc mở mà người dùng chưa sửa: rời ô, hay chuyển sang cửa sổ khác, không làm control `touched`, nên chưa báo "bắt buộc" | **Giữ** — chính là lý do `coreInput` cần accessor riêng (mục *API dự kiến*, đoạn *Form*). `focus()` gắn cờ, `focusLai()` không | T1 mọi ca «khi nào control thành touched» · T8 «focus() ban đầu gắn cờ; rời ô khi chưa gõ → không touched» · «focus() ban đầu rồi gõ rồi rời ô → touched» · «focusLai() đặt focus nhưng KHÔNG gắn cờ → rời ô là touched» · «ô thường rời ô khi chưa gõ → touched» · T16 «ô tên đăng nhập tự nhận focus: Tab rời ô khi chưa gõ → không dòng lỗi, không aria-invalid» · «ô tên đăng nhập: gõ rồi xoá hết rồi Tab rời ô → báo lỗi» · `src/FE/src/app/shared/forms/focus-luc-mo.spec.ts` |
| 3 | `select`: `FormControl` đã mang giá trị **trước** khi ô dựng thì ô hiện đúng mục đó, không rơi về mục đầu; `setValue` sau đó đổi theo; chọn mục khác đi vào control | **Giữ** — ô là `<select>` native, mục `<option>` do nơi dùng viết (hàng 12) | T3 các ca «biến thể select, giá trị có sẵn từ lúc dựng» · T13 «hồ sơ đã có ngôn ngữ "en" → vừa vẽ xong ô select đã chọn đúng "English"…» · «hồ sơ về MUỘN…» · «đổi lựa chọn sang "English" rồi Lưu…» |
| 4 | Ô chỉ-đọc hiện giá trị hồ sơ, là `readonly` chứ không `disabled`; email thiếu thì hiện rỗng, không chữ "null"; không đi vào lời gọi Lưu | **Giữ** `readonly` của field. Giá trị rỗng thay vì "null" và việc loại khỏi payload là **nơi dùng tự lo** (`?? ''`; trang dựng payload) | T13 «Tên đăng nhập và Email hiện đúng giá trị hồ sơ, là ô chỉ-đọc (readOnly), không bị vô hiệu hoá» · «hồ sơ không có email (null) → ô Email hiện rỗng, không chữ "null"» · «ô chỉ-đọc không đi vào lời gọi Lưu…» |
| 5 | `<label for>` thật; bấm nhãn đặt focus vào ô; ô có tên truy cập là nhãn, không rỗng | **Giữ**. **Sửa lỗi của bản cũ:** `input#vai-tro-ten` có `labels` rỗng vì `id` đặt hai lần — trên host `app-input` và trên `<input>` bên trong. Ô native mang `id` tĩnh thì `label[for]` trỏ đúng một phần tử | T11 «mỗi ô có tên truy cập là nhãn (label gắn với input) không rỗng…» · `src/FE/e2e/ha-tang/lop-a/a2-chu-hien-thi.ts` |
| 6 | Dấu bắt buộc `*` có `aria-hidden`, ô có `required`; câu "Trường có dấu * là bắt buộc" ở đầu form | **Giữ** dấu và `aria-required`; câu ở đầu form là **nơi dùng tự lo** (trang) | Chưa có ca |
| 7 | Dòng lỗi mang `role="alert"` **chỉ khi có lỗi**, kèm một icon trang trí, chữ đọc lên là câu lỗi; sửa xong thì dòng và icon biến mất | **Giữ**, và thêm `role="alert"` mà NXT không có — mục *Độ lệch*, hàng 2 | T12 «gửi khi còn ô trống: mỗi hàng sai có dòng role=alert mang một icon trang trí…» · «sửa xong một ô: dòng lỗi và icon của hàng đó biến mất…» · T11 «gửi khi còn ô trống: mỗi ô sai có dòng role=alert mang một icon trang trí…» · «sửa xong một ô…» · T15 «lưu khi ô tên trống: dòng lỗi role=alert mang một icon trang trí…» · «gõ tên vào: dòng lỗi và icon của nó biến mất» |
| 8 | Lỗi `fieldErrors` của BE gắn **đúng ô**: câu đã dịch ở dưới ô đó, `aria-invalid`, `aria-describedby` trỏ dòng lỗi; ô khác sạch; gõ lại vào ô thì lỗi ô đó biến mất | **Giữ** phần hiện (field vẽ chuỗi `error` nhận được). Gắn lỗi BE vào control và xoá lỗi khi sửa ở lại `shared/forms/` — **nơi dùng tự lo**. Cách tìm dòng lỗi theo `id` `<controlId>-error` đổi — hàng 10 | T14 «fieldErrors.Email → dòng lỗi CHỈ dưới ô Email: câu dịch, role=alert, aria-invalid + aria-describedby trỏ đúng; ô khác sạch» · «nhiều khoá cùng lúc: mỗi ô nhận ĐÚNG câu của mình…» · «gõ lại vào ô đang có lỗi máy chủ → lỗi của ô đó biến mất…» |
| 9 | Lỗi hiện **khi nào** — luật ba nhánh: không báo khi đang gõ lần đầu, báo sau khi rời ô, báo mọi ô khi gửi; ô mang nhiều mã lỗi hiện mã đầu | **Nơi dùng tự lo**: `fieldErrorText` ở `shared/forms/` quyết chuỗi truyền vào `error` | `src/FE/src/app/shared/forms/field-error-text.spec.ts` · T1 «đang gõ lần đầu (sai định dạng), chưa rời ô → chưa touched, chưa báo lỗi» |
| 10 | Dòng lỗi và gợi ý có `id` theo khuôn `<controlId>-error`, `<controlId>-hint`; nơi dùng truyền `describedBy` tường minh vào ô | **Bỏ có chủ đích** — field tự nối `aria-describedby` và dùng `id` sinh tự động theo NXT. Hành vi "ô trỏ đúng dòng lỗi của nó" **giữ**; ca tìm dòng lỗi bằng `document.getElementById('<id>-error')` đổi sang tìm theo `role="alert"` trong field chứa ô. Nơi dùng bớt phải nhớ truyền `describedBy` | T14 các ca ở hàng 8 · T15 «FormRow trong hộp thêm vai trò» |
| 11 | Lỗi **thay chỗ** hướng dẫn — hai dòng không bao giờ cùng hiện, để chiều cao hàng ổn định | **Giữ lại** (người dùng chốt 2026-11-13): một dòng chân giữ chỗ cố định, thông điệp thắng hướng dẫn trong lúc có thông điệp — mục *Trạng thái*, đoạn *Dòng chân field*. Bản chụp NXT từng để hướng dẫn ở lại; hết hiệu lực | T12 «chưa gửi: ô mật khẩu mới có dòng gợi ý không icon, không có dòng role=alert nào» (**giữ**) · «có lỗi thì dòng lỗi thay dòng gợi ý của hàng đó (không hiện cả hai)» (**giữ**) |
| 12 | `Input` `type` chọn trong sáu giá trị; `options` danh sách lựa chọn cho `select`; `width`; `placeholder`, `autocomplete`, `inputmode`, `id`, `ariaLabel` | **Nơi dùng tự lo**: là thuộc tính native của `<input>`, `<select>`; mục `<option>` do nơi dùng viết bằng `@for`; `width` do bố cục của nơi dùng. Nơi dùng đặt `placeholder` bằng `[attr.placeholder]` để giá trị `null` không sinh thuộc tính và không bao giờ hiện chữ "null". Điều kiện không có `id="null"` thì **giữ**: ô đứng ngoài field không nhận `id` giả | T4 «placeholder = null → <input> không mang thuộc tính placeholder» · «placeholder có chuỗi → thuộc tính đúng chuỗi đó» · T5 «không truyền id → KHÔNG sinh thuộc tính id (không có id="null")» · «truyền ariaLabel → ô select mang aria-label» · T9 «placeholder = null → <input> KHÔNG mang thuộc tính placeholder (không hiện chữ "null")» · `a2-chu-hien-thi.ts` |
| 13 | Biến thể `number` (nhận dấu thập phân, định dạng phân cách hàng nghìn khi rời ô, giá trị đi qua form là số) | **Bỏ có chủ đích** — chưa từng có mã và không nơi dùng nào; `numeric` của NXT chỉ căn cuối và chữ số cùng độ rộng. Định dạng nghìn và giá trị số làm khi có nơi dùng đầu tiên | Chưa có ca |
| 14 | `search`, `prefix`, `suffix`, `loading` của `Input` | `search` → [`Search.md`](./Search.md). `prefix`, `suffix` → slot `[corePrefix]`, `[coreSuffix]` (**giữ**, mạnh hơn: nhận icon, nút, đơn vị). `loading` của ô — **bỏ có chủ đích**, chưa từng có mã, field chưa có trạng thái chờ | Chưa có ca |
| 15 | Không có `maxlength` ở `Input` — độ dài tối đa là luật của validator, báo bằng `CORE.CLIENT.VALIDATION_MAXLENGTH`; `maxlength` native **cắt im lặng** chuỗi dán vào, nhất là mã định danh | **Giữ** như luật dùng: nơi dùng không đặt `maxlength` cho ô nghiệp vụ. `counter` chỉ có nghĩa khi nơi dùng *chủ động* chọn cắt cứng bằng `maxlength` (ô ghi chú, không phải mã). Không thêm input `maxlength` vào field | Chưa có ca; ghi ở [`../Screens/20-don-vi.md`](../Screens/20-don-vi.md) |
| 16 | Nút hiện/ẩn mật khẩu: `revealable` mặc định bật cho `type="password"`; `type="button"`; `aria-label` đổi theo trạng thái; đúng một icon trang trí, không chữ; bấm một ô không đổi ô khác; ô thường không có nút | **Giữ**, thành component `core-password-reveal` ở khe `[coreSuffix]` (2026-11-12) | T12 «ô <id>: nút có aria-label không rỗng, không chữ, đúng một icon trang trí» · «bấm: tên truy cập đổi sang trạng thái kia, vẫn không rỗng, ô đổi sang dạng chữ» · «bấm một ô không đổi ô khác; bấm hai lần về đúng tên truy cập ban đầu» · «ô văn bản thường (họ tên) không có nút hiện/ẩn…» · T11 «có aria-label không rỗng…» · «bấm: tên truy cập đổi theo trạng thái…» · «chỉ ô mật khẩu có nút hiện/ẩn» |
| 17 | Nút hiện/ẩn khoá khi control `disabled` (đang gửi) và bấm không đổi kiểu ô | **Giữ** | T10 «khi control disabled (đang gửi) → nút hiện/ẩn cũng disabled và bấm không đổi kiểu ô» |
| 18 | Ô mật khẩu chừa chỗ cho nút: chữ gõ dài không chạy xuống dưới nút | **Giữ**, bằng bố cục: nút nằm trong khung ô cạnh ô nhập, không chồng lên | T10 «variant=password: ô chừa đệm phải cho nút hiện/ẩn, variant khác thì không» · T5 «ô mật khẩu có nút hiện/ẩn → đệm phải chừa chỗ nút…» · `src/FE/e2e/ha-tang/lop-a/a10-o-mat-khau-dem-phai.ts` |
| 19 | Nút hiện/ẩn có vòng focus riêng có khoảng hở, tách khỏi đường biên của ô | **Giữ** (là một `Button`) | T9 «nút hiện/ẩn mật khẩu GIỮ vòng --color-focus có khoảng hở (không bị trung hoà như ô nhập)» |
| 20 | Icon dẫn theo `variant` của `AuthField` — người dùng, khoá, toà nhà — trang trí, đứng **trước** ô, mỗi ô đúng một icon, không nhân đôi tiền tố | **Nơi dùng tự lo**: màn xác thực đặt `<core-icon corePrefix name="user">` (và `key`, `building`) trong field | T10 «icon dẫn theo biến thể: variant=… → lớp pi …, không nhân đôi tiền tố» · «variant=code không có icon dẫn» · T11 «chế độ vận hành (ba ô): mỗi ô có đúng một icon dẫn trang trí, đứng TRƯỚC ô nhập, không chữ» · «chế độ thường (hai ô)…» |
| 21 | Biến thể `code` — chữ căn giữa, giãn chữ, một ô duy nhất cho mã một lần | **Bỏ có chủ đích** — chưa từng có hình thức riêng trong mã, không màn nào dùng. Khi có màn nhập mã một lần thì thêm `coreInput` một biến thể, một ô duy nhất, `autocomplete="one-time-code"` | T10 «variant=code không có icon dẫn» |
| 22 | `AuthField` cỡ `lg` mặc định cho mọi ô màn xác thực; `md` ở khung `wide`; giữ cỡ `lg` dưới `$bp-md` để vùng chạm không nhỏ đi | **Bỏ có chủ đích** — theo NXT field chỉ có `sm` và `md`; màn xác thực dùng `md`. Chiều cao ô nhỏ hơn bản cũ ở màn cảm ứng. Thêm `lg` cần token `--core-form-field-control-height-lg` ở [`../DESIGN.md`](../DESIGN.md) §12.5 | T9 phép đo cỡ ô; `src/FE/e2e/ha-tang/lop-a/a5-o-nhap.ts` |
| 23 | Ô trình duyệt tự điền giữ nền và chữ của trạng thái nghỉ, ở cả hai theme; `disabled` thắng | **Giữ**, lệch NXT — mục *Độ lệch*, hàng 4 | `src/FE/e2e/ha-tang/lop-a/a7-tu-dien.ts` — chỉ có phép đo của lưới, chưa ca đơn vị |
| 24 | Đường biên focus: **một** đường, ô hợp lệ tối và dày lên, ô lỗi giữ màu lỗi và dày thêm; không vòng ngoài; kích thước hộp ô bằng nhau ở mọi trạng thái | **Hết hiệu lực — thay bằng khung ô Horizon (2026-11-11/12).** Khung 2px đè đúng mép ô, màu `sapField_Active_BorderColor`, ô mang trạng thái giá trị giữ màu trạng thái cho khung — mục *Trạng thái* và [`../DESIGN.md`](../DESIGN.md) §2.6. Luật "một đường biên" của thiết kế cũ (người dùng chốt 2026-11-11 giữ luật 05/10) bị Fiori `InputBase` thay khi người dùng duyệt *theo Fiori*; số «3px», «2px» trong ca ghim bên phải là số của bản cũ | T4 «ô hợp lệ có focus: không outline ngoài, 2px màu --color-text» · «ô lỗi có focus: 3px, vẫn --color-danger-border» · «kích thước hộp ô bằng nhau ở bốn trạng thái» · T9 «ô hợp lệ có focus: không outline ngoài, viền thật 1px + bóng trong 1px = 2px màu --color-text» · «ô lỗi có focus: dày 3px, VẪN màu --color-danger-border…» · «ô lỗi không focus: 2px màu --color-danger-border» · «kích thước hộp ô bằng nhau ở bốn trạng thái (nghỉ, focus, lỗi, lỗi + focus)» · `a5-o-nhap.ts` |
| 25 | Hover **không** đổi viền ô — ô hợp lệ chỉ đổi con trỏ, ô lỗi không đổi gì | **Bỏ có chủ đích** — rê chuột đổi bóng và vạch đáy theo tham số Horizon của ô khi rê (mục *Trạng thái*, hàng `hover`), tức thì; ô mang trạng thái giá trị về nền rê. Luật cũ do người dùng chốt 2026-10-06 cho thiết kế cũ hết hiệu lực cho component mới | T4 «không có quy tắc :hover nào đổi viền của ô (hover không được đè focus hay màu lỗi)» · `a5-o-nhap.ts` (phép đo đã sửa: A5 theo `InputBase` — khung ô, hover, focus; không còn vế "hover không đổi viền") |
| 26 | Khe nhãn → ô và ô → dòng phụ là **hai** khe riêng; khe giữa hai trường | **Giữ** — hai khe riêng: nhãn → ô `--core-space-gap-md`, ô → dòng chân `--core-space-gap-xs`. Phép đo khe đổi theo spec mới; phép "phần tử liền kề không chồng nhau" **giữ** | T6 «khe nhãn → ô 8px, ô → dòng lỗi 6px» · «khe ô → dòng gợi ý cũng 6px» · T9 «khe nhãn → ô là --sp-4 (8px)…» · «khe ô → dòng gợi ý cũng là --sp-3 (6px)» · `src/FE/e2e/ha-tang/lop-a/a6-khe.ts` |
| 27 | Biến thể bố cục `inline` (nhãn ngang) và `group` (`<fieldset>` + `<legend>`); input `span` — spec cũ khai, **mã cũ không làm** | **Bỏ có chủ đích** — `inline` đã cấm cho form nhập, màn xem dùng `descriptions`; `group` chuyển sang `checkbox`, `radio-group` tự mang nhãn nhóm; `span` thay bằng lớp của màn (mục *Responsive*) | Chưa có ca — bản cũ không làm |
| 28 | `disabled` truyền từ `FormRow` xuống ô — spec cũ khai, mã cũ không làm | **Bỏ có chủ đích** — field không có input `disabled`; khoá ô qua control (`FormControl.disable()`) hay thuộc tính native — field đổi hình theo trạng thái `:disabled` của ô | T2 «FormControl.disable() → ô nhập bị disabled thật…» |
| 29 | Lưới form: lớp `form-grid` tối đa hai cột theo bề rộng thật của vùng chứa; lớp tiện ích toàn cục, không phải component | **Giữ** (mục *Responsive*) | T7 «có định nghĩa: là lưới (display: grid)» · «vùng chứa 600px (Dialog md) → một cột» · «vùng chứa 900px → hai cột» · «vùng chứa 1400px → vẫn tối đa hai cột» |
| 30 | Khi gửi form còn lỗi, focus về ô lỗi **đầu tiên**; không tóm tắt lỗi ở đầu form của khung xác thực | **Giữ** phần ô (`aria-invalid` do field đặt nên `focusOSaiDauTien` còn tìm được). Tóm tắt lỗi đầu form là **nơi dùng tự lo** | `src/FE/src/app/shared/forms/focus-o-sai-dau-tien.spec.ts` · T16 «lỗi máy chủ khi Enter ở … → focus về đúng ô đó, không ở body» · `src/FE/e2e/ha-tang/lop-a/a12-focus-o-loi-dau.ts` |
| 31 | Giữ nguyên giá trị đã gõ khi form đang gửi (ô bị khoá nhưng không xoá) | **Giữ** — là hành vi của control `disabled`; nơi dùng không làm `reset` khi gửi | Chưa có ca riêng |
| 32 | `autocomplete` bắt buộc khai tường minh ở `AuthField`, không suy từ biến thể | **Nơi dùng tự lo**: thuộc tính native; **mất** cưỡng chế lúc biên dịch (bản cũ `input.required`) — mục *Do / Don't* | Chưa có ca |

## Ngoại lệ so với nguồn hình thức

Không có.

## Ổn định bố cục, hiệu năng

- **Bố cục:** dòng chân dưới khung ô luôn chiếm chỗ cao `--core-form-field-message-height`, rỗng khi không dùng; hiện, đổi hay xoá thông điệp trạng thái, hướng dẫn, bộ đếm đều không đổi cỡ field, nên phần tử bên dưới đứng yên. Đổi `readonly`, `disabled`, trạng thái giá trị không đổi cỡ khung. Việc duy nhất đổi cỡ là người dùng kéo `textarea` theo chiều dọc.
- **Hiệu năng:** theo [ADR-0146](../../adr/0146-ngan-sach-hieu-nang-fe-co-trang-toi-da-100-dom-luoi-3000-do-cpu-4x-tren-may-dev-cam-backdrop-filter-bong-hai-lop.md): nền, viền, bóng focus đổi tức thì, không `transition` màu; bóng focus một lớp; không `backdrop-filter`. Hôm nay mã còn `transition: border-color` — nợ FE.

## Do / Don't

- ✅ Mọi trường có nhãn đi qua `core-form-field`; nhãn nhìn thấy, đặt trên ô.
- ✅ Truyền `error` bằng chuỗi từ `fieldErrorText` — để luật *hiện lúc nào* chỉ có một nơi.
- ✅ Thông điệp lỗi nói **cách sửa**: "Mật khẩu phải từ 8 ký tự", không phải "Không hợp lệ".
- ✅ Khai `autocomplete` đúng cho ô có nghĩa chuẩn; `new-password` cho mật khẩu mới.
- ✅ Dùng `readonly` cho trường chỉ hiển thị mà vẫn phải gửi lên; `disabled` cho trường **không** gửi.
- ✅ Đặt `success` chỉ khi hệ thống **vừa** xác nhận giá trị — không tô cho mọi ô nhập đúng.
- ❌ Không dùng placeholder thay nhãn — nó biến mất khi gõ.
- ❌ Không đặt `maxlength` cho mã định danh để "chặn" độ dài — chuỗi dán vào bị cắt im lặng.
- ❌ Không tô nền đỏ ô lỗi; không đổi màu nhãn khi lỗi.
- ❌ Không bọc hai control trong một field.
- ❌ Không đặt `role="alert"` trên vùng rỗng luôn có sẵn.
- ❌ Không bỏ nút hiện/ẩn mật khẩu khỏi thứ tự Tab, và không quên `type="button"` nếu tự vẽ nút trong `[coreSuffix]`.
- ❌ Không để việc hiện lỗi làm dịch phần tử bên dưới — dòng chân luôn giữ chỗ, kể cả khi rỗng.

## Cần chốt

| # | Câu hỏi | Ai trả lời được |
| --- | --- | --- |
| 1 | Tên và tệp của directive — `InputDirective` ở `input.directive.ts`, hay tên khác — theo bảng đặt tên ở [`../../quy-uoc/fe-ui-conventions.md`](../../quy-uoc/fe-ui-conventions.md) §1.5, vốn viết cho `app-<ten>` và `appTen`. Và luật F55 cho selector thuộc tính ([`Button.md`](./Button.md) *Cần chốt* 2) | `architect`, khi sửa §1.5 và §4.2 |
| 2 | **Đã trả lời 2026-11-16 (người dùng):** bỏ nhãn bên trái khi cột form rộng hơn 600 px — nhãn luôn trên ô; mã còn làm sẽ được lô FE gỡ (bảng đầu tệp) | Đã trả lời |
| 3 | **Đã trả lời 2026-11-16 (người dùng):** xem toàn văn thông điệp bị cắt "…" bằng [`Tooltip.md`](./Tooltip.md) mở khi ô có focus | Đã trả lời |
| 4 | **Thông điệp thay hướng dẫn trong cùng một dòng chân** — suy ra từ câu "dòng lỗi/gợi ý" của người dùng; hướng dẫn trở lại khi hết thông điệp. Cần cả hai cùng hiện thì dòng chân phải cao hai dòng. Xác nhận cách đọc này | Người dùng |
| 5 | **Viền màu trạng thái giá trị** (`error`, `warning`, `info`, `success`) giữ cả khi ô có focus và lúc nghỉ — bản xem trước không có mẫu; suy ra từ [`../DESIGN.md`](../DESIGN.md) §2 (hàng *Viền*). Cần xem bằng mắt. **Riêng `info`:** màu `info` suy ra từ màu chủ đạo nên viền `info` cùng tông với viền focus `--core-color-border-input-focus` — ô đang `info` và ô đang focus nhìn như nhau; `color` đòi một màu một nghĩa (bảng dịch hàng 12). Đề xuất ở [`../DESIGN.md`](../DESIGN.md) §10 câu 5: bỏ viền màu ở `info`, giữ chữ và icon `information`, giữ cách suy ra màu. Hiện trạng giữ tới khi người dùng chốt **Trạng thái 2026-11-16: mặc định theo đề xuất (riêng `info`: bỏ viền màu, giữ chữ và icon `information`; phần còn lại của câu — viền màu `error`, `warning`, `success` — vẫn cần xem bằng mắt), người dùng chưa duyệt riêng** — chưa là quyết định cuối. | Người dùng |
| 6 | Cặp chữ cảnh báo, thông tin, thành công trên bề mặt thuần (dòng chân nằm ngoài khung ô) chưa có hàng ở [`../DESIGN.md`](../DESIGN.md) §12.6 — thêm cặp là mở rộng bảng | `design-expert`, khi sửa `DESIGN.md` |
| 7 | **Bề rộng ô theo lượng chữ dự kiến** (bảng dịch hàng 46): ô mã, ngày, số lượng thu theo lượng chữ thay vì trải hết cột. Cách đặt — (a) lớp bố cục của màn đặt `max-inline-size` trên host `core-form-field`, như `grid-column` hôm nay, không thêm API; (b) thêm bậc bề rộng vào bảng token rồi một input `width` của field — mở rộng hệ token và API. Số bậc, tên bậc chưa suy ra được từ bảng token hiện có. Đề xuất: (a) trước, (b) khi có từ hai nơi dùng cần cùng một bậc **Trạng thái 2026-11-16: mặc định theo đề xuất (đường (a): lớp bố cục của màn, không thêm API), người dùng chưa duyệt riêng** — chưa là quyết định cuối. | Người dùng |
| 8 | **Ô mật khẩu tạm** (khối dưới *Công tắc*, 2026-11-18). Hai điểm spec nhận từ mã chứ không từ lời người dùng: (a) **icon** trên nút — `key`, `copy`, `accept` do `frontend-expert` chọn, người dùng chưa duyệt bằng mắt; (b) **bộ nhớ tạm bị từ chối hay không có** (trang không an toàn, quyền bị chặn): mã không phản hồi gì — hàm `daSaoChep` bỏ qua khi `thanhCong` là `false`, nên người dùng bấm mà không biết chép hỏng. Cần câu và chỗ hiện cho ca này | (a), (b): người dùng |

## Lịch sử quyết định

| Ngày | Giá trị cũ → giá trị mới | Vì sao |
| --- | --- | --- |
| 2026-11-11 | Khung ô của `FormField` chỉ dùng trong `core-form-field`; `DatePicker` đứng riêng vẽ một khung thứ hai cùng hình bằng token ngữ nghĩa → khung của `FormField` là định nghĩa duy nhất, `DatePicker` đứng riêng dùng lại; không token mới, không giá trị nào đổi | Người dùng chốt [`DatePicker.md`](./DatePicker.md) *Cần chốt* 7 phương án B — một khung, một chỗ sửa. Cơ chế dùng lại: [`DatePicker.md`](./DatePicker.md) *Cần chốt* 8, `architect` |
| 2026-11-11 | Rê chuột lên ô `disabled`: spec không nói, mã đổi viền sang `--core-form-field-control-border-hover` → không đổi viền (hàng `hover` ở *Trạng thái* loại `disabled`) | Phiên chính chốt khi `DatePicker` đứng riêng dùng lại khung bằng mixin (`DatePicker.md` *Cần chốt* 8): ô `disabled` không nhận focus và không gửi giá trị, phản hồi hover gợi một tương tác không có; picker đứng riêng hôm nay đã không đổi, nên khớp một chiều thay vì đổi picker. Chưa đối chiếu NXT. FE đổi một dòng của mixin |
| 2026-11-11 | Ô viền bốn cạnh, focus đổi viền tại chỗ, lỗi đổi màu viền giữ độ dày; thông điệp là dòng dưới ô luôn hiện; nhãn không ":" , luôn ở trên ô; hai cỡ `sm`/`md`; vô hiệu đổi nền → ô Horizon: bóng trong cộng vạch đáy, lỗi vạch 2px cộng nền lỗi; thông điệp trong popup khi focus; nhãn ":" và "\*" màu bắt buộc, nhãn bên trái khi cột > 600; một cỡ Compact; vô hiệu mờ 0.4 | Fiori `InputBase`, `Label`, `ColumnLayout` (lô 0b) |
| 2026-11-11 | Bảng *Độ lệch so với NXT* → bảng *Ngoại lệ so với Fiori* | Thứ bậc Fiori → NXT |
| 2026-11-12 | Nút hiện/ẩn mật khẩu `revealable` trong field → component riêng `core-password-reveal` đặt vào `[coreSuffix]`; `touched` chỉ đánh dấu khi `roiOLaCham` trả `true` (vốn là hành vi đang có); khung ô dùng lại: mixin `o-khung` → lớp `core.fiori`; nhãn trái và thông điệp popup theo Fiori | Mã đã về (lô 2 Form 3B, đợt 1 component); phiên chính chốt theo uỷ quyền 2026-11-12 |
| 2026-11-12 | Màu khung focus: màu focus Horizon → màu viền ô đang giữ focus (theo [`../DESIGN.md`](../DESIGN.md) §2.6 và số đo Fiori); nền ô mang trạng thái giá trị chỉ lúc nghỉ; hàng 24, 25 của bảng hành vi "hết hiệu lực"; neo cũ (`form-field.component.scss`, `:-webkit-autofill`, `_form-field-khung.scss`, tên tệp spec) đổi theo mã sinh | Test-engineer báo mâu thuẫn; phiên chính chốt theo uỷ quyền 2026-11-12. Hover: giữ bóng, vạch đáy hover của chính tệp này (khớp Fiori) — câu `DESIGN.md` §2.6 hàng *Rê chuột* ("vạch và viền đổi") là phần A sửa |
| 2026-11-13 | Khung ô Horizon (bóng trong, vạch đáy, focus 2px vẽ trong, lỗi vạch 2px cộng nền), nhãn ":" cộng "*" màu bắt buộc, nhãn bên trái khi cột > 600, thông điệp là popup khi focus, một cỡ Compact, vô hiệu mờ 0.4 → khung nền `--core-color-bg-input` không viền, focus nền `--core-color-bg-input-focus` cộng viền `--core-color-border-input-focus` cộng bóng focus, nhãn trên ô, một dòng chân giữ chỗ cố định cho thông điệp hoặc hướng dẫn, hai cỡ `sm`/`md`, vô hiệu mờ `--core-opacity-disabled`; hai bảng *Ngoại lệ so với NXT*, *so với Fiori* → bảng *Ngoại lệ so với nguồn hình thức* | [ADR-0143](../../adr/0143-nguon-hinh-thuc-ios-don-gian-tu-dung-tren-token-va-cdk-bo-fiori-nxt-ha-co-tep-sinh-go-cong-cu-chep-mat-do-gon-menu-thu-hep.md) quyết định 5, 10, 11; người dùng chốt dòng lỗi giữ chỗ cố định 2026-11-13 (CLS = 0) |
| 2026-11-16 | Nhãn bên trái ở cột > 600 px chờ chốt → bỏ, nhãn luôn trên ô; xem toàn văn thông điệp bị cắt chờ chốt → `Tooltip` mở khi ô có focus | Người dùng chốt `Cần chốt` 2, 3 |
| 2026-11-16 | Dòng *Mốc nguồn* bản xem trước → trang HIG `text-fields`, `pop-up-buttons`; thêm câu bề rộng ô theo lượng chữ, thứ tự Tab theo thứ tự đọc, hình mũi tên chung của mọi ô chọn; `Cần chốt` 5 ghi riêng viền `info` trùng viền focus (giữ hiện trạng); `Cần chốt` 7 mới về cách đặt bề rộng | Bảng dịch hàng 12, 46, 72; hiện trạng giữ theo [ADR-0153](../../adr/0153-nguon-hinh-thuc-la-apple-hig-components-dich-sang-web-muc-macos-la-chuan-luat-web-giu-tren-hig-khong-vat-lieu-kinh-khong-tai-san-apple.md) quyết định 9 tới khi người dùng chốt; bảng *Ngoại lệ* giữ *Không có* |
| 2026-11-17 | Ô `readonly`: nền `--core-color-bg-input-readonly` bằng nền ô thường, không viền → nền trong suốt, viền nét đứt `--core-color-border-input-readonly`; là hình chỉ đọc chung của mọi control nhập. Nhãn `--core-form-field-label-text` → `--core-color-text-subtle` thành `--core-color-text-label` (cùng giá trị). Khung trên lớp nổi đọc `--core-color-bg-input-raised` | Người dùng chốt hình chỉ đọc và bậc `-raised` sau kiểm HIG-web 2026-11-16: ô chỉ đọc trông y hệt ô sửa được (bảng dịch hàng 11), ô nhập trong hộp thoại theme tối mất khung. Nhãn trường một màu — mặc định theo đề xuất ([`../DESIGN.md`](../DESIGN.md) §10 câu 9) |
| 2026-11-17 | Focus ô nhập: viền chủ đạo cộng vòng đặc 3px → viền chủ đạo 1px cộng quầng nhạt mỏng `--core-color-border-input-focus-halo` (`--core-focus-halo-width`), khung không đổi cỡ | Người dùng chốt 2026-11-17 *giống macOS: mỏng mờ khi click, rõ khi dùng phím* (`DESIGN.md` §11) |
| 2026-11-18 | Ô mật khẩu tạm: chỉ ô + nút hiện/ẩn → thêm hai nút phụ "Tạo mật khẩu" (sinh ngẫu nhiên 16 ký tự, chuyển ô sang hiện chữ) và "Sao chép" (`disabled` khi ô rỗng, nhãn đổi "Đã sao chép" khoảng 2 giây, live region lịch sự, không toast); khối dưới *Công tắc*; mã `core-temp-password-field` đã về cùng ngày | Người dùng chốt 2026-11-18: hệ thống không lưu, không hiện mật khẩu cũ (chỉ có bản băm) — quên mật khẩu thì quản trị đặt lại, chép gửi người dùng, người dùng đổi ở lần đăng nhập đầu |
