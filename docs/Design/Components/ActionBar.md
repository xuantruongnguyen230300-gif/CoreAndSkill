---
kind: luat
scope: core
verified: chua-doi-chieu
---

# ActionBar

🚧 **ĐÃ CHỐT — ĐANG THI CÔNG.** Mã `ActionBar` — `core-action-bar`, `core-message-list`, `coreFocusMessageTarget` — đã về ở `src/FE/src/app/shared/components/action-bar/`; không thay component cũ nào ([ADR-0131](../../adr/0131-thay-primeng-bang-component-tu-so-huu-theo-nxt-design-go-primeng-trong-lo-dau-roi-thay-tai-cho-trong-shared-components.md) quyết định 10). Hình thức viết lại ngày 2026-11-13 theo [ADR-0143](../../adr/0143-nguon-hinh-thuc-ios-don-gian-tu-dung-tren-token-va-cdk-bo-fiori-nxt-ha-co-tep-sinh-go-cong-cu-chep-mat-do-gon-menu-thu-hep.md) và bảng token của [`../DESIGN.md`](../DESIGN.md). Thanh là chân của một **trang** sửa hay tạo: nút dồn **phải**, nút chính **ngoài cùng bên phải**, "Huỷ" ngay trước nó — cùng thứ tự với chân [`Dialog.md`](./Dialog.md) (ADR-0143 quyết định 7; người dùng duyệt 2026-11-16). Form tạo, sửa dài chuyển từ ngăn kéo sang trang riêng dùng thanh này. Danh sách thông báo của form, bấm tin nhảy tới trường, giữ nguyên. Chưa có người mở tệp này ra đối chiếu trọn với mã nên `verified:` giữ `chua-doi-chieu`.

Đọc mã 2026-11-13, chỉ bằng đọc mã (không chạy ứng dụng). Neo bằng chuỗi tìm được trong tệp; đường dẫn tính từ `src/FE/src/app/shared/components/action-bar/`.

| Mục trong spec | Có thật hôm nay (đọc mã 2026-11-13) | Sẽ thành (— là khớp spec) |
| --- | --- | --- |
| Lớp, selector | `src/action-bar.ts`, chuỗi `selector: 'core-action-bar',`, chuỗi `export class CoreActionBar`, chuỗi `readonly messageSelect = output<CoreMessage>();` (của thanh); `src/message-list.ts`, chuỗi `selector: 'core-message-list',`, chuỗi `export class CoreMessageList`, chuỗi `readonly select = output<CoreMessage>();` (của danh sách) | — |
| Hàm đưa focus tới trường | `src/action-bar.ts`, chuỗi `export function coreFocusMessageTarget(` | — |
| Landmark, tên | `src/action-bar.ts`, chuỗi `role: 'region'`, chuỗi `readonly label = input('Thanh thao tác');` — mặc định là **chữ trần**, không qua khoá | Mặc định `null` đọc khoá `chung.thanhThaoTac.nhan` |
| Nút thông báo | `src/action-bar.ts`, chuỗi `[corePopoverTriggerFor]="list"`, chuỗi `corePopoverPosition="top"` | — |
| Mở, đóng danh sách | `src/action-bar.ts`, chuỗi `openMessages() {`, chuỗi `closeMessages() {` — không có `model` `messagesOpen` | — (spec theo mã) |
| Chữ qua `labels` | `src/action-bar.ts`, chuỗi `readonly labels = input<Partial<CoreMessageLabels>>({});`; khoá có ở `src/FE/public/i18n/vi.json`, chuỗi `"thanhThaoTac": {` | Chữ đọc thẳng từ khoá dịch, bỏ input `labels` |
| Vùng đầu ẩn khi không có thông báo | `src/action-bar.ts`, chuỗi `<div class="core-action-bar__start" [hidden]="!messages().length">` — không phần tử flex rỗng chiếm khe | — |
| Icon theo loại | `src/action-bar.ts`, chuỗi `const ICONS = { error: 'error', warning: 'alert', info: 'information', success: 'sys-enter-2' } as const;` | — |
| `scroll-padding` của vùng cuộn | `src/action-bar.css`, chuỗi `scroll-padding-block-end: calc(` | Chiều cao thanh chưa có token — `Cần chốt` #3 |
| Chữ danh sách theo token mới | `src/action-bar.css`, chuỗi `font: var(--core-typography-body-sm);` — token cả chuỗi `font` đã gỡ ([`../DESIGN.md`](../DESIGN.md) §12.5) | Đọc `-size`, `-weight`, `--core-typography-leading` |
| Thứ tự nút | `src/action-bar.ts`, chuỗi `primary last`; nơi dùng chưa đối chiếu — `src/FE/src/app/platform/quan-tri/phan-quyen/pages/ma-tran/ma-tran-phan-quyen.page.html`, chuỗi `<core-action-bar>` | Đối chiếu khi mở spec màn `12` ra sửa |
| Style, harness | `src/action-bar.css`, chuỗi `@layer core.components`; **không có** harness — `grep -rln ActionBarHarness src/FE/src/app` không in tệp nào | `test-engineer` quyết cần harness hay không |
| Nơi dùng | `src/FE/src/app/platform/quan-tri/phan-quyen/pages/ma-tran/ma-tran-phan-quyen.page.html`, chuỗi `<core-action-bar>` — chỉ vẽ khi `coQuyenGhi()` | — |

**Nền:** tự dựng, ghép từ [`Popover.md`](./Popover.md) (danh sách thông báo), [`Button.md`](./Button.md), [`Icon.md`](./Icon.md) và [`Tooltip.md`](./Tooltip.md). Không có hành vi "khó" của [`../COMPONENTS.md`](../COMPONENTS.md) §4 ở chính thanh: dính đáy bằng `position: sticky`, chia hàng bằng flex; phần lớp nổi nằm trong `Popover`. Thư mục `src/FE/src/app/shared/components/action-bar/`; hai component cùng thư mục — `core-action-bar` và `core-message-list` — vì danh sách dùng riêng được.

**Mốc nguồn:** HIG không có trang tương ứng — suy diễn từ `toolbars`, `windows` (đọc 2026-11-16); giá trị: tự dựng; token: nhóm `--core-action-bar-*`.

---

## Mục đích

Giữ hành động kết thúc của một trang sửa hay tạo luôn nhìn thấy dù cuộn tới đâu, và cho người dùng thấy ngay có bao nhiêu thông báo của form, ở đâu, để nhảy tới đúng trường cần sửa.

## Khi nào dùng / khi nào KHÔNG dùng

| Dùng | Không dùng |
| --- | --- |
| **Trang** (không phải hộp thoại) ở chế độ sửa hay tạo, có hành động kết thúc cho cả trang: hồ sơ cá nhân, form nhiều phần | 🛑 Trang chỉ xem → không hiện thanh; hành động của đối tượng (Sửa, Xoá, ⋯) nằm trên [`PageHeader.md`](./PageHeader.md) |
| Form dài mà nút Lưu phải còn nhìn thấy khi tiêu đề trang đã cuộn mất | 🛑 Form trong [`Dialog.md`](./Dialog.md) → chân của hộp thoại |
| Lưu thất bại hay còn lỗi: danh sách thông báo mở lên, bấm một tin là tới trường | 🛑 Hành động chỉ tác động một bảng hay một khối → thanh công cụ của khối đó |
| | 🛑 Thao tác hàng loạt trên hàng đã chọn → chế độ chọn của thanh công cụ lưới ([`Toolbar.md`](./Toolbar.md)) |
| | 🛑 Báo thành công → [`Toast.md`](./Toast.md); lỗi thường không gắn trường khi trang hết chỗ → toast đỏ của [`Toast.md`](./Toast.md), lỗi nặng → hộp thông báo của [`Dialog.md`](./Dialog.md) |

**Thanh đứng cuối trang.** Đặt nó là phần tử cuối cùng của vùng cuộn: `position: sticky` dính đáy vùng cuộn gần nhất. Trong vùng flex cột, thanh tự xuống đáy khi nội dung ngắn.

## Biến thể

Không có biến thể thanh. Màu **nút thông báo** theo loại nặng nhất trong `messages`:

| Loại nặng nhất | Icon (Lucide) | Nền · chữ · viền | Số trên nút |
| --- | --- | --- | --- |
| `error` | `error` (`circle-exclamation-point`) | `--core-action-bar-message-error-bg` · `-text` · `-border` | Số lỗi |
| `warning` | `alert` (`triangle-exclamation-point`) | `--core-action-bar-message-warning-bg` · `-text` · `-border` | Số cảnh báo |
| `info` | `information` (`info`) | `--core-action-bar-message-info-bg` · `-text` · `-border` | Số thông tin |
| `success` | `sys-enter-2` (`circle-check`) | `--core-action-bar-message-success-bg` · `-text` · `-border` | Số thành công |

Thứ tự nặng nhẹ: lỗi → cảnh báo → thông tin → thành công. Tên icon và ánh xạ sang Lucide: [`../Icons.md`](../Icons.md).

## Kích thước

Không có ba cỡ riêng của thanh. Chiều cao tối thiểu của thanh = chiều cao nút `--core-size-control-md` cộng hai lần `--core-space-inset-sm` cộng một lần `--core-border-width-default`; nút bên trong dùng cỡ của [`Button.md`](./Button.md). Chiều cao đó cũng là `scroll-padding-block-end` đặt cho vùng cuộn chứa thanh, để control đang focus không bị thanh che (WCAG 2.4.11).

## Trạng thái

Bảng cho **thanh**; các trạng thái của nút thông báo và nút hành động do [`Button.md`](./Button.md) quyết.

| Trạng thái | Xử lý | Áp dụng |
| --- | --- | --- |
| `default` | Thanh dính đáy: nền `--core-action-bar-bg`, viền trên `--core-action-bar-border` rộng `--core-border-width-default`, lớp `--core-z-sticky`, không bóng. Nhóm trái: nút thông báo. Nhóm phải: chữ trạng thái `--core-action-bar-status-text` kiểu `--core-typography-body-sm-size`/`-weight`, rồi các nút, **nút chính ngoài cùng bên phải** | Có |
| `hover` | **Không áp dụng cho thanh.** Hover của từng nút do `Button`; hover của mục danh sách đổi nền `--core-action-bar-item-bg-hover` mượt hai chiều theo hàng *Mục danh sách* của [`../DESIGN.md`](../DESIGN.md) §7 (vai `item-hover`, LW15; người dùng chốt 2026-11-26, [ADR-0173](../../adr/0173-nhanh-du-an-chuyen-dong-muc-ro-tran-350-ms-chieu-ra-theo-duong-dong-cua-cdk-chuyen-trang-view-transitions-goc-do-tren-gpu-vuot-ngan-sach-thi-giam-dung-cho.md), chỉ trên nhánh dự án; 🚧 mã chưa đổi), bọc trong `(hover: hover)`. Nút thông báo khi hover **không đổi nền** (nền mang mức nặng nhẹ) mà vẽ viền dày gấp đôi | Có, ở nút thông báo và mục danh sách |
| `focus-visible` | Theo nút và theo mục danh sách: bóng `--core-focus-ring-width` màu `--core-focus-ring-color` như [`Button.md`](./Button.md); mục danh sách vẽ vòng **vào trong** để không bị panel cắt. Thanh không tự nhận focus | Có |
| `active` | **Không áp dụng cho thanh.** Nút tự có trạng thái nhấn | — |
| `disabled` | **Không áp dụng cho thanh.** Nơi dùng khoá từng nút kèm lý do (`aria-disabled` cộng [`Tooltip.md`](./Tooltip.md)); không có cờ khoá cả thanh | — |
| `loading` | **Không áp dụng cho thanh.** Nơi dùng đặt `loading` cho nút Lưu; thanh không tự khoá | — |
| `error` | Có tin loại `error` thì nút thông báo màu lỗi kèm số lỗi; mỗi tin trong danh sách mang icon `--core-action-bar-item-icon-error`. Màu không đứng một mình: có icon riêng theo loại, chữ ở nhãn nhóm, và chữ trong tên truy cập của nút | Có |
| `empty` | `messages` rỗng: **không có nút thông báo**, không có panel, vùng đầu không chiếm chỗ (kể cả khe `gap` khi nhóm nút xuống dòng — *Responsive*); thanh chỉ còn nhóm hành động. Một thanh không có nút nào là lỗi ở nơi dùng — không hiện thanh | Có |

## Token dùng

Tầng component `--core-action-bar-*` đọc kèm mặc định ngữ nghĩa ([`../DESIGN.md`](../DESIGN.md) §6.5); không có số đo cục bộ nào cần hàng ở §12.4:

| Nhóm | Token (mặc định) |
| --- | --- |
| Thanh | `--core-action-bar-bg` (`--core-color-bg-surface`) · `-border` (`--core-color-border-default`) · `-status-text` (`--core-color-text-subtle`) |
| Nút thông báo, bốn loại | `--core-action-bar-message-{error,warning,info,success}-{bg,text,border}` — mặc định `--core-color-bg-{danger,warning,info,success}-subtle`, `--core-color-text-{…}`, `--core-color-border-{…}` |
| Danh sách | `--core-action-bar-item-text` (`--core-color-text-default`) · `-item-description` (`--core-color-text-subtle`) · `-item-bg-hover` (`--core-color-bg-surface-hover`) · `-item-icon-{error,warning,info,success}` (`--core-color-icon-{danger,warning,info,success}`) |

Ngữ nghĩa dùng thẳng:

| Nhóm | Token |
| --- | --- |
| Khoảng cách | `--core-space-inset-{xs,sm,lg}`, `--core-space-gap-{xs,sm,md}` |
| Kích thước, bố cục | `--core-size-control-md`, `--core-size-icon-sm` (đặt `--core-icon-size` trên mục danh sách), `--core-layout-item-min-sm` (bề rộng tối thiểu danh sách) |
| Chữ | `--core-typography-{label-sm,body-sm,body-md}-{size,weight}`, `--core-typography-leading` |
| Viền, góc | `--core-border-width-default`, `--core-radius-control` |
| Lớp | `--core-z-sticky` |
| Focus | `--core-focus-ring-width`, `--core-focus-ring-color` |

Chiều cao thanh là một phép tính trên ba token ngữ nghĩa, không phải một token riêng — `Cần chốt` #3.

## Responsive

| Ngưỡng | Hành vi |
| --- | --- |
| Rộng | Một hàng: nút thông báo bên trái; chữ trạng thái và nhóm nút dồn bên phải |
| Hẹp | Nhóm nút **xuống dòng**, vẫn căn phải; nút thông báo và chữ trạng thái ở hàng đầu |
| Hẹp, `messages` rỗng | Vùng đầu (nhóm nút thông báo) **không được vẽ** — thuộc tính `hidden`, vẫn ở DOM. Nhóm nút xuống dòng nằm ngay dưới đệm trên của thanh: **không** thừa khe `--core-space-gap-sm` phía trên nút đầu (một vùng rỗng chiếm một dòng flex thì `gap` hàng vẫn cộng vào) |
| Chữ trạng thái dài | Xuống dòng, không cắt |
| Tiêu đề tin dài | Xuống dòng trong danh sách (khuyến nghị tối đa khoảng 140 ký tự mỗi câu) |
| Nội dung trang ngắn | Trong vùng flex cột, thanh tự xuống đáy bằng lề trên tự động; không nổi giữa trang |
| Nút giãn hết bề rộng ở màn rất hẹp | **`ActionBar` không làm — màn tự lo.** Nút xuống dòng, căn phải, giữ bề rộng theo nội dung. Nút là nội dung chiếu vào, thuộc template của nơi dùng; đóng gói mặc định không cho thanh định kiểu chúng (`ViewEncapsulation.None` hay `::ng-deep` chỉ để việc này là trái F55), và [`Button.md`](./Button.md) *Responsive* đã giao bề rộng 100% cho nơi đặt nút. Màn cần giãn (hai nút thanh chân của trang chi tiết vai trò dưới `$bp-xs` — [Screens/11](../Screens/11-vai-tro.md) mục *Chi tiết vai trò*) khai ở spec màn và đặt kiểu cho nút trong SCSS của chính màn |

Tràn hành động vào menu "⋯" khi hết chỗ chưa làm — `Cần chốt` #1.

## Accessibility

| Khoản | Yêu cầu |
| --- | --- |
| Thanh | `role="region"`, tên từ `label` (mặc định từ khoá `chung.thanhThaoTac.nhan`); trang có nhiều thanh thì mỗi thanh một tên riêng. Một landmark để nhảy tới nhanh |
| Nút thông báo | Là `coreButton` gốc. Tên truy cập chứa số đang hiện — "Thông báo: 2 lỗi, 1 cảnh báo" (WCAG 2.5.3 *Label in Name*); chú thích [`Tooltip.md`](./Tooltip.md) cùng nội dung; icon `aria-hidden`; `aria-haspopup="dialog"`, `aria-expanded` do [`Popover.md`](./Popover.md) |
| Danh sách | Mỗi nhóm là `ul` có tên "Lỗi (2)" (`aria-labelledby` trỏ dòng nhãn nhóm); mỗi mục có tiền tố chữ ẩn "Lỗi:" để khi Tab qua vẫn biết loại; icon trang trí |
| Mục có `target` | `button`: icon loại, tiêu đề (gạch chân), mô tả; bấm thì đóng panel, phát `messageSelect`, rồi cuộn tới và focus trường |
| Mục không `target` | Chữ thường, không nhận focus: tin không gắn trường, ví dụ lỗi máy chủ |
| Màu không đứng một mình | Mỗi loại có icon riêng và có chữ — [`../DESIGN.md`](../DESIGN.md) §2.7 |
| Thanh dính che control đang focus | Thanh đặt `scroll-padding-block-end` cho vùng cuộn chứa nó (`html` hoặc vùng nội dung của khung ứng dụng) bằng chiều cao thanh (WCAG 2.4.11) |
| Đưa focus tới trường | `coreFocusMessageTarget(target)`: tìm phần tử (theo `id` hay chính nó), cuộn vào giữa, focus phần tử đó — hoặc control focus được đầu tiên bên trong — rồi trả `true`; không tìm thấy thì `false`. Chạy **sau lần vẽ kế tiếp** để trang kịp mở phần hay tab chứa trường |
| Chữ | Mọi chuỗi qua i18n — khoá ở mục *Khoá i18n* |

### Bản đồ phím

Không có mẫu APG riêng cho thanh; nút thông báo theo mẫu dialog không modal của [`Popover.md`](./Popover.md), danh sách theo ngữ nghĩa danh sách.

| Phím | Hành vi |
| --- | --- |
| `Tab` / `Shift+Tab` | Qua nút thông báo rồi các nút hành động; thứ tự DOM trùng thứ tự nhìn |
| `Enter` / `Space` trên nút thông báo | Mở danh sách, focus vào mục đầu |
| `Tab` trong danh sách | Qua từng mục có `target`, vòng trong panel |
| `Enter` / `Space` trên một mục | Đóng panel, phát `messageSelect`, cuộn tới và focus trường |
| `Esc` | Đóng danh sách, focus về nút thông báo |
| Gọi `openMessages()` sau khi Lưu còn lỗi | Danh sách mở, focus mục đầu, trình đọc màn hình đọc "Thông báo (N)" |

## API

Tên theo [`../../quy-uoc/fe-ui-conventions.md`](../../quy-uoc/fe-ui-conventions.md) §1.5: `CoreActionBar` (`core-action-bar`), `CoreMessageList` (`core-message-list`), điểm chiếu `[coreActionBarStatus]`, hàm `coreFocusMessageTarget`. Kiểu xuất cùng thư mục: `CoreMessageType` = `'error' \| 'warning' \| 'info' \| 'success'`; `CoreMessage` gồm `id: string`, `type: CoreMessageType`, `title: string` (câu ngắn nêu việc cần làm, **giống hệt** câu lỗi dưới trường), `description?: string` (vị trí hay cách sửa: "Hợp đồng · Ngày kết thúc"), `target?: string \| HTMLElement` (trường cần sửa — `id` phần tử hay chính phần tử; không có thì tin là chữ thường).

| # | Mục | Có / không áp dụng | Tên input, output, slot, khoá dịch, token hoặc lý do |
| --- | --- | --- | --- |
| 1 | Bốn quy ước | Có | `input()` dạng hàm; `input.required` chỉ cho `messages` của danh sách; tên trung tính nghiệp vụ; không `ViewChild` để với vào bên trong |
| 2 | Điểm mở rộng bằng content projection | Có | Nút hành động qua nội dung mặc định, trạng thái qua `[coreActionBarStatus]`. `ng-template`: không áp dụng — không có danh sách dữ liệu tuỳ biến |
| 3 | `ControlValueAccessor` | Không áp dụng | Không phải control nhập liệu |
| 4 | `input()`, `model()`, `output()` | Có | `output` cho `messageSelect` (ở `core-action-bar`) và `select` (ở `core-message-list`); còn lại `input()`; không `model()` — mở, đóng danh sách bằng phương thức |
| 5 | Chuỗi ghi đè qua khoá dịch | Có | Nhóm `chung.thanhThaoTac` — mục *Khoá i18n* |
| 6 | Token tầng component | Có | Nhóm `--core-action-bar-*` — mục *Token dùng* |
| 7 | Harness | Có ở spec; chưa có ở mã | `ActionBarHarness`, `MessageListHarness` — mục *Harness* |
| 8 | API công khai ổn định | Có | Đổi tên hay kiểu của input, output, khoá dịch là thay đổi phá vỡ: mục *Dự án phải làm gì* trong `CHANGELOG.md` ([`../../quy-uoc/repo-artifact.md`](../../quy-uoc/repo-artifact.md) §15.2) |

### `core-action-bar`

| Tên | Chiều | Kiểu | Mặc định | Ghi chú |
| --- | --- | --- | --- | --- |
| `messages` | `input` | `readonly CoreMessage[]` | `[]` | Thông báo của form; rỗng thì không có nút thông báo |
| `label` | `input` | `string \| null` | `null` | Tên của landmark; `null` thì lấy khoá `chung.thanhThaoTac.nhan`. Đặt riêng khi trang có nhiều thanh |
| `openMessages()` | method | `() => void` | — | Mở danh sách thông báo. Gọi ngay sau khi gán `messages` thì mở **sau lần vẽ kế tiếp**, khi nút và danh sách đã dựng xong |
| `closeMessages()` | method | `() => void` | — | Đóng danh sách thông báo |
| `messageSelect` | `output` | `CoreMessage` | — | Người dùng chọn một tin: nơi dùng mở phần hay tab chứa trường nếu cần; thanh focus vào `target` sau lần vẽ kế tiếp |
| (nội dung mặc định) | `<ng-content>` | các nút | — | Hành động kết thúc; thứ tự: phụ → "Huỷ" → chính cuối |
| `[coreActionBarStatus]` | `<ng-content>` | chữ | — | Trạng thái lưu: "Có thay đổi chưa lưu", "Đã lưu nháp lúc 10:24" |

### `core-message-list` — dùng trong panel của thanh, dùng riêng được

| Tên | Chiều | Kiểu | Mặc định | Ghi chú |
| --- | --- | --- | --- | --- |
| `messages` | `input.required` | `readonly CoreMessage[]` | — | Nhóm theo loại, thứ tự lỗi → cảnh báo → thông tin → thành công; nhóm rỗng không hiện |
| `select` | `output` | `CoreMessage` | — | Bấm một mục có `target` |

Mặc định ở hướng an toàn: `messages` rỗng — quên khai thì ra thanh không nút thông báo, không phải thanh báo lỗi giả.

### Điểm mở rộng

- **Hành động và trạng thái:** hai `<ng-content>` ở bảng trên. Nút nào, thứ tự nào là việc của nơi dùng; thanh không biết "Lưu" nghĩa là gì.
- **Chuỗi:** khoá dịch ở mục dưới. Dự án ghi đè bằng khai lại đúng khoá ở tầng dự án.
- **Hình thức:** token tầng component ở bảng `Token dùng`.
- **Nội dung mục danh sách:** không có `ng-template`; một mục luôn có icon loại, tiêu đề, mô tả tuỳ chọn.

### Khoá i18n

Mọi khoá dưới `chung.thanhThaoTac`. Tên `{{…}}` là tham số.

| Khoá | Câu | Dùng ở |
| --- | --- | --- |
| `chung.thanhThaoTac.nhan` | Thanh thao tác | Tên landmark khi không truyền `label` |
| `chung.thanhThaoTac.tieuDeCoSo` | Thông báo ({{tong}}) | Tiêu đề panel; `tong` là số tin |
| `chung.thanhThaoTac.tomTat` | Thông báo: {{chiTiet}} | Tên truy cập và chú thích của nút; `chiTiet` là các cụm bên dưới nối bằng dấu phẩy, bỏ cụm số 0 |
| `chung.thanhThaoTac.dem.loi` · `.canhBao` · `.thongTin` · `.thanhCong` | {{so}} lỗi · {{so}} cảnh báo · {{so}} thông tin · {{so}} thành công | Các cụm của `tomTat`. Ngôn ngữ có số nhiều khai lại cả bốn khoá |
| `chung.thanhThaoTac.loai.loi` · `.canhBao` · `.thongTin` · `.thanhCong` | Lỗi · Cảnh báo · Thông tin · Thành công | Nhãn nhóm và tiền tố ẩn của mục |
| `chung.thanhThaoTac.nhomCoSo` | {{loai}} ({{so}}) | Tên của `ul` mỗi nhóm |

Các câu thuộc nhóm đã duyệt theo hướng chung ([`../../adr/nhat-ky-quyet-dinh.md`](../../adr/nhat-ky-quyet-dinh.md), dòng 2026-11-10 duyệt gom).

### Harness

| Lớp | `hostSelector` | Thành viên |
| --- | --- | --- |
| `ActionBarHarness` (chưa có ở mã) | `core-action-bar` | `getName()`; `hasMessageButton()`, `getMessageButtonName()`, `getSeverity()`; `openMessages()`, `isMessagesOpen()`; `getMessageList()` trả `MessageListHarness`; `getStatusText()`; `getButtons()` |
| `MessageListHarness` (chưa có ở mã) | `core-message-list` | `getGroups()` (nhãn nhóm và số tin); `getItems(filter?)` (loại, tiêu đề, mô tả, có `target` hay không); `select(item)` |

## Ngoại lệ so với nguồn hình thức

Không có hàng đã chốt. Chuẩn đo là `toolbars` và `windows` đã dịch ([`../DESIGN.md`](../DESIGN.md) §1.2); hình thức dựng từ token và quy tắc hình khối §5.1.

- **Theo bảng dịch, không lặp ở đây:** nút chính ngoài cùng bên phải, mỗi vùng một nút chính (hàng 39); "Huỷ" đứng trước nút chính như chân [`Dialog.md`](./Dialog.md) (hàng 35); nút khoá vì trạng thái mang lý do đọc được (hàng 68); nút người dùng không có quyền thì nơi dùng không truyền (hàng 60).
- **Điểm va chưa chốt, chờ người dùng — không phải ngoại lệ đã duyệt:** thanh dính đáy trang và mang hành động kết thúc, trong khi `windows` và `layout` (macOS) khuyên tránh hành động quan trọng ở thanh đáy (hàng 20, [`../DESIGN.md`](../DESIGN.md) §10 câu 4). Cho tới lúc chốt, hiện trạng giữ. Giữ thì thành một hàng `luật web` ở bảng dịch; theo HIG thì đổi chỗ đặt hành động — hai khả năng đều không sinh hàng ở bảng này.

## Ổn định bố cục, hiệu năng

- **Bố cục:** `min-block-size` của thanh cố định theo ba token; có hay không có thông báo chỉ đổi nội dung vùng đầu, vùng đầu rỗng không chiếm khe; danh sách thông báo nổi trong `Popover`, không đẩy phần tử nào. Ở bề rộng hẹp, thêm thông báo có thể thêm một hàng cho thanh — chưa đo.
- **Hiệu năng:** theo [ADR-0146](../../adr/0146-ngan-sach-hieu-nang-fe-co-trang-toi-da-100-dom-luoi-3000-do-cpu-4x-tren-may-dev-cam-backdrop-filter-bong-hai-lop.md): thanh phẳng, viền hairline, không bóng, không `backdrop-filter`; không chuyển động riêng của thanh. Mục danh sách đổi nền bằng `background-color` theo `--core-motion-duration-item-hover` (§7); danh sách mở, đóng theo `Popover`.

## Do / Don't

- ✅ Nút: động từ cộng đối tượng, nút chính cuối: "Huỷ" · "Lưu nháp" · "Lưu và gửi duyệt". Chỉ **một** nút chính cho cả trang; "Huỷ" là `ghost`, không bao giờ chính hay nguy hiểm.
- ✅ `title` của tin giống hệt câu lỗi dưới trường; `description` là vị trí hoặc cách sửa.
- ✅ Chữ trạng thái nói điều đang xảy ra: "Có thay đổi chưa lưu", "Đã lưu nháp lúc 10:24" — viết qua khoá dịch, không viết tắt.
- ✅ Gọi `openMessages()` sau khi bấm Lưu mà còn lỗi; **không** tự mở khi lỗi đến lúc đang gõ.
- ✅ Đặt thanh là phần tử cuối của vùng cuộn.
- ❌ Không hiện thanh ở trang chỉ xem.
- ❌ Không đặt hai nút chính trong một thanh.
- ❌ Không dùng thanh trong `Dialog`.
- ❌ Không dùng màu một mình để nói loại tin.

## Cần chốt

| # | Câu hỏi | Ai trả lời được |
| --- | --- | --- |
| 1 | Tràn hành động vào menu "⋯" khi thiếu chỗ chưa làm (hôm nay nút xuống dòng). Chấp nhận xuống dòng, hay làm tràn như `tabs` | Dự án đầu tiên có hơn ba nút ở màn hẹp |
| 2 | Danh sách đang mở mà `messages` về rỗng (người dùng sửa hết lỗi bằng cách khác): nút biến mất, panel đóng, focus rơi về `body`. Có đưa focus về nút hành động đầu tiên trong lượt mã không | `frontend-expert`, lượt dựng |
| 3 | Chiều cao thanh là phép tính ba token ngữ nghĩa, lặp ở hai chỗ (chiều cao thanh, `scroll-padding`). Cần một token tầng component `--core-action-bar-height` không (hay một hàng ở [`../DESIGN.md`](../DESIGN.md) §12.4) | `design-expert`, khi xét [`../DESIGN.md`](../DESIGN.md) §10 |
| 4 | Phím tắt mở lại danh sách thông báo chưa có; chọn chung với toast | `design-expert`, lượt `Toast` |
| 5 | Thanh dính đáy mang hành động kết thúc so với `windows`, `layout` — macOS (mục *Ngoại lệ so với nguồn hình thức*; [`../DESIGN.md`](../DESIGN.md) §10 câu 4). Đề xuất ở đó: giữ, vì trên web khung nhìn là cửa sổ và thanh dính luôn thấy **Trạng thái 2026-11-16: mặc định theo đề xuất (giữ — trên web khung nhìn là cửa sổ; chưa thêm hàng `luật web`), người dùng chưa duyệt riêng** — chưa là quyết định cuối. | Người dùng |

## Danh sách hành vi của bản cũ và phân loại

[ADR-0131](../../adr/0131-thay-primeng-bang-component-tu-so-huu-theo-nxt-design-go-primeng-trong-lo-dau-roi-thay-tai-cho-trong-shared-components.md) quyết định 17, [`../../wiki-core/fe/05-component-library.md`](../../wiki-core/fe/05-component-library.md) §11.2. **Không có component cũ cùng vai** — cột *thay cho* của hàng `action-bar` là `—` — nên không có hành vi để ghim ở lượt này.

Nơi dùng tiềm năng, đọc 2026-11-10 (không phải hành vi cần giữ): trang hồ sơ cá nhân `src/FE/src/app/platform/ho-so/pages/ho-so/ho-so.page.html`, chuỗi `'chung.luu' | translate`, đặt nút Lưu cuối mỗi form. Trang có **hai form độc lập** trong hai thẻ (thông tin, đổi mật khẩu), mỗi form một nút riêng, nên "hành động kết thúc cho cả trang" chưa đúng với nó. Dùng `ActionBar` ở đó hay giữ hai nút theo thẻ là quyết định của spec màn `Screens/03-ho-so-ca-nhan.md` ở lượt dựng lại màn (pha 6); lượt này không đụng trang. Các hộp thoại sửa dưới `platform/` (ví dụ `danh-sach-vai-tro.page.html`, nút Lưu nằm ở chân `core-dialog`) giữ chân của `Dialog`.

## Lịch sử quyết định

| Ngày | Giá trị cũ → giá trị mới | Vì sao |
| --- | --- | --- |
| 2026-11-16 | Dòng *Mốc nguồn* "tự dựng, bản xem trước không có mẫu" → HIG, suy diễn từ `toolbars`, `windows`; bảng ngoại lệ "Không có" → "Không có hàng đã chốt" kèm điểm va chưa chốt về thanh đáy. Giá trị, hành vi không đổi | ADR-0153 quyết định 11, 12; [`../DESIGN.md`](../DESIGN.md) §10 câu 4 |
| 2026-11-16 | `model` `messagesOpen` → phương thức `openMessages()`, `closeMessages()`; mặc định `label` theo khoá, bỏ input `labels` | Người dùng duyệt: spec theo mã ở chỗ mở danh sách; chữ qua khoá dịch |
| 2026-11-13 | Vòng focus vẽ trong, viền ngoài theo nguồn cũ → bóng `--core-focus-ring-width`; thứ tự nút ghi lẫn → nút chính ngoài cùng phải; icon tên bộ cũ → tên ổn định của `../Icons.md`; một bảng ngoại lệ | ADR-0143 (quyết định 2, 7): nguồn hình thức là ngôn ngữ iOS đơn giản |
| 2026-11-12 | Vùng đầu khi không có thông báo: `display: none` bằng `:has(.action-bar__messages)` → thuộc tính `hidden` trên vùng đầu; tên theo mã (`CoreActionBar`, `coreFocusMessageTarget`) | Giữ hành vi đang có của ca e2e `12-ma-tran-phan-quyen` "thanh chân KHÔNG thừa khe dọc"; phiên chính chốt theo uỷ quyền 2026-11-12 |
| 2026-11-11 | Form dài từ ngăn kéo sang trang dùng thanh này | Lô 0b (ADR-0140) |
| 2026-11-18 | Dòng *Không dùng*: lỗi không gắn trường khi trang hết chỗ → hộp thông báo → toast đỏ cho lỗi thường, hộp cho lỗi nặng | Kênh lỗi mới của người dùng 2026-11-18 (quyết định 3) — [`fe-api-client.md`](../../quy-uoc/fe-api-client.md) §2.2, đoạn *Kênh hiện lỗi* |
| 2026-11-26 | Mục danh sách đổi nền tức thì khi rê → mượt hai chiều theo vai `item-hover` của [`../DESIGN.md`](../DESIGN.md) §7 | Người dùng chốt 2026-11-26 (LW15, ADR-0173); chỉ trên nhánh dự án |
