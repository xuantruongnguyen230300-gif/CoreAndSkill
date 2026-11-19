---
kind: luat
scope: core
verified: chua-doi-chieu
---

# Timeline

🚧 **ĐÃ CHỐT — ĐANG THI CÔNG.** Mã `Timeline` đã về ngày 2026-11-10 — `core-timeline`, `core-timeline-item` và harness; không thay component cũ nào (bản cũ chỉ là đặc tả, [ADR-0131](../../adr/0131-thay-primeng-bang-component-tu-so-huu-theo-nxt-design-go-primeng-trong-lo-dau-roi-thay-tai-cho-trong-shared-components.md) quyết định 10, pha 3, lượt C). Chưa có người mở tệp này ra đối chiếu trọn với mã nên `verified:` giữ `chua-doi-chieu`. Nhãn còn `🚧` vì nợ ở cột *Còn nợ → sẽ thành*.

Đọc mã 2026-11-10, chỉ bằng đọc mã (không chạy ứng dụng). Neo bằng chuỗi tìm được trong tệp; thư mục `src/FE/src/app/shared/components/timeline/`.

| Mục trong spec | Có thật hôm nay (đọc mã 2026-11-10) | Còn nợ → sẽ thành |
| --- | --- | --- |
| Lớp và selector | `src/FE/src/app/shared/components/timeline/timeline.component.ts`, chuỗi `selector: 'core-timeline'`; `timeline-item.component.ts`, chuỗi `selector: 'core-timeline-item'` | Không còn nợ |
| Ngữ nghĩa | `timeline.component.ts`, chuỗi `host: { role: 'list' }`; `timeline-item.component.ts`, chuỗi `role: 'listitem'`, chuỗi `'[attr.title]': 'null'` | Không còn nợ |
| Mốc bỏ qua, thời gian | `timeline-item.component.html`, chuỗi `timeline__skipped`, chuỗi `<time [attr.datetime]="iso">` | Không còn nợ |
| Khoá dịch | `timeline-item.component.html`, chuỗi `'chung.dongThoiGian.boQua' \| translate` | Khoá `chung.dongThoiGian.boQua` chưa có trong `src/FE/public/i18n/vi.json` — người dùng ghi vào tệp dịch (luật F23) |
| Style | `timeline-item.component.scss`, chuỗi `@layer core.components`; `src/FE/src/app/shared/components/timeline/_token.scss`, chuỗi `--core-timeline-marker-skipped`; đóng gói mặc định | Không còn nợ |
| Harness, test | `timeline.harness.ts`, chuỗi `export class TimelineHarness`; `timeline.component.spec.ts` | Không còn nợ |
| Nơi dùng | Chưa màn nào dùng `<core-timeline` (dựng để tái dùng, quyết định 3 của ADR-0131) | Không còn nợ |

**Nền:** tự dựng, thuần trình bày — một cột dọc có chấm và đường nối, không có hành vi "khó" nào của [`../COMPONENTS.md`](../COMPONENTS.md) §4. Thư mục `src/FE/src/app/shared/components/timeline/`; hai component cùng thư mục — danh sách `core-timeline` và mục `core-timeline-item`.

**Mốc nguồn:** HIG không có trang tương ứng — suy diễn từ `lists-and-tables` (đọc 2026-11-16); giá trị: tự dựng; token: nhóm `--core-timeline-*`.

---

## Mục đích

Kể lại một chuỗi sự việc theo thứ tự thời gian — ai làm gì lúc nào — và cho thấy chuỗi đó đang dừng ở đâu.

## Khi nào dùng / khi nào KHÔNG dùng

| Dùng | Không dùng |
| --- | --- |
| Nhật ký thay đổi của một bản ghi: ai đổi gì, lúc nào | 🛑 Dẫn người dùng qua các bước nhập liệu → luồng nhiều bước (`stepper`, chưa có spec) |
| Luồng duyệt: ai đã duyệt, ai đang giữ, còn ai phía sau — mục chưa tới lượt hiện bằng tone `neutral` hay `skipped` | 🛑 Dữ liệu cần lọc, sắp xếp, so sánh theo cột → [`Table.md`](./Table.md) |
| Hoạt động gần đây, vết kiểm toán khi cần trả lời "ai sửa dòng này" | 🛑 Chỉ có một giá trị tiến độ → [`Progress.md`](./Progress.md) |
| | 🛑 Một thông báo đơn lẻ → `alert` (spec do lượt khác viết) |
| | 🛑 Nội dung không có thứ tự thời gian → [`Card.md`](./Card.md) xếp thành lưới |

**Ranh giới với chỉ báo bước, một câu:** ai quyết định mục tiếp theo xảy ra khi nào? Người đang nhìn màn hình → luồng nhiều bước. Người khác hay hệ thống → `Timeline`.

## Biến thể

Không có biến thể. Nhật ký và luồng duyệt dùng chung khung; khác nhau ở tone từng mục và ở thứ tự **nơi dùng** sắp. Bảng cách dùng:

| Cách dùng | Tone mục | Thứ tự do nơi dùng | Ghi chú |
| --- | --- | --- | --- |
| Nhật ký thay đổi | `neutral`; icon là loại sự việc (sửa, tạo, khoá) | Mới nhất ở trên | Không tô màu theo loại: nhật ký không có "tốt" và "xấu", chỉ có "đã xảy ra" |
| Luồng duyệt — đã duyệt | `success`, icon "đã xong" — [`../Icons.md`](../Icons.md) hàng *Bước · mục đã xong* | Theo đúng chiều đi của hồ sơ | Tiêu đề tự nói "đã duyệt" |
| Luồng duyệt — đang chờ | `brand`, icon "đang chờ" — [`../Icons.md`](../Icons.md) hàng *Bước · mục đang chờ* | như trên | Bước hiện tại; thời gian chờ ("đã 1 ngày") đặt vào `time` |
| Luồng duyệt — trả lại | `danger`, icon theo hàng *Lỗi* của [`../Icons.md`](../Icons.md) | như trên | Lý do hiện ngay trong thân, nơi người lập nhìn thấy đầu tiên |
| Luồng duyệt — chưa tới lượt | `neutral`, icon "chưa tới lượt" — [`../Icons.md`](../Icons.md) hàng *Bước · mục chưa tới lượt* | như trên | Tiêu đề nói "chưa tới lượt" |
| Bước bị bỏ qua | `skipped` | như trên | Không thoả điều kiện, không áp dụng cho đơn này; **thắng** `tone` |

Mới nhất ở trên hay cũ nhất ở trên là quy ước **nhất quán trong một sản phẩm**, không phải thuộc tính của component: thứ tự DOM là thứ tự hiển thị, để trình đọc màn hình kể đúng theo thứ tự người nhìn thấy.

`skipped` đổi **ba thứ không phải màu**: viền chấm nét đứt, icon bỏ qua (`player-skip-forward`, khi nơi dùng không truyền `icon`), và chữ "Bỏ qua:" hiện trước tiêu đề. Màu nhạt chỉ bổ trợ. Lý do bỏ qua do nơi dùng đặt vào `time` hay thân mục, **không** lặp lại chữ "Bỏ qua".

## Kích thước

Một kích thước, không có ba cỡ: danh sách không phải control. Chấm cao bằng `--core-size-control-sm`, icon trong chấm `--core-size-icon-sm`, viền chấm `--core-border-width-control`. Khe chấm → nội dung `--core-space-gap-md`; khe dọc giữa hai mục `--core-space-gap-lg`; đường nối rộng `--core-border-width-default`. Marker và khoảng cách theo một mật độ gọn của Core — [`../DESIGN.md`](../DESIGN.md) §5.1.

## Trạng thái

| Trạng thái | Xử lý | Áp dụng |
| --- | --- | --- |
| `default` | Cột chấm bên trái, đường nối `--core-timeline-line` chạy từ chấm xuống mục kế. Mục **cuối** không có đường nối kéo xuống. Tiêu đề `--core-timeline-title-text` kiểu `--core-typography-label-md-*`; thời gian `--core-timeline-time-text` kiểu `--core-typography-caption-*`; thân kiểu `--core-typography-body-sm-*`, màu `--core-color-text-default` | Có |
| `hover` | **Không áp dụng.** Mục là thông tin, không phải nút. Liên kết hay nút trong thân tự có hover | — |
| `focus-visible` | **Không áp dụng cho danh sách.** Chỉ liên kết hay nút nơi dùng đặt trong thân nhận focus | — |
| `active` | **Không áp dụng.** Không có gì để nhấn | — |
| `disabled` | **Không áp dụng.** Một mục quá khứ không thể bị "vô hiệu hoá" — nó đã xảy ra. Bước không áp dụng dùng `skipped`, không phải khoá | — |
| `loading` | **Không áp dụng cho chính danh sách.** Lần đầu: nơi dùng hiện `skeleton` đúng hình các mục thật; tải thêm: một dòng chờ ở cuối, giữ nguyên các mục đã có; `aria-busy` ở nơi dùng | Có, ở nơi dùng |
| `error` | **Không áp dụng cho khung.** Tải hỏng: nơi dùng hiện [`EmptyState.md`](./EmptyState.md) kèm nút thử lại; đã tải được một phần thì **giữ phần đó** và báo lỗi ở cuối dải | Có, ở nơi dùng |
| `empty` | **Không áp dụng cho khung.** Chưa có sự việc: nơi dùng hiện `EmptyState` nói rõ *chưa có gì xảy ra* — không dùng chung câu với *không tải được*, hai ca người dùng luôn hiểu nhầm | Có, ở nơi dùng |

Trạng thái riêng của một mục — `skipped`: chấm viền `--core-timeline-marker-skipped` nét đứt cùng icon bỏ qua; tiêu đề và thân màu `--core-timeline-skipped-text`; chữ "Bỏ qua:" đứng trước tiêu đề. Ở chế độ màu cưỡng bức nét đứt vẫn giữ nên vẫn phân biệt được.

## Token dùng

Token tầng component của `Timeline`: tên và mặc định theo [`../DESIGN.md`](../DESIGN.md) §6.5, không chép giá trị:

| Nhóm | Token |
| --- | --- |
| Đường nối, chấm | `--core-timeline-line`, `--core-timeline-marker-bg`, `--core-timeline-marker-border` |
| Màu chấm theo tone | `--core-timeline-marker-success`, `--core-timeline-marker-warning`, `--core-timeline-marker-danger`, `--core-timeline-marker-brand`, `--core-timeline-marker-skipped` |
| Chữ | `--core-timeline-title-text`, `--core-timeline-time-text`, `--core-timeline-skipped-text` |

Ngữ nghĩa dùng thẳng:

| Nhóm | Token |
| --- | --- |
| Khoảng cách | `--core-space-gap-xs`, `--core-space-gap-md`, `--core-space-gap-lg`, `--core-space-inset-xs` |
| Kích thước, góc, viền | `--core-size-control-sm`, `--core-size-icon-sm`, `--core-border-width-default`, `--core-border-width-control`, `--core-radius-pill` |
| Chữ | `--core-typography-label-md-*`, `--core-typography-caption-*`, `--core-typography-body-sm-*` |
| Màu | `--core-color-text-default` |

## Responsive

Component không có ngưỡng `$bp-*` riêng.

| Điều kiện | Hành vi |
| --- | --- |
| Mọi bề rộng | Hai cột: chấm cố định, nội dung `minmax(0, 1fr)`. Cột chấm **không bao giờ bị bỏ** — nó là thứ duy nhất nói đây là một chuỗi chứ không phải danh sách rời |
| Nội dung dài | Xuống dòng, không tràn; đặt được trong hộp thoại cỡ `sm` ([`Dialog.md`](./Dialog.md)) hay cột hẹp của trang |
| Thời gian | Dòng riêng dưới tiêu đề ở mọi bề rộng |

## Accessibility

Không có mẫu APG riêng; ngữ nghĩa danh sách.

| Khoản | Yêu cầu |
| --- | --- |
| Thẻ | `core-timeline` mang `role="list"`; `core-timeline-item` mang `role="listitem"`. Trình đọc màn hình đọc "danh sách, N mục" |
| Chấm và đường nối | Thuần trang trí: `aria-hidden="true"`. Hệ quả: `tone` và `icon` **không** được đọc, nên `title` phải tự nói trạng thái ("Đã duyệt", "Từ chối", "Chưa tới lượt") — không chỉ dựa vào màu (WCAG 1.4.1) |
| Mốc `skipped` | Ngoại lệ duy nhất: component tự thêm chữ "Bỏ qua:" hiện trước tiêu đề (WCAG 1.1.1, 1.4.1), trình đọc màn hình đọc "Bỏ qua: Bước 2 · Giám đốc khối, Chỉ áp dụng khi nghỉ trên ba ngày". Tiêu đề giữ tên bước |
| Thời gian | Khi có `dateTime`, thời gian là `<time datetime="…">` có giá trị máy đọc được. Hiện thời gian **tuyệt đối**; thời gian tương đối ("2 giờ trước") chỉ là chú thích thêm |
| Phần tử `title` của host | Input `title` không được để lại thuộc tính `title` gốc trên host — thuộc tính đó thành chú thích trình duyệt lặp lại tiêu đề |
| Tương tác | Chỉ liên kết, nút trong thân nhận focus. Mục bấm được là `<a>` hay `<button>` thật bên trong thân, không bắt sự kiện trên cả khối |
| Cặp cũ → mới | Nơi dùng viết thành câu đọc được: "từ Nhân viên nhập liệu sang Kế toán trưởng"; gạch ngang chữ cũ chỉ là tín hiệu thị giác |
| Chữ | Chữ "Bỏ qua:" qua khoá dịch; tiêu đề, thời gian, thân do nơi dùng truyền đã dịch |

### Bản đồ phím

| Phím | Hành vi |
| --- | --- |
| `Tab` / `Shift+Tab` | Chỉ qua liên kết, nút nơi dùng đặt trong thân mục. Danh sách và mục không là điểm dừng |

## API

Tên theo [`../../quy-uoc/fe-ui-conventions.md`](../../quy-uoc/fe-ui-conventions.md) §1.5: `TimelineComponent` (`core-timeline`, tệp `timeline.component.ts`) và `TimelineItemComponent` (`core-timeline-item`, tệp `timeline-item.component.ts`). Checklist [`../../wiki-core/fe/05-component-library.md`](../../wiki-core/fe/05-component-library.md) §6.1, luật F70:

| # | Mục | Có / không áp dụng | Tên input, output, slot, khoá dịch, token hoặc lý do |
| --- | --- | --- | --- |
| 1 | Bốn quy ước | Có | `input()` dạng hàm; `input.required` chỉ cho `title`; tên trung tính nghiệp vụ; không `ViewChild` |
| 2 | Điểm mở rộng | Có | Thân mục qua `<ng-content>`; `ng-template`: không áp dụng — mục là thẻ lồng, không phải mảng dữ liệu |
| 3 | `ControlValueAccessor` | Không áp dụng | Không phải control nhập liệu |
| 4 | `input()`, `model()`, `output()` | Có | Chỉ `input()` (`title`, `time`, `dateTime`, `icon`, `tone`, `skipped`); không trạng thái hai chiều, không sự kiện |
| 5 | Chuỗi ghi đè qua khoá dịch | Có | Khoá `chung.dongThoiGian.boQua` |
| 6 | Token tầng component | Có | `--core-timeline-*` — mục *Token dùng* |
| 7 | Harness | Có | `TimelineHarness`, `TimelineItemHarness` — mục *Harness* |
| 8 | API công khai ổn định | Có | Đổi tên hay kiểu của input, khoá dịch là thay đổi phá vỡ: mục *Dự án phải làm gì* trong `CHANGELOG.md` ([`../../quy-uoc/repo-artifact.md`](../../quy-uoc/repo-artifact.md) §15.2) |

### `core-timeline`

| Tên | Chiều | Kiểu | Mặc định | Ghi chú |
| --- | --- | --- | --- | --- |
| (nội dung mặc định) | `<ng-content>` | các `core-timeline-item` | — | Các mục theo thứ tự hiển thị. Không có input, không có output |

### `core-timeline-item`

| Tên | Chiều | Kiểu | Mặc định | Ghi chú |
| --- | --- | --- | --- | --- |
| `title` | `input.required` | `string` | — | "Trần Thị Bình đã duyệt": ai cộng việc đã làm; tự nói trạng thái |
| `time` | `input` | `string \| null` | `null` | Thời gian **đã định dạng** để hiện, dựng bằng `coreDate` hay `coreRelative` của [`Format.md`](./Format.md) |
| `dateTime` | `input` | `string \| null` | `null` | Giá trị máy đọc được cho `<time datetime>` — ISO 8601. Có thì `time` được bọc trong `<time>`; không có thì `time` là chữ thường |
| `icon` | `input` | `CoreIconName \| null` | `null` | Icon trong chấm, trang trí. Mốc `skipped` không truyền thì dùng `player-skip-forward` |
| `tone` | `input` | `'neutral' \| 'success' \| 'warning' \| 'danger' \| 'brand'` | `'neutral'` | Màu viền và icon của chấm; phản ánh ra `data-tone`. Bị bỏ qua khi `skipped` |
| `skipped` | `input` | `boolean` | `false` | Bước bị bỏ qua. Phản ánh ra `data-skipped` |
| (nội dung mặc định) | `<ng-content>` | bất kỳ | — | Thân mục: ghi chú nguyên văn của người duyệt, người thực hiện… Ẩn khi rỗng |

`tone` mặc định `neutral`: quên khai thì ra một sự việc thường, không phải một bước đã duyệt hay bị từ chối.

`skipped` là input riêng, không phải một giá trị của `tone`: `tone` chỉ là màu, còn `skipped` đổi hình chấm và thêm chữ nên đọc được khác.

Nút Duyệt, Trả lại của bước hiện hành **không** thuộc component: là [`Button.md`](./Button.md) do trang đặt vào thân mục, vì quyền bấm hai nút đó là chuyện nghiệp vụ và một component dumb không quyết ai thấy nút nào. Ẩn nút không thay được kiểm tra quyền ở máy chủ.

### Điểm mở rộng

- **Thân mục:** `<ng-content>` của `core-timeline-item` — chữ, trích dẫn, liên kết, một cặp cũ → mới.
- **Chuỗi:** khoá dịch ở mục dưới; chỉ một chuỗi.
- **Hình thức:** token tầng component ở bảng `Token dùng`. Màu chấm theo tone có token riêng, không đọc token của `tag`.

### Khoá i18n

| Khoá | Câu | Dùng ở |
| --- | --- | --- |
| `chung.dongThoiGian.boQua` | Bỏ qua: | Chữ hiện trước tiêu đề của mốc `skipped`. Dự án ghi đè bằng khai lại đúng khoá ở tầng dự án |

### Harness

| Lớp | `hostSelector` | Thành viên |
| --- | --- | --- |
| `TimelineHarness` | `core-timeline` | `getItems(filter?)` |
| `TimelineItemHarness` | `core-timeline-item` | `with({ title?, tone?, skipped? })`; `getTitle()` (gồm chữ "Bỏ qua:" khi có), `getTime()`, `getDateTime()`, `getTone()`, `isSkipped()`, `getBodyText()` |

## Ngoại lệ so với nguồn hình thức

Không có. HIG không có trang cho dòng thời gian, nên không có chuẩn riêng để đo; chỗ nào đo được thì theo bảng dịch ([`../DESIGN.md`](../DESIGN.md) §1.2) gần nhất với `lists-and-tables`:

- Trạng thái không chỉ bằng màu — chấm `skipped` đổi viền, icon và chữ "Bỏ qua:" (hàng 11; mục *Biến thể*).
- Chữ tiêu đề mức chính, thời gian và mô tả mức phụ theo token màu chữ (hàng 13); chữ của mục chọn được để chép — không `user-select: none` (hàng 71).
- Các mục xếp theo thứ tự đọc, từ trên xuống (hàng 18); thứ tự DOM là thứ tự nhìn thấy (mục *Biến thể*, *Accessibility*).

## Ổn định bố cục, hiệu năng

Không trạng thái nào đổi kích thước hay vị trí của component liền kề: cột chấm cố định, mục `skipped` chỉ đổi nét viền, icon và thêm chữ "Bỏ qua:" trong cùng dòng tiêu đề. Tải thêm, tải lỗi, rỗng là việc của nơi dùng — chúng đặt sau `core-timeline`, không chen vào giữa. Luật CSS của [ADR-0146](../../adr/0146-ngan-sach-hieu-nang-fe-co-trang-toi-da-100-dom-luoi-3000-do-cpu-4x-tren-may-dev-cam-backdrop-filter-bong-hai-lop.md): không `backdrop-filter`, không bóng, không chuyển động. Ngân sách DOM: mỗi mục một khối nhỏ cố định; nhật ký dài tải theo trang, nơi dùng giữ tổng DOM trong ngân sách của ADR-0146 — *Cần chốt* 1.

## Do / Don't

- ✅ Tiêu đề là ai cộng việc đã làm: "Trần Thị Bình đã duyệt", "Phòng nhân sự yêu cầu bổ sung hồ sơ".
- ✅ Thứ tự nhất quán trong một sản phẩm: mới nhất ở trên cho hoạt động; theo thứ tự bước cho luồng duyệt.
- ✅ Hiện giá trị cũ → giá trị mới ở thân mục, không chỉ ghi "đã cập nhật" — đó là câu duy nhất người đọc nhật ký hỏi.
- ✅ Thân mục chứa ghi chú nguyên văn của người duyệt, không tóm tắt.
- ✅ Truyền cả `time` đã định dạng và `dateTime`; thời gian chờ ở bước hiện tại ("đã 1 ngày") thì hiện được.
- ❌ Không dùng thời gian tương đối một mình cho hạn chót hay ngày hiệu lực.
- ❌ Không để chỉ màu nói trạng thái — `title` nói bằng chữ.
- ❌ Không tô màu theo loại sự việc ở nhật ký.
- ❌ Không hiện nút Duyệt ở mục chưa tới lượt.

## Cần chốt

| # | Câu hỏi | Ai trả lời được |
| --- | --- | --- |
| 1 | Nhật ký dài tải thêm bằng nút hay tự tải khi cuộn tới đáy? Component chưa có chỗ cho cả hai: nút "Tải thêm" là việc của nơi dùng, đặt sau `core-timeline`. Nút thì kiểm soát được và thân thiện với bàn phím; tự tải thì dễ làm người dùng mất chỗ đang đọc | Dự án đầu tiên có màn nhật ký |
| 2 | Một lượt sửa nhiều trường cùng lúc hiện thành một mục hay nhiều mục? Một mục thì gọn nhưng phải gấp mở; nhiều mục thì dải dài nhanh với thao tác sửa hàng loạt | `ba-analyst` của màn nhật ký đầu tiên, theo cách ghi vết ở `core.audit_log` |
| 3 | Luồng duyệt có nhánh (hai người duyệt song song) chưa vẽ được — chỉ có chuỗi tuyến tính | Dự án đầu tiên có quy trình duyệt song song |
| 4 | **Đã chốt 2026-11-13 (người dùng):** viền chấm dùng `--core-border-width-control`; `--core-border-width-strong` đã gỡ ở [`../DESIGN.md`](../DESIGN.md) §12.5 | Đã trả lời |

## Danh sách hành vi của bản cũ và phân loại

[ADR-0131](../../adr/0131-thay-primeng-bang-component-tu-so-huu-theo-nxt-design-go-primeng-trong-lo-dau-roi-thay-tai-cho-trong-shared-components.md) quyết định 17, [`../../wiki-core/fe/05-component-library.md`](../../wiki-core/fe/05-component-library.md) §11.2. Nguồn: spec `Timeline` cũ (viết đè ở lượt này), `src/FE`. **Bản cũ chỉ là đặc tả**: đọc 2026-11-10, dưới `src/FE/src/app/` và `src/FE/e2e/` không có component, unit test hay màn nào dùng timeline; `docs/contracts/` và `docs/luong/` không nhắc nó. Vì thế cột *ca đang ghim* là *chưa có ca* ở mọi hàng; nơi viết ca là unit test của component mới.

Các hàng *bỏ có chủ đích* của `Timeline` đổi thẻ gốc, mục bấm được, cỡ chấm và khối trích dẫn — thuộc giao diện và accessibility, đã duyệt ở dòng 2026-11-10 của [`../../adr/nhat-ky-quyet-dinh.md`](../../adr/nhat-ky-quyet-dinh.md); không có tiền tố chờ duyệt. Các mục *nơi dùng tự lo* liên quan luồng duyệt chỉ nêu lại điều bản cũ đã khai; luật nghiệp vụ của luồng duyệt không do spec này quyết.

| # | Hành vi của bản cũ | Phân loại | Ca đang ghim |
| --- | --- | --- | --- |
| 1 | Hai biến thể `history` (mới nhất ở trên) và `approval` (cũ nhất ở trên, có mục chưa xảy ra); thứ tự DOM giữ chiều thời gian, CSS đảo cho `history` | **nơi dùng tự lo.** Component không đảo gì: thứ tự DOM là thứ tự hiển thị, nơi dùng sắp theo thứ tự muốn đọc. Hai cách dùng ở bảng *Biến thể* | *chưa có ca* |
| 2 | Thẻ `<ol>` — có thứ tự, thứ tự là thông tin | **bỏ có chủ đích.** `role="list"`/`listitem` trên phần tử tuỳ biến; trình đọc màn hình vẫn đọc "danh sách, N mục" | *chưa có ca* |
| 3 | Chấm và vạch nối `aria-hidden`; trạng thái nói bằng chữ, không chỉ bằng icon | **giữ.** `title` tự nói trạng thái; mốc `skipped` thêm chữ "Bỏ qua:" hiện | *chưa có ca* |
| 4 | `<time datetime>` với giá trị máy đọc được; hiện thời gian tuyệt đối | **giữ.** Input `dateTime` | *chưa có ca* |
| 5 | Bốn trạng thái mục `approval` — `done`, `current`, `rejected`, `upcoming` — khác nhau bằng icon và màu | **giữ** ý. `tone` `success`/`brand`/`danger`/`neutral` cộng `icon` và `skipped` (bảng *Biến thể*); bốn tên trạng thái nghiệp vụ không còn là input | *chưa có ca* |
| 6 | Mục cuối không có vạch nối kéo xuống | **giữ** | *chưa có ca* |
| 7 | Mục bấm được: hover, `active` đổi nền khối, `itemSelected` phát khoá mục | **bỏ có chủ đích.** Mục không tương tác; mục bấm được là `<a>` hay `<button>` trong thân (nơi dùng). Không còn `itemSelected` | *chưa có ca* |
| 8 | `loading` (ba mục skeleton, dòng chờ cuối dải), `hasMore`, `loadMore` | **nơi dùng tự lo.** `skeleton` và nút "Tải thêm" đặt quanh `core-timeline`; `Cần chốt` #1 | *chưa có ca* |
| 9 | `error` (có thể giữ phần đã tải) và `empty` (câu *chưa có gì* khác câu *không tải được*) | **nơi dùng tự lo** — `EmptyState` ở nơi dùng | *chưa có ca* |
| 10 | Nút Duyệt, Trả lại của bước hiện hành là `Button` do trang truyền vào thân mục; quyền bấm là nghiệp vụ | **nơi dùng tự lo.** Nơi dùng hôm nay: không có | *chưa có ca* |
| 11 | Hiện thời gian chờ ở mục `current`; bắt buộc có lý do ở mục `rejected` | **nơi dùng tự lo** — nội dung `time` và thân mục; đã ghi ở Do/Don't | *chưa có ca* |
| 12 | Hai cỡ `sm`/`md`; chấm co nhỏ dưới ngưỡng `$bp-sm`; khối trích dẫn có nền `--color-surface-2` và dải trái | **bỏ có chủ đích.** Một cỡ chấm `--core-size-control-sm`, thân là nội dung tự do — nơi dùng tự đặt khối trích dẫn nếu cần | *chưa có ca* |
| 13 | Cặp cũ → mới đọc thành câu | **nơi dùng tự lo** — nội dung thân mục | *chưa có ca* |

Việc cho `test-engineer` ở lượt thay: viết các ca hàng 2, 3, 4, 5, 6 ở unit test của component mới; các hàng *nơi dùng tự lo* chưa có nơi dùng nên chưa cần ca.
