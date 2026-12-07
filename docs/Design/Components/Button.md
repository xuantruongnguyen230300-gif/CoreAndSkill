---
kind: luat
scope: core
verified: chua-doi-chieu
---

# Button

🚧 **ĐÃ CHỐT — ĐANG THI CÔNG.** Spec này viết đè bản cũ theo [ADR-0131](../../adr/0131-thay-primeng-bang-component-tu-so-huu-theo-nxt-design-go-primeng-trong-lo-dau-roi-thay-tai-cho-trong-shared-components.md) quyết định 9, 10, 12; hình thức viết lại theo [ADR-0143](../../adr/0143-nguon-hinh-thuc-ios-don-gian-tu-dung-tren-token-va-cdk-bo-fiori-nxt-ha-co-tep-sinh-go-cong-cu-chep-mat-do-gon-menu-thu-hep.md). Mã `Button` đã về ngày 2026-11-10 — một component thay `Button` và `IconButton` cũ; **hình thức trong mã còn kiểu Horizon chép từ NXT**, hình đích là spec này. Chưa có người mở tệp này ra đối chiếu trọn với mã nên `verified:` giữ `chua-doi-chieu`; nơi dùng bản cũ đã chuyển và thư mục `icon-button/` đã xoá (đọc mã 2026-11-12).

**Hình đích (ADR-0143):** bốn biến thể giữ tên, hai cỡ `md`/`sm`, bo `--core-radius-control`; nhấn = `scale` + `opacity` rồi nảy về khi nhả; rê chuột nổi lên, hiện bóng, đổi nền mượt (mức Rõ, [`../DESIGN.md`](../DESIGN.md) §7, LW15); vô hiệu = cả nút mờ `--core-opacity-disabled`; vòng focus là bóng `--core-focus-ring-width` quanh nút. Nghiệp vụ của từng nút ở các màn — nhãn, điều kiện quyền, điều kiện khoá — giữ nguyên.

**Hình đích bộ Pastel** ([ADR-0170](../../adr/0170-nhanh-du-an-thay-navy-dong-bang-bo-pastel-hai-che-do-nen-chu-trang-6e4efb-nen-trang-co-trang-tri-thanh-ben-chuyen-sac-vien-thuoc-component-giu-api.md) quyết định 3, 5; chỉ trên nhánh dự án): mọi nút là **viên thuốc** — `--core-button-radius` → `--core-radius-pill`; nút chỉ-icon thành **tròn**. Nút `primary` nền `--core-color-bg-primary` — theme sáng là nền mang chữ trắng `--core-color-pastel-primary-strong`, theme tối là Primary tối với chữ tối; giá trị ở bảng token, nút không đổi tên token. Biến thể, cỡ, trạng thái, API giữ nguyên. Đã vào mã (đọc 2026-11-23) — hai hàng *Bộ Pastel* cuối bảng dưới.

| Mục trong spec | Có thật hôm nay (đọc mã 2026-11-12) | Còn nợ → sẽ thành |
| --- | --- | --- |
| Selector và lớp | Mã chép từ NXT: `src/FE/src/app/shared/components/button/src/button.ts`, chuỗi `selector: 'button[coreButton], a[coreButton], button[coreIconButton], a[coreIconButton]',`, chuỗi `export class CoreButton`; phần tử gốc là phần tử native | Không còn nợ |
| Nút chỉ có icon | Cùng một component: `button/src/button.ts`, chuỗi `this.host.hasAttribute('coreiconbutton')`, chuỗi `'[attr.data-icon-only]': 'iconOnly || null',`. Thư mục `icon-button/` **đã xoá** (đọc mã 2026-11-12) | Không còn nợ |
| Bọc nội dung — nút chỉ-icon không bọc, nút có chữ bọc | **Có** (đọc mã 2026-12-07): `button/src/button.ts`, mẫu `template:` — chuỗi `@if (iconOnly) {` dựng nội dung chiếu thẳng, nên icon là con trực tiếp của nút, không `<span>` bọc; nhánh còn lại chuỗi `<span class="core-button__content"><ng-container [ngTemplateOutlet]="noiDung" /></span>` — chỉ **nút có chữ** còn bọc. Lúc `loading`: nút chỉ-icon ẩn icon bằng CSS, `button/src/button.scss`, chuỗi `&[data-loading][data-icon-only] > :not(.core-button__spinner) {` đặt `opacity: 0`; nút có chữ ẩn phần bọc, chuỗi `&[data-loading] .core-button__content {`. Cả hai nhánh ẩn bằng `opacity` — nội dung còn trong luồng và cây truy cập, bề rộng nút giữ nguyên (mục *Trạng thái*, hàng `loading`). Vì sao: một `<span>` bọc mỗi nút nhân với số hàng của lưới ([ADR-0146](../../adr/0146-ngan-sach-hieu-nang-fe-co-trang-toi-da-100-dom-luoi-3000-do-cpu-4x-tren-may-dev-cam-backdrop-filter-bong-hai-lop.md) quyết định 2). Ca `button/src/button.spec.ts`, chuỗi `nút chỉ-icon: icon là con trực tiếp, không`; nút có chữ: chuỗi `.core-button__content` ở ca `loading` cùng tệp | Không còn nợ |
| API vào–ra | `button/src/button.ts`, chuỗi `readonly variant = input<CoreButtonVariant>('secondary');`, chuỗi `readonly loading = input(false, { transform: booleanAttribute });`; không `block`, `icon`, `iconPosition`, `ariaLabel`, `haspopup`, `expanded`, `controls`, `form`, `clicked`. Nơi dùng bản cũ (`<app-button`, `<app-icon-button`) đã chuyển — không còn trong `src/FE/src` ngoài chú thích | Không còn nợ |
| Dạng bật/tắt | `button/src/button.ts`, chuỗi `'[attr.aria-pressed]': 'isToggle() ? pressed() : null',` — hai chiều, mọi nút có nhãn lẫn chỉ-icon, chỉ `<button>` | Không còn nợ |
| Harness | `src/FE/src/app/shared/components/button/button.harness.ts`, chuỗi `export class ButtonHarness` | Không còn nợ |
| Test | `src/FE/src/app/shared/components/button/src/button.spec.ts`, chuỗi `describe('CoreButton'` | Các spec ghim T3–T9 ở bảng hành vi ghi theo bản cũ — đọc lại khi mở mục đó ra sửa |
| `CHANGELOG.md` | Có mục thay đổi phá vỡ của lô gỡ PrimeNG nhưng còn viết tiền tố cũ (`<button appButton>`, `<button appIconButton>`) — **lệch tiền tố `core`** (ADR-0139) | `tech-writer` hay `frontend-expert` sửa `CHANGELOG.md` — không phải spec |
| Hình thức | `src/FE/src/app/shared/components/button/src/button.scss`, chuỗi `.core-button[aria-disabled='true'] {`; `button/src/_token.scss`, chuỗi `$primary-bg: var(--core-button-primary-bg,` | Chưa đối chiếu lại từng token với bảng *Token dùng* |
| Trên lớp nổi theme tối; `ghost` rê đổi chữ (viết 2026-11-17) | Có (đọc mã 2026-11-17): `button/src/button.scss`, chuỗi `:where(.cdk-overlay-container) .core-button {` gán `--_bg`, `--_bg-hover` bậc `-raised` (mặc định ở `button/src/_token.scss`, chuỗi `$secondary-bg-raised`); `ghost` rê và nút bật có luật riêng cùng khối; chuỗi `--_text-hover: var(--core-color-text-default);` cho `ghost`. Cơ chế: lớp nổi nào cũng là con của vùng chứa CDK nên nút không cần thuộc tính ngữ cảnh. Ca `button/src/button.hinh-thuc.spec.ts` (trạng thái nghỉ, nút bật); rê thật: `src/FE/e2e/trung-bay/re-chuot-hinh-thuc.spec.ts`, ca `Button ghost: rê thì chữ text-default, nền bg-subtle (Button.md bảng Biến thể)`, `Button secondary trong lớp nổi: rê dùng bg-subtle-raised-hover`, `Button ghost trong lớp nổi: rê dùng bg-subtle-raised` | Không còn nợ |
| Cỡ | `button/src/button.ts`, chuỗi `export type CoreButtonSize = 'sm' \| 'md' \| 'lg';` — còn `'lg'` | Bỏ `'lg'` (ADR-0143 quyết định 5, hai cỡ): thay đổi phá vỡ nhỏ, ghi `CHANGELOG.md`; màn xác thực dùng `md` — `Cần chốt` #5 |
| Nhãn nút **có chữ** mở hộp nhập hay hộp chọn thêm — bảng dịch hàng 42, HIG `buttons` mục macOS (đọc 2026-11-16) | **Có** (đọc mã 2026-11-16): `src/FE/public/i18n/vi.json`, chuỗi `"them": "Thêm người dùng…",`, chuỗi `"tao": "Tạo đơn vị…",`, chuỗi `"ganVaiTro": "Gán vai trò…",`; ca `src/FE/src/app/platform/config/nhan-nut-hop-nhap.spec.ts` ghim chín nhãn có `…` và năm nhãn mở hộp xác nhận không có | Không còn nợ. Nút lưu, gửi, xác nhận, huỷ, nút chỉ-icon và nút mở hộp xác nhận không có `…` (người dùng chốt 2026-11-16) |
| Nút chỉ-icon có `Tooltip` — hàng 43, `buttons` mục Content (đọc 2026-11-16) | **Có** (đọc mã 2026-11-16): `button/src/button.ts`, chuỗi `needs coreTooltip with the same text as aria-label` — cảnh báo bản dev, đọc dấu `data-core-tooltip` mà `tooltip/src/tooltip.ts` đặt trên phần tử chủ (`Button` không import `Tooltip`); nơi dùng gắn `coreTooltip`: `platform/quan-tri/vai-tro/pages/danh-sach/danh-sach-vai-tro.page.html`, chuỗi `[coreTooltip]="'vaiTro.menu.moMenu'`; ca `button/src/button.spec.ts`, chuỗi `cảnh báo bản dev` | Không còn nợ. Nút chỉ-icon luôn kèm `Tooltip` cùng chữ với `aria-label` — mục *Accessibility*; nơi dùng tự gắn `coreTooltip` (người dùng chốt 2026-11-16, lựa chọn (a)) |
| Bộ Pastel — viên thuốc, nút chỉ-icon tròn | **Có** (đọc mã 2026-11-23): `button/src/_token.scss`, chuỗi `$radius: var(--core-button-radius, var(--core-radius-pill));` — nút chỉ-icon bề rộng bằng chiều cao nên tròn | Chưa có ca đo hình mới; ảnh chụp so sánh của test nút đổi — `test-engineer` |
| Bộ Pastel — nền `primary` | **Có** (đọc mã 2026-11-23): CSS sinh `src/FE/src/styles/sinh-ngu-nghia.css`, chuỗi `--core-color-bg-primary: var(--core-color-pastel-primary-strong);`; `button/src/_token.scss` đọc `--core-color-bg-primary` như trước | Tương phản chữ trên nền trên bản build — `test-engineer` |
| Lý do khoá thấy được — hàng 68, `feedback` (đọc 2026-11-16) | `button/src/button.ts`, chuỗi `Explain the reason next to the button` — chỉ là chú thích, component không ép | Nút khoá vì trạng thái luôn kèm lý do thấy được — mục *Accessibility*; thiếu lý do là lỗi của nơi dùng, review canh |
| Chuyển động (🚧 đã chốt 2026-11-26, đang thi công — [ADR-0173](../../adr/0173-nhanh-du-an-chuyen-dong-muc-ro-tran-350-ms-chieu-ra-theo-duong-dong-cua-cdk-chuyen-trang-view-transitions-goc-do-tren-gpu-vuot-ngan-sach-thi-giam-dung-cho.md), chỉ trên nhánh dự án) | Chỉ chuyển tiếp lúc nhấn, rê đổi nền tức thì: `button/src/button.scss`, chuỗi `transition-property: transform, opacity;` (đọc mã 2026-11-26) | Rê: nổi lên, bóng ở lớp giả hiện bằng `opacity`, đổi nền, chữ, viền; nhả: nảy về — hàng *Nút* của [`../DESIGN.md`](../DESIGN.md) §7; `--core-motion-scale-pressed` đổi giá trị ở bảng token, mã không đổi chỗ đọc — `frontend-expert` |

**Nền:** tự dựng — không bọc thư viện nào, không dùng CDK. Một nút không có hành vi "khó" nào theo [`../COMPONENTS.md`](../COMPONENTS.md) §4. Thư mục: `src/FE/src/app/shared/components/button/`; thay `Button` và `IconButton` cũ.

**Mốc nguồn:** HIG `buttons`, riêng nút bật/tắt theo `toggles` (đọc 2026-11-16); giá trị: bản xem trước đã duyệt 2026-11-13, khối "NÚT"; hình viên thuốc và màu bộ Pastel: bản xem trước đã duyệt 2026-11-23, mục "Phong cách Pastel" (ADR-0170); token: nhóm `--core-button-*`.

---

## Mục đích

Kích hoạt một hành động ngay trên trang hiện tại — bằng nhãn chữ, hoặc bằng đúng một icon kèm nhãn cho trình đọc màn hình.

## Khi nào dùng / khi nào KHÔNG dùng

| Dùng | Không dùng |
| --- | --- |
| Hành động **xảy ra tại chỗ**: lưu, huỷ, mở hộp thoại, gửi form, xác nhận | 🛑 Điều hướng sang tuyến khác → `<a routerLink>`. Cần hình thức nút thì `<a coreButton routerLink>` — vẫn là liên kết, giữ thao tác "mở tab mới" và menu chuột phải. Dùng `<button>` giả liên kết là lấy đi hai thao tác đó |
| Hành động chính hoặc phụ của một vùng; nút gửi của form | 🛑 Chọn một trong vài chế độ loại trừ nhau (Bảng / Thẻ, ngày / tuần) → [`Segmented.md`](./Segmented.md) |
| Nút bật/tắt một **chế độ hiển thị** trong thanh công cụ — "Chỉ xem của tôi", hiện khung chi tiết — bằng `pressed` | 🛑 Bật/tắt một **cài đặt** có hiệu lực ngay → entry point `switch`; lựa chọn chỉ có hiệu lực sau khi bấm Lưu → `checkbox`. Không dùng toggle cho hai việc này |
| Hành động rõ nghĩa bằng icon, lặp ở mỗi hàng bảng hay trong chỗ hẹp — dạng chỉ-có-icon `coreIconButton` | 🛑 Hành động không có icon quy ước (Duyệt, Bàn giao, Kết chuyển) → nút có nhãn chữ; [`../Icons.md`](../Icons.md) §2 bước 3. 🛑 Nút xác nhận cuối của thao tác phá huỷ luôn có chữ. 🛑 Mở chi tiết một hàng → `<a routerLink>` ở ô định danh, không phải nút xem |

**Không có nút kèm menu thả xuống.** Hành vi lớp nổi thuộc nhóm "khó" ở [`../COMPONENTS.md`](../COMPONENTS.md) §4: nút mở [`Menu.md`](./Menu.md) là một `Button` thường mang `aria-haspopup` và `aria-expanded` do nơi dùng đặt.

## Biến thể

Bốn vai nhấn mạnh, một công tắc dạng bật/tắt, hai hình thức hiển thị:

| Biến thể | Vai | Dùng khi |
| --- | --- | --- |
| `primary` | Nền `--core-color-bg-primary`, chữ `--core-color-text-on-primary`. Hành động chính của vùng. **Tối đa một mỗi vùng nhìn** | Lưu, Tạo. Xác nhận phá huỷ dùng `danger` ([`Dialog.md`](./Dialog.md)) |
| `secondary` — **mặc định** | Nền `--core-color-bg-subtle`, chữ `--core-color-text-default`, không viền. Hành động phụ | Huỷ, Xuất tệp, Quay lại. Mặc định **có chủ đích**: quên khai thì ra nút phụ — sai theo hướng an toàn |
| `ghost` | Không nền, chữ `--core-color-text-subtle`; rê chuột nền `--core-color-bg-subtle`, chữ `--core-color-text-default`. Hành động ít nhấn | Trong thanh công cụ, trong hàng bảng; nút chỉ-icon. 🛑 Không đứng một mình giữa văn bản |
| `danger` | Nền `--core-color-bg-danger-subtle`, chữ `--core-color-text-danger` — **ở mọi chỗ, trừ nút xác nhận mức `danger` của hộp xác nhận**: nút đó nền đặc `--core-color-bg-danger`, chữ `--core-color-text-on-danger` do chân hộp đặt lại `--core-button-danger-bg`, `-bg-hover`, `-text` (người dùng chốt 2026-11-18, đảo "giữ nền nhạt" 2026-11-17; [`Dialog.md`](./Dialog.md) bảng *Ba mức*). Không có biến thể nền đặc riêng của `Button` | Xác nhận xoá, khoá; hành động hàng loạt `danger` của `DataGrid`. 🛑 Không cho việc hoàn tác được |

Bốn vai của `buttons` đi vào bốn biến thể như sau (bảng dịch hàng 41): vai chính → `primary`; vai thường và vai huỷ → `secondary` hay `ghost`; vai phá huỷ → `danger`. Không giao `primary` cho hành động phá huỷ, kể cả khi đó là lựa chọn người dùng hay chọn nhất; chỗ `danger` đặc trong hộp xác nhận là điểm riêng của hàng 37, người dùng giữ 2026-11-16. Các nút đứng cạnh nhau trong cùng một nhóm cùng cỡ `--core-size-control-*` — ưu tiên nói bằng biến thể, không bằng cỡ (hàng 40).

| Hình thức | Cách khai | Ghi chú |
| --- | --- | --- |
| Nút có nhãn | `<button coreButton>` | Nhãn là động từ cộng đối tượng, không phải "OK". Nút **có chữ** mở hộp thoại cần người dùng nhập hay chọn thêm trước khi việc chạy xong thì nhãn kết thúc bằng `…` ngay trong giá trị khoá dịch: "Thêm người dùng…" mở hộp nhập, còn "Lưu" thì không. Không áp cho nút chỉ-icon (không có tiêu đề nhìn thấy) và cho nút mở hộp xác nhận (Xoá, Ngưng… — chỉ xin lời đồng ý, không xin đầu vào) (người dùng chốt 2026-11-16; bảng dịch hàng 42). Icon đầu hay cuối là một `Icon` đặt trong nội dung |
| Nút chỉ có icon | `<button coreIconButton aria-label="…">` | Bề rộng bằng chiều cao — bo viên thuốc nên nút thành **tròn** (🚧 bộ Pastel; trước đó vuông bo góc). `aria-label` bắt buộc, nói hành động **và** đối tượng — "Xoá vai trò Kế toán", không phải "Xoá" |
| Liên kết mang hình thức nút | `<a coreButton routerLink="…">` | Cùng hình thức, giữ ngữ nghĩa liên kết; `disabled`, `loading` có nghĩa, `type` không |
| Nút bật/tắt | `pressed` đặt thành `true` hay `false` | Chỉ `secondary` và `ghost`, chỉ trên `<button>`. `primary` và `danger` bản dev cảnh báo. Đang bật: nền `--core-button-pressed-bg` kèm viền `--core-button-pressed-border`, để trạng thái không chỉ khác ở màu — `toggles` đòi khác biệt bật/tắt thấy rõ, không dựa mỗi màu (bảng dịch hàng 11, 53). Nhãn **không đổi** khi bật/tắt: trình đọc màn hình đã đọc trạng thái nhấn |

## Kích thước

**Hai cỡ** (ADR-0143 quyết định 5): nút `md` cao `--core-size-control-md`, nút `sm` cao `--core-size-control-sm`.

| Cỡ | Chiều cao | Dùng khi |
| --- | --- | --- |
| `md` — **mặc định** | `--core-button-height-md` → mặc định `--core-size-control-md` | Mọi chỗ: form, hộp thoại, màn xác thực |
| `sm` | `--core-button-height-sm` → mặc định `--core-size-control-sm` | Thanh công cụ, hàng bảng, chỗ hẹp. Đệm ngang `--core-button-padding-inline-sm` |

Khoảng giữa icon và nhãn: `--core-button-gap` → mặc định `--core-space-gap-md`. Nhãn **không xuống dòng**; nút chỉ-icon bề rộng bằng chiều cao — tròn khi bo viên thuốc (bộ Pastel).

## Trạng thái

| Trạng thái | Xử lý | Áp dụng |
| --- | --- | --- |
| `default` | Nền, chữ theo biến thể — bảng *Biến thể*; bo `--core-button-radius` → `--core-radius-pill` (🚧 bộ Pastel, cả hai theme; trước đó `--core-radius-control`) — vòng focus là bóng nên đi theo đường bo; chữ `--core-typography-label-md-size`/`-weight` (cỡ `sm`: `--core-typography-label-sm-size`/`-weight`) | Có |
| `hover` | Nền theo biến thể: `--core-color-bg-primary-hover`, `--core-color-bg-subtle-hover`, `--core-color-bg-danger-subtle-hover`. Nút nổi lên một khoảng trượt, bóng `--core-elevation-button-hover` ở lớp giả hiện bằng `opacity`; nền, chữ, viền chuyển tiếp — nhịp ở hàng *Nút* của [`../DESIGN.md`](../DESIGN.md) §7, spec không đặt số (🚧 mã hôm nay đổi tức thì). Nút nằm trong hàng `core-data-grid`: rê chỉ đổi màu, **tức thì**, không nổi, không bóng, không chuyển tiếp màu; nhấn vẫn lún như nút thường (người dùng chốt 2026-11-26 sau đo; hàng *Nút trong hàng `DataGrid`* của [`../DESIGN.md`](../DESIGN.md) §7) — `button/src/button.scss`, chuỗi `:where(core-data-grid) & {` (đọc mã 2026-11-26). Nút nằm trong khung ô nhập chỉ đổi màu, không nổi, không bóng (*Cần chốt* 11) — mã nhận ra khung bằng selector ngữ cảnh: `button/src/button.scss`, chuỗi `:where(.core-form-field__control, .core-date-picker) & {` (đọc mã 2026-11-26). 🛑 Thêm một khung ô nhập mới mang nút bên trong thì phải thêm lớp của khung đó vào danh sách trong selector này, không thì nút trong khung mới sẽ nổi lên. **Bọc trong `@media (hover: hover)`.** Tắt khi `aria-disabled` | Có |
| `focus-visible` | Bóng `--core-focus-ring-width` màu `--core-focus-ring-color` quanh nút. Chỉ `:focus-visible` | Có |
| `active` | `transform: scale(var(--core-motion-scale-pressed))` và `opacity: var(--core-opacity-pressed)`, thời lượng `--core-motion-duration-fast`; không nổi khi đang nhấn; nhả thì nảy về theo đường cong của vai rê nút (§7). Tắt khi `aria-disabled` | Có |
| `disabled` | `aria-disabled="true"`, **không** thuộc tính `disabled` native: nút vẫn nhận focus để lời giải thích vì sao khoá đọc được. Hình: **cả nút mờ** `--core-opacity-disabled`, con trỏ `not-allowed`; không `scale` khi nhấn | Có |
| `loading` | `aria-busy="true"`; chặn kích hoạt như `disabled`, cả nút `--core-opacity-loading`, con trỏ `progress`; vòng quay `--core-button-spinner-width`, tròn `--core-button-spinner-radius`, quay một vòng mỗi `--core-motion-duration-loop` với `--core-motion-ease-linear`, đặt giữa nút. Nhãn và icon ẩn bằng `opacity: 0` mà **còn trong cây truy cập** — chữ không đổi, bề rộng nút giữ nguyên. Khi giảm chuyển động ([`../DESIGN.md`](../DESIGN.md) §7) vòng quay **chậm lại**, không đứng yên | Có |
| `pressed` | Chỉ khi `pressed` khác `undefined`: `aria-pressed`, `data-pressed`; nền `--core-button-pressed-bg`, chữ `--core-button-pressed-text`, viền `--core-button-pressed-border`. Disabled hay loading thì bấm không đảo | Có — chỉ nút bật/tắt |
| `error` | Không áp dụng. Nút không tự mang lỗi; kết quả hỏng của một hành động hiện ở toast lỗi ([`Toast.md`](./Toast.md)), hộp thông báo với lỗi nặng ([`Dialog.md`](./Dialog.md)) hay [`Alert.md`](./Alert.md) | Không |
| `empty` | Không áp dụng. Nút không nhãn là lỗi thi công — nút chỉ-icon thiếu `aria-label` là lỗi, bản dev ghi cảnh báo | Không |

**Vì sao `loading` giữ chữ trong cây truy cập:** đổi nhãn thành "Đang lưu…" làm nút đổi bề rộng, đẩy nút bên cạnh nhảy chỗ — người đang rê chuột tới "Huỷ" bấm nhầm. Vòng quay cộng `aria-busy` đã báo đủ; chữ còn nguyên cho trình đọc màn hình. **Vì sao loading phải chặn kích hoạt:** hai lần bấm nhanh sinh hai request, và một lệnh tạo bản ghi là hai bản ghi.

## Token dùng

> 📖 Giá trị: [`../DESIGN.md`](../DESIGN.md) §12.4, hàng `button`. Tệp này chỉ gọi tên.

| Nhóm | Token |
| --- | --- |
| Kích thước, khoảng cách, hình | `--core-button-height-{sm,md}` · `--core-button-padding-inline-{sm,md}` · `--core-button-gap` · `--core-button-radius` · `--core-button-icon-size` — mặc định `--core-size-control-{sm,md}`, `--core-space-gap-md`, `--core-radius-pill` (🚧 bộ Pastel; trước đó `--core-radius-control`), `--core-size-icon-md` |
| Chữ | `--core-typography-label-md-size`, `-label-md-weight`, `-label-sm-size`, `-label-sm-weight` |
| Màu theo biến thể | `--core-button-{primary,secondary,ghost,danger}-{bg,bg-hover,text}` — mặc định `--core-color-bg-primary`, `-bg-primary-hover`, `-text-on-primary`; `--core-color-bg-subtle`, `-bg-subtle-hover`, `-text-default`; `--core-color-text-subtle`; `--core-color-bg-danger-subtle`, `-bg-danger-subtle-hover`, `-text-danger` |
| Viền (Filter đè — `Cần chốt` #4) | `--core-button-{secondary,ghost,danger}-border` — mặc định `--core-color-bg-transparent` |
| Nút xác nhận phá huỷ | Biến thể `danger` với `--core-button-danger-bg`, `-text` do chân hộp xác nhận đặt lại thành `--core-color-bg-danger`, `--core-color-text-on-danger` (2026-11-18); hover — [`Dialog.md`](./Dialog.md) *Cần chốt* 13; không token nền đặc riêng |
| Trên lớp nổi — theme tối | Nút `secondary` và nền rê của `ghost`, nền `pressed` nằm trong hộp thoại, popover, panel lọc, panel lịch đọc bậc `-raised`: `--core-color-bg-subtle-raised` (nghỉ), `--core-color-bg-subtle-raised-hover` (rê, `pressed`) — tối sáng hơn nền lớp nổi nên nút không thành chữ trần; theme sáng cùng giá trị bậc thường (người dùng chốt 2026-11-17, [`../DESIGN.md`](../DESIGN.md) §2). Nút không tự biết mình nằm trên lớp nổi: lớp nổi đánh dấu ngữ cảnh, nút đọc token ngữ nghĩa theo dấu đó — cơ chế do `frontend-expert` chọn trong luật ADR-0133 |
| Bật | `--core-button-pressed-{bg,text,border}` — mặc định `--core-color-bg-subtle-hover`, `--core-color-text-default`, `--core-color-border-strong` |
| Vô hiệu, nhấn, tải | `--core-opacity-disabled` · `--core-motion-scale-pressed` · `--core-opacity-pressed` · `--core-opacity-loading` |
| Rê, nhả (vai rê nút, [`../DESIGN.md`](../DESIGN.md) §12.3) | `--core-motion-duration-button-hover` · `--core-motion-ease-button-hover` (`transform`) · `--core-motion-ease-standard` (màu, bóng) · `--core-motion-distance-button-hover` · `--core-elevation-button-hover` |
| Vòng quay | `--core-button-spinner-width` · `--core-button-spinner-radius` · `--core-motion-duration-loop` · `--core-motion-ease-linear` |
| Ngữ nghĩa đọc thẳng | `--core-focus-ring-width` · `--core-focus-ring-color` · `--core-motion-duration-fast` · `--core-motion-ease-standard` |
| Cho icon bên trong | Nút đặt `--core-icon-size` bằng `--core-button-icon-size`, nên `Icon` trong nút không cần cỡ ([`Icon.md`](./Icon.md) mục *Kích thước*) |

Chế độ màu cưỡng bức (`forced-colors: active`): viền nút `ButtonText`; nút `aria-disabled` chữ và viền `GrayText` — từ khoá màu hệ thống của CSS, không phải token.

## Responsive

| Ngưỡng | Hành vi |
| --- | --- |
| Mọi điểm ngắt | Nút không có điểm ngắt riêng. Nút giữ bề rộng theo nội dung; bề rộng 100% do bố cục của nơi dùng quyết |
| Nhóm nút ở chân hộp thoại, chân trang sửa, thanh công cụ | Nơi **đặt** quyết: xuống dòng, đảo `primary` lên trên khi xếp dọc, chiếm hết bề rộng ở màn hẹp — luật ở spec của nơi đó, không ở nút |

## Accessibility

| Khoản | Yêu cầu |
| --- | --- |
| Thẻ và vai trò | `<button>` hoặc `<a>` thật, không `role` thêm. 🛑 Không `<div role="button">` — mất Enter, Space, `type`, và mọi thứ miễn phí |
| `type` | Mặc định `button`, để nút trong form không gửi form ngoài ý muốn. Nút gửi khai `type="submit"` tường minh. Chỉ có nghĩa trên `<button>` |
| Tên truy cập | Nút có nhãn: chữ nhìn thấy. Nút chỉ-icon: `aria-label` hoặc `aria-labelledby`, chuỗi đã dịch, nói hành động và đối tượng; thiếu thì bản dev cảnh báo (WCAG 4.1.2). Nút chỉ-icon luôn kèm [`Tooltip.md`](./Tooltip.md) cùng chữ với `aria-label`, hiện khi rê chuột **và** khi focus bàn phím (LW2, bảng dịch hàng 43); `Tooltip` **không thay** `aria-label`. **Nơi dùng tự gắn `coreTooltip`** lên nút; `Button` không tự dựng tooltip; bản dev cảnh báo khi nút chỉ-icon thiếu `coreTooltip` (người dùng chốt 2026-11-16) |
| Icon trong nút | `Icon` trang trí mặc định (`aria-hidden`) — [`Icon.md`](./Icon.md) mục *Accessibility*. Không truyền `label` cho icon cạnh chữ |
| `disabled` | `aria-disabled="true"`; nút vẫn trong thứ tự Tab. Nút khoá vì trạng thái luôn kèm lý do người dùng đọc được — ngay cạnh nút hay trong `Tooltip`, ví dụ "Chọn ít nhất một dòng" (bảng dịch hàng 68); nút khoá mà không nói vì sao là lỗi của nơi dùng |
| `loading` | `aria-busy="true"`; kết quả xong báo qua vùng `aria-live` của `Toast`, không báo bằng chính nút |
| Nút bật/tắt | `aria-pressed="true"` hay `"false"`; nhãn không đổi theo trạng thái |
| Nút mở lớp nổi | `aria-haspopup`, `aria-expanded`, `aria-controls` là thuộc tính native do nơi dùng (hay directive của menu, hộp thoại) đặt trên phần tử gốc. Nút không có input riêng cho ba thứ này |
| Vùng bấm | Nhỏ nhất bằng `--core-button-height-sm`, đạt ≥ 24×24 (WCAG 2.2 SC 2.5.8; [`../DESIGN.md`](../DESIGN.md) §5.2) |
| Tương phản | Chữ trên nền đặc và viền lỗi theo bảng cặp ở [`../DESIGN.md`](../DESIGN.md) §12.6. Quét axe không đo được tương phản của icon; review giữ |
| Chữ | Nút không có chuỗi mặc định; nhãn và `aria-label` đến từ nơi dùng, đã qua ngx-translate ([`../../wiki-core/fe/08-i18n.md`](../../wiki-core/fe/08-i18n.md)) |

**Bản đồ phím**

| Phím | Hành vi |
| --- | --- |
| `Tab` / `Shift+Tab` | Vào hay ra khỏi nút — **kể cả khi `aria-disabled`**, để đọc được lý do khoá |
| `Enter` | Kích hoạt (native, `<button>` lẫn `<a>`). Bị chặn khi disabled hay loading |
| `Space` | Kích hoạt `<button>` (native). Liên kết không nhận `Space`. Bị chặn khi disabled hay loading |
| `Enter`, `Space` trên nút bật/tắt | Đảo `pressed` rồi chạy `(click)` của nơi dùng. Disabled hay loading thì không đảo |

## API

Selector — bốn dạng, phần tử gốc là phần tử native: `button[coreButton]`, `a[coreButton]`, `button[coreIconButton]`, `a[coreIconButton]` ([ADR-0131](../../adr/0131-thay-primeng-bang-component-tu-so-huu-theo-nxt-design-go-primeng-trong-lo-dau-roi-thay-tai-cho-trong-shared-components.md) quyết định 7; §1.5 của [`../../quy-uoc/fe-ui-conventions.md`](../../quy-uoc/fe-ui-conventions.md) sửa theo cùng lượt). Lớp `ButtonComponent`, tệp `button/button.component.ts`, `exportAs: 'coreButton'`. Phần tử gốc mang `data-variant`, `data-size`, `data-loading`, `data-icon-only`, `data-pressed` để harness và test đọc mà không đọc lớp CSS. Thư mục còn xuất: các kiểu `ButtonVariant`, `ButtonSize`, `ButtonType`, và lớp `ButtonHarness`.

Checklist ở [`../../wiki-core/fe/05-component-library.md`](../../wiki-core/fe/05-component-library.md) §6.1, luật F70 — đúng tám dòng:

| # | Mục | Có / không áp dụng | Tên input, output, slot, khoá dịch, token hoặc lý do |
| --- | --- | --- | --- |
| 1 | Bốn quy ước | Có | `input()`, `model()` dạng hàm; không `input.required` — không input nào bắt buộc; tên trung tính nghiệp vụ; không `ViewChild` |
| 2 | Điểm mở rộng bằng content projection | Có | nhãn và icon vào qua `<ng-content>`; không input chuỗi cho nhãn hay icon |
| 3 | `ControlValueAccessor` | Không áp dụng | không phải control biểu mẫu |
| 4 | `input()`, `model()`, `output()` | Có | bốn `input()`, một `model()` cho trạng thái hai chiều duy nhất (`pressed`); không `output()` — sự kiện là `(click)` native |
| 5 | Chuỗi ghi đè qua khoá dịch | Không áp dụng | không chuỗi mặc định nào |
| 6 | Token tầng component | Có | nhóm `--core-button-*` ở bảng *Token dùng*, hàng `button` ở [`../DESIGN.md`](../DESIGN.md) §12.4 |
| 7 | Harness | Có | `ButtonHarness`, hostSelector bốn dạng; đọc nhãn, biến thể, cỡ, `isDisabled()` (qua `aria-disabled`), `isLoading()`, `isPressed()`, `isIconOnly()`; thao tác `click()`, `focus()` |
| 8 | API công khai ổn định | Có | Đổi tên hay kiểu một input, bỏ một biến thể hay giá trị `size`, đổi chữ ký harness là thay đổi phá vỡ — mục *Dự án phải làm gì* trong `CHANGELOG.md` ([`../../quy-uoc/repo-artifact.md`](../../quy-uoc/repo-artifact.md) §15.2). Lượt này bỏ các input và output của bản cũ (hàng *API vào–ra* ở bảng đầu tệp): phá vỡ, ghi vào `CHANGELOG.md` |

Chi tiết:

| Tên | Chiều | Kiểu | Mặc định | Ghi chú |
| --- | --- | --- | --- | --- |
| `variant` | `input` | `ButtonVariant` — `'primary'` · `'secondary'` · `'ghost'` · `'danger'` | `'secondary'` | Sai theo hướng an toàn: quên khai ra nút phụ |
| `size` | `input` | `ButtonSize` — `'sm'` · `'md'` | `'md'` | Chiều cao theo token cỡ. Bỏ `'lg'`: xem bảng đầu tệp |
| `disabled` | `input` | `boolean` | `false` | Dạng thuộc tính chuỗi rỗng hợp lệ (`booleanAttribute`). Sinh `aria-disabled`, không sinh `disabled` native |
| `loading` | `input` | `boolean` | `false` | Sinh `aria-busy`, chặn kích hoạt, hiện vòng quay |
| `type` | `input` | `ButtonType` — `'button'` · `'submit'` · `'reset'` | `'button'` | Chỉ áp cho `<button>`; `<a>` bỏ qua |
| `pressed` | `model` | `boolean \| undefined` | `undefined` | `undefined` = nút thường, không `aria-pressed`. `true`/`false` = nút bật/tắt; bấm thì đảo, phát `pressedChange` — nối hai chiều `[(pressed)]`. Chỉ `secondary`, `ghost`, chỉ `<button>` |
| Nội dung | content projection | `<ng-content>` | — | Nhãn chữ và `Icon` — icon đầu hay cuối do thứ tự trong nội dung. Nơi dùng đặt `aria-label`, `aria-haspopup`, `aria-expanded`, `aria-controls`, `form`, `href`, `routerLink` thẳng trên phần tử gốc |
| Output | — | — | Không có | Dùng `(click)` native. Khi disabled hay loading, bấm bị chặn trước mọi trình xử lý của nơi dùng — bằng trình nghe pha *capture* trên chính phần tử |

**Khoá i18n:** không có — nút không mang chuỗi mặc định. Cảnh báo bản dev ghi ra console là thông báo cho lập trình viên, không phải chuỗi giao diện.

**Form:** nút không phải control nhập, không cài `ControlValueAccessor`. Nối lỗi BE của form ở lại `shared/forms/` — nút chỉ nhận `loading` và `disabled` từ nơi dùng.


## Danh sách hành vi của bản cũ

[ADR-0131](../../adr/0131-thay-primeng-bang-component-tu-so-huu-theo-nxt-design-go-primeng-trong-lo-dau-roi-thay-tai-cho-trong-shared-components.md) quyết định 17. Nguồn: spec cũ của `Button` và `IconButton`; unit test của bản cũ; các spec ghim `*.giu-hanh-vi-icon.spec.ts`. Phân loại: **giữ** — bản mới làm · **nơi dùng tự lo** — nêu nơi dùng · **bỏ có chủ đích** — kèm . Nguyên tắc tạm của đợt ([`../../adr/nhat-ky-quyet-dinh.md`](../../adr/nhat-ky-quyet-dinh.md), dòng 2026-11-10 gom mục chờ duyệt): điểm lệch chưa chốt thì theo NXT; lỗi của bản cũ thì sửa.

Tệp ca ghim — tên khoá `T<n>` dùng ở cột cuối:

| Khoá | Tệp |
| --- | --- |
| T1 | `src/FE/src/app/shared/components/button/button.component.spec.ts` |
| T2 | `src/FE/src/app/shared/components/icon-button/icon-button.component.spec.ts` |
| T3 | `src/FE/src/app/platform/xac-thuc/pages/dang-nhap/dang-nhap.giu-hanh-vi-icon.spec.ts` |
| T4 | `src/FE/src/app/platform/quan-tri/nguoi-dung/pages/chi-tiet/chi-tiet-nguoi-dung.giu-hanh-vi-icon.spec.ts` |
| T5 | `src/FE/src/app/platform/quan-tri/vai-tro/pages/danh-sach/danh-sach-vai-tro.giu-hanh-vi-icon.spec.ts` |
| T6 | `src/FE/src/app/shared/components/toolbar/toolbar.component.khoi-danh-sach.spec.ts` |
| T7 | `src/FE/src/app/shared/components/topbar/topbar.component.spec.ts` |
| T8 | `src/FE/src/app/platform/quan-tri/nguoi-dung/pages/danh-sach/danh-sach-nguoi-dung.giu-hanh-vi-icon.spec.ts` |
| T9 | `src/FE/src/app/shared/components/auth-field/auth-field.component.o-nhap.spec.ts` |

| # | Hành vi bản cũ | Phân loại | Ca đang ghim |
| --- | --- | --- | --- |
| 1 | Bấm không phát sự kiện khi `disabled` hay `loading` — chặn ở component, nơi dùng không tự nhớ | **Giữ**, bằng chặn bấm ở pha *capture*; output `clicked` bỏ — mọi `(clicked)` của nơi dùng đổi thành `(click)`. Tìm bằng `grep -rn '(clicked)' src/FE/src/app --include='*.html'` | T1 «phát clicked khi bấm bình thường» · «KHÔNG phát clicked khi loading — nút tự vô hiệu hoá» · «KHÔNG phát clicked khi disabled» |
| 2 | `type` mặc định `button`; nút gửi khai `submit` | **Giữ** | T1 «form: mặc định không sinh thuộc tính form; khai id thì nút thuộc về form đó dù đứng ngoài thẻ» (khẳng định `type`) |
| 3 | `form` — nút gửi đứng ngoài thẻ `<form>`, ở chân ngăn kéo và hộp thoại | **Nơi dùng tự lo**: thuộc tính native `[attr.form]` trên nút — `filter-panel`, các trang danh sách và chi tiết có hộp form | T1 «form: …» |
| 4 | `haspopup`, `expanded`, `controls` — thuộc tính ARIA của nút mở lớp nổi; `null` không sinh thuộc tính | **Nơi dùng tự lo**: thuộc tính ARIA native trên nút — nút lọc của `Filter`, nút theme của `Topbar`, nút ⋯ của ba trang danh sách | T1 «mặc định không sinh aria-haspopup / aria-expanded / aria-controls» · «khai cả ba → sinh đúng thuộc tính; expanded=false vẫn sinh "false"» · T2 các ca «aria của nút mở lớp nổi» · T7 «aria-haspopup="menu", aria-expanded phản ánh menu…» · «là nút mở menu: aria-haspopup="menu", aria-expanded="false", KHÔNG aria-pressed» |
| 5 | Nền trạng thái `expanded`: nút đang giữ lớp nổi trông như hover | **Bỏ có chủ đích** — NXT không có; nút dùng `aria-expanded` mà không đổi hình. Lý do: theo NXT khi chưa ai chốt khác | Chưa có ca — hình thức thuần CSS |
| 6 | `disabled` là thuộc tính native: nút không nhận focus, không Tab tới | **Bỏ có chủ đích** — theo NXT thành `aria-disabled`, nút vẫn nhận focus để đọc lý do. Hành vi "bấm không kích hoạt được" **giữ**; khẳng định tìm `[disabled]` đổi sang `[aria-disabled="true"]` | T1 «KHÔNG phát clicked khi loading — nút tự vô hiệu hoá» (khẳng định thuộc tính `disabled`) · T6 «disabled của dải → nút lọc disabled thật» · T8, T5 «đang xoá/khoá: … nút huỷ bị khoá» |
| 7 | `loading` khoá nút, đặt `aria-busy`, **chữ không đổi** | **Giữ** | T3 «đang gửi: nút bận (aria-busy), bị khoá, đúng một phần tử icon trang trí (spinner), chữ không đổi» · «gửi xong (lỗi): nút hết bận, hết khoá, spinner biến mất, không còn animation» · T4 «nút Mở khoá đang xử lý» |
| 8 | `loading` giữ **bề rộng** nút — spec cũ đòi, mã cũ không làm (nút co lại khi nhãn hẹp hơn vòng quay) | **Giữ, sửa lỗi của bản cũ**: vòng quay đặt giữa, nhãn `opacity: 0`, bề rộng không đổi. Nhãn **ẩn thị giác** lúc loading (spec cũ để nhãn nhìn thấy, vòng quay thay icon đầu); theo NXT. Ca đếm "đúng một phần tử icon (spinner thay icon thường)" đổi cách đếm — vòng quay không còn là `Icon`; icon thường vẫn còn trong cây, ẩn | T3, T4 «nút Mở khoá đang xử lý (icon thường kèm loading)» — «vẫn đúng một phần tử icon (spinner thay icon thường)». Chưa có ca cho bề rộng |
| 9 | Vòng quay chạy animation khi tải, đứng yên khi không tải | **Giữ**; ở chế độ giảm chuyển động nó **chậm lại thay vì dừng** — đã chốt ở [ADR-0132](../../adr/0132-nen-giao-dien-nxt-token-ba-tang-mot-mat-do-gon-layer-khai-mot-lan-lop-noi-top-layer-font-plus-jakarta-icon-tabler-chep-vao-repo.md) quyết định 12; ca `it.skipIf(GIAM_CHUYEN_DONG)` đổi theo | T3 «đang gửi: icon quay (có animation chạy)» · «không gửi: không phần tử nào của nút chạy animation» · T4 tương ứng |
| 10 | `block` — nút rộng 100% | **Nơi dùng tự lo**: bố cục của nơi dùng đặt bề rộng — hai màn xác thực dùng | Chưa có ca |
| 11 | `icon`, `iconPosition` — icon đầu hay cuối nhãn, tên trần không tiền tố | **Nơi dùng tự lo**: đặt `Icon` trước hay sau nhãn trong nội dung (không nơi dùng nào dùng icon cuối); tên icon theo [`../Icons.md`](../Icons.md) | T1 «icon leading/trailing: icon="refresh" → lớp pi pi-refresh…» (hết nghĩa — đổi sang `Icon`) · T4 «nút Sửa, Đặt lại mật khẩu, Khoá: tên truy cập là chữ, không aria-label, đúng một icon trang trí đứng TRƯỚC chữ» · T5 «nút Thêm: … đúng một icon trang trí đứng TRƯỚC chữ» |
| 12 | `ariaLabel` | **Nơi dùng tự lo**: thuộc tính `aria-label` native trên nút | T6 «0 điều kiện: không badge, không aria-label…» · «3 điều kiện: … aria-label mở đầu bằng đúng chữ nhìn thấy» |
| 13 | Host `<a>` — `a[app-button]`: hình thức nút, giữ ngữ nghĩa liên kết, không `<button>` lồng; `type`, `loading` không nghĩa | **Giữ**, `a[coreButton]` | T1 «host <a>: có href, lớp biến thể, KHÔNG có <button> con» · «font-family là --font-sans, không gạch chân» · T4 «nút hành động là liên kết dạng nút (<a app-button>)» · T5 «nút dạng liên kết không có icon (Mở ma trận quyền)» |
| 14 | `<a>` `disabled`: `aria-disabled`, không `href`, bấm không điều hướng, `tabindex="-1"`, mờ `opacity` | **Giữ** `aria-disabled` và chặn điều hướng; không `href` là **nơi dùng tự lo** (đặt `[routerLink]` bằng `null`, như `Sidebar` làm). **Bỏ có chủ đích** — `tabindex="-1"` và độ mờ: theo NXT liên kết khoá vẫn nhận focus, màu theo token `disabled` | T1 «disabled: aria-disabled, không href, bấm không điều hướng» (khẳng định `opacity` `0.55` và `cursor` đổi theo token) |
| 15 | Nhãn dùng họ chữ giao diện, không rơi về font hệ thống của `<button>` | **Giữ**: `font` lấy cả họ chữ từ token. Ca đo tên họ chữ đổi từ Be Vietnam Pro sang họ chữ mới | T1 «font-family tính ra bắt đầu bằng Be Vietnam Pro…» · phép đo A4 `src/FE/e2e/ha-tang/lop-a/a4-ho-font.ts` |
| 16 | Nút giữ vòng focus **ngoài**, cách mép — không theo luật một đường biên của ô nhập | **Giữ** | T1 «nút GIỮ vòng --color-focus có khoảng hở 2px…» · T9 «nút hiện/ẩn mật khẩu GIỮ vòng --color-focus có khoảng hở…» |
| 17 | Bốn biến thể; mặc định `secondary`; một `primary` mỗi vùng; `danger` chỉ cho hành động phá huỷ | **Giữ** | Chưa có ca |
| 18 | Ba cỡ theo token chiều cao | **Giữ**, token mới theo mật độ gọn; chiều cao mới thấp hơn | Chưa có ca cho nút; nút hiện/ẩn mật khẩu: T9 (về `FormField`) |
| 19 | Hover thêm bóng `--shadow-2`; `active` dịch xuống 1px và bỏ bóng; `disabled` mờ `opacity` 0.55 | **Bỏ có chủ đích** — theo NXT đổi nền theo token từng trạng thái, không bóng, không dịch chuyển, không mờ | Chưa có ca |
| 20 | Nhóm nút xuống dòng, `primary` lên trên khi xếp dọc dưới `$bp-md`; `block` ở hàng công cụ của màn và chân hộp thoại dưới `$bp-xs` | **Nơi dùng tự lo**: spec của `Dialog`, `Drawer`, `Layout` | Chưa có ca |
| 21 | `IconButton` mặc định `ghost` — bảng nhiều hàng không thành lưới viền | **Bỏ có chủ đích** — theo NXT mặc định `secondary`; nơi dùng trong hàng bảng khai `variant="ghost"` tường minh | Chưa có ca |
| 22 | `IconButton`: `ariaLabel` bắt buộc ở **lúc biên dịch**, không suy từ icon; nhãn nêu đối tượng; tooltip không thay nhãn | **Giữ** quy tắc nội dung. Cưỡng chế lúc biên dịch **mất**: `aria-label` là thuộc tính native, NXT chỉ cảnh báo bản dev — xem *Cần chốt* 1 | T5 «mỗi hàng có một nút ⋯: tên truy cập nêu tên hàng, không có chữ trong nút» · T8 «nút Sửa chỉ có icon…» · «nút ⋯ chỉ có icon: aria-label không rỗng, aria-haspopup=menu…» |
| 23 | `IconButton` vuông; icon căn giữa; vùng bấm nới bằng đệm, không bằng lề | **Giữ**: bề rộng bằng chiều cao, không đệm ngang. Vùng bấm nhỏ nhất thấp hơn bản cũ: mục *Accessibility* | Chưa có ca |
| 24 | `IconButton` `loading`: cạnh nút không đổi | **Giữ** (vòng quay đặt giữa, nút vuông theo token) | Chưa có ca |
| 25 | `IconButton` `pressed` một chiều (`null` = không phải nút bật/tắt); hình thức đang bật là nền thương hiệu nhạt cộng icon thương hiệu | **Giữ** `aria-pressed`; `pressed` thành `model()` hai chiều; hình thức đang bật theo token NXT — nền `--core-button-pressed-bg` và viền dày gấp đôi. Nơi dùng nối `[(pressed)]` hay `(pressedChange)`. Không nơi dùng nào trong mã dùng `pressed` hôm nay | T2 «mặc định: không aria-haspopup, aria-expanded, aria-pressed» |
| 26 | `IconButton` `danger`: icon đổi màu, **không** nền đỏ đặc, để cột hành động của bảng không thành dải báo động | **Bỏ có chủ đích** — theo NXT nút `danger` chỉ-icon có nền đặc như nút có nhãn. Nơi dùng trong hàng bảng dùng `ghost`; thao tác phá huỷ đi qua hộp xác nhận có nút chữ | Chưa có ca |
| 27 | Nhiều nút chỉ-icon cùng nhãn trong bảng phải phân biệt được giữa các hàng | **Nơi dùng tự lo**: `DataTable`, `Table` ghép định danh hàng vào `aria-label` | T5 «mỗi hàng có một nút ⋯: tên truy cập nêu tên hàng…» |
| 28 | Nút đóng của lớp nổi, nút gỡ của chip dùng hình thức `IconButton` | **Nơi dùng tự lo**: `Dialog`, `Toast`, `Alert`, `FilterChip` dùng `coreIconButton` — spec của từng cái | Chưa có ca của riêng Button |

## Ngoại lệ so với nguồn hình thức

Không có. Viền của nút bật/tắt đang bật không còn là chỗ khác nguồn: `toggles` tự đòi khác biệt trạng thái không chỉ ở màu. Tương phản không phải chữ của nút xám theo LW3 (bảng dịch hàng 10); vùng bấm nhỏ hơn 44 pt theo LW8 (hàng 3).

## Ổn định bố cục, hiệu năng

- **Bố cục:** không trạng thái nào đổi kích thước hay vị trí của nút liền kề. `loading` giữ bề rộng (nhãn `opacity: 0`, còn trong luồng); `active` chỉ `scale`; `hover` nổi lên bằng `transform` — không đổi hộp bố cục, không sinh `layout-shift`; `hover`, `pressed` đổi nền, không đổi cỡ.
- **Hiệu năng:** theo [ADR-0146](../../adr/0146-ngan-sach-hieu-nang-fe-co-trang-toi-da-100-dom-luoi-3000-do-cpu-4x-tren-may-dev-cam-backdrop-filter-bong-hai-lop.md): không `backdrop-filter`; không bóng ở trạng thái thường; bóng rê ở lớp giả một lớp, hiện bằng `opacity`, không chuyển tiếp `box-shadow`. Chuyển động: `transform`, `opacity`, màu nền, chữ, viền (§7). Số phần tử: nút chỉ-icon không có phần tử bọc nội dung, nút có chữ bọc nhãn một `<span>` — hàng *Bọc nội dung* ở bảng đầu tệp. Ô đo *rê qua dải nút* và *cuộn với con trỏ trên cột hành động của lưới* của ADR-0173 qđ 9; ô thứ hai đã vượt trên màn thật, nút trong hàng lưới đã về tức thì (2026-11-26).

## Do / Don't

- ✅ Một `primary` mỗi vùng. Còn lại `secondary` hay `ghost`.
- ✅ Khai `type="submit"` cho nút gửi; để mặc định `button` cho mọi nút khác.
- ✅ Dùng `loading` thay vì tự khoá bằng `disabled` ở nơi gọi — vòng quay và khoá luôn đi cùng nhau.
- ✅ Nhãn là động từ cộng đối tượng; nút `danger` ghi rõ phạm vi.
- ✅ Nút có chữ mở hộp nhập hay hộp chọn thêm kết thúc nhãn bằng `…`; nút làm xong ngay, nút chỉ-icon, nút mở hộp xác nhận thì không.
- ✅ Nút chỉ-icon luôn gắn `coreTooltip` cùng chữ với `aria-label`.
- ✅ Nút chỉ-icon trong hàng bảng khai `variant="ghost"`, và `aria-label` nêu cả đối tượng của hàng.
- ❌ Không dùng `<button>` để điều hướng — dùng `<a coreButton routerLink>`.
- ❌ Không dùng `<div role="button">`.
- ❌ Không đổi nhãn khi `loading`.
- ❌ Không truyền `label` cho `Icon` đứng cạnh chữ trong nút — trình đọc màn hình đọc hai lần.
- ❌ Không dùng `danger` cho việc hoàn tác được.
- ❌ Không đặt `outline: none` mà không thay bằng dấu hiệu focus khác.
- ❌ Không chép CSS của nút vào SCSS của màn để vẽ một thứ trông như nút.

## Cần chốt

| # | Câu hỏi | Ai trả lời được |
| --- | --- | --- |
| 1 | **Đã chốt 2026-11-10 (kiến trúc sư, dòng nhật ký về `aria-label` và `autocomplete` cùng ngày):** không cưỡng chế lúc build, không thêm lint — chưa có vi phạm thật ([ADR-0114](../../adr/0114-bo-so-no-luat-ve-rules-viec-ton-sang-issues-review-khong-sinh-viec-stop-chan-review-mot-lan-go-nhanh-chua-co-src.md)). Nút thiếu nhãn bị bắt bằng cảnh báo bản dev của component chép từ NXT, quét axe của lưới giao diện trên màn lưới đi qua, và review. Kích hoạt lint hay `input.required` khi có vi phạm thật thứ hai lọt tới review hay lưới. Giữ `input.required` của `IconButton` cũ bị loại: lệch API chép về | Đã trả lời |
| 2 | Luật F55 và lệnh dò selector cấp cao nhất ([`../../quy-uoc/fe-ui-conventions.md`](../../quy-uoc/fe-ui-conventions.md) §4.2) viết cho selector phần tử `app-<tên>`. Component selector thuộc tính trên phần tử native — nút, và về sau ô nhập — viết khối bọc thế nào để vẫn thoả luật | `architect`, khi sửa §1.5 và §4.2 trong lô gỡ PrimeNG |
| 3 | **Đã trả lời 2026-11-10:** các ô từng mang tiền tố chờ duyệt đều thuộc giao diện, hành vi tương tác, accessibility, token hay câu chữ hiển thị; người dùng đã duyệt chung (dòng 2026-11-10 về lời duyệt chung ở [`../../adr/nhat-ky-quyet-dinh.md`](../../adr/nhat-ky-quyet-dinh.md)) và tiền tố đã gỡ | Đã trả lời |
| 4 | Nút của [`Filter.md`](./Filter.md) cần đổi viền và chữ khi đang có điều kiện lọc — `Button` không có trạng thái "đang lọc". Trước chốt, `filter.component.scss`, chuỗi `.filter__trigger[data-active]`, đè **biến nội bộ** `--button-border`, `--button-text` của `Button` (đã sửa, xem cột cuối); NXT làm đúng thế (`filter.css`, chuỗi `.nxt-filter .nxt-button[data-active]` đè `--_border`, `--_text`) nhưng luật *Biến CSS nội bộ* ở [`../COMPONENTS.md`](../COMPONENTS.md) §6 cấm component khác đọc biến đó. **Đề xuất, theo NXT ở chỗ không thêm API:** (a) `Button` **không** thêm input hay thuộc tính cho trạng thái này — `aria-pressed` sai nghĩa (nút lọc mở hộp thoại, mang `aria-haspopup` và `aria-expanded`, không phải nút bật/tắt; `pressed` còn vẽ nền chọn và viền dày gấp đôi, thứ Filter không muốn), và NXT cũng không có; (b) `Filter` đè **token tầng component công khai** `--core-button-secondary-border`, `--core-button-secondary-text` trên chính nút của nó, như `ActionBar` đã làm với `--core-button-secondary-*` (`action-bar.component.scss`, chuỗi `--core-button-secondary-border:`), gán bằng `--core-filter-active-border`, `--core-filter-active-text`. Làm (b) thì mã `Filter` hết đụng biến nội bộ; `Button` không đổi dòng nào. Nếu về sau từ hai component trở lên cần "đổi màu theo ngữ cảnh" mà đè token thấy gượng, mở lại câu này để thêm API cho `Button`. Mã sửa ở [`Filter.md`](./Filter.md) bảng đầu tệp, hàng *Màu nút đang lọc* | Đã chốt (b) 2026-11-10 — phiên chính theo uỷ quyền người dùng duyệt chung đề xuất token theo NXT; gán token khác với đọc token (ADR-0133 điều 2 cấm đọc), cùng khuôn `--core-icon-size` (`DESIGN.md` §1 luật 4). **Mã đã theo (đọc 2026-11-10):** `filter.component.scss`, chuỗi `.filter__trigger[data-active]`, gán `--core-button-secondary-border` và `--core-button-secondary-text` (bằng `--core-filter-active-border`, `--core-filter-active-text`); `Button` không đổi dòng nào. Không còn nợ |
| 5 | **Đã chốt 2026-11-13 (người dùng):** bỏ `size="lg"`; màn xác thực chuyển sang `md` | Đã trả lời |
| 6 | **Đã chốt 2026-11-13 (người dùng):** giữ viền nút bật/tắt (từng là ngoại lệ #1, `tro-nang`; từ 2026-11-16 không còn là ngoại lệ — khớp `toggles`); giữ bốn biến thể, chưa thêm `neutral` | Đã trả lời |
| 7 | **Đã chốt 2026-11-16 (người dùng), lựa chọn (a):** nơi dùng tự gắn `coreTooltip` cho nút chỉ-icon (như `core-filter` đang làm); `Button` không tự dựng tooltip, không phụ thuộc `Tooltip`; bản dev cảnh báo khi `coreIconButton` thiếu `coreTooltip` — không đổi API, cùng khuôn cảnh báo `aria-label` | Đã trả lời |
| 8 | **Đã chốt 2026-11-16 (người dùng):** `…` chỉ cho nút **có chữ** mở hộp nhập hay hộp chọn thêm; không áp cho nút chỉ-icon — nút lọc của [`Filter.md`](./Filter.md), nút `valueHelp` của [`Combobox.md`](./Combobox.md), nút lịch của [`DatePicker.md`](./DatePicker.md) giữ tên truy cập và chữ `Tooltip` trần | Đã trả lời |
| 9 | **Đã chốt 2026-11-16 (người dùng):** nút mở hộp xác nhận ([`Dialog.md`](./Dialog.md) mục *Khi nào dùng*) **không** có `…` — hộp chỉ xin lời đồng ý, không xin đầu vào; có `…` cho nút mở hộp nhập, hộp chọn | Đã trả lời |
| 10 | **Đã trả lời (người dùng 2026-11-23):** không cần đối chiếu thêm trang HIG `buttons` cho hình viên thuốc — người dùng đã duyệt hình đó qua bản xem trước Pastel; bảng *Ngoại lệ so với nguồn hình thức* không thêm hàng | Đã trả lời |
| 11 | **Đã trả lời 2026-11-26 (người dùng):** nút nằm trong khung ô nhập — nút lịch của [`DatePicker.md`](./DatePicker.md), nút hiện mật khẩu, nút xoá của ô tìm — **không** nổi lên, không bóng, chỉ đổi màu như nút trang ([`../DESIGN.md`](../DESIGN.md) §7 hàng *Nút trang; nút nằm trong khung ô nhập*) | Đã trả lời |

## Lịch sử quyết định

| Ngày | Giá trị cũ → giá trị mới | Vì sao |
| --- | --- | --- |
| 2026-11-11 | Bốn vai theo NXT: `secondary` chữ đen viền xám, `danger` cho xác nhận xoá; ba cỡ `sm`/`md`/`lg`; hover có transition; nhấn đổi nền đậm hơn; vô hiệu đổi bộ màu riêng; vòng focus ngoài nút có khoảng hở → hình `sap.m.Button` Horizon: `secondary` chữ xanh, `danger` không dùng ở màn Core; một cỡ Compact (`lg` chỉ ở màn xác thực); đổi tức thì; nhấn theo tham số Horizon của nút; vô hiệu mờ 0.4; vòng focus 2px vẽ trong | Fiori Horizon (lô 0b, ADR-0140) |
| 2026-11-11 | Bảng *Độ lệch so với NXT* → bảng *Ngoại lệ so với Fiori* | Thứ bậc Fiori → NXT |
| 2026-11-12 | Bảng *có thật hôm nay* theo mã sinh (`button/src/button.ts`); nơi dùng bản cũ đã chuyển, `icon-button/` đã xoá; hình Horizon từ "chưa đối chiếu" → có; khe icon–chữ `--core-button-gap`; ghi lệch tiền tố ở `CHANGELOG.md` | Mã đã về (lô 1–2 Form); phiên chính chốt theo uỷ quyền 2026-11-12 |
| 2026-11-13 | Hình Horizon (Fiori `Emphasized`, `Default` chữ xanh, cao 26 trong ô 32, mờ 0.4, focus 2px vẽ trong, ba cỡ có `lg`) → hình iOS: `secondary` nền xám nhạt, hai cỡ `md`/`sm`, mờ `--core-opacity-disabled`, nhấn `scale` + `opacity`, focus là bóng quanh nút; xác nhận phá huỷ dùng `danger` | ADR-0143 quyết định 5, 7, 10, 11 |
| 2026-11-16 | Nhãn nút mở hộp thoại không `…` → kết thúc bằng `…`; nút chỉ-icon có `Tooltip` bắt buộc (trước: bổ sung); bảng *Ngoại lệ* một hàng `tro-nang` (viền nút bật) → *Không có*; dòng *Mốc nguồn* bản xem trước → trang HIG `buttons`, `toggles` | Người dùng chốt `…` ngày 2026-11-16 (bảng dịch hàng 42); hàng 43, 68; viền nút bật khớp `toggles` nên hết là chỗ khác nguồn; [ADR-0153](../../adr/0153-nguon-hinh-thuc-la-apple-hig-components-dich-sang-web-muc-macos-la-chuan-luat-web-giu-tren-hig-khong-vat-lieu-kinh-khong-tai-san-apple.md) quyết định 11, 12 |
| 2026-11-16 (lượt sau) | `…` "nút mở hộp thoại hay cần nhập thêm" → chỉ nút **có chữ** mở hộp nhập, hộp chọn; không áp cho nút chỉ-icon và nút mở hộp xác nhận. Ai gắn `Tooltip` cho nút chỉ-icon: chưa chốt → nơi dùng tự gắn `coreTooltip`, bản dev cảnh báo khi thiếu | Người dùng chốt `Cần chốt` #7, #8, #9 ngày 2026-11-16 |
| 2026-11-17 | Nút xác nhận phá huỷ nền đặc `--core-color-bg-danger` chữ `--core-color-text-on-danger` → như biến thể `danger` nền nhạt, chữ đỏ; thêm hàng *Trên lớp nổi — theme tối*: `secondary`, `ghost` rê, `pressed` đọc `--core-color-bg-subtle-raised`, `-raised-hover` | Người dùng giữ nền nhạt ("Giữ danger") 2026-11-17 — mã đã vẽ nền nhạt; bậc `-raised` người dùng chốt 2026-11-17: theme tối nút `secondary` trong hộp thoại trùng nền hộp (kiểm HIG-web 2026-11-16) |
| 2026-11-18 | Nút xác nhận mức `danger` của hộp xác nhận như biến thể `danger` nền nhạt → nền đặc `--core-color-bg-danger`, chữ `--core-color-text-on-danger`, do chân hộp đặt lại ba token màu của nút; mọi nút `danger` khác giữ nền nhạt | Người dùng chốt 2026-11-18 (quyết định 4) sau bản xem trước "PA 2": nút xóa đỏ đặc; đảo "giữ nền nhạt" 2026-11-17. [`Dialog.md`](./Dialog.md) giữ định nghĩa |
| 2026-11-23 | Bo `--core-button-radius` → `--core-radius-control` → `--core-radius-pill` (viên thuốc); nút chỉ-icon vuông bo góc → tròn. Nền `primary` giữ token `--core-color-bg-primary`, giá trị đổi ở bảng token (theme sáng `--core-color-pastel-primary-strong` mang chữ trắng). Chỉ trên nhánh dự án | Người dùng duyệt bản xem trước Pastel 2026-11-23: nút, segmented, phân trang dạng viên thuốc; nền mang chữ trắng `--core-color-pastel-primary-strong` vì chữ trắng trên Primary `--core-color-pastel-primary-light` của bộ Pastel khi đó chỉ 3,99:1 ([ADR-0170](../../adr/0170-nhanh-du-an-thay-navy-dong-bang-bo-pastel-hai-che-do-nen-chu-trang-6e4efb-nen-trang-co-trang-tri-thanh-ben-chuyen-sac-vien-thuoc-component-giu-api.md) quyết định 3, 5) |
| 2026-11-23 (đối chiếu sau thi công) | Hai hàng *Bộ Pastel* của bảng đầu tệp "chưa có" → "**Có**": `--core-button-radius` mặc định `--core-radius-pill`; CSS sinh mang nền chủ đạo Pastel. Giá trị thiết kế không đổi; nhãn giữ `🚧` vì các nợ khác của bảng và chưa có ca đo hình mới | Đọc mã sau lượt nhóm B của `frontend-expert` |
| 2026-11-26 | Rê đổi nền tức thì, không chuyển tiếp; nút trong khung ô nhập chỉ đổi màu (*Cần chốt* 11, người dùng chốt cùng ngày); nhấn thu `--core-scale-98` → rê nổi lên, bóng lớp giả, nền, chữ, viền chuyển tiếp; nhấn thu `--core-motion-scale-pressed` giờ trỏ `--core-scale-96`, nhả nảy về (hàng *Nút* của [`../DESIGN.md`](../DESIGN.md) §7) | Người dùng chọn mức Rõ trên bản xem trước chuyển động; ADR-0173, LW15; chỉ trên nhánh dự án |
| 2026-11-26 (giảm theo đo) | Rê nút: `--core-motion-duration-button-hover` 210ms → 150ms; `--core-motion-ease-button-hover` `--core-ease-overshoot` → `--core-ease-overshoot-soft`; độ nổi, thu nhấn không đổi (giảm về mức Vừa theo đo hiệu năng — [`../DESIGN.md`](../DESIGN.md) §12.3) | Người dùng chốt 2026-11-26 sau phép đo; ADR-0173 qđ 9 |
| 2026-11-26 (giảm theo đo trên màn thật) | Nút trong hàng `core-data-grid`: rê nổi lên `--core-motion-distance-button-hover`, bóng lớp giả, màu chuyển tiếp `--core-motion-duration-button-hover` 150ms → chỉ đổi màu tức thì (`--core-motion-duration-instant`), không nổi, không bóng; nhấn giữ | Người dùng chốt 2026-11-26; ADR-0173 qđ 9. Vì sao: cuộn lưới với con trỏ trên nút hàng vượt ngân sách; ở bậc này hết vượt |
| 2026-12-07 | Không đổi hình hay API. Nút chỉ-icon: nội dung bọc `<span class="core-button__content">` → không bọc, icon là con trực tiếp, ẩn lúc `loading` bằng CSS (`opacity: 0`); nút có chữ giữ phần bọc. Thêm hàng *Bọc nội dung* ở bảng đầu tệp | Mã đổi để đạt ngân sách DOM của lưới ([ADR-0146](../../adr/0146-ngan-sach-hieu-nang-fe-co-trang-toi-da-100-dom-luoi-3000-do-cpu-4x-tren-may-dev-cam-backdrop-filter-bong-hai-lop.md) quyết định 2): một `<span>` bọc mỗi nút nhân với số hàng của lưới. Phiên chính giao sửa spec theo mã đọc 2026-12-07 |
