---
kind: luat
scope: core
verified: chua-doi-chieu
---

# Segmented

🚧 **ĐÃ CHỐT — ĐANG THI CÔNG.** Mã `Segmented` đã về — `core-segmented` và harness theo entry point `segmented` của NXT; không thay component cũ nào (bản cũ `SegmentedControl` chỉ là đặc tả, [ADR-0131](../../adr/0131-thay-primeng-bang-component-tu-so-huu-theo-nxt-design-go-primeng-trong-lo-dau-roi-thay-tai-cho-trong-shared-components.md) quyết định 10, pha 3, lượt C). **Hình thức trong mã còn kiểu Horizon chép từ NXT**; hình đích là spec này, theo [ADR-0143](../../adr/0143-nguon-hinh-thuc-ios-don-gian-tu-dung-tren-token-va-cdk-bo-fiori-nxt-ha-co-tep-sinh-go-cong-cu-chep-mat-do-gon-menu-thu-hep.md). Chưa có người mở tệp này ra đối chiếu trọn với mã nên `verified:` giữ `chua-doi-chieu`. Nhãn còn `🚧` vì nợ ở cột *Còn nợ → sẽ thành*.

**Hình đích (ADR-0143):** đường trượt `--core-color-bg-track` bo `--core-radius-segment`, núm chọn `--core-color-bg-thumb` bo `--core-radius-segment-thumb` nổi bằng `--core-elevation-xs`; rê chuột đổi chữ; đổi chọn thì núm trượt tới option mới, chữ đổi màu cùng nhịp (mức Rõ, [`../DESIGN.md`](../DESIGN.md) §7, LW15, chỉ trên nhánh dự án); vô hiệu mờ `--core-opacity-disabled`; vòng focus là bóng quanh mặt option.

**Hình đích bộ Pastel** ([ADR-0170](../../adr/0170-nhanh-du-an-thay-navy-dong-bang-bo-pastel-hai-che-do-nen-chu-trang-6e4efb-nen-trang-co-trang-tri-thanh-ben-chuyen-sac-vien-thuoc-component-giu-api.md) quyết định 3, 5; chỉ trên nhánh dự án) thay câu trên ở ba chỗ: rãnh và núm là **viên thuốc** (`--core-radius-pill`); núm đang chọn **nền chủ đạo đặc** `--core-color-bg-primary`, chữ `--core-color-text-on-primary` — theme sáng là nền mang chữ trắng `--core-color-pastel-primary-strong`, theme tối Primary tối chữ tối — thay núm trắng chữ thường; núm **không viền** (người dùng chốt 2026-11-23). Đã vào mã — hàng *Bộ Pastel* của bảng dưới.

Đọc mã 2026-11-13, chỉ bằng đọc mã (không chạy ứng dụng). Neo bằng chuỗi tìm được trong tệp; thư mục `src/FE/src/app/shared/components/segmented/`.

| Mục trong spec | Có thật hôm nay (đọc mã 2026-11-13) | Còn nợ → sẽ thành |
| --- | --- | --- |
| Lớp và selector | `src/FE/src/app/shared/components/segmented/src/segmented.ts`, chuỗi `selector: 'core-segmented',`, chuỗi `export class CoreSegmented<T extends string = string> implements ControlValueAccessor` | Không còn nợ |
| Nhóm radio gốc | `segmented/src/segmented.ts`, chuỗi `<fieldset class="core-segmented__group"`, chuỗi `<legend class="core-segmented__label"`, chuỗi `type="radio"` | Không còn nợ |
| API vào–ra | `segmented/src/segmented.ts`, chuỗi `readonly options = input.required<CoreSegmentedOption<T>[]>();`, chuỗi `readonly value = model<T>();`, chuỗi `readonly size = input<'sm' \| 'md'>('md');`, chuỗi `readonly iconOnly =`. **Không có** output `selected` và input `loading` trong tệp (đọc 2026-11-13) | Thêm `selected`, `loading` theo mục *API* và bảng *Trạng thái* `loading` — `frontend-expert` |
| Style | `src/FE/src/app/shared/components/segmented/src/segmented.scss`, chuỗi `@layer core.components`, chuỗi `box-shadow: var(--core-elevation-xs);`; `segmented/src/_token.scss`, chuỗi `$track-bg: var(--core-segmented-track-bg,` | Chưa đối chiếu lại với bảng *Token dùng* |
| Harness, test | `src/FE/src/app/shared/components/segmented/segmented.harness.ts`, chuỗi `export class SegmentedHarness`; `segmented/src/segmented.spec.ts`, chuỗi `describe('CoreSegmented'` | Không còn nợ |
| Nơi dùng | Chỉ trang trưng bày: `src/FE/src/app/platform/trung-bay/components/mau-segmented/mau-segmented.component.html`, chuỗi `<core-segmented` | Không còn nợ |
| Đoạn chữ cùng bề rộng (viết 2026-11-17; mục *Kích thước*) | Có (đọc mã 2026-11-17): `segmented/src/segmented.scss`, chuỗi `grid-auto-columns: 1fr;` ở `.core-segmented__track {` — sửa sau lần đo 2026-11-16 thấy "Tháng", "Quý", "Năm" ba bề rộng khác nhau | Chưa đo lại bằng trình duyệt — `test-engineer` |
| Nhãn nhóm hiện (`showLabel`) màu nhãn trường (viết 2026-11-17) | Có (đọc mã 2026-11-17): `segmented/src/_token.scss`, chuỗi `$label-text: var(--core-segmented-label-text, var(--core-color-text-label));` | Chưa đo lại bằng trình duyệt — `test-engineer` |
| Bộ Pastel — viên thuốc, núm đang chọn nền chủ đạo đặc, không viền (mục *Trạng thái*, dòng `default`) | **Có** (đọc mã 2026-11-23): `segmented/src/_token.scss`, chuỗi `$radius: var(--core-segmented-radius, var(--core-radius-pill));`, chuỗi `$thumb-radius: var(--core-segmented-thumb-radius, var(--core-radius-pill));`, chuỗi `$selected-bg: var(--core-segmented-selected-bg, var(--core-color-bg-primary));`, chuỗi `$selected-text: var(--core-segmented-selected-text, var(--core-color-text-on-primary));` — không còn `$selected-border`; núm `segmented/src/segmented.scss`, chuỗi `border-radius: tp.$thumb-radius;` | Chưa chạy test; giá trị `--core-color-bg-primary` theo CSS sinh — `test-engineer` |
| Không trộn chữ và icon trong một control — bảng dịch hàng 56, HIG `segmented-controls` (đọc 2026-11-16) | **Có** (đọc mã 2026-11-16): `segmented/src/segmented.ts`, chuỗi `option(s) without an icon keep a visible label` — cảnh báo bản dev khi `iconOnly` mà có option thiếu `icon`; ca `segmented/src/segmented.spec.ts`, chuỗi `cảnh báo bản dev khi option thiếu icon`. Option thiếu `icon` vẫn hiện chữ (`[class.core-visually-hidden]="iconOnly() && o.icon"`) | Không còn nợ theo hướng cảnh báo bản dev; hai chiều chốt trong `Cần chốt` #7 |
| Chuyển động (🚧 đã chốt 2026-11-26, đang thi công — ADR-0173) | Núm là nền của chính mặt option đang chọn, đổi chọn và rê chuột tức thì: `segmented/src/segmented.scss` không có quy tắc `transition` hay `animation` (đọc mã 2026-11-26) | Núm chung trượt, chữ chuyển màu — dòng *đổi chọn* ở mục *Trạng thái* — `frontend-expert` |

**Nền:** tự dựng, trên các `<input type="radio">` gốc trong `<fieldset>` — mũi tên, vòng, bỏ qua mục khoá, ngữ nghĩa nhóm đều do trình duyệt làm, nên không cần CDK và không có hành vi "khó" của [`../COMPONENTS.md`](../COMPONENTS.md) §4. Thư mục `src/FE/src/app/shared/components/segmented/`.

**Mốc nguồn:** HIG `segmented-controls` (đọc 2026-11-16); giá trị: bản xem trước đã duyệt 2026-11-13, khối "Segmented" (mật độ hàng, tab nhỏ); bộ Pastel: bản xem trước đã duyệt 2026-11-23, segmented có chữ ở thẻ "Người dùng mới" của tab tổng quan (ADR-0170); token: nhóm `--core-segmented-*`.

---

## Mục đích

Chuyển nhanh giữa hai đến năm lựa chọn loại trừ nhau của cùng một khối nội dung, hiện cả các lựa chọn cùng lúc.

## Khi nào dùng / khi nào KHÔNG dùng

| Dùng | Không dùng |
| --- | --- |
| Đổi kiểu hiển thị: bảng hay thẻ; kỳ báo cáo: tháng, quý, năm | 🛑 Chuyển giữa các **phần nội dung khác nhau** → [`Tabs.md`](./Tabs.md) — đó là `tablist` có `tabpanel`, cái này thì không |
| Lọc nhanh theo vài nhóm cố định có hiệu lực ngay trên vùng đang xem | 🛑 Hơn năm lựa chọn hoặc nhãn dài → ô chọn của [`FormField.md`](./FormField.md) hay [`RadioGroup.md`](./RadioGroup.md) dọc |
| Hai chế độ có tên rõ: "Của tôi / Tất cả" | 🛑 Chọn một **giá trị** của form cần báo lỗi, bắt buộc, hay chỉ đọc → [`RadioGroup.md`](./RadioGroup.md) |
| Chọn một giá trị ngắn trong thanh công cụ — nơi hiện hết lựa chọn nhanh hơn mở một danh sách | 🛑 Chọn nhiều giá trị cùng lúc → `core-checkbox-group` ở [`Checkbox.md`](./Checkbox.md) |

`Segmented` dùng được với form (`formControl`, `formControlName`) cho lựa chọn **luôn có giá trị mặc định**; nó không có trạng thái lỗi hay chỉ đọc — khi cần, đó là `RadioGroup`.

**Vì sao là nhóm radio chứ không phải `tablist`.** Nhìn thì giống hệt, nhưng `tablist` là một lời hứa: trình đọc màn hình báo có `tabpanel` đi kèm và focus sẽ đi vào đó. Component này không đổi panel — nó đổi giá trị trong vùng đang có. Khai `tablist` ở đây là hứa một thứ không tồn tại.

## Biến thể

| Cách dùng | Cấu hình | Dùng khi | Không dùng khi |
| --- | --- | --- | --- |
| Có nhãn (mặc định) | — | Hầu hết trường hợp | |
| Chỉ icon | `iconOnly` | Thanh công cụ chật, icon quen thuộc: bảng / thẻ, sáng / tối | Icon không tự giải thích được |
| Nhãn nhóm hiện | `showLabel` | Đứng trong form cạnh các [`FormField.md`](./FormField.md) có nhãn hiển thị — "Cách duyệt" | Thanh công cụ, cạnh tiêu đề thẻ: ngữ cảnh đã nói nhóm chọn gì |

Một control chỉ có chữ hoặc chỉ có icon, không trộn hai thứ (bảng dịch hàng 56, `segmented-controls` mục Content): với `iconOnly`, **mọi** option phải có `icon`; option thiếu `icon` là lỗi thi công, bản dev ghi cảnh báo. Nhãn bị ẩn vẫn đọc được và hiện thành chú thích [`Tooltip.md`](./Tooltip.md) cho từng đoạn.

Mọi đoạn là một lựa chọn trạng thái của cùng một khối; không đặt đoạn hành động ("Xuất", "Thêm") vào nhóm, và không dùng nhóm làm hàng nút (hàng 56). Nhãn là danh từ hay cụm danh từ ngắn, cùng loại với nhau — "Tháng", "Quý", "Năm" — để các đoạn bằng nhau về bề rộng.

## Kích thước

| Cỡ | Chiều cao | Dùng khi |
| --- | --- | --- |
| `sm` | `--core-segmented-height-sm` → `--core-size-control-sm` | Thanh công cụ dày, đầu thẻ |
| `md` | `--core-segmented-height` → `--core-size-control-md` | **Mặc định.** Thanh công cụ, dưới tiêu đề trang |

Hai cỡ, không có `lg`. Mặt option cao bằng chiều cao trừ hai lần `--core-segmented-padding` (hàng `segmented`, [`../DESIGN.md`](../DESIGN.md) §12.4), đệm ngang `--core-space-inset-sm`; option chỉ-icon rộng `--core-segmented-item-width`. **Các đoạn cùng bề rộng:** đoạn chữ rộng bằng đoạn rộng nhất của nhóm — rãnh chia đều thành các cột bằng nhau, đoạn ngắn hơn căn chữ giữa (`segmented-controls`: các đoạn thường cùng bề rộng; bảng dịch hàng 56). Mặc định theo đề xuất 2026-11-17, người dùng chưa duyệt riêng. Nhãn **không xuống dòng**. Vùng bấm phủ kín option nhờ `<input>` trong suốt trải hết, nên cỡ `sm` vẫn đạt 24×24px (WCAG 2.2 SC 2.5.8).

## Trạng thái

Hai tầng: **cả nhóm** và **từng option**.

| Trạng thái | Xử lý | Áp dụng |
| --- | --- | --- |
| `default` | 🚧 Bộ Pastel (ADR-0170), cả hai theme. Rãnh nền `--core-segmented-track-bg` → `--core-color-bg-track`, bo `--core-segmented-radius` → `--core-radius-pill` (trước đó `--core-radius-segment`), đệm `--core-segmented-padding`. Option chưa chọn: chữ `--core-segmented-item-text` → `--core-color-text-subtle`, vai chữ `--core-typography-label-sm-size`/`-weight`. Option đang chọn: nền `--core-segmented-selected-bg` → `--core-color-bg-primary` (trước đó `--core-color-bg-thumb`), chữ `--core-segmented-selected-text` → `--core-color-text-on-primary` (trước đó `--core-color-text-default`), bo `--core-segmented-thumb-radius` → `--core-radius-pill`, bóng `--core-elevation-xs`, **không viền** (người dùng chốt 2026-11-23 ở `Cần chốt` #8, thay lời chốt giữ viền ở #2): kênh 3:1 của chỉ báo trạng thái (WCAG 1.4.11) do chính nền đặc của núm gánh so với rãnh — tính ở [`../DESIGN.md`](../DESIGN.md) §12.6 | Có |
| `hover` | Option chưa chọn và chưa khoá: chữ `--core-segmented-item-text-hover` → `--core-color-text-default`. Option đang chọn không đổi. Bọc trong `(hover: hover)`; chữ chuyển màu cùng nhịp núm — hàng *Núm* của [`../DESIGN.md`](../DESIGN.md) §7 (🚧 mã hôm nay tức thì) | Có |
| `focus-visible` | Bóng `--core-focus-ring-width` màu `--core-focus-ring-color` quanh **mặt option** có focus, không quanh cả rãnh | Có |
| `active` | **Không áp dụng riêng.** Radio gốc chọn ngay khi bấm nên trạng thái "đang nhấn" trùng "đang chọn"; không dịch chuyển hình | — |
| `disabled` | Cả nhóm: `disabled` của `fieldset` — từ input `disabled` hay `setDisabledState` của form control. Từng option: `disabled` của option. **Cả control mờ** `--core-opacity-disabled`, con trỏ `not-allowed`, không nhận focus, mũi tên bỏ qua. Option đang chọn mà bị khoá **giữ nền nổi** | Có |
| `loading` | Input `loading`: `aria-busy="true"` trên nhóm; bấm hay mũi tên **không đổi giá trị** cho tới khi nơi dùng tắt `loading`. Option vừa chọn đã đổi sang trạng thái chọn **ngay**, không chờ máy chủ — phần chờ thuộc vùng nội dung bên dưới | Có |
| `error` | **Không áp dụng.** Component không tự mang lỗi: cần lỗi hay bắt buộc thì dùng [`RadioGroup.md`](./RadioGroup.md). Chế độ vừa chọn tải hỏng thì lỗi hiện trong vùng nội dung, bộ chọn giữ nguyên | — |
| *đổi chọn* (thêm) | 🚧 Đã chốt, đang thi công ([ADR-0173](../../adr/0173-nhanh-du-an-chuyen-dong-muc-ro-tran-350-ms-chieu-ra-theo-duong-dong-cua-cdk-chuyen-trang-view-transitions-goc-do-tren-gpu-vuot-ngan-sach-thi-giam-dung-cho.md)). Núm đang chọn vẽ bằng **một núm chung** — phần tử trang trí `aria-hidden`, định vị tuyệt đối dưới các option, cùng nền, bo, bóng của dòng `default`; mặt option đang chọn bỏ nền và bóng riêng. Đổi chọn: núm trượt bằng `transform` tới option mới, chữ đổi màu cùng nhịp — hàng *Núm* của [`../DESIGN.md`](../DESIGN.md) §7, spec không đặt số. Lần vẽ đầu và khi rãnh đổi cỡ: núm đặt thẳng vào chỗ, không trượt. Giảm chuyển động: núm nhảy thẳng (§7 *Giảm chuyển động*). Vòng focus vẫn quanh mặt option, tức thì | Có |
| `empty` | `value` rỗng (`undefined`): không option nào được chọn — hợp lệ nhưng hiếm; phần lớn ca có sẵn một chế độ mặc định. Một nhóm không có option nào là lỗi thi công — nơi dùng ẩn cả component | Có |

**Vì sao option vừa bấm đổi ngay thay vì chờ máy chủ.** Người dùng bấm "Đã khoá" và chờ 400ms mà bộ chọn vẫn ở "Tất cả" sẽ bấm lần hai. Đổi ngay giữ cảm giác điều khiển; phần chờ dồn vào vùng nội dung. Cái giá thật: nếu yêu cầu hỏng, bộ chọn hiện một chế độ mà nội dung bên dưới không khớp — nơi dùng phải nói điều đó trong vùng nội dung, không được im lặng.

## Token dùng

Tầng component — [`../DESIGN.md`](../DESIGN.md) §12.4 hàng `segmented`, không chép giá trị:

| Nhóm | Token (mặc định) |
| --- | --- |
| Rãnh | `--core-segmented-track-bg` → `--core-color-bg-track`; `--core-segmented-radius` → `--core-radius-pill` (🚧 bộ Pastel; trước đó `--core-radius-segment`); `--core-segmented-padding` |
| Option | `--core-segmented-item-text` → `--core-color-text-subtle`; `--core-segmented-item-text-hover` → `--core-color-text-default`; `--core-segmented-item-text-disabled` → `--core-color-text-subtle` (đủ dùng, không thêm token ngữ nghĩa; người dùng chấp nhận 2026-11-16); 🚧 bộ Pastel: `--core-segmented-selected-bg` → `--core-color-bg-primary` (trước đó `--core-color-bg-thumb`); `--core-segmented-selected-text` → `--core-color-text-on-primary` (trước đó `--core-color-text-default`); `--core-segmented-selected-border` **đã gỡ** (núm không viền, người dùng chốt 2026-11-23); `--core-segmented-thumb-radius` → `--core-radius-pill` (token mới; trước đó núm đọc thẳng `--core-radius-segment-thumb`) |
| Kích thước, nhãn | `--core-segmented-height` → `--core-size-control-md`; `--core-segmented-height-sm` → `--core-size-control-sm`; `--core-segmented-item-width`; `--core-segmented-label-text` → `--core-color-text-label` (nhãn trường một màu với nhãn `FormField` — mặc định theo đề xuất 2026-11-17, người dùng chưa duyệt riêng) |

Ngữ nghĩa dùng thẳng:

| Nhóm | Token |
| --- | --- |
| Khoảng cách | `--core-space-gap-xs`, `--core-space-inset-sm` |
| Kích thước, viền, bóng, bo | `--core-size-icon-sm`, `--core-border-width-control`, `--core-elevation-xs`; `--core-radius-segment-thumb` chỉ còn là đích lùi trước bộ Pastel — núm đọc `--core-segmented-thumb-radius` |
| Chữ | `--core-typography-label-sm-size`/`-weight`, `--core-typography-label-xs-size`/`-weight` (nhãn hiện khi `showLabel`) |
| Chuyển động, mờ | `--core-opacity-disabled`; núm, chữ: `--core-motion-duration-thumb`, `--core-motion-ease-thumb` ([`../DESIGN.md`](../DESIGN.md) §7, §12.3) |
| Focus | `--core-focus-ring-width`, `--core-focus-ring-color` |

**Option đang chọn có bốn kênh: nền nổi cộng bóng, viền, chữ `--core-color-text-default`, và vị trí** (trước bộ Pastel). 🚧 Bộ Pastel: bốn kênh thành nền đặc màu chủ đạo cộng bóng, chữ `--core-color-text-on-primary`, vị trí — không còn viền (`Cần chốt` #8); chữ trên núm đạt 4,5:1 nhờ nền mang chữ trắng `--core-color-pastel-primary-strong` (ADR-0170 quyết định 3). Chữ option chưa chọn `--core-color-text-subtle` trên rãnh đạt 4.5:1 ở cả hai theme ([`../DESIGN.md`](../DESIGN.md) §12.6, dòng *Chữ phụ trên đường trượt segmented*, tính lại 2026-11-16); chữ option bị khoá — `Cần chốt` #3.

## Responsive

Component không có ngưỡng `$bp-*` riêng.

| Điều kiện | Hành vi |
| --- | --- |
| Mọi bề rộng | Hàng option nở theo nhãn, không xuống dòng, không tự cuộn hay thu gọn |
| Hẹp | Giữ số lựa chọn ít và nhãn ngắn; nhóm không tự đổi sang ô chọn. Nhóm dài hơn chỗ chứa là dấu hiệu dùng sai component |

🛑 **Không để hàng option xuống dòng.** Hai dòng trông như hai nhóm khác nhau và mất hình ảnh một công tắc liền khối.

## Accessibility

Mẫu WAI-ARIA APG *Radio Group*.

| Khoản | Yêu cầu |
| --- | --- |
| Thẻ | `<fieldset>` cộng `<legend>` là nhóm radio có tên; mỗi option là `<input type="radio">` dùng chung một `name` duy nhất. **Không** gắn `role` |
| Tên nhóm | `legend` = `label`, bắt buộc, nêu nhóm này chọn cái gì ("Kỳ báo cáo"), không phải "Bộ lọc". Mặc định ẩn khỏi màn hình bằng lớp ẩn-về-thị-giác nhưng **giữ trong cây accessibility**; `showLabel` bỏ lớp ẩn trên chính `legend` — không thêm nhãn thứ hai nên tên nhóm chỉ đọc một lần |
| Tên option | Từ chữ trong `<label>` bọc; với `iconOnly` chữ bị ẩn bằng lớp ẩn-về-thị-giác chứ không bị xoá |
| Icon | Trang trí, `aria-hidden` |
| Khoá | Cả nhóm bằng `disabled` của `fieldset`; từng option bằng `disabled` của radio — trình duyệt bỏ qua khi `Tab` và mũi tên, trình đọc màn hình đọc "không có sẵn" |
| Form | `ControlValueAccessor`: ghi giá trị từ form không phát `selected`; người dùng chọn thì báo `onChange`; focus rời nhóm thì `onTouched` |
| Chế độ màu cưỡng bức | Option đang chọn có viền `Highlight` |
| Chữ | Nhãn nhóm và nhãn option do nơi dùng truyền đã dịch; component không có chuỗi mặc định |

### Bản đồ phím

| Phím | Hành vi |
| --- | --- |
| `Tab` / `Shift+Tab` | Vào nhóm tại option đang chọn (hoặc option đầu nếu chưa chọn); ra khỏi nhóm. Nhóm khoá bị bỏ qua |
| `←` · `↑` | Chọn option trước (gốc của trình duyệt), vòng về cuối, bỏ qua option khoá |
| `→` · `↓` | Chọn option sau, vòng về đầu, bỏ qua option khoá |
| `Space` | Chọn option đang focus nếu chưa chọn |

Mũi tên **chọn ngay** (hành vi radio gốc, đúng APG) — vì lựa chọn của `Segmented` có hiệu lực ngay và đổi lại rất rẻ. Radio gốc không có `Home`/`End`.

## API

Tên theo [`../../quy-uoc/fe-ui-conventions.md`](../../quy-uoc/fe-ui-conventions.md) §1.5: `SegmentedComponent` (`core-segmented`, tệp `segmented.component.ts`), generic theo kiểu giá trị `T extends string`. Kiểu `SegmentedOption<T>` xuất cùng thư mục — mô tả ở bảng dưới, không khai `export` trong tài liệu: `value: T`, `label: string`, `icon?: CoreIconName`, `disabled?: boolean` (option này không chọn được, các option khác vẫn chọn được). Cài `ControlValueAccessor` — đăng ký theo [`../../quy-uoc/fe-ui-conventions.md`](../../quy-uoc/fe-ui-conventions.md) §6.1: `inject(NgControl, { self: true, optional: true })` rồi `valueAccessor = this`, không `providers` với `NG_VALUE_ACCESSOR`. Nhận `formControl`, `formControlName`, `[(value)]`.

Checklist ở [`../../wiki-core/fe/05-component-library.md`](../../wiki-core/fe/05-component-library.md) §6.1, luật F70 — đúng tám dòng:

| # | Mục | Có / không áp dụng | Tên input, output, slot, khoá dịch, token hoặc lý do |
| --- | --- | --- | --- |
| 1 | Bốn quy ước | Có | `input()` dạng hàm; `input.required` cho `label`, `options`; tên trung tính nghiệp vụ; không `ViewChild` |
| 2 | Điểm mở rộng | Có | hẹp: chỉ mảng `options`. `<ng-content>` và `ng-template` không áp dụng — một option luôn là nhãn cộng icon |
| 3 | `ControlValueAccessor` | Có | — |
| 4 | `input()`, `model()`, `output()` | Có | `model` cho `value`; `output` cho `selected`; còn lại `input()` |
| 5 | Chuỗi ghi đè qua khoá dịch | Không áp dụng | không có chuỗi mặc định |
| 6 | Token tầng component | Có | nhóm `--core-segmented-*` ở bảng *Token dùng*; hàng `segmented` ở [`../DESIGN.md`](../DESIGN.md) §12.4 |
| 7 | Harness | Có | mục dưới |
| 8 | API công khai ổn định | Có | Đổi tên hay kiểu của input, output là thay đổi phá vỡ: mục *Dự án phải làm gì* trong `CHANGELOG.md` ([`../../quy-uoc/repo-artifact.md`](../../quy-uoc/repo-artifact.md) §15.2) |

Chi tiết:

| Tên | Chiều | Kiểu | Mặc định | Ghi chú |
| --- | --- | --- | --- | --- |
| `label` | `input.required` | `string` | — | Tên nhóm (`legend`). Không có mặc định: thiếu là lỗi lúc chạy |
| `options` | `input.required` | `readonly SegmentedOption<T>[]` | — | Hai đến năm lựa chọn. Không có mặc định |
| `value` | `model` | `T \| undefined` | `undefined` | Giá trị đang chọn, hai chiều `[(value)]`. Gắn control thì giá trị đến qua `writeValue`. Component đặt lại radio gốc theo `value` sau mỗi lần vẽ — nếu không, bấm rồi form đặt lại giá trị cũ trước lần vẽ kế tiếp thì ô hiện sai (lỗi đã nêu ở `SPEC.md` của NXT) |
| `selected` | `output` | `T` | — | **Chỉ do người dùng chọn một option khác.** Không phát khi bấm lại option đang chọn, khi `disabled`, khi `loading`, hay khi giá trị đến từ form |
| `size` | `input` | `'sm' \| 'md'` | `'md'` | Phản ánh ra `data-size` |
| `iconOnly` | `input` | `boolean` | `false` | Chỉ hiện icon; nhãn hiện thành chú thích và vẫn đọc được. Phản ánh ra `data-icon-only` |
| `showLabel` | `input` | `boolean` | `false` | Hiện `label` phía trên rãnh như nhãn của form field. Phản ánh ra `data-show-label` |
| `disabled` | `input` | `boolean` | `false` | Khoá cả nhóm; gộp với `disabled` của form control. Phản ánh ra `data-disabled` |
| `loading` | `input` | `boolean` | `false` | `aria-busy="true"`, giữ nguyên giá trị; xem bảng trạng thái |

Mặc định ở hướng an toàn: quên khai `size`, `iconOnly`, `showLabel`, `disabled`, `loading` thì ra một nhóm có nhãn, cỡ md, đang dùng được — không phải nhóm toàn icon hay nhóm bị khoá.

Component là **dumb** ([`../COMPONENTS.md`](../COMPONENTS.md) §5): nhận `options`, phát `selected`; không tự gọi API lọc.

### Điểm mở rộng

- **Danh sách option:** `input` mảng — mỗi option là nhãn ngắn cộng icon tuỳ chọn, không có nội dung tuỳ biến; một option cần nội dung riêng là dấu hiệu nên dùng `RadioGroup`. `ng-template`: không áp dụng.
- **Chuỗi:** component không có chuỗi mặc định; nhãn do nơi dùng truyền đã dịch.
- **Hình thức:** token tầng component ở bảng `Token dùng`.


### Harness

| Lớp | `hostSelector` | Thành viên |
| --- | --- | --- |
| `SegmentedHarness` | `core-segmented` | `with({ label? })`; `getLabel()`, `isLabelShown()`; `getOptions()` (nhãn, đang chọn, đang khoá); `getSelectedLabel()`; `select({ label? \| value? })` — không làm gì với option khoá hay khi `loading`; `isDisabled()`, `isBusy()`; `focus()`, `blur()` |

## Ngoại lệ so với nguồn hình thức

Không có. `segmented-controls` không quy định hình đoạn đang chọn nên viền của đoạn đang chọn không phải chỗ khác nguồn — trên nhánh dự án viền đã bỏ (người dùng chốt 2026-11-23, `Cần chốt` #8); trước đó **giữ** viền màu chủ đạo (người dùng chốt 2026-11-13, giữ lại 2026-11-17 dù kiểm HIG-web 2026-11-16 thấy nó gần giống viền focus của ô nhập); núm không đạt 3:1 trên rãnh là ngoại lệ có tên của LW3 (bảng dịch hàng 10, `../DESIGN.md` §12.7 hàng 6), không lặp lại ở đây. Với mục macOS "dùng tab view thay segmented để chuyển view ở vùng chính" là hàng 57: chuyển phần nội dung đi `Tabs`.

## Ổn định bố cục, hiệu năng

- **Bố cục:** không trạng thái nào đổi cỡ rãnh hay option: đổi chọn chỉ đổi nền, chữ, bóng, viền bên trong mặt option có sẵn đệm (viền không làm option nở); `loading` chỉ đặt `aria-busy`; nhãn không xuống dòng. Núm chung định vị tuyệt đối, không chiếm chỗ; nó trượt bằng `transform`, không đổi hộp bố cục của option nào.
- **Hiệu năng:** theo [ADR-0146](../../adr/0146-ngan-sach-hieu-nang-fe-co-trang-toi-da-100-dom-luoi-3000-do-cpu-4x-tren-may-dev-cam-backdrop-filter-bong-hai-lop.md): bóng duy nhất là `--core-elevation-xs` của núm chọn; không `backdrop-filter`. Chuyển động: `transform` của núm, `color` của chữ (§7); ô đo *đổi lựa chọn `Segmented` và `Tabs`* của ADR-0173 qđ 9.
- **Núm chung đổi DOM:** harness, ảnh ghim, ca màu cưỡng bức phải theo; ở chế độ màu cưỡng bức, option đang chọn vẫn có kênh không chỉ bằng nền (bảng dịch hàng 11) — `frontend-expert`, `test-engineer`.

## Do / Don't

- ✅ Hai đến năm lựa chọn, nhãn một hai từ cùng loại từ: "Tháng · Quý · Năm", "Bảng · Thẻ".
- ✅ `label` nêu điều đang chọn: "Kỳ báo cáo", "Kiểu hiển thị". `iconOnly` vẫn bắt buộc nhãn cho từng option — nó thành chú thích và tên truy cập.
- ✅ Nghe `selected` để gọi máy chủ; đổi trạng thái chọn ngay, để phần chờ cho vùng nội dung và đặt `loading` nếu cần khoá.
- ✅ Cho form một giá trị mặc định.
- ❌ Không dùng `role="tablist"`.
- ❌ Không cho hàng option xuống dòng.
- ❌ Không dùng để chọn nhiều giá trị.
- ❌ Không dùng `valueChange` của `model()` để gọi máy chủ: nó phát cả khi form ghi giá trị.
- ❌ Không dựa riêng vào màu để báo option đang chọn.

## Cần chốt

| # | Câu hỏi | Ai trả lời được |
| --- | --- | --- |
| 1 | Bản cũ cho mỗi đoạn mang một số đếm ("Đang hoạt động 12"); Mã hôm nay không có, và tab lọc có số đếm đã có chỗ ở [`Tabs.md`](./Tabs.md) (`panels` tắt). Bộ lọc trạng thái có số đếm dùng cái nào — hay thêm số đếm vào `Segmented` | Dự án đầu tiên cần số đếm theo trạng thái |
| 2 | **Thay bởi #8 trên nhánh dự án (người dùng 2026-11-23): bỏ viền.** Lời chốt 2026-11-13: giữ viền option đang chọn (`--core-segmented-selected-border`); từng ghi là ngoại lệ `tro-nang` #1, từ 2026-11-16 không còn là chỗ khác nguồn. [`../DESIGN.md`](../DESIGN.md) §12.7 hàng 6 đã sửa 2026-11-16 để nhắc viền này — hai tệp tả cùng chỗ khớp nhau | Đã trả lời |
| 3 | Chữ option bị khoá trên rãnh không đạt 4.5:1 — WCAG miễn cho control bị khoá; chấp nhận | Người dùng, ở lần duyệt mắt cuối của đợt |
| 4 | **Mặc định theo đề xuất 2026-11-17, người dùng chưa duyệt riêng:** các đoạn chữ luôn cùng bề rộng (mục *Kích thước*) — không cần input `equalWidth` | Người dùng |
| 5 | **Đã chốt 2026-11-13 (người dùng):** thêm output `selected` và input `loading` vào mã — cột *Còn nợ → sẽ thành* ở bảng đầu tệp | Đã trả lời |
| 6 | **Đã đóng 2026-11-16:** chữ phụ trên đường trượt segmented tính lại ở theme sáng được 5.16, đạt 4.5:1 ([`../DESIGN.md`](../DESIGN.md) §12.6, `--core-color-text-subtle` chỉnh); không còn là câu hỏi | Đã trả lời |
| 7 | **`iconOnly` và option thiếu icon** (bảng dịch hàng 56): bản dev chỉ cảnh báo, hay kiểu `SegmentedOption` đòi `icon` khi `iconOnly` — kiểu hai nhánh phức tạp hơn một cảnh báo. Đề xuất: cảnh báo bản dev, cùng khuôn cảnh báo `aria-label` của `Button` **Trạng thái 2026-11-16: mặc định theo đề xuất (cảnh báo bản dev, không kiểu hai nhánh), người dùng chưa duyệt riêng** — chưa là quyết định cuối. | `architect` với `frontend-expert` |
| 8 | **Đã chốt (người dùng 2026-11-23): bỏ viền núm đang chọn.** Token `--core-segmented-selected-border` gỡ khỏi spec và mã; kênh 3:1 do nền đặc của núm gánh (§12.6 tính) | Đã trả lời |

## Danh sách hành vi của bản cũ và phân loại

[ADR-0131](../../adr/0131-thay-primeng-bang-component-tu-so-huu-theo-nxt-design-go-primeng-trong-lo-dau-roi-thay-tai-cho-trong-shared-components.md) quyết định 17, [`../../wiki-core/fe/05-component-library.md`](../../wiki-core/fe/05-component-library.md) §11.2. Nguồn: spec `SegmentedControl` cũ, `src/FE`. **Bản cũ chỉ là đặc tả**: đọc 2026-11-10, dưới `src/FE/src/app/` và `src/FE/e2e/` không có component, selector, unit test hay màn nào dùng nó. Chuỗi `SegmentOption` ở `src/FE/src/app/shared/components/input/input.component.ts` là kiểu lựa chọn của **ô chọn** của `Input` cũ, không phải của component này. Cột *ca đang ghim* là *chưa có ca* ở mọi hàng; nơi viết ca là unit test của component mới.

Các hàng *bỏ có chủ đích* của `Segmented` đổi số lựa chọn tối đa, bộ ngữ nghĩa nhóm radio, biến thể và cỡ — thuộc giao diện và accessibility, theo hướng NXT đã duyệt ở dòng 2026-11-10 của [`../../adr/nhat-ky-quyet-dinh.md`](../../adr/nhat-ky-quyet-dinh.md); không hàng nào đổi nghiệp vụ nên không có tiền tố chờ duyệt.

| # | Hành vi của bản cũ | Phân loại | Ca đang ghim |
| --- | --- | --- | --- |
| 1 | Tối đa **bốn** lựa chọn, biên cứng | **bỏ có chủ đích.** Theo NXT hai đến năm lựa chọn; hơn thế dùng ô chọn hay radio dọc | *chưa có ca* |
| 2 | Máng `role="radiogroup"`, mỗi đoạn là `<button role="radio" aria-checked>` | **bỏ có chủ đích.** Theo NXT: `fieldset` + `legend` + `input[type=radio]` gốc — cùng ngữ nghĩa nhóm radio, trình duyệt tự lo mũi tên và trạng thái | *chưa có ca* |
| 3 | Cấm `tablist`/`tab` cho component này; ranh giới với `Tabs` | **giữ** — mục *Khi nào dùng* và bảng so sánh ở [`Tabs.md`](./Tabs.md) | *chưa có ca* |
| 4 | `Tab` vào cả nhóm một lần; mũi tên chọn ngay, vòng ở hai đầu, bỏ qua option khoá; roving tabindex | **giữ** — hành vi gốc của nhóm radio | *chưa có ca* |
| 5 | `Home` và `End` nhảy đầu, cuối | **bỏ có chủ đích.** Radio gốc không có; NXT không làm | *chưa có ca* |
| 6 | Biến thể `block` (đoạn chia đều), đổi sang `block` dưới `$bp-md`; dưới `$bp-xs` từ ba lựa chọn trở lên thì **đổi hẳn sang ô chọn** | **bỏ có chủ đích.** Theo NXT hàng option nở theo nhãn, không đổi hình theo bề rộng; hẹp quá thì nơi dùng chọn ô chọn | *chưa có ca* |
| 7 | Cấm biến thể chỉ icon — "icon không tự giải thích được thì thêm chữ" | **bỏ có chủ đích.** Theo NXT có `iconOnly` — nhãn thành chú thích và tên truy cập; Do/Don't giữ điều kiện "icon quen thuộc" | *chưa có ca* |
| 8 | Ba cỡ `sm`/`md`/`lg`; vùng bấm ≥ 28×28px | **bỏ có chủ đích.** Hai cỡ `sm`/`md`, vùng bấm 24×24px theo NXT | *chưa có ca* |
| 9 | `value`: `string \| number \| null`, `null` là chưa chọn | **giữ** phần `null` — `undefined` là chưa chọn. Kiểu số: **nơi dùng tự lo** — đổi sang chuỗi trước khi truyền. Nơi dùng hôm nay: không có | *chưa có ca* |
| 10 | `loading`: `aria-busy`, khoá tạm cả nhóm | **giữ** — input `loading` (độ lệch hàng 4) | *chưa có ca* |
| 11 | `valueChange` không phát khi bấm lại đoạn đang chọn, khi `disabled`, khi `loading` | **giữ** — qua output `selected` (độ lệch hàng 3) | *chưa có ca* |
| 12 | Đoạn vừa bấm đổi sang trạng thái chọn ngay; lỗi tải thì vùng nội dung phải nói ra | **giữ** phần đổi ngay. Phần báo lỗi: **nơi dùng tự lo** | *chưa có ca* |
| 13 | Vùng nội dung bị lọc tự báo số kết quả bằng `aria-live="polite"`; bộ chọn không tự đọc lên | **nơi dùng tự lo** — vùng nội dung thuộc nơi dùng | *chưa có ca* |
| 14 | Đoạn đang chọn: nền lấp đầy trên máng, chữ đậm hơn, không dải accent | **giữ** ý — nền `--core-segmented-selected-bg` cộng bóng cộng chữ đậm hơn, và viền `--core-segmented-selected-border` gánh ngưỡng 3:1 (chốt 2026-11-10). `Cần chốt` #2 | *chưa có ca* |
| 15 | `ariaLabel` bắt buộc cho nhóm; icon dẫn `aria-hidden` | **giữ** — `label` bắt buộc làm `legend`; icon trang trí | *chưa có ca* |
| 16 | Số đếm trên từng đoạn (`Badge`) | **bỏ có chủ đích.** NXT không có; `Cần chốt` #1 | *chưa có ca* |

Việc cho `test-engineer` ở lượt thay: viết các ca hàng 2, 4, 9, 10, 11, 14, 15 ở unit test của component mới; ca nơi dùng khi có màn đầu tiên dùng `Segmented`.

## Lịch sử quyết định

| Ngày | Giá trị cũ → giá trị mới | Vì sao |
| --- | --- | --- |
| 2026-11-11 | Hình mục chọn và hover theo NXT → tham số mục chọn của Horizon, đổi tức thì; vòng focus vẽ trong; vô hiệu mờ 0.4 | Fiori `SegmentedButton` (lô 0b) |
| 2026-11-11 | Bảng *Độ lệch so với NXT* → bảng *Ngoại lệ so với Fiori* | Thứ bậc Fiori → NXT (ADR-0139, ADR-0140) |
| 2026-11-13 | Hình Horizon (`sap.m.SegmentedButton`: nhóm nút liền, tham số mục chọn của Horizon, focus vẽ trong, mờ 0.4) → hình iOS: đường trượt `--core-color-bg-track`, núm `--core-color-bg-thumb` nổi `--core-elevation-xs`, mờ `--core-opacity-disabled`; viền option chọn giữ làm ngoại lệ `tro-nang` (người dùng duyệt 2026-11-13). Bảng *có thật hôm nay* đọc lại theo `segmented/src/segmented.ts` | ADR-0143 quyết định 5, 10, 11 |
| 2026-11-16 | `iconOnly` chỉ ẩn nhãn option có icon, option thiếu icon vẫn hiện chữ → mọi option phải có icon, thiếu là lỗi thi công (một control không trộn chữ và icon); thêm câu nhãn danh từ cùng loại, không đặt đoạn hành động; bảng *Ngoại lệ* một hàng `tro-nang` (viền option chọn) → *Không có*, viền giữ; `Cần chốt` 6 đóng (chữ phụ trên rãnh đạt 5.16), `Cần chốt` 7 mới; dòng *Mốc nguồn* → trang HIG `segmented-controls` | Bảng dịch hàng 56, 57; `segmented-controls` không quy định hình đoạn chọn; số đo `../DESIGN.md` §12.6 tính lại 2026-11-16; [ADR-0153](../../adr/0153-nguon-hinh-thuc-la-apple-hig-components-dich-sang-web-muc-macos-la-chuan-luat-web-giu-tren-hig-khong-vat-lieu-kinh-khong-tai-san-apple.md) quyết định 11, 12 |
| 2026-11-17 | Đoạn chữ rộng theo chữ, `equalWidth` để ngỏ → mọi đoạn chữ cùng bề rộng đoạn rộng nhất; nhãn `showLabel` `--core-color-text-default` → `--core-color-text-label`; viền màu chủ đạo đoạn đang chọn giữ | `segmented-controls` (bảng dịch hàng 56); nhãn trường một màu (hàng 13); kiểm HIG-web 2026-11-16. Mặc định theo đề xuất, người dùng chưa duyệt riêng; giữ viền: người dùng chốt 2026-11-17 |
| 2026-11-19 | Chữ "viền xanh" của đoạn đang chọn → "viền màu chủ đạo" ở mục *Ngoại lệ so với nguồn hình thức* và ở dòng 2026-11-17. Giá trị không đổi: viền vẫn là `--core-color-border-selected` (bí danh `--core-color-bg-primary`, DESIGN.md §12.3) | Màu chủ đạo của nhánh này là navy ([ADR-0165](../../adr/0165-nhanh-du-an-dat-navy-dong-nen-vua-lam-mac-dinh-bang-token-core-them-token-nhan-va-phan-loai-cho-tag-badge-avatar-the-so-lieu-khong-gop-ve-main.md)): chữ "xanh" nói sai màu; chỉ sửa câu chữ, không đổi quyết định giữ viền |
| 2026-11-23 | Rãnh bo `--core-radius-segment`, núm bo `--core-radius-segment-thumb` → cả hai `--core-radius-pill` (núm qua token mới `--core-segmented-thumb-radius`); núm đang chọn nền `--core-color-bg-thumb` chữ `--core-color-text-default` → nền `--core-color-bg-primary` chữ `--core-color-text-on-primary`. Viền núm giữ token, câu hỏi bỏ hay giữ ở `Cần chốt` #8. Chỉ trên nhánh dự án | Người dùng duyệt bản xem trước Pastel 2026-11-23: segmented dạng viên thuốc, segmented đang chọn là nền mang chữ trắng `--core-color-pastel-primary-strong` ([ADR-0170](../../adr/0170-nhanh-du-an-thay-navy-dong-bang-bo-pastel-hai-che-do-nen-chu-trang-6e4efb-nen-trang-co-trang-tri-thanh-ben-chuyen-sac-vien-thuoc-component-giu-api.md) quyết định 3, 5) |
| 2026-11-23 (lượt chốt sau) | Viền núm đang chọn `--core-segmented-selected-border` → `--core-color-border-selected` (giữ theo lời chốt 2026-11-13) → **bỏ viền**, gỡ token; tên token bo núm thống nhất `--core-segmented-thumb-radius` với `DESIGN.md` §5.1. Bảng đầu tệp cập nhật theo mã đọc cùng ngày | Người dùng trả lời `Cần chốt` #8 ngày 2026-11-23; nhóm B của `frontend-expert` đã thi công |
| 2026-11-26 | Núm là nền của mặt option đang chọn, đổi chọn và rê đổi chữ tức thì → một núm chung trượt tới option mới, chữ chuyển màu cùng nhịp (hàng *Núm* của [`../DESIGN.md`](../DESIGN.md) §7); đường cong nảy của núm — người dùng chốt giữ cùng ngày | Người dùng chọn mức Rõ trên bản xem trước chuyển động; ADR-0173, LW15; chỉ trên nhánh dự án |
| 2026-11-26 (giảm theo đo) | Núm, chữ: `--core-motion-duration-thumb` 350ms → 250ms; `--core-motion-ease-thumb` `--core-ease-overshoot` → `--core-ease-overshoot-soft` (giảm về mức Vừa theo đo hiệu năng — [`../DESIGN.md`](../DESIGN.md) §12.3) | Người dùng chốt 2026-11-26 sau phép đo; ADR-0173 qđ 9 |
