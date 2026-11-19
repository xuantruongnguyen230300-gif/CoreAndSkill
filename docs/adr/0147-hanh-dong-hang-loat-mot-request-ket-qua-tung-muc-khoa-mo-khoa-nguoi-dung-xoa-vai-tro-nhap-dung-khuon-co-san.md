---
kind: quyet-dinh
scope: core
verified: chua-doi-chieu
---

# ADR-0147 — Hành động hàng loạt của BE là một request nhận danh sách mục, chạy đúng lệnh đơn lẻ cho từng mục trong transaction riêng, trả kết quả từng mục với HTTP 200; trần 100 mục; đợt này chỉ ba endpoint — khoá, mở khoá người dùng, xoá vai trò; không endpoint nào cho đơn vị; nhập tệp đi khuôn và cơ chế việc nền có sẵn, không endpoint nhập mới; không đổi schema

> **Trạng thái:** Đã chấp nhận (2026-11-13) · Sửa một phần bởi [ADR-0148](0148-co-dong-chon-thi-xuat-dung-cac-id-da-chon-khong-chon-thi-xuat-theo-bo-loc-chon-tat-ca-n-ket-qua-van-theo-bo-loc.md) (2026-11-13) · Tạm hoãn bởi [ADR-0149](0149-dot-nay-chi-component-dung-chung-datagrid-moi-chua-go-table-data-table-be-hang-loat-va-xuat-theo-id-tam-hoan-bo-cuc-prototype-da-duyet.md) (2026-11-13) · Sửa một phần bởi [ADR-0154](0154-ngung-hoat-dong-la-khoa-do-quan-tri-xoa-nguoi-dung-la-xoa-mem-giu-ten-dang-nhap-mo-hang-loat-man-nguoi-dung.md) (2026-11-17) · Hết hoãn bởi ADR-0154 (2026-11-17) · Tạm hoãn một phần bởi ADR-0154 (2026-11-17) · Sửa một phần bởi [ADR-0158](0158-nhap-tep-dung-chung-dinh-nghia-anh-xa-dong-sang-lenh-tao-co-san-them-tep-mau-va-kiem-truoc-khong-ghi-thuc-hien-van-chay-nen-chi-them-moi-hop-nhap-chung-nhan-nguon-qua-ham.md) (2026-11-17) · Bổ sung bởi ADR-0158 (2026-11-17)

## Bối cảnh

### Người dùng chốt ngày 2026-11-13

[ADR-0145](0145-mot-datagrid-phan-trang-so-phia-may-chu-toolbar-cau-hinh-khai-bao-chon-theo-id-qua-trang-thay-table-data-table-va-tai-them.md) dựng `DataGrid` với toolbar có Nhập, Xuất và hành động hàng loạt `danger` hay `neutral`, chọn theo khoá dòng qua trang. Phần BE người dùng chốt, qua kế hoạch đã duyệt:

- **Chỉ hợp đồng và khung**; không thêm chức năng nghiệp vụ mới ngoài cái màn hiện có hỗ trợ.
- **Người dùng cố ý không có `DELETE`** — `docs/contracts/users.md:728` §10 —, nên hàng loạt nguy hiểm ở màn người dùng là **Khoá**; Mở khoá đi kèm.
- **Vai trò có `DELETE` từng id** — `docs/contracts/roles.md:184` §4.
- **Đơn vị chưa xác minh.**
- Nhập qua cơ chế tệp và việc nền có sẵn — [`../contracts/files.md`](../contracts/files.md), [`../contracts/jobs.md`](../contracts/jobs.md).
- Việc chạm database thật — nếu có script — do người dùng chạy.

### Hiện trạng đọc ngày 2026-11-13

| Đo gì | Kết quả |
| --- | --- |
| Endpoint đơn lẻ | `src/BE/Core/CoreAndSkill.Core.Web/Controllers/UsersController.cs`, chuỗi `[HttpPost("{id:guid}/lock")]` và `[HttpPost("{id:guid}/unlock")]`; `src/BE/Core/CoreAndSkill.Core.Web/Controllers/RolesController.cs`, chuỗi `[HttpDelete("{id:guid}")]`. Route mang ràng buộc `guid`, nên một route tập hợp như `bulk-lock` không va route `{id}` |
| Khoá, mở khoá | Mỗi lệnh đòi `version` của bản ghi đích; khoá chạy luật 3, 4 của [`../contracts/users.md`](../contracts/users.md) §2 trước phép so `version`, đổi security stamp; quyền `core.user.lock` |
| Xoá vai trò | Không thân; lỗi `CORE.ROLE.IN_USE` mang `Count`, `CORE.ROLE.SYSTEM_IMMUTABLE`; quyền `core.role.write` |
| Đơn vị | [`../contracts/tenants.md`](../contracts/tenants.md) §3: chỉ bật, ngưng từng đơn vị; không endpoint xoá — `docs/contracts/tenants.md:178` |
| Transaction | `TransactionBehavior` bọc mọi request mang marker `ICommandBase` ([`../quy-uoc/be-cqrs-handler.md`](../quy-uoc/be-cqrs-handler.md) §5.3); kết quả thất bại thì không commit |
| Giới hạn tần suất | Giới hạn nền theo IP áp cho **mọi** request — mặc định ở `docs/quy-uoc/be-api-controller.md:417` |
| Mã trần danh sách | `CORE.VALIDATION.MAX_ITEMS` kèm `messageParams` khoá `MaxItems`, dùng sẵn cho `roleIds` ở `users.md` §5, §7; mảng trùng phần tử là 400 ở cùng chỗ |
| Kết quả một phần | Tiền lệ: việc nhập thành công một phần vẫn là `succeeded`, dòng hỏng nằm trong kết quả — `docs/contracts/exports.md:92` §2 |
| Nhập | Khuôn `POST /api/v1/<khu>/<tài nguyên>/import` ở `exports.md` §2; cơ chế Core có — `src/BE/Core/CoreAndSkill.Core.Application/Import/StartImportCommandHandler.cs`, `ImportJobExecutor.cs` cùng thư mục —, chưa tài nguyên Core nào có controller nhập |
| Xuất | [ADR-0135](0135-endpoint-xuat-nhan-columns-theo-thu-tu-trong-allowlist-cot-xuat-vang-thi-du-cot-nhat-ky-ghi-cot-da-xuat.md): theo bộ lọc; quyết định 6 — không xuất hàng đã chọn |

## Quyết định

### Khuôn hành động hàng loạt

1. **Một hành động hàng loạt là một request `POST` tới route tập hợp `/api/v1/<khu>/<tài nguyên>/bulk-<hành động>`.** Kiến trúc sư viết khuôn thành một card khuôn dưới `docs/contracts/`, như card khuôn xuất, nhập — tên tệp đặt lúc viết.
   - **Thân:** `{ "items": [ { "id": "<guid>", "version": "<token>" } ] }`. `version` có mặt đúng khi endpoint đơn lẻ tương ứng đòi nó.
   - **Trần: từ 1 tới 100 mục** — bằng cỡ trang tối đa của [ADR-0146](0146-ngan-sach-hieu-nang-fe-co-trang-toi-da-100-dom-luoi-3000-do-cpu-4x-tren-may-dev-cam-backdrop-filter-bong-hai-lop.md), nên chọn cả một trang ở cỡ lớn nhất vừa một request. Vượt trần: 400 `CORE.VALIDATION.MAX_ITEMS`, `MaxItems`. Mảng rỗng hay `id` trùng: 400 `CORE.VALIDATION.FAILED`. Không vá âm thầm.
   - **Quyền:** đúng quyền của endpoint đơn lẻ, kiểm một lần cho cả request. Thiếu quyền thì 403 và không mục nào chạy. CSRF, `Origin` như mọi lệnh ghi.
2. **Mỗi mục chạy đúng lệnh đơn lẻ đang có, tuần tự theo thứ tự gửi, mỗi mục một transaction.** Cùng validator, cùng luật, cùng mã lỗi, cùng dòng nhật ký kiểm toán, cùng đổi security stamp. Mục hỏng không huỷ mục khác — không *tất cả hoặc không*.
   - Request hàng loạt **không** mang marker `ICommandBase`, để `TransactionBehavior` không bọc cả lô; chỉ lệnh của từng mục đi qua nó. Cơ chế cụ thể do `backend-expert` chọn; chọn giữa hai cách thì một dòng nhật ký.
   - Không mã nghiệp vụ nào viết lại cho đường hàng loạt: lệnh hàng loạt chỉ điều phối lệnh đơn lẻ.
3. **Response 200 kể cả khi mọi mục hỏng:**

   ```json
   { "success": true, "data": { "succeeded": 1, "failedCount": 1, "items": [
       { "id": "…", "error": null },
       { "id": "…", "error": { "code": "CORE.USER.CANNOT_LOCK_SELF", "type": "BusinessRule", "message": "…", "messageParams": null } } ] },
     "error": null, "traceId": "…" }
   ```

   - `items` có đúng một phần tử cho mỗi mục gửi, cùng thứ tự; `error` của mục có cùng hình với lỗi của endpoint đơn lẻ.
   - Lỗi của **request** — 400, 401, 403, 429 — vẫn là lỗi HTTP như mọi endpoint.
   - FE đọc `failedCount` ở **một** chỗ dùng chung dưới `core/`, không ở từng màn — vì đây đúng là ca *200 kèm thất bại* mà [`../contracts/users.md`](../contracts/users.md) §8 cảnh báo, chấp nhận theo tiền lệ việc nhập.

### Ba endpoint của đợt này

4. **Người dùng:** `bulk-lock` — biến thể `danger` ở toolbar —, `bulk-unlock` — `neutral`. Quyền `core.user.lock`; mỗi mục mang `version`. Người gọi có trong danh sách thì mục đó hỏng `CORE.USER.CANNOT_LOCK_SELF`, mục khác chạy. Thẻ [`../contracts/users.md`](../contracts/users.md) thêm một mục cho hai endpoint, trỏ card khuôn.
5. **Vai trò:** `bulk-delete` — `danger`. Quyền `core.role.write`; không `version`. `CORE.ROLE.IN_USE` của từng mục mang `Count` như endpoint đơn lẻ. Thẻ [`../contracts/roles.md`](../contracts/roles.md) thêm một mục.
6. **Đơn vị: không endpoint hàng loạt trong đợt này.** Hợp đồng chỉ có bật, ngưng từng đơn vị; spec màn 20 chưa xác minh có cần thao tác nhiều đơn vị. Thêm `bulk-deactivate` là câu hỏi cho người dùng, không phải mặc định.

### Nhập, xuất

7. **Không endpoint nhập mới cho tài nguyên Core.** Nhập người dùng, vai trò là chức năng nghiệp vụ mới — luồng nhập cần khoá tự nhiên, cột mẫu, quyền nhập riêng —, và *nhập Excel* vẫn ngoài phạm vi màn Core (ADR-0145 quyết định 17).
   - Khung có sẵn và giữ: card khuôn nhập ở `exports.md` §2 — `multipart/form-data`, trả `jobId` —, việc nền ở [`../contracts/jobs.md`](../contracts/jobs.md) §1, cơ chế `StartImportCommand` và `ImportJobExecutor`.
   - Nút Nhập của toolbar, khi một module khai, đi đúng khuôn đó: tải tệp lên endpoint nhập của tài nguyên, hỏi việc nền theo `jobId`, hiện `succeeded`, `failedCount`, `failed`, cho tải tệp kết quả qua `resultFileId`. Phần FE đó là việc của module đầu tiên cần nó — dưới hai module cần thì không vào Core ([`../kien-truc-core-module.md`](../kien-truc-core-module.md) §4.2).
8. **Xuất không đổi.** *Chọn tất cả N kết quả* xuất theo bộ lọc qua endpoint xuất đang có; không thêm `ids` — ADR-0135 quyết định 6 giữ.

### Dữ liệu và thứ tự

9. **Không đổi schema, không script database.** Ba endpoint dùng bảng, cột, nhật ký kiểm toán đang có; người dùng không phải chạy gì.
10. **Thứ tự:** kiến trúc sư viết card khuôn và hai mục thẻ — trước mã; `backend-expert` dựng điều phối và ba endpoint cùng test tích hợp: mục hỏng giữa lô không huỷ mục khác, trần 100, `id` trùng, quyền thiếu không chạy mục nào, thứ tự `items` — kết thúc lượt bằng `CẦN CORE-REVIEW: BE`; BE xanh; rồi FE nối toolbar.

## Phương án đã cân nhắc và vì sao loại

### Phương án A — FE gọi endpoint đơn lẻ N lần

Đây là phương án đơn giản nhất: không đổi hợp đồng, không mã BE.

**Được:** không endpoint mới; mọi luật đúng sẵn.

**Mất:**
- Giới hạn nền theo IP đếm mỗi request: một lần khoá 100 tài khoản, cộng tải lại trang, đi sát giới hạn — nhiều quản trị viên sau một NAT chạm nó. 429 giữa lô thì FE nhận một lô dở, và mỗi 429 mở một hộp lỗi ([ADR-0142](0142-loi-tu-tang-core-fe-hien-bang-hop-thong-bao-khong-bang-toast-co-bo-qua-toast-loi-doi-ten-man-tu-hien-loi.md)).
- Không trần phía máy chủ cho số mục.
- Gom kết quả từng mục là mã FE riêng cho từng hành động.

**Vì sao loại:** hỏng đúng ở ca thường gặp — chọn cả trang.

### Phương án B — Cả lô trong một transaction

**Được:** hoặc tất cả hoặc không; không trạng thái dở.

**Mất:** một vai trò còn người dùng chặn xoá mọi vai trò khác; lỗi cơ sở dữ liệu ở một mục làm hỏng transaction của cả lô trên PostgreSQL.

**Vì sao loại:** người quản trị chờ kết quả từng mục, không chờ một lô bị chặn bởi một mục.

### Phương án C — `DELETE` có thân, hay `ids` trên query

**Mất:** thân của `DELETE` không được mọi proxy giữ; query 100 guid dài; khoá và mở khoá vẫn cần `version`.

**Vì sao loại:** một khuôn `POST` cho mọi hành động.

### Phương án D — Hàng loạt chạy như việc nền

**Được:** không giới hạn thời gian request.

**Mất:** hỏi việc nền, giao diện tiến trình — cho tối đa 100 mục tuần tự.

**Vì sao loại:** chưa có số đo cho thấy cần; dấu hiệu xét lại ghi dưới.

### Phương án E — HTTP 207 Multi-Status

**Mất:** HTTP của repo đến từ `ErrorType` của envelope; interceptor FE không biết 207.

**Vì sao loại:** thêm một loại status cho một ca mà envelope đã chở được.

## Hệ quả

### Tích cực

- Một request cho một lô: một lần đếm giới hạn tần suất, một trần phía máy chủ.
- Không luật nghiệp vụ nào nhân đôi; lệnh đơn lẻ là nguồn duy nhất.
- Kết quả từng mục cùng hình lỗi của endpoint đơn lẻ: FE dịch bằng bảng mã đang có.
- Không đổi database.

### Tiêu cực

| Cái giá | Nghĩa là |
| --- | --- |
| **200 kèm thất bại** | Người gọi phải đọc `failedCount`; một nơi gọi quên thì lô hỏng trông như thành công — đúng loại lỗi `users.md` §8 cảnh báo |
| **Thời gian request tăng theo số mục** | 100 mục tuần tự, mỗi mục một transaction, đổi security stamp, ghi nhật ký — **chưa đo** |
| **Nhật ký kiểm toán không phân biệt lô** | Mỗi mục ghi như thao tác đơn lẻ; tách lô bằng `traceId` nếu dòng nhật ký mang nó — **chưa xác minh** |
| **Lựa chọn trên 100 mục phải chia tay** | Người dùng chọn qua nhiều trang quá 100 thì nút vô hiệu, phải làm từng phần |
| **Ba endpoint mới trên bề mặt API** | Mỗi cái một card, một bộ test; dự án hạ nguồn thấy chúng sau tag |

### Dấu hiệu quyết định này bắt đầu sai

- Một lô 100 mục chạy quá vài giây trên database thật — xét phương án D.
- Người dùng xin chia lô tự động trên 100 mục.
- Màn thứ hai cần hàng loạt cho đơn vị hay cho module — khuôn đã sẵn; nếu khuôn không vừa thì đó là dấu hiệu sai của khuôn.

### Rút lui nếu sai

1. **Gỡ một endpoint:** xoá route, gỡ mục thẻ, FE ẩn hành động bằng cấu hình toolbar; không dữ liệu nào phải sửa.
2. **Đổi sang việc nền:** endpoint trả `jobId`, kết quả từng mục vào `result` của việc — cùng hình `items`.
3. **Đổi trần:** một dòng nhật ký, sửa validator và card; FE đọc trần từ cùng chỗ.

## Sáu câu hỏi trước khi chấp nhận

| # | Câu hỏi | Trả lời |
| --- | --- | --- |
| 1 | Vấn đề thật, đã đo chưa | Người dùng chốt hành động hàng loạt. Đã đọc: giới hạn tần suất áp mọi request; hợp đồng khoá đòi `version`. **Chưa đo:** thời gian một lô 100 mục |
| 2 | Phương án đơn giản hơn, vì sao không đủ | A — FE lặp N lần — chạm giới hạn tần suất ở ca chọn cả trang |
| 3 | Chi phí vận hành thêm | Ba endpoint, một lớp điều phối, test tích hợp; không bảng, không cấu hình mới |
| 4 | Ai bảo trì | `backend-expert`: điều phối, endpoint. Kiến trúc sư: card khuôn. `frontend-expert`: chỗ đọc kết quả dùng chung |
| 5 | Rút lui thế nào | Mục *Rút lui nếu sai* — gỡ route không chạm dữ liệu |
| 6 | Có buộc Core biết nghiệp vụ không | Không — người dùng, vai trò là tài nguyên của Core; khuôn hàng loạt không biết hành động nào |

## ADR cũ — phần nào còn hiệu lực

| ADR | Quan hệ | Ghi chú |
| --- | --- | --- |
| [0135](0135-endpoint-xuat-nhan-columns-theo-thu-tu-trong-allowlist-cot-xuat-vang-thi-du-cot-nhat-ky-ghi-cot-da-xuat.md) | Không đổi | Quyết định 6 giữ: không xuất hàng đã chọn |
| [0139](0139-fiori-1-154-tren-nxt-chep-nguyen-ma-nxt-bang-cong-cu-tat-dinh-tep-sinh-cam-sua-tay-bo-do-hai-tang-so-nxt-va-fiori.md) | Đã sửa một phần bởi ADR-0145 | Mục *cột chọn và thao tác hàng loạt* mở lại ở ADR-0145; ADR này là phần BE của nó |

## Bảng chuyển tiếp — có thật hôm nay → sẽ thành

**Lượt viết ADR này sửa:** tệp này, [`muc-luc.md`](muc-luc.md).

| Có thật hôm nay | Sẽ thành | Khi nào | Ai |
| --- | --- | --- | --- |
| Không khuôn hàng loạt dưới `docs/contracts/` | Card khuôn; mục ở `users.md`, `roles.md` | W3, trước mã BE | Kiến trúc sư |
| Chỉ endpoint đơn lẻ ở `UsersController.cs`, `RolesController.cs` | Thêm `bulk-lock`, `bulk-unlock`, `bulk-delete` | W3 | `backend-expert` |
| Màn chưa có hành động hàng loạt | Toolbar khai Khoá, Mở khoá ở màn người dùng; Xoá ở màn vai trò | W4 lô 5, sau BE xanh | `frontend-expert` |

## Liên quan

- [ADR-0145](0145-mot-datagrid-phan-trang-so-phia-may-chu-toolbar-cau-hinh-khai-bao-chon-theo-id-qua-trang-thay-table-data-table-va-tai-them.md) — toolbar, chọn qua trang.
- [`../contracts/users.md`](../contracts/users.md) §8, §10; [`../contracts/roles.md`](../contracts/roles.md) §4; [`../contracts/exports.md`](../contracts/exports.md) §2; [`../contracts/jobs.md`](../contracts/jobs.md) §1; [`../quy-uoc/be-cqrs-handler.md`](../quy-uoc/be-cqrs-handler.md) §5.3.
