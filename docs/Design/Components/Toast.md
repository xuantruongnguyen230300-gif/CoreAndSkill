---
kind: luat
scope: core
verified: chua-doi-chieu
---

# Toast

🚧 **ĐÃ CHỐT — ĐANG THI CÔNG.** Mã toast đã về theo spec 2026-11-18 ([ADR-0163](../../adr/0163-toast-goc-phai-duoi-bon-tone-moi-toast-tu-tat-loi-thuong-ve-toast-loi-nang-giu-hop-thong-bao-hop-theo-tone-o-chua-luu-la-cham-tron.md), sửa một phần [ADR-0142](../../adr/0142-loi-tu-tang-core-fe-hien-bang-hop-thong-bao-khong-bang-toast-co-bo-qua-toast-loi-doi-ten-man-tu-hien-loi.md) và phần toast của [ADR-0143](../../adr/0143-nguon-hinh-thuc-ios-don-gian-tu-dung-tren-token-va-cdk-bo-fiori-nxt-ha-co-tep-sinh-go-cong-cu-chep-mat-do-gon-menu-thu-hep.md), [ADR-0153](../../adr/0153-nguon-hinh-thuc-la-apple-hig-components-dich-sang-web-muc-macos-la-chuan-luat-web-giu-tren-hig-khong-vat-lieu-kinh-khong-tai-san-apple.md)). Bảng dưới ghi mã đọc ngày 2026-11-18; nhãn giữ `🚧` và `verified:` giữ `chua-doi-chieu` vì còn ba chỗ mã lệch spec, ca ghim ở `platform/shell/` chưa đối chiếu lại, test chưa chạy — cột *Còn nợ → sẽ thành*.

**Hình đích (người dùng chốt 2026-11-18):** thẻ bo góc, nền nhạt theo tone cộng viền trái đậm theo tone, icon tone đầu dòng, tiêu đề cùng tối đa một dòng chi tiết; **bốn tone** — thành công, thông tin, cảnh báo, lỗi; xếp chồng ở **góc phải dưới** khung nhìn, toast mới ở dưới cùng; **không nút ×**, mọi toast tự tắt. Hiện và rời theo vai toast của [`../DESIGN.md`](../DESIGN.md) §7 — mờ cộng trượt ngang (mức Rõ, ADR-0173, chỉ trên nhánh dự án); nổi, không chiếm chỗ. Lỗi, cảnh báo thường của thao tác đi toast; lỗi nặng vẫn đi hộp thông báo của [`Dialog.md`](./Dialog.md) — phép chia ở mục *Kênh của lỗi, cảnh báo*.

| Mục trong spec | Có thật hôm nay (đọc mã 2026-11-18) | Còn nợ → sẽ thành |
| --- | --- | --- |
| Lớp ghép, nơi đặt | `src/FE/src/app/shared/components/toast-host/toast.component.ts`, chuỗi `selector: 'core-toast',`, chuỗi `popover: 'manual',`, chuỗi `export class CoreToastList`; đặt một lần ở `src/FE/src/app/app.html`, chuỗi `<core-toast`, chuỗi `[items]="toast.danhSach()"`, chuỗi `(actionTriggered)="toast.kichHoat($event.id, $event.actionId)"` | Không còn nợ |
| Dịch vụ, kiểu | `src/FE/src/app/core/toast/toast.service.ts`, chuỗi `thanhCong(summary: string, tuyChon: ToastTuyChon = {}): ToastRef {`, chuỗi `canhBao(summary: string, tuyChon: ToastTuyChon = {}): ToastRef {`, chuỗi `loi(summary: string, tuyChon: ToastTuyChon = {}): ToastRef {`, chuỗi `kichHoat(id: number, actionId: string): void {`, chuỗi `clear(): void {`; `core/toast/toast.model.ts`, chuỗi `export type ToastTone = 'thanhCong' \| 'thongTin' \| 'canhBao' \| 'loi';`, chuỗi `export type ToastDismissReason = 'timeout' \| 'close' \| 'dismiss';`. Không còn `giuLai`, `sticky` (ca `core/toast/toast.service.spec.ts`, chuỗi `không còn giuLai`) | Không còn nợ |
| Thời gian hiện, đồng hồ | `core/toast/toast-thoi-gian.ts`, chuỗi `export function thoiGianHienMs(tone: ToastTone, coNut: boolean): number {`, chuỗi `TOAST_THOI_GIAN_NHE_MS = 4000`, chuỗi `TOAST_THOI_GIAN_CANH_BAO_MS = 8000`, chuỗi `TOAST_THOI_GIAN_CO_NUT_MS = 10000`; `toast-host/toast-dong-ho.ts`, chuỗi `export class ToastDongHo`; `toast.component.ts`, chuỗi `'(focusin)': 'onFocus($event, true)',` (dừng cả khi focus) | Không còn nợ |
| Vùng đọc, focus, lớp nổi | `toast-host/toast.component.html`, chuỗi `[attr.role]="vai(item.tone)"` (`status` thành công, thông tin; `alert` cảnh báo, lỗi); `toast.component.ts`, chuỗi `'aria-live': 'polite',`, chuỗi `role: 'region',`, chuỗi `this.host.hidePopover();`, chuỗi `this.doc.addEventListener('toggle', khiPopoverMo, true);` | Không còn nợ |
| Hình thức | `src/FE/src/app/shared/components/toast-host/toast.component.scss`, chuỗi `border-inline-start: tp.$accent-width solid var(--_tone-border);`, chuỗi `background: linear-gradient(var(--_tone-bg), var(--_tone-bg)), tp.$bg;`, chuỗi `box-shadow: var(--core-elevation-pop);`, chuỗi `@media (forced-colors: active)`; `toast-host/_token.scss`, chuỗi `$bg: var(--core-toast-bg, var(--core-color-bg-surface-raised));` | **Mã lệch spec, ba chỗ:** (a) `_token.scss`, chuỗi `$accent-width: var(--core-toast-accent-width, var(--core-space-gap-sm));` — spec mặc định `--core-border-width-2` (token khe làm độ dày viền, *Cần chốt* 10); (b) `toast.component.scss`, chuỗi `@keyframes toast-vao` có `transform: translateY(` — spec chỉ `opacity` (mục *Chuyển động*); (c) `_token.scss`, chuỗi `$text: var(--core-toast-text,` — spec bỏ `--core-toast-text`. Mã còn token tầng component spec chưa khai (*Cần chốt* 16). (a), (b), (c) — `frontend-expert` |
| Vị trí, xếp chồng | `toast.component.scss`, chuỗi `inset-block-end: tp.$offset;`, chuỗi `inset-inline-end: tp.$offset;`, chuỗi `flex-direction: column;`; `_token.scss`, chuỗi `$offset: var(--core-toast-offset, var(--core-space-section-xl));`. Hết mã định vị theo `main` | Không còn nợ |
| Harness, ca | `toast-host/toast.harness.ts`, chuỗi `export class ToastHarness`, chuỗi `export class ToastItemHarness`; `toast-host/toast.component.spec.ts`; `core/toast/toast.service.spec.ts`; `core/toast/toast-thoi-gian.spec.ts`. Ca ghim ở `platform/shell/toast.thanh-phan.giu-hanh-vi-toast.spec.ts`, `toast.noi-dung-dung.giu-hanh-vi-toast.spec.ts`, `toast.giu-hanh-vi-icon.spec.ts`, `lop-chong.giu-hanh-vi-toast.spec.ts` chưa đối chiếu lại với spec 2026-11-18 | Đối chiếu ca ghim; chạy test — `test-engineer` |
| Toast có nút hành động | `toast-host/toast.component.html`, chuỗi `data-role="action"`, chuỗi `coreButton`, chuỗi `size="sm"` (biến thể mặc định của `Button` là `secondary`: `shared/components/button/src/button.ts`, chuỗi `input<CoreButtonVariant>('secondary')`); `toast.component.ts`, chuỗi `readonly actionTriggered = output<ToastActionTriggered>();`; `toast.service.ts`, chuỗi `readonly afterAction: Observable<string> = EMPTY,`; nơi dùng — `src/FE/src/app/shared/services/nhap-tep.service.ts`, chuỗi `this.toast.canhBao(tieuDe, tuyChon)` (có dòng lỗi, kèm nút *Tải dòng lỗi*), chuỗi `this.toast.thongTin(tieuDe, tuyChon)` (chỉ cột bị bỏ qua). Không nút ×, không `sticky`: toast có nút tự tắt sau 10 s | Chạy test — `test-engineer`; lật ✅ khi đối chiếu trọn |
| Dòng chi tiết mang mã theo dõi | `src/FE/src/app/core/hien-loi/hien-loi-thao-tac.ts`, chuỗi `this.translate.instant('chung.thongBao.maTheoDoi', { traceId })`; chọn kênh — `core/hien-loi/kenh-hien-loi.ts`, chuỗi `export function kenhHienLoi(` | Không còn nợ |
| Chuyển động (🚧 đã chốt 2026-11-26 — ADR-0173) | Mã đã về (đọc mã 2026-11-26), chưa đối chiếu trọn, chưa đo: vào trượt ngang — `toast.component.scss`, chuỗi `animation: toast-vao var(--core-motion-duration-toast-enter) var(--core-motion-ease-toast-enter);`; ra rời luồng tại chỗ, mờ, trượt — khối `.toast--dong`, chuỗi `transform: translateX(var(--core-motion-distance-toast));`; toast đang ra mang `inert` — `toast.component.html`, chuỗi `[attr.inert]="dangMo().has(item.id) ? '' : null"`; dồn chỗ FLIP — `toast-host/toast-don-cho.ts`, chuỗi `export class ToastDonCho`. Không còn đọc `--core-space-gap-lg` cho chuyển động — P1 hết ở mã | Đo ô *ba toast vào, ra, dồn chỗ* của ADR-0173 qđ 9 — `test-engineer` |

Mục không có tên trong bảng thì chưa ai đối chiếu với mã.

**Nền:** tự dựng, không thư viện, không CDK Overlay: một vùng cố định ở top layer (`popover="manual"`), không neo vào phần tử nào nên không có bài toán định vị lớp nổi của [`../COMPONENTS.md`](../COMPONENTS.md) §4. Thư mục `src/FE/src/app/shared/components/toast-host/`, lớp `CoreToastList`, selector `core-toast`. Nó là **dumb**: luật F11 cấm `shared/components/` inject service lấy dữ liệu, nên hàng đợi nằm ở `ToastService` của `core/` và `app.html` nối hai bên.

**Mốc nguồn:** HIG không có trang tương ứng — suy diễn từ `feedback` và `accessibility` — Cognitive (đọc 2026-11-16); giá trị: bản xem trước đã duyệt 2026-11-13, khối "TOAST (aria-live)", rồi bản xem trước 2026-11-18, khối "PA 1 · Toast góc phải dưới, bốn tone" phương án (a) — người dùng chọn; token: nhóm `--core-toast-*`.

---

## Mục đích

Báo ngắn kết quả của một thao tác — thành công, thông tin, cảnh báo hay lỗi thường — rồi tự biến mất mà không chặn người dùng.

## Khi nào dùng / khi nào KHÔNG dùng

| Dùng | Không dùng |
| --- | --- |
| Xác nhận một thao tác đã xong — tone **thành công**: "Đã lưu người dùng", "Đã khoá tài khoản" | 🛑 **Lỗi nặng** → hộp thông báo của [`Dialog.md`](./Dialog.md); ranh giới lỗi nặng, lỗi thường ở mục *Kênh của lỗi, cảnh báo* dưới |
| Thông tin ngắn không cần làm gì — tone **thông tin**: "Đã sao chép" | 🛑 Lỗi, cảnh báo mà màn **đã tự hiện tại chỗ** → giữ tại chỗ, **không** thêm toast (một lỗi không hiện ở hai nơi) |
| **Lỗi thường** của một thao tác mà màn không tự hiện tại chỗ — tone **lỗi** (đỏ) | 🛑 Thông tin cần **ở lại** cho tới khi bối cảnh đổi → [`Alert.md`](./Alert.md) |
| **Cảnh báo thường** của một thao tác mà màn không tự hiện tại chỗ — tone **cảnh báo** (vàng): xung đột ghi, quá tần suất | 🛑 Lỗi của một trường trong form → [`FormField.md`](./FormField.md) |
| Kết quả của một việc nền người dùng đã khởi động, có phần **tuỳ chọn** để làm tiếp mà không chặn — toast có **một** nút hành động, tự tắt sau 10 giây. Ví dụ: nhập tệp xong có dòng lỗi, nút *Tải dòng lỗi* | 🛑 Câu **bắt buộc** phải trả lời hay làm ngay ("Tải lại trang" sau lỗi) → hộp thông báo |
| | 🛑 Nội dung dài hơn một tiêu đề cộng một dòng chi tiết |
| | 🛑 Nhiều kết quả từ một thao tác → gộp thành một câu ở nơi gọi: "Đã xoá 12 người dùng" |

**Phép thử một câu:** *nếu người dùng bỏ lỡ toast này, họ có làm lại được thao tác hay thấy lại được trạng thái không?* Không thì **không** dùng toast — dùng hộp thông báo.

### Kênh của lỗi, cảnh báo

Phép chia kênh — lỗi nào vào hộp thông báo, lỗi nào vào toast, lỗi nào không kênh nào — do [`../../quy-uoc/fe-api-client.md`](../../quy-uoc/fe-api-client.md) §2.2, đoạn *Kênh hiện lỗi* quyết; tệp này chỉ quyết **hình** toast và nội dung dòng chi tiết (mục *Biến thể*). Spec màn và [`Dialog.md`](./Dialog.md) trỏ về đó, không lặp lại.

| `Toast` | `Alert` | Hộp thông báo của `Dialog` |
| --- | --- | --- |
| Nổi góc phải dưới, tự tắt sau 4 đến 10 giây, không chặn | Nằm trong trang, ở lại | Chặn, phải bấm để đóng |
| Thành công, thông tin; lỗi, cảnh báo thường của thao tác | Trạng thái của trang hay một vùng | Lỗi nặng; tin phải đọc, chép |

## Biến thể

**Một bề mặt, bốn tone, thêm tuỳ chọn một nút hành động.** Tone nói bằng **icon, màu viền trái, nền nhạt** và bằng chữ tiêu đề — màu không là kênh duy nhất.

| Tone | Phương thức | Icon ([`../Icons.md`](../Icons.md)) | Viền trái, icon | Nền nhạt | Dùng khi |
| --- | --- | --- | --- | --- | --- |
| Thành công | `thanhCong` | `sys-enter-2` | `--core-color-border-success`, `--core-color-icon-success` | `--core-color-bg-success-subtle` | Thao tác đã xong |
| Thông tin | `thongTin` | `information` | `--core-color-border-info`, `--core-color-icon-info` | `--core-color-bg-info-subtle` | Tin ngắn, không cần làm gì |
| Cảnh báo | `canhBao` | `alert` | `--core-color-border-warning`, `--core-color-icon-warning` | `--core-color-bg-warning-subtle` | Cảnh báo thường của thao tác; xung đột ghi, quá tần suất |
| Lỗi | `loi` | `error` | `--core-color-border-danger`, `--core-color-icon-danger` | `--core-color-bg-danger-subtle` | Lỗi thường của thao tác |

Ở mỗi tone, `--core-color-border-<tone>` và `--core-color-icon-<tone>` cùng giá trị ở cả hai theme ([`../DESIGN.md`](../DESIGN.md) §12.3) — viền trái và icon luôn cùng màu.

**Hình một toast** (từ trái sang phải, cột chữ co giãn): icon tone · cột chữ — tiêu đề (`summary`, một câu tự nói loại tin: "Đã lưu hồ sơ", "Không lưu được hồ sơ"), dòng chi tiết tuỳ chọn (`details`), nút hành động tuỳ chọn (`action`). **Không** nút ×.

**Dòng chi tiết mang mã theo dõi (ghi đúng như mã).** Toast lỗi, cảnh báo do tầng `core/` hiện, khi phản hồi có `traceId`, mang `details` là câu `chung.thongBao.maTheoDoi` với tham số `traceId` (*Mã theo dõi: …*); không có `traceId` thì không có dòng chi tiết. Nơi dùng khác truyền `details` của riêng mình (ví dụ cột bị bỏ qua của luồng nhập tệp). Mã theo dõi cũng nằm ở vùng chi tiết của hộp thông báo ([`Dialog.md`](./Dialog.md)) — cùng khoá, cùng câu.

| Kiểu | Nội dung | Rời đi |
| --- | --- | --- |
| Thường | Tiêu đề; dòng chi tiết tuỳ chọn | Tự tắt — mục *Thời gian tự tắt* |
| **Có nút hành động** (người dùng đổi 2026-11-18, trước đó "ở lại") | Như thường, thêm tối đa **một** nút hành động `action` đứng dưới chữ | Tự tắt sau 10 giây như mọi toast; không còn "ở lại tới khi đóng". Bấm nút hành động chạy hành động của nơi gọi (`ToastRef.afterAction`) và **không** đóng toast |

Nút hành động là [`Button.md`](./Button.md) cỡ `sm`, biến thể mặc định `secondary` (như bản xem trước); vòng focus theo `Button`. Chưa đo nền nút ở theme tối — *Cần chốt* 11.

### Thời gian tự tắt

Mọi toast tự tắt; không đặt riêng từng toast, không theo độ dài câu. Ba mốc là giá trị người dùng chốt 2026-11-18 (quyết định 2), không phải token.

| Khoản | Giá trị |
| --- | --- |
| Thành công, thông tin | **4000 ms** |
| Cảnh báo, lỗi | **8000 ms** |
| Toast có nút hành động (mọi tone) | **10000 ms** — thay mốc theo tone |
| Rê chuột hay focus vào toast | Đồng hồ **tạm dừng**; rời cả hai thì đếm tiếp phần còn lại |
| Bấm vào thân toast (ngoài nút hành động) | Toast tắt |
| `Esc` khi focus đang trong toast | Toast tắt, focus về `main` |
| Rời | Chiều ra của vai toast — mục *Chuyển động* |
| Bấm ra ngoài toast | **Không** làm gì (bản trước 2026-11-18 làm mọi toast mờ) |
| Nhiều toast | Xếp cột ở góc phải dưới, khe `--core-space-gap-md`, toast mới ở dưới cùng; mỗi toast đếm giờ riêng |

## Kích thước

| Khoản | Token |
| --- | --- |
| Bề rộng | Theo nội dung, tối đa `--core-toast-width` → mặc định `--core-size-popover-md`; không vượt khung nhìn trừ hai lề cách mép; câu dài xuống dòng |
| Cách mép khung nhìn | Mép dưới và mép phải, mỗi bên `--core-space-section-xl` |
| Đệm | Dọc `--core-space-inset-md`, ngang `--core-space-inset-lg` |
| Khe icon — chữ | `--core-space-gap-md`; tiêu đề — chi tiết `--core-space-gap-xs`; chi tiết — nút `--core-space-gap-sm` |
| Icon | `--core-size-icon-md`, trang trí (`aria-hidden`) |
| Bo góc | `--core-toast-radius` → mặc định `--core-radius-overlay` |
| Bóng, viền | Bóng `--core-elevation-pop`; viền **trái** dày `--core-toast-accent-width` → mặc định `--core-border-width-2` (token nguyên thuỷ; *Cần chốt* 10), màu theo tone; ba cạnh còn lại không viền |
| Chữ | Tiêu đề `--core-typography-label-md-size`/`-weight`, màu `--core-color-text-strong`; chi tiết `--core-typography-body-sm-size`/`-weight`, màu `--core-color-text-default` |

## Trạng thái

| Trạng thái | Xử lý | Áp dụng |
| --- | --- | --- |
| `default` | Nền gốc `--core-toast-bg` → mặc định `--core-color-bg-surface-raised`, **xếp lên** nó nền nhạt của tone (`-bg-<tone>-subtle` là màu trong suốt: không có nền gốc thì toast lộ trang bên dưới); viền trái theo tone; icon, tiêu đề, chi tiết, nút. Góc phải dưới khung nhìn | Có |
| `hover` | Đồng hồ dừng khi con trỏ ở trên toast; hình không đổi | Có |
| `focus-visible` | Toast thường: **không áp dụng**, không có control. Toast có nút hành động: nút có vòng `--core-focus-ring-width`, màu `--core-focus-ring-color` khi focus bằng phím — chưa đo trên bốn nền tone, *Cần chốt* 9. Focus trong toast cũng dừng đồng hồ | Có, ở toast có nút |
| `active` | **Không áp dụng.** Toast không phải control — bấm thân là đường tắt của chuột, không có hình nhấn | — |
| `disabled` | **Không áp dụng.** | — |
| `loading` | **Không áp dụng.** Toast báo việc **đã xong** hay đã hỏng | — |
| `error` | **Không áp dụng như một trạng thái** — lỗi là một **tone** (bảng *Biến thể*), không phải trạng thái của component | — |
| `empty` | Không có toast thì vùng **không chiếm chỗ và không nhận chuột** (`pointer-events: none`). Vùng vẫn có mặt trong DOM với `aria-live` — mục *Accessibility* | Có, dạng suy biến |

**Chuyển động** — 🚧 đã chốt, đang thi công ([ADR-0173](../../adr/0173-nhanh-du-an-chuyen-dong-muc-ro-tran-350-ms-chieu-ra-theo-duong-dong-cua-cdk-chuyen-trang-view-transitions-goc-do-tren-gpu-vuot-ngan-sach-thi-giam-dung-cho.md), mức Rõ, chỉ trên nhánh dự án). Nhịp ở hàng *Toast* của [`../DESIGN.md`](../DESIGN.md) §7, spec không đặt số:

- **Vào:** mờ vào, trượt ngang từ phải một khoảng trượt `--core-motion-distance-toast` về chỗ.
- **Ra:** toast đang ra **rời luồng bố cục ngay**, đứng tại chỗ cũ, mang `inert`; nó mờ ra, trượt sang phải cùng khoảng; hết chiều ra mới gỡ — đồng hồ gỡ đọc thời lượng đã tính.
- **Dồn chỗ:** các toast còn lại dồn vào chỗ trống **ngay**, trong lúc toast kia đang mờ ra — không chờ nó gỡ (người dùng chốt 2026-11-26); trượt bằng FLIP trên `transform`, không gập chiều cao.
- **Giảm chuyển động:** §7 *Giảm chuyển động* — vào, ra chỉ còn mờ; dồn chỗ tức thì.

P1 của ADR-0173 (mã trượt dọc theo token khoảng cách) đã hết ở mã — hàng *Chuyển động* ở bảng đầu tệp.

## Token dùng

> 📖 Giá trị: [`../DESIGN.md`](../DESIGN.md) §12.3. Toast chưa có hàng ở §12.4 vì không có số đo cục bộ; tệp này chỉ gọi tên. **Không thêm token ngữ nghĩa mới** — toast dùng bộ màu trạng thái có sẵn.

| Nhóm | Token |
| --- | --- |
| Hộp | `--core-toast-bg`, `--core-toast-radius`, `--core-toast-width`, `--core-toast-accent-width` — mặc định `--core-color-bg-surface-raised`, `--core-radius-overlay`, `--core-size-popover-md`, `--core-border-width-2` |
| Màu theo tone | Nền nhạt `--core-color-bg-success-subtle`, `-bg-info-subtle`, `-bg-warning-subtle`, `-bg-danger-subtle`; viền trái `--core-color-border-success`, `-border-info`, `-border-warning`, `-border-danger`; icon `--core-color-icon-success`, `-icon-info`, `-icon-warning`, `-icon-danger` |
| Ngữ nghĩa đọc thẳng | `--core-color-text-strong` · `--core-color-text-default` · `--core-size-icon-md` · `--core-space-inset-md` · `--core-space-inset-lg` · `--core-space-gap-xs` · `--core-space-gap-sm` · `--core-space-gap-md` · `--core-space-section-xl` · `--core-typography-label-md-size` · `--core-typography-label-md-weight` · `--core-typography-body-sm-size` · `--core-typography-body-sm-weight` · `--core-elevation-pop` · `--core-motion-duration-toast-enter`, `-toast-exit`, `-toast-shift` · `--core-motion-ease-toast-enter`, `-toast-exit`, `--core-motion-ease-standard` · `--core-motion-distance-toast` |
| Toast có nút hành động | Nút theo [`Button.md`](./Button.md); `--core-focus-ring-width` · `--core-focus-ring-color` |

**Bỏ từ 2026-11-18:** `--core-toast-text` (chữ theo token ngữ nghĩa ở trên); mặc định `--core-toast-bg` đổi từ `--core-color-bg-inverse` sang `--core-color-bg-surface-raised`; toast không còn dùng bề mặt đảo `--core-color-bg-inverse`, `--core-color-text-inverse`, và `--core-focus-ring-color-inverse` (*Cần chốt* 9).

**Lớp xếp chồng:** top layer, không `z-index` bằng số — [`../DESIGN.md`](../DESIGN.md) §6.4. Chế độ màu cưỡng bức (`forced-colors: active`): nền nhạt và màu tone bị hệ thống bỏ, nên toast có viền `CanvasText` cả bốn cạnh để không biến mất; loại tin vẫn đọc được qua hình icon và tiêu đề.

## Responsive

Không có ngưỡng `$bp-*` riêng.

| Điều kiện | Hành vi |
| --- | --- |
| Mọi khổ | Góc phải dưới khung nhìn, cách mép dưới và mép phải `--core-space-section-xl` |
| Câu dài, khổ hẹp | Bề rộng không vượt khung nhìn trừ hai lề; câu xuống dòng |

## Accessibility

| Khoản | Yêu cầu |
| --- | --- |
| Vùng đọc có mặt từ đầu | Phần tử chủ `core-toast` có mặt từ lúc khởi động, **rỗng**, trước toast đầu tiên — chèn vùng cùng lúc với nội dung thì nhiều trình đọc màn hình không đọc |
| Vai trò | Chữ của mỗi toast nằm trong **một** phần tử mang vai: `role="status"` cho thành công, thông tin (đọc lịch sự); `role="alert"` cho cảnh báo, lỗi (ngắt lời). Phần tử chủ `core-toast` mang `aria-live="polite"` ngay từ lúc dựng |
| Không cướp focus | Toast **không** lấy focus khi hiện, kể cả toast có nút hành động |
| Tone không chỉ bằng màu | Icon khác hình theo tone, trang trí (`aria-hidden`); tiêu đề tự nói loại tin ("Không lưu được…", "Đã lưu…") vì icon không được đọc lên |
| Nút hành động | `<button type="button">` thật, nằm **ngoài** phần tử mang vai (`status`, `alert`) để câu đọc lên không lẫn tên nút. Nhãn do nơi gọi truyền đã dịch |
| Tới được bằng phím | Phần tử chủ `core-toast` đặt cuối `app.html`, nên nút hành động nằm cuối thứ tự `Tab` của trang. Vùng mang `role="region"` với `aria-label` `chung.thongBao.vung`, để người dùng trình đọc màn hình nhảy tới. Toast **không** có nút thì không có gì nhận focus — *Cần chốt* 7 |
| Dừng đếm, tắt sớm | Đồng hồ dừng khi rê chuột hay focus trong toast. `Esc` khi focus đang trong toast thì tắt toast, focus về `main`. Bấm vào thân toast là đường tắt của chuột, không phải đường duy nhất: mọi toast tự tắt |
| Thời gian đọc | WCAG 2.2 SC 2.2.1: toast tự tắt sau 4, 8 hay 10 giây, không có nút kéo dài; chỉ rê chuột hay focus giữ lại. Đây là một ngoại lệ có tên (bảng *Ngoại lệ*, hàng 1). Giảm rủi ro: tin mà bỏ lỡ thì mất việc đi hộp thông báo hay `Alert` — mục *Khi nào dùng*, phép thử |
| Chữ | Câu do nơi gọi truyền đã dịch |

## API

Checklist ở [`../../wiki-core/fe/05-component-library.md`](../../wiki-core/fe/05-component-library.md) §6.1, luật F70 — đúng tám dòng:

| # | Mục | Có / không áp dụng | Tên input, output, slot, khoá dịch, token hoặc lý do |
| --- | --- | --- | --- |
| 1 | Bốn quy ước | Có | `input()`, `output()` dạng hàm; không `input.required`; tên trung tính nghiệp vụ; không `ViewChild` |
| 2 | Điểm mở rộng bằng content projection | Không áp dụng | Nội dung là dữ liệu — `summary`, `details`, một `action` —, không chiếu nội dung, để toast không thành chỗ đặt form hay nút tuỳ ý |
| 3 | `ControlValueAccessor` | Không áp dụng | không phải control biểu mẫu |
| 4 | `input()`, `model()`, `output()` | Có | `items` là `input()`; `dismissed`, `actionTriggered` là `output()`; không `model()` |
| 5 | Chuỗi ghi đè qua khoá dịch | Có | `chung.thongBao.vung` (tên vùng); câu và nhãn nút hành động do nơi gọi truyền đã dịch |
| 6 | Token tầng component | Có | `--core-toast-bg`, `-radius`, `-width`, `-accent-width` ở bảng *Token dùng* |
| 7 | Harness | Có | `ToastHarness`, `ToastItemHarness` — mục *Harness* |
| 8 | API công khai ổn định | Có | đổi tên hay kiểu input, output, phương thức `ToastService`, chữ ký harness là thay đổi phá vỡ — mục *Dự án phải làm gì* trong `CHANGELOG.md` ([`../../quy-uoc/repo-artifact.md`](../../quy-uoc/repo-artifact.md) §15.2). Lượt 2026-11-18 là thay đổi phá vỡ cho dự án ghi đè token: spec bỏ `--core-toast-text` (mã còn — mục *Có thật hôm nay*, dòng *Hình thức*), đổi mặc định `--core-toast-bg` |

Hai phần, giữ nguyên ranh giới kiến trúc:

| Phần | Vai | Ở đâu |
| --- | --- | --- |
| `ToastService` | Giữ toast đang hiện; ba mốc thời gian ở `core/toast/toast-thoi-gian.ts` — **smart** | `src/FE/src/app/core/toast/toast.service.ts`; `core/` không import `shared/` (F1) |
| `CoreToastList` (`core-toast`) | Vẽ toast nhận qua `input()`, giữ đồng hồ từng toast (`ToastDongHo`), dừng khi rê hay focus, báo ra qua `output()` — **dumb** | `shared/components/toast-host/` |

### `ToastService`

| Thành viên | Chữ ký | Ghi chú |
| --- | --- | --- |
| `thanhCong`, `thongTin`, `canhBao`, `loi` | `(summary: string, tuyChon?: ToastTuyChon) => ToastRef` | Có thật (đọc mã 2026-11-18). Hiện ngay, xếp thêm ở dưới cùng — không thay chỗ toast cũ. Tone theo tên phương thức. `ToastTuyChon` là `{ details?: string; action?: ToastAction }`, `ToastAction` là `{ id: string; label: string }` — `label` đã dịch. `ToastRef` có `id`, `afterDismissed` (phát lý do rồi hoàn tất), `afterAction: Observable<string>` (phát `action.id` mỗi lần bấm nút) và `dismiss()` |
| `kichHoat` | `(id: number, actionId: string) => void` | Nơi ghép ứng dụng báo người dùng vừa bấm nút hành động của toast `id`; phát cho `afterAction` của đúng toast, toast không có hành động đó thì bỏ qua (`src/FE/src/app/app.html`, chuỗi `(actionTriggered)="toast.kichHoat($event.id, $event.actionId)"`) |
| `clear` | `() => void` | Ẩn mọi toast, ví dụ khi rời trang; lý do `'dismiss'` |
| `danhSach` | `Signal<ReadonlyArray<ToastItem>>`, chỉ đọc | Toast đang hiện, cũ nhất trước |
| `dismiss` | `(id: number, lyDo?: ToastDismissReason) => void` | Gỡ một toast khỏi `danhSach`, phát lý do cho `ToastRef.afterDismissed`; `lyDo` mặc định `'dismiss'`. Nơi ghép ứng dụng nối output `dismissed` của `core-toast` vào đây (`src/FE/src/app/app.html`, chuỗi `(dismissed)="toast.dismiss($event.id, $event.reason)"`); `ToastRef.dismiss()` đi cùng đường |
| `giuLai`, `thoiGianTuTatMs`, `hanhDong`, `traceId` (tuỳ chọn cũ) | — | **Đã gỡ khỏi mã.** `giuLai` hết nghĩa "ở lại" từ 2026-11-18 (ca `toast.service.spec.ts` canh), toast có nút dùng `tuyChon.action`. `ToastTuyChon` hôm nay là kiểu mới ở trên, không có `thoiGianTuTatMs`, không có `traceId` — mã theo dõi vào `details` do nơi gọi dựng |

`ToastDismissReason` (có thật, đọc mã 2026-11-18): `'timeout'` (hết giờ, mờ xong), `'close'` (người dùng tắt: bấm thân toast hay `Esc` trong toast, mờ xong), `'dismiss'` (mã gỡ: `ToastRef.dismiss()`, `clear()`, `ToastService.dismiss` không kèm lý do).

### `CoreToastList`

| Tên | Chiều | Kiểu | Mặc định | Ghi chú |
| --- | --- | --- | --- | --- |
| `items` | `input` | `ReadonlyArray<ToastItem>` | `[]` | Danh sách vẽ. `ToastItem` là `{ id: number; tone: ToastTone; summary: string; details?: string; action?: ToastAction }`; `ToastTone` là `'thanhCong' \| 'thongTin' \| 'canhBao' \| 'loi'` (có thật, đọc mã 2026-11-18); không còn `sticky` |
| `dismissed` | `output` | `{ id: number; reason: 'timeout' \| 'close' }` | — | Toast đã **mờ xong** và rời đi: hết giờ, hay người dùng tắt (bấm thân, `Esc` trong toast) |
| `actionTriggered` | `output` | `{ id: number; actionId: string }` | — | Bấm nút hành động. Nơi ghép ứng dụng nối vào `ToastService.kichHoat`; bấm không đóng toast |

### Khoá i18n

`chung.dong` hết dùng ở toast (nút đóng bị gỡ). Toast dùng:

| Khoá | Câu | Dùng ở |
| --- | --- | --- |
| `chung.thongBao.vung` | Thông báo | `aria-label` của vùng `core-toast` |
| `chung.thongBao.maTheoDoi` | Mã theo dõi: {{traceId}} (tham số `traceId`) | Dòng chi tiết của toast lỗi, cảnh báo khi phản hồi có `traceId`; cùng khoá với vùng chi tiết của hộp thông báo ([`Dialog.md`](./Dialog.md)). Câu đọc từ `src/FE/public/i18n/vi.json` |

### Harness

| Lớp | `hostSelector` | Thành viên |
| --- | --- | --- |
| `ToastHarness` | `core-toast` | `getToasts()` → danh sách `ToastItemHarness`; `hasLiveRegion()` |
| `ToastItemHarness` | một toast (`[data-toast-id]`) | Có thật (đọc mã 2026-11-18): `getText()` (chỉ `summary`), `getRole()` (`status` hay `alert`), `getTone()`, `getDetails()`, `getActionLabel()`, `clickAction()` (toast không đóng), `clickBody()`, `isFadingOut()`, `hover()`, `mouseAway()`. Không còn `isSticky()`, `close()` |


## Danh sách hành vi của bản cũ và phân loại

**Đợt 2026-11-18:** năm quyết định người dùng — bốn tone, góc phải dưới, không nút ×, mọi toast tự tắt, kênh lỗi — đảo nhiều hàng của đợt Fiori dưới đây; cột *Phân loại* của hàng nào đổi thì ghi "2026-11-18" ở đó, mục ở trên thắng. **Đợt Fiori 2026-11-11:** mọi hàng về vai `warning`/`danger`, nút đóng, nút hành động, thời gian theo công thức và chồng nhiều toast đổi theo Q3 — mục ở trên thắng. Ca ghim **nghiệp vụ** (câu thông báo của từng thao tác, mã theo dõi, hành động "Tải lại trang") không xoá: ca đổi bộ chọn sang hộp thông báo hay `Alert` mà nơi gọi chuyển tới (ADR-0141 quyết định 42).

[ADR-0131](../../adr/0131-thay-primeng-bang-component-tu-so-huu-theo-nxt-design-go-primeng-trong-lo-dau-roi-thay-tai-cho-trong-shared-components.md) quyết định 17, [`../../wiki-core/fe/05-component-library.md`](../../wiki-core/fe/05-component-library.md) §11.2. Nguồn: spec `Toast` cũ, unit test của lớp bọc cũ, các spec ghim ở `platform/`, `e2e/`, khảo sát API 2026-11-09.

Viết tắt tệp ca, đường dẫn tính từ `src/FE/`: **[TC]** = `src/app/shared/ui/toast/toast.component.spec.ts` — tệp ca của bản cũ, đã xoá cùng bản cũ 2026-11-10; tên ca ở bảng giữ làm nguồn gốc hành vi; **[TT]** = `src/app/platform/shell/toast.thanh-phan.giu-hanh-vi-toast.spec.ts`; **[TN]** = `src/app/platform/shell/toast.noi-dung-dung.giu-hanh-vi-toast.spec.ts`; **[TI]** = `src/app/platform/shell/toast.giu-hanh-vi-icon.spec.ts`; **[LC]** = `src/app/platform/shell/lop-chong.giu-hanh-vi-toast.spec.ts`; **[LS]** = `src/app/platform/shell/lop-chong.spec.ts`; **[E2]** = `e2e/giu-hanh-vi/toast.spec.ts`. Nơi dùng hôm nay: một chỗ đặt `<core-toast>` ở `app.html`; lời gọi `ToastService` rải ở `core/` và `platform/`. Các spec `[TT]`, `[TN]`, `[LC]` và `[E2]` đo trên DOM của bản cũ: đổi cách tìm phần tử theo DOM mới và mẫu `nutHanhDong` ở host thử, **không** đổi giá trị mong đợi của khẳng định nghiệp vụ.

Không ca `it.fails` nào ghim lỗi của `Toast`. Hai chỗ ca ghim cũ yếu, ghi ở hàng 11 (ca focus của lớp bọc cũ có thể yếu vì Chromium chỉ xử lý `autofocus` động một lần cho cả tài liệu; ca mới kiểm `[autofocus]` và lời gọi `.focus()`) và hàng 14 (một vế xanh rỗng).

| # | Hành vi của bản cũ | Phân loại | Ca đang ghim |
| --- | --- | --- | --- |
| 1 | **Bốn vai** — thành công, thông tin, cảnh báo, lỗi; mỗi vai một vùng đọc | **giữ** — người dùng chốt 2026-11-10; Q3 2026-11-11 bỏ hai vai cảnh báo, lỗi; **quay lại 2026-11-18**: bốn tone ở mục *Biến thể*. Vùng đọc: một phần tử mang vai mỗi toast — `status` thành công, thông tin; `alert` cảnh báo, lỗi | [TT] `vai $vai → role="$role" + aria-live="$live"` — bốn vai |
| 2 | **Chồng nhiều toast** cùng hiện: ba toast khác vai đủ chữ đủ vai; hai toast **cùng nội dung** trong một nhịp là hai phần tử riêng, không gộp, không mất cái đầu; toast đẩy sau không làm mất toast đã hiện | **giữ** — người dùng chốt 2026-11-10; lệch NXT (một toast một lúc, còn lại xếp hàng); Q3 2026-11-11 bỏ; **quay lại 2026-11-18**: xếp cột góc phải dưới, mới ở dưới cùng, không thay chỗ toast cũ | [TT] khối `nhiều toast cùng hiện`; [TN] `hai request lỗi cùng một nhịp → hai toast cùng hiện, không mất cái nào`; [E2] `hai lần lỗi liên tiếp → hai toast cùng hiện, mỗi toast có nút đóng mang tên`; [TC] `V-01 — hai thông báo liên tiếp trước khi effect chạy → CẢ HAI tới MessageService, không mất cái đầu` |
| 3 | Trần ba toast cùng lúc — spec cũ khai, mã không làm | **giữ** ở bản trước 2026-11-18 (trần ba cho toast tự tắt; mã `TOAST_TRAN_TU_TAT` đã gỡ 2026-11-12). Nay mọi toast tự tắt, trần **chưa chốt** — `Cần chốt` 14 | *chưa có ca* — `test-engineer` thêm: bốn toast tự tắt → còn ba; lỗi không bị đẩy ra |
| 4 | **Nút đóng**: mỗi toast đúng một nút đóng mang tên truy cập; đóng một toast thì chỉ toast đó biến mất | **bỏ có chủ đích** — người dùng chốt giữ 2026-11-10, Q3 2026-11-11 bỏ, 2026-11-17 thêm lại cho toast ở lại; **gỡ hẳn 2026-11-18** (quyết định 2): không nút ×, tắt sớm bằng bấm thân hay `Esc` | [TT] `mỗi toast có đúng một nút đóng mang tên truy cập`; `bấm nút đóng của một toast → chỉ toast đó biến mất, toast kia ở lại`. [E2] `bấm nút đóng của một toast → toast đó biến mất, toast kia ở lại`. Selector `.p-toast-close-button` ở `e2e/ha-tang/canary-phep-do.spec.ts` đổi theo DOM mới |
| 5 | **Thời gian tự tắt**: ba vai thường tự tắt; **lỗi mặc định không tự tắt** — ở lại sau mười phút giả lập, chỉ nút đóng đóng được; không bị biến mất sau 3 giây | **bỏ có chủ đích** — người dùng chốt giữ 2026-11-10; **lỗi tự tắt sau 8 giây từ 2026-11-18** (quyết định 2), không còn lỗi ở lại tới khi đóng | [TT] `vừa hiện → cả ba còn đó; sau 1 giây vẫn còn`; `sau 10 giây … cả ba đã tự biến mất mà không cần thao tác`; `🛑 toast LỖI mặc định ở lại sau 10 phút … chỉ nút đóng mới đóng được`. [TC] `🛑 toast LỖI không tự tắt — sticky bật và KHÔNG có life` — đổi phép đo: không có bộ hẹn giờ nào. [E2] `🛑 toast lỗi mặc định KHÔNG tự tắt: vẫn còn sau 8,5 giây, chỉ nút đóng mới đóng được`. `e2e/man/02-trang-loi.spec.ts`, ca ghi "Toast `danger` không tự tắt" |
| 6 | **API đặt thời gian tự tắt riêng** cho từng toast — nơi gọi đặt được cả cho lỗi | **giữ** — người dùng chốt 2026-11-10; bản cũ không có: `thoiGianTuTatMs` | *chưa có ca* — `test-engineer` thêm: số ms, `null`, sàn 3000 |
| 7 | Mốc tự tắt cố định theo vai: thành công 4 giây, thông tin 5, cảnh báo 8; tăng dần theo mức nghiêm trọng | **bỏ có chủ đích** — theo NXT: 3–5 giây theo độ dài chữ, 10 giây khi có hành động, sàn 3 giây; **thay 2026-11-18** bằng mốc theo tone: 4 giây thành công, thông tin; 8 giây cảnh báo, lỗi; 10 giây khi có nút — mục *Thời gian tự tắt* | [TC] `toast thành công tự tắt sau 4 giây, sticky tắt`; `toast thông tin tự tắt sau 5 giây …`; `toast cảnh báo tự tắt sau 8 giây …`; `ba vai tự tắt xếp TĂNG DẦN theo mức nghiêm trọng, và vai lỗi đứng ngoài thang đó` — viết lại để ghim công thức theo độ dài chữ |
| 8 | Dừng đồng hồ khi con trỏ ở trên toast và khi focus vào trong; tiếp tục sau ít nhất 1 giây | **giữ** — spec cũ khai đích đến, chưa dựng; NXT làm | *chưa có ca* |
| 9 | **Nút hành động** ("Tải lại trang"): nhãn đã dịch, đứng **trước** nút đóng trong thứ tự Tab; chạy đúng một lần, nút khoá ngay, bấm tiếp không chạy lại; hai toast cùng nhãn không khoá lẫn nhau; toast không có hành động chỉ có nút đóng | **giữ** — nút do component tự vẽ; mẫu `nutHanhDong` bỏ. Từ 2026-11-18 không còn nút đóng nên không còn thứ tự "trước nút đóng"; toast có nút tự tắt sau 10 giây | [TT] khối `nút hành động ("Tải lại trang")`; [TC] khối `nút hành động`; [E2] `Tab đi nút hành động rồi tới nút đóng; toast không cướp focus lúc hiện`; [TN] `bấm "Tải lại trang" → tải lại toàn trang ĐÚNG MỘT lần dù bấm nhiều lần` |
| 10 | Sau khi bấm hành động mà không rời trang: toast đóng, focus về phần tử đã giữ focus trước lúc bấm (spec cũ khai, mã không làm) | **bỏ có chủ đích 2026-11-18** — bấm nút hành động chạy hành động của nơi gọi và **không** đóng toast (mục *Thời gian tự tắt*); trước đó theo NXT (`'action'` đóng toast) | *chưa có ca* — `test-engineer` thêm: bấm nút → toast còn đó tới hết giờ |
| 11 | **Không cướp focus**: toast hiện thì focus ở lại ô đang gõ; không phần tử nào mang `autofocus` hay bị `.focus()`; kể cả toast lỗi có nút hành động | **giữ** | [TT] khối `không cướp focus`; [TC] `toast lỗi xuất hiện → focus vẫn ở phần tử người dùng đang giữ, không nhảy vào nút đóng`. [E2] `toast hiện thì focus ở lại ô đang gõ`. ca A11 nay là `src/FE/e2e/ha-tang/lop-a/a11-hop-loi-tra-focus.ts` (tệp cũ `a11-toast-khong-cuop-focus.ts` đã xoá): đổi thành *đóng hộp lỗi trả focus về ô đang gõ, nội dung gõ dở không mất* — vì lỗi đã sang hộp thông báo; việc *toast không cướp focus* nay chỉ còn ở ca đơn vị `toast.component.spec.ts` |
| 12 | **Vùng đọc theo vai**: vùng `aria-live` có mặt **trước** toast đầu; `success`/`info` là `status` + `polite`; `warning`/`danger` là `alert` + `assertive`; một toast lỗi chỉ một `role="alert"` | **giữ** — lệch NXT (mọi thứ qua `LiveAnnouncer` ở mức `polite`) | [TT] `vùng có aria-live nằm trong <core-toast> TRƯỚC toast đầu tiên …`; `vai $vai → …`; `một toast lỗi chỉ tạo MỘT phần tử role="alert" — không đọc hai lần`. [TC] khối `vùng thông báo theo vai (pass-through)` — đổi cách tìm theo DOM mới. [E2] `hiện đúng một toast: vai alert + aria-live assertive, có câu lỗi đã dịch và traceId`; `vùng aria-live đã có trong DOM trước khi toast đầu tiên hiện` |
| 13 | **`traceId`**: toast lỗi kèm `traceId` → đọc được cả câu lỗi lẫn mã; không có `traceId` thì chữ toast chỉ là câu lỗi, không rò "null", "undefined" hay nhãn trống; toast cảnh báo không mang mã | **giữ** cho toast lỗi; **đổi 2026-11-18**: toast lỗi **và** cảnh báo mang mã theo dõi ở dòng chi tiết khi có `traceId` (mục *Biến thể*, đoạn *Dòng chi tiết mang mã theo dõi*) — dòng phụ qua khoá dịch, câu `chung.thongBao.maTheoDoi`; bản cũ nối chuỗi `traceId: …` không qua tầng dịch | [TT] `toast lỗi kèm traceId → người dùng đọc được CẢ câu lỗi lẫn traceId`; `toast lỗi KHÔNG có traceId → chỉ còn câu lỗi …`; `toast cảnh báo (xung đột ghi) hiện đúng câu và KHÔNG mang traceId` — chỉ còn đúng khi phản hồi không có `traceId`, `test-engineer` đối chiếu lại. [TC] `thông báo không kèm traceId → detail là undefined, không phải chuỗi "traceId: null"`. [E2] ca đầu khối `toast lỗi xuyên suốt` |
| 14 | **Toast nằm trên `Dialog` và hộp xác nhận**, kể cả toast đẩy khi hộp đã mở lâu — thứ tự chèn không quyết định lớp | **giữ** — đạt bằng top layer thay `z-index`: mục *Token dùng*; ca cũ viết lại theo ADR-0132 quyết định 11 | [LC] `Dialog mở một mình: toast lỗi nằm TRÊN hộp Dialog tại điểm chồng`; `ConfirmDialog mở trên Dialog: toast lỗi nằm TRÊN cả ConfirmDialog lẫn Dialog tại điểm chồng`; `toast đẩy khi ConfirmDialog đã mở lâu … vẫn nằm trên`. [LS] `toast lỗi nằm TRÊN Dialog và ConfirmDialog: z-index tính ra và phần tử trên cùng tại tâm toast` — vế `z-index` hết đối tượng, vế `elementFromPoint` xanh rỗng (ở khung nhìn test toast và hộp không chạm nhau): [LC] đã dựng tình huống chồng thật, [LS] viết lại theo [LC] |
| 15 | **Icon theo vai**, trang trí, đứng **trước** chữ; hai toast cùng lúc mỗi toast icon riêng | **giữ** — `Icon` thay icon font; Q3 2026-11-11 bỏ icon; **quay lại 2026-11-18**: icon theo tone, trang trí, đứng trước chữ, tên icon ở bảng *Biến thể* | [TI] ba ca của `describe('Toast — hành vi icon'`: bảng icon theo vai (`it.each`), `icon đứng TRƯỚC chữ của thông báo`, `hai toast cùng lúc: mỗi toast có icon của riêng nó` — đổi phép đo từ lớp `pi-*` sang `data-icon` |
| 16 | **Nơi dùng — lỗi xuyên suốt từ interceptor**: 500 lớp xuyên suốt → đúng một toast `alert` mang câu lỗi và `traceId`; 502 trả HTML → câu `SERVER_UNAVAILABLE`, không `traceId`; lỗi nghiệp vụ thường → message của BE kèm `traceId`; lỗi kèm `fieldErrors`, và 401 → **không** toast | **đã đổi kênh (ADR-0142), đổi lại một phần 2026-11-18 và đã về mã** — `src/FE/src/app/core/interceptors/error.interceptor.ts`, chuỗi `const hien = (cau: string): void => hienLoi.hien(cau, err.status, body);`: lỗi thường mà màn không tự hiện tại chỗ đi toast đỏ, cảnh báo thường toast vàng, lỗi nặng giữ hộp; 401 không hiện gì, chỉ điều hướng về đăng nhập — phép chia ở [`../../quy-uoc/fe-api-client.md`](../../quy-uoc/fe-api-client.md) §2.2, đoạn *Kênh hiện lỗi*; mã: `src/FE/src/app/core/hien-loi/kenh-hien-loi.ts`, chuỗi `export function kenhHienLoi(` | [TN] khối `Toast — nơi dùng: lỗi từ interceptor tới màn hình` |
| 17 | **Nơi dùng — "Tải lại trang"** khi tải phần mã hỏng: sau khi đã có màn → toast lỗi mang câu và nút, màn giữ nguyên; trước khi có màn → **không** toast, khối toàn trang thay chỗ | **đã đổi kênh (ADR-0142)** — `src/FE/src/app/core/navigation/loi-tai-phan-ma.ts`, chuỗi `this.benHienLoi.hien({`: hộp thông báo kèm nút *Tải lại trang* | [TN] khối `Toast — nơi dùng: "Tải lại trang" khi tải phần mã hỏng`; [E2] khối `toast "Tải lại trang" — phần mã hỏng khi đã có màn đang hiện`; `e2e/man/02-trang-loi.spec.ts` |
| 18 | **Cảnh báo xung đột ghi** (`CONCURRENCY.CONFLICT`) là toast `warning` | **đã đổi kênh, đổi lại 2026-11-18 và đã về mã** — `src/FE/src/app/platform/quan-tri/nguoi-dung/state/hop-chi-tiet-nguoi-dung.store.ts`, chuỗi `this.toast.canhBao(this.translate.instant('loi.CORE.CONCURRENCY.CONFLICT'));` (trước đó hộp cảnh báo, phiên chính chốt 2026-11-12, M3): xung đột ghi đi toast **vàng** khi màn không tự hiện tại chỗ; trong hộp form đang mở vẫn là khối lỗi trong hộp (giữ tại chỗ) — [`../../quy-uoc/fe-api-client.md`](../../quy-uoc/fe-api-client.md) §2.2, đoạn *Kênh hiện lỗi* | [TT] `toast cảnh báo (xung đột ghi) hiện đúng câu và KHÔNG mang traceId` |
| 19 | Chuyển động: vào `--dur-slow` + `--ease-decelerate`; ra `--dur-base` + `--ease-accelerate`, gập chiều cao cho các toast còn lại trượt lên (ngoại lệ có tên ở [`../DESIGN.md`](../DESIGN.md) §7) | **bỏ có chủ đích** — vào và ra bằng `opacity` `--core-motion-duration-normal`; ngoại lệ gập chiều cao hết đối tượng. **Đổi lại (2026-11-26, ADR-0173)** — mục *Chuyển động*: mờ cộng trượt ngang, toast còn lại dồn chỗ bằng FLIP trên `transform`, vẫn không gập chiều cao; ca theo ADR-0173 qđ 10 — `test-engineer` | [TC] `pha vào: --dur-slow, --ease-decelerate`; `pha ra: --dur-base, --ease-accelerate — kể cả transition padding của phần tử con` — đổi token; ca pha ra ghim hành vi mới (ra tức thì) |
| 20 | Vị trí: góc **phải dưới** từ `$bp-md`, toast mới dưới cùng; **trên cùng** dưới `$bp-sm` | **bỏ có chủ đích** — đáy giữa khung nhìn (2026-11-16); **đổi 2026-11-18**: góc **phải dưới** khung nhìn ở mọi khổ, toast mới dưới cùng; không còn "trên cùng dưới `$bp-sm`" | *chưa có ca* |
| 21 | Vùng rỗng không chiếm chỗ, không chặn chuột; từng toast nhận chuột | **giữ** | *chưa có ca* — `test-engineer` thêm ca `elementFromPoint` tại góc vùng khi rỗng |
| 22 | Nội dung hiện: nền `--color-surface`, chỉ icon mang màu vai; bề rộng cố định `--layout-toast-w` để các toast thẳng mép | Nguyên tắc "chỉ icon mang màu" **bỏ 2026-11-18**: nền nhạt theo tone cộng viền trái cộng icon cùng mang màu tone; bề rộng **bỏ có chủ đích** — bề rộng theo nội dung, tối đa `--core-toast-width` | *chưa có ca* |
| 23 | Nút hành động hình thức `secondary` cỡ `sm` | **bỏ có chủ đích** — theo NXT `ghost` cỡ `sm`: nút nằm trong toast đã có nền và viền; **đổi 2026-11-18**: `Button` `secondary` cỡ `sm` như bản xem trước — `Cần chốt` 11 | *chưa có ca* |
| 24 | "Hoàn tác" thay hộp xác nhận | **không làm** trong đợt này — cần endpoint BE ngoài TK-D6, người dùng chốt | — |

## Ngoại lệ so với nguồn hình thức

HIG không có trang cho tin tạm thời; chuẩn đo là hàng 20 và 67 của bảng dịch ở [`../DESIGN.md`](../DESIGN.md) §1.2. Spec 2026-11-18 khác cả hai hàng, và chưa có hàng `luật web LW<n>` nào đỡ chỗ khác đó, nên mỗi chỗ là một hàng ngoại lệ có mã `nghiep-vu` — người dùng duyệt theo mã. Vị trí góc phải dưới, xếp cột, trần bề rộng `--core-size-popover-md` không có nguồn HIG để đo.

| # | Chỗ | Nguồn hình thức | CoreAndSkill | Lý do | Vì sao |
| --- | --- | --- | --- | --- | --- |
| 1 | Toast tự biến mất theo giờ, không nút đóng | Hàng 67 (`accessibility` — Cognitive): hạn chế phần tử tự biến mất theo giờ; ưu tiên đóng bằng thao tác rõ | Mọi toast tự tắt sau 4, 8 hay 10 giây, kể cả tone lỗi, cảnh báo; không nút ×; rê chuột hay focus thì dừng đếm; tắt sớm bằng bấm thân hay `Esc` | `nghiep-vu` | Người dùng chốt 2026-11-18 (quyết định 2) sau khi xem bản xem trước: toast phải gọn, không nút; đánh đổi — người dùng không kéo dài được ngoài rê, focus (mục *Accessibility*, hàng *Thời gian đọc*) |
| 2 | Toast mang lỗi, cảnh báo, ở góc phải dưới | Hàng 20 (`layout`, `sidebars` — macOS): tránh đặt thông tin quan trọng ở đáy cửa sổ; hàng 67: tin tự biến mất chỉ cho tin bỏ lỡ được | Toast tone lỗi, cảnh báo ở góc phải dưới khung nhìn; lỗi nặng vẫn ở hộp thông báo — [`../../quy-uoc/fe-api-client.md`](../../quy-uoc/fe-api-client.md) §2.2, đoạn *Kênh hiện lỗi* | `nghiep-vu` | Người dùng chốt 2026-11-18 (quyết định 1, 3): lỗi, cảnh báo thường của thao tác không đáng chặn bằng hộp; lỗi nặng, cần đọc kỹ giữ hộp |

## Ổn định bố cục, hiệu năng

- **Bố cục:** toast nổi ở top layer, không chiếm chỗ trong luồng; hiện, rời, thêm hay bớt toast không đổi kích thước hay vị trí của component nào khác. Vùng rỗng không nhận chuột. Toast mới thêm ở **dưới cùng** và đẩy các toast đang có lên trên *trong chính vùng toast*; không đổi vị trí của component nào ngoài vùng đó. Dồn chỗ trong vùng toast chạy bằng FLIP trên `transform` — vị trí bố cục đổi một lần, phần nhìn thấy trượt; có thể sinh mục `layout-shift` trong vùng toast, ca bố cục ổn định của ADR-0146 qđ 6 chạy lại không nới (ADR-0173 qđ 9).
- **Hiệu năng:** [ADR-0146](../../adr/0146-ngan-sach-hieu-nang-fe-co-trang-toi-da-100-dom-luoi-3000-do-cpu-4x-tren-may-dev-cam-backdrop-filter-bong-hai-lop.md) — không `backdrop-filter`; một bóng `--core-elevation-pop`; chuyển động chỉ `transform`, `opacity` (§7); FLIP chạy bằng mã thì tự khai nhánh giảm chuyển động (§7 *Giảm chuyển động*); ô đo *ba toast vào, ra, dồn chỗ* của ADR-0173 qđ 9; nền nhạt xếp lên nền gốc bằng hai lớp màu, không làm mờ.

## Do / Don't

- ✅ Dùng `Toast` cho kết quả của thao tác — thành công, thông tin, và lỗi, cảnh báo **thường** mà màn không tự hiện tại chỗ.
- ✅ Tiêu đề tự nói loại tin: "Không lưu được hồ sơ", "Đã lưu hồ sơ" — icon trang trí không được đọc lên.
- ✅ Gộp nhiều kết quả của một thao tác thành một câu ở nơi gọi.
- ✅ Giữ vùng đọc trong DOM từ đầu, trước toast đầu tiên.
- ❌ Không báo lỗi nặng bằng toast; không thêm toast cho lỗi mà màn đã hiện tại chỗ.
- ❌ Không nút × ở toast; không đặt thời gian riêng cho từng toast.
- ❌ Không dùng màu tone làm kênh duy nhất: icon và tiêu đề nói loại tin.
- ❌ Không cướp focus; không để vùng rỗng chặn chuột; không `z-index` bằng số.

## Cần chốt

| # | Câu hỏi | Ai trả lời được |
| --- | --- | --- |
| 1 | **Đã trả lời 2026-11-16 (người dùng); vị trí đổi 2026-11-18:** vị trí nay là **góc phải dưới** khung nhìn (trước: đáy giữa), nhiều toast xếp cột khe `--core-space-gap-md`; hết mã định vị theo `main` | Đã trả lời |
| 2 | **Đã trả lời 2026-11-16 (người dùng):** bề rộng tối đa `--core-toast-width` mặc định `--core-size-popover-md` | Đã trả lời |
| 3 | **Đã trả lời 2026-11-16 (người dùng), đã thi công:** gỡ `toast/` (CDK Overlay, icon, nút; không nơi dùng), giữ `toast-host/` — thư mục `shared/components/toast/` không còn (đọc mã 2026-11-18) | Đã trả lời |
| 4 | Có giữ lịch sử thông báo để xem lại không? Toast nay mang cả lỗi, cảnh báo tự tắt sau 8 giây | Khu thông báo trong ứng dụng (chưa có) |
| 5 | Đo bằng trình đọc màn hình thật: `role="status"` của thành công, thông tin không cắt câu đang đọc ở chỗ khác; bốn tone, toast mới nối nhau | `test-engineer`, lượt kiểm trợ năng lô 2 |
| 6 | **Hết đối tượng 2026-11-18:** toast không còn nền đảo, vòng focus theo `--core-focus-ring-color` — xem 9 | Đã đóng, thay bằng 9 |
| 7 | **WCAG 2.2.1 và bàn phím khi toast không có nút** (phần lớn toast): không có gì nhận focus, bàn phím không dừng được đồng hồ, không tắt sớm được; chỉ trình đọc màn hình nghe `role`. Chấp nhận (ngoại lệ 1) hay thêm đường phím, ví dụ phím tắt chuyển focus vào toast gần nhất. Mặc định: không phím tắt | Người dùng, khi review |
| 8 | **Đã đóng 2026-11-18:** tooltip của nút đóng — nút đóng bị gỡ, hàng 43 bảng dịch (LW2) không áp dụng | Đã đóng, hết đối tượng |
| 9 | **Vòng focus nút hành động trên nền tone chưa đo.** `--core-focus-ring-color` trên nền nhạt tone xếp trên `--core-color-bg-surface-raised`, bốn tone, hai theme — chưa có cặp ở [`../DESIGN.md`](../DESIGN.md) §12.6; đo và thêm trước khi lật ✅. Kèm: gỡ hay giữ `--core-focus-ring-color-inverse` (không còn nơi dùng ở toast) | `design-expert` đo; người dùng quyết gỡ hay giữ |
| 10 | **Viền trái 4px chưa có bậc token.** Hệ chỉ có `--core-border-width-1`, `-1-5`, `-2`; spec mặc định `--core-border-width-2` (mảnh hơn bản xem trước), mã đang dùng `--core-space-gap-sm` (4px, token khe làm độ dày viền). Giữ bậc có sẵn hay thêm một bậc dày vào bảng token | Người dùng; rồi `design-expert` ghi bảng token |
| 11 | **Nút hành động ở theme tối chưa đo.** [`Button.md`](./Button.md) đọc bậc `-raised` trên hộp thoại, popover, panel — toast chưa trong danh sách, nút `secondary` có thể trùng nền | Người dùng; `frontend-expert` đo ở theme tối |
| 12 | **Đã đóng 2026-11-18:** mã dùng đúng bốn tên `thanhCong`, `thongTin`, `canhBao`, `loi` với `tuyChon { details, action }`; `giuLai` đã gỡ | Đã đóng |
| 13 | **Đã đóng 2026-11-18:** lỗi 5xx không có mã theo dõi — mọi 5xx thuộc lớp lỗi xuyên suốt nên vào hộp, theo [`../../quy-uoc/fe-api-client.md`](../../quy-uoc/fe-api-client.md) §2.2, đoạn *Kênh hiện lỗi* | Đã đóng |
| 14 | **Trần số toast cùng lúc, gộp toast trùng nội dung chưa chốt** — nhiều lỗi liên tiếp có thể chồng cao quá khung nhìn. Đặt trần, gộp trùng, hay để vậy | Người dùng |
| 15 | **Nút *Tải dòng lỗi* biến mất sau 10 giây** (luồng nhập tệp, [`Toolbar.md`](./Toolbar.md)): hệ quả của không nút ×, ghi để người dùng biết; không đề xuất đảo | Người dùng |
| 16 | **Token tầng component ngoài spec.** Mã có thêm `--core-toast-offset`, `--core-toast-title`, `--core-toast-bg-<tone>`, `--core-toast-border-<tone>`, `--core-toast-icon-<tone>`; spec khai bốn (`-bg`, `-radius`, `-width`, `-accent-width`). Thêm vào spec (mở rộng bộ token component) hay gỡ khỏi mã | Người dùng; `design-expert` ghi spec hay `frontend-expert` gỡ mã |

## Lịch sử quyết định

| Ngày | Giá trị cũ → giá trị mới | Vì sao |
| --- | --- | --- |
| 2026-11-11 | Bốn vai `success` · `info` · `warning` · `danger`; lỗi không tự tắt; thời gian theo công thức 3000–5000 ms, 10000 ms khi có nút; icon theo vai, nút đóng, nút hành động, `traceId`; nền sáng; chồng trần ba → **chỉ thành công, thông tin**; 3000 ms; mờ ra 1000 ms; nền tối; không icon, không nút; một chỗ | Fiori `sap.m.MessageToast`; người dùng duyệt Q3, **đảo** quyết định 2026-11-10 — ADR-0141 quyết định 40 |
| 2026-11-11 | Vai đọc `status` cho thành công, thông tin → `alert` | Fiori `MessageToast.js` đặt `role="alert"` |
| 2026-11-11 | Bảng *Độ lệch so với NXT* → bảng *Ngoại lệ so với Fiori* | Thứ bậc Fiori → NXT |
| 2026-11-12 | Bảng *có thật hôm nay*: "Chưa — nợ FE lô 2, 3" → **Có**: toast chỉ `thanhCong`, `thongTin`, không icon, không nút, đồng hồ 3000 ms, mờ ra 1000 ms; gỡ neo chuỗi đã xoá (`TOAST_TRAN_TU_TAT`, `giaiThoiGianTuTatMs`, `ICON_THEO_VAI`, `toast__action`, `ToastSeverity`, `this.toast.loi(`); lớp ghép `ToastComponent` → `CoreToastList` ở `toast-host/`; neo ca A11 sang `a11-hop-loi-tra-focus.ts`; lỗi tầng `core/` và cảnh báo xung đột 409 đã sang hộp thông báo | Mã đã về (lô 2, 3); phiên chính chốt theo uỷ quyền 2026-11-12 — ADR-0142 |
| 2026-11-12 | Cầu `@deprecated` `canhBao`, `loi` và kiểu `ToastHanhDong` "còn, đang gỡ" → **đã gỡ**; dòng `dismiss` của `ToastService` từ "hết" → ghi theo mã: `dismiss(id, lyDo?)` là đường gỡ toast mà nơi ghép ứng dụng nối với output `dismissed` | Mã đã về (FE đợt 2); phiên chính chốt theo uỷ quyền 2026-11-12 — `dismiss` là dây nối nội bộ của đồng hồ, không phải vai hay nút đã bỏ theo Q3 |
| 2026-11-13 | Nền tối Horizon, mờ ra 1000 ms, token `--core-toast-*` theo Horizon, giảm chuyển động là ngoại lệ `tro-nang`, phông là ngoại lệ `phap-ly` → `--core-color-bg-inverse`, mờ `--core-motion-duration-normal`, bóng `--core-elevation-pop`; hai ngoại lệ hết; dòng *Mốc nguồn* thay *Nguồn gốc*, *Mốc Fiori* | ADR-0143 — nguồn hình thức là bản xem trước đã duyệt; DESIGN.md §7 |
| 2026-11-16 | Vị trí, xếp chồng, bề rộng tối đa chờ chốt → đáy giữa khung nhìn xếp cột, trần `--core-size-popover-md`; hai hiện thực toast → gỡ `toast/`, giữ `toast-host/` | Người dùng chốt `Cần chốt` 1, 2, 3 |
| 2026-11-16 | Dòng *Mốc nguồn* theo bản xem trước → trỏ HIG `feedback`, `accessibility` (suy diễn); bảng ngoại lệ ghi hàng 20, 67 của bảng dịch làm chuẩn đo, vẫn không có hàng | ADR-0153 quyết định 11, 12 |
| 2026-11-17 | Mọi toast tự tắt, không nút (Q3) → thêm kiểu **ở lại**: `giuLai`, không tự tắt, dòng `details`, tối đa một nút hành động, nút đóng; output `actionTriggered`, lý do `'close'`. Toast thường giữ nguyên | Người dùng chốt luồng nhập tệp của ADR-0158: nhập xong có dòng lỗi thì *"có thông báo + nút tải; tải hay không là do người dùng quyết định"*, không mở hộp chặn. Đảo một phần Q3 cho riêng kiểu mới |
| 2026-11-17 | Vòng focus của nút trên nền đảo chưa có token → `--core-focus-ring-color-inverse` (`blue-500` cả hai theme) | Đo: `--core-focus-ring-color` sáng chỉ đạt 2.55 trên `--core-color-bg-inverse`; người dùng chọn phương án (a), *Cần chốt* 6 |
| 2026-11-18 | Bề mặt đảo `--core-color-bg-inverse`, chữ `--core-color-text-inverse`, không icon, không màu theo loại tin; chỉ thành công, thông tin; **đáy giữa** khung nhìn → **góc phải dưới**, **bốn tone** (thành công xanh lá, thông tin xanh dương, cảnh báo vàng, lỗi đỏ): thẻ bo góc, nền nhạt theo tone cộng viền trái đậm theo tone, icon tone đầu dòng, tiêu đề cộng tối đa một dòng chi tiết; token `--core-toast-text` bỏ, mặc định `--core-toast-bg` → `--core-color-bg-surface-raised`, thêm `--core-toast-accent-width` | Người dùng chốt 2026-11-18 (quyết định 1) sau bản xem trước phương án (a); [ADR-0163](../../adr/0163-toast-goc-phai-duoi-bon-tone-moi-toast-tu-tat-loi-thuong-ve-toast-loi-nang-giu-hop-thong-bao-hop-theo-tone-o-chua-luu-la-cham-tron.md) sửa phần toast của ADR-0143, ADR-0153 |
| 2026-11-18 | Toast thường tự tắt 3000 ms, toast ở lại có nút đóng không tự tắt, bấm ra ngoài làm mờ mọi toast → **không nút ×**, mọi toast tự tắt: thành công, thông tin 4000 ms; cảnh báo, lỗi 8000 ms; toast có nút hành động 10000 ms; rê chuột hay focus thì tạm dừng đếm; bấm vào thân toast thì tắt; `Esc` khi focus trong toast thì tắt; bấm ra ngoài không còn tác dụng; nút hành động không đóng toast. Kiểu "ở lại" `giuLai` hết nghĩa. Thêm hai hàng ngoại lệ `nghiep-vu`; đóng *Cần chốt* 8 (tooltip nút đóng) và 6 (vòng focus nền đảo) | Người dùng chốt 2026-11-18 (quyết định 2); chỗ khác hàng 67 của bảng dịch ghi thành ngoại lệ `nghiep-vu` |
| 2026-11-18 | Lỗi, cảnh báo của thao tác đi hộp thông báo, toast chỉ thành công, thông tin (ADR-0142) → lỗi, cảnh báo **thường** mà màn không tự hiện tại chỗ đi toast đỏ, vàng; xung đột ghi, quá tần suất đi vàng; hộp thông báo giữ cho lỗi nặng; lỗi màn đã tự hiện tại chỗ giữ tại chỗ. Phân loại theo mã nằm ở nguồn trỏ ở dòng dưới. Phép chia kênh viết lần đầu ở bảng *Kênh của lỗi, cảnh báo* của tệp này — đổi chủ ở dòng dưới | Người dùng chốt 2026-11-18 (quyết định 3); [ADR-0163](../../adr/0163-toast-goc-phai-duoi-bon-tone-moi-toast-tu-tat-loi-thuong-ve-toast-loi-nang-giu-hop-thong-bao-hop-theo-tone-o-chua-luu-la-cham-tron.md) sửa một phần ADR-0142. |
| 2026-11-18 | **Khớp mã.** Mục *Kênh của lỗi, cảnh báo* từ bảng bốn dòng → một dòng trỏ [`fe-api-client.md`](../../quy-uoc/fe-api-client.md) §2.2, đoạn *Kênh hiện lỗi* (chủ ở `docs/OWNERSHIP.md`); gỡ ba chỗ lệch nguồn đó: 401 không mở hộp, toast lỗi và cảnh báo **có** mã theo dõi ở dòng chi tiết khi có `traceId`, mọi 5xx vào hộp (đóng *Cần chốt* 13). Vai đọc `role="alert"` mọi tone → `status` thành công, thông tin, `alert` cảnh báo, lỗi (theo mã). Lý do rời `'click'`, `'escape'` → `'close'`; `ToastTone` ghi giá trị tiếng Việt như mã. Đóng *Cần chốt* 3, 12; thêm 16 | Mã toast đã về; spec theo mã ở chỗ mã là hình dạng API, giữ nguyên spec ở chỗ mã lệch (ba chỗ ở bảng *Có thật hôm nay*, dòng *Hình thức*) |
| 2026-11-26 | Vào, ra chỉ `opacity` `--core-motion-duration-normal`, spec không nhận phần trượt của bản xem trước → vào mờ cộng trượt ngang từ phải, ra mờ cộng trượt sang phải, toast còn lại dồn chỗ bằng FLIP, theo vai toast của [`../DESIGN.md`](../DESIGN.md) §7; P1 (mã trượt dọc, spec nói chỉ mờ) thành code lệch spec theo hướng mới | Người dùng chọn mức Rõ trên bản xem trước chuyển động; ADR-0173 qđ 11; chỉ trên nhánh dự án |
| 2026-11-26 (lượt sau) | Toast còn lại dồn chỗ sau khi toast kia ra xong → dồn chỗ **ngay** trong lúc nó mờ ra; toast đang ra rời luồng tại chỗ, mang `inert`. Bảng đầu tệp theo mã đã về | Người dùng chốt 2026-11-26 sau lượt thi công; ADR-0173 |
| 2026-11-26 (giảm theo đo) | `--core-motion-duration-toast-enter` 336ms → 240ms; `-toast-exit` 252ms → 180ms; `-toast-shift` 280ms → 200ms; `--core-motion-ease-toast-enter` `--core-ease-overshoot` → `--core-ease-overshoot-soft`; khoảng trượt không đổi (giảm về mức Vừa theo đo hiệu năng — [`../DESIGN.md`](../DESIGN.md) §12.3) | Người dùng chốt 2026-11-26 sau phép đo; ADR-0173 qđ 9 |
