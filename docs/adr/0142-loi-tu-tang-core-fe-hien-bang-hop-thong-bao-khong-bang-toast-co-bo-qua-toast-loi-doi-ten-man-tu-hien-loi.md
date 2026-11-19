---
kind: quyet-dinh
scope: core
verified: chua-doi-chieu
---

# ADR-0142 — Lỗi do tầng `core/` của FE phát hiện bằng hộp thông báo lỗi, không bằng toast; lớp lỗi xuyên suốt giữ nguyên định nghĩa và vẫn không tắt được; cờ `BO_QUA_TOAST_LOI` đổi tên thành `MAN_TU_HIEN_LOI`

> **Trạng thái:** Đã chấp nhận (2026-11-11) · Sửa một phần bởi [ADR-0163](0163-toast-goc-phai-duoi-bon-tone-moi-toast-tu-tat-loi-thuong-ve-toast-loi-nang-giu-hop-thong-bao-hop-theo-tone-o-chua-luu-la-cham-tron.md) (2026-11-18)

## Bối cảnh

[ADR-0094](0094-lop-loi-xuyen-suot-luon-toast-ke-ca-khi-man-tat-toast.md) chốt ngày 2026-09-25: mọi 5xx và 403 `CORE.AUTH.*` trừ `PASSWORD_CHANGE_REQUIRED` — *lớp lỗi xuyên suốt* — **luôn toast** kèm `traceId`, kể cả khi request mang `BO_QUA_TOAST_LOI`; khu lỗi của màn bỏ qua lớp đó; cờ chỉ tắt toast cho lỗi của màn. Lý do giữ nguyên tới hôm nay: `traceId` là thứ duy nhất người dùng mang theo được khi báo lỗi hệ thống, nên nó không được phụ thuộc việc từng màn nhớ hiện.

Ngày 2026-11-11 người dùng duyệt Q3 của [ADR-0141](0141-phong-72-tam-hoan-vi-giay-phep-giu-plus-jakarta-sap-icons-ve-bang-svg-v5-tam-lech-lon-fiori-nguoi-dung-duyet.md) (bảng *Người dùng duyệt tám lệch lớn*): toast theo `sap.m.MessageToast` — **chỉ** thành công, thông tin; tự tắt sau 3 giây; không icon, không nút. Lỗi, cảnh báo vào hộp thông điệp (`MessageBox`) hay dải thông điệp trong trang (`MessageStrip`). ADR-0141 quyết định 40 ghi phần cơ chế: lỗi, cảnh báo đi `dialog` hay `alert`. Spec [`../Design/Components/Toast.md`](../Design/Components/Toast.md) và [`../Design/Components/Dialog.md`](../Design/Components/Dialog.md) đã viết lại theo Q3: nơi gọi `ToastService.loi`, `canhBao` chuyển sang `DialogService.notify` — mã theo dõi vào vùng chi tiết của hộp.

Q3 làm vế *"luôn toast"* của ADR-0094 không thi công được: toast không còn vai lỗi, và một toast 3 giây không nút không mang nổi một mã người dùng phải chép. Phần còn lại của ADR-0094 — lớp tồn tại, cờ không tắt được nó, khu lỗi của màn không hiện nó — không chạm Q3.

Mã hôm nay (đọc 2026-11-11): mọi nhánh hiện lỗi của `src/FE/src/app/core/interceptors/error.interceptor.ts` gọi `toast.loi(` — lớp xuyên suốt, 429, 409 `CORE.CONCURRENCY.CONFLICT`, nhánh cuối; `src/FE/src/app/core/navigation/loi-tai-phan-ma.ts` gọi `this.toast.loi(` kèm nút *Tải lại trang*. Cờ khai ở `src/FE/src/app/core/http/api-result.model.ts`, chuỗi `export const BO_QUA_TOAST_LOI`. `DialogService` sống ở `src/FE/src/app/shared/components/dialog/dialog.service.ts`; luật F1 cấm `core/` import `shared/`.

**Người chốt:** người dùng vắng mặt; phiên chính chốt theo uỷ quyền ngày 2026-11-11, trên Q3 người dùng đã duyệt. Kiến trúc sư đề xuất cơ chế, tên cờ và cách gộp hộp.

## Quyết định

1. **Mọi lỗi mà tầng `core/` của FE tự hiện thì hiện bằng hộp thông báo lỗi** — Fiori `MessageBox.error`, `DialogService.notify` tone `danger` — không bằng toast. Phạm vi: mọi nhánh của `errorInterceptor` hôm nay toast, và toast *Tải lại trang* khi tải phần mã hỏng sau khi đã có màn. Câu giữ nguyên chữ; `traceId` — nếu có — vào vùng chi tiết của hộp, kèm nhãn `chung.thongBao.maTheoDoi`; hành động kèm lỗi thành nút của hộp. Tone giữ `danger` như hôm nay, kể cả 429 và 409: đổi kênh, không đổi mức.
2. **Lớp lỗi xuyên suốt giữ nguyên định nghĩa và hiệu lực của ADR-0094**: hộp của lớp này **luôn** mở, kể cả khi request mang cờ ở quyết định 4; khu lỗi của màn không hiện lớp này. Định nghĩa vẫn ở đúng một chỗ, [`../quy-uoc/fe-api-client.md`](../quy-uoc/fe-api-client.md) §2.2.
3. **`core/` không import `DialogService`.** `core/` khai một cổng — kiểu của một lỗi cần hiện và một `InjectionToken` của bên hiện nó; nơi ghép ứng dụng (`app.config.ts`) cấp bản hiện thực đặt dưới `platform/shell/`, bản đó gọi `DialogService.notify`. Interceptor và `loi-tai-phan-ma.ts` chỉ biết cổng. Tên cổng, kiểu, thư mục con do `frontend-expert` đặt lúc thi công.
4. **Cờ đổi tên: `BO_QUA_TOAST_LOI` → `MAN_TU_HIEN_LOI`**, cùng chỗ khai, cùng kiểu `HttpContextToken<boolean>`, cùng nghĩa: request mang cờ hứa rằng màn tự hiện lỗi **của màn**, nên interceptor không mở hộp cho lỗi đó. Tham số mang cờ đổi theo — `boQuaToastLoi` → `manTuHienLoi`. Đổi tên cùng lượt với quyết định 1, không để hai tên cùng sống.
5. **Mỗi lúc nhiều nhất một hộp lỗi do bản hiện thực của quyết định 3 mở.** Lỗi tới trong lúc hộp đang mở thì xếp hàng, hộp sau mở khi hộp trước đóng. Lỗi trùng `code` với hộp đang mở hay đang chờ — với lỗi không envelope: trùng câu — thì không thêm hộp.
6. **Màn tự hiện lỗi theo spec màn**, không theo ADR này: lời gọi `ToastService.loi`, `canhBao` dưới `platform/` chuyển sang hộp thông báo hay `Alert` theo `docs/Design/Screens/` — lô 3 của đợt Fiori.

## Phương án đã cân nhắc và vì sao loại

### Phương án A — Giữ toast cho lớp lỗi xuyên suốt, khai ngoại lệ so với Fiori

**Được:** không đổi code của interceptor; không lỗi nào chặn người dùng.

**Mất:** toast Fiori tự tắt sau 3 giây và không nút: `traceId` biến mất trước khi chép kịp — đúng chỗ hỏng ADR-0094 sinh ra để chặn. Giữ toast lỗi bốn vai cũ thì là một ngoại lệ lớn trái Q3, người dùng vừa duyệt bỏ.

**Vì sao loại:** giữ hình thức cũ mà mất đúng chức năng mà hình thức đó từng phục vụ.

### Phương án B — Dải `Alert` toàn khung trong `AppShell` cho lỗi của interceptor

**Được:** không chặn; ở lại tới khi người dùng đóng; gần `MessageStrip` của Fiori.

**Mất:** phần lớn lệnh ghi đi từ hộp thoại form; dải nằm dưới lớp phủ của hộp thoại nên người dùng không thấy lỗi của chính lệnh vừa bấm. Trang không có khung — đăng nhập trong `AuthCard`, trang 403 — không có chỗ đặt dải. Fiori dùng `MessageStrip` cho trạng thái của trang, không cho kết quả của một thao tác.

**Vì sao loại:** hỏng ở ca thường gặp nhất, lệnh ghi từ hộp thoại.

### Phương án C — Interceptor thôi hiện; mỗi màn tự hiện mọi lỗi

**Được:** không cổng, không hàng đợi trong `core/`; màn toàn quyền.

**Mất:** như phương án B của ADR-0094 — `traceId` phụ thuộc từng màn nhớ hiện.

**Vì sao loại:** lý do ADR-0094 loại vẫn đúng; Q3 không đổi nó.

### Phương án D — Giữ tên `BO_QUA_TOAST_LOI`

**Được:** không đổi các tệp đang mang cờ; tài liệu và spec màn không phải sửa tên.

**Mất:** tên nói một kênh không còn tồn tại cho lỗi. Người mới đọc `BO_QUA_TOAST_LOI` sẽ hiểu lỗi vẫn đi toast, và F43 — luật buộc màn tự hiện lỗi thì mang cờ — đọc thành một luật về toast.

**Vì sao loại:** đổi tên là việc cơ học một lần, cùng lô mọi nơi gọi toast lỗi vốn đã phải sửa; tên sai thì trả mãi.

### Phương án E — Mở mỗi lỗi một hộp, không gộp

**Được:** không lỗi nào bị nuốt; mỗi `traceId` tới người dùng.

**Mất:** một trang gửi nhiều request song song mà cả loạt 500 thì người dùng phải đóng từng hộp chặn — ADR-0094 đã ghi toast dồn là cái giá; với hộp chặn, cái giá đó thành không dùng được trang.

**Vì sao loại:** hộp chặn đổi bản chất của việc dồn.

## Hệ quả

### Tích cực

- `traceId` có chỗ ở lâu, chọn và chép được — vùng chi tiết của hộp — thay vì một toast tự tắt.
- `core/` giữ F1: không biết `DialogService`, thay bản hiện thực mà không chạm interceptor.
- Tên cờ nói đúng điều nó hứa.
- Một nguồn cho lớp xuyên suốt, không đổi.

### Tiêu cực

| Cái giá | Nghĩa là |
| --- | --- |
| **Lỗi chặn người dùng** | Toast không chặn; hộp thì chặn tới khi bấm. Lỗi của một request nền — tải lại thông báo, làm mới quyền — mở hộp giữa lúc người dùng đang gõ |
| **Gộp theo `code` nuốt `traceId`** | Hai lỗi 500 trùng mã ở hai endpoint khác nhau chỉ hiện `traceId` của lỗi đầu. Người báo lỗi đưa một mã, có thể không phải mã của request họ quan tâm |
| **Đổi tên chạm nhiều tệp** | Mọi tệp dưới `src/FE/src/app` mang cờ, spec của chúng, các spec màn dưới `docs/Design/Screens/`, luật F41, F43, tệp lý do. Lệnh đếm: `grep -rln BO_QUA_TOAST_LOI src/FE/src/app docs` |
| **Hai nửa vẫn phải đi cùng nhau** | Cái giá *khu lỗi bỏ qua lớp này ở từng màn* của ADR-0094 giữ nguyên: màn quên thì lỗi hiện hai lần — nay là hộp cộng khu lỗi |
| **Hành động *Tải lại trang* cần hộp có nút hành động** | `notify` ở `Dialog.md` hôm nay chỉ một nút *Đóng*; `Toast.md` ghi *"hành động thành nút của hộp"*. Spec hộp phải thêm hành động trước khi `loi-tai-phan-ma.ts` chuyển được |
| **Ca test ghim toast phải đổi bộ chọn** | Ca ghim *lỗi từ interceptor tới màn hình* đang đo toast; theo ADR-0141 quyết định 42 ca không xoá, chỉ đổi bộ chọn sang hộp, giữ giá trị mong đợi — câu, `traceId`, số lần hiện |

### Rút lui nếu sai

Quyết định chỉ nằm ở FE, không sinh dữ liệu.

1. **Kênh:** đổi bản hiện thực của cổng ở `app.config.ts` sang một bản gọi kênh khác — một dòng provider; interceptor không đổi.
2. **Gộp:** bỏ hay đổi luật gộp ở bản hiện thực; không chạm `core/`.
3. **Tên cờ:** giữ tên mới; về tên cũ là đổi tên cơ học ngược lại, không cần.
4. Mỗi bước rút lui đổi phần này của quyết định thì viết ADR mới sửa một phần ADR này.

### Dấu hiệu quyết định này bắt đầu sai

- Người dùng báo hộp lỗi bật lên khi họ không bấm gì — lỗi của request nền. Khi đó cần một cờ có tên cho request nền, hay một kênh không chặn cho lớp đó.
- Người báo lỗi đưa `traceId` không khớp request hỏng — luật gộp theo `code` đang nuốt mã cần.
- Một màn có lý do thật để hiện 5xx tại chỗ mà không muốn hộp — như dấu hiệu thứ hai của ADR-0094.

## Sáu câu hỏi trước khi chấp nhận

| # | Câu hỏi | Trả lời |
| --- | --- | --- |
| 1 | Vấn đề thật, đã đo chưa | **Đã đo:** đọc mã 2026-11-11 — mọi nhánh hiện lỗi của interceptor và `loi-tai-phan-ma.ts` gọi `toast.loi`; spec `Toast.md` theo Q3 không còn vai lỗi. **Chưa đo:** số request nền có thể hỏng giữa phiên — cái giá *lỗi chặn người dùng* lớn đến đâu |
| 2 | Phương án đơn giản hơn, vì sao không đủ | A — giữ toast — đơn giản nhất, mất `traceId` sau 3 giây. D — giữ tên cờ — rẻ hơn một lần, sai tên mãi |
| 3 | Chi phí vận hành thêm | Một cổng và một bản hiện thực có hàng đợi phải giữ test; không hạ tầng, không phụ thuộc mới |
| 4 | Ai bảo trì | `frontend-expert`: cổng, bản hiện thực, đổi tên cờ, nơi gọi. `design-expert`: hộp có nút hành động ở `Dialog.md`, spec màn. Kiến trúc sư: định nghĩa lớp ở `fe-api-client.md` §2.2, F41, F43 |
| 5 | Rút lui thế nào | Mục *Rút lui nếu sai* — đổi một provider, không dữ liệu |
| 6 | Có buộc Core biết nghiệp vụ không | Không — kênh hiện lỗi là hạ tầng FE |

## ADR cũ — phần nào còn hiệu lực

| ADR | Quan hệ | Còn hiệu lực |
| --- | --- | --- |
| [0094](0094-lop-loi-xuyen-suot-luon-toast-ke-ca-khi-man-tat-toast.md) | Sửa một phần (2026-11-11) | **Hết:** vế *toast* của quyết định 1 — thành hộp thông báo lỗi; câu *"Toast gắn mã riêng"* của quyết định 4 — mã vào vùng chi tiết của hộp; tên cờ ở quyết định 1, 3. **Còn:** định nghĩa lớp, *luôn hiện, kể cả khi request mang cờ* (quyết định 1); quyết định 2; nghĩa của cờ ở quyết định 3; khoá `loi.CORE.SYSTEM.UNEXPECTED` không nhúng `traceId` (quyết định 4); quyết định 5 vế `fe-routing-guard.md` §8 thắng — §8 đổi chữ *toast* theo ADR này |

## Bảng chuyển tiếp — có thật hôm nay → sẽ thành

Neo vào `docs/` bằng `file:dòng`, vào `src/` bằng đường dẫn kèm chuỗi tìm được. **Lượt viết ADR này sửa:** tệp này, [`muc-luc.md`](muc-luc.md), dòng trạng thái của ADR-0094, [`../quy-uoc/fe-api-client.md`](../quy-uoc/fe-api-client.md) §2.2, đoạn *Toast và banner* ở [`../quy-uoc/fe-ui-conventions.md`](../quy-uoc/fe-ui-conventions.md) §6.2, F41 và F43 ở [`../RULES-FE.md`](../RULES-FE.md), [`../quy-uoc/fe-routing-guard.md`](../quy-uoc/fe-routing-guard.md) §8, [`../contracts/auth.md`](../contracts/auth.md) §10, §11, dòng ở [`../OWNERSHIP.md`](../OWNERSHIP.md), một dòng [`nhat-ky-quyet-dinh.md`](nhat-ky-quyet-dinh.md).

| Có thật hôm nay | Sẽ thành | Khi nào | Ai |
| --- | --- | --- | --- |
| Interceptor toast — `src/FE/src/app/core/interceptors/error.interceptor.ts`, chuỗi `toast.loi(dichLoi(translate, body, err.status), body?.traceId ?? null);` | Gọi cổng của quyết định 3; bản hiện thực mở `DialogService.notify` tone `danger`, gộp theo quyết định 5 | Lô 3 đợt Fiori | `frontend-expert` |
| Cờ — `src/FE/src/app/core/http/api-result.model.ts`, chuỗi `export const BO_QUA_TOAST_LOI` | `MAN_TU_HIEN_LOI`, cùng lượt dòng trên | Lô 3 | `frontend-expert` |
| Toast *Tải lại trang* — `src/FE/src/app/core/navigation/loi-tai-phan-ma.ts`, chuỗi `this.toast.loi(` | Hộp thông báo lỗi có nút *Tải lại trang* qua cổng | Sau khi `Dialog.md` có hộp nút hành động | `design-expert`, rồi `frontend-expert` |
| Spec màn dưới `docs/Design/Screens/` nhắc `BO_QUA_TOAST_LOI` — `grep -rln BO_QUA_TOAST_LOI docs/Design` | Tên mới, kênh hộp | Cùng lượt mã đổi tên | `design-expert` |
| Tệp lý do, wiki FE nhắc toast lỗi, cờ cũ — `grep -rln 'BO_QUA_TOAST_LOI' docs/wiki-core` | Theo tệp luật | Cùng lượt mã đổi tên | Phiên chính, theo D44 cho khối mã ở `ly-do/fe-api-client.md` §2.2 |

## Liên quan

- [ADR-0094](0094-lop-loi-xuyen-suot-luon-toast-ke-ca-khi-man-tat-toast.md) — định nghĩa lớp, các phương án đã loại.
- [ADR-0141](0141-phong-72-tam-hoan-vi-giay-phep-giu-plus-jakarta-sap-icons-ve-bang-svg-v5-tam-lech-lon-fiori-nguoi-dung-duyet.md) — Q3, quyết định 40, 42.
- [`../quy-uoc/fe-api-client.md`](../quy-uoc/fe-api-client.md) §2.2 — định nghĩa lớp, thứ tự nhánh.
- [`../Design/Components/Toast.md`](../Design/Components/Toast.md), [`../Design/Components/Dialog.md`](../Design/Components/Dialog.md).
- [`../RULES-FE.md`](../RULES-FE.md) — F41, F43.
