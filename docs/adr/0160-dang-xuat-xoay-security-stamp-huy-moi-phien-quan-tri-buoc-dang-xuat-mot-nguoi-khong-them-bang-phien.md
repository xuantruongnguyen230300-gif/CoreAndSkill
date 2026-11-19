---
kind: quyet-dinh
scope: core
verified: chua-doi-chieu
---

# ADR-0160 — Đăng xuất xoay security stamp của chính tài khoản: mọi phiên của người đó, kể cả bản sao cookie, hết hiệu lực ở request kế tiếp; quản trị buộc đăng xuất một người bằng cùng phép xoay; không thêm bảng phiên, không thêm lần đọc nào vào phép kiểm mỗi request

> **Trạng thái:** Đã chấp nhận (2026-11-18)
>
> Người dùng chọn chức năng ngày 2026-11-18; kiến trúc sư chốt cơ chế. **Sửa tại chỗ cùng ngày, trước khi có dòng mã nào dựa vào:** bản đầu để hai câu chờ người dùng; người dùng trả lời cùng ngày — mục *Người dùng trả lời*. Các quyết định viết theo đó.

## Bối cảnh

### Người dùng chọn ngày 2026-11-18

Người dùng muốn Core ở mức cơ bản nhất — đăng nhập, quản trị tạo tài khoản, phân quyền. Khi được tư vấn những chức năng còn thiếu ở mức đó, người dùng chọn mục mô tả là: *"Đăng xuất / đổi mật khẩu / bị khoá là phiên mất hiệu lực ngay trên mọi máy; quản trị buộc đăng xuất được một người. Sửa lỗ hổng bản sao cookie dùng được tới 12 giờ."*

### Hiện trạng đọc ngày 2026-11-18

| Đo gì | Kết quả |
| --- | --- |
| Đăng xuất | Chỉ xoá cookie của trình duyệt đang gọi — `src/BE/Core/CoreAndSkill.Core.Web/Controllers/AuthController.cs`, chuỗi `// Chỉ xoá cookie phiên đang gọi — chưa có kho phiếu phía server`. Không ghi gì phía server |
| Hợp đồng ghi đúng giới hạn đó | `docs/contracts/auth.md:321` §4 (chỉ phiên đang gọi; muốn chấm dứt mọi phiên thì tự đổi mật khẩu) · `docs/contracts/auth.md:345` §4 (bản sao cookie sống tới trần tuyệt đối) |
| Phép kiểm phiên mỗi request — **đã có** | `src/BE/Core/CoreAndSkill.Core.Web/DependencyInjection/CoreWebServiceCollectionExtensions.cs`, hàm `ValidatePrincipalAsync`: trần tuyệt đối (chuỗi `TimeSpan.FromHours(authOptions.SessionAbsoluteHours)`), so stamp (chuỗi `identityService.IsSessionValidAsync(userId, stamp, ct)`), đơn vị còn hoạt động (chuỗi `tenant is null \|\| !tenant.IsActive`), rồi `context.ShouldRenew = true`. Hai lần đọc database mỗi request, không cache |
| So stamp | `src/BE/Core/CoreAndSkill.Core.Infrastructure/Identity/IdentityService.cs`, hàm `IsSessionValidAsync` — `FindByIdAsync` (qua bộ lọc đơn vị và xoá mềm) rồi so `StringComparison.Ordinal` |
| Thao tác **đã** xoay stamp | Khoá, đặt lại mật khẩu hộ, xoá — `src/BE/Core/CoreAndSkill.Core.Infrastructure/Identity/UserAdminService.cs`, ba chỗ gọi `userManager.UpdateSecurityStampAsync(user)`; khôi phục quản trị đơn vị — `src/BE/Core/CoreAndSkill.Core.Infrastructure/Tenants/TenantProvisioningService.cs`, cùng chuỗi; đổi mật khẩu — Identity tự xoay trong `ChangePasswordAsync`, phiên đang gọi được cấp lại cookie (`AuthController.cs`, chuỗi `await SignInAsync(result.Value, ReadIssuedAt(User));`) |
| Ngưng đơn vị | Không xoay stamp; phép kiểm `IsActive` mỗi request chặn mọi phiên của đơn vị |
| Cấu hình phiên | `src/BE/CoreAndSkill.Api/appsettings.json`, chuỗi `"SessionMinutes": 30,` và `"SessionAbsoluteHours": 12,` |
| Tài liệu lệch code | `docs/luong/D6-dang-xuat.md:31` ghi BE *huỷ phiếu của phiên đang gọi* — không có phiếu phía server nào để huỷ |
| Kho phiếu phía server | Cố ý chưa có — `docs/wiki-core/be/02-identity-auth.md:424`; điều kiện cần nó: *quản lý phiên theo từng thiết bị* — `docs/wiki-core/be/02-identity-auth.md:58` |

### Lỗ hổng thật

Phiếu trong cookie tự đủ: ký và mã hoá, server không giữ bản nào. Đăng xuất chỉ bảo trình duyệt đang gọi bỏ cookie. Một bản sao của cookie đó — máy dùng chung, tiện ích trình duyệt, nhật ký của proxy — vẫn qua phép kiểm vì stamp chưa đổi, được gia hạn ở mỗi request, và sống tới trần 12 giờ tính từ lúc đăng nhập. Người đã bấm *Đăng xuất* không có cách nào biết.

Trong năm việc người dùng mô tả, ba việc **đã đạt**: đổi mật khẩu, khoá — cùng đặt lại mật khẩu hộ, xoá, ngưng đơn vị — làm mọi phiên liên quan trả 401 ở request kế tiếp. Còn thiếu đúng hai: đăng xuất huỷ phiên ở server, và quản trị buộc đăng xuất một người.

## Quyết định

Người dùng chốt hướng (Q1), kiến trúc sư chốt cơ chế: **đăng xuất xoay security stamp của chính tài khoản gọi**, nên mọi phiên của tài khoản đó trên mọi máy — kể cả bản sao cookie — trả 401 ở request kế tiếp; **quản trị buộc đăng xuất một người bằng chính phép xoay đó** qua một endpoint mới; Core **không** thêm bảng phiên và **không** thêm lần đọc nào vào phép kiểm mỗi request.

### 1. Một phép xoay, một chỗ

`IIdentityService` thêm `RevokeSessionsAsync(Guid userId, CancellationToken ct)`: tìm tài khoản qua `UserManager`, gọi `UpdateSecurityStampAsync`. [ADR-0026](0026-ranh-gioi-identity-va-cookie.md) quyết định 1 giữ nguyên: ký và xoá cookie vẫn chỉ ở `Core.Web`; seam này chỉ đổi dấu, cùng họ với `IsSessionValidAsync` đã ở đó.

**Phép xoay phải đổi cả `concurrency_stamp`** — đi qua `UpdateSecurityStampAsync`, không `ExecuteUpdate` riêng cột `security_stamp`. Lý do: `UserStore.UpdateAsync` của Identity ghi lại **mọi** cột của thực thể nó đã đọc. Một lượt sửa tài khoản đọc trước lúc đăng xuất rồi lưu sau lúc đó sẽ ghi đè stamp mới bằng stamp cũ — phiên đã đăng xuất sống lại, không lỗi nào báo. Đổi `concurrency_stamp` biến ca đó thành 409 cho lượt sửa. Cái giá ở mục *Hệ quả*.

### 2. Tự đăng xuất — `POST /api/v1/core/auth/logout`

- Controller gửi `LogoutCommand`; handler gọi `RevokeSessionsAsync` cho người gọi. Sau đó controller **luôn** gọi `SignOutAsync`, kể cả khi lệnh hỏng.
- Xung đột đồng thời ở phép xoay: handler đọc lại và thử lại **một** lần — phép xoay không phụ thuộc giá trị đã đọc nên thử lại an toàn. Vẫn hỏng thì trả `CORE.CONCURRENCY.CONFLICT`; cookie của trình duyệt đang gọi vẫn bị xoá, FE dọn trạng thái như mọi ca (`docs/luong/D6-dang-xuat.md:51`).
- Hình dạng hợp đồng giữ: không body, 200 `data: null`. Bảng lỗi thêm `CORE.CONCURRENCY.CONFLICT`. Vẫn là một trong bốn đường mở khi đang bị buộc đổi mật khẩu.
- **Tài khoản vận hành đang làm việc trong một đơn vị** ([ADR-0159](0159-quyen-theo-man-hinh-va-thao-tac-tren-danh-muc-co-san-trang-chi-tiet-vai-tro-thay-ma-tran-form-nguoi-dung-mang-vai-tro-van-hanh-toan-quyen-moi-don-vi.md) quyết định 19): handler tra tài khoản theo **đơn vị gốc** — đúng điều quyết định đó đòi cho mọi đường tra chính người gọi. Ở đường này, quên không hỏng theo chiều đóng như ADR-0159 tả: `FindByIdAsync` không thấy tài khoản, stamp không xoay mà cookie vẫn bị xoá — người dùng thấy mình đã đăng xuất, bản sao cookie vẫn sống. Bắt buộc có test cho ca này.

### 3. Quản trị buộc đăng xuất — `POST /api/v1/core/users/{id}/revoke-sessions`

- Không body; trả 200 `data: null`.
- **Quyền: `core.user.lock`** — người dùng chốt (Q2).
- **Luật: dùng lại nguyên luật 3 và luật 4 của Khoá** ([`../contracts/users.md`](../contracts/users.md) §2) qua đúng hai phép kiểm Khoá đang gọi ở `UserPrivilegeGuard`, gồm cả ngoại lệ *vị trí mạnh nhất* của tài khoản vận hành trong chế độ làm việc (ADR-0159 quyết định 19). Đích là chính mình: 422 như Khoá; đích mang cờ, hay giữ vai trò hệ thống mà người gọi không ngang hàng: 403 như Khoá. Kiến trúc sư áp theo câu trả lời Q9 của ADR-0159 (*giữ luật 4–6*), không hỏi lại: thao tác gác bằng chính khoá Khoá thì chịu chính luật Khoá; một luật riêng cho nó là một luật nữa phải giữ khớp. Lý do nghiệp vụ: buộc đăng xuất lặp lại là cách tước quyền dùng của quản trị đơn vị.
- Không nhận `version`: thao tác không phụ thuộc nội dung bản ghi. Nhưng nó **đổi** `version` của tài khoản (quyết định 1) — FE tải lại danh sách sau thao tác, như sau Khoá.
- Lỗi: `CORE.USER.NOT_FOUND` 404; mã của luật 3, luật 4 như ở `lock`; xung đột thử lại một lần như quyết định 2.
- **Nhật ký:** một dòng mã `core.user.session_revoke`, loại đích `core.user`, ghi **tường minh** qua `IAuditTrail` — `AuditLogInterceptor` không phân biệt được stamp xoay vì buộc đăng xuất với stamp xoay vì khoá hay đặt lại mật khẩu. Mã khai cạnh `AuditActions`.
- Không hàng loạt — người dùng mô tả *một người*.
- FE: thao tác riêng trong menu hành động của dòng trên màn Người dùng, qua hộp xác nhận; không hiện trên dòng của chính người đang xem. Hình thức do spec màn ở `docs/Design/` quyết.

### 4. Thao tác nào làm phiên nào hết hiệu lực

ADR chốt bảng dưới; chỗ giữ lâu dài là [`../quy-uoc/be-api-controller.md`](../quy-uoc/be-api-controller.md) §7.4 (lô tài liệu).

| Thao tác | Phiên hết hiệu lực | Cơ chế | So với hôm nay |
| --- | --- | --- | --- |
| Tự đăng xuất | Mọi phiên của chính mình | Xoay stamp | **Mới** |
| Quản trị buộc đăng xuất | Mọi phiên của tài khoản đích | Xoay stamp | **Mới** |
| Tự đổi mật khẩu, đổi mật khẩu bắt buộc | Mọi phiên khác; phiên đang gọi được cấp lại cookie | Identity xoay stamp | Giữ |
| Khoá | Mọi phiên của tài khoản đích | Xoay stamp | Giữ |
| Mở khoá | Không phiên nào | — | Giữ |
| Đặt lại mật khẩu hộ, khôi phục quản trị đơn vị | Mọi phiên của tài khoản đích | Xoay stamp | Giữ |
| Xoá | Mọi phiên của tài khoản đích | Xoay stamp, cộng bộ lọc xoá mềm | Giữ |
| Ngưng đơn vị | Mọi phiên của mọi tài khoản trong đơn vị | Phép kiểm `IsActive` mỗi request | Giữ |
| Đổi vai trò, đổi quyền của vai trò, bỏ cờ bypass | Không phiên nào — quyền đọc lại ở mỗi request | — | Giữ |
| Sửa email, họ tên | Không phiên nào | — | Giữ |
| Vào, ra chế độ làm việc trong đơn vị (ADR-0159) | Không phiên nào — cookie cấp lại cùng stamp, cùng `issuedAt` | — | Theo ADR-0159 |

### 5. Chi phí mỗi request: không đổi, không cache

Phép kiểm vẫn hai lần đọc — tài khoản, đơn vị. Không thêm cache: chưa đo điểm nghẽn, và tệp luật đòi đo trước (`docs/wiki-core/be/02-identity-auth.md:331`). Ngày có người thêm cache cho stamp thì phép xoay phải xoá mục cache **trong cùng thao tác**; Core chạy một instance ([ADR-0014](0014-mot-instance-key-ring-postgres.md)) nên cache trong tiến trình là đủ. Ghi ở đây để người thêm cache không quên — quên thì đăng xuất không còn huỷ phiên cho tới khi mục cache hết hạn.

### 6. Không bảng mới, không script database

Cơ chế chỉ dùng cột `security_stamp`, `concurrency_stamp` đã có của `core.app_user`.

### 7. Nhật ký đăng nhập và tự đăng xuất

Không quyết ở đây — [ADR-0161](0161-man-nhat-ky-hoat-dong-chi-doc-khoang-thoi-gian-bat-buoc-loc-don-vi-tuong-minh-them-ghi-sua-nguoi-dung-va-bo-co.md) quyết định 11. ADR này chỉ chốt dòng của buộc đăng xuất (quyết định 3).

### 8. Không đổi

`SessionMinutes` 30, `SessionAbsoluteHours` 12, `IsPersistent = false`, gia hạn ở mọi request, hai phép kiểm theo thứ tự hiện có, cờ quyền không vào cookie.

## Người dùng trả lời ngày 2026-11-18

| Câu | Đề xuất đã đưa | Trả lời |
| --- | --- | --- |
| Q1 — Đăng xuất ở một máy có đăng xuất luôn mọi máy khác của cùng tài khoản không? | Có — khớp câu chữ đã chọn (*"mất hiệu lực ngay trên mọi máy"*), không bảng, không truy vấn mới; cái giá là người dùng hai máy bị đá ở máy kia | **"Đăng xuất mọi máy"** |
| Q2 — *Buộc đăng xuất* dùng chung quyền *Khoá* hay một cột quyền riêng? | Dùng chung — ai khoá được một người thì đã đá được người đó ra; tách sau là một khoá cộng một migration | Theo đề xuất: dùng chung `core.user.lock` |

## Phương án đã cân nhắc và vì sao loại

### Phương án A — Giữ nguyên: đăng xuất chỉ xoá cookie

**Được:** không đổi gì. **Mất:** bản sao cookie sống tới 12 giờ; không có buộc đăng xuất. **Vì sao loại:** không đạt hai trong năm việc người dùng đã chọn.

### Phương án B — Bảng phiên `core.user_session`, claim mã phiên trong cookie

**Được:** đăng xuất đúng một máy; xem được danh sách phiên đang mở và đăng xuất từng máy; dòng phiên là nguồn sẵn cho nhật ký đăng nhập.

**Mất:** một bảng mới trong vùng Core — migration và script, số đứng sau hai script ADR-0159 đã giữ chỗ; một lần đọc thêm mỗi request, hoặc viết lại `IsSessionValidAsync` thành một câu nối tài khoản với phiên; một bộ dọn dòng hết hạn theo khuôn [ADR-0060](0060-cleaner-tu-khai-nguong-luu-giu.md) kèm ngưỡng lưu giữ; một lệnh ghi ở mỗi lần đăng nhập; buộc đăng xuất vẫn cần xoá mọi dòng của một người.

**Vì sao loại:** người dùng chọn *đăng xuất mọi máy* (Q1); yêu cầu không đòi từng máy; mọi chi phí trên trả mãi cho một khả năng chưa ai cần, đúng điều kiện tệp luật đặt cho kho phiếu (`docs/wiki-core/be/02-identity-auth.md:58`).

### Phương án C — `ITicketStore` của ASP.NET Core: cookie chỉ mang khoá, phiếu nằm ở database

**Được:** `SignOutAsync` tự xoá phiếu — đúng nghĩa *huỷ đúng phiên này*, không mã tự viết cho đăng xuất.

**Mất:** Core gia hạn phiên ở **mọi** request (`ShouldRenew = true`, [`../quy-uoc/be-api-controller.md`](../quy-uoc/be-api-controller.md) §7.4) — với kho phiếu, mỗi lần gia hạn là một lần ghi phiếu xuống database, tức mọi request đọc thành một request ghi. Tránh được chỉ bằng cách bỏ gia hạn mỗi request — đổi một quy ước đã chốt. Thêm: phiếu (mọi claim) tuần tự hoá vào bảng; mọi cookie đang lưu hành vô hiệu lúc chuyển.

**Vì sao loại:** cái giá ghi mỗi request lớn hơn hẳn bài toán.

### Phương án D — Danh sách đen mã phiên đã đăng xuất

**Được:** bảng nhỏ — chỉ dòng đăng xuất trong 12 giờ gần nhất; đăng xuất đúng một máy; không ghi gì lúc đăng nhập.

**Mất:** vẫn bảng, bộ dọn, một lần đọc mỗi request như B, mà không xem được phiên nào đang mở.

**Vì sao loại:** nếu phải trả giá một bảng thì B cho nhiều hơn với cùng giá.

### Phương án E — Hạ trần tuyệt đối, ví dụ từ 12 xuống 2 giờ

**Được:** thu hẹp cửa sổ của mọi bản sao, kể cả phiên không ai đăng xuất. **Mất:** người dùng đăng nhập lại nhiều lần trong ngày; không giải được đăng xuất tức thì hay buộc đăng xuất. **Vì sao loại:** không đạt yêu cầu. Đổi trần là quyết định bảo mật riêng của người dùng, không gói vào đây.

### Phương án F — Xoay stamp bằng `ExecuteUpdate` riêng cột `security_stamp`

**Được:** đăng xuất không làm 409 một lượt sửa tài khoản đang mở; `updated_at` không phản ánh lần đăng xuất.

**Mất:** một lượt `UpdateAsync` của Identity chạy song song ghi đè stamp mới bằng stamp cũ — phiên đã đăng xuất sống lại trong im lặng.

**Vì sao loại:** đổi một phiền toái thấy được lấy một lỗ bảo mật không thấy được.

## Hệ quả

### Tích cực

- Bản sao cookie chết ngay khi người dùng bấm *Đăng xuất* — lỗ 12 giờ đóng cho mọi phiên có người đăng xuất.
- Quản trị đá được một người ra mà không phải khoá tài khoản.
- Không bảng, không script, không bộ dọn, không truy vấn mới mỗi request; dùng đúng cơ chế mà khoá, đặt lại mật khẩu, xoá đã dùng và đã có test.

### Tiêu cực — cái giá thật

| Cái giá | Nghĩa là |
| --- | --- |
| **Đăng xuất một máy đá mọi máy khác** | Người dùng hai máy, hay một tài khoản dùng chung, bị trả về màn đăng nhập ở máy kia ở request kế tiếp |
| **Đăng xuất là một lệnh ghi vào `core.app_user`** | Đổi `concurrency_stamp`, `updated_at`, `updated_by`: cột *cập nhật lúc* của tài khoản phản ánh lần đăng xuất; quản trị đang mở form sửa đúng người đó nhận 409 |
| **Đăng xuất có thể hỏng** | Hôm nay nó không bao giờ hỏng phía server. Database không ghi được thì cookie trình duyệt vẫn xoá nhưng bản sao còn sống, và người dùng thấy lỗi ở một thao tác họ nghĩ không thể lỗi |
| **`version` của dòng cũ sau buộc đăng xuất** | FE phải tải lại danh sách; một bản FE quên việc đó cho 409 ở lần Sửa kế tiếp trên dòng đó |
| **Không biết người dùng đang đăng nhập ở đâu, không đăng xuất từng máy** | Muốn có phải dựng phương án B |
| **Phiên không ai đăng xuất vẫn sống tới 12 giờ** | Bản sao cookie của người chỉ đóng trình duyệt vẫn dùng được nếu được gọi đều; ADR này không chạm trần |
| **Trong đơn vị, không ai buộc đăng xuất được tài khoản mang cờ** | Theo luật 4. Quản trị đơn vị bị chiếm thì chỉ tài khoản vận hành trong chế độ làm việc (ADR-0159 quyết định 19), hay chính chủ đổi mật khẩu, đá được nó. **Tài khoản vận hành bị chiếm thì không ai trong giao diện đá được nó** — chỉ lệnh `core reset-operator-password` chạy tay trên máy chủ ([`../database/script-runbook.md`](../database/script-runbook.md) §8): mật khẩu mới đổi stamp |
| **Đường tra người gọi ở đăng xuất phải theo đơn vị gốc** | Một chỗ nữa phải nhớ điều ADR-0159 đặt ra; quên thì hỏng theo chiều mở |

## Sáu câu hỏi

| # | Câu | Trả lời | Chắc chắn? |
| --- | --- | --- | --- |
| 1 | Vấn đề thật, đã đo chưa | Đọc mã: đăng xuất không ghi gì phía server (bảng hiện trạng); bản sao cookie qua được phép kiểm cho tới trần. Không có sự cố thật nào được ghi; người dùng chọn đóng lỗ trước | Có, bằng đọc mã; chưa tái hiện bằng một bản sao cookie thật |
| 2 | Phương án đơn giản hơn | A (không làm gì) — không đạt yêu cầu. E (hạ trần) — đơn giản bằng, không đạt yêu cầu | Có |
| 3 | Chi phí vận hành thêm | Không hạ tầng, không bảng. Một lệnh ghi mỗi lần đăng xuất. Tài khoản vận hành bị chiếm thì đá ra bằng lệnh khôi phục mật khẩu đã có ở runbook §8 | Có |
| 4 | Ai bảo trì | `backend-expert` trong vùng Core (`IIdentityService`, handler, controller), `core-reviewer` canh; `frontend-expert` thao tác trên màn Người dùng | Có |
| 5 | Rút lui nếu sai | Mục dưới | Có |
| 6 | Buộc Core biết nghiệp vụ không | Không — phiên và đăng xuất là thành phần Core mọi sản phẩm cần ([`../kien-truc-core-module.md`](../kien-truc-core-module.md) §4.1 hàng đầu); không tên vai trò, không tên module | Có |

## Dấu hiệu quyết định này bắt đầu sai

- Người dùng phàn nàn bị đăng xuất ở máy này vì bấm *Đăng xuất* ở máy kia — lựa chọn *đăng xuất mọi máy* không còn hợp cách họ làm việc; tới lúc phương án B.
- Có yêu cầu *xem tôi đang đăng nhập ở đâu* hay *đăng xuất máy khác* — phương án B.
- 409 trên form sửa người dùng xuất hiện đủ thường để người dùng hỏi — tần suất đăng xuất đè lên lượt sửa cao hơn dự tính.
- Có người đề nghị *xoay stamp bằng SQL cho nhanh* trong mã ứng dụng — đó là phương án F.
- Có người thêm cache cho phép kiểm phiên mà phép xoay không xoá mục cache.

## Rút lui nếu sai

1. **Sang bảng phiên (dấu hiệu 1–2):** ADR mới sửa một phần ADR này. Thêm bảng, claim mã phiên, phép kiểm. `LogoutCommand` đổi từ xoay stamp sang thu hồi một dòng; buộc đăng xuất giữ xoay stamp (hoặc thu hồi mọi dòng). Phiên đang lưu hành không mang claim mã phiên thì bị từ chối một lần lúc chuyển — người dùng đăng nhập lại; không dữ liệu nào mất.
2. **Quay về chỉ xoá cookie:** gỡ lời gọi `RevokeSessionsAsync` khỏi handler đăng xuất. Không dữ liệu nào cần dọn — stamp đã xoay chỉ làm phiên cũ hết hiệu lực, đúng điều đã xảy ra.
3. **Gỡ buộc đăng xuất:** gỡ endpoint và thao tác ở FE. Dòng nhật ký `core.user.session_revoke` đã ghi giữ nguyên — bảng chỉ ghi thêm; nhãn dịch của mã giữ để dòng cũ còn đọc được.

## Lô thi công, theo thứ tự

1. **Tài liệu — `architect`:** [`../contracts/auth.md`](../contracts/auth.md) §4 (hành vi, bỏ đoạn *Giới hạn*, mã lỗi), §6 (dòng *muốn chấm dứt mọi phiên*); [`../contracts/users.md`](../contracts/users.md) mục mới cho `revoke-sessions`; [`../luong/D6-dang-xuat.md`](../luong/D6-dang-xuat.md) bước 2, §6; [`../quy-uoc/be-api-controller.md`](../quy-uoc/be-api-controller.md) §7.4 bảng thao tác → phiên; [`../wiki-core/be/02-identity-auth.md`](../wiki-core/be/02-identity-auth.md) §5 hàng đăng xuất, §7; [`../database/script-runbook.md`](../database/script-runbook.md) §8 — lệnh khôi phục mật khẩu là đường đá tài khoản vận hành; luật sinh ra vào [`../RULES-BE.md`](../RULES-BE.md).
2. **Thiết kế — `design-expert`:** thao tác *Buộc đăng xuất* và hộp xác nhận trên màn Người dùng.
3. **BE — `backend-expert`:** quyết định 1–3; test ở mục dưới.
4. **FE — `frontend-expert`:** thao tác trên dòng, tải lại danh sách sau thao tác, khoá dịch; luồng đăng xuất của FE không đổi.

### Luật sinh ra — vào `RULES-BE.md` ở lô tài liệu

| Luật | Ép bằng (dự kiến) |
| --- | --- |
| Mọi phép làm phiên hết hiệu lực theo tài khoản đi qua `UpdateSecurityStampAsync` — đổi cả `concurrency_stamp` | Integration test: một lượt `UpdateAsync` đọc trước khi đăng xuất, lưu sau đó, phải nhận xung đột và stamp sau cùng là stamp mới |
| Đăng xuất luôn xoá cookie của trình duyệt đang gọi, kể cả khi lệnh xoay hỏng | Integration test với lệnh xoay bị ép hỏng |
| Cookie cũ sau đăng xuất và sau buộc đăng xuất trả 401 | Integration test: giữ bản sao cookie, đăng xuất, gửi lại bản sao |
| Đăng xuất của tài khoản vận hành đang làm việc trong một đơn vị xoay stamp ở đơn vị gốc | Integration test, đi cùng lô 3 của ADR-0159 |

## Liên quan

- [ADR-0004](0004-giu-aspnet-identity.md) · [ADR-0014](0014-mot-instance-key-ring-postgres.md) · [ADR-0026](0026-ranh-gioi-identity-va-cookie.md) · [ADR-0033](0033-luong-dang-nhap-outcome-va-claim.md) · [ADR-0060](0060-cleaner-tu-khai-nguong-luu-giu.md) · [ADR-0085](0085-khoa-tai-khoan-mang-co-bypass-luon-bi-chan.md) · [ADR-0159](0159-quyen-theo-man-hinh-va-thao-tac-tren-danh-muc-co-san-trang-chi-tiet-vai-tro-thay-ma-tran-form-nguoi-dung-mang-vai-tro-van-hanh-toan-quyen-moi-don-vi.md) · [ADR-0161](0161-man-nhat-ky-hoat-dong-chi-doc-khoang-thoi-gian-bat-buoc-loc-don-vi-tuong-minh-them-ghi-sua-nguoi-dung-va-bo-co.md)
- [`../contracts/auth.md`](../contracts/auth.md) §4, §6 · [`../contracts/users.md`](../contracts/users.md) §2, §8 · [`../luong/D6-dang-xuat.md`](../luong/D6-dang-xuat.md) · [`../wiki-core/be/02-identity-auth.md`](../wiki-core/be/02-identity-auth.md) §1.5, §5, §7 · [`../quy-uoc/be-api-controller.md`](../quy-uoc/be-api-controller.md) §7.4
