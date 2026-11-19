---
kind: luat
scope: core
verified: chua-doi-chieu
---

# `P2` — Gán vai trò cho một người dùng

> 🚧 **ĐÃ CHỐT — ĐANG THI CÔNG** ([ADR-0159](../adr/0159-quyen-theo-man-hinh-va-thao-tac-tren-danh-muc-co-san-trang-chi-tiet-vai-tro-thay-ma-tran-form-nguoi-dung-mang-vai-tro-van-hanh-toan-quyen-moi-don-vi.md)).
>
> | Có thật hôm nay | Sẽ thành |
> | --- | --- |
> | Hộp *Gán vai trò* riêng, endpoint `PUT /api/v1/core/users/{id}/roles`, khoá `core.user.role.assign`; neo ở mục *Đối chiếu với `src/`* cuối tệp, đối chiếu 2026-10-06 | §1–§6 dưới: ô vai trò trong form Sửa người dùng, `PUT /api/v1/core/users/{id}`, khoá `core.user.assign-role` |

> Luồng chịu **các luật bảo vệ tài khoản quản trị** — đọc [`../contracts/users.md`](../contracts/users.md) §2 trước.

---

## 1. Ai bắt đầu, ở đâu

Quản trị đơn vị, từ form **Sửa người dùng** — ô chọn nhiều vai trò, cùng form với email và họ tên. Gán vai trò lúc tạo tài khoản: luồng `N1`.

## 2. Điều kiện trước

| Cần có | Ghi chú |
| --- | --- |
| Quyền `core.user.update` | Mở và lưu form Sửa |
| Quyền `core.user.assign-role` | **Khoá riêng.** Thiếu nó thì ô vai trò **chỉ đọc**, không bị ẩn; FE gửi lại đúng tập hiện tại |
| Vai trò đã tồn tại và đã có quyền | Luồng `P1`. Gán một vai trò rỗng là gán một cái tên |
| Người dùng thuộc **cùng đơn vị** | |

## 3. Các bước

| # | Ai làm | Hệ thống làm gì | Chi tiết ở |
| --- | --- | --- | --- |
| 1 | Quản trị | Mở form Sửa: thông tin và tập vai trò hiện có, kèm `version` của tài khoản | [`../contracts/users.md`](../contracts/users.md) §4 |
| 2 | Quản trị | `PUT /api/v1/core/users/{id}` với email, họ tên, **toàn bộ** tập vai trò mong muốn — ít nhất một với tài khoản không mang cờ —, kèm `version` | cùng trên §6 |
| 3 | BE | Chặn `roleIds` trùng, tìm người dùng trong đơn vị, rồi **so `version`** — lệch thì dừng ở đây, **trước** mọi luật bảo vệ | [`../contracts/users.md`](../contracts/users.md) §7 *Thứ tự lỗi* |
| 4 | BE | Tập vai trò khác tập hiện tại thì đòi `core.user.assign-role`; kiểm vai trò được thêm có tồn tại, rồi luật 1, luật 2 trên cả phần thêm lẫn phần gỡ — **trước khi** chạm tầng ghi | [`../contracts/users.md`](../contracts/users.md) §2, §6 |
| 5 | BE | So-và-đổi token của tài khoản — chốt cuối —, ghi thông tin, thay thế tập vai trò, không cộng dồn; nhật ký `core.user.update` và, khi vai trò đổi, `core.user.role_assign` | [`../contracts/users.md`](../contracts/users.md) §7 |

### Vì sao gửi toàn bộ tập, không gửi "thêm/bớt"

Gửi thêm–bớt thì hai người sửa cùng lúc chồng lên nhau theo cách không ai đoán được. Gửi cả tập **kèm `version`** thì lượt ghi dựa trên bản chụp cũ nhận 409 thay vì âm thầm gỡ vai trò người kia vừa cấp ([ADR-0082](../adr/0082-gan-vai-tro-dung-token-cua-tai-khoan.md)).

`roleIds` bắt buộc: form quên gửi vai trò nhận 400, không thành lệnh gỡ. `roleIds` trùng lặp là lỗi, không "tự lọc trùng" — mảng có khoá trùng là dấu hiệu FE dựng sai.

## 4. Hỏng ở đâu — và người dùng thấy gì

> 📖 Loại lỗi và HTTP status của từng mã: [`../contracts/users.md`](../contracts/users.md) §6 và §2. Bảng dưới chỉ giữ `code`.

| Ca | Mã lỗi | Người dùng thấy |
| --- | --- | --- |
| Đổi tập vai trò mà thiếu `core.user.assign-role` | `CORE.AUTH.FORBIDDEN` | Không xảy ra qua form đúng — ô chỉ đọc. Xảy ra thì là FE gửi sai tập |
| `roleIds` rỗng với tài khoản không mang cờ | `CORE.VALIDATION.FAILED` — `RoleIds` mã `CORE.VALIDATION.REQUIRED` | Lỗi tại ô vai trò |
| `roleIds` có phần tử trùng | `CORE.USER.DUPLICATE_ROLE_ENTRY` | Lỗi rõ, không tự dọn hộ |
| Người dùng không có, hoặc thuộc đơn vị khác | `CORE.USER.NOT_FOUND` | Bộ lọc đơn vị làm người dùng của đơn vị khác **không tồn tại** |
| Người khác vừa ghi tài khoản này | `CORE.CONCURRENCY.CONFLICT` | Cảnh báo xung đột, tải lại; không gì bị ghi. Đứng trước mọi mã bên dưới |
| Vai trò không thuộc đơn vị này | `CORE.USER.ROLE_NOT_FOUND` | Vai trò của đơn vị khác **không tồn tại** với người gọi |
| Gán **hoặc gỡ** một vai trò cấp quyền mà người gọi không có | `CORE.USER.ROLE_ESCALATION_FORBIDDEN` | Luật 1 — áp cả chiều thêm lẫn chiều gỡ |
| Tự gỡ vai trò hệ thống của chính mình | `CORE.USER.SELF_SYSTEM_ROLE_REMOVAL_FORBIDDEN` | Luật 2 |
| Gán vai trò rỗng quyền | không có mã lỗi | 🛑 Người dùng đăng nhập được, bấm gì cũng bị từ chối. Cùng triệu chứng với `P1` khi vai trò chưa tick gì |

## 5. Quan hệ với đơn vị

**Thuộc đơn vị.** Cả người dùng lẫn vai trò đều mang `tenant_id`, và bước 3–4 kiểm **cả hai cùng thuộc đơn vị của người đang thao tác**.

Kiểm một vế là chưa đủ: quản trị đơn vị A tra đúng người dùng của đơn vị mình nhưng truyền định danh một vai trò của đơn vị B thì tạo ra một dòng gán **xuyên đơn vị** — và dòng đó không vi phạm khoá ngoại nào.

## 6. Câu chưa trả lời được

Không còn câu riêng của luồng này. Tài khoản mang `has_permission_bypass` được không vai trò nào; gán vai trò cho nó BE không chặn ([`../contracts/users.md`](../contracts/users.md) §7).

---

## Đối chiếu với `src/`

Neo **có thật hôm nay** — hộp gán vai trò riêng, trước lô thi công ADR-0159; đối chiếu 2026-10-06. Đường dẫn BE tính từ `src/BE/Core/`, FE từ `src/FE/src/app/platform/quan-tri/nguoi-dung/`. Lô thi công thay bảng này bằng neo của §3.

| Bước, ca | Neo bằng chuỗi |
| --- | --- |
| Bước 2 — route, khoá quyền riêng | `CoreAndSkill.Core.Web/Controllers/UsersController.cs`: `[HttpPut("{id:guid}/roles")]`, `[RequirePermission(CorePermissions.UserRoleAssign)]` |
| Bước 3 — trùng, tìm người dùng, so `version` trước mọi luật | `CoreAndSkill.Core.Application/Users/AssignUserRolesCommandHandler.cs`, theo thứ tự: `UserRoleAssignmentRules.EnsureNoDuplicateRoleIds(command.RoleIds)`, `return Result.Failure(UserErrors.NotFound);`, `if (command.Version is null \|\| !string.Equals(command.Version, target.Version, StringComparison.Ordinal))` |
| Bước 4 — vai trò tồn tại, Luật 1 cả hai chiều, Luật 2 | cùng tệp: `UserErrors.RoleNotFound`, `escalation.Check(roleId)` trong vòng `added`, `escalation.Check(role.Id)` và `UserPrivilegeGuard.EnsureNotRemovingOwnSystemRole` trong vòng `removed` |
| Bước 5 — so-và-đổi token, thay cả tập | `CoreAndSkill.Core.Infrastructure/Identity/UserAdminService.cs`, hàm `AssignRolesAsync`: `if (!await TryClaimAccountVersionAsync(userId, version, ct))`, `db.UserRoles.RemoveRange(rowsToRemove);`, `db.UserRoles.Add(new AppUserRole { UserId = userId, RoleId = roleId });` |
| Bước 5 — một dòng nhật ký | `CoreAndSkill.Core.Infrastructure/Persistence/Interceptors/AuditLogInterceptor.cs`: `AuditActionCodes.UserRoleAssign` trong vòng `foreach (var change in userRoleChanges)` |
| FE — gán từ màn chi tiết, gửi cả tập kèm `version` | `pages/chi-tiet/chi-tiet-nguoi-dung.page.html`: `<app-hop-gan-vai-tro`; `state/hop-chi-tiet-nguoi-dung.store.ts`: `.ganVaiTro(nd.id, { roleIds: [...tapDich], version: nd.version })` |
