---
kind: luat
scope: core
verified: chua-doi-chieu
---

# Contract card — Users (quản trị người dùng)

> 🚧 **ĐÃ CHỐT — ĐANG THI CÔNG** (đối chiếu 2026-09-20, **chỉ ở mức định tuyến**). Mọi card giữ
> `Status: DRAFT`: chưa endpoint nào được gọi thử ([`README.md`](README.md) §3).
>
> | Có thật hôm nay | Sẽ thành |
> | --- | --- |
> | `src/BE/Core/CoreAndSkill.Core.Web/Controllers/UsersController.cs` có action `GetList`, `GetById`, `Create`, `Update`, `AssignRoles`, `Lock`, `Unlock`, `ResetPassword` — khớp route §3–§9 | Gọi thử thật, thay ví dụ bằng response thật, rồi mới lật `Status:` |
> | Luật 1–5 bảo vệ tài khoản quản trị ở §2 là **luật đối chiếu được**, và **chưa ai đối chiếu** — nhãn cũ từng miễn trừ chúng khỏi tầm chấm | Một lượt soi năm luật đó vào handler, trước khi khép pha |
> | Luật 6 ở §2, `DELETE` ở §10, `ids` của §12, hàng loạt ở §13 ([ADR-0154](../adr/0154-ngung-hoat-dong-la-khoa-do-quan-tri-xoa-nguoi-dung-la-xoa-mem-giu-ten-dang-nhap-mo-hang-loat-man-nguoi-dung.md)) — mã về, đối chiếu 2026-11-17 **chỉ ở mức route, mã lỗi và test**: `src/BE/Core/CoreAndSkill.Core.Web/Controllers/UsersController.cs` có chuỗi `[HttpDelete("{id:guid}")]`, `[HttpPost("bulk-lock")]`, `[HttpPost("bulk-unlock")]`, `[HttpPost("bulk-delete")]`; luật 6 ở `src/BE/Core/CoreAndSkill.Core.Application/Users/UserPrivilegeGuard.cs`, hàm `EnsureCanDeleteAsync(`; xoá mềm ở `src/BE/Core/CoreAndSkill.Core.Infrastructure/Identity/UserAdminService.cs`, hàm `DeleteAsync(`; `ids` ở `src/BE/Core/CoreAndSkill.Core.Application/Users/ExportUsersCommand.cs`, chuỗi `IReadOnlyList<Guid>? Ids = null`. Cột `is_deleted` của `core.app_user`: migration `20261117045213_ThemCotIsDeletedAppUser`, script `database/scripts/core/0011__core__add-app-user-is-deleted.sql` — **chưa áp lên database ngoài container test**. Test xanh (`dotnet test` 2026-11-17, máy Windows, Docker `postgres:18` cho nhóm `RequiresDocker`): `UserPrivilegeGuardTests` (ca `EnsureCanDeleteAsync_`), `DeleteUserCommandHandlerTests`, `BulkUsersCommandTests`, `ExportUsersByIdsTests`, `B4ExportEndpointTests` (ca `ids`), `UserDeleteDatabaseTests`, `UsersBulkEndpointDatabaseTests`, `ExportUsersDatabaseTests` (ca `ExportByIds_`) | Người dùng chạy script `0011`, `0012`; gọi thử thật trên bản cài; lớp `RequiresDocker` xanh trên CI — CI chưa chạy với bản này |
> | Luật 4 **đã khớp** (đối chiếu 2026-09-24, [ADR-0085](../adr/0085-khoa-tai-khoan-mang-co-bypass-luon-bi-chan.md)): `src/BE/Core/CoreAndSkill.Core.Application/Users/UserPrivilegeGuard.cs` hàm `EnsureCanLockAsync(` chặn trước khi xét vai trò khi đích mang một trong hai cờ (chú thích `Đích mang cờ bypass HOẶC là tài khoản vận hành hệ thống: luôn chặn`), rồi tính `callerCountsAsSystemRoleHolder` có `HasPermissionBypassAsync(callerId, ct)`; `LockUserCommandHandler.cs` cùng thư mục gọi `EnsureNotLockingSelf(` trước. Các ca `EnsureCanLockAsync_` trong `UserPrivilegeGuardTests` xanh (`dotnet test`, 2026-09-24) | — |
> | §5 tên dành riêng **đã khớp** (đối chiếu 2026-09-25, [ADR-0090](../adr/0090-ten-dang-nhap-system-la-ten-danh-rieng-chan-o-duong-tao.md)): `src/BE/Core/CoreAndSkill.Core.Application/Users/CreateUserCommandValidator.cs` gọi `.NotReservedUserName()`; `CreateUserReservedUserNameEndpointTests` xanh (`dotnet test`, 2026-09-25, host không database) | — |
> | §5, §6 ghi đồng thời ([ADR-0089](../adr/0089-trung-unique-khi-ghi-dong-thoi-dich-o-kho-identity.md)) — đối chiếu 2026-09-25: `src/BE/Core/CoreAndSkill.Core.Infrastructure/Identity/AppUserStore.cs` bắt `DbUpdateException` qua `AppUserUniqueIndexes.Translate(`; `AppUserUniqueViolationTests` và `AppUserUniqueIndexesTests` xanh (`dotnet test`, 2026-09-25, không Docker); `AppUserUniqueViolationDatabaseTests` (PostgreSQL thật) xanh: `dotnet test` 2026-11-03 ở máy Windows, Docker `postgres:18` | Lớp đó xanh trên CI — CI chưa chạy với bản này |
> | §5 `DUPLICATE_ROLE_ENTRY` **đã khớp** (đối chiếu 2026-09-24): `src/BE/Core/CoreAndSkill.Core.Application/Users/CreateUserCommandHandler.cs` gọi `UserRoleAssignmentRules.EnsureNoDuplicateRoleIds(command.RoleIds)` trước mọi phép kiểm khác, không còn `Distinct()`; `CreateUserCommandHandlerTests` xanh (`dotnet test`, 2026-09-24) | — |
> | §3 `searchText` không phân biệt dấu — đối chiếu 2026-10-06, **chỉ điểm này**: `src/BE/Core/CoreAndSkill.Core.Infrastructure/Users/UserQueryService.cs` đưa cả ba cột và mẫu qua `EF.Functions.Unaccent(` — chuỗi `EF.Functions.ILike(EF.Functions.Unaccent(u.FullName), EF.Functions.Unaccent(pattern)`. `ViVnCollationAndUnaccentTests` xanh (`dotnet test`, 2026-10-06, không database — chỉ kiểm câu SQL sinh ra) | Script `0009` áp lên database ngoài container test — **chưa ai áp**; kết quả tìm không dấu trên PostgreSQL thật chưa đo |
> | Thân request/response và bảng lỗi của bảy card: **chưa ai đối chiếu** | Đối chiếu từng card rồi mới lật `verified:` |
> | `PUT /users/{id}/roles` riêng — `UsersController.cs`, chuỗi `[HttpPut("{id:guid}/roles")]`; `PUT /users/{id}` không vai trò — `src/BE/Core/CoreAndSkill.Core.Application/Users/UpdateUserCommand.cs`, chuỗi `record UpdateUserCommand(Guid Id, string Email, string FullName, string? Version)`; `roleIds` của §5 tuỳ chọn; khoá `core.user.write`, `core.user.role.assign` | [ADR-0159](../adr/0159-quyen-theo-man-hinh-va-thao-tac-tren-danh-muc-co-san-trang-chi-tiet-vai-tro-thay-ma-tran-form-nguoi-dung-mang-vai-tro-van-hanh-toan-quyen-moi-don-vi.md): `roleIds` bắt buộc ở §5, §6; endpoint gán vai trò riêng gỡ, §7 chỉ còn luật chung của tập vai trò; khoá `core.user.create`, `core.user.update`, `core.user.assign-role`; ngoại lệ của tài khoản vận hành ở luật 4–6 |
> | §7 `version` và nhật ký `core.user.role_assign` — đối chiếu 2026-09-24, **chỉ hai điểm**: `src/BE/Core/CoreAndSkill.Core.Application/Users/AssignUserRolesCommand.cs` mang `string? Version`; `src/BE/Core/CoreAndSkill.Core.Infrastructure/Persistence/Interceptors/AuditLogInterceptor.cs` gọi `CollectUserRoleChangesAsync(` rồi ghi `AuditActionCodes.UserRoleAssign` cho từng thay đổi; mục *Thứ tự lỗi* (đối chiếu 2026-09-24): `src/BE/Core/CoreAndSkill.Core.Application/Users/AssignUserRolesCommandHandler.cs` trả `Result.Failure(CommonErrors.ConcurrencyConflict)` sau `UserErrors.NotFound`, trước `UserErrors.RoleNotFound`. **Chưa đối chiếu:** hai test của S21 | Đối chiếu nốt phần còn lại theo ADR-0083 |
> | §7 ràng buộc 2–3 (phép so-và-đổi token) **đã khớp**, đối chiếu 2026-09-25: `src/BE/Core/CoreAndSkill.Core.Infrastructure/Identity/UserAdminService.cs` — `AssignRolesAsync` gọi `TryClaimAccountVersionAsync(` trước mọi lần đọc hay ghi `db.UserRoles`, kể cả khi tập vai trò không đổi; hàm đó là **một** câu `ExecuteUpdateAsync` lọc `u.ConcurrencyStamp == version` và đặt stamp mới. Thời hạn chờ khoá cũng đã khớp: trong chính hàm đó, `await LockTimeout.SetForCurrentTransactionAsync(db, ct);` đứng trước `ExecuteUpdateAsync` | Chưa test nào chứng minh thời hạn chờ trên PostgreSQL thật (cần Docker) |
> | §14 — có mã, **test chưa chạy** (đối chiếu 2026-11-18): `src/BE/Core/CoreAndSkill.Core.Web/Controllers/UsersController.cs`, chuỗi `[HttpPost("{id:guid}/revoke-sessions")]`; handler `src/BE/Core/CoreAndSkill.Core.Application/Users/RevokeUserSessionsCommandHandler.cs`. Dòng `core.user.update` của §6 — `src/BE/Core/CoreAndSkill.Core.Infrastructure/Persistence/Interceptors/AuditLogInterceptor.cs`, chuỗi `(nameof(AppUser.PhoneNumber), "phoneNumber")`. Test: `SessionRevocationDatabaseTests`, `RevokeUserSessionsCommandHandlerTests` | Test xanh; gọi thử thật |
> | §8 *Thứ tự kiểm ở `lock`* — đối chiếu 2026-10-06 bằng đọc code, không chạy test: `src/BE/Core/CoreAndSkill.Core.Application/Users/LockUserCommandHandler.cs` gọi `EnsureNotLockingSelf(` rồi `EnsureCanLockAsync(` trước `userAdmin.LockAsync(`; phép tra đích (`FindByIdAsync(`) và phép so `version` (`VersionMatches(`) nằm trong `SetLockoutAsync(` ở `src/BE/Core/CoreAndSkill.Core.Infrastructure/Identity/UserAdminService.cs` | — |
>
> Envelope, `ErrorType` → HTTP, phân trang: [`README.md`](README.md). Cơ chế phiên và CSRF:
> [`auth.md`](auth.md). Cấu trúc bảng:
> [`../database/schema-core.md`](../database/schema-core.md) §4.

---

## 1. Quyền dùng trong file này

> 📖 **Danh mục khoá phân quyền — tập đầy đủ kèm ý nghĩa từng khoá: đọc
> [`../database/schema-core.md`](../database/schema-core.md) §5.2.** Card này chỉ nhắc **khoá
> của chính endpoint đang mô tả**, ở dòng `Quyền:` của từng mục ([`../OWNERSHIP.md`](../OWNERSHIP.md) §2).

**Các khoá dùng trong file này tách riêng chứ không gộp một khoá "quản trị người dùng" duy nhất.** Ba khoá cuối có sức
phá hoại khác hẳn việc sửa email, và tách chúng cho phép cấp một vai trò "trực hỗ trợ" chỉ đặt
lại được mật khẩu mà không sửa được vai trò của ai. Gộp lại thì mọi người sửa được email đều gán
được vai trò.

---

## 2. Luật bảo vệ tài khoản quản trị — đọc TRƯỚC các card

Các luật này ép ở **handler**, trước khi chạm tầng ghi, và nằm ở **đúng một chỗ** trong
`Core.Application`. Rải chúng ra từng handler là cách chắc chắn để một handler mới quên một luật.

> 🛑 **Không luật nào dựa trên TÊN vai trò.** Luật S1 cấm hằng số role trong Core
> ([`../adr/0005-permission-based.md`](../adr/0005-permission-based.md)). Các luật dưới đây dựa
> vào **tập quyền** của người gọi và vào cờ dữ liệu — `is_system` của vai trò
> ([`../database/schema-core.md`](../database/schema-core.md) §4.2), `has_permission_bypass` của
> tài khoản (§4.1 cùng file) — tất cả đều là dữ liệu, không phải chuỗi trong code.

### Luật 1 — Không leo thang đặc quyền

> **Người gọi chỉ được gán hoặc gỡ một vai trò R nếu bản thân họ đang có ĐỦ mọi quyền mà R cấp.**

`code`: `CORE.USER.ROLE_ESCALATION_FORBIDDEN` · `type`: `Forbidden` · HTTP **403**

Đây là bản tổng quát hoá của luật *"chỉ quản trị tối cao mới đụng được vai trò quản trị tối cao"*,
viết ra mà không cần biết tên vai trò nào. Áp cho **cả hai chiều**:

| Người gọi có | Vai trò đích cấp | Kết quả |
| --- | --- | --- |
| `{user.read, user.update}` | `{user.read}` | ✔ cho qua |
| `{user.read, user.update}` | `{user.read, role.grant}` | **403** khi **gán** — tự cấp cho người khác quyền mình không có |
| `{user.read, user.update}` | `{user.read, role.grant}` | **403** khi **gỡ** — tác động vào một vai trò mình không hiểu hết hệ quả |

**Vì sao chặn cả chiều gỡ.** Nếu chỉ chặn chiều gán, một người có `core.user.assign-role` gỡ được
vai trò quản trị của tất cả mọi người và làm hệ thống mất người quản trị — thao tác phá hoại
không cần leo thang gì cả.

### Luật 2 — Không tự gỡ vai trò hệ thống của chính mình

> **Không ai được gỡ khỏi CHÍNH MÌNH một vai trò có `is_system = true`** — kể cả khi họ có đủ
> quyền theo luật 1.

`code`: `CORE.USER.SELF_SYSTEM_ROLE_REMOVAL_FORBIDDEN` · `type`: `BusinessRule` · HTTP **422**

Đây là ca **luật 1 cho qua**: người gọi có đủ mọi quyền của vai trò đó (họ đang mang nó), nên
không có gì bất thường. Không có luật 2, một thao tác vô ý làm mất quyền quản trị mà **không có
lỗi nào bật ra** — im lặng, và đường sửa duy nhất còn lại là `UPDATE` bằng SQL tay.

Muốn gỡ thật thì nhờ một người khác cũng mang vai trò đó thực hiện.

### Luật 3 — Không tự khoá tài khoản của chính mình

Áp cho **mọi** người dùng, không riêng quản trị.

`code`: `CORE.USER.CANNOT_LOCK_SELF` · `type`: `BusinessRule` · HTTP **422**

> **422 chứ không 403.** Người gọi **có** quyền `core.user.lock` — thứ bị từ chối là *thao tác
> này trên bản ghi này*, không phải quyền. Đó đúng ô "vi phạm quy tắc nghiệp vụ" của bảng phân
> loại ở [`../quy-uoc/be-cqrs-handler.md`](../quy-uoc/be-cqrs-handler.md) §3.2, và catalog ở §7.1
> của file đó khai mã này là `ErrorType.BusinessRule`. Trả 403 làm FE hiện *"bạn không có
> quyền"* cho một người đang có quyền, và đẩy họ sang màn xin quyền không giải quyết được gì.

Muốn kết thúc phiên làm việc thì đăng xuất. Tự khoá là thao tác không có ca dùng hợp lệ nào và
có một hậu quả không tự sửa được.

### Luật 4 — Khoá tài khoản quản trị: đích giữ vai trò hệ thống thì người gọi phải ngang hàng; đích mang cờ đặc quyền thì không ai trong đơn vị khoá được

`code`: `CORE.USER.SYSTEM_ROLE_LOCK_FORBIDDEN` · `type`: `Forbidden` · HTTP **403**

Không có luật này, một người chỉ có `core.user.lock` khoá được toàn bộ quản trị viên và chiếm
quyền điều hành hệ thống bằng đúng một quyền.

**Đích là tài khoản vận hành hệ thống (`is_system_operator`) thì luôn chặn**, cùng mã, bất kể người gọi
mang vai trò gì. Tài khoản đó không giữ vai trò `is_system` nào, nên thiếu vế này thì luật 4 cho qua.

**Đích mang `has_permission_bypass` thì luôn chặn**, cùng mã, bất kể người gọi là ai — kể cả người gọi
cũng mang cờ đó, vì một đơn vị có thể có nhiều tài khoản mang cờ ([`tenants.md`](tenants.md) §6). Vì sao cần
vế này: tài khoản quản trị mặc định của đơn vị mang cờ mà không giữ vai trò nào ([`tenants.md`](tenants.md) §2),
nên thiếu vế này thì người chỉ có `core.user.lock` khoá được nó — và khôi phục ở [`tenants.md`](tenants.md) §4
không gỡ khoá. Cùng khuôn vế 2 của luật 5: tài khoản mang cờ chỉ quản lý được từ khu hệ thống.

**Ngoại lệ duy nhất của vế cờ — tài khoản vận hành đang làm việc trong đơn vị của đích** ([`tenants.md`](tenants.md) §7): vế *đích mang `has_permission_bypass`* không chặn nó ở luật 4, 5, 6 — *vị trí mạnh nhất*, cách hiểu của phiên chính về lời người dùng ([ADR-0159](../adr/0159-quyen-theo-man-hinh-va-thao-tac-tren-danh-muc-co-san-trang-chi-tiet-vai-tro-thay-ma-tran-form-nguoi-dung-mang-vai-tro-van-hanh-toan-quyen-moi-don-vi.md) quyết định 19). Mọi người gọi khác, kể cả quản trị đơn vị mang cờ, vẫn bị chặn. Vế *chính mình* không áp vì tài khoản vận hành không thuộc đơn vị đó.

**Người gọi mang `has_permission_bypass` được tính như mang vai trò hệ thống** khi xét luật 4. Tập quyền hiệu
lực của người đó là toàn bộ danh mục ([`auth.md`](auth.md) §3); thiếu câu này thì quản trị mặc định của đơn vị
không khoá được một tài khoản giữ vai trò `is_system` nào.

**Luật 3 xét trước luật 4:** đích là chính người gọi thì trả mã của luật 3, kể cả khi người gọi mang cờ.

Lý do và phương án đã loại của hai vế `has_permission_bypass`:
[ADR-0085](../adr/0085-khoa-tai-khoan-mang-co-bypass-luon-bi-chan.md).

### Luật 5 — Đặt lại mật khẩu hộ: không nhắm vào tài khoản "cao hơn" người gọi, không nhắm vào chính mình

Áp cho `POST /api/v1/core/users/{id}/reset-password` (§9).

| Tài khoản đích | `code` | `type` | HTTP |
| --- | --- | --- | ---: |
| Tập quyền hiệu lực của đích **vượt** tập quyền của người gọi | `CORE.USER.RESET_PASSWORD_TARGET_FORBIDDEN` | `Forbidden` | **403** |
| Đích mang `has_permission_bypass` | `CORE.USER.RESET_PASSWORD_TARGET_FORBIDDEN` | `Forbidden` | **403** |
| Đích là tài khoản vận hành hệ thống (`is_system_operator`) | `CORE.USER.RESET_PASSWORD_TARGET_FORBIDDEN` | `Forbidden` | **403** |
| Đích là **chính** người gọi | `CORE.USER.CANNOT_RESET_OWN_PASSWORD` | `BusinessRule` | **422** |

Đặt được mật khẩu của một người là nắm được tài khoản đó. Nếu tài khoản đó có quyền mà người gọi
không có, đó là leo thang đặc quyền — cùng lý do với luật 1, chỉ khác đường đi.

Vế thứ hai và vế thứ ba không chặn tài khoản vận hành đang làm việc trong đơn vị của đích — ngoại lệ ở luật 4.

**Vì sao cần vế thứ hai.** Tài khoản mang `has_permission_bypass` có tập quyền hiệu lực là **toàn
bộ** danh mục ([`auth.md`](auth.md) §3), nên vế đầu đã chặn mọi người gọi — trừ một người gọi cũng
mang cờ đó. Vế thứ hai chặn nốt ca ấy. Tài khoản mang cờ chỉ được khôi phục từ khu hệ thống
([`tenants.md`](tenants.md) §4).

**Vì sao cần vế thứ ba.** Cờ vận hành không phải một quyền trong ma trận, nên tập quyền hiệu lực của tài
khoản vận hành **rỗng** — vế đầu cho mọi người gọi qua. Tài khoản đó chỉ được khôi phục bằng lệnh chạy tay
([`tenants.md`](tenants.md) §4 "Ghi chú").

**Ba vế dùng chung một mã, có chủ đích:** tách mã là cho người gọi biết tài khoản đích mang cờ nào.

**Tự đặt lại cho chính mình là 422.** Endpoint này không đòi mật khẩu hiện tại; đổi mật khẩu của
chính mình đi đường [`auth.md`](auth.md) §6.

### Luật 6 — Xoá tài khoản: không xoá chính mình, không xoá tài khoản "cao hơn" người gọi hay mang cờ

Mã về — trạng thái ở bảng đầu tệp; quyết định: [ADR-0154](../adr/0154-ngung-hoat-dong-la-khoa-do-quan-tri-xoa-nguoi-dung-la-xoa-mem-giu-ten-dang-nhap-mo-hang-loat-man-nguoi-dung.md) quyết định 5.

Áp cho `DELETE /api/v1/core/users/{id}` (§10) và từng mục của `bulk-delete` (§13).

| Tài khoản đích | `code` | `type` | HTTP |
| --- | --- | --- | ---: |
| Đích là **chính** người gọi | `CORE.USER.CANNOT_DELETE_SELF` | `BusinessRule` | **422** |
| Đích mang `has_permission_bypass` | `CORE.USER.DELETE_TARGET_FORBIDDEN` | `Forbidden` | **403** |
| Đích là tài khoản vận hành hệ thống (`is_system_operator`) | `CORE.USER.DELETE_TARGET_FORBIDDEN` | `Forbidden` | **403** |
| Tập quyền hiệu lực của đích **vượt** tập quyền của người gọi | `CORE.USER.DELETE_TARGET_FORBIDDEN` | `Forbidden` | **403** |

Hai vế cờ không chặn tài khoản vận hành đang làm việc trong đơn vị của đích — ngoại lệ ở luật 4.

**Vì sao vế *vượt quyền*.** Xoá gỡ mọi vai trò của đích (§10), nên đây chính là luật 1 chiều gỡ, áp cho cả tập
vai trò đích đang mang — gom thành một phép so tập quyền như vế đầu của luật 5. **Hai vế cờ:** cùng lý do với luật 4,
5 — tài khoản mang cờ chỉ quản lý được từ khu hệ thống. Ba vế 403 dùng chung một mã vì cùng lý do với luật 5.

**Vế chính mình xét trước**, kể cả khi người gọi mang cờ. Luật 6 chạy ở `UserPrivilegeGuard` cùng năm luật kia,
**trước** phép tra đích — cùng thứ tự với luật 3, 4 ở `lock` (§8).

### Hai loại lỗi — ranh giới nằm ở "người gọi có thiếu tư cách không"

Các mã trên không cùng một loại, và chọn sai loại làm FE hiển thị sai hẳn câu:

| Luật | `type` | HTTP | Vì sao |
| --- | --- | ---: | --- |
| 1 — leo thang đặc quyền | `Forbidden` | 403 | Người gọi **thiếu** tập quyền mà vai trò đích cấp |
| 4 — khoá tài khoản quản trị | `Forbidden` | 403 | Người gọi **không mang** vai trò hệ thống, hoặc đích nằm ngoài tầm của mọi người trong đơn vị (cờ vận hành, cờ bypass) |
| 5 — đặt lại mật khẩu cho tài khoản "cao hơn" | `Forbidden` | 403 | Người gọi **thiếu** tập quyền mà tài khoản đích có |
| 6 — xoá tài khoản "cao hơn" hay mang cờ | `Forbidden` | 403 | Như luật 5 |
| 2 — tự gỡ vai trò hệ thống của mình | `BusinessRule` | 422 | Người gọi **có đủ** quyền; thứ bị chặn là thao tác nhắm vào chính mình |
| 3 — tự khoá chính mình | `BusinessRule` | 422 | Như trên |
| 5 — tự đặt lại mật khẩu của mình | `BusinessRule` | 422 | Như trên |
| 6 — tự xoá chính mình | `BusinessRule` | 422 | Như trên |

Phép thử một câu: **403 khi câu trả lời đúng là "bạn không đủ tư cách"; 422 khi câu trả lời
đúng là "việc này không làm được, kể cả với bạn".** Trả 403 cho luật 2 và 3 làm FE hiện *"bạn
không có quyền"* rồi mời người dùng đi xin quyền — cho một người đã có đủ quyền, nên không lời
xin nào giải quyết được gì. Phân loại gốc:
[`../quy-uoc/be-cqrs-handler.md`](../quy-uoc/be-cqrs-handler.md) §3.2; catalog: §7.1 của cùng file.

### Mở khoá — CỐ Ý không chặn gì

`POST /api/v1/core/users/{id}/unlock` **không áp luật nào**. Nó đi theo chiều **khôi phục** quyền
truy cập — chặn nó là chặn đúng đường sửa sai — và không cấp thêm gì cho người gọi.

Rủi ro đã cân nhắc và chấp nhận: ai đó mở khoá một tài khoản vừa bị khoá có chủ đích. Đó là hoàn
tác một thao tác quản trị, không phải chiếm quyền, và người khoá vẫn khoá lại được.

Đích mang `has_permission_bypass` cũng không chặn. Luật 4 cấm quản trị khoá nó, nên khoá trên nó đến từ
đăng nhập sai nhiều lần; mở khoá chỉ rút ngắn khoá đó, và đăng nhập sai tiếp thì bị khoá tự động lại. Chặn thì
khoá đó chỉ hết khi tới `lockout_end`: khu hệ thống không có lệnh mở khoá, và khôi phục ở
[`tenants.md`](tenants.md) §4 không gỡ khoá.

### Đã cân nhắc và LOẠI — luật "không được hạ/khoá người quản trị CUỐI CÙNG"

Nghe hợp lý, nhưng phải **đếm toàn bảng mỗi lần ghi**, và vẫn thua ca hai request đồng thời cùng
thấy "còn hai người" rồi cùng gỡ. Mua quá ít an toàn so với chi phí.

Thay vào đó, bất biến rẻ hơn nằm ở tầng dữ liệu và không cần đếm gì:
**không được thu hồi quyền `core.role.grant` khỏi một vai trò `is_system`**
([`../database/schema-core.md`](../database/schema-core.md) §5.3). Nó không ngăn được việc mất
người quản trị, nhưng ngăn được việc mất **đường sửa**.

Xoá (§10) không đổi kết luận này ([ADR-0154](../adr/0154-ngung-hoat-dong-la-khoa-do-quan-tri-xoa-nguoi-dung-la-xoa-mem-giu-ten-dang-nhap-mo-hang-loat-man-nguoi-dung.md)
phương án H): luật 6 giữ tài khoản mang cờ, và khu hệ thống tạo được quản trị mới cho đơn vị ([`tenants.md`](tenants.md) §6).

---

## 3. `GET /api/v1/core/users`

**Status:** DRAFT
**Quyền:** `core.user.read`

Danh sách người dùng, có phân trang, lọc, sắp xếp.

### Request — query string

| Tham số | Kiểu | Mặc định | Ghi chú |
| --- | --- | --- | --- |
| `page` · `pageSize` · `sortBy` · `sortDescending` | | | Theo quy ước chung, [`README.md`](README.md) §8 |
| `sortBy` allowlist | | `userName` | `userName`, `fullName`, `email`, `createdAt` |
| `searchText` | string | — | Khớp một phần trên `userName`, `fullName`, `email`; không phân biệt hoa thường **và dấu** — `nguyen` khớp `Nguyễn`, `d` khớp `đ` ([ADR-0119](../adr/0119-cot-ten-dung-collation-icu-core-vi-vn-tim-khong-dau-qua-unaccent-is-deleted-co-default-false.md)). Tối đa 200 ký tự |
| `roleId` | uuid | — | Lọc theo vai trò |
| `status` | enum | — | `active` \| `locked` |

Sắp xếp luôn có tiêu chí phụ `id` ở cuối — thiếu nó, dữ liệu trùng giá trị cho thứ tự không xác
định giữa các trang ([`README.md`](README.md) §8).

### Response 200

```json
{
  "success": true,
  "data": {
    "items": [
      {
        "id": "0192f3c1-8a4e-7d21-9f10-2b7c5e0a1234",
        "userName": "an.nv",
        "email": "an.nv@vd.vn",
        "fullName": "Nguyễn Văn An",
        "roles": [
          { "id": "0192f3c2-1111-7000-8000-000000000001", "name": "Quản trị hệ thống", "isSystem": true }
        ],
        "isLocked": false,
        "lockoutEnd": null,
        "lockedByAdmin": false,
        "mustChangePassword": false,
        "hasPermissionBypass": false,
        "createdAt": "2026-09-01T03:12:45.120Z",
        "version": "9d3b4c7e-2f10-4a8b-b1c5-6e7f8a9b0c1d"
      }
    ],
    "page": 1,
    "pageSize": 20,
    "totalCount": 137
  },
  "error": null,
  "traceId": "b0ec8faf3f54d8d861cd580da7252a58"
}
```

| Field | Ghi chú |
| --- | --- |
| `email` | `string \| null` — cột `email` cho phép NULL ([`../database/schema-core.md`](../database/schema-core.md) §4.1); cùng kiểu với [`auth.md`](auth.md) §3 và [`profile.md`](profile.md) §1. `null` ⇒ tài khoản chưa đặt email |
| `roles` | **Object, không phải chuỗi.** FE cần `id` để gửi lại khi gán vai trò, cần `isSystem` để hiển thị đúng |
| `hasPermissionBypass` | 🚧 [ADR-0159](../adr/0159-quyen-theo-man-hinh-va-thao-tac-tren-danh-muc-co-san-trang-chi-tiet-vai-tro-thay-ma-tran-form-nguoi-dung-mang-vai-tro-van-hanh-toan-quyen-moi-don-vi.md) — chưa có mã. Cờ `has_permission_bypass` của tài khoản ([`../database/schema-core.md`](../database/schema-core.md) §4.1): `true` ⇒ quản trị đơn vị, toàn quyền trong đơn vị. FE dùng nó cho đúng hai việc: ô vai trò của form Sửa hiện *Toàn quyền — quản trị đơn vị*, chỉ đọc (§7); và ẩn Khoá, Đặt lại mật khẩu, Xoá, Buộc đăng xuất trên dòng đó — luật 4, 5, 6 ở §2 chặn các thao tác ấy với đích mang cờ. Ẩn hiện mọi chức năng khác vẫn theo `permissions` của phiên ([`auth.md`](auth.md) §5) |
| `isLocked` | Đã tính sẵn từ `lockoutEnd` so với thời điểm hiện tại — FE **không** tự tính lại |
| `lockoutEnd` | Trả kèm để hiện "khoá tới lúc nào". `null` khi không khoá |
| `lockedByAdmin` | Cột `locked_by_admin` ([`../database/schema-core.md`](../database/schema-core.md) §4.1). `isLocked && lockedByAdmin` ⇒ quản trị khoá (§8); `isLocked && !lockedByAdmin` ⇒ khoá tự động, hết ở `lockoutEnd` |
| `createdAt` | `string \| null` — cột `created_at` cho phép NULL ([`../database/schema-core.md`](../database/schema-core.md) §4.1, §3.2). FE phải dựng được lưới khi ô này rỗng |
| `version` | Token đồng thời của bản ghi, **luôn** có mặt; FE gửi lại nguyên chuỗi khi gọi §6, §8, §9. Nguồn giá trị và khuôn: [`../wiki-core/be/06-concurrency-control.md`](../wiki-core/be/06-concurrency-control.md) §6.3 |

**`isLocked` tính sẵn ở BE có chủ đích:** để FE tự so `lockoutEnd` với thời điểm hiện tại là đặt
một quy tắc nghiệp vụ vào hai nơi, và hai đồng hồ (máy chủ và trình duyệt) có thể lệch nhau.

### Lỗi

| `code` | `type` | HTTP | Khi nào |
| --- | --- | ---: | --- |
| `CORE.USER.ROLE_NOT_FOUND` | `BusinessRule` | 422 | `roleId` không tồn tại. `messageParams`: `{ "RoleId": "…" }` |

**Mã dùng chung** — `type` và HTTP tra ở [`auth.md`](auth.md) §11:

| `code` | Khi nào |
| --- | --- |
| `CORE.VALIDATION.FAILED` | `page < 1`, `pageSize` ngoài `1..200`, `sortBy` ngoài allowlist, `searchText` quá dài, `status` ngoài `active` \| `locked`. `fieldErrors` mang khoá `Page` / `PageSize` / `SortBy` / `SearchText` / `Status` |
| `CORE.AUTH.NOT_AUTHENTICATED` | Chưa đăng nhập |
| `CORE.AUTH.FORBIDDEN` | Thiếu `core.user.read` |

> **`roleId` không tồn tại là LỖI, không phải "trả danh sách rỗng".** Trả rỗng làm người gọi
> tưởng không có ai mang vai trò đó, trong khi thật ra họ gõ sai id. Hai tình huống khác hẳn nhau
> thì phải trả hai kết quả khác nhau.
>
> **Và nó là 422, không phải 400.** `Validation` theo định nghĩa là thứ tính được **từ payload,
> không cần DB** — mà "vai trò này có tồn tại không" thì bắt buộc phải đọc DB. Bảng phân loại ở
> [`../quy-uoc/be-cqrs-handler.md`](../quy-uoc/be-cqrs-handler.md) §3.2 xếp *"một Id trong payload
> trỏ tới bản ghi không tồn tại"* vào `BusinessRule`. Hệ quả thực tế cho FE: mã này **không** kèm
> `fieldErrors`, nên nó không bind được vào một ô nhập — trong khi mọi mã 400 `Validation` đều
> kèm `fieldErrors`. Xếp nó vào 400 là hứa với FE một thứ response không có.

---

## 4. `GET /api/v1/core/users/{id}`

**Status:** DRAFT
**Quyền:** `core.user.read`

### Response 200

`data` là một phần tử `items` của §3, cùng shape — kể cả `version`, token cho các thao tác ghi ở
§6, §8, §9.

### Lỗi

| `code` | `type` | HTTP | Khi nào |
| --- | --- | ---: | --- |
| `CORE.USER.NOT_FOUND` | `NotFound` | 404 | `{id}` không tồn tại |

**Mã dùng chung** — `type` và HTTP tra ở [`auth.md`](auth.md) §11:

| `code` | Khi nào |
| --- | --- |
| `CORE.AUTH.NOT_AUTHENTICATED` | Chưa đăng nhập |
| `CORE.AUTH.FORBIDDEN` | Thiếu `core.user.read` |

---

## 5. `POST /api/v1/core/users`

**Status:** DRAFT
**Quyền:** `core.user.create` **và** `core.user.assign-role`

### Request

```json
{
  "userName": "binh.tv",
  "email": "binh.tv@vd.vn",
  "fullName": "Trần Văn Bình",
  "tempPassword": "…",
  "roleIds": ["0192f3c2-1111-7000-8000-000000000002"]
}
```

| Field | Bắt buộc | Ghi chú |
| --- | --- | --- |
| `userName` | ✔ | Duy nhất, không đổi được sau khi tạo |
| `email` | ✔ | Duy nhất |
| `fullName` | ✔ | Tối đa 200 ký tự |
| `tempPassword` | ✔ | Mật khẩu tạm, **người gọi tự gõ**. Tài khoản tạo ra có `mustChangePassword = true`. Không xuất hiện trong response hay log |
| `roleIds` | ✔ | **Một tới 50** vai trò của đơn vị này — §7 |

**Vì sao đòi cả `core.user.assign-role`:** vai trò bắt buộc, nên tạo người dùng luôn là gán vai trò. Người chỉ có `core.user.create` không có gì để gửi ở ô vai trò; FE ẩn nút *Thêm* khi thiếu một trong hai khoá. Đơn vị chưa có vai trò nào thì form hiện thông báo kèm đường tới *Thêm vai trò* — Core không seed vai trò ([ADR-0159](../adr/0159-quyen-theo-man-hinh-va-thao-tac-tren-danh-muc-co-san-trang-chi-tiet-vai-tro-thay-ma-tran-form-nguoi-dung-mang-vai-tro-van-hanh-toan-quyen-moi-don-vi.md) quyết định 15).

### Response 201

```json
{
  "success": true,
  "data": { "id": "0192f3c3-4a5b-7c31-9a4e-6b1f2d3c4e5f" },
  "error": null,
  "traceId": "846cb7840c4e5ca40d1ad76ee88577f1"
}
```

Kèm header `Location: /api/v1/core/users/0192f3c3-4a5b-7c31-9a4e-6b1f2d3c4e5f`.

### Lỗi

| `code` | `type` | HTTP | Khi nào |
| --- | --- | ---: | --- |
| `CORE.USER.DUPLICATE_ROLE_ENTRY` | `Validation` | 400 | Cùng một `roleId` từ hai lần trở lên. Chặn ở **handler**, trước mọi phép kiểm khác — §7 |
| `CORE.USER.USERNAME_DUPLICATED` | `Conflict` | 409 | `userName` đã tồn tại — kể cả ở một tài khoản đã xoá (§10). `messageParams`: `{ "UserName": "…" }` |
| `CORE.USER.EMAIL_DUPLICATED` | `Conflict` | 409 | `email` đã tồn tại. `messageParams`: `{ "Email": "…" }` |
| `CORE.USER.ROLE_NOT_FOUND` | `BusinessRule` | 422 | Một `roleId` không tồn tại trong đơn vị này. `messageParams`: `{ "RoleId": "…" }` — `roleId` vắng mặt đầu tiên theo thứ tự payload |
| `CORE.USER.ROLE_ESCALATION_FORBIDDEN` | `Forbidden` | 403 | Luật 1 §2 |
| `CORE.USER.CREATE_FAILED` | `BusinessRule` | 422 | Identity từ chối (mật khẩu không đạt chính sách…). Lý do ở `fieldErrors` |

**Mã dùng chung** — `type` và HTTP tra ở [`auth.md`](auth.md) §11:

| `code` | Khi nào |
| --- | --- |
| `CORE.VALIDATION.FAILED` | Thiếu field, sai định dạng email, `fullName` quá dài; `roleIds` rỗng hay `null` (`fieldErrors["RoleIds"]` mã `CORE.VALIDATION.REQUIRED`); `roleIds` quá 50 phần tử (mã `CORE.VALIDATION.MAX_ITEMS`, `messageParams` khoá `MaxItems`); `userName` là tên dành riêng (`fieldErrors["UserName"]` mã `CORE.USER.USERNAME_RESERVED`, không `messageParams` — Ghi chú dưới) |
| `CORE.AUTH.NOT_AUTHENTICATED` | Chưa đăng nhập |
| `CORE.AUTH.CSRF_REJECTED` | Thiếu hoặc sai `X-XSRF-TOKEN` |
| `CORE.AUTH.ORIGIN_REJECTED` | Header `Origin` ngoài allowlist |
| `CORE.AUTH.FORBIDDEN` | Thiếu `core.user.create` hoặc `core.user.assign-role` |

### Ghi chú

**Tạo tài khoản và gán vai trò nằm trong MỘT transaction.** Một lỗi ở bước gán không để lại tài khoản không vai trò. `TransactionBehavior` phủ ca này ([`../adr/0006-pipeline-behavior.md`](../adr/0006-pipeline-behavior.md)).

**Ghi vai trò phải KIỂM kết quả.** `UserManager.AddToRolesAsync` trả `IdentityResult`; bỏ qua giá trị trả về nghĩa là thất bại im lặng.

**Hai lượt tạo cùng `userName` hoặc cùng `email` chạy đồng thời** có thể cùng lọt phép kiểm trước. Lượt sau nhận `CORE.USER.CREATE_FAILED` kèm `fieldErrors["UserName"]` mã `CORE.USER.USERNAME_DUPLICATED` (hoặc `["Email"]` mã `CORE.USER.EMAIL_DUPLICATED`), có `messageParams` — cùng hình dạng như khi Identity từ chối; không bao giờ 500. Trạng thái test: bảng đầu file; [ADR-0089](../adr/0089-trung-unique-khi-ghi-dong-thoi-dich-o-kho-identity.md).

**Tên dành riêng — định nghĩa gốc.** Tên đăng nhập `system` — giá trị của `SystemActor.UserName`
(`src/BE/Core/CoreAndSkill.Core.Application/Identity/SystemActor.cs`) — là danh tính Core ghi vào
cột audit khi không có người thực hiện, nên **không đường tạo tài khoản nào nhận nó**: card này,
[`tenants.md`](tenants.md) §2 và §6, và lệnh bootstrap. Phép so cắt khoảng trắng hai đầu rồi so
như `NormalizedUserName` của Identity, nên `System` hay ` SYSTEM ` cũng bị từ chối. Tài khoản đã
mang tên đó từ trước **không bị đổi**. Quyết định:
[ADR-0090](../adr/0090-ten-dang-nhap-system-la-ten-danh-rieng-chan-o-duong-tao.md).

---

## 6. `PUT /api/v1/core/users/{id}`

**Status:** DRAFT
**Quyền:** `core.user.update` (+ `core.user.assign-role` khi `roleIds` khác tập hiện tại)

Sửa thông tin hồ sơ **và** tập vai trò, một lần ghi.

### Request

```json
{
  "email": "binh.tv@congty.vn",
  "fullName": "Trần Văn Bình",
  "roleIds": ["0192f3c2-1111-7000-8000-000000000002"],
  "version": "9d3b4c7e-2f10-4a8b-b1c5-6e7f8a9b0c1d"
}
```

| Field | Bắt buộc | Ghi chú |
| --- | --- | --- |
| `email` | ✔ | Duy nhất |
| `fullName` | ✔ | Tối đa 200 ký tự |
| `roleIds` | ✔ | **Toàn bộ** tập vai trò đích — §7. Một tới 50 phần tử; đích mang `has_permission_bypass` được gửi `[]` |
| `version` | ✔ | Token nhận từ `GET` gần nhất (§3, §4). Thiếu hoặc lệch ⇒ 409, vì `null` không bao giờ khớp |

`userName` **không** có trong request: nó là định danh đăng nhập, đổi nó là đổi thứ người dùng và
mọi bản ghi audit đang tham chiếu tới.

**Người gọi thiếu `core.user.assign-role`** thấy ô vai trò chỉ đọc, và FE gửi lại đúng tập hiện tại. Tập gửi lên **bằng** tập hiện tại thì BE không đòi khoá đó; khác thì đòi. `roleIds` bắt buộc nên form quên gửi vai trò nhận 400, không âm thầm gỡ vai trò.

### Response 200

```json
{ "success": true, "data": null, "error": null, "traceId": "117ee389df2b2fce6b57cfae63535863" }
```

### Lỗi

| `code` | `type` | HTTP | Khi nào |
| --- | --- | ---: | --- |
| `CORE.USER.DUPLICATE_ROLE_ENTRY` | `Validation` | 400 | Cùng một `roleId` từ hai lần trở lên — §7 |
| `CORE.USER.NOT_FOUND` | `NotFound` | 404 | |
| `CORE.USER.EMAIL_DUPLICATED` | `Conflict` | 409 | Email đã thuộc người khác. `messageParams`: `{ "Email": "…" }` |
| `CORE.USER.ROLE_NOT_FOUND` | `BusinessRule` | 422 | Một `roleId` không tồn tại trong đơn vị này. `messageParams`: `{ "RoleId": "…" }` |
| `CORE.USER.ROLE_ESCALATION_FORBIDDEN` | `Forbidden` | 403 | Luật 1 §2 — áp cho **cả** vai trò được thêm **và** vai trò bị gỡ |
| `CORE.USER.SELF_SYSTEM_ROLE_REMOVAL_FORBIDDEN` | `BusinessRule` | 422 | Luật 2 §2 |
| `CORE.USER.UPDATE_FAILED` | `BusinessRule` | 422 | Identity từ chối. Lý do ở `fieldErrors` |

**Mã dùng chung** — `type` và HTTP tra ở [`auth.md`](auth.md) §11:

| `code` | Khi nào |
| --- | --- |
| `CORE.VALIDATION.FAILED` | Sai định dạng, quá dài; `roleIds` `null`, hoặc rỗng với đích không mang cờ (`fieldErrors["RoleIds"]` mã `CORE.VALIDATION.REQUIRED`); quá 50 phần tử (mã `CORE.VALIDATION.MAX_ITEMS`) |
| `CORE.AUTH.NOT_AUTHENTICATED` | Chưa đăng nhập |
| `CORE.AUTH.CSRF_REJECTED` | Thiếu hoặc sai `X-XSRF-TOKEN` |
| `CORE.AUTH.ORIGIN_REJECTED` | Header `Origin` ngoài allowlist |
| `CORE.AUTH.FORBIDDEN` | Thiếu `core.user.update`; hoặc `roleIds` khác tập hiện tại mà thiếu `core.user.assign-role` |
| `CORE.CONCURRENCY.CONFLICT` | `version` thiếu, hoặc lệch với tài khoản `{id}` — một thao tác khác đã ghi xong sau khi FE đọc (khoá, đặt lại mật khẩu, chính chủ sửa hồ sơ, người khác sửa vai trò…). Không ghi gì |

### Ghi chú — sửa email đồng thời

Hai lượt đổi sang cùng một `email` chạy đồng thời có thể cùng lọt phép kiểm trước. Lượt sau nhận `CORE.USER.UPDATE_FAILED` kèm `fieldErrors["Email"]` mã `CORE.USER.EMAIL_DUPLICATED`, có `messageParams` — cùng hình dạng như khi Identity từ chối; không bao giờ 500. Trạng thái test: bảng đầu file; [ADR-0089](../adr/0089-trung-unique-khi-ghi-dong-thoi-dich-o-kho-identity.md).

### Ghi chú — nhật ký kiểm toán

Đổi `email` hay `fullName` sinh **một** dòng `core.user.update`, `before_value` và `after_value` mang đúng các trường đã đổi; lượt sửa không đổi trường nào thì không sinh dòng. Dòng do `AuditLogInterceptor` sinh từ chính thay đổi cột, nên tự sửa hồ sơ ([`profile.md`](profile.md) §2) sinh cùng mã — `actor_display` cho biết ai làm ([ADR-0161](../adr/0161-man-nhat-ky-hoat-dong-chi-doc-khoang-thoi-gian-bat-buoc-loc-don-vi-tuong-minh-them-ghi-sua-nguoi-dung-va-bo-co.md) quyết định 12). Sửa có đổi vai trò sinh thêm dòng của §7.

---

## 7. Tập vai trò của một người dùng — luật chung của §5, §6

Không endpoint riêng: tập vai trò ghi cùng lúc tạo (§5) và sửa (§6). Đổi quyền của một vai trò: [`permissions.md`](permissions.md) §6.

**Ngữ nghĩa: THAY THẾ, không phải thêm vào.** Vai trò không có trong `roleIds` bị gỡ.

**Tối thiểu một vai trò** với tài khoản không mang cờ (luật S34). Tài khoản mang `has_permission_bypass` được không vai trò nào. FE nhận ra nó bằng `hasPermissionBypass` (§3) và hiện ô vai trò chỉ đọc, *Toàn quyền — quản trị đơn vị*; form gửi lại đúng tập hiện tại. BE không chặn một tập khác gửi cho tài khoản đó — không thêm luật cho một đường FE không mở; vai trò của nó chỉ có tác dụng sau khi tài khoản từ bỏ cờ ([`profile.md`](profile.md) §3). Tài khoản đang có không vai trò nào giữ nguyên tới lần sửa kế tiếp.

> **`roleIds` trùng lặp là 400, không phải "tự lọc trùng".** `ToDictionary` trên một mảng có khoá
> trùng ném `ArgumentException` ⇒ **500**, trong khi đây là lỗi của client. Chặn ở **handler**, trước khi
> chạm dữ liệu — không ở validator: `ValidationBehavior` bọc mọi lỗi validator thành mã gốc
> `CORE.VALIDATION.FAILED`, còn hàng lỗi đòi mã gốc `CORE.USER.DUPLICATE_ROLE_ENTRY`.

### Ghi chú — đồng thời: token của tài khoản, không phải của tập

Tập vai trò có **một** bản ghi cha, nên nó dùng token của bản ghi đó — [ADR-0082](../adr/0082-gan-vai-tro-dung-token-cua-tai-khoan.md), áp cho §6:

1. **Đổi tập vai trò làm đổi token của tài khoản.**
2. **Phép so-và-đổi token trên `core.app_user` chạy TRƯỚC mọi thay đổi `core.app_user_role`, trong cùng
   transaction**, dạng một câu `UPDATE … WHERE id = @id AND concurrency_stamp = @version`; 0 dòng ⇒ 409. Câu đó
   giữ khoá dòng tài khoản, nên hai lượt sửa cùng lúc xếp hàng và lượt sau nhận 409. Transaction đặt thời hạn chờ
   khoá **trước** câu `UPDATE` ([`../wiki-core/be/06-concurrency-control.md`](../wiki-core/be/06-concurrency-control.md) §7 quy tắc 3).
3. **`PUT` không đổi vai trò nào vẫn so `version`.**

**Thứ tự lỗi.** `version` thiếu hoặc lệch ⇒ 409 đứng **sau** 400 `DUPLICATE_ROLE_ENTRY` và 404, **trước** `ROLE_NOT_FOUND`, luật 1 và luật 2 §2: các mã đó xét `roleIds` so với tập **hiện tại**, mà người cầm token cũ đã nhìn một tập khác.

### Nhật ký kiểm toán của lần đổi vai trò người dùng — định nghĩa gốc

Áp cho **mọi** đường ghi `core.app_user_role` qua ứng dụng — tạo (§5), sửa (§6), xoá người dùng (§10). Tạo tài khoản quản trị cho đơn vị **không** là đường ghi bảng này: tài khoản đó
mang cờ `has_permission_bypass`, không mang vai trò ([`tenants.md`](tenants.md) §2, §6). Yêu cầu gốc: [`../wiki-core/be/10-data-retention.md`](../wiki-core/be/10-data-retention.md)
§5.4. Lý do và phương án đã loại: [ADR-0083](../adr/0083-doi-vai-tro-nguoi-dung-luon-vao-nhat-ky-kiem-toan.md). Luật S21 ở [`../RULES.md`](../RULES.md) §6.

1. Mỗi người dùng có **ít nhất một** dòng `app_user_role` thêm hoặc xoá trong lượt `SaveChanges` sinh
   **đúng một** dòng, trong cùng transaction. Lượt không đổi dòng nào thì không sinh dòng nào. Tạo người
   dùng sinh **hai** dòng — `core.user.create` và dòng này; sửa có đổi vai trò sinh `core.user.update` và dòng này — không gộp.
2. Dòng `app_user_role` bị xoá vì vai trò chủ cũng bị xoá trong cùng lượt thì không tính: dòng
   `core.role.delete` đóng chuỗi — cùng ngoại lệ với ô ma trận ([`permissions.md`](permissions.md) §6).
3. Không ghi `core.app_user_role` bằng đường bỏ qua `ChangeTracker` (`ExecuteUpdateAsync`,
   `ExecuteDeleteAsync`, SQL thô) — interceptor không thấy các đường đó.

| Cột ([`../database/schema-core.md`](../database/schema-core.md) §9.4) | Giá trị |
| --- | --- |
| `action_code` | `core.user.role_assign` |
| `tenant_id` | Đơn vị của người dùng |
| `target_type` · `target_id` | `core.user` · id người dùng |
| `target_display` | Họ tên người dùng **tại thời điểm ghi** — cùng giá trị với mọi dòng `core.user.*` |
| `before_value` | `null` |
| `after_value` | Hai danh sách vai trò, mỗi phần tử `{ id, name }` — `name` là tên **tại thời điểm ghi**, `null` khi không tra được; **không** thay tên bằng id. Sắp theo `name` rồi `id`, cả hai so ordinal trên chuỗi như trong JSON; `name` là `null` đứng **đầu** danh sách. Danh sách rỗng vẫn khai |

```json
{ "granted": [{ "id": "0192f3c2-1111-7000-8000-000000000002", "name": "Kế toán" }], "revoked": [] }
```

### Ghi chú — trần 50 phần tử của `roleIds`

Áp cho cả §5 và §6. Hàng rào **kỹ thuật**, không phải luật nghiệp vụ: nó chặn kích thước payload và giữ phép kiểm leo thang (luật 1, một truy vấn theo tập) trong khối lượng có trần. Kiểm ở validator — lỗi này đúng là mã gốc `CORE.VALIDATION.FAILED`.

### Ghi chú — hiệu lực với phiên đang chạy

Đổi vai trò của một người — và đổi quyền của một vai trò ([`permissions.md`](permissions.md) §6) — **có hiệu lực từ request kế tiếp** của người bị ảnh hưởng. Kiểm quyền đọc tập quyền hiệu lực từ database ở mỗi request, không từ cookie phiên.

Giao diện thì trễ hơn: tập `permissions` FE giữ là thứ nó lấy lần gần nhất từ [`auth.md`](auth.md) §5. Người vừa bị gỡ quyền vẫn thấy nút cũ; bấm vào thì nhận 403, và **FE làm mới tập quyền ngay khi nhận 403** ([`auth.md`](auth.md) §11; [`../quy-uoc/fe-api-client.md`](../quy-uoc/fe-api-client.md)). Hiển thị trễ tới lần bấm kế tiếp, **chặn thì không trễ**.

---

## 8. `POST /api/v1/core/users/{id}/lock` · `POST /api/v1/core/users/{id}/unlock`

**Status:** DRAFT
**Quyền:** `core.user.lock`

### Request

```json
{ "version": "9d3b4c7e-2f10-4a8b-b1c5-6e7f8a9b0c1d" }
```

| Field | Bắt buộc | Ghi chú |
| --- | --- | --- |
| `version` | ✔ | Token nhận từ `GET` gần nhất (§3, §4) — của **bản ghi đích** `{id}`, không phải của người gọi. Thiếu hoặc lệch ⇒ 409, vì `null` không bao giờ khớp. Áp cho **cả hai** endpoint |

### Response 200

```json
{ "success": true, "data": null, "error": null, "traceId": "521a9c95708ae661f48611af5402ec24" }
```

`data: null` — FE tải lại chi tiết (§4) để có `version` mới trước thao tác ghi kế tiếp.

### Lỗi

| `code` | `type` | HTTP | Khi nào | Áp cho |
| --- | --- | ---: | --- | --- |
| `CORE.USER.NOT_FOUND` | `NotFound` | 404 | | cả hai |
| `CORE.USER.CANNOT_LOCK_SELF` | `BusinessRule` | 422 | Luật 3 §2 | `lock` |
| `CORE.USER.SYSTEM_ROLE_LOCK_FORBIDDEN` | `Forbidden` | 403 | Luật 4 §2 | `lock` |
| `CORE.USER.LOCK_FAILED` | `BusinessRule` | 422 | Identity từ chối thao tác | cả hai |

**Mã dùng chung** — `type` và HTTP tra ở [`auth.md`](auth.md) §11; mọi dòng áp cho **cả hai** endpoint:

| `code` | Khi nào |
| --- | --- |
| `CORE.AUTH.NOT_AUTHENTICATED` | Chưa đăng nhập |
| `CORE.AUTH.CSRF_REJECTED` | Thiếu hoặc sai `X-XSRF-TOKEN` |
| `CORE.AUTH.ORIGIN_REJECTED` | Header `Origin` ngoài allowlist |
| `CORE.AUTH.FORBIDDEN` | Thiếu `core.user.lock` |
| `CORE.CONCURRENCY.CONFLICT` | `version` thiếu, hoặc lệch với bản ghi `{id}` trong database — một thao tác khác đã ghi xong sau khi FE đọc. Không ghi gì |

**Thứ tự kiểm ở `lock`:** Luật 3 rồi Luật 4 (§2) chạy **trước** phép tra đích và phép so `version`. Vì vậy tự khoá mình, hay khoá một đích Luật 4 che, nhận mã của luật đó kể cả khi `version` cũng lệch.

> **Thao tác hỏng là LỖI, không phải `200` kèm `data: false`.** Trả 200 cho một thao tác thất bại
> buộc FE kiểm hai thứ (status code **và** giá trị `data`) cho mỗi lời gọi, và cái thứ hai luôn bị
> quên. Đây là bản sửa một finding thật ở dự án tiền nhiệm.

### Ghi chú

Khoá đi qua `lockout_end` của Identity, **không** qua một cột `is_active` riêng
([`../database/schema-core.md`](../database/schema-core.md) §4.1). Dùng
`UserManager.SetLockoutEndDateAsync`, đặt `locked_by_admin = true`, rồi **đổi security stamp tường minh trong chính thao tác đó**
([`../quy-uoc/be-api-controller.md`](../quy-uoc/be-api-controller.md) §7.4) — bỏ qua bước sau nghĩa
là phiên đang chạy của người vừa bị khoá **vẫn sống**.

`unlock` đặt `lockout_end = null`, `locked_by_admin = false`, và **không** đổi security stamp — phiên nào đang mở (nếu có) giữ nguyên, người vừa được mở khoá không phải đăng nhập lại.

**Phiên đang mở của người bị khoá bị chấm dứt ở request kế tiếp** — cùng nhịp với đổi vai trò ở
§7. `SecurityStamp` đã đổi, nên request kế tiếp của phiên đó trả 401 `CORE.AUTH.NOT_AUTHENTICATED`
([`auth.md`](auth.md) §11); đăng nhập lại **đúng mật khẩu** thì nhận `CORE.AUTH.LOCKED_OUT`, sai mật khẩu thì vẫn nhận `CORE.AUTH.INVALID_CREDENTIALS` ([`auth.md`](auth.md) §3).

---

## 9. `POST /api/v1/core/users/{id}/reset-password`

**Status:** DRAFT
**Quyền:** `core.user.reset-password`

Quản trị đặt mật khẩu tạm cho **người khác trong cùng đơn vị**. Ràng buộc trên tài khoản đích: luật 5 §2.

### Request

```json
{ "tempPassword": "…", "version": "9d3b4c7e-2f10-4a8b-b1c5-6e7f8a9b0c1d" }
```

| Field | Bắt buộc | Ghi chú |
| --- | --- | --- |
| `tempPassword` | ✔ | Do **người gọi tự gõ**. Không xuất hiện trong response hay log |
| `version` | ✔ | Token nhận từ `GET` gần nhất (§3, §4) — của **bản ghi đích** `{id}`. Thiếu hoặc lệch ⇒ 409, vì `null` không bao giờ khớp |

### Response 200

```json
{ "success": true, "data": null, "error": null, "traceId": "1861d48b008ebaa8e4f0832a12495cd0" }
```

`data: null` — FE tải lại chi tiết (§4) để có `version` mới trước thao tác ghi kế tiếp.

Sau lệnh này, tài khoản đích có `mustChangePassword = true` và **mọi phiên đang mở của họ bị chấm
dứt ở request kế tiếp** — `SecurityStamp` đổi, cùng cơ chế và cùng nhịp với khoá ở §8. Lần đăng
nhập kế tiếp buộc đi qua
`POST /api/v1/core/auth/change-password-required` ([`auth.md`](auth.md) §7).

### Lỗi

| `code` | `type` | HTTP | Khi nào |
| --- | --- | ---: | --- |
| `CORE.USER.NOT_FOUND` | `NotFound` | 404 | |
| `CORE.USER.RESET_PASSWORD_TARGET_FORBIDDEN` | `Forbidden` | 403 | Luật 5 §2 — tài khoản đích có quyền vượt người gọi, hoặc mang `has_permission_bypass` |
| `CORE.USER.CANNOT_RESET_OWN_PASSWORD` | `BusinessRule` | 422 | Luật 5 §2 — `{id}` là chính người gọi |
| `CORE.USER.RESET_PASSWORD_FAILED` | `BusinessRule` | 422 | Identity từ chối — mật khẩu không đạt chính sách. Lý do ở `fieldErrors` |

**Mã dùng chung** — `type` và HTTP tra ở [`auth.md`](auth.md) §11:

| `code` | Khi nào |
| --- | --- |
| `CORE.VALIDATION.FAILED` | Thiếu `tempPassword` |
| `CORE.AUTH.NOT_AUTHENTICATED` | Chưa đăng nhập |
| `CORE.AUTH.CSRF_REJECTED` | Thiếu hoặc sai `X-XSRF-TOKEN` |
| `CORE.AUTH.ORIGIN_REJECTED` | Header `Origin` ngoài allowlist |
| `CORE.AUTH.FORBIDDEN` | Thiếu `core.user.reset-password` |
| `CORE.CONCURRENCY.CONFLICT` | `version` thiếu, hoặc lệch với bản ghi `{id}` trong database — một thao tác khác đã ghi xong sau khi FE đọc. Không ghi gì |

### Ghi chú

**Khác hẳn `POST /api/v1/core/auth/change-password`:** endpoint này **không** đòi mật khẩu hiện
tại (quản trị không biết nó), và **chấm dứt** phiên của người bị đặt lại — trong khi endpoint tự
đổi thì giữ phiên hiện tại. Hai hành vi ngược nhau, và cả hai đều đúng cho ngữ cảnh của mình:
người tự đổi thì đang ngồi đó, người bị đặt lại thì không.

**Mật khẩu tạm không bao giờ xuất hiện trong response, trong log, hay trong `messageParams`.**
Nó đi từ người gọi tới `UserManager` và dừng ở đó.

---

## 10. `DELETE /api/v1/core/users/{id}`

🚧 **ĐÃ CHỐT — ĐANG THI CÔNG** — mã về, trạng thái ở bảng đầu tệp; quyết định: [ADR-0154](../adr/0154-ngung-hoat-dong-la-khoa-do-quan-tri-xoa-nguoi-dung-la-xoa-mem-giu-ten-dang-nhap-mo-hang-loat-man-nguoi-dung.md) quyết định 2–5.

**Status:** DRAFT
**Quyền:** `core.user.delete`

Xoá **mềm** một tài khoản. Chặn sử dụng mà giữ tài khoản để mở lại thì đi qua khoá (§8).

### Request

Không thân, không `version` — như `DELETE` vai trò ([`roles.md`](roles.md) §4). Luật 6 (§2) đọc trạng thái **hiện tại** của
tài khoản đích, không dựa vào bản FE đã xem.

### Response 200

```json
{ "success": true, "data": null, "error": null, "traceId": "4f0c2a7e9b1d3c5e8a6f0b2d4c6e8a1f" }
```

### Lỗi

| `code` | `type` | HTTP | Khi nào |
| --- | --- | ---: | --- |
| `CORE.USER.NOT_FOUND` | `NotFound` | 404 | `{id}` không tồn tại hoặc đã xoá |
| `CORE.USER.CANNOT_DELETE_SELF` | `BusinessRule` | 422 | Luật 6 §2 |
| `CORE.USER.DELETE_TARGET_FORBIDDEN` | `Forbidden` | 403 | Luật 6 §2 |
| `CORE.USER.DELETE_FAILED` | `BusinessRule` | 422 | Identity từ chối thao tác ghi — như `LOCK_FAILED` ở §8 |

**Mã dùng chung** — `type` và HTTP tra ở [`auth.md`](auth.md) §11:

| `code` | Khi nào |
| --- | --- |
| `CORE.AUTH.NOT_AUTHENTICATED` | Chưa đăng nhập |
| `CORE.AUTH.CSRF_REJECTED` | Thiếu hoặc sai `X-XSRF-TOKEN` |
| `CORE.AUTH.ORIGIN_REJECTED` | Header `Origin` ngoài allowlist |
| `CORE.AUTH.FORBIDDEN` | Thiếu `core.user.delete` |
| `CORE.CONCURRENCY.CONFLICT` | Một thao tác khác ghi tài khoản đó giữa lúc lệnh xoá đọc và lúc ghi. Không ghi gì; gửi lại |

**Thứ tự kiểm:** luật 6 vế chính mình, rồi các vế còn lại, **trước** phép tra đích — như `lock` (§8).

### Ghi chú — xoá làm gì

Một transaction:

1. Đặt `is_deleted = true` trên `core.app_user` — cột thêm ở script `database/scripts/core/0011__core__add-app-user-is-deleted.sql` (bảng đầu tệp); mô tả cột: [`../database/schema-core.md`](../database/schema-core.md) §4.1.
2. Gỡ mọi dòng `core.app_user_role` của tài khoản qua `ChangeTracker` — sinh dòng `core.user.role_assign` theo §7 mục
   *Nhật ký kiểm toán*, `revoked` là các vai trò vừa gỡ. Vai trò còn gắn thì tài khoản đã xoá vẫn được đếm ở
   `CORE.ROLE.IN_USE` và ở số người của vai trò ([`roles.md`](roles.md)).
3. Đặt `email`, `normalized_email` về `null` — email **dùng lại được** cho tài khoản khác.
4. Đổi security stamp — phiên đang mở của tài khoản đó trả 401 `CORE.AUTH.NOT_AUTHENTICATED` ở request kế tiếp, như §8.
5. Một dòng nhật ký `core.user.delete`.

**Tài khoản đã xoá là tài khoản không tồn tại** với mọi endpoint của card này: 404 `CORE.USER.NOT_FOUND`; không có ở
danh sách (§3), chi tiết (§4), tệp xuất (§12). Đăng nhập đi nhánh *tên đăng nhập không tồn tại* — `CORE.AUTH.INVALID_CREDENTIALS`
sau phép băm giả ([`auth.md`](auth.md) §3), không lộ rằng tài khoản từng có.

**Không có đường khôi phục qua API.** Lý do và đường khôi phục tay: ADR-0154 mục *Rút lui nếu sai*.

### Ghi chú — tên đăng nhập không dùng lại được

Tên đăng nhập của tài khoản đã xoá **giữ nguyên** và vẫn chiếm chỗ trong khoá duy nhất. `created_by`, `updated_by` giữ tên
đăng nhập ([`../database/schema-core.md`](../database/schema-core.md) §3.2), và một đường đọc tệp so `created_by` của tệp
với tên đăng nhập của người gọi (ngoại lệ 2 của luật S10, [`../RULES-BE.md`](../RULES-BE.md)): người mới mang lại tên
cũ thì thừa hưởng vết và quyền đọc tệp của người cũ. Tạo tài khoản trùng tên đã xoá nhận 409
`CORE.USER.USERNAME_DUPLICATED` như §5 — phép kiểm trùng ở đường tạo tính cả tài khoản đã xoá.

### Ghi chú — vì sao xoá mềm, không xoá cứng

| Lý do | Chi tiết |
| --- | --- |
| Cấm FK xuyên schema | Bảng module giữ id người dùng mà **không** có khoá ngoại ([`../database/schema-core.md`](../database/schema-core.md) §1.1). Xoá cứng để lại id mồ côi, và không có gì báo |
| Vết audit | `target_id` của nhật ký kiểm toán và `created_by` của mọi bản ghi phải còn trỏ tới một dòng có thật |

**Xoá không phải ẩn danh hoá:** dòng còn giữ tên đăng nhập, họ tên, số điện thoại. Yêu cầu xoá dữ liệu cá nhân theo quy
định pháp lý cần một quy trình riêng — [`../wiki-core/be/10-data-retention.md`](../wiki-core/be/10-data-retention.md) §6.

---

## 11. Câu hỏi còn để ngỏ

Ghi ra để không ai tưởng đã chốt:

| # | Câu hỏi | Ai quyết |
| --- | --- | --- |
| 3 | `searchText` có tìm theo số điện thoại không? | `ba-analyst` |
| 4 | Khoá có cần lý do (`reason`) ghi vào nhật ký không? | Người dùng |
---

## 12. `GET /api/v1/core/users/export`

**Status:** DRAFT
**Quyền:** `core.user.export`

Xuất người dùng theo đúng bộ lọc đang xem, hoặc theo đúng các tài khoản đã chọn khi có `ids` — bản cài của card khuôn [`exports.md`](exports.md) §1. Card này chỉ khai phần riêng của người dùng; header, tên tệp, trần số dòng, nhật ký, chống giả mạo theo card khuôn.

> ✅ Route, quyền, `format`, tham số lọc, sắp xếp và `columns` có thật — bảng đầu [`exports.md`](exports.md); `columns` đọc mã 2026-11-10 ([ADR-0135](../adr/0135-endpoint-xuat-nhan-columns-theo-thu-tu-trong-allowlist-cot-xuat-vang-thi-du-cot-nhat-ky-ghi-cot-da-xuat.md)). Bảng dưới khớp bảng cột xuất của handler — khoá, thứ tự, tiêu đề và giá trị; khoá của bảng đó cũng là allowlist `columns` (đọc mã 2026-11-22): `src/BE/Core/CoreAndSkill.Core.Application/Users/ExportUsersCommandHandler.cs`, chuỗi `internal static readonly ExportDefinition<UserListItemDto> Definition = new(` và chuỗi `new ExportColumn<UserListItemDto>("roles", "Roles", u => string.Join("; ", u.Roles.Select(r => r.Name)))`.

### Request — query string

| Tham số | Ghi chú |
| --- | --- |
| `sortBy` · `sortDescending` · `searchText` · `roleId` · `status` | Cùng nghĩa, cùng allowlist, cùng mặc định với §3. Không có `page`, `pageSize` |
| `format` · `columns` | Theo [`exports.md`](exports.md) §1 |
| `ids` | Mã về — bảng đầu tệp ([ADR-0154](../adr/0154-ngung-hoat-dong-la-khoa-do-quan-tri-xoa-nguoi-dung-la-xoa-mem-giu-ten-dang-nhap-mo-hang-loat-man-nguoi-dung.md) quyết định 10). Id tài khoản, theo [`exports.md`](exports.md) §1: tối đa 100, loại trừ `searchText`, `roleId`, `status`; id không có hay đã xoá (§10) bị bỏ qua |

**Allowlist cột xuất** — thứ tự dưới đây là thứ tự mặc định khi vắng `columns` hay `columns` là mảng rỗng; `columns=` không giá trị là một khoá rỗng, nên 400:

| Khoá trong `columns` | Tiêu đề cột trong tệp | Giá trị |
| --- | --- | --- |
| `userName` | `UserName` | |
| `fullName` | `FullName` | |
| `email` | `Email` | Rỗng khi `email` là `null` |
| `roles` | `Roles` | Tên vai trò nối bằng `; ` |
| `status` | `Status` | `locked` khi `isLocked`, còn lại `active` — cùng hai giá trị với tham số lọc `status` |
| `createdAt` | `CreatedAt` | ISO 8601 (`O`), rỗng khi `null` |

Tiêu đề cột là khoá kỹ thuật, không phải câu hiển thị; tệp dùng ngôn ngữ nào là câu hỏi còn mở ở [`../luong/N3-xuat-du-lieu.md`](../luong/N3-xuat-du-lieu.md) §6. FE ánh xạ khoá cột của màn sang khoá ở bảng này; cột mở rộng của dự án không có khoá ở đây nên không vào tệp (ADR-0135 quyết định 5).

### Response 200

Thân là chính tệp — [`exports.md`](exports.md) §1.

### Lỗi

| `code` | `type` | HTTP | Khi nào |
| --- | --- | ---: | --- |
| `CORE.USER.ROLE_NOT_FOUND` | `BusinessRule` | 422 | `roleId` không tồn tại — như §3 |
| `CORE.EXPORT.TOO_MANY_ROWS` | `BusinessRule` | 422 | Như [`exports.md`](exports.md) §1 |
| `CORE.EXPORT.NO_SELECTED_ROWS` | `BusinessRule` | 422 | Như [`exports.md`](exports.md) §1 — có `ids` mà không id nào còn tài khoản |

**Mã dùng chung** — `type` và HTTP tra ở [`auth.md`](auth.md) §11: như [`exports.md`](exports.md) §1, `fieldErrors` của tham số lọc mang khoá như §3, của `columns` mang khoá `Columns`.

---

## 13. `POST /api/v1/core/users/bulk-lock` · `POST /api/v1/core/users/bulk-unlock` · `POST /api/v1/core/users/bulk-delete`

🚧 **ĐÃ CHỐT — ĐANG THI CÔNG** — mã về, trạng thái ở bảng đầu tệp. Khuôn: [ADR-0147](../adr/0147-hanh-dong-hang-loat-mot-request-ket-qua-tung-muc-khoa-mo-khoa-nguoi-dung-xoa-vai-tro-nhap-dung-khuon-co-san.md) quyết định 1–3; hết hoãn và `bulk-delete`: [ADR-0154](../adr/0154-ngung-hoat-dong-la-khoa-do-quan-tri-xoa-nguoi-dung-la-xoa-mem-giu-ten-dang-nhap-mo-hang-loat-man-nguoi-dung.md) quyết định 7.

**Status:** DRAFT
**Quyền:** `bulk-lock`, `bulk-unlock`: `core.user.lock` · `bulk-delete`: `core.user.delete` — kiểm **một lần** cho cả request

Chạy một lệnh đơn lẻ cho nhiều tài khoản trong một request: `bulk-lock` là §8 `lock`, `bulk-unlock` là §8 `unlock`, `bulk-delete` là §10.

> **Khuôn hàng loạt — định nghĩa gốc tạm.** Mục này giữ khuôn tới khi tài nguyên thứ hai có endpoint hàng loạt; lúc đó
> khuôn tách thành card khuôn dưới `contracts/`, mục này còn phần riêng của người dùng (ADR-0154 quyết định 7).

### Request

```json
{
  "items": [
    { "id": "0192f3c1-8a4e-7d21-9f10-2b7c5e0a1234", "version": "9d3b4c7e-2f10-4a8b-b1c5-6e7f8a9b0c1d" },
    { "id": "0192f3c3-4a5b-7c31-9a4e-6b1f2d3c4e5f", "version": "1a2b3c4d-5e6f-4a7b-8c9d-0e1f2a3b4c5d" }
  ]
}
```

| Field | Bắt buộc | Ghi chú |
| --- | --- | --- |
| `items` | ✔ | Từ **1 tới 100** mục — bằng cỡ trang tối đa của danh sách. Thứ tự gửi là thứ tự chạy |
| `items[].id` | ✔ | Id tài khoản đích. Không trùng trong cùng request |
| `items[].version` | ✔ ở `bulk-lock`, `bulk-unlock` · **vắng** ở `bulk-delete` | Như `version` của §8: token của **bản ghi đích** từ `GET` gần nhất — FE giữ ảnh chụp lúc chọn dòng. `bulk-delete` không mang, như §10 |

### Response 200 — kể cả khi mọi mục hỏng

```json
{
  "success": true,
  "data": {
    "succeeded": 1,
    "failedCount": 1,
    "items": [
      { "id": "0192f3c1-8a4e-7d21-9f10-2b7c5e0a1234", "error": null },
      {
        "id": "0192f3c3-4a5b-7c31-9a4e-6b1f2d3c4e5f",
        "error": { "code": "CORE.USER.CANNOT_LOCK_SELF", "type": "BusinessRule", "message": "…", "messageParams": null }
      }
    ]
  },
  "error": null,
  "traceId": "7d3e1f9a2b4c6d8e0f1a3b5c7d9e1f2a"
}
```

| Field | Ghi chú |
| --- | --- |
| `succeeded` · `failedCount` | Số mục thành công, số mục hỏng. **FE phải đọc `failedCount`** — đây là ca *200 kèm thất bại* mà §8 cảnh báo, chấp nhận theo ADR-0147 quyết định 3; FE đọc ở **một** chỗ dùng chung dưới `core/` |
| `items` | Đúng một phần tử cho mỗi mục gửi, cùng thứ tự |
| `items[].error` | `null` khi thành công; hỏng thì cùng hình với khối `error` của envelope, cùng mã với endpoint đơn lẻ |

### Lỗi của từng mục — nằm trong `items[].error`, không phải lỗi HTTP

| Endpoint | Mã có thể gặp | Nguồn |
| --- | --- | --- |
| `bulk-lock` | `CORE.USER.NOT_FOUND`, `CORE.USER.CANNOT_LOCK_SELF`, `CORE.USER.SYSTEM_ROLE_LOCK_FORBIDDEN`, `CORE.USER.LOCK_FAILED`, `CORE.CONCURRENCY.CONFLICT` | §8 |
| `bulk-unlock` | `CORE.USER.NOT_FOUND`, `CORE.USER.LOCK_FAILED`, `CORE.CONCURRENCY.CONFLICT` | §8 |
| `bulk-delete` | `CORE.USER.NOT_FOUND`, `CORE.USER.CANNOT_DELETE_SELF`, `CORE.USER.DELETE_TARGET_FORBIDDEN`, `CORE.USER.DELETE_FAILED`, `CORE.CONCURRENCY.CONFLICT` | §10 |

Người gọi có trong danh sách thì **mục đó** hỏng với mã tự thao tác của luật 3 hay 6; các mục khác vẫn chạy.

### Lỗi của request — lỗi HTTP, không mục nào chạy

**Mã dùng chung** — `type` và HTTP tra ở [`auth.md`](auth.md) §11:

| `code` | Khi nào |
| --- | --- |
| `CORE.VALIDATION.FAILED` | `fieldErrors["Items"]` mang: `CORE.VALIDATION.REQUIRED` — `items` vắng hay rỗng; `CORE.VALIDATION.MAX_ITEMS`, `messageParams` khoá `MaxItems` — quá 100 mục; `CORE.VALIDATION.DUPLICATE_ITEMS` — một `id` xuất hiện từ hai lần (catalog dùng chung — `src/BE/Core/CoreAndSkill.Core.Application/Common/CommonErrors.cs`, chuỗi `"CORE.VALIDATION.DUPLICATE_ITEMS"`); `CORE.VALIDATION.FORMAT` — một phần tử của `items` là `null`, không có `id` để báo lỗi từng mục (`src/BE/Core/CoreAndSkill.Core.Application/Common/Bulk/BulkOutcome.cs`, chuỗi `items.All(item => item is not null)`). Thiếu `version` ở một mục của `bulk-lock`, `bulk-unlock` **không** là lỗi request — mục đó hỏng 409 như §8 |
| `CORE.AUTH.NOT_AUTHENTICATED` | Chưa đăng nhập |
| `CORE.AUTH.CSRF_REJECTED` | Thiếu hoặc sai `X-XSRF-TOKEN` |
| `CORE.AUTH.ORIGIN_REJECTED` | Header `Origin` ngoài allowlist |
| `CORE.AUTH.FORBIDDEN` | Thiếu quyền của endpoint |
| `CORE.RATE_LIMIT.EXCEEDED` | Chạm hạn mức — cả request đếm **một** lần |

### Ghi chú

**Mỗi mục chạy đúng lệnh đơn lẻ**, tuần tự theo thứ tự gửi, **mỗi mục một transaction**: cùng validator, cùng luật §2, cùng
mã lỗi, cùng dòng nhật ký kiểm toán, cùng đổi security stamp. Mục hỏng không huỷ mục khác — không *tất cả hoặc không*.
Không mã nghiệp vụ nào viết lại cho đường hàng loạt (ADR-0147 quyết định 2).

**Chỉ nhận danh sách id.** *Chọn tất cả N kết quả* của lưới chỉ áp cho Xuất
([ADR-0145](../adr/0145-mot-datagrid-phan-trang-so-phia-may-chu-toolbar-cau-hinh-khai-bao-chon-theo-id-qua-trang-thay-table-data-table-va-tai-them.md)
quyết định 8); không endpoint nào ở đây nhận bộ lọc.

---

## 14. `POST /api/v1/core/users/{id}/revoke-sessions`

**Status:** DRAFT — [ADR-0160](../adr/0160-dang-xuat-xoay-security-stamp-huy-moi-phien-quan-tri-buoc-dang-xuat-mot-nguoi-khong-them-bang-phien.md) 2026-11-18
**Quyền:** `core.user.lock` — người dùng chốt dùng chung quyền Khoá

Buộc một người đăng xuất: mọi phiên của tài khoản `{id}`, trên mọi máy, trả 401 ở request kế tiếp. Không body, không
`version` — thao tác không phụ thuộc nội dung bản ghi.

### Response 200

```json
{ "success": true, "data": null, "error": null, "traceId": "0d2b7e4f9a1c3e5b7d9f1a3c5e7b9d1f" }
```

`data: null` — thao tác **đổi** `version` của tài khoản (security stamp xoay cùng `concurrency_stamp`), nên FE tải lại danh
sách hay chi tiết trước thao tác ghi kế tiếp trên dòng đó.

### Lỗi

| `code` | `type` | HTTP | Khi nào |
| --- | --- | ---: | --- |
| `CORE.USER.NOT_FOUND` | `NotFound` | 404 | |
| `CORE.USER.CANNOT_LOCK_SELF` | `BusinessRule` | 422 | Luật 3 §2 — đích là chính người gọi |
| `CORE.USER.SYSTEM_ROLE_LOCK_FORBIDDEN` | `Forbidden` | 403 | Luật 4 §2, cùng ngoại lệ của tài khoản vận hành trong chế độ làm việc |

**Mã dùng chung** — `type` và HTTP tra ở [`auth.md`](auth.md) §11:

| `code` | Khi nào |
| --- | --- |
| `CORE.AUTH.NOT_AUTHENTICATED` | Chưa đăng nhập |
| `CORE.AUTH.CSRF_REJECTED` | Thiếu hoặc sai `X-XSRF-TOKEN` |
| `CORE.AUTH.ORIGIN_REJECTED` | Header `Origin` ngoài allowlist |
| `CORE.AUTH.FORBIDDEN` | Thiếu `core.user.lock` |
| `CORE.CONCURRENCY.CONFLICT` | Bản ghi đích bị một thao tác khác ghi đúng lúc xoay stamp, và lần thử lại duy nhất cũng trượt |

**Thứ tự kiểm:** như `lock` ở §8 — luật 3 rồi luật 4 chạy trước phép tra đích.

### Ghi chú

**Chung quyền, chung luật với Khoá.** Ai khoá được một người thì đã đá được người đó ra — khoá cũng xoay stamp (§8). Hai
phép kiểm của Khoá ở `UserPrivilegeGuard` dùng lại nguyên; không luật riêng. Buộc đăng xuất khác Khoá ở chỗ người đó
**đăng nhập lại được ngay**.

**Nhật ký:** một dòng `core.user.session_revoke`, đích `core.user`, ghi tường minh qua `IAuditTrail` — `AuditLogInterceptor`
không phân biệt được stamp xoay vì thao tác này với stamp xoay vì khoá hay đặt lại mật khẩu.

**Không hàng loạt.** Người dùng mô tả *buộc đăng xuất một người*.

Tự đăng xuất mọi máy của chính mình: [`auth.md`](auth.md) §4 — cùng phép xoay.
