---
kind: luat
scope: core
verified: chua-doi-chieu
---

# Tooltip

🚧 **ĐÃ CHỐT — ĐANG THI CÔNG.** Spec viết đè theo [ADR-0143](../../adr/0143-nguon-hinh-thuc-ios-don-gian-tu-dung-tren-token-va-cdk-bo-fiori-nxt-ha-co-tep-sinh-go-cong-cu-chep-mat-do-gon-menu-thu-hep.md) quyết định 10, 11. Mã `Tooltip` đã về ngày 2026-11-10 ở `src/FE/src/app/shared/components/tooltip/` — directive `coreTooltip`; nơi dùng đã chuyển, bản cũ đã xoá. Hình thức trong mã đã theo hình đích ở các neo của hàng *Hình thức* (đọc mã 2026-11-26); phần chưa đối chiếu ghi ở cột phải của bảng. Chưa ai mở tệp này ra đối chiếu trọn với mã nên `verified:` giữ `chua-doi-chieu`.

**Hình đích (ADR-0143):** nền đảo `--core-color-bg-inverse`, chữ `--core-color-text-inverse`, bo `--core-radius-tooltip`, không bóng; hiện mờ `opacity`, rê chuột thì chờ `--core-motion-delay-tooltip`; là lớp nổi, không chiếm chỗ. CoreAndSkill **giữ lời chú tự dựng** — hiện khi focus bằng bàn phím, đóng bằng `Esc` — luật web LW2, hàng 43 của bảng dịch ở [`../DESIGN.md`](../DESIGN.md) §1.2.

| Mục trong spec | Có thật hôm nay (đọc mã 2026-11-12) | Sẽ thành |
| --- | --- | --- |
| Directive và hộp lời chú — tệp sinh | `src/FE/src/app/shared/components/tooltip/src/tooltip.ts`, chuỗi `selector: '[coreTooltip]',`, chuỗi `export class CoreTooltip`, chuỗi `selector: 'core-tooltip-panel',`, chuỗi `role: 'tooltip'` (tệp sinh — không sửa tay); style `src/FE/src/app/shared/components/tooltip/src/tooltip.scss`, chuỗi `@layer core.components` (sửa neo 2026-11-26) | — |
| Nền | Dựng trên `@angular/cdk/overlay` (`inject(Overlay)`), không thư viện UI | — |
| Độ trễ khi rê chuột | `tooltip.ts`, chuỗi `readonly coreTooltipDelay = input(300, { transform: numberAttribute });` — mặc định 300 ms ở chính input (đọc mã 2026-11-13) | Mặc định theo `--core-motion-delay-tooltip` — `Cần chốt` #5 |
| Kênh nghe | Không phần tử mô tả thường trực; panel `role="tooltip"` chỉ có khi hiện. Bộ nghe đăng ký bằng `addEventListener` kèm `AbortController` ở constructor, không qua `host: { '(sự kiện)': … }` (đọc mã 2026-12-07): `tooltip.ts`, chuỗi `const nghe = new AbortController();`, chuỗi `this.host.addEventListener(ten, viec, { signal: nghe.signal })`, chuỗi `gan('focusin', (e) => this.onFocusIn(e));`, gỡ cả cụm một lần bằng chuỗi `nghe.abort();` khi huỷ; `host` chỉ còn chuỗi `host: { 'data-core-tooltip': '' },`. Vì sao: ứng dụng chạy không zone, bộ nghe do `host` dựng đánh dấu view bẩn và hẹn tính lại cả cây mỗi lần sự kiện bắn — `pointerover` của thân bảng bắn mỗi lần chuột sang ô khác, nên cuộn lưới 100 hàng với chuột đứng yên vẫn tính lại 100 hàng chỉ để bộ nghe thấy "không có ô bị cắt" ([ADR-0146](../../adr/0146-ngan-sach-hieu-nang-fe-co-trang-toi-da-100-dom-luoi-3000-do-cpu-4x-tren-may-dev-cam-backdrop-filter-bong-hai-lop.md) quyết định 4); mọi thứ bộ nghe làm đã tự vẽ lại bằng `detectChanges` hay thao tác DOM trực tiếp | — |
| `aria-describedby` lên phần tử đang giữ focus | **Có, đổi hành vi chung.** `tooltip.ts`, chuỗi `gan('focusin', (e) => this.onFocusIn(e));` (bộ nghe ở hàng *Kênh nghe*) → chuỗi `if (!selector) return this.show(event);` → hàm đặt mô tả dùng đích của `focusin`, chuỗi `private focusTarget(event?: Event): HTMLElement {` (phần tử đang focus trong vỏ; khi hiện bằng rê chuột thì phần tử đang focus trong vỏ, không có thì chính vỏ), chuỗi `el.setAttribute('aria-describedby', [...ids, this.id].join(' '))` và chuỗi `el.removeAttribute('aria-describedby')` khi gỡ; tên truy cập để so cũng lấy của phần tử đó. Phần tử mang `[coreTooltip]` tự nhận focus (nút, liên kết) không đổi. **Hệ quả:** `describedById` và input `describedBy` của component Core **không còn trong hợp đồng** — mục *Phần tử neo là một component Core* tả hợp đồng cũ | Spec đã chuyển mục đó sang hành vi mới (cập nhật cùng lượt) |
| Cảnh báo quên nối `describedBy` | **Không còn** — directive tự nối nên không có chỗ "quên"; không chuỗi `canhBaoChuaNoiMoTa` trong mã sinh | — |
| Harness | **Không còn.** Không tệp `*.harness.ts` dưới `src/FE/src/app/shared/components/tooltip/` (đọc mã 2026-11-12) | Nợ — `test-engineer` quyết cần hay không, `frontend-expert` dựng: mục *Harness* |
| Ca | `src/FE/src/app/shared/components/tooltip/src/tooltip.spec.ts`, chuỗi `describe('CoreTooltip on a wrapper around the focused control'`, chuỗi `describe('CoreTooltip'` — hai ca của hành vi `aria-describedby` ở khối đầu; ca ở mức nơi dùng ([VT], [MT-TT], [MT-NL]) chưa đối chiếu lại phép đo trong lượt này | — |
| Hình thức | **Đã theo hình đích** (đọc mã 2026-11-26, sửa neo cũ trỏ `tooltip.css` và token đã gỡ): `src/FE/src/app/shared/components/tooltip/src/tooltip.scss` không có `box-shadow` (`grep -c box-shadow` trên tệp in `0`); chuỗi `border-radius: tp.$radius;` với `tooltip/_token.scss`, chuỗi `$radius: var(--core-tooltip-radius, var(--core-radius-tooltip));`; chuỗi `font: var(--core-typography-label-xs-weight) var(--core-typography-label-xs-size) /`; đệm `padding: tp.$padding-block tp.$padding-inline;`; chuỗi `animation: core-tooltip-in var(--core-motion-duration-fast) var(--core-motion-ease-standard);` — không còn `--core-elevation-overlay`, `--core-motion-ease-enter` | Chưa đối chiếu trọn từng token với bảng *Token dùng*; số đo đệm, khe trong `_token.scss` thuộc §12.4 — `frontend-expert` đối chiếu |
| Đóng khi cuộn | **Có** (đọc mã 2026-11-17): `tooltip.ts`, chuỗi `class DongKhiCuon implements ScrollStrategy` — đóng khi một vùng cuộn đã đăng ký cuộn (như `scrollStrategies.close()`), trừ cuộn do chính lần focus vừa mở lời chú gây ra (chuỗi `NHUONG_CUON_MS`: Tab tới phần tử dưới nếp gấp thì lời chú ở lại và định vị lại). Một lời chú một lúc: chuỗi `CoreTooltip.dangHien?.hide();`. Ca ghim: `tooltip.spec.ts`, chuỗi `lời chú vừa mở bằng focus không đóng vì cuộn do chính lần focus` | — |
| Chế độ ủy quyền | **Có** (đọc mã 2026-11-23): `src/FE/src/app/shared/components/tooltip/src/tooltip.ts`, chuỗi `readonly coreTooltipDelegate = input<string \| null>(null);`; chữ và điều kiện hiện ở `tooltip-uy-quyen.ts` cùng thư mục, hàm `chuCuaO` (nội dung chữ), hàm `biCat` (chỉ khi bị cắt); nơi dùng: `src/FE/src/app/shared/components/data-grid/data-grid.component.html`, chuỗi `coreTooltipDelegate="td.o, th.o"` | Nguồn chữ từ thuộc tính `data-core-tooltip-text` (2026-11-23, mục *API*) chưa có — `frontend-expert` |

Mục không có tên trong bảng thì chưa ai đối chiếu với mã.

**Nền:** tự dựng, trên `@angular/cdk/overlay` — `flexibleConnectedTo`, `withPush`, chiến lược cuộn `close`. Định vị một lớp nổi khi trang cuộn hay khi nó chạm mép màn hình là hành vi "khó" của [`../COMPONENTS.md`](../COMPONENTS.md) §4; bản cũ giao việc đó cho PrimeNG, bản mới giao cho CDK — gói đã có sẵn. Cái bị bỏ theo: ba cách đi vòng mà bản cũ phải trả vì nền thư viện (hình dạng bọc thay cho `for`, hai kênh tách nhau, `focusin` thay cho `focus`) — lý do mất cùng nền. Thư mục `src/FE/src/app/shared/components/tooltip/`; tệp chính `tooltip.directive.ts`, lớp `TooltipDirective`, selector `[coreTooltip]` ([`../../quy-uoc/fe-ui-conventions.md`](../../quy-uoc/fe-ui-conventions.md) §1.5; giữ selector thuộc tính theo ADR-0131 quyết định 7).

**Mốc nguồn:** HIG `offering-help` — macOS; `buttons` — macOS (đọc 2026-11-16); giá trị: bản xem trước đã duyệt 2026-11-13, khối "Tooltip"; token: nhóm `--core-tooltip-*`.

---

## Mục đích

Hiện một dòng chú ngắn cho một phần tử nhận focus được, khi và chỉ khi người dùng tỏ ý muốn biết thêm.

## Khi nào dùng / khi nào KHÔNG dùng

| Dùng | Không dùng |
| --- | --- |
| Hiện tên đầy đủ của một nút chỉ có icon, hoặc nhãn một mục nav khi thanh điều hướng thu còn dải icon | 🛑 **Làm nhãn duy nhất** cho nút chỉ có icon. Nhãn là việc của `aria-label` — ràng buộc cứng ngay dưới |
| Nói vì sao một control đang bị khoá: "Chỉ trưởng phòng mới duyệt được đơn này" | 🛑 Thông tin người dùng **cần** để hoàn thành việc (định dạng nhập, quy tắc mật khẩu) → dòng gợi ý của `form-field`, luôn nhìn thấy |
| Hiện giá trị đầy đủ của ô bảng bị cắt bằng dấu ba chấm — một chỉ thị ở chế độ ủy quyền đặt trên cả thân bảng (`coreTooltipDelegate`), không `coreTooltip` từng ô; chỉ đo ô đang rê chuột hay nhận focus, không đo mọi ô | 🛑 Nội dung có liên kết, nút, hay phải đọc lâu → [`Popover.md`](./Popover.md) |
| Giải thích một icon trạng thái trong ô bảng | 🛑 Thông báo lỗi → lỗi của `form-field` hoặc [`Alert.md`](./Alert.md) |
| | 🛑 Phần tử **không nhận focus** (`span`, ô bảng thường): người dùng bàn phím không mở được lời chú — chỉ chấp nhận khi lời chú là phần bổ sung thuần tuý cho chuột, xem hàng 18 bảng hành vi |

### Ràng buộc cứng — tooltip không bao giờ là nhãn

🛑 **Tooltip KHÔNG thay được `aria-label`.** Ba lý do, mỗi lý do đủ để một mình quyết định:

1. Nhiều hiện thực không hiện tooltip khi phần tử nhận focus bằng bàn phím — người dùng bàn phím không bao giờ thấy nó.
2. Nó biến mất ngay khi chạm, nên trên thiết bị cảm ứng nó gần như không tồn tại.
3. Trình đọc màn hình đọc nhãn, không đọc lớp nổi.

Tooltip là thứ **bổ sung** cho một phần tử đã có nhãn. Khi chữ tooltip **bằng** tên truy cập của phần tử (nút icon có `aria-label` cùng chữ) thì directive không nối `aria-describedby`, để trình đọc màn hình không đọc hai lần.

## Biến thể

**Một biến thể.** Nền `--core-tooltip-bg`, chữ `--core-tooltip-text`, kiểu chữ `--core-typography-label-xs-size`/`-weight`, bề rộng tối đa `--core-tooltip-max-width`, tự xuống dòng. Nội dung: một câu ngắn, không chấm câu nếu chỉ là cụm từ — "Xuất file Excel", "Sửa hồ sơ".

🛑 **Không có biến thể mang màu trạng thái.** Một tooltip đỏ trông như thông báo lỗi trong khi nó chỉ là lời chú.

Hướng — chỉ là hướng **ưu tiên**; directive tự lật sang phía đối diện khi thiếu chỗ và đẩy vào trong khung nhìn:

| `coreTooltipPosition` | Phía ưu tiên | Lật sang |
| --- | --- | --- |
| `top` | Trên, căn giữa | Dưới |
| `bottom` | Dưới, căn giữa | Trên |
| `start` | Đầu dòng (trái ở LTR) | Cuối |
| `end` | Cuối dòng | Đầu |

`start`/`end` theo toạ độ logic của CDK, đổi theo chiều chữ của trang.

## Kích thước

`Tooltip` không phải control, không dùng thang `--core-size-control-*` — chiều cao sinh ra từ cỡ chữ và đệm.

| Khoản | Token |
| --- | --- |
| Chữ | `--core-typography-label-xs-size`/`-weight` — cỡ nhỏ, không nhỏ hơn |
| Đệm | `--core-tooltip-padding-block` dọc, `--core-tooltip-padding-inline` ngang |
| Bo góc | `--core-tooltip-radius` |
| Bề rộng tối đa | `--core-tooltip-max-width`; quá thì xuống dòng |
| Đổ bóng, viền | Không — nền đảo đã tách khỏi bề mặt |
| Khoảng cách tới phần tử neo | `--core-tooltip-offset`, cả bốn hướng |

Một cỡ duy nhất, có chủ đích: tooltip luôn là chữ phụ đứng cạnh thứ khác; nhiều cỡ là mời người ta dùng nó làm tiêu đề.

## Trạng thái

| Trạng thái | Xử lý | Áp dụng |
| --- | --- | --- |
| `default` | Ẩn. Hiện: nền `--core-tooltip-bg`, chữ `--core-tooltip-text`; không viền, không bóng. Chế độ màu cưỡng bức: viền hệ thống để panel không biến mất | Có |
| `hover` | **Đây chính là cơ chế hiện bằng chuột**, không phải hình thức riêng. Hiện sau `coreTooltipDelay` (mặc định theo `--core-motion-delay-tooltip`); rê chuột **vào** panel thì panel giữ mở (WCAG 1.4.13, hoverable); rời chuột khỏi phần tử neo hay khỏi panel thì đóng sau một khoảng ngắn. Chỉ chạy trên thiết bị rê được — bọc trong điều kiện `(hover: hover)`, 🛑 **chỉ đường chuột**: hộp mở bằng bàn phím vẫn hiện trên máy bảng có bàn phím rời | Có |
| `focus-visible` | Phần tử neo nhận focus (`focusin`) → hiện **ngay**, đồng bộ, không chờ — người dùng bàn phím đã chủ động đi tới đó. Mất focus (`focusout`) → đóng | Có |
| `active` | Bấm vào phần tử neo thì đóng panel. Tooltip bản thân không bấm được nên không có trạng thái đang-bị-nhấn | Có |
| `disabled` | `coreTooltipDisabled` tắt tooltip mà không phải gỡ khỏi template. Phần tử neo bị khoá thì tooltip **vẫn phải hiện** — ca dùng chính là giải thích lý do khoá; một nút khoá dùng `aria-disabled` thay cho `disabled` để vẫn nhận focus | Có |
| `loading` | **Không áp dụng.** Nội dung là chữ tĩnh truyền lúc dựng; cần tải mới có nội dung thì đó là popover | — |
| `error` | **Không áp dụng.** Tooltip không mang lỗi | — |
| `empty` | Chữ rỗng (sau `trim`) thì **không dựng gì** — không hiện hộp rỗng, không nối `aria-describedby`. Hành vi bắt buộc: chuỗi dịch thiếu khoá trả về rỗng, và một hộp đen nhỏ nhảy ra giữa màn hình là lỗi rất khó truy | Có |

**Chuyển động.** Hiện và ẩn: `opacity` theo `--core-motion-duration-fast`, không trượt, không phóng; hiện bằng chuột thì chờ `--core-motion-delay-tooltip` ([`../DESIGN.md`](../DESIGN.md) §7). Giảm chuyển động: mục *Giảm chuyển động* cùng tệp — thời lượng về 0, không nhánh riêng. Mức Rõ ([ADR-0173](../../adr/0173-nhanh-du-an-chuyen-dong-muc-ro-tran-350-ms-chieu-ra-theo-duong-dong-cua-cdk-chuyen-trang-view-transitions-goc-do-tren-gpu-vuot-ngan-sach-thi-giam-dung-cho.md), chỉ trên nhánh dự án) **không đổi** lời chú: vẫn hàng *Tooltip* riêng của §7, không theo nhịp lớp nổi neo, không phóng, không chiều ra riêng (xác nhận 2026-11-26).

## Token dùng

Tầng component — [`../DESIGN.md`](../DESIGN.md) §12.4 hàng `tooltip`, không chép giá trị:

| Nhóm | Token (mặc định) |
| --- | --- |
| Màu, hình | `--core-tooltip-bg` → `--core-color-bg-inverse`; `--core-tooltip-text` → `--core-color-text-inverse`; `--core-tooltip-radius` → `--core-radius-tooltip`; `--core-tooltip-max-width` → `--core-layout-item-min-lg` |
| Đệm, khe | `--core-tooltip-padding-block` · `--core-tooltip-padding-inline` · `--core-tooltip-offset` |

Ngữ nghĩa dùng thẳng: `--core-typography-label-xs-size`, `--core-typography-label-xs-weight`, `--core-typography-leading`, `--core-motion-duration-fast`, `--core-motion-delay-tooltip`.

Lớp xếp chồng: lớp nổi đi qua CDK và nằm ở top layer khi trình duyệt hỗ trợ popover; không component nào ghi `z-index` bằng số — [`../DESIGN.md`](../DESIGN.md) §6.4, luật 1 (tooltip mở từ trong `dialog` hiện trên hộp).

## Responsive

Không có ngưỡng `$bp-*` riêng.

| Điều kiện | Hành vi |
| --- | --- |
| Thiếu chỗ ở hướng ưu tiên | Lật sang phía đối diện; `withPush` giữ trong khung nhìn |
| Thiết bị không rê được (`(hover: none)`) | Đường chuột bị bỏ qua; đường bàn phím vẫn hiện. Không có long-press hay chạm-giữ: mọi cách giả lập tạo ra một nút hành xử khác mọi nút còn lại. Cái giá nói thẳng: **thông tin chỉ có trong tooltip là thông tin người dùng cảm ứng không bao giờ thấy** — lý do luật *không đặt thông tin bắt buộc vào tooltip* |
| Cuộn trang | Panel **đóng**; xem hàng 17 bảng hành vi |

## Accessibility

| Khoản | Yêu cầu |
| --- | --- |
| Vai trò | Panel mang `role="tooltip"` và `id` duy nhất, chỉ chứa chữ. Phần tử neo trỏ tới nó bằng `aria-describedby` — **không** bằng `aria-labelledby` |
| Khi nào nối | Chỉ **khi panel đang hiện**, và chỉ khi chữ khác tên truy cập của phần tử neo — tên tính từ `aria-label`, `aria-labelledby`, hoặc nội dung chữ. Panel đóng thì gỡ đúng `id` của mình, giữ nguyên các `id` khác trong `aria-describedby`. Focus hiện panel đồng bộ, nên mô tả đã có mặt khi trình đọc màn hình đọc control |
| Quan hệ với nhãn | Tooltip mô tả thêm, không thay nhãn — phần tử neo tự có nhãn hợp lệ trước đã |
| Nội dung tương tác | 🛑 Không bao giờ: không liên kết, không nút |
| WCAG 1.4.13 | Hoverable (chuột vào được panel), dismissible (`Escape`), persistent (giữ tới khi rời hover và focus) |
| Chữ | Nơi gọi truyền chuỗi đã qua i18n; chuỗi dài hơn ở ngôn ngữ khác vẫn phải vừa hai dòng |

### Phần tử neo là một component Core

🛑 **`aria-describedby` phải nằm trên phần tử NHẬN FOCUS, không trên phần tử được gắn directive.** Hai thứ là một khi neo là `<button>` hay `<span tabindex="0">`; chúng không là một khi neo là component Core tự dựng control bên trong — `core-checkbox` ([`Checkbox.md`](./Checkbox.md)), `form-field`, `combobox`: thuộc tính rơi lên host của component, còn focus ở `<input>` bên trong, và trình đọc màn hình không đọc gì cả.

| Khoản | Luật |
| --- | --- |
| Nhận biết | Phần tử neo có selector dạng component — tên thẻ có dấu gạch ngang |
| Ai ghi (2026-11-12) | **Directive tự ghi** `aria-describedby` lên phần tử **đang giữ focus** trong vỏ — đích của `focusin`; hiện bằng rê chuột thì phần tử đang focus trong vỏ, không có thì chính vỏ. Đổi phần tử thì gỡ mô tả ở phần tử cũ. Nơi dùng **không** nối `describedBy` hay đọc `describedById` nữa — hai thứ đó không còn trong API. Phần tử mang `[coreTooltip]` tự nhận focus thì không đổi gì |
| Nhiều nguồn mô tả | Directive **thêm** `id` của mình vào cuối `aria-describedby` đang có (không ghi đè); `id` dòng lỗi và gợi ý do component tự đặt nên đứng **trước**, `id` lời chú **sau** — thứ đang chặn người dùng đi tiếp phải được đọc trước |
| Quên nối | Không còn chỗ quên: việc nối nằm trong directive. Ca ghim: hai ca của khối `CoreTooltip on a wrapper around the focused control` ở `tooltip/src/tooltip.spec.ts` |

Quyết định này **đổi hành vi chung** của tooltip so với hợp đồng 2026-11-10 (`describedBy` do component ghi) — lý do `nghiep-vu`: giữ chức năng đọc lý do khoá của ô khoá ở màn ma trận phân quyền.

### Bản đồ phím

Mẫu WAI-ARIA APG *Tooltip*. Tooltip không phải điểm dừng Tab — phím do phần tử neo nhận.

| Phím | Hành vi |
| --- | --- |
| `Tab` / `Shift+Tab` | Focus vào phần tử neo → panel hiện ngay; rời focus → đóng |
| `Escape` | Đóng panel; **focus ở nguyên phần tử neo**. Bắt ở `document` ở pha capture, và chỉ khi panel đang mở: sự kiện bị chặn lan truyền, nên `Escape` **chỉ** đóng tooltip, không đóng thêm `drawer`, `dialog` hay `menu` bao quanh. Bấm `Escape` lần nữa mới đóng chúng |

## API

Directive `CoreTooltip`, selector `[coreTooltip]`, không `exportAs`. Panel là `CoreTooltipPanel` (`core-tooltip-panel`) nội bộ, xuất ra để overlay dựng.

Checklist ở [`../../wiki-core/fe/05-component-library.md`](../../wiki-core/fe/05-component-library.md) §6.1, luật F70 — đúng tám dòng:

| # | Mục | Có / không áp dụng | Tên input, output, slot, khoá dịch, token hoặc lý do |
| --- | --- | --- | --- |
| 1 | Bốn quy ước | Có | `input()` dạng hàm; không `input.required` — rỗng là hợp lệ và tắt tooltip; tên trung tính nghiệp vụ; không `ViewChild` |
| 2 | Điểm mở rộng bằng content projection | Không áp dụng | nội dung là chuỗi một câu; nội dung giàu thuộc [`Popover.md`](./Popover.md) |
| 3 | `ControlValueAccessor` | Không áp dụng | không phải control biểu mẫu |
| 4 | `input()`, `model()`, `output()` | Có | năm `input()`; không `model()` — trạng thái mở không là hợp đồng công khai, đọc bằng `show()`/`hide()`; không `output()` |
| 5 | Chuỗi ghi đè qua khoá dịch | Không áp dụng | không chuỗi mặc định; chữ do nơi gọi truyền đã dịch |
| 6 | Token tầng component | Có | nhóm `--core-tooltip-*` ở bảng *Token dùng*, hàng `tooltip` ở [`../DESIGN.md`](../DESIGN.md) §12.4 |
| 7 | Harness | Chưa có | nợ — mục *Harness* |
| 8 | API công khai ổn định | Có | Đổi tên hay giá trị mặc định của một input là thay đổi phá vỡ: mục *Dự án phải làm gì* trong `CHANGELOG.md` ([`../../quy-uoc/repo-artifact.md`](../../quy-uoc/repo-artifact.md) §15.2) |

Chi tiết:

| Tên | Chiều | Kiểu | Mặc định | Ghi chú |
| --- | --- | --- | --- | --- |
| `coreTooltip` | `input` | `string` | `''` | Nội dung. Rỗng sau `trim` thì không dựng gì. Đổi khi panel đang hiện thì panel cập nhật theo |
| `coreTooltipPosition` | `input` | `'top' \| 'bottom' \| 'start' \| 'end'` | `'top'` | Hướng ưu tiên |
| `coreTooltipDisabled` | `input` | `boolean` | `false` | Tắt mà không gỡ khỏi template |
| `coreTooltipDelay` | `input` | `number` | giá trị của `--core-motion-delay-tooltip` | Mili-giây, **chỉ cho chuột**; bàn phím luôn hiện ngay. Tham số hành vi chỉ đi vào TypeScript — cách đọc token: `Cần chốt` #5 |
| `coreTooltipDelegate` | `input` | `string \| null` | `null` | **Chế độ ủy quyền:** chuỗi là bộ chọn CSS của các phần tử con nhận lời chú; chỉ thị đặt trên một phần tử chứa (thân bảng), nghe `pointerover`, `focusin` ở phần tử chứa và dựng một panel dùng chung cho phần tử khớp. `null` = chế độ thường (lời chú của chính phần tử mang chỉ thị). Dùng cho ô bị cắt của lưới: ô không cần chỉ thị riêng. Chữ là nội dung chữ của ô, đã có sẵn trong DOM nên **không nối `aria-describedby`** (không đọc đôi) — lời chú ở đây là phần bổ sung cho chuột; hướng, độ trễ, `Esc`, đóng khi cuộn theo chế độ thường. 🚧 **Nguồn chữ thứ hai (người dùng chốt 2026-11-23; chưa vào mã — bảng đầu tệp, hàng *Chế độ ủy quyền*):** phần tử khớp mang thuộc tính `data-core-tooltip-text` thì chữ lời chú là giá trị thuộc tính và lời chú hiện **không cần** phần tử bị cắt — dùng cho phần tử thu gọn như chữ "+n" của một danh sách nhãn; nơi dùng phải đặt cùng nội dung đó cho trình đọc màn hình bằng chữ ẩn thị giác trong DOM, vì lời chú ủy quyền không nối `aria-describedby`. Cú pháp bộ chọn chờ `Cần chốt` #7 |
| `show()` · `hide()` | phương thức | `(event?: Event) => void` · `() => void` | — | Mở, đóng bằng mã; `show` nhận `focusin` đã mở nó để chọn phần tử nhận mô tả |
| ~~`describedById`~~ | — | — | — | **Bỏ**: directive tự nối mô tả, không còn bề mặt công khai |
| ~~`TOOLTIP_DEFAULT_OPTIONS`~~ | — | — | — | **Bỏ** — không có trong mã sinh; mặc định độ trễ và hướng nằm ở chính hai input. Dự án đổi nhịp thì truyền `coreTooltipDelay` ở nơi gắn |

Không có `output()`: tooltip không phát sự kiện, nó không phải điểm tương tác.

Directive gắn lên chính phần tử neo nên **không thêm hộp** vào bố cục — khác lớp bọc của bản cũ, vốn buộc host `inline-flex` và đúng một phần tử chiếu vào.

Tooltip không nhận nội dung giàu hơn một chuỗi. Nội dung giàu hay bấm được là việc của `popover`, không phải tooltip.

### Khoá i18n

Không áp dụng — directive không có chuỗi mặc định. Mọi chữ tooltip do nơi gọi dịch trước khi truyền, và chữ rỗng thì tooltip không dựng gì.

### Harness

**Không có harness ở mã** — không tệp `*.harness.ts` dưới `src/FE/src/app/shared/components/tooltip/` (đọc mã 2026-11-12); entry point NXT không mang harness.

**Nợ — `test-engineer` quyết cần hay không, `frontend-expert` dựng:** `TooltipHarness` (`[coreTooltip]`) khi ca nơi dùng cần — rê chuột, rời chuột, focus, rời focus, `Escape`; đọc trạng thái hiện và chữ của panel. Panel nằm trong vùng chứa overlay ngoài cây của host, nên harness tìm nó bằng `documentRootLocatorFactory()`. Đợi độ trễ chuột thuộc harness (`forceStabilize`), không thuộc nơi dùng; spec đặt `coreTooltipDelay` nhỏ nếu cần, không dùng `fakeAsync` (ADR-0130).

## Ngoại lệ so với nguồn hình thức

Không có. Chuẩn đo là `offering-help` — macOS đã dịch theo [`../DESIGN.md`](../DESIGN.md) §1.2. Hiện khi focus bằng bàn phím ngay, `Esc` đóng, chuột vào được panel, không tự tắt: luật web LW2 (hàng 43), không lặp ở đây. Panel xuống dòng khi quá `--core-tooltip-max-width`: `offering-help` chỉ đòi lời chú ngắn, không đòi một dòng. Phần tử nhận `aria-describedby` là phần tử đang giữ focus trong vỏ: hàng 74, luật web LW9; ca ma trận phân quyền đọc lý do khoá là hàng 68 (lệnh không làm được kèm lý do).

## Ổn định bố cục, hiệu năng

- **Bố cục:** tooltip là lớp nổi neo qua CDK, không chiếm chỗ; hiện, ẩn, lật hướng, đóng khi cuộn đều không đổi kích thước hay vị trí của phần tử neo và phần tử liền kề; directive không thêm hộp vào bố cục.
- **Hiệu năng:** theo [ADR-0146](../../adr/0146-ngan-sach-hieu-nang-fe-co-trang-toi-da-100-dom-luoi-3000-do-cpu-4x-tren-may-dev-cam-backdrop-filter-bong-hai-lop.md): không `backdrop-filter`, không bóng; chuyển động chỉ `opacity`.

## Do / Don't

- ✅ Coi tooltip là thứ **thêm vào**, không phải thứ mang thông tin duy nhất.
- ✅ Gắn lên phần tử nhận focus: nút, liên kết, control.
- ✅ Giải thích nút bị vô hiệu bằng lý do cụ thể — và dùng `aria-disabled` (không `disabled`) hay `readonly` để phần tử vẫn nhận focus và lý do tới được người dùng bàn phím.
- ✅ Giữ nội dung trong hai dòng; không lặp lại nhãn đã hiển thị.
- ✅ Gắn `coreTooltip` lên vỏ hay lên chính control: directive tự nối mô tả vào phần tử đang giữ focus.
- ❌ Không dùng tooltip làm nhãn cho nút icon: luôn có `aria-label`.
- ❌ Không gắn tooltip lên nút đã có chữ thấy được — nó chỉ lặp lại tên; nút chỉ icon thì lời chú tả hành động (hàng 43 bảng dịch). Nút chỉ icon thì nơi dùng tự gắn `coreTooltip` — `Button` không tự dựng tooltip; người dùng chốt 2026-11-16, [`Button.md`](./Button.md) *Cần chốt* 7.
- ❌ Không đặt liên kết, nút, hay bất cứ thứ gì bấm được vào trong.
- ❌ Không tô màu trạng thái cho tooltip.
- ❌ Không đặt thông tin bắt buộc phải biết vào tooltip: người dùng cảm ứng không bao giờ thấy nó.
- ❌ Không tự ghi `aria-describedby` cho lời chú ở nơi dùng — directive đã ghi.
- ❌ Không ghi `z-index` bằng số cho lớp nổi.

## Cần chốt

| # | Câu hỏi | Ai trả lời được |
| --- | --- | --- |
| 1 | **Đã chốt 2026-11-13:** khoảng cách panel – phần tử neo là token `--core-tooltip-offset` ở [`../DESIGN.md`](../DESIGN.md) §12.4, áp cả bốn hướng; mã còn 6px và 8px viết cứng trong TypeScript — `frontend-expert` đổi theo token | Đã trả lời |
| 2 | Các vùng cuộn của khung ứng dụng — `main` và khung bảng — không phải `window`. Chiến lược cuộn `close` của CDK chỉ theo dõi vùng cuộn đã đăng ký `cdkScrollable`; thiếu thì panel **không đóng** và trôi khỏi neo khi cuộn. Việc đăng ký thuộc spec `app-shell` và `Table` | `design-expert`, lượt `app-shell` (pha 4) và `Table`; `frontend-expert` khi dựng |
| 3 | ~~Ma trận phân quyền gắn tooltip lên một `<span>` không nhận focus để hiện mã quyền~~ — người dùng và trình đọc màn hình chỉ dùng bàn phím không xem được mã quyền (WCAG 2.1.1 và 1.4.13, [`../../wiki-core/fe/15-accessibility.md`](../../wiki-core/fe/15-accessibility.md)) | **Đã đóng 2026-11-11** (phiên chính chốt, `docs/Design/CLAUDE.md` §5 — Design là nguồn): ma trận **hiện `code` thành dòng phụ dưới nhãn và bỏ tooltip** — mã luôn thấy, không cần điểm dừng Tab; thay cho cách "giữ tooltip + `tabindex="0"`" chốt sáng cùng ngày. Đã dựng: `src/FE/src/app/platform/quan-tri/phan-quyen/pages/ma-tran/ma-tran-phan-quyen.page.html`, chuỗi `<span class="ma-tran__ma">{{ hang.code }}</span>` (đọc mã 2026-11-11); màn ma trận đã bỏ 2026-11-18 (ADR-0159), tệp spec của nó là tài liệu lịch sử |
| 4 | **Đã trả lời 2026-11-16 (người dùng):** hướng mặc định của `coreTooltipPosition` là `top`; CDK tự lật xuống ở thanh trên | Đã trả lời |
| 5 | `--core-motion-delay-tooltip` là token CSS còn `coreTooltipDelay` đi vào TypeScript: đọc token lúc chạy hay chốt hằng số trùng giá trị token (mã hôm nay 300 ms, token 350 ms) | `frontend-expert`; `architect` nếu chạm ranh giới `core/` ↔ `shared/` |
| 6 | **Đã trả lời 2026-11-16 (người dùng):** hiện ngay khi focus và xuống dòng khi quá bề rộng tối đa (từng là ngoại lệ #1, #3, `tro-nang`; từ lượt ADR-0153 thuộc LW2, hàng ngoại lệ gỡ) | Đã trả lời |
| 7 | Cú pháp chế độ ủy quyền `coreTooltipDelegate`: bộ chọn CSS của phần tử con có đủ không, hay cần chỉ rõ nguồn chữ (nội dung chữ hay một thuộc tính `data-*`) và điều kiện hiện (chỉ khi ô bị cắt: `scrollWidth` lớn hơn `clientWidth`)? Đề xuất: bộ chọn CSS, chữ lấy từ nội dung chữ của ô, chỉ hiện khi ô bị cắt | `frontend-expert` cùng spec [`DataGrid.md`](./DataGrid.md) |

## Danh sách hành vi của bản cũ và phân loại

[ADR-0131](../../adr/0131-thay-primeng-bang-component-tu-so-huu-theo-nxt-design-go-primeng-trong-lo-dau-roi-thay-tai-cho-trong-shared-components.md) quyết định 17, [`../../wiki-core/fe/05-component-library.md`](../../wiki-core/fe/05-component-library.md) §11.2. Nguồn: spec `Tooltip` cũ, unit test của lớp bọc cũ, các spec ghim ở `platform/`, `e2e/giu-hanh-vi/`, khảo sát API 2026-11-09.

Viết tắt tệp ca, đường dẫn tính từ `src/FE/`: **[TC]** = `src/app/shared/ui/tooltip/tooltip.component.spec.ts` — tệp ca của bản cũ, đã xoá cùng bản cũ 2026-11-10; tên ca ở bảng giữ làm nguồn gốc hành vi; **[TN]** = `src/app/shared/ui/tooltip/tooltip-noi-dung.spec.ts` — tệp ca của bản cũ, đã xoá cùng bản cũ 2026-11-10; tên ca ở bảng giữ làm nguồn gốc hành vi; **[VT]** = `src/app/platform/quan-tri/vai-tro/pages/danh-sach/danh-sach-vai-tro.giu-hanh-vi-tooltip.spec.ts`; **[MT-TT]** = `src/app/platform/quan-tri/phan-quyen/pages/ma-tran/ma-tran-phan-quyen.giu-hanh-vi-tooltip.spec.ts`; **[MT-NL]** = `src/app/platform/quan-tri/phan-quyen/pages/ma-tran/ma-tran-phan-quyen.page.giu-hanh-vi-nhap-lieu.spec.ts`; **[E2E]** = `e2e/giu-hanh-vi/lop-noi-menu-tooltip.spec.ts`. Nơi dùng hôm nay: `ma-tran-phan-quyen.page.html` (mã quyền, lý do ô khoá), `filter-chip.component.html` (lý do chip khoá), và mục menu khoá — chủ là [`Menu.md`](./Menu.md).

| # | Hành vi của bản cũ | Phân loại | Ca đang ghim |
| --- | --- | --- | --- |
| 1 | Focus bàn phím hiện lời chú **ngay**; rê chuột phải chờ độ trễ; rê qua rồi rời trước hết độ trễ thì không bao giờ hiện | **giữ** | [TC] `nút bên trong nhận focus bàn phím → hộp nổi hiện NGAY (không chờ delay)`; `rê chuột thì PHẢI chờ — cùng một hộp, hai nguồn mở khác nhau`. [VT] `focus bàn phím vào chip → hộp lời chú hiện NGAY (không chờ độ trễ của chuột)`; `rê chuột lên chip → hộp lời chú hiện đúng lý do, KHÔNG hiện ngay mà sau một độ trễ`. [MT-TT] `rê chuột lên ô khoá → hộp lời chú hiện đúng lý do, KHÔNG hiện ngay mà sau một độ trễ`; `rê qua rồi rời trước hết độ trễ → hộp lời chú không bao giờ hiện (con trỏ chỉ đi ngang)` |
| 2 | Độ trễ chuột `320` ms (hằng `TOOLTIP_DELAY_CHUOT_MS`) — spec cũ ghi con số kế thừa từ `--dur-slow`, chưa ai đo | **bỏ có chủ đích.** theo NXT: `300` ms. Chênh 20 ms, không đo được bằng mắt; bỏ luôn lý do mượn nghĩa của `--dur-slow` | [TC] `mặc định của input delay là hằng số trỏ về spec, không phải một con số rải trong template` — đổi giá trị mong đợi, chỗ trỏ về `TOOLTIP_DEFAULT_OPTIONS` |
| 3 | `Escape` đóng lời chú mà không lấy mất focus | **giữ.** Thêm theo NXT: `Escape` chỉ đóng tooltip, không đóng `drawer`/`dialog` bao quanh (câu hỏi "tooltip nằm trong `FilterPanel`") | [TC] `Escape đóng hộp nổi mà KHÔNG lấy mất focus khỏi phần tử neo`. [VT] `Escape khi hộp đang hiện → hộp ẩn nhưng focus VẪN ở chip`. Ca *tooltip trong drawer: `Escape` đóng tooltip, drawer ở lại*: *chưa có ca* |
| 4 | Rời focus khỏi phần tử neo thì đóng | **giữ** | [TC] `rời focus ra ngoài lớp bọc → hộp nổi đóng`. [VT] `rời focus khỏi chip → hộp lời chú ẩn` |
| 5 | Rời chuột khỏi phần tử neo thì đóng | **giữ.** NXT thêm: chuột vào panel thì panel giữ mở, đóng sau một khoảng ngắn khi rời cả hai | [MT-TT] `rời chuột khỏi ô khoá → hộp lời chú biến mất`; `rời chuột khỏi tên quyền → hộp lời chú biến mất` |
| 6 | Chữ rỗng thì không dựng gì: không hộp, không mô tả, focus không mở hộp | **giữ** | [TC] `nội dung rỗng → không dựng gì: không phần tử mô tả, focus không mở hộp` — đổi phép đo, hết phần tử mô tả thường trực. [MT-TT] `ô KHÔNG khoá (…): không mô tả nào — chữ rỗng thì không dựng gì`; `rê chuột lên ô KHÔNG khoá → không hộp lời chú nào`; `ô khác của vai trò hệ thống (quyền đọc người dùng) không khoá → không mô tả` |
| 7 | `disabled` tắt lời chú và bật lại được mà không gỡ khỏi template | **giữ** | [TC] `disabled tắt cả hai kênh, và bật lại được mà không phải gỡ khỏi template` — đổi phép đo, hết "hai kênh" |
| 8 | **Mô tả thường trực — "kênh nghe".** Phần tử `.sr-only role="tooltip"` luôn có mặt, `aria-describedby` gắn thường trực, nên lời chú tới trình đọc màn hình kể cả khi hộp chưa bao giờ hiện | **bỏ có chủ đích.** theo NXT: panel và `aria-describedby` chỉ có khi tooltip hiện (focus hiện đồng bộ nên mô tả có mặt khi control được đọc). Thua gì: người dùng trình đọc màn hình duyệt bằng con trỏ ảo, không đưa focus vào control, không nghe lời chú. Bù: ô khoá của ma trận chuyển sang `readonly` nhận focus (hàng 5 của [`Checkbox.md`](./Checkbox.md)), chip khoá đã có `tabindex="0"`. Nếu người dùng không duyệt: giữ mô tả thường trực bằng `AriaDescriber` của `@angular/cdk/a11y` qua một input `appTooltipDescription: 'khi-hien' \| 'luon'` — thêm vào bảng API | [TC] `aria-describedby của phần tử neo trỏ đúng phần tử mô tả — không trỏ vào hộp nổi`. [VT] `chip đơn vị: phần tử neo mang mô tả = lý do khoá, có sẵn từ đầu (kênh nghe)`. [MT-TT] `ô khoá (…): <input> thật mang mô tả = lý do khoá, có sẵn từ đầu`. [MT-NL] `lý do khoá được NỐI vào ô qua aria-describedby: mô tả của ô khoá là câu lý do` — bốn ca đổi **thời điểm** đo: sau khi focus, không lúc nghỉ |
| 9 | Phần tử neo là component Core: `aria-describedby` nằm trên phần tử nhận focus bên trong; lớp bọc thôi ghi lên host; quên nối thì báo lúc phát triển | **giữ ý, đổi cơ chế (2026-11-12).** Directive tự nối vào phần tử đang giữ focus; không còn `describedBy`, `describedById` và cảnh báo "quên nối". Hợp đồng ở mục *Phần tử neo là một component Core* | [TC] `lớp bọc KHÔNG ghi lên host component; id đi tới <input> thật qua describedBy`; `nơi gọi QUÊN nối describedBy → báo lúc phát triển, không im lặng`. [TN] `laComponent — dấu hiệu "neo tự dựng control bên trong"` (hai ca); `daNoiMoTa` (bốn ca); `cảnh báo lúc phát triển — im lặng là cách lời chú biến mất mà không ai biết` (ba ca) |
| 10 | Lớp bọc đòi **đúng MỘT phần tử chiếu vào**, host có hộp riêng `inline-flex`, và báo lỗi lúc phát triển nếu nội dung chiếu sai | **bỏ có chủ đích.** hết đối tượng — directive gắn lên chính phần tử neo, không còn lớp bọc, không còn nội dung chiếu, không thêm hộp vào bố cục. Lý do tồn tại của ràng buộc (nền thư viện chỉ vào được qua host của lớp bọc) mất cùng nền | [TN] `doNoiDungChieuVao — §Hình dạng, ràng buộc 1` (bảy ca). [TC] `host có hộp riêng (inline-flex) — display: contents làm hình chữ nhật neo rỗng`; `nội dung chiếu vào không đúng một phần tử → không dựng tooltip nào và báo lỗi lúc phát triển` — xoá cùng bản cũ |
| 11 | `@media (hover: hover)` chỉ tắt đường chuột; hộp mở bằng bàn phím vẫn hiện trên thiết bị không rê được | **giữ** — NXT không nói tới thiết bị không rê được; luật này do CoreAndSkill chốt, đứng nguyên | *chưa có ca* — bản cũ chỉ ghim bằng khối CSS |
| 12 | Tắt phần nhìn dưới `$bp-sm`, phần mô tả ẩn còn nguyên | **bỏ có chủ đích.** NXT không có. Phần lớn ca màn nhỏ nay do hàng 11 lọc (thiết bị cảm ứng không rê được); phần còn lại — cửa sổ hẹp trên máy có chuột — hiện như bình thường. Hết phần mô tả thường trực nên vế "mô tả ẩn còn nguyên" mất cùng hàng 8 | *chưa có ca* |
| 13 | Mũi nhọn chỉ về phần tử neo là bắt buộc (spec cũ; PrimeNG vẽ sẵn) | **bỏ có chủ đích.** NXT không có mũi nhọn — panel cách neo một khe cố định và tự lật. Rủi ro đã ghi ở spec cũ: hai nút sát nhau thì không nói được lời chú cho nút nào | [E2E] `rê chuột lên tên quyền: hộp lời chú hiện sát tên quyền` — phép đo khoảng cách tới neo đổi theo khe mới |
| 14 | Hai biến thể `label`/`hint`, phân theo độ dài; mã cũ cho chúng trông giống hệt | **bỏ có chủ đích.** theo NXT, một biến thể; "một câu ngắn" là hướng dẫn nội dung, không phải input | *chưa có ca* |
| 15 | Hướng ưu tiên `top`/`bottom`/`left`/`right`, tự lật | **giữ.** Đổi tên hai giá trị `left`/`right` thành `start`/`end` theo toạ độ logic. Nơi dùng gọi hướng `left` (lý do mục menu khoá) đổi theo | *chưa có ca* |
| 16 | Lời chú mở từ trong `dialog` hiện **trên** hộp; thang lớp quyết thứ tự | **giữ** — CDK, top layer, lớp mở sau nằm trên: [`../DESIGN.md`](../DESIGN.md) §6.4 luật 1 | *chưa có ca* cho tooltip; ca thứ tự lớp ở `src/app/platform/shell/lop-chong.spec.ts` do `Toast` giữ |
| 17 | Cuộn vùng cuộn khi lời chú đang hiện: ẩn hẳn, hoặc vẫn sát chữ neo (ca chấp nhận cả hai) | **giữ** — theo NXT: **đóng** khi cuộn. Việc vùng cuộn đăng ký `cdkScrollable` thuộc `app-shell`, `Table` — `Cần chốt` #2 | [E2E] `cuộn vùng cuộn gần nhất khi lời chú đang hiện: ẩn hẳn hoặc vẫn sát chữ neo`. **F-04:** ca không khẳng định đã cuộn được — thêm `expect(await cuonCacVungCha(…)).toBeGreaterThan(0)` như ca của menu (việc của `test-engineer`) |
| 18 | Tooltip trên phần tử **không nhận focus**: mã quyền ở ma trận gắn lên một `<span>`, chỉ dùng được bằng chuột | **Nơi dùng ma trận đã bỏ tooltip** (phiên chính chốt 2026-11-11, `Cần chốt` #3): `code` là dòng phụ dưới nhãn — `ma-tran-phan-quyen.page.html`, chuỗi `<span class="ma-tran__ma">` (đọc mã 2026-11-11). Directive không đổi: nhận focus là việc của nơi dùng | [MT-TT] `mã quyền hiện ngay thành chữ thấy được dưới tên quyền — không đợi rê chuột, không dựng hộp lời chú nào` · lưới `mã quyền hiện thành chữ thấy được dưới tên quyền; Tab không dừng ở tên quyền và không có lời chú` |
| 19 | Chip lọc khoá nói lý do: `aria-disabled="true"` kèm `tabindex="0"` để vẫn tới được bằng bàn phím | **nơi dùng tự lo:** chip lọc (chủ: spec `filter`, hàng `filter` của [`../COMPONENTS.md`](../COMPONENTS.md) §3.1). Directive không đòi gì thêm | [VT] `chip đơn vị: nhận focus bàn phím (tabindex=0) và báo khoá bằng aria-disabled, không phải disabled`; `chưa tương tác → chưa có hộp lời chú nhìn thấy` |
| 20 | Lỗi bản cũ: lý do khoá của **mục menu** không hiện lời chú và mục không có `aria-describedby`; phím `↓` nhảy qua mục khoá (ca `it.fails` ở `danh-sach-vai-tro.giu-hanh-vi-menu.spec.ts`) | **giữ** — sửa lỗi cũ: mục menu khoá vẫn nhận focus và hiện lời chú bằng chính directive này. Chủ là [`Menu.md`](./Menu.md); đổi `it.fails` thành `it` khi bản mới làm đúng | hai ca `it.fails` ghi lời chú và `aria-describedby` của mục khoá; một ca `it.fails` ghi vòng `↑`/`↓` — ở `src/app/platform/quan-tri/vai-tro/pages/danh-sach/danh-sach-vai-tro.giu-hanh-vi-menu.spec.ts` |
| 21 | Hiện bằng mờ dần theo thời lượng **do thư viện quyết** (`250` ms); ẩn không chuyển tiếp; giảm chuyển động bỏ phần mờ dần | **giữ** ý — hiện mờ dần, giảm chuyển động bỏ. Thời lượng nay là token `--core-motion-duration-fast` (spec cũ nhường quyền cho thư viện; lý do mất cùng nền). Ẩn không chuyển tiếp — hàng đã nêu ở mục *Chuyển động* | *chưa có ca* |

## Lịch sử quyết định

| Ngày | Giá trị cũ → giá trị mới | Vì sao |
| --- | --- | --- |
| 2026-11-11 | Hình lời chú theo NXT → tham số Horizon; giữ cơ chế tự dựng làm ngoại lệ `tro-nang` | Fiori dùng `title` gốc; người dùng duyệt Q6 (lô 0b) |
| 2026-11-16 | Ngoại lệ #1, #3 chờ duyệt → đã duyệt; hướng mặc định `top` chốt; thêm chế độ ủy quyền `coreTooltipDelegate` cho thân bảng (cú pháp chờ `Cần chốt` #7) | Người dùng chốt `Cần chốt` #4, #6 và yêu cầu chế độ ủy quyền để ô bị cắt của `DataGrid` không cần chỉ thị từng ô |
| 2026-11-11 | Bảng *Độ lệch so với NXT* → bảng *Ngoại lệ so với Fiori* | Thứ bậc Fiori → NXT (ADR-0139, ADR-0140) |
| 2026-11-12 | `aria-describedby` do component Core ghi qua `describedBy` kèm `describedById` và cảnh báo quên nối → **directive tự ghi lên phần tử đang giữ focus**; token `TOOLTIP_DEFAULT_OPTIONS` không còn trong mã sinh (ghi ở bảng đầu tệp); harness không còn | Mã sinh về (lô 1–2) và đợt 1 component — **đổi hành vi chung**, nơi dùng không còn nối tay; phiên chính chốt theo uỷ quyền 2026-11-12 |
| 2026-11-12 | Mục *API dự kiến* còn tả `TOOLTIP_DEFAULT_OPTIONS`, `exportAs`, tên lớp `TooltipDirective`; mục *Harness* tả `TooltipHarness` như đã có → spec theo mã: mặc định ở chính input, không `exportAs`, lớp `CoreTooltip`; harness ghi là nợ | Mã sinh không mang các thứ đó; phiên chính chốt theo uỷ quyền 2026-11-12 — spec theo mã |
| 2026-11-13 | Hình lời chú theo tham số Horizon (bóng, bo theo Popover, nền chỉ báo) → hình iOS: nền `--core-color-bg-inverse`, bo `--core-radius-tooltip`, không bóng; hiện và ẩn mờ `--core-motion-duration-fast` sau `--core-motion-delay-tooltip`; khe `--core-tooltip-offset`; hai bảng ngoại lệ → bảng *Ngoại lệ so với nguồn hình thức* | ADR-0143 quyết định 5, 10, 11 |
| 2026-11-16 | Dòng *Mốc nguồn* theo bản xem trước → trỏ HIG `offering-help`, `buttons`; bốn hàng ngoại lệ gỡ vì đã là LW2, LW9 và hàng 43, 68, 74 của bảng dịch; thêm quy tắc không gắn tooltip lên nút đã có chữ | ADR-0153 quyết định 11, 12 |
| 2026-11-23 | Chế độ ủy quyền chỉ lấy chữ từ nội dung chữ của phần tử và chỉ hiện khi phần tử bị cắt → thêm nguồn chữ thứ hai: thuộc tính `data-core-tooltip-text`, hiện không cần bị cắt; bảng đầu tệp, hàng *Chế độ ủy quyền*: "Chưa có" → "Có" theo mã đọc cùng ngày | Người dùng chốt 2026-11-23: ô vai trò của lưới người dùng hiện nhãn vai trò đầu kèm "+n", rê chuột hiện đủ danh sách ([`../Screens/10-nguoi-dung.md`](../Screens/10-nguoi-dung.md)); lưới không gắn Tooltip vào từng ô ([`DataGrid.md`](./DataGrid.md) mục *Kích thước*) nên lời chú đi qua chỉ thị ủy quyền sẵn có |
| 2026-11-26 | Không đổi giá trị: xác nhận lời chú giữ hàng *Tooltip* riêng của [`../DESIGN.md`](../DESIGN.md) §7 dưới mức Rõ — không theo nhịp lớp nổi neo. Sửa neo cũ (`tooltip.css`, `--core-motion-ease-enter`, `--core-elevation-overlay`) theo mã đọc cùng ngày: hàng *Hình thức* và câu đầu tệp từ "còn kiểu cũ" sang "đã theo hình đích ở các neo" | ADR-0173 (người dùng chọn mức Rõ); chỉ trên nhánh dự án |
| 2026-12-07 | Không đổi hành vi. Hàng *Kênh nghe*, *`aria-describedby` lên phần tử đang giữ focus*: neo `'(focusin)': 'show($event)',` (bộ nghe khai ở `host`) → bộ nghe đăng ký bằng `addEventListener` + `AbortController` trong constructor, neo `gan('focusin', (e) => this.onFocusIn(e));`; thêm một câu lý do | Mã đổi để đạt ngân sách hiệu năng ([ADR-0146](../../adr/0146-ngan-sach-hieu-nang-fe-co-trang-toi-da-100-dom-luoi-3000-do-cpu-4x-tren-may-dev-cam-backdrop-filter-bong-hai-lop.md) quyết định 4, đo vết 2026-12-06): ứng dụng không zone, bộ nghe qua `host` làm tính lại cả cây mỗi lần chuột qua ô. Phiên chính giao sửa spec theo mã đọc 2026-12-07 |
