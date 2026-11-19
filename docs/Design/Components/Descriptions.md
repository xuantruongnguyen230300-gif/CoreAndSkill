---
kind: luat
scope: core
verified: chua-doi-chieu
---

# Descriptions

🚧 **ĐÃ CHỐT — ĐANG THI CÔNG.** Mã `descriptions` đã về ngày 2026-11-10 ở `shared/components/descriptions/` ([ADR-0131](../../adr/0131-thay-primeng-bang-component-tu-so-huu-theo-nxt-design-go-primeng-trong-lo-dau-roi-thay-tai-cho-trong-shared-components.md) quyết định 10, pha 3). Cột *thay cho* của hàng đó là `—`: không có component cũ cùng vai — xem mục cuối về chỗ app hôm nay hiện cặp nhãn–giá trị. Chưa có người mở tệp này ra đối chiếu trọn với mã nên `verified:` giữ `chua-doi-chieu`; nhãn còn `🚧` vì nợ ở cột *Còn nợ → sẽ thành*.

| Mục trong spec | Có thật hôm nay (đọc mã 2026-11-10) | Còn nợ → sẽ thành |
| --- | --- | --- |
| Danh sách và mục | `src/FE/src/app/shared/components/descriptions/descriptions.component.ts`, chuỗi `selector: 'dl[coreDescriptions]'`; `description.component.ts`, chuỗi `selector: 'div[coreDescription]'` | Không còn nợ |
| Style | `src/descriptions.scss` (đọc mã 2026-11-17), chuỗi `@layer core.components`, chuỗi `repeat(` kèm `auto-fit,` — cột trống không giữ chỗ nên ít mục hơn số cột vừa chỗ thì các mục chia đều bề rộng (email ở `/ho-so` không gãy dòng); `src/descriptions.ts`, chuỗi `encapsulation: ViewEncapsulation.None` (F55: danh sách đặt style lên mục chiếu vào); ca `src/descriptions.spec.ts`, chuỗi `số mục ít hơn số cột vừa chỗ` | Không còn nợ |
| Token | `src/FE/src/app/shared/components/descriptions/_token.scss`, chuỗi `--core-descriptions-label-text` | Không còn nợ |
| Giữ xuống dòng `multiline` (thêm 2026-11-17) | `src/descriptions.ts`, chuỗi `'[attr.data-multiline]': 'multiline() || null'`; `src/descriptions.scss`, chuỗi `.core-descriptions__item[data-multiline] .core-descriptions__value`; ca `src/descriptions.spec.ts`, chuỗi `multiline giữ chỗ xuống dòng`; harness `isMultiline()` | Không còn nợ |
| Harness và test | `descriptions.harness.ts`, chuỗi `export class DescriptionsHarness`; `descriptions.component.spec.ts` cùng thư mục | Không còn nợ |
| Nơi dùng | Chưa màn nào dùng `dl[coreDescriptions]` — đổi thẻ chi tiết người dùng sang nó là việc pha 6 | Không còn nợ |
| Hình thức theo [`../DESIGN.md`](../DESIGN.md) (ADR-0143): nhãn trên giá trị, không dấu hai chấm | **Chưa đối chiếu** với mã — `src/FE/src/app/shared/components/descriptions/descriptions.component.scss`, chuỗi `dl[coreDescriptions] {` | **Nợ FE W4** — viết lại hình thức theo spec này |

**Nền:** tự dựng, thuần trình bày trên `<dl>` gốc của HTML — không CDK, không thư viện, không hành vi "khó" của [`../COMPONENTS.md`](../COMPONENTS.md) §4. Thư mục `src/FE/src/app/shared/components/descriptions/`; hai component cùng thư mục — danh sách `dl[coreDescriptions]` và mục `div[coreDescription]`.

**Mốc nguồn:** HIG không có trang tương ứng — suy diễn từ `labels` (đọc 2026-11-16); giá trị: tự dựng; token: nhóm `--core-descriptions-*`.

---

## Mục đích

Hiện các thông tin của một bản ghi dưới dạng nhãn đứng trên giá trị, chỉ đọc, tự chia cột theo bề rộng của chính danh sách.

## Khi nào dùng / khi nào KHÔNG dùng

| Dùng | Không dùng |
| --- | --- |
| Xem chi tiết một bản ghi: mã, tên, phòng ban, ngày hiệu lực | 🛑 Sửa dữ liệu → form với [`FormField.md`](./FormField.md) |
| Tóm tắt thông tin trước khi xác nhận | 🛑 So sánh nhiều bản ghi theo cùng cột → [`Table.md`](./Table.md) |
| Phần thông tin của một đơn hay một hồ sơ, trong [`Card.md`](./Card.md), [`ObjectPage.md`](./ObjectPage.md), [`Popover.md`](./Popover.md) | 🛑 Một số liệu chính cần nổi bật → `stat` của `card` (pha 3, spec do lượt khác viết) |

**`<dl>` chứ không phải bảng hai cột.** Danh sách mô tả là cấu trúc đúng của cặp nhãn–giá trị; một `<table>` hai cột làm trình đọc màn hình đọc "bảng, 2 cột" cho một thứ không phải dữ liệu bảng.

## Biến thể

Không có biến thể hình thức. Ba điều chỉnh bố cục, đều là input:

| Cấu hình | Dùng khi |
| --- | --- |
| `columns="auto"` (mặc định) | Số cột tự co theo bề rộng của danh sách; mỗi cột tối thiểu `--core-layout-item-min-sm`. Đúng cả trong drawer hẹp, vì đo theo danh sách chứ không theo màn hình |
| `columns` bằng `1`, `2`, `3` | Cần số cột cố định — ví dụ hai cột thẳng hàng với một thẻ kế bên |
| `full` trên một mục | Giá trị dài chiếm cả hàng: mô tả, lý do, ghi chú |
| `multiline` trên một mục | Giá trị là chữ người dùng gõ có xuống dòng — ghi chú, lý do nhiều dòng: giữ đúng các chỗ xuống dòng có sẵn trong chuỗi (`white-space: pre-line`, cách hộp thông báo và toast của Core giữ ngắt dòng). Khoảng trắng liên tiếp vẫn gộp; vẫn xuống dòng khi tràn như mọi giá trị. Không đặt thì chuỗi một dòng như mặc định của HTML |

## Kích thước

Một kích thước, không có ba cỡ: danh sách không phải control. Khoảng cách giữa các mục là `--core-space-gap-md` theo chiều dọc, `--core-space-gap-lg` theo chiều ngang; giữa nhãn và giá trị là `--core-space-gap-xs`.

## Trạng thái

| Trạng thái | Xử lý | Áp dụng |
| --- | --- | --- |
| `default` | Nhãn trên, giá trị dưới. Nhãn chữ `--core-descriptions-label-text` kiểu `--core-typography-label-sm-*`; giá trị chữ `--core-descriptions-value-text` kiểu `--core-typography-body-md-*`, xuống dòng ở mọi vị trí kể cả giữa một mã dài. Nhãn mức phụ, giá trị mức chính theo hàng 13 của bảng dịch; chữ nhãn và giá trị **chọn được** để chép — không đặt `user-select: none` (hàng 71) | Có |
| `hover` | **Không áp dụng.** Danh sách không tương tác. Liên kết hay nút nằm trong giá trị tự có hover | — |
| `focus-visible` | **Không áp dụng cho danh sách.** Chỉ phần tử tương tác nơi dùng đặt vào giá trị nhận focus, và tự có vòng focus | — |
| `active` | **Không áp dụng.** Không có gì để nhấn | — |
| `disabled` | **Không áp dụng.** Danh sách chỉ đọc theo bản chất; một giá trị "không dùng được" là chữ nơi dùng viết, không phải trạng thái | — |
| `loading` | **Không áp dụng cho chính danh sách.** Trang đang tải thì nơi dùng hiện `skeleton` (spec do lượt khác viết) thay cho cả danh sách, đúng hình dạng các mục | — |
| `error` | **Không áp dụng.** Không có dữ liệu nhập để báo sai; lỗi tải bản ghi hiện bằng `alert` của nơi dùng, thay cho cả danh sách | — |
| `empty` | Một giá trị trống ghi ký hiệu rỗng "—" — **nơi dùng viết**, bằng `coreText` của [`Format.md`](./Format.md); component không tự điền, vì không biết giá trị rỗng hay "không có" là khác nhau. Danh sách không có mục nào là lỗi ở nơi dùng | Có, ở nơi dùng |

## Token dùng

Token tầng component của `Descriptions`: tên và mặc định theo [`../DESIGN.md`](../DESIGN.md) §6.5, không chép giá trị:

| Nhóm | Token |
| --- | --- |
| Chữ | `--core-descriptions-label-text`, `--core-descriptions-value-text` |

Ngữ nghĩa dùng thẳng:

| Nhóm | Token |
| --- | --- |
| Khoảng cách | `--core-space-gap-xs`, `--core-space-gap-md`, `--core-space-gap-lg` |
| Bố cục | `--core-layout-item-min-sm` |
| Chữ | `--core-typography-label-sm-size`, `-weight`; `--core-typography-body-md-size`, `-weight`; `--core-typography-leading` |

## Responsive

Component không có ngưỡng `$bp-*` riêng — số cột do chính bề rộng danh sách quyết.

| Điều kiện | Hành vi |
| --- | --- |
| `columns="auto"` | Số cột = số cột `--core-layout-item-min-sm` vừa trong bề rộng danh sách; rất hẹp thì một cột |
| `columns` cố định | `1`, `2`, `3` cột bằng nhau, không tự giảm khi hẹp — dùng `auto` nếu cần co |
| Giá trị dài | Xuống dòng, không cắt chữ, không kéo giãn cột |
| Mã, số | Nơi dùng thêm `tabular-nums` cho cột số liệu |

## Accessibility

| Khoản | Yêu cầu |
| --- | --- |
| Thẻ | `dl` > `div` > `dt` + `dd` — cấu trúc hợp lệ của HTML, axe `definition-list` đạt. Không thêm `role` |
| Mục là con trực tiếp | `div[coreDescription]` **phải** là con trực tiếp của `dl[coreDescriptions]` |
| Tên | Nhãn là `dt`, giá trị là `dd`; trình đọc màn hình đọc cặp theo thứ tự DOM |
| Tương tác | Không có phím riêng; liên kết hay nút nơi dùng đặt vào giá trị nhận focus theo cấu trúc của chúng |
| Giá trị rỗng | Ký hiệu "—" đọc là "gạch ngang dài" hay bị bỏ qua; nơi dùng cần nói "chưa có" cho người dùng trình đọc thì thêm chữ ẩn — việc của nơi dùng, không của component |
| Chữ | Nhãn và giá trị do nơi dùng truyền đã dịch; component không có chuỗi mặc định |

## API

Tên theo [`../../quy-uoc/fe-ui-conventions.md`](../../quy-uoc/fe-ui-conventions.md) §1.5 — hai component gắn lên phần tử native vì spec cần ngữ nghĩa của `dl` và `div`: `DescriptionsComponent` (`dl[coreDescriptions]`, tệp `descriptions.component.ts`) và `DescriptionComponent` (`div[coreDescription]`, tệp `description.component.ts`). Checklist [`../../wiki-core/fe/05-component-library.md`](../../wiki-core/fe/05-component-library.md) §6.1, luật F70:

| # | Mục | Có / không áp dụng | Tên input, output, slot, khoá dịch, token hoặc lý do |
| --- | --- | --- | --- |
| 1 | Bốn quy ước | Có | `input()` dạng hàm; `input.required` chỉ cho `label`; tên trung tính nghiệp vụ; không `ViewChild` |
| 2 | Điểm mở rộng | Có | Giá trị qua `<ng-content>`; `ng-template`: không áp dụng — không có danh sách dữ liệu |
| 3 | `ControlValueAccessor` | Không áp dụng | Chỉ đọc |
| 4 | `input()`, `model()`, `output()` | Có | Chỉ `input()`; không trạng thái hai chiều, không sự kiện |
| 5 | Chuỗi ghi đè qua khoá dịch | Không áp dụng | Không có chuỗi mặc định |
| 6 | Token tầng component | Có | `--core-descriptions-label-text`, `--core-descriptions-value-text` |
| 7 | Harness | Có | `DescriptionsHarness`, `DescriptionHarness` — mục dưới |
| 8 | API công khai ổn định | Có | Đổi tên hay kiểu của input là thay đổi phá vỡ: mục *Dự án phải làm gì* trong `CHANGELOG.md` ([`../../quy-uoc/repo-artifact.md`](../../quy-uoc/repo-artifact.md) §15.2) |

### `dl[coreDescriptions]`

| Tên | Chiều | Kiểu | Mặc định | Ghi chú |
| --- | --- | --- | --- | --- |
| `columns` | `input` | `'auto' \| 1 \| 2 \| 3` | `'auto'` | Phản ánh ra `data-columns` trên phần tử gốc để harness đọc |
| (nội dung mặc định) | `<ng-content>` | các `div[coreDescription]` | — | Các mục theo thứ tự hiển thị |

### `div[coreDescription]`

| Tên | Chiều | Kiểu | Mặc định | Ghi chú |
| --- | --- | --- | --- | --- |
| `label` | `input.required` | `string` | — | Nhãn (`dt`): danh từ ngắn, không dấu hai chấm. Không có mặc định: thiếu là lỗi lúc chạy |
| `full` | `input` | `boolean` | `false` | Chiếm cả hàng. Phản ánh ra `data-full` |
| `multiline` | `input` | `boolean` | `false` | Giữ chỗ xuống dòng có sẵn trong chữ của giá trị (mục *Biến thể*). Phản ánh ra `data-multiline` |
| (nội dung mặc định) | `<ng-content>` | bất kỳ | — | Giá trị (`dd`): chữ, `tag`, liên kết, `avatar`… |

Mặc định ở hướng an toàn: `columns="auto"` — quên khai thì danh sách tự co, không bị ép số cột sai chỗ.

### Điểm mở rộng

- **Giá trị:** `<ng-content>` — bất cứ thứ gì, kể cả component khác. Đó là lý do giá trị không phải input mang chuỗi.
- **Nhãn:** chuỗi thuần. Nhãn cần icon chú thích hay liên kết chưa có chỗ — xem `Cần chốt` #1.
- **Chuỗi mặc định:** không có; mọi chữ do nơi dùng truyền.
- **Hình thức:** token tầng component ở bảng `Token dùng`.

### Harness

| Lớp | `hostSelector` | Thành viên |
| --- | --- | --- |
| `DescriptionsHarness` | `dl[coreDescriptions]` | `getColumns()`; `getItems(filter?)` |
| `DescriptionHarness` | `div[coreDescription]` | `with({ label? })`; `getLabel()`, `getValueText()`, `isFull()`, `isMultiline()` |

## Ngoại lệ so với nguồn hình thức

Không có. Chuẩn đo là `labels` đã dịch ([`../DESIGN.md`](../DESIGN.md) §1.2): màu chữ theo mức quan trọng (hàng 13) và chữ hữu ích cho chọn được (hàng 71) đều theo. Cặp nhãn đứng trên giá trị là cách bố cục HIG không nói — suy diễn, không có chuẩn để đo.

## Ổn định bố cục, hiệu năng

Không trạng thái nào đổi kích thước hay vị trí của component liền kề: danh sách chỉ đọc, không có trạng thái tải, lỗi hay chọn của riêng nó — nơi dùng thay cả danh sách bằng `skeleton` hay `alert` cùng chỗ. Luật CSS của [ADR-0146](../../adr/0146-ngan-sach-hieu-nang-fe-co-trang-toi-da-100-dom-luoi-3000-do-cpu-4x-tren-may-dev-cam-backdrop-filter-bong-hai-lop.md): không `backdrop-filter`, không bóng, không chuyển động.

## Do / Don't

- ✅ Nhãn là danh từ ngắn: "Mã", "Phòng ban", "Ngày hiệu lực". Không thêm dấu hai chấm.
- ✅ Cặp từ–đến gộp một mục: "Thời gian: 20/10/2026 – 22/10/2026" — dựng bằng `coreDateRange` của [`Format.md`](./Format.md).
- ✅ Giá trị trống ghi "—" bằng `coreText`; ngày và tiền qua pipe của [`Format.md`](./Format.md), không ghép chuỗi tay.
- ✅ Dùng `full` cho mô tả, lý do, ghi chú dài.
- ❌ Không dùng để sửa dữ liệu.
- ❌ Không đặt `div[coreDescription]` ngoài `dl[coreDescriptions]`.
- ❌ Không dùng thay bảng khi cần so sánh nhiều bản ghi.

## Cần chốt

| # | Câu hỏi | Ai trả lời được |
| --- | --- | --- |
| 1 | Nhãn là chuỗi thuần. Nhãn cần chú thích (một icon hỏi kèm [`Tooltip.md`](./Tooltip.md)) chưa có chỗ. Thêm một điểm chiếu `[appDescriptionLabel]` khi nơi dùng đầu tiên cần, hay giữ nhãn thuần | Màn đầu tiên cần nhãn có chú thích |
| 2 | **Phần của màn chi tiết người dùng đã trả lời 2026-11-10, theo lời duyệt chung:** không thêm `emptyText` — giá trị trống của trường chỉ đọc là "—" bằng `coreText` ([`../Screens/10-nguoi-dung.md`](../Screens/10-nguoi-dung.md) mục Chi tiết người dùng, sơ đồ bố cục và *Cần chốt*). **Còn mở:** có cần `emptyText` mặc định để mọi màn chi tiết giống nhau không — chưa nơi dùng nào ngoài màn người dùng cần ([`../Screens/03-ho-so-ca-nhan.md`](../Screens/03-ho-so-ca-nhan.md) chỉ có hai trường luôn có giá trị) | `design-expert`, khi màn chi tiết thứ hai có trường trống |

## Danh sách hành vi của bản cũ và phân loại

[ADR-0131](../../adr/0131-thay-primeng-bang-component-tu-so-huu-theo-nxt-design-go-primeng-trong-lo-dau-roi-thay-tai-cho-trong-shared-components.md) quyết định 17, [`../../wiki-core/fe/05-component-library.md`](../../wiki-core/fe/05-component-library.md) §11.2. **Không có component cũ cùng vai** — cột *thay cho* của hàng `descriptions` là `—` — nên không có hành vi để ghim ở lượt này.

Chỗ app hôm nay hiện cặp nhãn–giá trị, đọc 2026-11-10 (không phải hành vi cần giữ): thẻ thông tin của màn chi tiết người dùng, `src/FE/src/app/platform/quan-tri/nguoi-dung/components/the-thong-tin-nguoi-dung/the-thong-tin-nguoi-dung.component.html`, ghép `app-form-row` cộng `app-input` ở chế độ `readonly` cho từng cặp (chuỗi `[readonly]="true"`), kèm ký hiệu rỗng "—" viết tay ở dòng ngày tạo. `FormRow` và `Input` cũ đi theo lượt thay `form-field` của lô gỡ PrimeNG; đổi thẻ sang `Descriptions` là việc của lượt dựng lại màn người dùng (pha 6). Lượt này không đụng thẻ đó.

## Lịch sử quyết định

| Ngày | Giá trị cũ → giá trị mới | Vì sao |
| --- | --- | --- |
| 2026-11-11 | Nhãn không ":" , bố cục theo NXT → nhãn ":" , trái khi cột > 600, trên khi hẹp | Fiori `ColumnLayout` (lô 0b) |
| 2026-11-11 | Bảng *Độ lệch so với NXT* → bảng *Ngoại lệ so với Fiori* | Thứ bậc Fiori → NXT (ADR-0139, ADR-0140) |
| 2026-11-13 | Nhãn ":" , trái khi cột > 600 (Fiori); dòng *Nguồn gốc*, *Mốc Fiori* → nhãn trên giá trị không dấu hai chấm; *Mốc nguồn*; bảng *Ngoại lệ so với nguồn hình thức* | ADR-0143: Fiori, NXT thôi là nguồn |
| 2026-11-16 | Dòng *Mốc nguồn* "tự dựng, bản xem trước không có mẫu" → HIG, suy diễn từ `labels`; thêm câu chữ chọn được (hàng 71); bảng ngoại lệ đo theo `labels`. Giá trị token không đổi | ADR-0153 quyết định 11, 12 |
| 2026-11-17 | Giá trị luôn gộp xuống dòng có sẵn thành một dòng → thêm input `multiline` trên mục giữ chỗ xuống dòng (`pre-line`) | Màn chi tiết đầu tiên có ghi chú nhiều dòng cần giữ chỗ xuống dòng; không có tuỳ chọn thì nơi dùng phải tự bọc thẻ có style riêng quanh giá trị — đúng điều [ADR-0155](../../adr/0155-repo-core-chua-mot-module-mau-giao-dien-chi-fe-chi-ban-dev-du-lieu-trong-bo-nho-menu-them-bang-tep-lap-rap-chi-dev.md) quyết định 15 cấm |
