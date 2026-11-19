---
kind: luat
scope: core
verified: chua-doi-chieu
---

# `N1` — Tạo một người dùng mới

> 🚧 **ĐÃ CHỐT — ĐANG THI CÔNG** ([ADR-0159](../adr/0159-quyen-theo-man-hinh-va-thao-tac-tren-danh-muc-co-san-trang-chi-tiet-vai-tro-thay-ma-tran-form-nguoi-dung-mang-vai-tro-van-hanh-toan-quyen-moi-don-vi.md)).
>
> | Có thật hôm nay | Sẽ thành |
> | --- | --- |
> | Khoá `core.user.write`, vai trò gửi kèm tuỳ chọn và cần `core.user.role.assign`; neo ở mục *Đối chiếu với `src/`* cuối tệp, đối chiếu 2026-10-06 | §1–§6 dưới: khoá `core.user.create` **và** `core.user.assign-role`; ít nhất một vai trò, bắt buộc |

> Vì hệ **không có đăng ký**, đây là đường **duy nhất** một tài khoản thường ra đời. Ba đường còn lại sinh tài khoản đều là đường đặc quyền: lệnh bootstrap (`V1`), tạo đơn vị (`V2`), và tạo quản trị mới cho đơn vị đã có ([`../contracts/tenants.md`](../contracts/tenants.md) §6).

---

## 1. Ai bắt đầu, ở đâu

Quản trị đơn vị, từ màn danh sách người dùng — nút *Thêm*, form có ô chọn nhiều vai trò.

## 2. Điều kiện trước

| Cần có | Ghi chú |
| --- | --- |
| Quyền `core.user.create` **và** `core.user.assign-role` | Vai trò bắt buộc, nên tạo luôn là gán. Thiếu một trong hai thì nút *Thêm* ẩn |
| Ít nhất một vai trò đã có quyền | Luồng `P1`. Đơn vị mới chưa có vai trò nào — Core không seed vai trò —, form hiện thông báo kèm đường tới *Thêm vai trò* |
| Mật khẩu tạm do quản trị tự gõ, đạt chính sách | Chính sách **giống nhau ở mọi môi trường**, luật **S9** |

## 3. Các bước

| # | Ai làm | Hệ thống làm gì | Chi tiết ở |
| --- | --- | --- | --- |
| 1 | Quản trị | `POST /api/v1/core/users` với tên đăng nhập, email, họ tên, **mật khẩu tạm do quản trị tự gõ**, và **một tới 50 vai trò** | [`../contracts/users.md`](../contracts/users.md) §5 |
| 2 | BE | Chặn vai trò trùng; kiểm vai trò tồn tại và luật 1 — **trước** khi tạo gì | cùng trên · §2 |
| 3 | BE | Tạo tài khoản qua `UserManager`, bật cờ buộc đổi mật khẩu, gán vai trò — **một transaction** | cùng trên |
| 4 | BE | Trả định danh tài khoản mới — **không** trả mật khẩu | cùng trên |
| 5 | Quản trị | Chuyển mật khẩu tạm cho người dùng | thủ công — xem luồng `D4` §6 |
| 6 | Người dùng | Đăng nhập (`D1`), rồi buộc đổi mật khẩu (`D2`) | |

### Vì sao quản trị tự gõ mật khẩu tạm

Hệ **không giả định có kênh gửi email**. Việc cấp tài khoản không phụ thuộc vào SMTP có chạy hay không — quan trọng với một hệ nội bộ, nơi việc cấp tài khoản thường diễn ra khi hai người đang ngồi cạnh nhau.

Mật khẩu tạm **không** đi ra ngoài qua phản hồi hay log: nó đi từ người gõ tới `UserManager` và dừng ở đó. Đánh đổi: nó đi qua tay quản trị, nên chỉ được sống tới lần đăng nhập đầu — cờ buộc đổi mật khẩu ép điều đó.

### Vì sao vai trò bắt buộc ngay lúc tạo

Tài khoản không vai trò đăng nhập được mà không làm được gì, và không lỗi nào nói vì sao. Đòi ít nhất một vai trò ở chính lần tạo bỏ hẳn ca đó.

## 4. Hỏng ở đâu — và ai thấy gì

> 📖 Loại lỗi và HTTP status của từng mã: [`../contracts/users.md`](../contracts/users.md) §5. Bảng dưới chỉ giữ `code`.

| Ca | Mã lỗi | Thấy gì |
| --- | --- | --- |
| Không chọn vai trò nào | `CORE.VALIDATION.FAILED` — `RoleIds` mã `CORE.VALIDATION.REQUIRED` | Lỗi tại ô vai trò |
| Identity từ chối | `CORE.USER.CREATE_FAILED` | Lý do ở `fieldErrors` — thường là mật khẩu tạm không đạt chính sách |
| Tên đăng nhập hoặc email đã có | `CORE.USER.USERNAME_DUPLICATED` · `CORE.USER.EMAIL_DUPLICATED` | Trùng **trong đơn vị này** ([`../wiki-core/be/17-multi-tenant.md`](../wiki-core/be/17-multi-tenant.md) §11) |
| Tên đăng nhập là tên dành riêng của hệ | `CORE.VALIDATION.FAILED`, mã `CORE.USER.USERNAME_RESERVED` ở `fieldErrors` | Lỗi tại ô tên đăng nhập ([`../contracts/users.md`](../contracts/users.md) §5, *Ghi chú*) |
| Thiếu quyền | `CORE.AUTH.FORBIDDEN` | Thiếu `core.user.create` hoặc `core.user.assign-role` |
| Danh sách vai trò có một vai trò lặp lại | `CORE.USER.DUPLICATE_ROLE_ENTRY` | Xét trước mọi mã riêng khác. Không tạo tài khoản nào |
| Một vai trò không tồn tại | `CORE.USER.ROLE_NOT_FOUND` | Không tạo tài khoản nào |
| Vai trò mang quyền người tạo không có | `CORE.USER.ROLE_ESCALATION_FORBIDDEN` | Luật 1 ở [`../contracts/users.md`](../contracts/users.md) §2. Không tạo tài khoản nào |
| Chọn một vai trò chưa tick quyền nào | không có mã lỗi | 🛑 Tài khoản đăng nhập được rồi **không làm được gì**. Trang chi tiết vai trò cho thấy bảng quyền trống (`P1`) |

Xoá người dùng là xoá mềm, giữ tên đăng nhập — [`../contracts/users.md`](../contracts/users.md) §10.

## 5. Quan hệ với đơn vị

**Thuộc đơn vị.** Tài khoản mới mang `tenant_id` của đơn vị người tạo đang làm việc — không có ô chọn đơn vị trên form, và **không nên có**: cho quản trị đơn vị A tạo tài khoản ở đơn vị B là mở đúng cánh cửa mà mô hình này đóng. Tài khoản vận hành đang làm việc trong một đơn vị ([`../contracts/tenants.md`](../contracts/tenants.md) §7) tạo tài khoản ở đơn vị đó.

## 6. Câu chưa trả lời được

Không còn câu riêng của luồng này. Kênh chuyển mật khẩu tạm tới người dùng là câu hỏi chung, giữ ở luồng `D4` §6.

---

## Đối chiếu với `src/`

Neo **có thật hôm nay** — vai trò tuỳ chọn, trước lô thi công ADR-0159; đối chiếu 2026-10-06. Đường dẫn BE tính từ `src/BE/Core/`, FE từ `src/FE/src/app/platform/quan-tri/nguoi-dung/`. Lô thi công thay bảng này bằng neo của §3.

| Bước, ca | Neo bằng chuỗi |
| --- | --- |
| Bước 1 — route, quyền `core.user.write`, vai trò gửi kèm tuỳ chọn | `CoreAndSkill.Core.Web/Controllers/UsersController.cs`: `[RequirePermission(CorePermissions.UserWrite)]` trên `Create`, `public sealed record CreateUserRequest(string UserName, string Email, string FullName, string TempPassword, IReadOnlyList<Guid>? RoleIds);` |
| Tên dành riêng | `CoreAndSkill.Core.Application/Users/CreateUserCommandValidator.cs`: `.NotReservedUserName();` |
| Thứ tự phép kiểm khi gửi kèm vai trò | `CoreAndSkill.Core.Application/Users/CreateUserCommandHandler.cs`: `UserRoleAssignmentRules.EnsureNoDuplicateRoleIds(command.RoleIds)` đứng đầu, rồi `if (!callerPermissions.Contains(CorePermissions.UserRoleAssign))`, rồi hai phép trùng `UserErrors.UsernameDuplicated`, `UserErrors.EmailDuplicated`, rồi `UserErrors.RoleNotFound` và `escalation.Check(roleId)` |
| Bước 2–3 — tạo qua `UserManager`, cờ buộc đổi mật khẩu | `CoreAndSkill.Core.Infrastructure/Identity/UserAdminService.cs`: `var user = AppUser.NewAccount(input.UserName, input.Email, input.FullName);`, `userManager.CreateAsync(user, input.TempPassword)`; cờ đặt ngay trong `NewAccount` (`AppUser.cs`: `MustChangePassword = true,`), lưu cùng lượt tạo |
| Bước 4 — chỉ trả định danh | `CoreAndSkill.Core.Application/Common/CreatedIdDto.cs`: `public sealed record CreatedIdDto(Guid Id);` |
| Bước 6 — tạo và gán vai trò cùng một transaction | `CreateUserCommandHandler.cs`: `userAdmin.GrantInitialRolesAsync(createResult.Value, command.RoleIds, ct)` trong cùng handler; transaction ở `CoreAndSkill.Core.Application/Common/Behaviors/TransactionBehavior.cs`: `return new TransactionOutcome<TResponse>(response, response.IsSuccess);` |
| FE — tạo từ màn danh sách, kèm vai trò | `pages/danh-sach/danh-sach-nguoi-dung.page.html`: `<app-hop-tao-nguoi-dung`; `state/tao-nguoi-dung.store.ts`: `roleIds: this.fb.control<readonly string[]>([]),` |
