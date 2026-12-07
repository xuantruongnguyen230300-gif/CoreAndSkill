---
kind: luat
scope: core
verified: chua-doi-chieu
---

# Popover

🚧 **ĐÃ CHỐT — ĐANG THI CÔNG.** Spec viết đè theo [ADR-0143](../../adr/0143-nguon-hinh-thuc-ios-don-gian-tu-dung-tren-token-va-cdk-bo-fiori-nxt-ha-co-tep-sinh-go-cong-cu-chep-mat-do-gon-menu-thu-hep.md) quyết định 10, 11. Mã `Popover` đã về ngày 2026-11-10 — component, chỉ thị mở và test; không thay component cũ nào ([ADR-0131](../../adr/0131-thay-primeng-bang-component-tu-so-huu-theo-nxt-design-go-primeng-trong-lo-dau-roi-thay-tai-cho-trong-shared-components.md) quyết định 10, pha 3, lượt C). **Hình thức trong mã còn kiểu cũ**; hình đích là spec này. Chưa có người mở tệp này ra đối chiếu trọn với mã nên `verified:` giữ `chua-doi-chieu`. Nhãn còn `🚧` vì nợ ở cột *Còn nợ → sẽ thành*.

**Hình đích (ADR-0143):** panel bo `--core-radius-overlay`, bóng `--core-elevation-pop`, không viền; mở và đóng theo nhịp lớp nổi neo của [`../DESIGN.md`](../DESIGN.md) §7 (mức Rõ, [ADR-0173](../../adr/0173-nhanh-du-an-chuyen-dong-muc-ro-tran-350-ms-chieu-ra-theo-duong-dong-cua-cdk-chuyen-trang-view-transitions-goc-do-tren-gpu-vuot-ngan-sach-thi-giam-dung-cho.md), chỉ trên nhánh dự án); là lớp nổi, không chiếm chỗ. Nội dung và điều kiện mở của từng popover giữ nguyên. Hai ca dùng chính: bảng lọc của danh sách ([`Filter.md`](./Filter.md)) và menu tài khoản của khung.

Đọc mã 2026-11-10, chỉ bằng đọc mã (không chạy ứng dụng). Neo bằng chuỗi tìm được trong tệp; thư mục `src/FE/src/app/shared/components/popover/`.

| Mục trong spec | Có thật hôm nay (đọc mã 2026-11-12) | Còn nợ → sẽ thành |
| --- | --- | --- |
| Lớp và selector | Mã sinh từ NXT (tệp sinh — không sửa tay): `src/FE/src/app/shared/components/popover/src/popover.ts`, chuỗi `selector: 'core-popover',`, chuỗi `selector: '[corePopoverTriggerFor]',`, chuỗi `export class CorePopover`, chuỗi `export class CorePopoverTrigger` | Không còn nợ |
| Lớp nổi | `popover/src/popover.ts`, chuỗi `flexibleConnectedTo(this.host)`, chuỗi `.withPush(true)`, chuỗi `scrollStrategies.reposition()` | Không còn nợ |
| Bẫy focus | `popover/src/popover.ts`, chuỗi `private readonly focusTrapFactory = inject(FocusTrapFactory);`, chuỗi `focusInitialElement()` — mã sinh dùng `FocusTrapFactory` (khác bản chép trước dùng chỉ thị `cdkTrapFocus`) | Không còn nợ |
| `isOpen` | `popover/src/popover.ts`, chuỗi `readonly isOpen = signal(false);` — tín hiệu chỉ đọc với nơi dùng, **không** `model` hai chiều; mở, đóng bằng `open()`, `close()`, `toggle()` | Không còn nợ — spec theo mã (mục *API dự kiến*); không nơi dùng nào gán từ ngoài; phiên chính chốt theo uỷ quyền 2026-11-12 |
| Nút khoá | Hành vi trigger khoá không mở: đọc lại ở lượt đối chiếu trọn (chưa tìm lại neo chuỗi trong mã sinh — `aria-disabled` không còn là chuỗi riêng) | Chưa đối chiếu |
| Khe với nút neo | Chưa đối chiếu lại: mã sinh không còn chuỗi `data-side` trong `popover/src/popover.ts` | Chưa đối chiếu |
| Style | `src/FE/src/app/shared/components/popover/src/popover.scss`, chuỗi `@layer core.components`; mặc định token tầng component ở `src/FE/src/app/shared/components/popover/_token.scss`, chuỗi `$radius: var(--core-popover-radius, var(--core-radius-overlay));`, đọc qua chuỗi `@use '../token' as tp;` (sửa neo 2026-11-26 — câu cũ "không còn `_token.scss` riêng" đã sai) | Không còn nợ |
| Harness | **Không còn.** Không tệp `*.harness.ts` dưới `src/FE/src/app/shared/components/popover/` (đọc mã 2026-11-12) | Nợ — `test-engineer` quyết cần hay không, `frontend-expert` dựng: mục *Harness* |
| Mở, đóng (🚧 đã chốt 2026-11-26, đang thi công — ADR-0173) | Tức thì: `src/FE/src/app/shared/components/popover/src/popover.scss` không có quy tắc `animation` hay `transition` (`grep -c 'animation\|transition'` trên tệp in `0`, đọc mã 2026-11-26). Đóng bằng gỡ hẳn lớp nổi: `popover/src/popover.ts`, chuỗi `ref.dispose();` | Panel `.core-popover` theo [`../DESIGN.md`](../DESIGN.md) §7 *Lớp nổi neo*, gốc phóng qua `withTransformOriginOn`; đóng đổi sang `detach()`, giữ `OverlayRef` tới khi chủ bị huỷ rồi mới `dispose()`, chiều ra giữ bằng `animate.leave` (ADR-0173 qđ 3, 4) — `frontend-expert` |
| Hình khối và token | `src/FE/src/app/shared/components/popover/src/popover.scss`, chuỗi `box-shadow: var(--core-elevation-pop);`, chuỗi `border-radius: tp.$radius;` | Chưa đối chiếu lại từng token với bảng *Token dùng*; không đường kẻ giữa đầu, thân, chân chưa đối chiếu |
| Nơi dùng | `src/FE/src/app/platform/shell/thanh-tai-khoan/thanh-tai-khoan.component.html`, chuỗi `<core-popover #menuTaiKhoan` — menu tài khoản của khung ([`AppShell.md`](./AppShell.md)) | — |
| Test | `popover.component.spec.ts` cùng thư mục | Không còn nợ |
| Nơi dùng | `action-bar/action-bar.component.html`, chuỗi `[corePopoverTriggerFor]="list"` | Không còn nợ |
| Toàn màn hình khi hẹp | **Có trong mã, spec không có** (đọc mã 2026-11-13): `popover/src/popover.ts`, chuỗi `readonly responsive = input(false, { transform: booleanAttribute });`, chuỗi `readonly closeLabel = input('Đóng');` | Gỡ `responsive` và `closeLabel` khỏi mã (người dùng chốt 2026-11-16, `Cần chốt` #2) — `frontend-expert` |

**Nền:** tự dựng, trên `@angular/cdk/overlay` (`flexibleConnectedTo`, `withPush`, chiến lược cuộn `reposition`) và `@angular/cdk/a11y` (`FocusTrap`) — gói CDK đã có sẵn, không thư viện UI. Định vị một lớp nổi khi trang cuộn và bẫy focus là hành vi "khó" của [`../COMPONENTS.md`](../COMPONENTS.md) §4; CDK giải sẵn cả hai, nên không phải tự viết. Thư mục `src/FE/src/app/shared/components/popover/`.

**Mốc nguồn:** HIG `popovers` (đọc 2026-11-16); giá trị: bản xem trước đã duyệt 2026-11-13, khối "Popover / menu / flyout" (popover bộ lọc); token: nhóm `--core-popover-*`.

---

## Mục đích

Hiện hoặc làm một việc nhỏ gắn với **một phần tử cụ thể** ở ngay cạnh nó, không rời ngữ cảnh và không chặn cả trang.

## Khi nào dùng / khi nào KHÔNG dùng

| Dùng | Không dùng |
| --- | --- |
| Thẻ nhanh tóm tắt một đối tượng khi bấm tên nó trong bảng hay [`Timeline.md`](./Timeline.md) | 🛑 Gợi ý một câu, không tương tác → [`Tooltip.md`](./Tooltip.md) |
| Danh sách thông báo của form — do [`ActionBar.md`](./ActionBar.md) dựng sẵn | 🛑 Danh sách hành động, cần mũi tên và gõ để nhảy mục → [`Menu.md`](./Menu.md) |
| Thông tin thêm hay một thiết lập nhỏ gắn với nút neo, đọc rồi đóng | 🛑 **Xác nhận một thao tác phá huỷ** — kể cả "nhỏ" như bỏ bản nháp — và mọi câu hỏi có/không buộc người dùng quyết định → hộp xác nhận của [`Dialog.md`](./Dialog.md). `popovers`: không dùng popover để cảnh báo; bảng dịch hàng 34, 65. Mặc định theo đề xuất 2026-11-17, người dùng chưa duyệt riêng |
| Bảng lọc của một danh sách — nổi ngay dưới nút lọc, áp một lần bằng nút ([`Filter.md`](./Filter.md)) | 🛑 Form tạo/sửa, nội dung dài phải cuộn nhiều → [`Dialog.md`](./Dialog.md) hay trang riêng |
| | 🛑 Thông tin không gắn với phần tử nào → đặt thẳng trên trang |

**Mở bằng bấm, không bằng rê chuột.** Panel có nút bên trong, người dùng cảm ứng và bàn phím phải mở được, và panel đóng khi con trỏ rời đi thì không ai với tới nút bên trong. Phần tử neo vẫn nhìn thấy khi panel mở.

## Biến thể

Không có biến thể hình thức. Một thành phần chứa nội dung, một chỉ thị mở nó. Chỉ có **phía ưu tiên** của panel:

| `corePopoverPosition` | Dùng khi | Lật sang khi thiếu chỗ |
| --- | --- | --- |
| `bottom` (mặc định) | Phần tử neo nằm trong trang, thanh công cụ, ô bảng | `top` |
| `top` | Phần tử neo sát đáy màn hình: nút thông báo của [`ActionBar.md`](./ActionBar.md) | `bottom` |
| `start` · `end` | Phần tử neo ở mép, cần giữ cột bên cạnh nhìn thấy | Phía đối diện |

## Kích thước

Không có ba cỡ `sm`/`md`/`lg`: panel không phải control. Bề rộng co theo nội dung, tối đa `--core-popover-width` (mặc định `--core-size-popover-md`; bảng lọc đặt `--core-size-popover-sm`) và không vượt màn hình trừ hai gutter `--core-layout-gutter-md`; chiều cao tối đa 70% màn hình, thân cuộn, tiêu đề và chân đứng yên.

Panel đang mở mà nội dung đổi cỡ thì đổi tức thì, không hoạt cảnh `width`, `height`: hàng 25 bảng dịch, luật web LW11 — `popovers` khuyên chuyển tiếp mượt, ADR-0146 cấm.

## Trạng thái

| Trạng thái | Xử lý | Áp dụng |
| --- | --- | --- |
| `default` | Hai pha: đóng (không dựng gì tại chỗ — phần tử `core-popover` chỉ khai nội dung, ẩn) và mở (panel dựng trong lớp nổi CDK). Trigger mang `aria-expanded` theo pha. Nền `--core-popover-bg`, bo `--core-popover-radius`, bóng `--core-elevation-pop`, không viền; đệm `--core-space-inset-lg`, khe giữa tiêu đề, thân, chân `--core-space-section-sm`; chữ `--core-popover-text` kiểu `--core-typography-body-md-size`/`-weight`, tiêu đề `--core-typography-heading-xs-size`/`-weight` | Có |
| `hover` | **Không áp dụng cho panel.** Panel không đổi theo con trỏ; hover của nút neo do [`Button.md`](./Button.md) lo. Bên trong, nút của nơi dùng tự có hover | — |
| `focus-visible` | Panel không có phần tử focus được thì **chính panel** nhận focus (`tabindex="-1"`) và hiện vòng `--core-focus-ring-width` màu `--core-focus-ring-color` (đường `outline` quanh panel, không dùng bóng). Có phần tử focus được thì focus rơi vào phần tử đầu (hoặc phần tử mang `cdkFocusInitial`) và panel không vẽ vòng | Có |
| `active` | **Không áp dụng.** Panel không có trạng thái nhấn; nút bên trong tự có | — |
| `disabled` | Trigger khoá bằng `disabled` hoặc `aria-disabled="true"` thì **không mở** khi bấm, Enter, Space. Một nút khoá để giải thích lý do thì dùng `aria-disabled` cộng [`Tooltip.md`](./Tooltip.md), không mở popover | Có |
| `loading` | **Không áp dụng cho khung.** Nội dung đến chậm thì nơi dùng hiện `skeleton` (spec do lượt khác viết) trong thân, hoặc đặt `loading` ở nút neo; khung không có cờ `loading` | — |
| `error` | **Không áp dụng cho khung.** Lỗi tải nội dung hiện trong thân bằng `alert` (spec do lượt khác viết) do nơi dùng đặt; panel không tự đóng; dòng lỗi của một ô trong thân giữ chỗ cố định một dòng ([`FormField.md`](./FormField.md)) | — |
| `empty` | **Không áp dụng.** Panel không có nội dung thì không nên mở: nơi dùng tắt nút neo thay vì mở một panel rỗng. Thân rỗng vẫn bị ẩn (`:empty`) nên không để lại khoảng đệm trống | — |

## Token dùng

Tầng component — [`../DESIGN.md`](../DESIGN.md) §12.3, §12.4; không chép giá trị:

| Nhóm | Token (mặc định) |
| --- | --- |
| Màu, hình | `--core-popover-bg` → `--core-color-bg-surface-raised`; `--core-popover-text` → `--core-color-text-default`; `--core-popover-title` → `--core-color-text-strong`; `--core-popover-radius` → `--core-radius-overlay` |
| Bề rộng | `--core-popover-width` → `--core-size-popover-md`; bảng lọc đặt `--core-size-popover-sm` |
| Control bên trong — theme tối | Popover là lớp nổi: nút `secondary`, `ghost` khi rê, ô nhập, khối giữ chỗ bên trong đọc **bậc `-raised`** — `--core-color-bg-subtle-raised`, `--core-color-bg-subtle-raised-hover`, `--core-color-bg-input-raised`, `--core-color-bg-placeholder-raised`; mục danh sách khi rê `--core-color-bg-surface-raised-hover`. Theme tối các bậc này sáng hơn nền panel; theme sáng cùng giá trị bậc thường (người dùng chốt 2026-11-17, [`../DESIGN.md`](../DESIGN.md) §2). Panel chỉ đánh dấu ngữ cảnh lớp nổi; mỗi control tự đọc bậc của nó |

Ngữ nghĩa dùng thẳng:

| Nhóm | Token |
| --- | --- |
| Khoảng cách | `--core-space-inset-lg` (đệm, trần chiều cao), `--core-space-section-sm` (khe giữa tiêu đề, thân, chân), `--core-space-gap-md` (khe với phần tử neo, giữa nút ở chân) |
| Chữ | `--core-typography-heading-xs-size`, `-heading-xs-weight`, `--core-typography-body-md-size`, `-body-md-weight` |
| Bóng | `--core-elevation-pop` |
| Focus | `--core-focus-ring-width`, `--core-focus-ring-color` |
| Bố cục | `--core-layout-gutter-md` |

Không giá trị thô nào đứng không có token đằng sau. Panel đi qua lớp nổi CDK nên nằm trong top layer, không có `z-index` ([`../DESIGN.md`](../DESIGN.md) §6.4 luật 1).

## Responsive

| Điều kiện | Hành vi |
| --- | --- |
| Màn rộng | Panel co theo nội dung đến `--core-popover-width` |
| Màn hẹp | Bề rộng không vượt màn hình trừ hai gutter; panel bị đẩy vào trong màn hình (`withPush`) |
| Chạm mép | Lật sang phía đối diện theo bảng *Biến thể*; không đủ chỗ cả hai phía thì đẩy vào và thân cuộn |
| Nội dung dài | Tiêu đề và thân xuống dòng, **không cắt chữ**; cao quá 70% màn hình thì thân cuộn |
| Chiều đọc | `start`/`end` theo `dir` của tài liệu (CDK xử lý) |
| Giảm chuyển động | Mở, đóng chỉ còn mờ — [`../DESIGN.md`](../DESIGN.md) §7 *Giảm chuyển động* |

Không có chế độ toàn màn hình trên điện thoại: màn hẹp vẫn là panel bị đẩy vào trong khung nhìn.

## Accessibility

Mẫu WAI-ARIA APG *Dialog (Modal)* áp cho dialog **không modal**: không `aria-modal`, trang phía sau không bị ẩn khỏi trình đọc màn hình.

| Khoản | Yêu cầu |
| --- | --- |
| Trigger | Phần tử `button` gốc mang `corePopoverTriggerFor`; `aria-haspopup="dialog"`, `aria-expanded`, `aria-controls` = `id` của panel (chỉ khi đang mở) |
| Panel | `role="dialog"`; tên từ `aria-labelledby` trỏ `h2` tiêu đề, hoặc `aria-label` = `label` khi không có tiêu đề — **một trong hai là bắt buộc**; `tabindex="-1"` |
| Focus khi mở | Phần tử focus được đầu tiên, hoặc phần tử mang `cdkFocusInitial`; không có thì chính panel |
| Tab | Đi vòng trong panel. Lý do: panel nằm ở cuối `body`; nếu Tab đi ra ngoài, focus nhảy xuống cuối trang trong khi panel vẫn mở. Esc luôn là đường ra và trả về đúng nút neo |
| Escape | Đóng, focus về nút neo. Đi qua bộ phân phối phím của CDK Overlay: popover mở trong [`Dialog.md`](./Dialog.md) thì Esc chỉ đóng popover; [`Tooltip.md`](./Tooltip.md) bên trong nhận Esc trước (WCAG 1.4.13) |
| Bấm ra ngoài | Đóng. Nếu focus còn trong panel (bấm vào chỗ không focus được) thì focus về nút neo; bấm vào một control khác thì focus ở control đó |
| Bấm lại nút neo | Đóng, focus ở nút neo |
| Thông báo | Không dùng `LiveAnnouncer`: focus đi vào panel nên trình đọc màn hình đọc tên dialog |
| Không có nút "Đóng" ở tiêu đề | Esc, bấm ngoài, bấm lại nút neo đã đủ; panel có chân thì nút Huỷ ở chân (bảng lọc) — popover không mang hộp xác nhận |
| Chế độ màu cưỡng bức | Viền panel dùng màu hệ thống |
| Chữ | Mọi chuỗi do nơi dùng truyền đã dịch — [`../../wiki-core/fe/08-i18n.md`](../../wiki-core/fe/08-i18n.md). Component không có chuỗi mặc định |

## API

Hai lớp cùng thư mục `shared/components/popover/`: `CorePopover` (`core-popover`, `exportAs: 'corePopover'`) và `CorePopoverTrigger` (`[corePopoverTriggerFor]`, `exportAs: 'corePopoverTrigger'`, directive gắn lên `button`), điểm chiếu `[corePopoverFooter]` ([`../../quy-uoc/fe-ui-conventions.md`](../../quy-uoc/fe-ui-conventions.md) §1.5). Kiểu `CorePopoverPosition` (`'bottom' | 'top' | 'start' | 'end'`) và `CorePopoverCloseOptions` (`{ restoreFocus?: boolean }`) xuất cùng thư mục.

Checklist ở [`../../wiki-core/fe/05-component-library.md`](../../wiki-core/fe/05-component-library.md) §6.1, luật F70 — đúng tám dòng:

| # | Mục | Có / không áp dụng | Tên input, output, slot, khoá dịch, token hoặc lý do |
| --- | --- | --- | --- |
| 1 | Bốn quy ước | Có | `input()` dạng hàm; `input.required` chỉ cho `corePopoverTriggerFor`; tên trung tính nghiệp vụ; không `ViewChild` — trigger giữ tham chiếu panel qua input, panel giữ trigger đang mở bằng trường nội bộ |
| 2 | Điểm mở rộng bằng content projection | Có | thân và chân qua `<ng-content>` và `[corePopoverFooter]`; không `ng-template` — nội dung do nơi dùng khai ngay trong thẻ |
| 3 | `ControlValueAccessor` | Không áp dụng | không phải control nhập liệu |
| 4 | `input()`, `model()`, `output()` | Có | không `model()` — `isOpen` là `signal` chỉ đọc, mở đóng bằng phương thức; `output` cho `opened`, `closed`; còn lại `input()` |
| 5 | Chuỗi ghi đè qua khoá dịch | Không áp dụng | không chuỗi mặc định (`title`, `label` do nơi dùng truyền) |
| 6 | Token tầng component | Có | nhóm `--core-popover-*` ở bảng *Token dùng* |
| 7 | Harness | Chưa có | nợ — mục *Harness* |
| 8 | API công khai ổn định | Có | đổi tên hay kiểu của một input, output, method là thay đổi phá vỡ: mục *Dự án phải làm gì* trong `CHANGELOG.md` ([`../../quy-uoc/repo-artifact.md`](../../quy-uoc/repo-artifact.md) §15.2) |

### `core-popover` — nội dung của panel

| Tên | Chiều | Kiểu | Mặc định | Ghi chú |
| --- | --- | --- | --- | --- |
| `title` | `input` | `string \| null` | `null` | Tiêu đề `h2`, đồng thời là tên truy cập. Ngắn, danh từ: "Chi tiết đơn vị", "Bộ lọc" |
| `label` | `input` | `string \| null` | `null` | Tên truy cập khi không có `title`. **Bắt buộc một trong hai**; bản dev báo lỗi nếu thiếu cả hai |
| `opened` | `output` | `void` | — | Panel vừa mở |
| `closed` | `output` | `void` | — | Panel vừa đóng, bằng mọi cách |
| `close(options?)` | method | `(PopoverCloseOptions) => void` | `restoreFocus: true` | Đóng từ bên trong, ví dụ sau khi chọn một mục. `restoreFocus: false` khi nội dung tự chuyển focus đi nơi khác |
| (nội dung mặc định) | `<ng-content>` | bất kỳ | — | Thân; cuộn riêng khi cao quá |
| `[corePopoverFooter]` | `<ng-content>` | nút | — | Chân, căn phải, nút chính ở cuối; ẩn khi rỗng |

### `[corePopoverTriggerFor]` — nút mở

| Tên | Chiều | Kiểu | Mặc định | Ghi chú |
| --- | --- | --- | --- | --- |
| `corePopoverTriggerFor` | `input.required` | `CorePopover` | — | Panel cần mở. Không có mặc định: thiếu là lỗi lúc chạy ở lần dựng đầu |
| `corePopoverPosition` | `input` | `CorePopoverPosition` | `'bottom'` | Phía ưu tiên |
| `isOpen` | `signal` (chỉ đọc với nơi dùng) | `boolean` | `false` | Panel đang mở. Nơi dùng **đọc**, không gán: muốn mở, đóng từ mã — ví dụ action bar mở danh sách thông báo khi lưu có lỗi — thì gọi `open()`, `close()` qua tham chiếu tới trigger |
| `open()` · `close(options?)` · `toggle()` | method | — | — | Điều khiển bằng mã; `close` nhận `CorePopoverCloseOptions` |

Mặc định ở hướng an toàn: quên khai `corePopoverPosition` thì ra panel dưới nút, đúng vị trí hay gặp nhất.

Cấu hình lớp nổi cố định, không phải input: `flexibleConnectedTo(nút neo)`, `withPush(true)`, cuộn `reposition()`, **không** backdrop (trang phía sau vẫn bấm được; bấm ra ngoài là đóng). Mở một popover khác của cùng panel thì đóng cái trước mà không trả focus.

### Điểm mở rộng

- **Thân và chân:** `<ng-content>` và `[corePopoverFooter]`. Nơi dùng đặt bất cứ thứ gì — thẻ nhanh, [`Descriptions.md`](./Descriptions.md), một hai control. Không có input mang chuỗi hay HTML.
- **Chuỗi:** component không có chuỗi mặc định (`title`, `label` do nơi dùng truyền).
- **Hình thức:** token tầng component ở bảng `Token dùng`.

### Harness

**Không có harness ở mã** — không tệp `*.harness.ts` dưới `src/FE/src/app/shared/components/popover/` (đọc mã 2026-11-12); entry point NXT không mang harness.

**Nợ — `test-engineer` quyết cần hay không, `frontend-expert` dựng:** harness trên `@angular/cdk/testing` khi ca nơi dùng cần — một cho nút neo `[corePopoverTriggerFor]` (trạng thái mở, khoá; mở, đóng, đảo; lấy panel), một cho panel `.core-popover` trong lớp nổi (tiêu đề, tên truy cập, chữ thân, nút chân; `Escape`; có giữ focus không). Panel nằm ngoài cây của nơi dùng, nên harness của nút neo tìm nó qua bộ định vị gốc tài liệu.

## Ngoại lệ so với nguồn hình thức

Không có. Chuẩn đo là `popovers` đã dịch theo [`../DESIGN.md`](../DESIGN.md) §1.2. Trợ năng của panel — `role="dialog"`, tên truy cập, focus vào panel khi mở, `Tab` vòng trong panel, `Escape` và bấm ra ngoài trả focus về nút neo — là hàng 28, 30, 74 của bảng dịch, luật web LW1, LW9: không là chỗ khác trang nguồn. Hàng 65 (một popover một lúc, cảnh báo không đi popover) spec đã theo; hàng 16 (nền đặc, không làm mờ phía sau): LW11. Điểm HIG khác hiện trạng còn chờ người dùng: *Cần chốt* 5.

## Ổn định bố cục, hiệu năng

- **Bố cục:** panel là lớp nổi neo qua CDK, không chiếm chỗ; mở, đóng, lật hướng, đẩy vào trong khung nhìn không đổi kích thước hay vị trí của nút neo và phần tử liền kề; cao quá 70% màn hình thì thân cuộn thay vì đổi khung; dòng lỗi của một ô trong thân giữ chỗ cố định một dòng ([`FormField.md`](./FormField.md)) nên lỗi hiện không làm panel đổi chiều cao. Panel đang ra còn trong DOM, vẫn nổi, không chiếm chỗ.
- **Hiệu năng:** theo [ADR-0146](../../adr/0146-ngan-sach-hieu-nang-fe-co-trang-toi-da-100-dom-luoi-3000-do-cpu-4x-tren-may-dev-cam-backdrop-filter-bong-hai-lop.md): không `backdrop-filter`; một bóng `--core-elevation-pop`. Chuyển động chỉ `transform`, `opacity` của panel (§7); đổi cỡ tức thì (LW11).
- **Chuyển động** — 🚧 đã chốt, đang thi công: nhịp ở [`../DESIGN.md`](../DESIGN.md) §7 *Lớp nổi neo*, spec không đặt số. Focus về nút neo ngay khi đóng; panel đang ra mang `inert`; mở lại khi bản cũ đang ra thì bản cũ gỡ ngay — một popover một lúc (hàng 65). Ca *đóng popover vẫn có chiều ra* của ADR-0173 qđ 10 canh việc quay về `dispose()` trần.

## Do / Don't

- ✅ Một nút neo, một panel: tiêu đề ngắn là danh từ.
- ✅ Nhồi tối đa một hai control; form dài thì [`Dialog.md`](./Dialog.md) hay trang riêng.
- ✅ Gọi `close()` sau khi người dùng chọn xong một mục trong panel.
- ❌ Không mở bằng hover.
- ❌ Không dùng để hỏi xác nhận thao tác phá huỷ, kể cả thao tác nhỏ như bỏ bản nháp — hộp xác nhận của `Dialog`.
- ❌ Không để panel mở một popover khác bên trong nó.
- ❌ Không dùng popover để hiện cảnh báo: cảnh báo đi [`Alert.md`](./Alert.md), [`Toast.md`](./Toast.md) (cảnh báo thường của thao tác) hay hộp thông báo của [`Dialog.md`](./Dialog.md) (hàng 65 bảng dịch).
- ❌ Không đặt thông tin bắt buộc chỉ trong panel mà trang không nhắc.

## Cần chốt

| # | Câu hỏi | Ai trả lời được |
| --- | --- | --- |
| 1 | Điều hướng lồng trong panel (danh sách → chi tiết có nút quay lại) chưa có. NXT cũng chưa cần (`SPEC.md` mục 11). Có làm khi dự án hạ nguồn đầu tiên cần không | Dự án đầu tiên gặp nhu cầu thật |
| 2 | **Đã trả lời 2026-11-16 (người dùng):** gỡ `responsive` và `closeLabel` khỏi mã; bảng lọc ở màn hẹp là popover bị đẩy vào trong khung nhìn (`withPush`) | Đã trả lời |
| 3 | **Đã trả lời 2026-11-13 (người dùng):** `Filter` **dùng** `Popover` — bảng lọc là popover không modal nổi dưới nút lọc, thay câu trả lời 2026-11-10; xem [`Filter.md`](./Filter.md) `Cần chốt` 6 | Đã trả lời |
| 4 | **Đã trả lời 2026-11-16 (người dùng):** trợ năng đủ của panel (từng là ngoại lệ #1, `tro-nang`; từ lượt ADR-0153 thuộc LW1, LW9, hàng ngoại lệ gỡ) | Đã trả lời |
| 5 | **Đóng tự động có mất việc đang làm.** `popovers` khuyên luôn lưu việc đang làm khi popover không modal tự đóng. Popover bảng lọc đóng bằng bấm ra ngoài hay `Esc` thì bản nháp bị bỏ, lần mở sau nạp lại điều kiện đang áp ([`Filter.md`](./Filter.md) bảng *Hành vi*, hàng 20). Chưa hàng bảng dịch hay mã lý do nói về chỗ này. Đề xuất: giữ — lọc áp một lần bằng nút là chức năng đã duyệt, bỏ nháp là cách người dùng huỷ; ghi thành hàng ngoại lệ `nghiep-vu` khi người dùng chốt | Người dùng |

## Danh sách hành vi của bản cũ và phân loại

[ADR-0131](../../adr/0131-thay-primeng-bang-component-tu-so-huu-theo-nxt-design-go-primeng-trong-lo-dau-roi-thay-tai-cho-trong-shared-components.md) quyết định 17, [`../../wiki-core/fe/05-component-library.md`](../../wiki-core/fe/05-component-library.md) §11.2. **Không có hành vi cần ghim.** Cột *thay cho* của hàng `popover` là `—`. Đọc 2026-11-10: dưới `src/FE/src/app/` và `src/FE/e2e/` không có component, selector hay thư mục tên `popover`; chuỗi `popover` ở đó lúc dò chỉ là khoá cấu hình của PrimeNG (`src/FE/src/app/core/theme/prime-preset.ts`, `src/FE/src/app/core/theme/prime-z-index.ts`) hay tên thuộc tính DOM; hai tệp đó gỡ cùng lô gỡ PrimeNG ngày 2026-11-10. `Menu` và `Tooltip` cũ có spec riêng và lượt thay riêng. Danh sách rỗng là kết quả đo, không phải bỏ sót. Lệnh đo lại, PASS khi không in dòng nào: `grep -rnE "selector: 'core-popover|shared/components/popover/" src/FE/src/app src/FE/e2e` — chạy trước lượt mã, vì sau lượt mã chính nó sẽ in.

## Lịch sử quyết định

| Ngày | Giá trị cũ → giá trị mới | Vì sao |
| --- | --- | --- |
| 2026-11-11 | Chuyển động lớp nổi neo theo NXT (mờ kèm trượt khi mở) → mở tức thì, đóng mờ 200 ms tuyến tính; bóng có vòng 1px | Fiori `sap.m.Popover` (lô 0b) |
| 2026-11-11 | Bảng *Độ lệch so với NXT* → bảng *Ngoại lệ so với Fiori* | Thứ bậc Fiori → NXT (ADR-0139, ADR-0140) |
| 2026-11-12 | Bóng `--core-elevation-overlay` → `--core-popover-shadow` (Shadow2); đóng mờ 200 ms tuyến tính, mở tức thì giữ; bảng *có thật hôm nay* theo mã sinh — ghi `isOpen` là `signal` chứ không `model`, harness không còn | Mã đã về (lô 2); phiên chính chốt theo uỷ quyền 2026-11-12; trỏ [`../DESIGN.md`](../DESIGN.md) §7 *Lớp nổi neo* cho nhịp mở, đóng |
| 2026-11-12 | `isOpen` `model` hai chiều `[(isOpen)]` → `signal` chỉ đọc, mở đóng bằng `open()`, `close()`, `toggle()`; tên kiểu `PopoverComponent`, `PopoverPosition`, `PopoverCloseOptions` → `CorePopover`, `CorePopoverPosition`, `CorePopoverCloseOptions`; mục *Harness* tả hai harness như đã có → ghi là nợ | Mã sinh (lô 2) không có `model`, không nơi dùng nào gán từ ngoài; phiên chính chốt theo uỷ quyền 2026-11-12 — spec theo mã |
| 2026-11-13 | Chuyển động lớp nổi neo mở tức thì, đóng mờ 200 ms tuyến tính; bóng Shadow2 có vòng 1px; bo theo `sap.m.Popover` → mở và đóng tức thì; bóng `--core-elevation-pop`, bo `--core-radius-overlay`, không viền, không đường kẻ đầu–thân–chân; bảng lọc của danh sách là ca dùng; hai bảng ngoại lệ → bảng *Ngoại lệ so với nguồn hình thức* | ADR-0143 quyết định 5, 10, 11; người dùng chốt bảng lọc là popover |
| 2026-11-16 | Ngoại lệ #1 chờ duyệt → đã duyệt; chế độ toàn màn hình (`responsive`, `closeLabel`) có trong mã → gỡ | Người dùng chốt `Cần chốt` #2, #4 |
| 2026-11-16 | Dòng *Mốc nguồn* theo bản xem trước → trỏ HIG `popovers`; ngoại lệ #1 (trợ năng của panel) gỡ vì đã là hàng 28, 30, 74 và LW1, LW9 của bảng dịch; thêm câu đổi cỡ tức thì (hàng 25) và *Cần chốt* 5 | ADR-0153 quyết định 11, 12 |
| 2026-11-17 | "Xác nhận nhanh ngay cạnh nút cho thao tác ít rủi ro" là một cách dùng → bỏ: popover không mang xác nhận thao tác phá huỷ, đi `Dialog`; thêm hàng *Control bên trong — theme tối* đọc bậc `-raised` | `popovers` không dùng để cảnh báo (bảng dịch hàng 34, 65) — mặc định theo đề xuất, người dùng chưa duyệt riêng; bậc `-raised` người dùng chốt 2026-11-17 (ô nhập trong panel theme tối trùng nền panel, kiểm HIG-web 2026-11-16) |
| 2026-11-17 | Vòng focus của chính panel là bóng quanh panel → đường `outline` quanh panel, không bóng | Spec đuổi theo mã: `popover/src/popover.scss`, chuỗi `.core-popover:focus-visible {` dùng `outline`; lượt dọn nhỏ cuối đợt HIG-web, người điều phối chốt. Chưa đo bằng mắt |
| 2026-11-18 | Dòng *Don't* về cảnh báo: `Alert` hay hộp thông báo → thêm toast cho cảnh báo thường của thao tác | Kênh lỗi mới của người dùng 2026-11-18 (quyết định 3) — [`Toast.md`](./Toast.md) |
| 2026-11-26 | Mở, đóng tức thì → nhịp lớp nổi neo của [`../DESIGN.md`](../DESIGN.md) §7; giảm chuyển động: không có gì để giảm → chỉ còn mờ | Người dùng chọn mức Rõ trên bản xem trước chuyển động; ADR-0173; chỉ trên nhánh dự án |
