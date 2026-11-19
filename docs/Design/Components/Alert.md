---
kind: luat
scope: core
verified: chua-doi-chieu
---

# Alert

🚧 **ĐÃ CHỐT — ĐANG THI CÔNG.** Mã `alert` đã về ở pha 4 ([ADR-0131](../../adr/0131-thay-primeng-bang-component-tu-so-huu-theo-nxt-design-go-primeng-trong-lo-dau-roi-thay-tai-cho-trong-shared-components.md) quyết định 10) và `NoticeBanner` đã xoá ngày 2026-11-10; spec viết đè hình thức ngày 2026-11-13 theo [ADR-0143](../../adr/0143-nguon-hinh-thuc-ios-don-gian-tu-dung-tren-token-va-cdk-bo-fiori-nxt-ha-co-tep-sinh-go-cong-cu-chep-mat-do-gon-menu-thu-hep.md). Chưa có người mở tệp này ra đối chiếu trọn với mã nên `verified:` giữ `chua-doi-chieu`; nhãn còn `🚧` vì nợ ở cột *Còn nợ → sẽ thành*.

**Hình đích (ADR-0143):** dải trong luồng trang, nền nhạt theo tông `--core-color-bg-*-subtle`, viền hairline, icon Lucide, chữ thường; không bóng, không chuyển động lúc xuất hiện. Alert nhận vai **lỗi, cảnh báo ở lại trong trang** (Q3, [`Toast.md`](./Toast.md)); lỗi, cảnh báo **thường** của một thao tác mà màn không tự hiện tại chỗ đi toast từ 2026-11-18 ([`fe-api-client.md`](../../quy-uoc/fe-api-client.md) §2.2, đoạn *Kênh hiện lỗi*), lỗi nặng đi hộp thông báo của [`Dialog.md`](./Dialog.md); chọn giữa `Alert`, toast và hộp thông báo theo bảng *Khi nào dùng*. Câu chữ, hành động ("Thử lại", "Tải lại") và điều kiện hiện của từng dải ở các màn giữ nguyên (ADR-0141 quyết định 42).

| Mục trong spec | Có thật hôm nay (đọc mã 2026-11-13) | Còn nợ → sẽ thành |
| --- | --- | --- |
| Component, directive | `src/FE/src/app/shared/components/alert/src/alert.ts`, chuỗi `selector: 'core-alert',`, chuỗi `selector: '[coreLiveRegion]',`, chuỗi `export class CoreAlert`, chuỗi `export class CoreLiveRegion`. Không tệp `*.harness.ts` dưới `alert/` | `test-engineer` quyết cần harness hay không |
| API vào–ra | `alert/src/alert.ts`, chuỗi `readonly tone = input<CoreAlertTone>('info');`, chuỗi `readonly title = input<string>();`, chuỗi `readonly dismissed = output<void>();`, chuỗi `select="[coreAlertActions]"` | Không còn nợ |
| Chữ nút đóng | `alert/src/alert.ts`, chuỗi `aria-label="Đóng thông báo"` — chữ trần trong mã; khoá `chung.thongBao.dong` đã có ở `src/FE/public/i18n/vi.json`, chuỗi `"dong": "Đóng thông báo"` | Đọc khoá qua i18n (luật F8) — `frontend-expert` |
| Hình thức | `alert/src/alert.css`, chuỗi `var(--core-alert-bg-info, var(--core-color-bg-info-subtle))`, chuỗi `border-radius: var(--core-radius-container);`, chuỗi `font: var(--core-typography-body-md);` (token đã đổi tên); icon `ICONS = { info: 'information'` — tên API ổn định, hình do `Icon` | CSS đọc `--core-typography-body-md-size`, `-weight`; bo `--core-radius-control` thay `--core-radius-container` (người dùng chốt 2026-11-16); theo bảng *Token dùng* — `frontend-expert` |
| Vùng đọc-lên rỗng | `src/FE/src/styles/sinh-lop.css`, chuỗi `.core-live-region:empty {` | Không còn nợ |
| Nơi dùng | `core-alert` ở các màn và hộp dưới `platform/`, `auth-card`, `dialog-confirm-body`; liệt kê bằng `grep -rl "<core-alert" src/FE/src --include=*.html` | Không còn nợ |

**Nền:** tự dựng — một khối trong luồng bố cục: icon, chữ, nút. Alert nằm **trong** trang, không nổi lên trên, nên không có phần khó nào của lớp nổi (không định vị theo khung nhìn, không hàng đợi, không tự hẹn giờ) — điều tách nó khỏi [`Toast.md`](./Toast.md). Không thư viện, không CDK. Thư mục `src/FE/src/app/shared/components/alert/`, chứa `core-alert` và directive `[coreLiveRegion]`.

**Mốc nguồn:** HIG không có trang tương ứng — suy diễn từ `feedback` (đọc 2026-11-16); trang `alerts` của HIG là hộp chặn, thuộc [`Dialog.md`](./Dialog.md); giá trị: tự dựng, bản xem trước không có mẫu; token: nhóm `--core-alert-*`.

---

## Mục đích

Nói **kết quả của một thao tác** hay **một điều đang đúng về trang**, ngay tại chỗ nó có nghĩa, kèm hành động làm tiếp ("Hoàn tác", "Thử lại"), và ở lại cho tới khi bối cảnh đổi.

## Khi nào dùng / khi nào KHÔNG dùng

| Dùng | Không dùng |
| --- | --- |
| Trạng thái đang đúng của trang hay một vùng, phải **ở lại** tới khi bối cảnh đổi: "Tài khoản phải đổi mật khẩu ở lần đăng nhập tới" | 🛑 Lỗi của **một ô nhập** → thông điệp trạng thái của [`FormField.md`](./FormField.md) |
| Lỗi tải một vùng của trang, kèm "Thử lại": "Không tải được danh sách vai trò. Thử lại" — lỗi ở lại cho tới khi người dùng thử lại hay rời trang | 🛑 Lỗi, cảnh báo thường của **một thao tác vừa bấm** (lưu, xoá, khoá thất bại) mà màn không tự hiện tại chỗ → toast đỏ, vàng của [`Toast.md`](./Toast.md); lỗi nặng mà người dùng phải đọc rồi bấm → hộp thông báo của [`Dialog.md`](./Dialog.md) |
| Lưu ý thường trực về trạng thái bản ghi: "Đang sửa bản nháp; phiên bản 3 vẫn đang áp dụng" | 🛑 Xác nhận thoáng qua ("Đã lưu"), tự biến mất → [`Toast.md`](./Toast.md) |
| Tổng kết lỗi cả form dài sau khi gửi, kèm liên kết nhảy tới từng trường | 🛑 Gợi ý ngắn cho một control → `hint` của [`FormField.md`](./FormField.md) hay [`Tooltip.md`](./Tooltip.md) |
| Lỗi tải trong một khối: hàng lỗi của [`Table.md`](./Table.md), thẻ ở `state="error"` của [`Card.md`](./Card.md) | 🛑 Trạng thái của một bản ghi trong danh sách → [`Tag.md`](./Tag.md); alert nói cho cả vùng, không cho một đối tượng |

**Ranh giới với `Toast` là ranh giới quan trọng nhất của component này**, và nó nằm ở hai câu hỏi: *thông tin này còn đúng bao lâu*, và *nếu người dùng bỏ lỡ nó thì có sao không*. `Toast` biến mất sau vài giây nên chỉ mang thứ bỏ lỡ cũng không sao. `Alert` ở lại nên mang thứ mà bỏ lỡ thì hỏng việc. **Một lỗi khiến người dùng không lưu được mà màn muốn giữ trước mắt phải là `Alert` (hay khối lỗi trong hộp), không phải `Toast`**: người đọc chậm sẽ mất luôn thông báo và ngồi bấm Lưu lần thứ ba. Từ 2026-11-18, lỗi thường của thao tác mà màn không tự hiện tại chỗ đi toast đỏ (8 giây) — màn nào cần lỗi ở lại thì tự hiện bằng `Alert`, và khi đó không thêm toast ([`Toast.md`](./Toast.md)).

## Biến thể

Bốn tông; tên tông giữ để không đổi API:

| Tông | Nền · icon | Icon (tên API → hình Lucide) | Dùng khi |
| --- | --- | --- | --- |
| `info` — **mặc định** | `--core-alert-bg-info` → `--core-color-bg-info-subtle` · `--core-alert-icon-info` → `--core-color-icon-info` | `information` → `info` | Lưu ý trung tính |
| `success` | `--core-alert-bg-success` → `--core-color-bg-success-subtle` · `--core-alert-icon-success` → `--core-color-icon-success` | `sys-enter-2` → `circle-check` | Việc đã xong mà kết quả phải ở lại trên trang |
| `warning` | `--core-alert-bg-warning` → `--core-color-bg-warning-subtle` · `--core-alert-icon-warning` → `--core-color-icon-warning` | `alert` → `triangle-exclamation-point` | Thành công một phần; hậu quả cần biết; tài khoản phải đổi mật khẩu |
| `danger` | `--core-alert-bg-danger` → `--core-color-bg-danger-subtle` · `--core-alert-icon-danger` → `--core-color-icon-danger` | `error` → `circle-exclamation-point` | Không làm được, cần sửa hoặc thử lại — lỗi tải một vùng, tổng kết lỗi form |

Chữ nội dung **luôn** `--core-alert-text` → `--core-color-text-default` ở mọi tông. Icon **luôn hiện**. Nút đóng chỉ khi nơi dùng cho đóng (`dismissible`).

🛑 **Màu nền không bao giờ là kênh duy nhất** — [`../DESIGN.md`](../DESIGN.md) §2: icon theo tông cộng **chữ nói được tông** trong nội dung ("Lỗi:", "Chưa áp dụng được: …").

## Kích thước

**Một kích thước duy nhất.**

| Khoản | Token |
| --- | --- |
| Đệm | Dọc `--core-space-inset-sm`, ngang `--core-space-inset-md` |
| Viền | `--core-border-width-default` liền, màu `--core-alert-border` → `--core-color-border-subtle` |
| Bo góc | `--core-radius-control` |
| Icon | `--core-size-icon-md`; căn theo **dòng đầu** của chữ |
| Chữ | `--core-typography-body-md-size`/`-weight`; tiêu đề `--core-typography-label-md-size`/`-weight`, màu `--core-alert-title` → `--core-color-text-strong` |
| Bề rộng tối thiểu của phần chữ trước khi nút xuống dòng | `--core-layout-item-min-sm` |

Bố cục ngang: icon — chữ — nút hành động — nút đóng. Dải luôn chiếm hết bề rộng vùng chứa.

## Trạng thái

| Trạng thái | Xử lý | Áp dụng |
| --- | --- | --- |
| `default` | Nền, viền, icon theo tông — bảng *Biến thể*; chữ `--core-alert-text`, **giữ ngắt dòng** của chuỗi (`white-space: pre-line`). Hành động là **nút** `Button` cỡ `sm` đặt ở khe `[coreAlertActions]` | Có |
| `hover` | **Không áp dụng cho alert.** Không tương tác. Hover thuộc nút đóng và nút hành động bên trong; alert đổi màu khi rê chuột là lời hứa bấm được mà nó không giữ | — |
| `focus-visible` | **Không áp dụng cho alert** — nó không nhận focus. Áp cho **phần tử bên trong**: nút hành động và nút đóng mang vòng focus của [`Button.md`](./Button.md) | — |
| `active` | **Không áp dụng.** Cùng lý do với `hover` | — |
| `disabled` | **Không áp dụng.** Một thông báo không "bị vô hiệu hoá": không còn đúng nữa thì gỡ nó đi, đừng làm nó mờ — một alert mờ vẫn chiếm chỗ mà không nói gì | — |
| `loading` | **Không áp dụng cho alert.** Nút hành động đang chờ máy chủ thì chính nút đó mang `loading` và `aria-busy` theo [`Button.md`](./Button.md); alert giữ nguyên | — |
| `error` | **Không áp dụng như một trạng thái hình thức.** Lỗi là **nội dung**: tông `danger` chính là cách nói "đang hỏng" | — |
| `empty` | Không có nội dung → **không vẽ gì**, kể cả khung rỗng: nơi dùng gỡ alert khỏi DOM bằng `@if`, không ẩn bằng CSS (ẩn thì vẫn chiếm chỗ, và có thể vẫn nằm trong cây accessibility). Vùng `[coreLiveRegion]` rỗng thì **không chiếm chỗ nhưng vẫn nằm trong cây accessibility** | Có — nơi dùng giữ |

**Alert không tự biến mất, và cái giá của điều đó:** nó ở lại vì điều kiện nó mô tả vẫn còn đúng. Cái giá thật là **alert cũ tích lại** — ba điều kiện thành ba alert xếp chồng, đẩy nội dung xuống dưới nếp gấp. Nơi gọi phải chủ động gỡ alert khi điều kiện hết đúng; không cơ chế nào trong component tự làm việc đó, và đó là điểm yếu đã biết (`Cần chốt` #1). Alert **không animate lúc xuất hiện**: thông báo lỗi phải thấy ngay — [`../DESIGN.md`](../DESIGN.md) §7.

## Token dùng

> 📖 Giá trị: [`../DESIGN.md`](../DESIGN.md) §12.3. Alert chưa có hàng ở §12.4 vì không có số đo cục bộ; tệp này chỉ gọi tên.

| Nhóm | Token |
| --- | --- |
| Nền theo tông | `--core-alert-bg-{info,success,warning,danger}` — mặc định `--core-color-bg-{info,success,warning,danger}-subtle` |
| Icon theo tông | `--core-alert-icon-{info,success,warning,danger}` — mặc định `--core-color-icon-{info,success,warning,danger}` |
| Chung | `--core-alert-border`, `--core-alert-text`, `--core-alert-title` — mặc định `--core-color-border-subtle`, `--core-color-text-default`, `--core-color-text-strong` |

Ngữ nghĩa đọc thẳng ([ADR-0133](../../adr/0133-css-component-doc-moi-token-ngu-nghia-khong-doc-nguyen-thuy-khong-doc-token-component-khac.md)): `--core-space-inset-sm`, `--core-space-inset-md`, `--core-space-gap-xs`, `--core-space-gap-sm`, `--core-size-icon-md`, `--core-layout-item-min-sm`, `--core-border-width-default`, `--core-radius-control`, `--core-typography-body-md-size`, `--core-typography-body-md-weight`, `--core-typography-label-md-size`, `--core-typography-label-md-weight`.

## Responsive

Component không có ngưỡng `$bp-*` riêng — bố cục thích ứng bằng `flex-wrap`.

| Điều kiện | Hành vi |
| --- | --- |
| Đủ chỗ | Icon, chữ, hành động, nút đóng trên một hàng; nút hành động nằm cuối hàng |
| Hẹp | Phần chữ giữ bề rộng tối thiểu `--core-layout-item-min-sm`; nút hành động **xuống dòng riêng** (`flex-wrap`) |
| Câu dài | Xuống dòng, **không cắt** bằng dấu ba chấm: "Đã nhập 128 chức danh từ “chuc-danh-19-10-2026.xlsx”" |

## Accessibility

| Khoản | Yêu cầu |
| --- | --- |
| Thẻ | `<div>` bao ngoài, **không tự đặt `role`**. Lý do: `role` đặt lên phần tử vừa chèn vào trang không được trình đọc màn hình đọc ổn định. Thông báo xuất hiện **sau** một thao tác phải nằm trong một vùng đọc-lên `[coreLiveRegion]` đã có sẵn trên trang |
| Vùng đọc-lên | Directive `[coreLiveRegion]` đặt lên phần tử cha luôn có trên trang: `polite` (mặc định) → `role="status"`; `assertive` → `role="alert"`, **chỉ cho lỗi cần chú ý ngay**. Rỗng thì `position: absolute` thay `display: none` để vẫn nằm trong cây accessibility. 🛑 Không khai thêm `aria-live` chồng lên `role` — một số trình đọc đọc hai lần |
| Alert có sẵn lúc tải trang | Lưu ý thường trực không cần vùng đọc-lên, nhưng cũng đừng trông chờ nó được đọc lên: nó nằm sớm trong thứ tự đọc, ngay trước vùng nó nói về |
| Icon | Trang trí, `aria-hidden`. Kênh **nghe** là chữ trong nội dung ("Lỗi:", "Chưa áp dụng được: …") — [`../Icons.md`](../Icons.md) §7 |
| Focus | Alert không tự lấy focus — không làm gián đoạn người đang thao tác. Người dùng đóng alert thì **nơi dùng đưa focus về chỗ hợp lý** (nút đã kích hoạt thao tác); để rơi về `<body>` là ném người dùng bàn phím về đầu trang |
| Bàn phím | `Tab` đi qua nút hành động rồi nút đóng; `Enter`/`Space` kích hoạt nút (native `<button>`) |
| Nút đóng | Nút chỉ-icon `decline` (hình `x`) dạng `coreIconButton`, `ghost`, cỡ `sm`; `aria-label` từ khoá `chung.thongBao.dong`. Chỉ có khi nơi dùng cho đóng |
| Thứ tự đọc | Alert đặt **ngay trước** vùng nội dung nó nói về trong DOM; không kéo từ cuối lên đầu bằng CSS |
| Tổng kết lỗi form | Là `Alert` tông `danger` mà **nội dung** chứa danh sách liên kết tới từng trường — không phải component riêng. Bấm liên kết phải **đặt focus** vào trường, không chỉ cuộn tới |
| Chữ | Tiêu đề, nội dung, nhãn nút đi qua i18n — [`../../wiki-core/fe/08-i18n.md`](../../wiki-core/fe/08-i18n.md) |

## API

Hai lớp cùng thư mục `shared/components/alert/`: `CoreAlert` (`core-alert`) và `CoreLiveRegion` (`[coreLiveRegion]`), cùng tệp `alert/src/alert.ts`. Kiểu `CoreAlertTone` xuất cùng.

### `core-alert`

| Tên | Chiều | Kiểu | Mặc định | Ghi chú |
| --- | --- | --- | --- | --- |
| `tone` | `input` | `'info' \| 'success' \| 'warning' \| 'danger'` | `'info'` | Quyết định nền **và** icon. Phản ánh ra `data-tone`. Mặc định `info` — hướng an toàn: quên khai thì ra lưu ý trung tính, không ra báo động đỏ |
| `title` | `input` | `string \| undefined` | không có | Tiêu đề một dòng in đậm, khi thông báo có nhiều câu. Tên `title` theo mã NXT (bản cũ của spec này gọi `heading`; đổi tên 2026-11-12). Không có thì nội dung gánh cả chữ nói tông |
| `dismissible` | `input` | `boolean` | `false` | Hiện nút "Đóng thông báo". Mặc định **không** đóng được: phần lớn alert mô tả điều kiện người dùng không tự gỡ được; nút đóng trên "Phiên đăng nhập đã hết hạn" chỉ cho phép giấu vấn đề |
| `dismissed` | `output` | `void` | — | Bấm nút đóng. Component **không tự gỡ mình** khỏi DOM: trạng thái "alert này còn hiện không" thuộc trang |
| (nội dung mặc định) | `<ng-content>` | văn bản, liên kết | — | Nội dung. Chiếu chứ không phải input chuỗi — thường chứa liên kết và chữ đậm |
| `[coreAlertActions]` | `<ng-content select>` | nút | — | Hành động, đặt cuối khối: "Hoàn tác", "Thử lại", "Xem chi tiết". Nút `size="sm"`; không quá 2 nút |

### `[coreLiveRegion]`

| Tên | Chiều | Kiểu | Mặc định | Ghi chú |
| --- | --- | --- | --- | --- |
| `coreLiveRegion` | `input` | `'polite' \| 'assertive' \| ''` | `'polite'` | `polite` hay chuỗi rỗng (viết trần `coreLiveRegion`) → `role="status"`; `assertive` → `role="alert"` |

CSS của vùng đọc-lên khi rỗng là lớp toàn cục `.core-live-region` ở `src/FE/src/styles/sinh-lop.css` — directive không mang stylesheet.

### Điểm mở rộng

Nội dung và hành động là **nội dung chiếu**; không có `ng-template` — không danh sách dữ liệu. Biểu tượng cố định theo tông, không input `icon` (một nghĩa một icon — [`../Icons.md`](../Icons.md) §2).

### Checklist API — [`../../wiki-core/fe/05-component-library.md`](../../wiki-core/fe/05-component-library.md) §6.1, luật F70

| # | Mục | Ở `Alert` |
| --- | --- | --- |
| 1 | Bốn quy ước | Có: `input()`/`output()` dạng hàm; không `input.required`; tên trung tính nghiệp vụ; không `ViewChild` |
| 2 | Điểm mở rộng | Có: nội dung và `[coreAlertActions]` qua `<ng-content>`. `ng-template`: không áp dụng |
| 3 | `ControlValueAccessor` | Không áp dụng — không phải control form |
| 4 | `input()`, `model()`, `output()` | Có: `input()` và một `output` `dismissed`; không `model()` — alert không giữ trạng thái hiện/ẩn, nơi dùng giữ |
| 5 | Chuỗi ghi đè qua khoá dịch | Có: nhãn nút đóng — khoá `chung.thongBao.dong` |
| 6 | Token tầng component | Có: nhóm `--core-alert-*` ở bảng *Token dùng* |
| 7 | Harness | Có — mục dưới |
| 8 | API công khai ổn định | Đổi tên hay kiểu một input, output, khe, hay bỏ khoá dịch là thay đổi phá vỡ: mục *Dự án phải làm gì* trong `CHANGELOG.md` ([`../../quy-uoc/repo-artifact.md`](../../quy-uoc/repo-artifact.md) §15.2). Đổi `severity` → `tone`, `size` bỏ, `role` tự đặt bỏ là thay đổi phá vỡ **đã nằm trong lượt này** |

### Khoá i18n

| Khoá | Câu | Dùng ở |
| --- | --- | --- |
| `chung.thongBao.dong` | Đóng thông báo | `aria-label` nút đóng khi `dismissible` |
| `chung.thongBao.loi` | Lỗi | Có sẵn — chữ nói tông `danger` mà màn đặt làm `title` (Screens `01`, `03`) |

Khoá mới thêm vào cả `vi.json` lẫn mọi ngôn ngữ khác của tầng `public/i18n/` cùng lượt dựng (luật F23).

### Harness

| Lớp | `hostSelector` | Thành viên |
| --- | --- | --- |
| `AlertHarness` | `core-alert` | (**không còn trong mã**) `with({ tone?, title? })`; `getTone()`, `getTitle()`, `getMessage()` (văn bản nội dung, giữ ngắt dòng), `getActions()` (các `ButtonHarness`), `isDismissible()`, `dismiss()` |

`LiveRegionDirective`: harness **không áp dụng** — directive không tương tác và không có thông tin để đọc ngoài `role`, mà spec nơi dùng kiểm thẳng bằng thuộc tính.

## Danh sách hành vi của bản cũ và phân loại

[ADR-0131](../../adr/0131-thay-primeng-bang-component-tu-so-huu-theo-nxt-design-go-primeng-trong-lo-dau-roi-thay-tai-cho-trong-shared-components.md) quyết định 17, [`../../wiki-core/fe/05-component-library.md`](../../wiki-core/fe/05-component-library.md) §11.2. Nguồn: spec `NoticeBanner` cũ, `notice-banner.component.spec.ts`, các màn dùng `app-notice-banner`, lưới giao diện.

Viết tắt tệp ca, đều dưới `src/FE/src/app/`: **[NB]** = `shared/components/notice-banner/notice-banner.component.spec.ts`; **[HTD]** = `platform/he-thong/don-vi/components/hop-tao-don-vi/hop-tao-don-vi.component.spec.ts`; **[HQD]** = `platform/he-thong/don-vi/components/hop-quan-tri-don-vi/hop-quan-tri-don-vi.component.spec.ts`; **[MT]** = `platform/quan-tri/phan-quyen/pages/ma-tran/ma-tran-phan-quyen.page.spec.ts`. Nơi dùng hôm nay: form tạo đơn vị và form tạo quản trị (cả hai là `core-drawer` — đối chiếu 2026-11-11, chuỗi `<core-alert tone="danger">` trong `hop-tao-don-vi.component.html` và `hop-quan-tri-don-vi.component.html`), hộp Khôi phục quản trị (vẫn là hộp thoại, cùng tệp `hop-quan-tri-don-vi`), hộp tạo/đặt lại mật khẩu người dùng, `banner-loi-hop`, trang chi tiết người dùng, danh sách vai trò, hồ sơ cá nhân, trang ma trận phân quyền, và — trong component khác — hộp xác nhận và hàng lỗi của bảng (cả hai thuộc lượt khác).

| # | Hành vi của bản cũ | Phân loại | Ca đang ghim |
| --- | --- | --- | --- |
| 1 | Bốn vai `info`/`success`/`warning`/`danger` mỗi vai một icon: `info-circle`, `check-circle`, `exclamation-triangle`, `times-circle` | **giữ.** `severity` → `tone`; icon theo tên API ổn định `information`, `sys-enter-2`, `alert`, `error` ([`../Icons.md`](../Icons.md)) | [NB] bốn ca `severity=… → lớp pi …, không có lớp trần và không nhân đôi tiền tố` — đổi phép đo từ lớp `pi pi-…` sang `core-icon` với `data-icon` theo `Icon.md`; bốn tên icon mong đợi đổi theo bảng ánh xạ |
| 2 | Icon trang trí; nhãn nằm ở nội dung nên icon vô hình với trình đọc màn hình | **giữ** | [NB] `icon là trang trí — nhãn nằm ở nội dung, nên nó vô hình với trình đọc màn hình` |
| 3 | Thân giữ ngắt dòng của chuỗi chiếu vào (`white-space: pre-line`) — khu lỗi form đặt mỗi mã một dòng | **giữ** | [NB] `thân banner giữ ngắt dòng của câu chiếu vào (white-space: pre-line)` |
| 4 | Tiêu đề (`title`) một dòng đậm; thân tách khỏi tiêu đề; banner chỉ có tiêu đề, thân rỗng vẫn hợp lệ | **giữ.** Tên input đổi `heading` → `title` theo mã NXT (2026-11-12); nội dung rỗng không vẽ thêm chữ | [MT] `lớp xuyên suốt (500) → tiêu đề vẫn có, KHÔNG thân (câu và traceId ở toast)` — đổi selector `.notice-banner__tieu-de`, `.notice-banner__than` sang phần tiêu đề và nội dung của alert |
| 5 | `role` tự đặt theo vai: `alert` cho `danger`, `status` cho ba vai còn lại | **bỏ có chủ đích.** NXT: alert không tự đặt `role` vì `role` trên phần tử vừa chèn không được đọc ổn định. Ý "lỗi xuất hiện sau thao tác được đọc lên" **giữ** nhưng chuyển thành **nơi dùng tự lo**: đặt `[coreLiveRegion]` quanh `@if` của alert — `assertive` cho `danger`, `polite` cho phần còn lại. Nơi dùng hôm nay: form tạo đơn vị và form tạo quản trị (cả hai là `core-drawer` — đối chiếu 2026-11-11, chuỗi `<core-alert tone="danger">` trong `hop-tao-don-vi.component.html` và `hop-quan-tri-don-vi.component.html`), hộp Khôi phục quản trị (vẫn là hộp thoại, cùng tệp `hop-quan-tri-don-vi`), hộp tạo/đặt lại mật khẩu người dùng, `banner-loi-hop`, danh sách vai trò, hồ sơ cá nhân, ma trận phân quyền (alert chèn sau thao tác) | *chưa có ca* ở mức nơi dùng đòi `role` trên banner — ca ở unit test của component mới và của `coreLiveRegion` |
| 6 | Hai cỡ `sm`/`md`; hộp thoại, thẻ, hàng bảng dùng `sm` | **bỏ có chủ đích.** NXT một kích thước; đệm đã nhỏ ở mật độ gọn. Nơi dùng bỏ `size="sm"`. Cái giá: alert trong hộp thoại cao hơn một chút | *chưa có ca* |
| 7 | Input `headingLevel` (`2`/`3`/`4`/`null`) khai nhưng template **luôn** vẽ `<strong>` | **bỏ có chủ đích.** Mã cũ chưa từng đọc nó; NXT không có. Alert là chữ in đậm, không phải heading của cấu trúc trang | *chưa có ca* |
| 8 | Hàng hành động: nút ghép vào ô chiếu mặc định, trong một `<div>` (xung đột đồng thời có nút "Thử lại" / "Tải lại") | **giữ.** `[coreAlertActions]` — nơi dùng đổi chỗ đặt nút ra khỏi ô mặc định | *chưa có ca* ghim cụ thể nút trong banner; ca nút hành động của từng hộp (ví dụ `bấm Thử lại → gọi lại GET…`) đổi cách tìm nút theo DOM mới |
| 9 | `dismissible`, `dismissed`, nút đóng, trả focus sau khi đóng (spec cũ; mã cũ chưa làm) | **giữ** — NXT có `dismissible` và `dismissed`; trả focus do nơi dùng | *chưa có ca* |
| 10 | Input `icon` ghi đè icon theo vai (spec cũ; mã cũ chưa làm) | **bỏ có chủ đích.** NXT không có; luật một nghĩa một icon | *chưa có ca* |
| 11 | Không có nội dung → không vẽ gì, gỡ khỏi DOM chứ không ẩn bằng CSS | **nơi dùng tự lo** — `@if` quanh alert; các nơi dùng hôm nay đã là `@if` | [HTD] `loiChung có câu → core-alert hiện câu đó; null → không có banner`; [HQD] `loiChung có câu → core-alert hiện câu đó` — hai ca đã đổi sang `core-alert` (đối chiếu 2026-11-11, tên ca tìm được trong hai tệp `.component.spec.ts` đã nêu ở dòng viết tắt; khung `core-drawer` của hai form có tệp ca riêng `hop-tao-don-vi.khung-drawer.spec.ts`, `hop-quan-tri-don-vi.khung.spec.ts` — không thuộc viết tắt [HTD]/[HQD]) |
| 12 | Không animate lúc xuất hiện; không tự biến mất; không tự gỡ mình | **giữ** | *chưa có ca* |
| 13 | Banner lỗi tổng kết form có liên kết nhảy tới trường, bấm thì đặt focus | **nơi dùng tự lo** — alert chỉ chiếu nội dung; hôm nay không nơi dùng nào có danh sách liên kết trường | *chưa có ca* |
| 14 | Lỗi tải của một khối: hàng lỗi của `Table` (`colspan`), `Card` ở `error` | **nơi dùng tự lo** — thuộc [`Table.md`](./Table.md) và [`Card.md`](./Card.md): hàng lỗi của bảng ghép `core-alert` tông `danger`; thẻ ở `state="error"` tự vẽ vùng lỗi của nó, không ghép alert | [MT] `lỗi thường (422) → hàng lỗi của Table: tiêu đề cố định + thân là câu dịch theo mã; không EmptyState`; `bấm Thử lại ở hàng lỗi → gọi lại GET ma trận`; các ca `lỗi lưu`: `400 VALIDATION.FAILED kèm fieldErrors[…] → banner hiện câu của MÃ CON…`, `422 không kèm fieldErrors … → banner hiện câu của mã gốc như cũ` — đổi phép đo `.notice-banner--danger .notice-banner__than` sang phần nội dung của `core-alert[data-tone="danger"]`, giữ nguyên chuỗi mong đợi |

**Lưu ý hàng 5:** ca ma trận [MT] đếm `đúng một banner lỗi lưu` — vẫn đúng với `core-alert`. Việc thêm `[coreLiveRegion]` quanh alert không đổi số alert.

Việc cho `test-engineer` ở lượt thay: đổi phép đo hàng 1, 4, 11, 14 theo DOM mới; viết ca cho hàng 5 (vùng đọc-lên của hộp lỗi) khi có nơi dùng chuyển sang.

## Ngoại lệ so với nguồn hình thức

Chuẩn đo là hàng bảng dịch của [`../DESIGN.md`](../DESIGN.md) §1.2, không là bản xem trước.

| # | Chỗ | Nguồn hình thức | CoreAndSkill | Lý do | Vì sao |
| --- | --- | --- | --- | --- | --- |
| 1 | Alert chèn vào luồng | Hàng 22 bảng dịch (luật web LW7): trạng thái của component không đổi vị trí component liền kề | Alert nằm trong luồng, nên khi xuất hiện nó đẩy phần bên dưới | `tro-nang` | Alert phải ở ngay trước vùng nó nói về và không che nội dung; đặt nổi sẽ che chữ khi phóng to (SC 1.4.10); trong luồng thì thứ tự đọc của trình đọc màn hình tự nhiên. Người dùng duyệt 2026-11-16 |

Hàng 11 (kênh thứ hai ngoài màu: icon luôn hiện, chữ nói được tông), 65, 67 (cảnh báo không đi `Popover`; hàng 67 nay cho `Toast` mang cả lỗi, cảnh báo thường — ngoại lệ ở `Toast.md`) của bảng dịch spec này đã theo. Tông `info` suy ra từ màu chủ đạo là điểm va chờ người dùng ở hàng 12 — [`../DESIGN.md`](../DESIGN.md) §10 câu 5; `FormField` bỏ viền `info` thì dải này giữ nguyên, hiện trạng giữ tới khi người dùng chốt. Tiêu đề và vùng đọc-lên `[coreLiveRegion]` là chức năng của component, không phải chỗ khác trang nguồn.

## Ổn định bố cục, hiệu năng

- **Bố cục:** alert không tự hiện hay ẩn theo trạng thái nào của component khác; nhưng chèn vào luồng thì đẩy nội dung phía dưới — ngoại lệ #1, người dùng đã duyệt. Alert có sẵn lúc tải trang không gây dịch. Vùng `[coreLiveRegion]` rỗng không chiếm chỗ.
- **Hiệu năng:** [ADR-0146](../../adr/0146-ngan-sach-hieu-nang-fe-co-trang-toi-da-100-dom-luoi-3000-do-cpu-4x-tren-may-dev-cam-backdrop-filter-bong-hai-lop.md) — không `backdrop-filter`, không bóng, không chuyển động.

## Do / Don't

- ✅ Nói việc đã xảy ra bằng thì quá khứ và con số: "Đã xoá 3 chức danh." — không "Thao tác thành công".
- ✅ Lỗi nói cách sửa: "Chưa áp dụng được: bước 3 cần chọn người duyệt."
- ✅ Nút hành động là động từ: "Hoàn tác", "Thử lại". Không quá 2 nút.
- ✅ Đặt alert xuất hiện **sau** thao tác trong một `[coreLiveRegion]` đã có sẵn; `assertive` chỉ cho lỗi cần chú ý ngay.
- ✅ Luôn có icon theo tông **và** chữ nói được tông.
- ✅ Gỡ alert khỏi DOM khi điều kiện hết đúng; trả focus về chỗ hợp lý khi đóng.
- ❌ Không dùng alert cho lỗi của một ô nhập.
- ❌ Không tô cả đoạn văn bằng màu tông.
- ❌ Không khai `aria-live` chồng lên `role`.
- ❌ Không cho alert tự biến mất theo giờ — đó là `Toast`.
- ❌ Không ẩn alert bằng CSS thay vì gỡ khỏi DOM.
- ❌ Không nhét hơn hai hành động hay một biểu mẫu vào alert.

## Cần chốt

| # | Câu hỏi | Ai trả lời được |
| --- | --- | --- |
| 1 | Nhiều alert cùng lúc trên một trang xếp thế nào, có trần số lượng không? Ba alert chồng đẩy nội dung xuống dưới nếp gấp; gom lại thì mất vị trí "ngay trước vùng liên quan". Câu hỏi này đã có từ spec cũ | Dự án đầu tiên gặp ca nhiều điều kiện cùng lúc |
| 2 | Alert trong hộp thoại ([`Dialog.md`](./Dialog.md)) và trong hàng lỗi của [`Table.md`](./Table.md): vùng đọc-lên đặt ở đâu? Hộp thoại mở ra rồi lỗi mới đến nên vùng phải có từ lúc hộp mở; hai spec đó do lượt khác giữ, cần một dòng nói alert của chúng nằm trong `[coreLiveRegion]` nào | `design-expert`, lượt `dialog`, `table` |
| 3 | Có thêm vùng đọc-lên dùng chung ở khung ứng dụng cho mọi thông báo kết quả không, thay vì mỗi màn tự đặt `coreLiveRegion`? NXT để từng nơi tự đặt | `architect`, khi viết `app-shell` ở pha 4 |
| 4 | **Đã trả lời 2026-11-16 (người dùng):** giữ alert trong luồng, duyệt ngoại lệ #1 (`tro-nang`) — thứ tự đọc tự nhiên của trình đọc màn hình | Đã trả lời |
| 5 | **Đã trả lời 2026-11-16 (người dùng):** bo góc alert `--core-radius-control` | Đã trả lời |

## Lịch sử quyết định

| Ngày | Giá trị cũ → giá trị mới | Vì sao |
| --- | --- | --- |
| 2026-11-11 | Hình theo NXT — nền nhạt theo tông, viền chung `--core-alert-border`, bo `--core-radius-container`, icon Tabler, nút hành động → hình `sap.m.MessageStrip`: nền và viền theo loại, bo theo tham số Horizon của popover, icon SAP-icons, hành động là liên kết | Fiori Horizon (lô 0b) |
| 2026-11-11 | Lỗi, cảnh báo ở lại trong trang có khi đi bằng toast lỗi không tự tắt → đi bằng `Alert` | Người dùng duyệt Q3 — ADR-0141 quyết định 40 |
| 2026-11-11 | Bảng *Độ lệch so với NXT* → bảng *Ngoại lệ so với Fiori* | Thứ bậc Fiori → NXT |
| 2026-11-12 | Input `heading` → `title` (theo mã sinh NXT); bảng *có thật hôm nay* theo `alert/src/alert.ts`; harness không còn | Mã đã về (lô 2); phiên chính chốt theo uỷ quyền 2026-11-12 — nơi dùng đã truyền `[title]` |
| 2026-11-13 | Hình `sap.m.MessageStrip` (viền theo loại, icon SAP-icons, hành động là liên kết), ba ngoại lệ (tiêu đề, vùng đọc-lên, phông) → nền nhạt `--core-color-bg-*-subtle`, viền `--core-color-border-subtle`, icon Lucide, hành động là nút `sm`; dòng *Mốc nguồn* thay *Nguồn gốc*, *Mốc Fiori*; một ngoại lệ đề xuất (chèn vào luồng) | ADR-0143 — nguồn hình thức mới; spec cũ tự mâu thuẫn "liên kết" và "nút" |
| 2026-11-16 | Bo `--core-radius-container` → `--core-radius-control`; ngoại lệ #1 (chèn vào luồng) chờ duyệt → đã duyệt | Người dùng chốt `Cần chốt` 4, 5 |
| 2026-11-16 | Dòng *Mốc nguồn* "tự dựng" → trỏ HIG `feedback` (suy diễn); chuẩn của bảng ngoại lệ: bản xem trước → bảng dịch HIG → web; ngoại lệ #1 giữ, ghi nguồn là hàng 22 | ADR-0153 quyết định 11, 12 |
| 2026-11-18 | Lỗi của một thao tác vừa bấm → hộp thông báo; "lỗi khiến không lưu được phải là `Alert`, không phải `Toast`" → lỗi, cảnh báo **thường** của thao tác mà màn không tự hiện tại chỗ đi toast đỏ, vàng; màn cần lỗi ở lại thì tự hiện bằng `Alert` và không thêm toast; lỗi nặng vẫn hộp | Người dùng chốt 2026-11-18 (quyết định 3); định nghĩa ở [`fe-api-client.md`](../../quy-uoc/fe-api-client.md) §2.2, đoạn *Kênh hiện lỗi*; [ADR-0163](../../adr/0163-toast-goc-phai-duoi-bon-tone-moi-toast-tu-tat-loi-thuong-ve-toast-loi-nang-giu-hop-thong-bao-hop-theo-tone-o-chua-luu-la-cham-tron.md) |
