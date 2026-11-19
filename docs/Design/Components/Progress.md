---
kind: luat
scope: core
verified: chua-doi-chieu
---

# Progress

🚧 **ĐÃ CHỐT — ĐANG THI CÔNG.** Mã `Progress` đã về ngày 2026-11-10 — `core-progress` và harness; không thay component cũ nào (bản cũ `ProgressBar` chỉ là đặc tả, [ADR-0131](../../adr/0131-thay-primeng-bang-component-tu-so-huu-theo-nxt-design-go-primeng-trong-lo-dau-roi-thay-tai-cho-trong-shared-components.md) quyết định 10, pha 3, lượt C). Chưa có người mở tệp này ra đối chiếu trọn với mã nên `verified:` giữ `chua-doi-chieu`. Nhãn còn `🚧` vì nợ ở cột *Còn nợ → sẽ thành*.

Đọc mã 2026-11-10, chỉ bằng đọc mã (không chạy ứng dụng). Neo bằng chuỗi tìm được trong tệp; thư mục `src/FE/src/app/shared/components/progress/`.

| Mục trong spec | Có thật hôm nay (đọc mã 2026-11-10) | Còn nợ → sẽ thành |
| --- | --- | --- |
| Lớp và selector | `src/FE/src/app/shared/components/progress/progress.component.ts`, chuỗi `selector: 'core-progress'` | Không còn nợ |
| Vai trò và giá trị | `progress.component.ts`, chuỗi `role: 'progressbar'`, chuỗi `'[attr.aria-valuemax]': 'effectiveMax()'`, chuỗi `readonly max = input(100` | Không còn nợ |
| Style | `progress.component.scss`, chuỗi `@layer core.components`; `src/FE/src/app/shared/components/progress/_token.scss`, chuỗi `--core-progress-height`; đóng gói mặc định | Không còn nợ |
| Tương phản phần đã đạt / rãnh | Đã tính 2026-11-10 từ màu đã giải ở `src/FE/src/styles/` (`Cần chốt` 2); `src/FE/src/app/shared/components/progress/_token.scss`, chuỗi `$fill: var(--core-progress-fill, var(--core-color-icon-primary));` — `icon.primary` / `bg.muted` 4.46:1 sáng, 5.69:1 tối ([`../DESIGN.md`](../DESIGN.md) §12.6). Ca đo computed style ở `progress.component.spec.ts`, chuỗi `tone brand: nền phần đã đạt là icon.primary` | Đã xem bằng mắt và quét axe theme tối (test-engineer, 2026-11-11, trang trưng bày `/trung-bay` mục `#progress`): tối QUA, axe tối sạch. Quét axe khi có màn dùng thật: chưa — chưa màn nào dùng `<core-progress` |
| Harness, test | `progress.harness.ts`, chuỗi `export class ProgressHarness`; `progress.component.spec.ts` | Không còn nợ |
| Nơi dùng | Chưa màn nào dùng `<core-progress` (dựng để tái dùng, quyết định 3 của ADR-0131) | Không còn nợ |
| Hình theo [`../DESIGN.md`](../DESIGN.md) (ADR-0143): bốn tông, rãnh `--core-progress-track` | **Chưa đối chiếu** với mã — `src/FE/src/app/shared/components/progress/progress.component.ts`; tỉ lệ tương phản ở hàng trên tính trên giá trị token cũ | **Nợ FE W4** — viết lại hình thức theo spec này; tính lại tỉ lệ theo [`../DESIGN.md`](../DESIGN.md) §12.6 khi token mới về |

**Nền:** tự dựng — một phần tử có `role="progressbar"` và một phần tử con vẽ phần đã đạt; thuần trình bày, không có hành vi "khó" nào của [`../COMPONENTS.md`](../COMPONENTS.md) §4. Thư mục `src/FE/src/app/shared/components/progress/`.

**Mốc nguồn:** HIG `progress-indicators` (đọc 2026-11-16); giá trị: tự dựng, bản xem trước không có mẫu; token: nhóm `--core-progress-*`.

---

## Mục đích

Cho thấy nhanh mức hoàn thành của một đại lượng đã biết tổng: tỉ lệ hồ sơ đã nộp, hạn mức đã dùng, số bước đã duyệt.

## Khi nào dùng / khi nào KHÔNG dùng

| Dùng | Không dùng |
| --- | --- |
| Giá trị xác định trên một tổng, đặt cạnh nhãn và số liệu bằng chữ: trong thẻ, hàng bảng, hộp thoại | 🛑 Chưa biết tổng — đang tải mà chưa biết bao lâu → [`BusyIndicator.md`](./BusyIndicator.md) (vòng quay, không chữ thấy được; hàng 69 bảng dịch) hay trạng thái `loading` của chính control đã gây ra việc đó; không có biến thể không xác định |
| Tiến độ một việc chạy quá vài giây mà đếm được: nhập dữ liệu từ tệp, xuất báo cáo lớn — nơi dùng đưa `value` vào | 🛑 Một nút đang chờ kết quả → `loading` của [`Button.md`](./Button.md); vòng quay nằm trong nút, không phải một thanh riêng |
| Một giá trị so với một mốc — đã dùng so với hạn mức: nơi dùng chọn `tone` theo ngưỡng của mình | 🛑 Quy trình nhiều bước có tên bước → [`Timeline.md`](./Timeline.md) hay luồng nhiều bước (`stepper`, chưa có spec) |
| | 🛑 So sánh nhiều giá trị với nhau → biểu đồ cột (chưa có spec; spec `Chart` đã rút theo TK-D8) |
| | 🛑 Đánh giá định tính không có tổng (hài lòng, mức rủi ro) → `tag`. Thanh ngụ ý "bao nhiêu phần trăm của một tổng"; dùng sai là nói dối về bản chất con số |

**Con số luôn nằm bên cạnh thanh, do nơi dùng đặt.** Thanh một mình không đọc được giá trị chính xác, và màu `tone` không được là nguồn thông tin duy nhất (WCAG 1.4.1). Component không tự hiện chữ, nên nhãn và con số ở ngoài, căn phải, `tabular-nums`.

## Biến thể

Một hình thức; chỉ có **tone** của phần đã đạt:

| `tone` | Dùng khi | Không dùng khi |
| --- | --- | --- |
| `brand` (mặc định) | Tiến độ trung tính | Giá trị có ngưỡng tốt xấu rõ ràng |
| `success` | Đã đạt hay vượt ngưỡng mục tiêu | Chỉ để trang trí |
| `warning` | Gần chạm hạn mức, sắp trễ hạn | |
| `danger` | Vượt hạn mức, trễ hạn | |

Ngưỡng nào đổi tone là việc của nơi dùng: "gần chạm mốc" của một hạn mức nghỉ phép và của dung lượng tệp là hai con số khác nhau, nên component không có ngưỡng mặc định.

## Kích thước

Một độ dày duy nhất `--core-progress-height`, không có ba cỡ `sm`/`md`/`lg` — thanh không phải control, không ai bấm vào. Bề rộng theo phần tử cha (`display: block`), component không tự đặt `width`. Bo `--core-progress-radius` cho cả rãnh và phần đã đạt.

## Trạng thái

| Trạng thái | Xử lý | Áp dụng |
| --- | --- | --- |
| `default` | Rãnh nền `--core-progress-track`; phần đã đạt rộng theo tỉ lệ `value` trên `max`, màu theo `tone` — `--core-progress-fill` (`brand`), `--core-progress-fill-success`, `--core-progress-fill-warning`, `--core-progress-fill-danger`. Đổi giá trị chạy chuyển động `transform` (`scaleX`) của phần đã đạt, `--core-motion-duration-normal` theo `--core-motion-ease-standard`; giảm chuyển động thì về 0 | Có |
| `hover` | **Không áp dụng.** Thanh không tương tác; con số đi kèm phải luôn nhìn thấy, không giấu sau thao tác rê chuột | — |
| `focus-visible` | **Không áp dụng.** Thanh không nhận focus, không nằm trong thứ tự `Tab`. Nút Huỷ đi kèm một việc đang chạy là một `Button` riêng | — |
| `active` | **Không áp dụng.** Không có gì để nhấn | — |
| `disabled` | **Không áp dụng.** Một việc đã dừng thuộc về trạng thái xong hay lỗi; "thanh tiến độ bị vô hiệu hoá" không có nghĩa nào | — |
| `loading` | **Không áp dụng — không có biến thể không xác định.** Chưa biết tổng thì dùng [`BusyIndicator.md`](./BusyIndicator.md), hay trạng thái `loading` của control; xem bảng *Khi nào dùng* | — |
| `error` | **Không áp dụng cho chính thanh.** Nơi dùng đặt `tone="danger"` **và** một dòng chữ nói đã xử lý được bao nhiêu trước khi hỏng — màu không đủ. Phần đã đạt dừng đúng chỗ nơi dùng truyền, không lùi về 0 | Có, ở nơi dùng |
| `empty` | `value` bằng 0: rãnh hiện đầy đủ, phần đã đạt không vẽ. **Không ẩn cả thanh đi** — thanh biến mất rồi hiện lại làm bố cục nhảy đúng lúc người dùng đang nhìn | Có |

## Token dùng

Token riêng của thanh tiến độ, mặc định ở `_token.scss` ([`../DESIGN.md`](../DESIGN.md) §6.5):

| Nhóm | Token |
| --- | --- |
| Màu | `--core-progress-track`, `--core-progress-fill`, `--core-progress-fill-success`, `--core-progress-fill-warning`, `--core-progress-fill-danger` |
| Hình dạng, kích thước | `--core-progress-radius`, `--core-progress-height` |

Ngữ nghĩa dùng thẳng:

| Nhóm | Token |
| --- | --- |
| Chuyển động | `--core-motion-duration-normal`, `--core-motion-ease-standard` |
| Viền (chế độ màu cưỡng bức) | `--core-border-width-default` |

Tương phản phần đã đạt (`--core-progress-fill*`) với rãnh: Tỉ lệ từng cặp ở [`../DESIGN.md`](../DESIGN.md) §12.6, ngưỡng 3:1 (WCAG 1.4.11) ở hai theme; tone `brand` đọc `--core-color-icon-primary` (`Cần chốt` #2).

## Responsive

Component không có ngưỡng `$bp-*` riêng.

| Điều kiện | Hành vi |
| --- | --- |
| Mọi bề rộng | Thanh co giãn theo phần tử cha; độ dày không đổi |
| Nhãn và con số của nơi dùng | Cùng hàng ở màn rộng, nhãn bên trái, giá trị bên phải; hẹp thì xuống hai dòng, con số luôn giữ nguyên vẹn, nhãn dài mới được cắt — một nhãn bị cắt vẫn đoán được, một con số bị cắt thì sai. Việc của nơi dùng |

## Accessibility

Vai trò WAI-ARIA 1.2 `progressbar`; APG không có mẫu riêng.

| Khoản | Yêu cầu |
| --- | --- |
| Thẻ | Phần tử gốc mang `role="progressbar"`, `aria-valuemin="0"`, `aria-valuemax` = `max`, `aria-valuenow` = `value` kẹp trong khoảng 0 đến `max` rồi làm tròn |
| Tên | `aria-label` = `label` — bắt buộc, nói **đại lượng** đang đo: "Tỉ lệ nộp hồ sơ", "Hạn mức nghỉ phép đã dùng", không phải "Tiến độ" |
| Giá trị đọc bằng lời | `aria-valuetext` = `valueText` khi có: "92 trên 100 hồ sơ", "12 trên 12 ngày phép" — nơi dùng truyền đã dịch và định dạng |
| Focus | Không nhận focus, không có phím |
| Màu | `tone` không đứng một mình; luôn có số liệu hay nhãn trạng thái bằng chữ bên cạnh (WCAG 1.4.1) |
| Chế độ màu cưỡng bức | Rãnh có viền màu hệ thống `CanvasText`, phần đã đạt dùng `Highlight` |
| Chuyển động | Khối giảm chuyển động toàn cục đưa chuyển động về 0 — [`../DESIGN.md`](../DESIGN.md) §7 |
| Chữ | Component không có chuỗi mặc định; `label`, `valueText` do nơi dùng truyền đã dịch |
| Thông báo tiến độ | Component không có vùng `aria-live`; việc chạy dài muốn báo theo mốc thì nơi dùng đặt vùng riêng — xem mục cuối, hàng 8 |

## API

Tên theo [`../../quy-uoc/fe-ui-conventions.md`](../../quy-uoc/fe-ui-conventions.md) §1.5: `ProgressComponent` (`core-progress`, tệp `progress.component.ts`). Checklist [`../../wiki-core/fe/05-component-library.md`](../../wiki-core/fe/05-component-library.md) §6.1, luật F70:

| # | Mục | Có / không áp dụng | Tên input, output, slot, khoá dịch, token hoặc lý do |
| --- | --- | --- | --- |
| 1 | Bốn quy ước | Có | `input()` dạng hàm; `input.required` chỉ cho `label`; tên trung tính nghiệp vụ; không `ViewChild` |
| 2 | Điểm mở rộng | Không áp dụng | Không có nội dung do nơi dùng quyết; nhãn và số liệu nằm ngoài component |
| 3 | `ControlValueAccessor` | Không áp dụng | Chỉ hiển thị |
| 4 | `input()`, `model()`, `output()` | Có | Chỉ `input()` (`value`, `max`, `label`, `valueText`, `tone`); không trạng thái hai chiều, không sự kiện |
| 5 | Chuỗi ghi đè qua khoá dịch | Không áp dụng | Không có chuỗi mặc định |
| 6 | Token tầng component | Có | `--core-progress-*` — mục *Token dùng* |
| 7 | Harness | Có | `ProgressHarness` — mục *Harness* |
| 8 | API công khai ổn định | Có | Đổi tên hay kiểu của input là thay đổi phá vỡ: mục *Dự án phải làm gì* trong `CHANGELOG.md` ([`../../quy-uoc/repo-artifact.md`](../../quy-uoc/repo-artifact.md) §15.2) |

| Tên | Chiều | Kiểu | Mặc định | Ghi chú |
| --- | --- | --- | --- | --- |
| `value` | `input` | `number` | `0` | Giá trị đã đạt; kẹp trong khoảng 0 đến `max`. Chuỗi số đọc qua `numberAttribute`. `0` là rãnh trống, hợp lệ |
| `max` | `input` | `number` | `100` | Tổng. Phải lớn hơn 0; không thì bản dev ghi cảnh báo và rơi về `100`. Với `max` bằng 100, `value` là phần trăm — khớp trường `progress` 0–100 ở [`../contracts/jobs.md`](../../contracts/jobs.md) |
| `label` | `input.required` | `string` | — | Tên truy cập. Không có mặc định: một thanh không nhãn không nói được nó đo cái gì |
| `valueText` | `input` | `string \| null` | `null` | Giá trị đọc bằng lời. `null` thì chỉ đọc `aria-valuenow` |
| `tone` | `input` | `'brand' \| 'success' \| 'warning' \| 'danger'` | `'brand'` | Màu phần đã đạt; phản ánh ra `data-tone` |

Không có `output`, không có nội dung chiếu. Mặc định ở hướng an toàn: `tone` là `brand` — quên khai thì ra thanh trung tính, không phải thanh báo lỗi hay báo đã đạt.

Component là **dumb** ([`../COMPONENTS.md`](../COMPONENTS.md) §5): tiến độ do trang cha đẩy xuống; nó không tự hỏi máy chủ.

### Harness

| Lớp | `hostSelector` | Thành viên |
| --- | --- | --- |
| `ProgressHarness` | `core-progress` | `with({ label? })`; `getLabel()`, `getValue()`, `getMax()`, `getValueText()`, `getTone()`, `getFillPercent()` |

## Ngoại lệ so với nguồn hình thức

Không có. Chuẩn đo là `progress-indicators` đã dịch theo [`../DESIGN.md`](../DESIGN.md) §1.2: hàng 69 — thanh khi biết tổng, vòng quay khi không biết, vòng quay không gắn chữ thấy được; hàng 24 — chuyển động tôn trọng giảm chuyển động. Việc thanh chưa có biến thể không xác định, và HIG không cho đổi từ vòng sang thanh giữa chừng, ghi ở *Cần chốt* 1.

## Ổn định bố cục, hiệu năng

Không trạng thái nào đổi kích thước hay vị trí của component liền kề: độ dày cố định `--core-progress-height`, `value` bằng 0 vẫn vẽ rãnh, thanh không bao giờ ẩn rồi hiện lại; đổi giá trị chỉ đổi phần đã đạt bên trong rãnh. Luật CSS của [ADR-0146](../../adr/0146-ngan-sach-hieu-nang-fe-co-trang-toi-da-100-dom-luoi-3000-do-cpu-4x-tren-may-dev-cam-backdrop-filter-bong-hai-lop.md): không `backdrop-filter`, không bóng, chuyển động chỉ trên `transform` hay `opacity`. Ngân sách DOM: không áp dụng — hai phần tử.

## Do / Don't

- ✅ Đặt con số cạnh thanh, căn phải, `tabular-nums`: thanh một mình không đọc được giá trị chính xác.
- ✅ `label` nêu đại lượng đang đo; `valueText` đọc được như câu: "1.250 trên 2.000 hồ sơ" — dựng bằng `coreNumber` của [`Format.md`](./Format.md).
- ✅ Chọn `tone` theo ngưỡng của nơi dùng và **luôn kèm chữ** nói vượt hay gần chạm hạn mức.
- ✅ Để việc chạy lâu chạy nền và báo bằng [`Toast.md`](./Toast.md) khi xong.
- ❌ Không khoá cả màn hình bằng hộp thoại "Đang xử lý…" cho việc chạy vài phút.
- ❌ Không cho thanh lùi lại: tiến độ giảm làm người dùng mất tin vào con số.
- ❌ Không ẩn thanh khi giá trị bằng 0.
- ❌ Không dùng thanh cho thứ không có tổng.

## Cần chốt

| # | Câu hỏi | Ai trả lời được |
| --- | --- | --- |
| 1 | Chưa có biến thể không xác định. Việc nhập dữ liệu từ tệp qua proxy không báo được tiến độ cần một chỉ báo chỉ-biết-đang-chạy — vòng quay của [`BusyIndicator.md`](./BusyIndicator.md) hay của nút có đủ không. `progress-indicators`: ưu tiên chỉ báo xác định, đổi chỉ báo không xác định thành xác định khi có thể, và không đổi từ vòng sang thanh — việc bắt đầu bằng vòng quay rồi biết tổng sẽ đổi hình, trái câu đó. Đề xuất: thêm biến thể thanh không xác định cho việc có thể biết tổng về sau; không thêm thì ghi thành điểm HIG khác **Trạng thái 2026-11-16: mặc định theo đề xuất (chưa thêm biến thể thanh không xác định, thêm khi có màn thật cần; mã không đổi), người dùng chưa duyệt riêng** — chưa là quyết định cuối. | Người dùng; dự án đầu tiên làm màn nhập/xuất tệp (spec `FileUpload` đã rút) |
| 2 | ~~Tương phản phần đã đạt với rãnh chưa đo~~ **Đã chốt 2026-11-10 (phiên chính, theo lời duyệt chung của người dùng về giao diện theo NXT, nhật ký ở [`../../adr/nhat-ky-quyet-dinh.md`](../../adr/nhat-ky-quyet-dinh.md)): `--core-progress-fill` đọc `--core-color-icon-primary`** — `DESIGN.md` §12.5 đã sửa, một dòng ở §11, *Độ lệch* hàng 6; `frontend-expert` đã đổi `progress/_token.scss` (mã đã theo 2026-11-10). Số đo dưới đây giữ làm bằng chứng. **Đã đo 2026-11-10 (`design-expert`), từ màu đã giải ở `src/FE/src/styles/`, phần đã đạt trên rãnh `--core-progress-track` (`bg.muted`), ngưỡng 3:1 (WCAG 1.4.11):** `--core-progress-fill-success` (`icon.success`) 4.02:1 sáng, 6.03:1 tối; `-warning` 4.4:1, 5.67:1; `-danger` 4.74:1, 5.43:1 — đạt. **`--core-progress-fill` (`bg.primary`) trượt ở tối: 4.46:1 sáng đạt, 2.95:1 tối.** Đề xuất theo NXT, không giá trị mới: ba tông còn lại đã đọc `icon.*`, cho tông mặc định cũng đọc `--core-color-icon-primary` (sáng cùng brand-600 nên hình không đổi; tối brand-400); `icon.primary` / `bg.muted` 4.46:1, 5.69:1 đã có ở §12.6. Việc: đổi cột *Bí danh* hàng `--core-progress-fill` ở bảng `progress`, [`../DESIGN.md`](../DESIGN.md) §12.5, rồi `progress/_token.scss` | Người dùng duyệt đổi bí danh; `frontend-expert` sửa mã |
| 3 | `label` chỉ là chuỗi; không có `aria-labelledby`, nên nhãn nhìn thấy ngoài thanh phải lặp lại trong `label` Thêm input `labelledBy` khi nơi dùng đầu tiên cần | Màn đầu tiên đặt nhãn hiển thị cạnh thanh |
| 4 | Việc chạy nền được báo ở đâu khi người dùng đã rời màn? Khung ứng dụng chưa khai vùng "các việc đang chạy" | `design-expert`, lượt `app-shell` (pha 4) |

## Danh sách hành vi của bản cũ và phân loại

[ADR-0131](../../adr/0131-thay-primeng-bang-component-tu-so-huu-theo-nxt-design-go-primeng-trong-lo-dau-roi-thay-tai-cho-trong-shared-components.md) quyết định 17, [`../../wiki-core/fe/05-component-library.md`](../../wiki-core/fe/05-component-library.md) §11.2. Nguồn: spec `ProgressBar` cũ, `src/FE`. **Bản cũ chỉ là đặc tả**: đọc 2026-11-10, dưới `src/FE/src/app/` và `src/FE/e2e/` không có component, selector, unit test hay màn nào dùng thanh tiến độ; chuỗi `progress-bar` ở `src/FE/src/styles/_spacing.scss` là ba token chiều cao cũ của spec bị rút, thứ đi theo lượt token. Cột *ca đang ghim* là *chưa có ca* ở mọi hàng; nơi viết ca là unit test của component mới.

Các hàng *bỏ có chủ đích* của `Progress` bỏ biến thể không xác định và biến thể `meter`, cùng ba cỡ — thuộc giao diện, đã duyệt ở dòng 2026-11-10 của [`../../adr/nhat-ky-quyet-dinh.md`](../../adr/nhat-ky-quyet-dinh.md); không hàng nào đổi nghiệp vụ nên không có tiền tố chờ duyệt.

| # | Hành vi của bản cũ | Phân loại | Ca đang ghim |
| --- | --- | --- | --- |
| 1 | Biến thể `indeterminate`: chỉ biết đang chạy, dải chạy qua lại, bỏ `aria-valuenow`, cấm giả con số | **bỏ có chủ đích.** Không có biến thể không xác định — chưa biết tổng thì `skeleton` hay `loading` của control. `Cần chốt` #1 | *chưa có ca* |
| 2 | Biến thể `meter`: một giá trị so với mốc, `role="meter"`, ba mức theo ngưỡng do trang truyền, vạch mốc khi vượt | **bỏ có chủ đích.** Một hình thức, `role="progressbar"`; `tone` do nơi dùng chọn theo ngưỡng của mình. Không có vạch mốc. Ràng buộc "`meter` đọc `--chart-seq-1`" của [`../../adr/0019-ba-component-nang-thuoc-core.md`](../../adr/0019-ba-component-nang-thuoc-core.md) hết đối tượng cùng với `meter` | *chưa có ca* |
| 3 | `max` — với `meter` là mốc, không phải trần; `value` `null` là lỗi thi công | **giữ** phần `max` — input `max` (độ lệch hàng 2). `value` mặc định 0 thay `null` | *chưa có ca* |
| 4 | Ba cỡ `sm`/`md`/`lg` | **bỏ có chủ đích.** Một độ dày | *chưa có ca* |
| 5 | `showValue` mặc định bật: con số hiện cạnh thanh | **nơi dùng tự lo.** Component không tự hiện chữ; nơi dùng đặt (mục *Khi nào dùng*, đoạn đầu). Nơi dùng hôm nay: không có | *chưa có ca* |
| 6 | `warnAt` đổi sang mức cảnh báo | **nơi dùng tự lo** — nơi dùng so với ngưỡng và chọn `tone` | *chưa có ca* |
| 7 | `state="error"` kèm `errorText`: phần lấp dừng ở chỗ đã tới, chữ nói đã xử lý bao nhiêu | **nơi dùng tự lo** — `tone="danger"` cộng một dòng chữ ngoài thanh | *chưa có ca* |
| 8 | Báo tiến độ qua vùng `aria-live="polite"` theo mốc 10%, không báo mọi phần trăm | **nơi dùng tự lo.** Component không có vùng `aria-live`; nơi dùng đặt vùng riêng theo mốc nếu việc chạy dài | *chưa có ca* |
| 9 | Không ẩn thanh khi giá trị 0; không cho thanh lùi lại | **giữ** phần 0 (trạng thái `empty`). "Không lùi" là **nơi dùng tự lo** — nơi dùng chỉ đẩy giá trị tăng | *chưa có ca* |
| 10 | `label` bắt buộc; `role` và `aria-value*`; chuyển động dừng khi `prefers-reduced-motion` | **giữ** — `label` bắt buộc, `aria-valuemin/max/now`, khối giảm chuyển động toàn cục | *chưa có ca* |
| 11 | Máng của `meter` dùng bậc nhạt của chính hệ màu phần lấp thay vì xám trung tính | **bỏ có chủ đích.** Một màu rãnh `--core-progress-track` | *chưa có ca* |
| 12 | Nhãn và con số cùng hàng ở màn rộng, hai dòng ở màn hẹp, con số không bị cắt | **nơi dùng tự lo** — bố cục nhãn nằm ngoài component | *chưa có ca* |

Việc cho `test-engineer` ở lượt thay: viết các ca hàng 3, 9, 10 ở unit test của component mới; các hàng *nơi dùng tự lo* chưa có nơi dùng nên chưa cần ca.

## Lịch sử quyết định

| Ngày | Giá trị cũ → giá trị mới | Vì sao |
| --- | --- | --- |
| 2026-11-11 | Tông `brand` · `success` · `warning` · `danger` theo NXT → `state` `None` · `Success` · `Warning` · `Error` của Horizon | Fiori `ProgressIndicator` (lô 0b) |
| 2026-11-11 | Bảng *Độ lệch so với NXT* → bảng *Ngoại lệ so với Fiori* | Thứ bậc Fiori → NXT (ADR-0139, ADR-0140) |
| 2026-11-13 | Tông theo `state` của `ProgressIndicator`; dòng *Nguồn gốc*, *Mốc Fiori*, bảng *Ngoại lệ so với Fiori* → *Mốc nguồn*, *Ngoại lệ so với nguồn hình thức*; `--core-motion-duration-slow` (đã gỡ) → `--core-motion-duration-normal` | ADR-0143: Fiori, NXT thôi là nguồn; [`../DESIGN.md`](../DESIGN.md) §12.5 |
| 2026-11-16 | Dòng *Mốc nguồn* "tự dựng" → trỏ HIG `progress-indicators`; chưa biết tổng: `skeleton` → `BusyIndicator` (đã có spec, hàng 69); *Cần chốt* 1 thêm điểm HIG không đổi vòng sang thanh | ADR-0153 quyết định 11; hàng 69 bảng dịch |
