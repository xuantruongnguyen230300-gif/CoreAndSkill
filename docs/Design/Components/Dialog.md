---
kind: luat
scope: core
verified: chua-doi-chieu
---

# Dialog

🚧 **ĐÃ CHỐT — ĐANG THI CÔNG.** Spec viết đè theo [ADR-0143](../../adr/0143-nguon-hinh-thuc-ios-don-gian-tu-dung-tren-token-va-cdk-bo-fiori-nxt-ha-co-tep-sinh-go-cong-cu-chep-mat-do-gon-menu-thu-hep.md) quyết định 7, 10, 11, trên bản viết đè ngày 2026-11-10 cho lượt thay hàng `dialog` của [`../COMPONENTS.md`](../COMPONENTS.md) §3.1 ([ADR-0131](../../adr/0131-thay-primeng-bang-component-tu-so-huu-theo-nxt-design-go-primeng-trong-lo-dau-roi-thay-tai-cho-trong-shared-components.md) quyết định 9, 10), gồm **hộp xác nhận** — `ConfirmDialog` rút theo [`../COMPONENTS.md`](../COMPONENTS.md) §8. **Mã mới đã về ngày 2026-11-10; nơi dùng đã chuyển, bản cũ đã xoá** (đối chiếu 2026-11-10: thư mục `shared/ui/` và `shared/components/confirm-dialog/` không còn; không tệp nào dưới `src/FE/src/app` còn chuỗi `<core-confirm-dialog`; tệp [VD] không còn `it.fails(` nào). **Hình thức trong mã còn kiểu Horizon chép từ NXT**; hình đích là spec này. **Viết đè một phần 2026-11-18** theo quyết định 3, 4 của người dùng (khuôn hộp xác nhận, hộp thông báo theo tone — phương án "PA 2" của bản xem trước; kênh lỗi mới) — [ADR-0163](../../adr/0163-toast-goc-phai-duoi-bon-tone-moi-toast-tu-tat-loi-thuong-ve-toast-loi-nang-giu-hop-thong-bao-hop-theo-tone-o-chua-luu-la-cham-tron.md), sửa một phần [ADR-0142](../../adr/0142-loi-tu-tang-core-fe-hien-bang-hop-thong-bao-khong-bang-toast-co-bo-qua-toast-loi-doi-ten-man-tu-hien-loi.md) và [ADR-0143](../../adr/0143-nguon-hinh-thuc-ios-don-gian-tu-dung-tren-token-va-cdk-bo-fiori-nxt-ha-co-tep-sinh-go-cong-cu-chep-mat-do-gon-menu-thu-hep.md); `frontend-expert` đang thi công song song, dòng *Khuôn hộp xác nhận, hộp thông báo theo tone* ở bảng dưới khai phần còn nợ. Nhãn giữ `🚧`: chưa ai đối chiếu trọn spec với mã.

**Hình đích (ADR-0143):** bo `--core-radius-dialog`, bóng `--core-elevation-pop`, nền che `--core-color-bg-overlay` là màu **đặc**, không `backdrop-filter`; chân dồn phải **[Huỷ] rồi [Xác nhận]**; xác nhận hành động nguy hiểm dùng nút `danger` **nền đặc** — `--core-color-bg-danger`, chữ `--core-color-text-on-danger` (người dùng chốt 2026-11-18, đảo "giữ nền nhạt" 2026-11-17; riêng hộp xác nhận, mọi nút `danger` khác vẫn nền nhạt); focus lúc mở vào Huỷ; bấm nền không đóng; dòng lỗi giữ chỗ cố định một dòng; hộp là lớp nổi, không chiếm chỗ. Giữ: form tạo/sửa ngắn vào hộp thoại; **lỗi nặng** vào hộp thông báo, lỗi, cảnh báo thường của thao tác vào [`Toast.md`](./Toast.md), lỗi ở lại trong trang vào dải [`Alert.md`](./Alert.md) — phép chia ở [`fe-api-client.md`](../../quy-uoc/fe-api-client.md) §2.2, đoạn *Kênh hiện lỗi*. Hộp xác nhận, hộp thông báo: **vòng icon tròn theo tone ở trái**, tiêu đề đậm, nội dung, chân nút dồn phải — mục *Biến thể*. Nghiệp vụ — chặn đóng khi `dirty`, chặn khi đang ghi, Enter gửi form, câu chữ của từng hộp — giữ nguyên.

| Mục trong spec | Có thật hôm nay (đối chiếu neo trong mã 2026-11-12) | Sẽ thành |
| --- | --- | --- |
| Nền và hình dạng của hộp thoại | **Có** (đọc mã 2026-11-12). Khung và kiểu hộp là mã sinh: `src/FE/src/app/shared/components/dialog/src/dialog.ts`, chuỗi `export class CoreDialog`; lớp ghép mở hộp cho màn: `src/FE/src/app/shared/components/dialog-host/dialog.service.ts`, chuỗi `export class DialogService`; `src/FE/src/app/shared/components/dialog-host/overlay-stack.service.ts`, chuỗi `this.dialog.open<R, D, C>(` (CDK `Dialog`) | — |
| Hai mặt khai báo | **Có.** `src/FE/src/app/shared/components/dialog-host/dialog.component.ts`, chuỗi `selector: 'core-dialog'` (lớp `CoreDialogHost`); `src/FE/src/app/shared/components/dialog-host/dialog-confirm.component.ts`, chuỗi `selector: 'core-dialog-confirm'` (lớp `CoreDialogConfirm`). Nơi dùng dưới `platform/`, chân hộp qua `coreDialogFooter` — chẳng hạn `src/FE/src/app/platform/quan-tri/vai-tro/pages/danh-sach/danh-sach-vai-tro.page.html`, chuỗi `coreDialogFooter` | — |
| Chặn đóng khi `dirty` và khi đang ghi | **Hộp ở lại thật.** `src/FE/src/app/shared/components/dialog-host/dialog.component.ts`, chuỗi `private choPhepDong(): boolean {`; ca ghim: `src/FE/src/app/shared/components/dialog-host/dialog.component.spec.ts`, chuỗi `hộp KHÔNG đóng, chữ đã gõ còn nguyên` | — |
| Đường đóng quyết sau lượt render kế tiếp | **Có** (đọc mã 2026-11-12). `src/FE/src/app/shared/components/dialog-host/dialog.component.ts`, chuỗi `private choPhepDong(): boolean {`: lần gọi từ Escape hay nút Huỷ chỉ hoãn — chuỗi `this.cdr.markForCheck();` rồi chuỗi `afterNextRender(` — sau lượt render hộp tự thử đóng lại và lúc đó mới đọc `loadingBlocksClose`, `loading`, `dirty`. Ca ghim: `dialog.component.spec.ts` cùng thư mục, chuỗi `Escape tới TRƯỚC lượt dò thay đổi của lần gõ cuối` | — |
| Trả focus về nơi mở | **Có.** `src/FE/src/app/shared/components/dialog-host/overlay-stack.service.ts`, chuỗi `private traFocus(`: CDK `restoreFocus`, đường lui về lớp bên dưới và về `main` | — |
| Tên truy cập | **Có.** `src/FE/src/app/shared/components/dialog/src/dialog.ts`, chuỗi `protected readonly titleId`: id của `<h2>` suy từ id của `DialogRef`, cùng công thức với `ariaLabelledBy` của `dialog.service.ts` | — |
| Escape chỉ lớp trên cùng; hộp dưới `inert` | **Có.** `src/FE/src/app/shared/components/dialog-host/overlay-stack.service.ts`, chuỗi `setAttribute('inert', '')`; Escape do bộ phát phím của CDK giao cho lớp trên cùng | — |
| Focus lúc mở | **Có.** `src/FE/src/app/shared/components/dialog-host/dialog-focus.ts`, chuỗi `export function datFocusDauHop(`, đặt qua `datFocusLucMo` | — |
| Hộp xác nhận | **Có.** `src/FE/src/app/shared/components/dialog-host/dialog-confirm-body.component.ts`, chuỗi `'[attr.data-severity]': 'severity()'`: thân dùng chung cho `core-dialog-confirm`. `DialogService.confirm` mở nội dung `CoreDialogConfirmContent` (`src/FE/src/app/shared/components/dialog-host/dialog-confirm-content.component.ts`, chuỗi `export class CoreDialogConfirmContent`), nội dung này vẽ đúng thân `core-dialog-confirm` rồi mở qua chồng lớp nổi — xem dòng *`DialogService.confirm`* dưới | — |
| Lớp chồng | **Có.** `src/FE/src/app/shared/components/dialog/src/dialog.css`, chuỗi `.core-dialog-pane`: không `z-index`, lớp nổi ở top layer của CDK; thứ tự `@layer` khai ở `src/FE/src/styles/sinh-lop.css`, chuỗi `cdk-overlay` | — |
| Vòng đời theo điều hướng | **Có.** `src/FE/src/app/shared/components/dialog-host/overlay-stack.service.ts`, chuỗi `closeOnNavigation: false,` — hộp gỡ khi chủ bị huỷ, hay khi điều hướng làm đổi path (query/fragment không tính) — luật ở đoạn sau bảng phương thức của mục `### DialogService` | — |
| Harness | **Có.** `src/FE/src/app/shared/components/dialog/dialog.harness.ts`, chuỗi `export class DialogHarness` | — |
| Hộp thoại có form — Enter gửi (luật của nơi dùng, mục *Hộp thoại có form*) | **Có** (đọc mã 2026-11-12). Mỗi hộp thoại có form dưới `src/FE/src/app/platform/` mang một `<form>` có `id` khuôn `<tên hộp>-form` và nút chính ở chân là `type="submit"` gắn `form="<id>"` (hai chuỗi nằm trên hai dòng liền nhau của thẻ nút): `quan-tri/nguoi-dung/components/hop-sua-nguoi-dung/hop-sua-nguoi-dung.component.html`, chuỗi `form="hop-sua-nguoi-dung-form"`; `quan-tri/nguoi-dung/components/hop-tao-nguoi-dung/hop-tao-nguoi-dung.component.html`, chuỗi `form="hop-tao-nguoi-dung-form"` (form tạo đã sang Dialog `md`, không còn Drawer); `quan-tri/nguoi-dung/components/hop-dat-lai-mat-khau/hop-dat-lai-mat-khau.component.html`, chuỗi `form="hop-dat-lai-mat-khau-form"`; `quan-tri/nguoi-dung/components/hop-gan-vai-tro/hop-gan-vai-tro.component.html`, chuỗi `form="hop-gan-vai-tro-form"`; `quan-tri/vai-tro/pages/danh-sach/danh-sach-vai-tro.page.html`, chuỗi `form="hop-vai-tro-form"`; `he-thong/don-vi/components/hop-tao-don-vi/hop-tao-don-vi.component.html`, chuỗi `form="hop-tao-don-vi-form"`; `he-thong/don-vi/components/hop-quan-tri-don-vi/hop-quan-tri-don-vi.component.html`, chuỗi `form="hop-khoi-phuc-quan-tri-form"` (hộp Khôi phục) và chuỗi `form="hop-tao-quan-tri-form"` (hộp tạo quản trị). Một đường gửi: không còn chuỗi `(click)="submitted.emit()"` dưới `platform/`. Ca đơn vị dùng chung `src/FE/src/app/shared/components/dialog/dialog-enter.testing.ts`, chuỗi `export function enterTrongO(` — mô phỏng Enter bằng cách bấm nút gửi mặc định, **không** gõ phím thật — có ở spec của năm hộp (sửa người dùng, đặt lại mật khẩu, gán vai trò, vai trò, quản trị đơn vị; ca *nút chính `loading` → Enter không gửi*, tìm bằng chuỗi `Enter không gửi`); **hộp tạo người dùng và hộp tạo đơn vị chưa có ca `enterTrongO`**. Ca gõ phím thật: `src/FE/e2e/man/10-nguoi-dung.spec.ts`, chuỗi `hộp Sửa: Enter trong ô Họ tên gửi form đúng một lần` — chỉ hộp Sửa người dùng. **Chưa có ca:** Enter khi form sai nói chung — duy nhất hộp vai trò có ca (`danh-sach-vai-tro.giu-hanh-vi-dialog.spec.ts`, chuỗi `Enter ở ô trống: form không hợp lệ`) và ca đó chỉ ghim *không gọi API, hộp giữ mở*, chưa ghim lỗi hiện ở mọi ô và focus về ô lỗi đầu ([`FormField.md`](./FormField.md) hàng 9, 30); Enter khi máy chủ trả 409; Enter hai lần liên tiếp (chặn gửi lặp ở store, trạng thái `dangGui`). Phần ca còn thiếu là việc của `test-engineer` | Phần còn lại: ba ca chưa có ở trên; ca `enterTrongO` cho hai hộp tạo; ca gõ phím thật cho các hộp còn lại nếu cần — `test-engineer`. Danh sách hộp ở spec màn — [`../Screens/10-nguoi-dung.md`](../Screens/10-nguoi-dung.md), [`../Screens/11-vai-tro.md`](../Screens/11-vai-tro.md), [`../Screens/20-don-vi.md`](../Screens/20-don-vi.md) |
| Đầu hộp không nút ✕ | **Có ở lớp ghép** (đọc mã 2026-11-12): `src/FE/src/app/shared/components/dialog-host/dialog.component.ts`, chuỗi `readonly closable = input(false, { transform: booleanAttribute });` — không nơi dùng nào truyền `true`. Khung `CoreDialogLayout` (`src/FE/src/app/shared/components/dialog/src/dialog.ts`, chuỗi `readonly closable = input(true, { transform: booleanAttribute });`) giữ mặc định `true`; hộp xác nhận, hộp thông báo và `core-dialog` đều truyền `[closable]="false"` | Còn lại: gỡ hẳn input `closable` của `CoreDialogHost` khi cần — không việc nào chặn |
| Nút xác nhận theo mức | **Có** (đọc mã 2026-11-16): `src/FE/src/app/shared/components/dialog-host/dialog-confirm-body.component.html`, chuỗi `[variant]="severity() === 'danger' ? 'danger' : 'primary'"`; hộp sinh của `DialogService.confirm`: `src/FE/src/app/shared/components/dialog/src/dialog.ts`, chuỗi `[variant]="danger ? 'danger' : 'primary'"`. Quyết định giữ `danger` thay `primary` khi người dùng vừa chủ ý chọn thao tác: hàng 37 bảng dịch, luật web LW1. Nút `danger` vẽ nền nhạt chữ đỏ (spec 2026-11-17). **Đổi 2026-11-18, mã đã về** (đọc mã 2026-11-18): `src/FE/src/app/shared/components/dialog/src/dialog.scss`, chuỗi `--core-button-danger-bg: var(--core-color-bg-danger);`, chuỗi `--core-button-danger-text: var(--core-color-text-on-danger);` gán ở `.core-dialog__footer` | Hover của nút đặc — *Cần chốt* 13 |
| Control trong hộp ở theme tối — bậc `-raised` (người dùng chốt 2026-11-17; mục *Token dùng*) | Nút `secondary`, ô nhập, vòng icon mức `ask` đọc `--core-color-bg-subtle`, `--core-color-bg-input` — ở theme tối bằng đúng nền hộp, đo 2026-11-16: "Huỷ", "Không lưu" trông như chữ trần, ô nhập lúc nghỉ không thấy khung. Từ 2026-11-18 vòng icon mức `ask` là tone thông tin (`--core-color-bg-info-subtle`) nên không còn đọc bậc `-raised` | Có một phần (đọc mã 2026-11-17): `src/FE/src/app/shared/components/dialog/_token.scss`, chuỗi `$details-bg: var(--core-dialog-details-bg, var(--core-color-bg-subtle-raised));`; nút trong lớp nổi: `button/src/button.scss`, chuỗi `:where(.cdk-overlay-container) .core-button {`. Chưa đo lại bằng trình duyệt ở theme tối — `test-engineer` |
| Thứ tự nút ở chân | **Có** (đọc mã 2026-11-16): `dialog-confirm-body.component.html`, nút Huỷ mang chuỗi `data-autofocus` đứng trước nút xác nhận; hộp dưới `platform/` mang nút Huỷ trước nút `type="submit"` trong chuỗi `coreDialogFooter`, ví dụ `src/FE/src/app/platform/quan-tri/vai-tro/pages/danh-sach/danh-sach-vai-tro.page.html`, chuỗi `form="hop-vai-tro-form"`. Ca kiểm thứ tự nút chưa đọc lại | Ca kiểm thứ tự nút đối chiếu với DOM mới — `test-engineer` |
| Hộp thông báo có nút hành động ([ADR-0142](../../adr/0142-loi-tu-tang-core-fe-hien-bang-hop-thong-bao-khong-bang-toast-co-bo-qua-toast-loi-doi-ten-man-tu-hien-loi.md)) | **Có** (đọc mã 2026-11-12, thứ tự nút đọc lại 2026-11-16): `src/FE/src/app/shared/components/dialog-host/dialog.service.ts`, chuỗi `notify(cauHinh: DialogNotifyConfig): Observable<string>`; `actions` ở `src/FE/src/app/shared/components/dialog-host/dialog.types.ts`, chuỗi `actions?: readonly DialogNotifyAction[];` | Đã có thứ tự đích: `dialog-notify-content.component.html`, chuỗi `[variant]="chinh ? 'primary' : 'secondary'"` với `chinh` là phần tử cuối của `hanhDongNguoc` (đọc mã 2026-11-16) — nút hành động đầu mảng đứng ngoài cùng phải, "Đóng" ngoài cùng trái |
| Dòng lỗi của hộp xác nhận | **Có** (đọc mã 2026-11-16): `dialog-confirm-body.component.html`, chuỗi `class="core-dialog__error"` luôn dựng, chuỗi `core-dialog__error-text` (chữ `--core-color-text-danger` kèm `<core-icon … name="error" />`) chỉ vào trong khi có lỗi, không còn `core-alert`; `src/FE/src/app/shared/components/dialog-host/dialog-noi-dung.scss`, chuỗi `min-block-size: 1lh;`. Chỗ giữ chưa có lỗi chỉ cao một dòng chữ (không còn đệm và viền của dải `Alert`); hiện lỗi một dòng không đổi chiều cao hộp (ca `dialog-confirm.component.spec.ts`, chuỗi `chỗ của dòng lỗi giữ sẵn`) | Không còn nợ. Lỗi dài hơn một dòng thì dòng giãn ra (hộp cao thêm), đúng LW7 chỉ cho lỗi một dòng |
| Chuyển động, nền che | Mã đã về (đọc mã 2026-11-26), chưa đo, chưa đối chiếu trọn: điểm chặn đóng duy nhất — `dialog-host/overlay-stack.service.ts`, chuỗi `const chieuRa = new ChieuRaHopThoai({`; lớp `ChieuRaHopThoai` ở tệp dùng chung `shared/components/chuyen-dong-lop-noi.ts` ([`../DESIGN.md`](../DESIGN.md) §7 *Lớp nổi neo*, gạch *Hiện thực dùng chung*); keyframe ở `dialog/src/dialog.chuyen-dong.scss`; nền che đè nhịp `transition` của CSS cấu trúc CDK bằng token của chính nó (P2) — cùng tệp, chuỗi `animation: core-nen-vao var(--core-motion-duration-backdrop-enter)`. Đóng bằng `open = false` (`dialog-host/dialog.component.ts`, chuỗi `readonly open = input(false, { transform: booleanAttribute });`) có chiều ra — 🚧 đang thi công | Đo ô *mở, đóng hộp thoại trên màn có thẻ kính* của ADR-0173 qđ 9; ca *đóng hộp thoại vẫn có chiều ra* (qđ 10) — `test-engineer` |
| Hình khối và token | `dialog/src/dialog.scss`, chuỗi `box-shadow: var(--core-elevation-pop);`, chuỗi `.core-dialog__icon {`, chuỗi `border-radius: var(--core-radius-pill);` | Chưa đối chiếu lại từng token với bảng *Token dùng* |
| Khuôn hộp xác nhận, hộp thông báo theo tone — 2026-11-18, mục *Biến thể* (hộp thoại có form **không** đổi khung) | **Có** (đọc mã 2026-11-18, `frontend-expert` thi công xong): `dialog/src/dialog.scss`, chuỗi `.core-dialog[data-tone] {` — khung `core-dialog-layout.core-dialog` có `data-tone` là lưới hai cột, chuỗi `grid-template-columns: auto minmax(0, 1fr);`; vòng icon `.core-dialog__icon` là **con trực tiếp của khung**, đứng trước `.core-dialog__header`, chiếm hàng đầu ở cột trái; header, thân, chân ở cột phải, chân dồn phải; hộp **không** tone (form) không đổi. Mức `ask` dùng màu thông tin, hết vòng xám. Thông báo `warning` không hành động: `dialog-host/dialog-notify-content.component.ts`, chuỗi `chiMotNutCanhBao`, một nút `primary` "Đã hiểu" (`chung.daHieu`) | Ca `getSeverity()`, thứ tự nút, ca một nút "Đã hiểu" — `test-engineer`; chưa đo bằng trình duyệt ở theme tối |
| `DialogService.confirm` — hộp hỏi một lần qua chồng lớp nổi | **Có** (đọc mã 2026-11-17). `src/FE/src/app/shared/components/dialog-host/dialog.service.ts`, chuỗi `confirm(cauHinh: DialogConfirmConfig): Observable<DialogConfirmResult>` — mở `CoreDialogConfirmContent` (chuỗi `export class CoreDialogConfirmContent` ở `dialog-confirm-content.component.ts` cùng thư mục) qua `OverlayStackService` (hộp dưới `inert`, Escape lớp trên cùng, trả focus). Cấu hình có `severity` (`ask`/`warning`/`danger`, mặc định `ask`): `src/FE/src/app/shared/components/dialog-host/dialog.types.ts`, chuỗi `severity?: DialogSeverity;`; nội dung đặt `[severity]="cauHinh.severity ?? 'ask'"`, nên icon trạng thái và nút xác nhận theo mức đi cùng thân `core-dialog-confirm`. Nơi dùng hôm nay: `Toolbar` hàng loạt — `src/FE/src/app/shared/components/toolbar/toolbar.component.ts`, chuỗi `severity: a.confirmSeverity ?? 'warning'` (`message` từ `confirmMessageKey`; `confirmSeverity` suy từ `variant` ở `toolbar-actions.ts`, chuỗi `bulk.variant === 'danger' ? 'danger' : 'warning'`) | — |

Mục không có tên trong bảng thì chưa ai đối chiếu với mã.

**Nền:** tự dựng, trên `@angular/cdk/dialog` (gói CDK đã có sẵn, không thư viện UI). Bẫy focus, khôi phục focus, khoá cuộn nền là hành vi "khó" của [`../COMPONENTS.md`](../COMPONENTS.md) §4; bản cũ giao việc đó cho PrimeNG, bản mới giao cho CDK. Thư mục `src/FE/src/app/shared/components/dialog-host/` (lớp ghép), tệp chính `dialog.component.ts`, lớp `CoreDialogHost`; khung sinh ở `src/FE/src/app/shared/components/dialog/` ([`../../quy-uoc/fe-ui-conventions.md`](../../quy-uoc/fe-ui-conventions.md) §1.5). Tệp chia theo F22: service, khung, hộp thoại khai báo, hộp xác nhận khai báo.

**Mốc nguồn:** HIG `alerts` cho hộp xác nhận và hộp thông báo, `sheets` cho hộp thoại có form (đọc 2026-11-16); giá trị: bản xem trước đã duyệt 2026-11-13, khối "HỘP XÁC NHẬN" (hộp thoại có form và hộp thông báo dùng chung khung đó, bản xem trước không có mẫu riêng); token: nhóm `--core-dialog-*`.

---

## Mục đích

Một lớp nổi **chặn** ở giữa màn hình, buộc người dùng trả lời xong — nhập vài trường, hay quyết định một việc khó lấy lại — rồi mới quay lại trang.

Spec này phủ ba hình dạng của cùng một lớp: **hộp thoại** (nội dung do màn quyết), **hộp xác nhận** (một câu hỏi, hai nút), **hộp thông báo** (một tin phải đọc, một nút).

## Khi nào dùng / khi nào KHÔNG dùng

| Dùng | Không dùng |
| --- | --- |
| Hộp thoại: form tạo, sửa **ngắn** — tạo một bản ghi, sửa hồ sơ, đặt lại mật khẩu, nhập lý do, gán vai trò | 🛑 Form dài — quá khoảng bảy trường, hay chia nhóm cần tiêu đề con → **trang riêng** ([`ObjectPage.md`](./ObjectPage.md) ở chế độ sửa). Không còn ngăn kéo cạnh phải (Q2) |
| Hộp xác nhận: hành động có hậu quả, **không lấy lại được**, hay ảnh hưởng nhiều bản ghi; rời trang khi còn thay đổi chưa lưu | 🛑 Hành động lấy lại được: làm ngay rồi báo bằng [`Toast.md`](./Toast.md). "Hoàn tác" chưa làm trong đợt này — cần endpoint BE ngoài phạm vi TK-D6 của ADR-0131, người dùng chốt giữ hộp xác nhận — nên thao tác lấy lại được mà hôm nay đã hỏi xác nhận mức `warning` (ngừng sử dụng đơn vị, khoá người dùng) **giữ** hộp xác nhận |
| Hộp thông báo (`notify`): **lỗi nặng** (ranh giới ở [`fe-api-client.md`](../../quy-uoc/fe-api-client.md) §2.2, đoạn *Kênh hiện lỗi*) và tin phải đọc, chép lại (mã theo dõi); cảnh báo mà nơi gọi chủ ý chặn, một nút "Đã hiểu" | 🛑 Báo **thành công**, thông tin ngắn, và **lỗi, cảnh báo thường** của một thao tác mà màn không tự hiện tại chỗ → [`Toast.md`](./Toast.md) (phép chia ở [`fe-api-client.md`](../../quy-uoc/fe-api-client.md) §2.2, đoạn *Kênh hiện lỗi*). Lỗi, cảnh báo phải **ở lại trong trang** gắn với một vùng → [`Alert.md`](./Alert.md). Lỗi của một trường → [`FormField.md`](./FormField.md) |
| | 🛑 Menu hay chọn nhanh → [`Menu.md`](./Menu.md) |
| | 🛑 Mở hộp trong hộp: **cấm**, trừ ba ca: hộp xác nhận mở trên hộp thoại đang `dirty` (hỏi "rời trang?"); hộp thông báo lỗi mở trên hộp thoại vừa gửi thất bại; **hộp chọn giá trị** ([`ValueHelp.md`](./ValueHelp.md)) mở chồng lên hộp thoại form |

### Hỏi xác nhận là một cái thuế, và phần lớn nên bỏ

Mỗi hộp xác nhận là một cú bấm thêm cho **mọi** lần dùng, kể cả khi người dùng chắc chắn. Cái giá thật là người dùng học cách bấm "đồng ý" không đọc; hỏi quá nhiều thì đúng lúc câu hỏi quan trọng, nó cũng bị bấm qua. Thứ tự ưu tiên: làm cho hoàn tác được rồi làm luôn (chờ endpoint hoàn tác); không hoàn tác được nhưng ít hậu quả thì làm luôn; **không hoàn tác được và có hậu quả** thì mới hỏi.

## Biến thể

| Hình dạng | Vai | Dùng khi |
| --- | --- | --- |
| Hộp thoại — `core-dialog` | `role="dialog"`; thân và chân do màn quyết | Mặc định. Form tạo, sửa ngắn |
| Hộp xác nhận — `core-dialog-confirm` | `role="alertdialog"`; tiêu đề là câu hỏi, mô tả là hậu quả, hai nút | Hành động không lấy lại được |
| Hộp thông báo — `DialogService.notify` | `role="alertdialog"`; nút "Đóng", và tuỳ chọn **nút hành động** đứng sau nó — ví dụ "Tải lại trang". Tone `warning` không kèm nút hành động: một nút "Đã hiểu" thay "Đóng" | **Lỗi nặng** do tầng `core/` của FE phát hiện ([ADR-0142](../../adr/0142-loi-tu-tang-core-fe-hien-bang-hop-thong-bao-khong-bang-toast-co-bo-qua-toast-loi-doi-ten-man-tu-hien-loi.md), thu hẹp 2026-11-18 — lỗi thường đi `Toast`); tin phải đọc; cảnh báo chặn |

**Khuôn hộp xác nhận và hộp thông báo — theo tone** (người dùng chốt 2026-11-18, quyết định 4; áp cho hộp xác nhận và hộp thông báo, **không** áp cho hộp thoại có form — hộp đó giữ khung đầu, thân, chân): hai cột. Cột trái là **vòng icon tròn theo tone**, `--core-dialog-icon-size`, icon `--core-size-icon-lg` bên trong, đứng đầu cột chữ — phần tử con trực tiếp của khung, trước đầu hộp. Cột phải xếp dọc: tiêu đề đậm, nội dung, chân nút dồn phải. Khung chỉ là lưới hai cột khi hộp có tone; hộp không tone (form) giữ khung đầu, thân, chân. Khe giữa hai cột `--core-space-gap-xl`; khe tiêu đề — nội dung `--core-space-gap-sm`; khe giữa khối chữ và chân `--core-space-gap-lg`. Tone nói bằng **màu vòng icon** (màu chủ đạo hỏi thường · đỏ nguy hiểm, lỗi · vàng cảnh báo), hình icon và tiêu đề. Đầu hộp **không** vòng icon nằm trên hàng tiêu đề như bản trước 2026-11-18.

| Trường hợp | Tone vòng icon | Chân |
| --- | --- | --- |
| Xác nhận thường (`ask`) | Thông tin — màu chủ đạo | [Huỷ][xác nhận `primary`] |
| Xác nhận nguy hiểm (`danger`) | Lỗi — đỏ | [Huỷ][xác nhận `danger` nền đặc] |
| Xác nhận cảnh báo (`warning`) | Cảnh báo — vàng | [Huỷ][xác nhận `primary`] — như bản trước |
| Hộp thông báo `warning` | Cảnh báo — vàng | **Một nút** "Đã hiểu" (`chung.daHieu`), `primary` |
| Hộp thông báo lỗi hệ thống (`danger`) | Lỗi — đỏ | Như bản trước: "Đóng", tuỳ chọn nút hành động |

**Ba mức của hộp xác nhận** (`severity`) — đổi icon trạng thái và nút xác nhận:

| Mức | Icon ([`../Icons.md`](../Icons.md)) | Vòng tròn icon | Nút xác nhận | Dùng khi |
| --- | --- | --- | --- | --- |
| `ask` | `sys-help-2` | nền `--core-color-bg-info-subtle`, icon `--core-color-icon-info` (màu chủ đạo; trước 2026-11-18 là nền xám `--core-color-bg-subtle-raised`, icon `--core-color-icon-default`) | `primary` | Xác nhận thường: rời trang, gửi duyệt. **Mặc định** |
| `warning` | `alert` | nền `--core-color-bg-warning-subtle`, icon `--core-color-icon-warning` | `primary` | Hậu quả đáng kể nhưng khắc phục được: khoá tài khoản (mở khoá được), gỡ gán. Hành động hàng loạt của [`Toolbar.md`](./Toolbar.md) khai `neutral` + `confirmKey` vào mức này |
| `danger` | `error` | nền `--core-color-bg-danger-subtle`, icon `--core-color-icon-danger` | `danger` — **nền đặc** `--core-color-bg-danger`, chữ `--core-color-text-on-danger` (người dùng chốt 2026-11-18, đảo "nền nhạt" 2026-11-17); chỉ ở hộp xác nhận, mọi nút `danger` khác theo [`Button.md`](./Button.md) vẫn nền nhạt | **Phá huỷ, không lấy lại được**: xoá vĩnh viễn. Hành động hàng loạt `danger` của `Toolbar` vào mức này |

Nút xác nhận `danger` là biến thể `danger` của [`Button.md`](./Button.md) với **ba token màu của nút do chân hộp đặt lại** (`.core-dialog__footer`, đúng cho mọi nút `danger` trong chân; biến thể chung của `Button` không đổi) — `--core-button-danger-bg` → `--core-color-bg-danger`, `--core-button-danger-bg-hover` (mã pha `--core-color-bg-danger` với `--core-color-text-strong`; *Cần chốt* 13), `--core-button-danger-text` → `--core-color-text-on-danger`. Chữ trên nền đặc đo ở §12.6 hàng *Chữ trên nút xác nhận nguy hiểm đặc*. Mức nói thêm bằng tiêu đề và câu mô tả; phần tử gốc mang `data-severity` để harness đọc được.

**Bốn tone của hộp thông báo** (`tone`): `info` → `information` · `success` → `sys-enter-2` · `warning` → `alert` · `danger` → `error`; vòng tròn nền `--core-color-bg-info-subtle`, `-bg-success-subtle`, `-bg-warning-subtle`, `-bg-danger-subtle`, icon `--core-color-icon-info`, `-icon-success`, `-icon-warning`, `-icon-danger`; loại tin nói bằng tiêu đề. Hộp lỗi hệ thống là hộp thông báo `danger`, cùng khuôn, icon đỏ.

**Chân hộp — mọi hình dạng:** nút **dồn phải**; nút Huỷ (hộp thông báo: "Đóng") **trước**, nút chính **sau**, ngoài cùng phải — thứ tự nút của trang HIG `alerts` ([ADR-0143](../../adr/0143-nguon-hinh-thuc-ios-don-gian-tu-dung-tren-token-va-cdk-bo-fiori-nxt-ha-co-tep-sinh-go-cong-cu-chep-mat-do-gon-menu-thu-hep.md) quyết định 7, [ADR-0153](../../adr/0153-nguon-hinh-thuc-la-apple-hig-components-dich-sang-web-muc-macos-la-chuan-luat-web-giu-tren-hig-khong-vat-lieu-kinh-khong-tai-san-apple.md) quyết định 13). Nút phụ thứ ba, khi có, đứng giữa hai nút đó. Nút Huỷ kiểu `secondary` mặc định ([`Button.md`](./Button.md)); hộp thông báo `warning` chỉ có một nút "Đã hiểu". Mỗi hộp tối đa một nút chính; xác nhận hành động nguy hiểm thay nút `primary` bằng `danger` (nền đặc), không có cả hai — kể cả khi người dùng vừa chủ ý chọn thao tác đó, khác `alerts`: luật web LW1, hàng 37 của bảng dịch ở [`../DESIGN.md`](../DESIGN.md) §1.2, người dùng chốt giữ 2026-11-16.

## Kích thước

| Cỡ | Bề rộng tối đa | Dùng khi |
| --- | --- | --- |
| `sm` | `--core-dialog-width-sm` | Hộp xác nhận, hộp thông báo, form một-hai trường |
| `md` | `--core-dialog-width-md` | **Mặc định của hộp thoại.** Form ngắn |
| `lg` | `--core-dialog-width-lg` | Nội dung có bảng nhỏ; form dài hơn thì trang riêng |

Bề rộng thật là `min(chiều rộng khung nhìn trừ hai lề `--core-layout-gutter-md`, bề rộng cỡ)`; chiều cao tối đa là chiều cao khung nhìn trừ hai lề đó. Hộp xác nhận và hộp thông báo luôn `sm`, không đổi được. Đệm hộp `--core-space-section-xl`; khe giữa đầu, thân, chân của **hộp thoại** `--core-dialog-gap`; khe giữa các nút ở chân `--core-space-gap-lg`; ở hộp xác nhận, hộp thông báo, khe icon — cột chữ `--core-space-gap-xl`, tiêu đề — mô tả `--core-space-gap-sm`, khối chữ — chân `--core-space-gap-lg` (mục *Biến thể*, khuôn theo tone). Vòng tròn icon `--core-dialog-icon-size`, icon bên trong `--core-size-icon-lg`. Tiêu đề `--core-typography-heading-md-size`/`-weight`, mô tả `--core-color-text-subtle`. Bo góc `--core-radius-dialog`, bóng `--core-elevation-pop`. Core chỉ có một mật độ — bề rộng, đệm, khe không đổi.

**Đầu và chân không cuộn, chỉ thân cuộn** — nút "Lưu" trôi khỏi tầm nhìn là cách chắc chắn để người dùng tưởng hộp không có nút lưu.

## Trạng thái

| Trạng thái | Xử lý | Áp dụng |
| --- | --- | --- |
| `default` | Nền `--core-dialog-bg`, bo `--core-dialog-radius`, bóng `--core-elevation-pop`, không viền; nền che `--core-dialog-backdrop` là lớp phủ màu **đặc**, không làm mờ phía sau. Hộp thoại: đầu hộp là tiêu đề căn trái, **không** nút ✕. Hộp xác nhận, hộp thông báo: vòng tròn icon tone ở **trái** ngang cột chữ (tiêu đề, nội dung, chân ở cột phải), **không** nút ✕ — mục *Biến thể*. Thân rỗng thì ẩn | Có |
| `hover` | **Không áp dụng ở mức hộp** — hover thuộc các control bên trong | — |
| `focus-visible` | **Không áp dụng ở mức hộp** — hộp không nhận focus, trừ nhánh rơi về chính hộp ở *Focus lúc mở*; vòng focus thuộc control bên trong. Focus bị bẫy trong hộp — mục *Accessibility* | — |
| `active` | **Không áp dụng.** Hộp không phải control | — |
| `disabled` | **Không áp dụng cho hộp.** Chặn việc *đóng* là `loadingBlocksClose` / `disableClose`, không phải trạng thái vô hiệu hoá; muốn khoá thao tác thì khoá từng control bên trong. Riêng nút huỷ của hộp xác nhận bị `disabled` thật trong lúc `loading` — nó vẫn hiện, để hộp không thành cái bẫy | Có, ở hộp xác nhận |
| `loading` | `loading` đặt `aria-busy="true"` trên hộp. `loadingBlocksClose` — bật khi `loading` là do một thao tác ghi — chặn Escape và nút Huỷ: không đóng, không hỏi, không phát gì. Nút trong chân vào trạng thái `loading` do nơi dùng đặt ([`Button.md`](./Button.md)). Hộp xác nhận: nút xác nhận `loading`, nút huỷ `disabled`. **Không có lớp phủ và spinner trên thân** — hàng 16 bảng hành vi | Có |
| `error` | Lỗi trường ở lại trường (`form-field`), dòng lỗi của ô giữ chỗ cố định một dòng ([`FormField.md`](./FormField.md)). Lỗi cấp hộp: nơi dùng đặt một khối `alert` trong thân. Hộp xác nhận: input `error` hiện lỗi trong chỗ **giữ cố định cao một dòng chữ** (không phải một dải `Alert`) giữa mô tả và nhóm nút — lỗi là chữ `--core-color-text-danger` kèm icon, hiện lỗi không làm hộp đổi chiều cao; **hộp không tự đóng**, nút xác nhận bấm lại được để thử lại | Có |
| `empty` | **Không áp dụng.** Một hộp không có tiêu đề không nên mở; thân rỗng là hợp lệ (hộp xác nhận không có thân) | — |

### Hành vi khi người dùng đóng

Đường đóng của người dùng có hai: Escape và nút Huỷ ở chân. **Bấm nền không đóng** — nền che chỉ che, không là đường đóng. Đầu hộp không nút ✕. Hộp thoại khai báo xử lý theo thứ tự, **dừng ở điều kiện đúng đầu tiên**:

| # | Điều kiện | Kết quả |
| --- | --- | --- |
| 1 | `loadingBlocksClose` và `loading` đều `true` | Không gì xảy ra: hộp ở lại, không phát output, không hỏi. Thắng cả `dirty` |
| 2 | `dirty` là `true` | Hộp ở lại **thật**, chữ đã gõ còn nguyên; phát `dismissAttempted`; nơi dùng mở hộp xác nhận "rời trang?" |
| 3 | Còn lại | Hộp đóng, focus về nơi đã mở, rồi phát `closed` đúng một lần |

**Đọc điều kiện sau lượt render kế tiếp, không đọc ngay.** `dirty`, `loading` là binding do lượt dò thay đổi của nơi dùng nuôi; Escape bấm ngay sau lần gõ cuối có thể tới **trước** lượt dò đó — trình duyệt ưu tiên sự kiện nhập hơn hẹn giờ của bộ lập lịch — nên đọc ngay là đọc giá trị cũ và đóng mất chữ vừa gõ mà không hỏi. Vì vậy một lần đóng của người dùng chỉ **hoãn**: hộp đánh dấu cần dò lại (`markForCheck`), chờ lượt render kế tiếp (`afterNextRender`), rồi tự thử đóng lại và lúc đó mới xét bảng trên. Người dùng không thấy độ trễ nào; ca ghim ở bảng đầu tệp, dòng *Đường đóng quyết sau lượt render kế tiếp*.

Nơi dùng đặt `open` về `false` trong handler `closed`. Khi nơi dùng tự đặt `open` về `false` (sau khi lưu xong, bấm Huỷ ở chân) hộp cũng đóng và trả focus nhưng **không** phát `closed` — handler `closed` của nơi dùng là chỗ bỏ bản nháp, không được chạy khi vừa lưu xong. Khi component chủ bị huỷ (đổi tuyến, bấm Back) hộp gỡ ngay, **kể cả khi `dirty` hay đang ghi**, không để lại lớp phủ hay khoá cuộn nền.

Hộp xác nhận: Escape và nút huỷ là **một đường ra** `cancelled`; chặn cả hai khi `loading`. Hộp xác nhận **không đóng vì điều hướng** — nó là câu hỏi của chính một lần điều hướng khi form dở.

**Chuyển động** — 🚧 đã chốt, đang thi công (ADR-0173; mã hôm nay chỉ mờ vào, ra tức thì — bảng đầu tệp). Nhịp ở [`../DESIGN.md`](../DESIGN.md) §7, spec không đặt số; áp chung cho hộp thoại, hộp xác nhận, hộp thông báo:

- **Hộp:** hàng *Hộp thoại* của §7 — vào mờ, phóng từ tâm, trượt lên; ra mờ, thu. Hoạt cảnh đặt trên khung hộp bên trong pane, không trên `.cdk-overlay-pane`.
- **Nền che:** hàng *Nền che hộp thoại* của §7 — mờ vào, mờ ra theo token của chính nó; Core đè `transition` riêng trong CSS cấu trúc của CDK.
- **Vùng *Xem chi tiết*:** hàng *Mở rộng* của §7 — **không chuyển động** — chiều cao, nội dung, mũi tên đổi tức thì. Vai `expand`, `expand-content` dùng chung với nhóm menu bên của [`AppShell.md`](./AppShell.md) — một vai một token, nên các lần giảm theo đo nhóm menu ngày 2026-11-26, tới bậc 3 *tắt chuyển động*, áp cả vùng này.
- **Không bắt người dùng chờ:** lần đóng đầu đã qua điều kiện đóng thì hộp và nền che mang `inert`, focus trả về nút đã mở ngay; hết chiều ra mới đóng thật với kết quả cũ. Mọi đường đóng thường đều có chiều ra — `Esc`, nút Huỷ, nút xác nhận, và **nơi dùng đặt `open = false` sau khi lưu** (người dùng chốt 2026-11-26; 🚧 phần `open = false` đang thi công). Chỉ đóng cưỡng bức thật — chủ bị huỷ, đóng hết khi điều hướng — gỡ ngay, không chiều ra.
- **Giảm chuyển động:** §7 *Giảm chuyển động* — hộp, nền che chỉ còn mờ; vùng chi tiết vốn đã tức thì.

## Token dùng

Tầng component — [`../DESIGN.md`](../DESIGN.md) §12.3, §12.4; không chép giá trị:

| Nhóm | Token (mặc định) |
| --- | --- |
| Hộp | `--core-dialog-bg` → `--core-color-bg-surface-raised`; `--core-dialog-radius` → `--core-radius-dialog`; `--core-dialog-backdrop` → `--core-color-bg-overlay` |
| Bề rộng | `--core-dialog-width-sm`, `-md`, `-lg` → `--core-size-dialog-sm`, `-md`, `-lg` |
| Khe, icon | `--core-dialog-gap`, `--core-dialog-icon-size` — số đo ở hàng `dialog` của §12.4 |
| Vùng chi tiết của hộp thông báo | `--core-dialog-details-bg` → `--core-color-bg-subtle-raised` |
| Control bên trong hộp — theme tối | Nút `secondary`, `ghost` khi rê, ô nhập, khối giữ chỗ trong hộp đọc **bậc `-raised`**: `--core-color-bg-subtle-raised`, `--core-color-bg-subtle-raised-hover`, `--core-color-bg-input-raised`, `--core-color-bg-placeholder-raised` — ở theme tối sáng hơn nền hộp `--core-color-bg-surface-raised` nên không mất hình; theme sáng cùng giá trị bậc thường (người dùng chốt 2026-11-17, [`../DESIGN.md`](../DESIGN.md) §2). Hộp chỉ là nơi chứa: mỗi control tự đọc bậc của nó ([`Button.md`](./Button.md), [`FormField.md`](./FormField.md), [`Skeleton.md`](./Skeleton.md)) |

Màu vòng tròn icon theo mức, tone: nền `--core-color-bg-info-subtle` (mức `ask`, tone thông tin), `--core-color-bg-success-subtle`, `--core-color-bg-warning-subtle`, `--core-color-bg-danger-subtle`; icon `--core-color-icon-info`, `--core-color-icon-success`, `--core-color-icon-warning`, `--core-color-icon-danger`. Nút xác nhận mức `danger`: `--core-color-bg-danger`, `--core-color-text-on-danger`. Không thêm token ngữ nghĩa mới.

Ngữ nghĩa dùng thẳng: `--core-color-text-strong`, `--core-color-text-default`, `--core-color-text-subtle`, `--core-elevation-pop`, `--core-space-section-xl`, `--core-space-gap-sm`, `--core-space-gap-lg`, `--core-space-gap-xl`, `--core-layout-gutter-md`, `--core-typography-heading-md-size`, `--core-typography-heading-md-weight`, `--core-typography-body-md-size`, `--core-typography-body-md-weight`, `--core-typography-body-sm-size`, `--core-typography-body-sm-weight`, `--core-size-icon-lg`, `--core-size-row-md`, `--core-radius-control`, `--core-focus-ring-width`, `--core-focus-ring-color`; chuyển động (vai ở [`../DESIGN.md`](../DESIGN.md) §12.3): `--core-motion-*-dialog-*`, `--core-motion-*-backdrop-*`, `--core-motion-duration-expand`, `--core-motion-*-expand-content`, `--core-motion-ease-standard`.

Lớp xếp chồng: lớp nổi đi qua CDK và nằm ở top layer khi trình duyệt hỗ trợ popover; lớp mở sau nằm trên lớp mở trước, nên hộp xác nhận mở trên hộp thoại đang mở; không component nào ghi `z-index` bằng số — [`../DESIGN.md`](../DESIGN.md) §6.4, luật 1.

## Responsive

Không có ngưỡng `$bp-*` riêng.

| Điều kiện | Hành vi |
| --- | --- |
| Khung nhìn hẹp hơn bề rộng cỡ | Hộp rộng bằng khung nhìn trừ hai lề `--core-layout-gutter-md`, vẫn căn giữa. Bản cũ dính đáy và chỉ bo hai góc trên dưới `$bp-sm` vì bàn phím ảo đẩy hộp căn giữa lên và cắt phần đầu — hàng 17 bảng hành vi |
| Nội dung cao hơn khung nhìn | Thân cuộn riêng, đầu và chân đứng yên |
| Chân không đủ chỗ cho các nút | Nút xuống dòng, vẫn dồn phải; nút xác nhận vẫn đứng **sau** Huỷ, ngoài cùng phải ([Huỷ][Xác nhận]) |

## Accessibility

| Khoản | Yêu cầu |
| --- | --- |
| Vai trò | Hộp thoại `role="dialog"`, hộp xác nhận và hộp thông báo `role="alertdialog"`; cả ba `aria-modal="true"`. 🛑 Không dùng `dialog` cho một câu hỏi cần trả lời ngay |
| Tên | `aria-labelledby` trỏ vào `<h2>` **có thật** của khung; id do khung cấp, nên tên đọc lên luôn trùng tiêu đề nhìn thấy. Hộp xác nhận và hộp thông báo thêm `aria-describedby` trỏ vào mô tả — **cả hai bắt buộc** với `alertdialog` |
| Bẫy focus | Tab và Shift+Tab chỉ đi vòng trong hộp; không ra nền phía sau |
| Focus lúc mở — hộp thoại | `initialFocus` mặc định `first-field`: ô nhập đầu tiên không `disabled`, không `hidden`, không `readonly` trong thân rồi chân, đặt qua `datFocusLucMo` nên ô mang cờ ô tự nhận focus ([`FormField.md`](./FormField.md) — ô đó không báo *bắt buộc* khi người dùng rời mà chưa sửa); không có ô thì phần tử tương tác đầu của thân và chân; không có nữa thì chính hộp (`tabindex="-1"`). 🛑 **Không bao giờ vào nút Đóng** — người dùng bàn phím sẽ vô tình bấm Enter và đóng ngay |
| Focus lúc mở — hộp xác nhận | Vào **nút huỷ**, cả ba mức. Người dùng bàn phím gõ Enter theo phản xạ; focus ở nút huỷ làm phản xạ đó vô hại — muốn xác nhận phải Tab một lần. `alerts` đặt nút mặc định ở nút xác nhận; trên web nút đang giữ focus nhận Enter nên Huỷ giữ focus — hàng 36 bảng dịch, luật web LW1 |
| Focus lúc mở — hộp thông báo | Vào nút đầu của chân: "Đóng", hay "Đã hiểu" ở tone `warning` — an toàn như nút Huỷ của hộp xác nhận; nút hành động phải Tab tới |
| Enter trong hộp thoại có form | Gửi form từ ô nhập một dòng — mục *Hộp thoại có form*. Người dùng bàn phím gõ xong ô cuối rồi Enter, không phải Tab tới nút chính |
| Focus lúc đóng | Về **đúng phần tử đã mở hộp** (CDK `restoreFocus`); phần tử đó không còn trong DOM thì về `main`. Hộp xác nhận đóng trên một hộp thoại thì focus trở lại **trong hộp thoại bên dưới**. Mọi đường đóng |
| Hộp bên dưới | Khi một hộp mở trên hộp khác, hộp dưới `inert` — trình đọc màn hình không đọc xuyên qua. CDK chỉ ẩn anh em của vùng chứa lớp nổi, không ẩn hộp dưới |
| Escape | Chỉ lớp **trên cùng** nhận. Hộp thoại: theo bảng *Hành vi khi người dùng đóng*. Hộp xác nhận: huỷ. Hộp thông báo: đóng |
| Bấm nền | **Không đóng** ở cả ba hình dạng |
| Khoá cuộn nền | Nền không cuộn khi hộp mở; nhả khi đóng; giữ vị trí cuộn |
| `aria-busy` | Khi `loading`, trên hộp |
| Nút Đóng | **Không có ở đầu hộp**. Người dùng đóng bằng nút ở chân hoặc Escape. Hộp thông báo có một nút "Đóng" ở chân (`chung.dong`); tone `warning` có một nút "Đã hiểu" (`chung.daHieu`) thay nút đó |
| Vùng chi tiết (`notify`) | Nút "Xem chi tiết" theo mẫu APG disclosure: `aria-expanded`, `aria-controls` → vùng `role="region"` có `tabindex="0"` để cuộn bằng bàn phím, `hidden` khi thu gọn xong — trong lúc thu, vùng mang `inert` (§7 *Không bắt người dùng chờ*); chữ trong vùng chọn và chép được |
| Chữ | Mọi chữ mặc định qua khoá dịch; chữ nơi dùng truyền đã dịch — mục *Khoá i18n* |

## API

Thư mục xuất bốn lớp, các kiểu và lớp harness. Tên tệp, lớp, selector: [`../../quy-uoc/fe-ui-conventions.md`](../../quy-uoc/fe-ui-conventions.md) §1.5.

Checklist ở [`../../wiki-core/fe/05-component-library.md`](../../wiki-core/fe/05-component-library.md) §6.1, luật F70 — đúng tám dòng:

| # | Mục | Có / không áp dụng | Tên input, output, slot, khoá dịch, token hoặc lý do |
| --- | --- | --- | --- |
| 1 | Bốn quy ước | Có | `input()`/`output()` dạng hàm; `input.required` cho `title`, `message`, `confirmLabel`; tên trung tính nghiệp vụ; không `ViewChild` |
| 2 | Điểm mở rộng bằng content projection | Có | thân vào qua `<ng-content>`, chân qua `coreDialogFooter` và `coreDialogStart`; `open()` nhận `TemplateRef` hay component |
| 3 | `ControlValueAccessor` | Không áp dụng | không phải control biểu mẫu |
| 4 | `input()`, `model()`, `output()` | Có | `input()` và `output()`; **không `model()` cho `open`** — nơi dùng giữ `open` là giá trị dẫn xuất từ store (`dangMo() === …`), không ghi hai chiều được, và việc đóng đi qua `closed` |
| 5 | Chuỗi ghi đè qua khoá dịch | Có | `chung.dong`, `chung.huy`, `chung.xemChiTiet` — mục *Khoá i18n* |
| 6 | Token tầng component | Có | nhóm `--core-dialog-*` ở bảng *Token dùng*, hàng `dialog` ở [`../DESIGN.md`](../DESIGN.md) §12.4 |
| 7 | Harness | Có | `DialogHarness` — mục *Harness* |
| 8 | API công khai ổn định | Có | đổi tên hay kiểu một input, output, slot, giá trị mặc định của `severity`, hay thứ tự ba hàng *Hành vi khi người dùng đóng* là thay đổi phá vỡ: mục *Dự án phải làm gì* trong `CHANGELOG.md` ([`../../quy-uoc/repo-artifact.md`](../../quy-uoc/repo-artifact.md) §15.2). Đổi `slot="footer"` thành `coreDialogFooter` là phá vỡ của chính lượt này |

Các lớp:

| Lớp | Selector / chỗ dùng | Vai |
| --- | --- | --- |
| `DialogService` | `providedIn: 'root'` | Mở bằng mã: `open`, `confirm`, `notify`. Mã riêng ở `dialog-host/`, dựng trên mã sinh `CoreDialog` (`notify` có `actions`) |
| `CoreDialogLayout` | `core-dialog-layout`; chân `[coreDialogFooter]`, nút dạt trái `[coreDialogStart]` | Khung đầu — thân — chân |
| `CoreDialogHost` | `core-dialog` | Hộp thoại khai báo `[open]` + output, cho mọi nơi dùng hiện có. |
| `CoreDialogConfirm` | `core-dialog-confirm` | Hộp xác nhận khai báo, giữ mở khi đang xử lý hay lỗi. |

Hai mặt khai báo dựng trên `DialogService` và khung, không cài hành vi thứ hai: một nơi dùng giữ trạng thái trong store (`open` là giá trị dẫn xuất của store, không ghi hai chiều được) cần mặt khai báo; ca mệnh lệnh không có store (hỏi rời trang từ một guard) dùng `DialogService`. Hộp khai báo sống theo component chủ: chủ bị huỷ thì hộp gỡ.

### `CoreDialogHost` (`core-dialog`)

| Tên | Chiều | Kiểu | Mặc định | Ghi chú |
| --- | --- | --- | --- | --- |
| `open` | `input` | `boolean` | `false` | Nơi dùng giữ nguồn sự thật |
| `title` | `input.required` | `string` | — | Không có mặc định. Cũng là tên truy cập |
| `description` | `input` | `string \| null` | `null` | Dưới tiêu đề |
| `size` | `input` | `'sm' \| 'md' \| 'lg'` | `'md'` | Mục *Kích thước* |
| `closable` | `input` | `boolean` | `false` | **Mặc định `false`** — đầu hộp không nút ✕. Mã: input còn, mặc định `false`, không nơi dùng nào truyền `true`; gỡ hẳn khi cần |
| `dirty` | `input` | `boolean` | `false` | Có thay đổi chưa lưu. Bật thì Escape và nút Huỷ không đóng mà phát `dismissAttempted` |
| `loading` | `input` | `boolean` | `false` | `aria-busy` |
| `loadingBlocksClose` | `input` | `boolean` | `false` | Bật khi `loading` là do một thao tác ghi; chặn mọi đường đóng |
| `initialFocus` | `input` | `'first-field' \| 'first-tabbable' \| 'container'` hoặc một selector chuỗi | `'first-field'` | `first-tabbable` là mặc định của NXT — rơi vào nút Đóng, nên không dùng mặc định đó; chỉ nhận khi nơi dùng thật sự cần |
| `closed` | `output` | `void` | — | Người dùng đóng và việc đóng được phép — bảng *Hành vi khi người dùng đóng*, hàng 3. Phát sau khi hộp đã gỡ và focus đã về nơi mở. Không phát khi nơi dùng đặt `open` về `false` |
| `dismissAttempted` | `output` | `void` | — | Người dùng cố đóng lúc `dirty`. Nơi dùng mở hộp xác nhận — hộp thoại không tự dựng hộp hỏi |

Thân vào qua `<ng-content>`; chân qua phần tử mang `coreDialogFooter`; nút dạt trái qua `coreDialogStart`. Chân **không có nút mặc định** — thứ tự và nhãn nút là quyết định của từng ca. Luật chân: tối đa một nút `primary`, đứng cuối (ngoài cùng phải); "Huỷ" là `secondary`, không bao giờ `primary` hay `danger`; hành động phá huỷ thay chỗ nút `primary` bằng `danger`, không có cả hai.

#### Hộp thoại có form — Enter gửi form

Người dùng chốt 2026-11-11. Áp cho mọi hộp thoại mà thân có ô để người dùng gõ hay chọn rồi gửi đi; hộp xác nhận và hộp thông báo không có form.

| # | Luật |
| --- | --- |
| 1 | Thân bọc các ô trong **một** `<form>` mang `id` duy nhất trên trang, khuôn `<tên hộp>-form` — chẳng hạn `hop-sua-nguoi-dung-form` |
| 2 | Nút chính ở chân là `type="submit"` cùng thuộc tính `form="<id>"`: chân nằm ngoài thẻ `<form>` mà nút vẫn thuộc form |
| 3 | **Một đường gửi:** sự kiện gửi của form (`ngSubmit`). Nút chính không gắn thêm `(click)` gửi riêng — hai đường thì một cú bấm gửi hai lần |
| 4 | Enter trong một ô nhập một dòng gửi form, kể cả form nhiều ô — trình duyệt chỉ tự gửi form nhiều ô khi form có nút submit, nên luật 2 là điều kiện của luật này. Control tự dùng Enter giữ hành vi của nó: `textarea` xuống dòng; `Combobox` có mục đang tô thì chọn mục ([`Combobox.md`](./Combobox.md) bảng phím — popup đóng thì không chặn gửi form); Enter trên một nút bấm chính nút đó |
| 5 | Nút chính `loading` hay `disabled` thì Enter không gửi: trình duyệt gửi ngầm bằng một cú bấm vào nút submit đầu tiên của form, và `Button` khoá chặn cú bấm đó trước mọi trình xử lý ([`Button.md`](./Button.md)). Chặn gửi lặp ở store giữ nguyên |
| 6 | Nút "Huỷ" và nút phụ ở chân giữ `type="button"` (mặc định của `Button`) — không bao giờ là nút submit đầu tiên của form |

### `CoreDialogConfirm` (`core-dialog-confirm`)

| Tên | Chiều | Kiểu | Mặc định | Ghi chú |
| --- | --- | --- | --- | --- |
| `open` | `input` | `boolean` | `false` | |
| `severity` | `input` | `'ask' \| 'warning' \| 'danger'` | `'ask'` | Đổi icon trạng thái và vai nút xác nhận: mức `danger` → nút `danger` (nền đặc, chữ `--core-color-text-on-danger`), mức còn lại → `primary` (bảng *Ba mức*). Phản chiếu ra `data-severity` |
| `title` | `input.required` | `string` | — | Câu hỏi nói rõ hành động và đối tượng: "Xoá vai trò Kế toán?" |
| `message` | `input.required` | `string` | — | Hậu quả và cách tránh; là `aria-describedby` |
| `confirmLabel` | `input.required` | `string` | — | Không có mặc định "Đồng ý": bắt nơi gọi nghĩ ra một nhãn nói được hành động |
| `cancelLabel` | `input` | `string \| null` | `null` | `null` thì dùng khoá `chung.huy` |
| `requireAcknowledge` | `input` | `string \| null` | `null` | Chuỗi là nhãn một ô đánh dấu ([`Checkbox.md`](./Checkbox.md)) phải bật trước khi nút xác nhận mở khoá; đóng rồi mở lại thì về chưa đánh dấu. Chỉ cho ca thật sự nặng. Là input, không phải biến thể |
| `loading` | `input` | `boolean` | `false` | |
| `error` | `input` | `string \| null` | `null` | Khối lỗi trong hộp, hiện bằng `alert` vai `danger` ([`Alert.md`](./Alert.md)) |
| `confirmed` | `output` | `void` | — | **Hộp không tự đóng sau khi phát** — thao tác có thể thất bại và hộp phải còn để hiện lỗi; nơi dùng đặt `open` về `false` khi xong |
| `cancelled` | `output` | `void` | — | Gộp nút huỷ và Escape — một đường ra; không phát khi `loading` |

### `DialogService`

| Phương thức | Chữ ký | Ghi chú |
| --- | --- | --- |
| `open` | `(content: ComponentType<C> \| TemplateRef<C>, config?: DialogConfig<D>) => DialogRef<R, C>` | Nội dung phải dùng `core-dialog-layout`. `DialogConfig`: `size` (`'md'`), `data`, `disableClose` (`false`), `role` (`'dialog'`), `initialFocus` (`'first-field'`). `ref.disableClose` đặt được lúc đang ghi |
| `confirm` | `(config: DialogConfirmConfig) => Observable<DialogConfirmResult>` | Hỏi rồi **đóng ngay** sau câu trả lời, phát một lần; mở qua chồng lớp nổi (hộp dưới `inert`, trả focus). Vẽ bằng thân `core-dialog-confirm`, nên có icon trạng thái và nút xác nhận theo mức như bảng *Ba mức*. `DialogConfirmConfig`: `title`, `message`, `confirmLabel` bắt buộc; `cancelLabel`, `alternateLabel` (lựa chọn thứ ba **ở giữa** nút xác nhận và Huỷ), `severity` (`'ask' \| 'warning' \| 'danger'`, mặc định `'ask'`). `DialogConfirmResult` là `'confirm'`, `'alternate'` hay `'cancel'`; Escape và nút huỷ ra `'cancel'`, bấm nền không đóng. Dùng khi không có thao tác bất đồng bộ đi kèm; thao tác ghi cần giữ hộp mở khi lỗi dùng `core-dialog-confirm` |
| `notify` | `(config: DialogNotifyConfig) => Observable<string>` | Hộp thông báo, phát **một lần** khi đóng: `id` của nút hành động đã bấm, hay `'close'` khi đóng bằng nút Đóng, Escape. `DialogNotifyConfig`: `title`, `message` bắt buộc; `tone` (`'info'`), `details`, `detailsLabel`, `closeLabel`, `actions` (`readonly { id: string; label: string }[]`, mặc định rỗng). `details` chỉ chứa thông tin **khác** `message` — mã lỗi, thời điểm, `traceId` kèm nhãn `chung.thongBao.maTheoDoi`. Có `actions` thì nút hành động đầu mảng là nút chính (`primary`), đứng sau "Đóng", ngoài cùng phải, theo luật chân hộp; nhãn do nơi gọi truyền đã dịch |

Hộp tạo bằng `DialogService` gắn vòng đời vào `DestroyRef` của nơi gọi hoặc vào `NavigationEnd`, và **không** để `closeOnNavigation` của CDK đóng nó lúc bấm Back — CDK đóng trước khi guard rời trang kịp hỏi, nên Back bị guard huỷ vẫn mất hộp. Mọi hộp đóng khi lượt điều hướng hoàn tất **và path đổi**, trừ hộp xác nhận. Điều hướng chỉ đổi query param hay fragment (lọc, sắp xếp, phân trang trên URL) **không** đóng hộp: đó vẫn là một màn — ví dụ "Xoá hết" của panel lọc đổi query mà panel phải giữ mở (xem [`Filter.md`](./Filter.md)). Mã so path của `NavigationEnd.urlAfterRedirects` bỏ phần `?…#…` với path của lượt trước (`overlay-stack.service.ts`, hàm `duongCua`).

### Khoá i18n

| Khoá | Câu | Chỗ dùng |
| --- | --- | --- |
| `chung.dong` | Đóng (có sẵn) | Nhãn nút của hộp thông báo |
| `chung.huy` | Huỷ (có sẵn) | Nhãn huỷ mặc định của hộp xác nhận |
| `chung.xemChiTiet` | Xem chi tiết | Nút disclosure của hộp thông báo |
| `chung.daHieu` | Đã hiểu — câu người dùng chốt 2026-11-18; tên khoá khớp mã | Nút duy nhất của hộp thông báo tone `warning` |

Dự án ghi đè bằng tệp dịch của mình. Chữ của tiêu đề, mô tả, nút do nơi gọi truyền đã dịch.

### Harness

| Lớp | `hostSelector` | Thành viên |
| --- | --- | --- |
| `DialogHarness` | `.cdk-dialog-container`, tìm bằng `documentRootLocatorFactory()` | `with({ title?, role? })`; `getTitle()`, `getDescription()`, `getRole()`, `isBusy()`, `getSeverity()`; `pressEscape()`, `clickBackdrop()` (kiểm rằng hộp **không** đóng); `getFooterButtons()`; `getFocusedElement()` |

Hộp xác nhận và hộp thông báo dùng cùng harness, phân biệt bằng `getRole()` và `getSeverity()`. Nút hành động của hộp thông báo bấm bằng `ButtonHarness` tìm theo nhãn trong hộp.

**Lỗi tầng `core/` — mỗi lúc một hộp.** Từ 2026-11-18 chỉ **lỗi nặng** đi hộp; lỗi, cảnh báo thường đi [`Toast.md`](./Toast.md); hết phiên (401) không hiện hộp, chỉ điều hướng. Phép chia, danh sách mã: [`fe-api-client.md`](../../quy-uoc/fe-api-client.md) §2.2, đoạn *Kênh hiện lỗi*. Lỗi nặng do interceptor hay do tải phần mã hỏng hiện bằng hộp thông báo tone `danger` qua một cổng của `core/`; bản hiện thực dưới `platform/shell/` gọi `notify` và giữ **nhiều nhất một hộp lỗi** mở: lỗi tới trong lúc hộp đang mở thì xếp hàng, lỗi trùng `code` với hộp đang mở hay đang chờ — lỗi không envelope: trùng câu — thì không thêm hộp (ADR-0142 quyết định 1, 3, 5). `DialogService` không tự gộp: luật gộp là của bản hiện thực đó. Hộp *Không tải được trang* mang nút hành động "Tải lại trang" (`trangLoi.khongTaiDuoc.taiLai`).

## Ngoại lệ so với nguồn hình thức

Chuẩn đo là `alerts`, `sheets` đã dịch theo [`../DESIGN.md`](../DESIGN.md) §1.2.

| # | Chỗ | Nguồn hình thức | CoreAndSkill | Lý do | Vì sao |
| --- | --- | --- | --- | --- | --- |
| 1 | Chặn đóng khi đang ghi, hỏi "rời trang?" khi `dirty` | Hàng 66 bảng dịch (`sheets`): lối thoát ngoài nút xác nhận — `Esc` và Huỷ đóng hộp | Khung có sẵn `loadingBlocksClose`, `dirty`, `dismissAttempted`: `Esc` và Huỷ không đóng ngay khi đang ghi hay còn thay đổi chưa lưu — bảng *Hành vi khi người dùng đóng* | `nghiep-vu` | Hành vi đã ghim bằng ca ở các hộp của màn người dùng, đơn vị; giữ chức năng đang có — ADR-0141 quyết định 42 |

Hàng 34, 35, 38, 66 của bảng dịch spec này đã theo; hàng 36 (focus lúc mở vào Huỷ) và hàng 37 (nút `danger` khi người dùng vừa chủ ý chọn thao tác) là luật web LW1 nên không thành hàng ở đây — hàng 37 người dùng giữ 2026-11-16, không lật. Nền che đặc và không làm mờ phía sau: luật web LW11, hàng 16.

## Ổn định bố cục, hiệu năng

- **Bố cục:** hộp là lớp nổi trên nền che, không chiếm chỗ; mở, đóng không đổi bố cục trang phía sau (khoá cuộn nền giữ vị trí cuộn). Trong hộp: dòng lỗi của hộp xác nhận (chỗ giữ cao một dòng chữ) và dòng lỗi của ô giữ chỗ cố định một dòng nên lỗi hiện không đổi chiều cao hộp; hộp quá cao thì thân cuộn, đầu và chân đứng yên. Hộp và nền che đang ra còn trong DOM, vẫn nổi, không chiếm chỗ. Vùng *Xem chi tiết* mở thì hộp cao lên một lần — chỉ trong hộp, không chạm trang phía sau; không còn chuyển tiếp chiều cao (giảm 2026-11-26).
- **Hiệu năng:** theo [ADR-0146](../../adr/0146-ngan-sach-hieu-nang-fe-co-trang-toi-da-100-dom-luoi-3000-do-cpu-4x-tren-may-dev-cam-backdrop-filter-bong-hai-lop.md): không `backdrop-filter` — nền che là màu đặc `--core-color-bg-overlay`; một bóng `--core-elevation-pop`. Chuyển động chỉ trên thuộc tính §7 cho phép: `transform`, `opacity` của hộp và nền che, vùng chi tiết không chuyển động. Không đặt `opacity` nhỏ hơn 1 lên tổ tiên của thẻ kính (§7 *Kính*); ô đo *mở, đóng hộp thoại trên màn có thẻ kính* của ADR-0173 qđ 9.

## Do / Don't

- ✅ Tiêu đề nói **việc gì đang xảy ra**: "Sửa người dùng", không phải "Biểu mẫu"; câu hỏi xác nhận nêu đối tượng và số lượng: "Xoá 12 người dùng đã chọn?".
- ✅ Nhãn nút xác nhận nói hành động cụ thể: "Xoá vai trò".
- ✅ Bật `dirty` khi form có thay đổi; bật `loadingBlocksClose` khi đang ghi.
- ✅ Hộp thoại có form: nút chính `type="submit"` gắn `form="<id>"`, Enter trong ô gửi form.
- ✅ Giữ hộp xác nhận mở khi lỗi: người dùng giữ nguyên ngữ cảnh cho lần thử thứ hai.
- ✅ Nhãn nút hay mục menu **mở** một hộp thoại cần nhập hay chọn thêm kết thúc bằng `…` ngay trong giá trị khoá dịch — việc của nơi mở hộp, không của hộp (hàng 42 bảng dịch); nhãn mở hộp xác nhận (Xoá, Ngưng…) và nhãn nút trong chính hộp không có `…`.
- ✅ Hộp thông báo chỉ cho lỗi nặng và tin phải đọc, không gắn trường; lỗi, cảnh báo thường dùng `Toast`.
- ❌ Không nhồi form dài vào hộp. Dùng trang riêng.
- ❌ Không nút ✕ ở đầu hộp, không đặt nút chính trước nút Huỷ; xác nhận nguy hiểm dùng `danger`, không dùng `primary`.
- ❌ Không đặt focus vào nút Đóng khi mở hộp thoại.
- ❌ Không dùng nhãn "Đồng ý" hay "OK"; không dùng `danger` cho hành động lấy lại được.
- ❌ Không lồng quá hai lớp.
- ❌ Không vô hiệu hoá nút huỷ tới mức không thoát được: hộp đang `loading` vẫn hiện nút huỷ, chỉ là chưa bấm được.
- ❌ Không để `closeOnNavigation` của CDK đóng hộp lúc bấm Back.
- ❌ Không ghi `z-index` bằng số cho lớp nổi.
- ❌ Không gửi form bằng `(click)` trên nút chính cạnh `ngSubmit` — một đường gửi.

## Cần chốt

| # | Câu hỏi | Ai trả lời được |
| --- | --- | --- |
| 1 | Giá trị thô còn trong CSS: bề cao tối đa vùng chi tiết (`src/FE/src/app/shared/components/dialog/src/dialog.css`, chuỗi `calc(var(--core-size-row-md) * 6)`). [`../CLAUDE.md`](../CLAUDE.md) §6: giá trị thô không có token là lỗi phải ghi ở đây. Hai đường: ánh xạ vào bậc có sẵn, hay thêm token — cái sau là mở rộng hệ token | Người dùng, nếu cần thêm token; `design-expert` chọn bậc có sẵn nếu có bậc gần |
| 2 | Cách `DialogService` gắn vòng đời với điều hướng — `DestroyRef` của nơi gọi, hay `NavigationEnd`, hay cả hai — để không phụ thuộc `closeOnNavigation` của CDK. Hợp đồng quan sát được đã khai ở *Hành vi khi người dùng đóng* và cuối mục *API dự kiến* | `frontend-expert`; `architect` nếu chạm ranh giới `core/` ↔ `shared/` |
| 3 | **Đã đóng 2026-11-17 theo mã:** `DialogService.confirm` nhận `severity` ba mức và vẽ icon qua thân `core-dialog-confirm` (đường thêm `severity`; không bỏ mức `warning`) — hàng *`DialogService.confirm`* ở bảng đầu tệp. Chưa ghi nhận người dùng duyệt riêng đường này: mã đã chọn, spec đuổi theo | Đã trả lời (theo mã) |
| 4 | Vùng cuộn của khung ứng dụng — `main` và khung bảng — không phải `window`. Khoá cuộn nền của CDK chỉ chặn cuộn tài liệu; cần kiểm trên trình duyệt rằng bấm nền và lăn chuột trên lớp phủ không làm vùng cuộn phía sau trôi | `test-engineer` (đo trên trình duyệt); `frontend-expert` |
| 5 | Icon theo mức của hộp xác nhận: spec giữ `ask` `sys-help-2`, `warning` `alert`, `danger` `error`. Bản xem trước 2026-11-18 (PA 2) dùng đúng ba icon đó (`sys-help-2`, `error`, `alert`) — câu hỏi cũ về `alert` cho `danger` hết đối tượng; giữ ba icon khác hình, mức không chỉ khác ở màu | Đã khớp bản xem trước 2026-11-18 |
| 6 | Chưa có trong quyết định, suy ra từ hộp xác nhận: lựa chọn thứ ba (`alternateLabel`) đứng giữa Huỷ và nút xác nhận; hộp thông báo có nút hành động xếp [Đóng][hành động], focus vào "Đóng". Duyệt hay đổi? | Người dùng |
| 7 | **Đã chốt 2026-11-16 (người dùng), đường (b):** chỗ giữ lỗi của hộp xác nhận cao **một dòng chữ**, lỗi hiện bằng chữ `--core-color-text-danger` kèm icon thay dải `Alert` — bớt khoảng trống ở mọi lần hỏi, hộp vẫn không đổi cao khi lỗi hiện (LW7). Từng đo ở audit 2026-11-16: cỡ 50px giữa mô tả và hàng nút do chỗ giữ cỡ dải `Alert`. Mã đã đổi (2026-11-16) — hàng *Dòng lỗi của hộp xác nhận* ở bảng hiện trạng. Cùng thế khó với chỗ giữ lỗi của `AuthCard` (audit Q7) — spec đó ngoài lượt này | Đã trả lời |
| 8 | **Icon tam giác cảnh báo ở mức `warning`.** `alerts` — macOS: dùng ký hiệu cảnh báo tiết kiệm, chỉ khi hành động có thể mất dữ liệu bất ngờ, không dùng cho thao tác chỉ để ghi đè hay xoá. Spec cho mức `warning` ("hậu quả đáng kể nhưng khắc phục được") hình tam giác (`alert`) và mức `ask` hình dấu hỏi; chưa hàng nào của bảng dịch hay mã lý do cho chỗ này. Đề xuất: giữ ba icon theo mức như *Cần chốt* 5 và thêm một hàng `luật web` (mức độ nghiêm trọng đọc được bằng hình), hay đổi `warning` sang icon thông tin để dành tam giác cho mất dữ liệu. **Trạng thái 2026-11-16: mặc định theo đề xuất, người dùng chưa duyệt riêng** — spec giữ ba icon theo mức; chưa thêm hàng `luật web`, chưa thành quyết định cuối | Người dùng |
| 9 | **Đã chốt 2026-11-16 (người dùng):** nhãn nút hay mục menu mở một **hộp xác nhận** (chỉ hỏi Có/Không) **không** có `…` — `…` chỉ cho hộp nhập, hộp chọn; cùng [`Menu.md`](./Menu.md) *Cần chốt* 10, [`Button.md`](./Button.md) *Cần chốt* 9 | Đã trả lời |
| 10 | **Hộp chặn "Lỗi kết nối" lúc khởi động.** Mở ứng dụng khi máy chủ không trả lời thì hộp thông báo lỗi chặn hiện ngay (đường *Lỗi tầng `core/`* ở trên). `alerts` khuyên tránh hộp cảnh báo lúc ứng dụng khởi động, gợi ý báo không chặn (kiểm HIG-web 2026-11-16). Hai hướng: giữ hộp chặn — thì thêm một hàng `luật web` ở bảng dịch; hay lỗi mạng lúc khởi động đi dải `Alert` đầu trang, hộp chặn chỉ cho lỗi của thao tác người dùng. **Chưa chốt — hành vi giữ nguyên như hôm nay** | Người dùng |
| 11 | **"Đã hiểu" của quyết định 4 áp cho hộp nào.** Quyết định ghi "cảnh báo icon vàng + một nút Đã hiểu". Spec đọc là hộp thông báo `warning` (một tin phải đọc, không có câu hỏi), nên một nút; hộp **xác nhận** mức `warning` (ngưng hoạt động đơn vị, khoá hàng loạt) vẫn là câu hỏi hai nút [Huỷ][xác nhận] với icon vàng. Nếu người dùng muốn hộp xác nhận `warning` cũng một nút thì mất đường huỷ — trái hàng 35 bảng dịch (luôn có Huỷ) | Người dùng |
| 12 | **Hộp thông báo `danger` (lỗi hệ thống) giữ "Đóng" và nút hành động.** Quyết định nói "cùng khuôn, icon đỏ", không nói chân; spec giữ chân như bản trước. Cùng với *Cần chốt* 10 (lỗi mạng lúc khởi động) | Người dùng |
| 13 | **Rê chuột trên nút `danger` nền đặc.** Mã pha `--core-color-bg-danger` với `--core-color-text-strong` theo tỉ lệ viết thẳng trong stylesheet (số thô, không token); [`../DESIGN.md`](../DESIGN.md) §12.5 ghi `--core-color-bg-danger-hover` đã gỡ, nút đặc nguy hiểm khi rê giảm `opacity`. Hai cách khác nhau cho cùng một việc: theo §12.5 (đổi mã), hay thêm lại một bậc hover vào bảng token (mở rộng hệ token). Người dùng chưa duyệt hình hover | Người dùng; `design-expert` ghi bảng token nếu thêm |

## Danh sách hành vi của bản cũ và phân loại

**Đợt Fiori 2026-11-11:** các hàng nói "bấm nền" và "nút Đóng" ở đầu hộp (3, 5, 14, 21, 23) đổi theo mục *Trạng thái* — bấm nền không đóng, đầu hộp không nút ✕; phần nghiệp vụ của các hàng đó (không gọi API khi huỷ, giữ chữ đã gõ khi `dirty`, chặn khi đang xử lý) **giữ**. Ca ghim đổi phép bấm nền thành phép kiểm *không đóng*, không xoá ca (ADR-0141 quyết định 42).

[ADR-0131](../../adr/0131-thay-primeng-bang-component-tu-so-huu-theo-nxt-design-go-primeng-trong-lo-dau-roi-thay-tai-cho-trong-shared-components.md) quyết định 17, [`../../wiki-core/fe/05-component-library.md`](../../wiki-core/fe/05-component-library.md) §11.2. Nguồn: spec `Dialog` và `ConfirmDialog` cũ, unit test của hai lớp bọc cũ, các spec ghim ở `platform/`, `e2e/`, khảo sát API 2026-11-09.

Viết tắt tệp ca, đường dẫn tính từ `src/FE/`: **[DC]** = `src/app/shared/ui/dialog/dialog.component.spec.ts` — tệp ca của bản cũ, đã xoá cùng bản cũ 2026-11-10; tên ca ở bảng giữ làm nguồn gốc hành vi; **[CC]** = `src/app/shared/components/confirm-dialog/confirm-dialog.component.spec.ts` — tệp ca của bản cũ, đã xoá cùng bản cũ 2026-11-10; tên ca ở bảng giữ làm nguồn gốc hành vi; **[VD]** = `src/app/platform/quan-tri/vai-tro/pages/danh-sach/danh-sach-vai-tro.giu-hanh-vi-dialog.spec.ts`; **[VX]** = `src/app/platform/quan-tri/vai-tro/pages/danh-sach/danh-sach-vai-tro.giu-hanh-vi-xac-nhan.spec.ts`; **[RT]** = `src/app/platform/shell/unsaved-changes-dialog/unsaved-changes-dialog.giu-hanh-vi-xac-nhan.spec.ts`; **[LC]** = `src/app/platform/shell/lop-chong.giu-hanh-vi-toast.spec.ts`; **[E10]** = `e2e/man/10-nguoi-dung.spec.ts`. Nơi dùng hôm nay: các hộp dưới `platform/`, tìm bằng chuỗi `<core-dialog` và `<core-dialog-confirm`, cùng lời gọi `DialogService`.

**Ca `it.fails` đã thành `it`** ở lượt chuyển nơi dùng 2026-11-10 — `grep -c 'it.fails(' <tệp [VD]>` in `0` (đọc mã 2026-11-10). Các ca đó liệt kê theo tên ở cột *Ca đang ghim* của các hàng 2, 4, 5, 6, 7, 8, mỗi ca gắn với lỗi cũ của hàng đó. Điều kiện đổi `.fails` thành bình thường: mã mới làm đúng hành vi ở cột *Phân loại* của hàng tương ứng, ca chạy xanh khi không còn `.fails`; ca vẫn đỏ vì một lý do khác lỗi đã ghi thì **không** đổi — `it.fails` xanh với mọi lý do gây đỏ, nên người đổi phải đọc lý do đỏ trước.

| # | Hành vi của bản cũ | Phân loại | Ca đang ghim |
| --- | --- | --- | --- |
| 1 | Hộp thoại mở: `role="dialog"`, `aria-modal`, **focus vào ô nhập đầu tiên, không vào nút Đóng**; ô đầu mang cờ ô tự nhận focus; không ô thì tương tác đầu của thân và chân, rồi chính hộp | **giữ** — lệch NXT (`first-tabbable` rơi vào nút Đóng); nơi dùng dựa vào luật này | [VD] `bấm nút Thêm: hộp role=dialog, aria-modal, focus vào ô nhập đầu tiên, không vào nút Đóng`. [DC] `có ô nhập: focus vào ô ĐẦU TIÊN, mang cờ ô tự nhận focus`; `không có ô nhập: không bao giờ vào nút đóng`. [E10] `10-nguoi-dung — hộp tạo — ô đầu tự nhận focus`. Nhánh "không còn gì nhận focus → chính hộp": *chưa có ca* |
| 2 | Hộp có tên truy cập là tiêu đề | **giữ** — sửa lỗi cũ: khung đặt id cho `<h2>` | [VD] `hộp có tên truy cập là tiêu đề (aria-labelledby trỏ vào phần tử có thật)` — `it.fails`, thành `it` |
| 3 | Chưa gõ gì: Escape, bấm nền, nút Đóng đều đóng hộp mà không hỏi; nút Huỷ ở chân đóng; đóng rồi mở lại thì ô tên trống | **giữ** | [VD] `Escape đóng hộp, không hỏi xác nhận`; `bấm nền đóng hộp, không hỏi xác nhận`; `nút Đóng (X) đóng hộp, không hỏi xác nhận`; `nút Huỷ ở chân hộp đóng hộp`; `đóng rồi mở lại: ô tên về trống (không nhớ lần trước)` |
| 4 | Đóng xong **trả focus về nơi đã mở** (bản cũ không làm, câu *Có* trong spec sai) | **giữ** — sửa lỗi cũ; thêm đường lui về `main` | [VD] `đóng bằng Escape: focus về nút Thêm (nơi đã mở)`; `đóng bằng nút Huỷ ở chân hộp: …`; `gửi xong: focus về nút Thêm` — ba ca `it.fails`, thành `it` |
| 5 | `dirty`: Escape, bấm nền, nút Đóng **không đóng**, phát `dismissAttempted`, API ghi không được gọi; trang hiện hộp xác nhận "rời trang?" có tên và mô tả | **giữ** — phần hiện hộp hỏi đã chạy; phần hộp ở lại là lỗi cũ (câu *Có* trong spec sai) | [VD] ba ca `${cách}: hiện hộp hỏi "rời trang" (role=alertdialog), API tạo không được gọi` — xanh; ba ca `${cách}: hộp KHÔNG đóng, chữ đã gõ còn nguyên…` — `it.fails`, thành `it` |
| 6 | Hộp xác nhận mở **trên** hộp thoại: Huỷ giữ nguyên hộp dưới với chữ đã gõ và focus trở lại trong hộp dưới; xác nhận rời đi đóng cả hai và không gọi API; nút Huỷ đóng hộp hỏi | **giữ** | [VD] `hộp hỏi: Huỷ giữ nguyên hộp bên dưới với chữ đã gõ, focus trở lại trong hộp bên dưới…` — `it.fails`, thành `it`; `hộp hỏi: xác nhận rời đi đóng cả hai hộp và không gọi API tạo`; `hộp hỏi: nút Huỷ đóng hộp hỏi` |
| 7 | **Escape chỉ đóng lớp trên cùng**: Escape trong hộp hỏi đóng hộp hỏi và nó không hiện lại | **giữ** — sửa lỗi cũ; hộp dưới không nhận Escape khi có hộp trên | [VD] `hộp hỏi đang trên cùng: Escape đóng hộp hỏi và nó KHÔNG hiện lại` — `it.fails`, thành `it` |
| 8 | Đang ghi (`loading` + `loadingBlocksClose`): `aria-busy="true"`; Escape, nền, nút Đóng **không đóng**, không hỏi, không gọi API lần hai; thắng `dirty` | **giữ** — phần `aria-busy` và không hỏi đã chạy; phần không đóng là lỗi cũ | [VD] `gửi: API tạo được gọi đúng một lần với tên đã gõ`; `trong lúc gửi: hộp mang aria-busy="true"`; ba ca `trong lúc gửi: ${cách} không hỏi xác nhận và không gọi API lần hai` — xanh; ba ca `trong lúc gửi: ${cách} KHÔNG đóng hộp` — `it.fails`, thành `it` |
| 9 | Gửi lỗi: hộp **giữ mở**, `aria-busy` gỡ, chữ đã gõ còn; Escape sau đó lại hỏi (vẫn `dirty`); lỗi nghiệp vụ của máy chủ hiện ở ô, không đóng hộp; gửi xong thì nơi dùng đặt `open` về `false`, hộp đóng | **giữ**; lỗi trường **nơi dùng tự lo** (`form-field`, `platform/quan-tri/vai-tro` và các hộp `hop-*`) | [VD] `gửi lỗi: hộp GIỮ MỞ, aria-busy gỡ, chữ đã gõ còn nguyên; Escape sau đó lại hỏi xác nhận (vẫn dirty)`; `lỗi nghiệp vụ từ máy chủ (tên trùng): hộp giữ mở và hiện lỗi ở ô, không đóng`; `gửi xong: hộp đóng` |
| 10 | Bấm Back khi hộp đang mở, kể cả `dirty`: màn rời đi, **không** hộp, lớp phủ hay khoá cuộn nền nào ở lại | **giữ** — hộp gỡ theo vòng đời nơi dùng, không chờ `closeOnNavigation`; phép đo `document.body.style.overflow` đổi theo cơ chế khoá cuộn mới | [VD] `bấm Back khi hộp đang mở: màn rời đi và không còn hộp, lớp phủ hay khoá cuộn nền nào ở lại`; `bấm Back khi hộp đang mở VÀ dirty: màn vẫn rời đi (route không có guard), không hộp nào sót lại` |
| 11 | Hộp đi theo `open`: nơi dùng mở rồi đóng thì hộp hiện rồi mất và **không** phát `closed`; người dùng bấm Đóng thì phát `closed` đúng một lần và mở lại được | **giữ** | [DC] `trang cha mở rồi đóng: hộp xuất hiện rồi biến mất, không phát closed`; `người dùng bấm nút X: hộp đóng, phát closed đúng một lần, và mở lại được` — xoá cùng bản cũ, viết lại cho component mới |
| 12 | Chuyển động: một thời lượng, hai đường cong — vào `--dur-base` + `--ease-decelerate`, ra `--dur-base` + `--ease-accelerate`; lớp phủ mờ dần cùng thời lượng | **đổi (2026-11-13)** — vào mờ `opacity` `--core-motion-duration-fast` cho nền che và hộp, không phóng; ra gỡ tức thì. **Đổi lại (2026-11-26, ADR-0173)** — theo mục *Chuyển động*: có phóng, trượt, có chiều ra; ca chiều ra theo ADR-0173 qđ 10 — `test-engineer` | [DC] `pha vào: --dur-base, --ease-decelerate` (đổi token); `pha ra: --dur-base, --ease-accelerate` — ca ghim theo hành vi Fiori; ca đo tầng 2 `dialog.mo`, `dialog.dong` (`src/FE/e2e/fiori/danh-muc.ts`) |
| 13 | Khoá cuộn nền khi mở, nhả khi đóng; giữ vị trí cuộn | **giữ** | [VX] `mở: khoá cuộn nền; đóng: nhả khoá`. [RT] `điều hướng bằng liên kết/Router (không phải Back) cũng hỏi, và khoá cuộn nền khi hộp mở, nhả khi đóng` — đổi phép đo theo cơ chế mới |
| 14 | `description` dưới tiêu đề; `closable` ẩn nút Đóng; `dismissOnBackdrop` | `description`, `closable` **giữ**; `dismissOnBackdrop` **bỏ có chủ đích** — không nơi dùng nào truyền, NXT chỉ có `disableClose`; bấm nền theo bảng *Hành vi khi người dùng đóng* | *chưa có ca* |
| 15 | `errorTemplate`: khối lỗi ở đầu thân, thân cuộn lên đầu khi lỗi xuất hiện (spec cũ khai *Có*; mã không cuộn) | **bỏ có chủ đích** — không nơi dùng nào truyền; lỗi trường ở lại trường, lỗi cấp hộp do nơi dùng đặt `alert` trong thân; NXT cũng không có khe này | *chưa có ca* |
| 16 | Lớp phủ `--color-scrim` che thân khi `loading` (spec cũ khai kèm spinner; mã không vẽ) | **bỏ có chủ đích** — theo NXT không có lớp phủ; phản hồi qua `aria-busy` và nút `loading` | *chưa có ca* |
| 17 | Dưới `$bp-sm`: hộp dính đáy, rộng hết màn, chỉ bo hai góc trên; chân xếp dọc, nút chính lên trên | **bỏ có chủ đích** — theo NXT hộp rộng khung nhìn trừ lề, vẫn căn giữa; chân xuống dòng | *chưa có ca* |
| 18 | Bốn cỡ — thêm `full`, chừa `--sp-8` mỗi mép | **bỏ có chủ đích** — không nơi dùng nào truyền `full`; ba cỡ `sm`/`md`/`lg` theo NXT | *chưa có ca* |
| 19 | Không kéo, không đổi cỡ, không phóng to hộp | **giữ** — NXT cũng không có | *chưa có ca* |
| 20 | Hộp xác nhận: `role="alertdialog"` có tên và mô tả; **focus vào nút Huỷ**, không vào nút xác nhận — cả ba mức | **giữ** — người dùng chốt 2026-11-10; lệch NXT (focus nút xác nhận khi tone thường) | [VX] `mở: role=alertdialog có tên và mô tả; focus vào nút Huỷ, không vào nút xác nhận`. [RT] `form dở: bấm Back → hộp role=alertdialog hiện, có tên "rời trang", focus vào nút Huỷ, màn CHƯA rời đi` |
| 21 | Escape, **bấm nền**, nút Huỷ đều là huỷ: hộp đóng, API không được gọi, focus về nơi đã mở | **giữ** — người dùng chốt 2026-11-10; lệch NXT (bấm nền bị bỏ qua) | [VX] `Escape = huỷ…`; `bấm nền = huỷ…`; `nút Huỷ: hộp đóng, API xoá không được gọi, focus về nơi đã mở`. [RT] `"Ở lại" (Huỷ): …`; `Escape = ở lại…`; `bấm nền = ở lại…` |
| 22 | Xác nhận: gọi API đúng một lần; hộp **không tự đóng** sau `confirmed`, nơi dùng đóng khi xong và tải lại danh sách | **giữ** | [VX] `xác nhận: gọi API xoá đúng vai trò, đúng một lần; xong thì hộp đóng và danh sách được tải lại`. [RT] `"Rời đi": hộp đóng và Router đi tới /khac` |
| 23 | Đang xử lý: hộp **giữ mở**, `aria-busy`, nút huỷ khoá, nút xác nhận báo bận; Escape và bấm nền **không** đóng; bấm xác nhận lần nữa không gọi API lần hai; xong thì đóng | **giữ** — người dùng chốt 2026-11-10; lệch NXT (`confirm()` đóng ngay) | [VX] các ca khối `đang xử lý (loading)` |
| 24 | Lỗi từ máy chủ: hộp **giữ mở**, câu lỗi trong hộp, hết `aria-busy`, cả hai nút dùng lại được; thử lại ngay trong hộp; Huỷ sau lỗi đóng hộp và mở lại thì câu lỗi cũ biến mất; Escape sau lỗi vẫn huỷ được | **giữ** — người dùng chốt 2026-11-10; lệch NXT | [VX] các ca khối `lỗi từ máy chủ` |
| 25 | Ba mức `ask`/`warning`/`danger`: icon theo mức, nút xác nhận `primary` ở `ask`, `warning` và `danger` ở mức `danger`; mức **chưa ghim được bằng test tự động** | **giữ** — người dùng chốt 3 mức; lệch NXT (hai tone). Kiểm tay ở lần duyệt cuối; `test-engineer` thêm ca đọc `data-severity` và biến thể của nút xác nhận | [CC] `severity=${severity} → lớp pi ${lop}, không nhân đôi tiền tố` — đổi phép đo sang icon `Icon` (hết lớp `pi-*`); chưa ca nào đo màu nút |
| 26 | Icon của hộp xác nhận trong một vòng tròn nền `*-bg`, đường kính `--size-control-lg` | **giữ** (đổi 2026-11-13) — vòng tròn đường kính `--core-dialog-icon-size`, nền theo mức; mức nhận ra qua icon và `data-severity` | *chưa có ca* |
| 27 | `requireAcknowledge`: ô đánh dấu bắt buộc bật trước khi xác nhận mở khoá; đóng rồi mở lại về chưa đánh dấu | **giữ** — chưa nơi dùng nào truyền, nhưng spec cũ khai và có ca | [CC] `mở: ô chưa đánh dấu và nút xác nhận khoá`; `đánh dấu thì mở khoá nút; đóng rồi mở lại thì về chưa đánh dấu và khoá lại` |
| 28 | `cancelLabel` rỗng thì dùng nhãn huỷ chung | **giữ** | *chưa có ca* riêng; ca nơi dùng tìm nút huỷ của hộp hỏi "rời trang" bằng khoá `chung.huy` |
| 29 | Hộp "rời trang?" từ guard điều hướng: hộp **vẫn mở** sau khi Router xử lý xong; "Ở lại" rồi Back lần nữa hỏi lại; liên kết hay Router cũng hỏi; form không dở thì Back đi thẳng | **giữ** — nơi dùng `platform/shell/unsaved-changes-dialog`; hộp xác nhận không đóng vì điều hướng | [RT] `hộp vẫn MỞ sau khi Router đã xử lý xong lần điều hướng (không tự đóng vì điều hướng)`; `ở lại rồi bấm Back lần nữa: hộp hỏi lại (một lần "ở lại" không tắt cổng chặn)`; `điều hướng bằng liên kết/Router …`; `form KHÔNG dở: Back đi thẳng, không hộp nào hiện` |
| 30 | Thao tác khôi phục được mà đã chốt hỏi xác nhận mức `warning` (ngừng sử dụng đơn vị, khoá người dùng) | **giữ** hộp xác nhận — "Hoàn tác" **không làm** trong đợt này (cần endpoint BE ngoài TK-D6; người dùng chốt); NXT khuyên hoàn tác thay hộp, chỗ lệch ghi ở bảng dưới | Ca nơi dùng ở `platform/he-thong/don-vi`, `platform/quan-tri/nguoi-dung` |
| 31 | Hộp xác nhận: bề rộng cố định cỡ `sm`, không cỡ rộng hơn | **giữ** | *chưa có ca* |
| 32 | Hộp xác nhận dưới `$bp-sm`: icon lên trên căn giữa, hai nút xếp dọc, nút xác nhận lên trên, `block` | **bỏ có chủ đích** — theo NXT chân xuống dòng; cùng lý do hàng 17 | *chưa có ca* |
| 33 | Lớp chồng: hộp xác nhận trên hộp thoại; toast trên cả hai kể cả khi toast đẩy lúc hộp đã mở lâu | **giữ** — top layer, thứ tự mở; phần toast do [`Toast.md`](./Toast.md) giữ | [LC] `ConfirmDialog mở trên Dialog: toast lỗi nằm TRÊN cả ConfirmDialog lẫn Dialog tại điểm chồng`; `toast đẩy khi ConfirmDialog đã mở lâu … vẫn nằm trên` — phần hộp thoại của ca |

## Lịch sử quyết định

| Ngày | Giá trị cũ → giá trị mới | Vì sao |
| --- | --- | --- |
| 2026-11-11 | Chưa luật nào nói hộp thoại có form gửi thế nào; nơi dùng gửi bằng `(click)` trên nút chính, Enter trong ô không gửi khi hộp có từ hai ô → mục *Hộp thoại có form*: `<form id>` trong thân, nút chính `type="submit"` gắn `form`, một đường gửi, Enter trong ô gửi form | Người dùng chốt: hộp Sửa người dùng không gửi khi Enter, trong khi form tạo ở `Drawer` đã gửi được — hai khung cùng loại việc mà hai cách. Chưa so với `packages/ui/dialog` của bản chụp NXT (bản chụp không có trên máy ở lượt này) nên chưa ghi hàng *Độ lệch* |
| 2026-11-11 | Đầu hộp có nút ✕; bấm nền đóng hộp thoại và huỷ hộp xác nhận → không nút ✕, bấm nền không đóng | Fiori `sap.m.Dialog` (lô 0b) |
| 2026-11-11 | Chân: nút chính đứng cuối → nút nhấn mạnh **trước**, Huỷ **sau**, dồn phải | Fiori `beginButton`/`endButton`, `MessageBox` `emphasizedAction` |
| 2026-11-11 | Hộp xác nhận mức `danger` dùng nút `danger` (đỏ) → nút nhấn mạnh ở mọi mức; mức chỉ đổi icon | Fiori `MessageBox` — `ButtonType.Emphasized` |
| 2026-11-11 | Vào: mờ kèm phóng nhẹ; ra: gỡ tức thì → mờ dần 150 ms hai chiều, không phóng | Fiori `Dialog.less` `transition: opacity 0.15s` |
| 2026-11-11 | Lỗi của một thao tác báo bằng `Toast` vai `danger` → hộp thông báo (`MessageBox.error`) hay dải `Alert`; hộp thoại nhận form tạo/sửa ngắn thay `Drawer` | Người dùng duyệt Q2, Q3 — ADR-0141 quyết định 40 |
| 2026-11-11 | Bảng *Độ lệch so với NXT* → bảng *Ngoại lệ so với Fiori* | Thứ bậc Fiori → NXT |
| 2026-11-11 | Hộp thông báo một nút "Đóng" → thêm nút hành động tuỳ chọn (`actions`), `notify` phát `id` nút đã bấm hay `'close'`; focus lúc mở vào nút đầu của chân | Fiori `MessageBox` `actions`, `emphasizedAction`; [ADR-0142](../../adr/0142-loi-tu-tang-core-fe-hien-bang-hop-thong-bao-khong-bang-toast-co-bo-qua-toast-loi-doi-ten-man-tu-hien-loi.md) — lỗi tầng `core/` hiện bằng hộp, kể cả lỗi có nút *Tải lại trang*; phiên chính chốt theo uỷ quyền |
| 2026-11-12 | Nền chặn mờ cùng nhịp với hộp (150 ms) → nền chặn **hiện tức thì**, giữ độ mờ 0.2 tới lúc gỡ; hộp mờ ra 150 ms trên bóng của lớp nổi | Số đo runtime Fiori 1.154 thắng câu chữ cũ; phiên chính chốt theo uỷ quyền 2026-11-12 |
| 2026-11-12 | Lựa chọn thứ ba của hộp xác nhận dạt trái → đứng giữa nút xác nhận và Huỷ; `DialogService.confirm` nhận cấu hình `CoreConfirmConfig` (có `tone`, chưa có `severity`) | Mã đã về; chỗ `severity` ghi thành *Cần chốt* 3 — phiên chính chốt theo uỷ quyền 2026-11-12 chỉ ghi lệch, chưa chọn đường |
| 2026-11-12 | Tên lớp `DialogComponent`, `DialogConfirmComponent`, `DialogLayoutComponent` → `CoreDialogHost`, `CoreDialogConfirm`, `CoreDialogLayout`; tệp ghép dời sang `shared/components/dialog-host/`, khung sinh ở `shared/components/dialog/src/dialog.ts` | Mã về lô 1–3 (ADR-0139 quyết định 5); spec đuổi theo tên mã |
| 2026-11-12 | Đường đóng của người dùng đọc `dirty`, `loading` ngay lúc Escape hay Huỷ → **quyết sau lượt render kế tiếp** (`markForCheck` + `afterNextRender`), đọc điều kiện lúc tự thử đóng lại | Sửa ca Escape tới trước lượt dò thay đổi của lần gõ cuối — hộp đóng mất chữ vừa gõ mà không hỏi, trái hàng 2 bảng *Hành vi khi người dùng đóng* (nghiệp vụ giữ, ADR-0141 quyết định 42). Mã đã về (FE đợt 2); phiên chính chốt theo uỷ quyền 2026-11-12 |
| 2026-11-13 | Hình Horizon (bo và bóng lớp nổi, đầu và chân cao `--core-size-row-lg`, icon trần, nút xác nhận `primary` ở mọi mức đứng trước Huỷ, mờ 150 ms hai chiều, nền che hiện tức thì) → hình iOS: bo `--core-radius-dialog`, bóng `--core-elevation-pop`, nền che đặc `--core-color-bg-overlay`, icon trong vòng tròn `--core-dialog-icon-size`, **[Huỷ] rồi [Xác nhận]**, `danger` nền đặc cho mức `danger`, vào mờ `--core-motion-duration-fast` và ra tức thì, dòng lỗi giữ chỗ một dòng; hai bảng ngoại lệ → bảng *Ngoại lệ so với nguồn hình thức* | ADR-0143 quyết định 7, 10, 11; người dùng chốt thứ tự nút và dòng lỗi giữ chỗ |
| 2026-11-16 | Dòng *Mốc nguồn* theo bản xem trước → trỏ HIG `alerts`, `sheets`; bảng ngoại lệ đo theo bảng dịch HIG → web, gỡ các hàng chỉ khác bản xem trước; bảng *có thật hôm nay* đọc lại thứ tự nút, nút `danger`, dòng lỗi giữ chỗ | ADR-0153 quyết định 11, 12 |
| 2026-11-16 (lượt sau) | Chỗ giữ lỗi của hộp xác nhận cỡ dải `Alert` (chờ chốt) → cao một dòng chữ, lỗi bằng chữ `--core-color-text-danger` kèm icon; hộp mở xác nhận không có `…` ở nhãn nút mở; mức `warning` giữ tam giác theo đề xuất, người dùng chưa duyệt riêng | Người dùng chốt `Cần chốt` #7, #9 ngày 2026-11-16; #8 mặc định theo đề xuất |
| 2026-11-17 | Nút xác nhận mức `danger` nền đặc `--core-color-bg-danger` → nền nhạt `--core-color-bg-danger-subtle` chữ `--core-color-text-danger` như `Button` `danger`; vùng chi tiết, vòng icon `ask` `--core-color-bg-subtle` → `--core-color-bg-subtle-raised`; control trong hộp đọc bậc `-raised` | Người dùng giữ nền nhạt 2026-11-17 (mã đã vẽ nền nhạt); bậc `-raised` người dùng chốt 2026-11-17 — theme tối control trong hộp trùng nền hộp (kiểm HIG-web 2026-11-16, bảng dịch hàng 14) |
| 2026-11-17 | Bảng *Ba mức* lấy "khoá tài khoản" làm ví dụ của `danger`; dòng *Chân không đủ chỗ* còn "nút nhấn mạnh trước Huỷ" → Khoá tài khoản là `warning` (gỡ được), `danger` chỉ cho hành động không lấy lại được; dòng *Chân không đủ chỗ* nói đúng thứ tự [Huỷ][Xác nhận] | Người dùng chốt 2026-11-17 Khoá hàng loạt mức `warning` ([`Toolbar.md`](./Toolbar.md) *Lịch sử quyết định*); thứ tự nút đã chốt 2026-11-13, dòng cũ chưa theo. Các dòng lịch sử 2026-11-11 giữ nguyên — chúng ghi quyết định đã bị thay, không phải hiện trạng |
| 2026-11-17 (mã đã về) | `DialogService.confirm` nhận `CoreConfirmConfig` (có `tone` `default`/`danger`, chưa có `severity`), mở nội dung sinh `CoreConfirmDialog` → nhận `DialogConfirmConfig` có `severity` (`ask`/`warning`/`danger`, mặc định `ask`), mở `CoreDialogConfirmContent` vẽ bằng thân `core-dialog-confirm`; `Toolbar` hàng loạt gọi đường này với `message` từ `confirmMessageKey` và `severity` suy từ `variant`. Đóng *Cần chốt* 3. Dòng 2026-11-12 ở trên ghi hiện trạng lúc đó, giữ nguyên | Mã đã chọn đường thêm `severity` (đọc mã 2026-11-17); [`Toolbar.md`](./Toolbar.md) *Cần chốt* 9 người dùng chốt hộp xác nhận hàng loạt dùng chung `DialogService.confirm` |
| 2026-11-18 | Hộp xác nhận, hộp thông báo: vòng icon tone nằm trên đầu hộp cùng hàng tiêu đề, `ask` vòng xám `--core-color-bg-subtle-raised`, nút `danger` nền nhạt `--core-color-bg-danger-subtle` → **khuôn hai cột**: vòng icon tone ở trái ngang cột chữ, `ask` tone thông tin (`--core-color-bg-info-subtle`, `--core-color-icon-info`), nút xác nhận `danger` nền đặc `--core-color-bg-danger` chữ `--core-color-text-on-danger`, hộp thông báo `warning` một nút "Đã hiểu" (`chung.daHieu`), hộp lỗi hệ thống cùng khuôn icon đỏ; hộp thoại có form giữ khung cũ. Hộp thông báo thu hẹp: lỗi nặng và tin phải đọc; lỗi, cảnh báo thường sang `Toast` | Người dùng chốt 2026-11-18 (quyết định 3, 4) sau bản xem trước "PA 2"; [ADR-0163](../../adr/0163-toast-goc-phai-duoi-bon-tone-moi-toast-tu-tat-loi-thuong-ve-toast-loi-nang-giu-hop-thong-bao-hop-theo-tone-o-chua-luu-la-cham-tron.md) sửa một phần ADR-0142, ADR-0143. Đảo "giữ nền nhạt" của 2026-11-17 cho riêng nút xác nhận `danger` của hộp; [`Button.md`](./Button.md) sửa theo |
| 2026-11-26 | Vào chỉ mờ `--core-motion-duration-fast`, ra gỡ tức thì, vùng *Xem chi tiết* hiện, ẩn bằng `hidden` không nhịp riêng → hộp, nền che, vùng chi tiết theo [`../DESIGN.md`](../DESIGN.md) §7: phóng, trượt, chiều ra, nền che có nhịp riêng, vùng chi tiết giãn chiều cao | Người dùng chọn mức Rõ trên bản xem trước chuyển động; ADR-0173 qđ 2, 4, 11; chỉ trên nhánh dự án |
| 2026-11-26 (lượt sau) | Đóng bằng `open = false` sau khi lưu: chưa nói rõ có chiều ra → **có** chiều ra như mọi đường đóng thường; chỉ đóng cưỡng bức thật gỡ ngay. Bảng đầu tệp theo mã đã về | Người dùng chốt 2026-11-26 sau lượt thi công; ADR-0173 qđ 4 |
| 2026-11-26 (giảm theo đo) | Vùng *Xem chi tiết*: `--core-motion-duration-expand` 280ms → 200ms, `--core-motion-duration-expand-content` 280ms → 200ms (giảm về mức Vừa theo đo hiệu năng — [`../DESIGN.md`](../DESIGN.md) §12.3); hộp, nền che giữ mức Rõ | Người dùng chốt 2026-11-26 sau phép đo; ADR-0173 qđ 9 |
| 2026-11-26 (giảm theo đo trên màn thật) | Vùng *Xem chi tiết*: chiều cao giãn theo `--core-motion-duration-expand` 200ms → đổi tức thì (`--core-duration-0`), mũi tên xoay tức thì; nội dung vẫn mờ theo `--core-motion-duration-expand-content` 200ms | Người dùng chốt 2026-11-26; vai dùng chung với nhóm menu bên — Vì sao: đo trên màn thật 2026-11-26: nhóm menu vượt ô ổn định, rơi 50 khung so với nền 4 |
| 2026-11-26 (tắt chuyển động vùng chi tiết) | Vùng *Xem chi tiết*: nội dung mờ, trượt theo `--core-motion-duration-expand-content` 200ms → tức thì (`--core-duration-0`); chiều cao, mũi tên đã tức thì | Người dùng chốt 2026-11-26; ADR-0173 qđ 9 bậc 3, vai dùng chung với nhóm menu bên — đo lại trên màn thật 2026-11-26, khung rơi rAF/kết hợp, bật so với nền tắt riêng: 18/25 so với 5/18; 20/29 so với 7/21; 15/22 so với 11/17 — vượt cả ba lần ở bậc 2 |
