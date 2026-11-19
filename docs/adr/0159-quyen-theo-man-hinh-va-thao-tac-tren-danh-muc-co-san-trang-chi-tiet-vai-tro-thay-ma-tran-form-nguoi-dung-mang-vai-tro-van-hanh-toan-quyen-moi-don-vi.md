---
kind: quyet-dinh
scope: core
verified: chua-doi-chieu
---

# ADR-0159 — Phân quyền theo màn hình × thao tác trên hai bảng danh mục có sẵn, mỗi màn là một tài nguyên, khoá `<màn>.read` mở cả menu lẫn tuyến; trang chi tiết vai trò thay ma trận chung; form Thêm, Sửa người dùng mang vai trò, bỏ endpoint gán vai trò riêng; quản trị đơn vị giữ cờ bypass, toàn quyền trong đơn vị mình; tài khoản vận hành được toàn quyền ở mọi đơn vị qua chế độ làm việc trong một đơn vị

> **Trạng thái:** Đã chấp nhận (2026-11-18)
>
> **Sửa tại chỗ cùng ngày, trước khi có dòng mã hay tài liệu nào dựa vào:** bản đầu để mười một câu chờ người dùng; người dùng trả lời cùng ngày, và bổ sung màn *Nhật ký hoạt động* vào danh mục. Lần sửa thứ hai cùng ngày: người dùng đổi câu trả lời Q10 sau khi nghe cái giá — quản trị đơn vị không vào khu Đơn vị. Câu trả lời ghi ở mục *Người dùng trả lời*; các quyết định viết theo đó.

## Bối cảnh

### Người dùng nói ngày 2026-11-18, sau khi test tay

- *"tôi đang muốn phân quyền theo màn hình, nhưng phân quyền hiện tại toàn phân quyền theo cái gì vậy"*
- *"người dùng khi thêm mới không dropdown chọn vai trò được"*
- *"Không cho update sửa vai trò"*
- *"tôi cần nắm nghiệp vụ của toàn bộ core và sẽ tiến hành chỉnh sửa trong đợt này"*
- *"super admin và admin phải có toàn quyền xem được tất cả màn hình chứ không hạn chế như bây giờ"*
- *"Toàn quyền bất kể ở đơn vị nào"*; rồi *"super admin được cấp full quyền mọi đơn vị, và là vị trí mạnh nhất ở mỗi repo"*
- *"tôi muốn các chức năng cơ bản nhất cho bộ core này"* — Core giữ mức cơ bản: đăng nhập, quản trị tạo tài khoản, phân quyền; không thêm nghiệp vụ mới.

### Người dùng đã chốt qua câu hỏi có đề xuất

1. **Kiểu quyền là màn hình × thao tác.** Mỗi màn một hàng; cột là thao tác — Xem, Thêm, Sửa, Xoá, Xuất, Nhập, và thao tác riêng như Khoá, Đặt lại mật khẩu. Có *Xem* thì thấy menu và vào được màn. Module mới chỉ cần khai màn và thao tác là tự hiện trong bảng quyền.
2. **Form Thêm và form Sửa người dùng đều có ô chọn nhiều vai trò, bắt buộc ít nhất một.** Bỏ mục *Gán vai trò* riêng. Người thiếu quyền gán vai trò thấy ô chỉ đọc, không bị ẩn.
3. **Trang chi tiết vai trò:** tên và mô tả sửa được; bảng quyền màn × thao tác của riêng vai trò đó, tick rồi Lưu; danh sách người dùng thuộc vai trò. **Bỏ màn Ma trận phân quyền chung.**
4. **Quản trị đơn vị và tài khoản vận hành có toàn quyền;** tài khoản vận hành toàn quyền ở mọi đơn vị.
5. **Thêm màn *Nhật ký hoạt động* vào Core** — ai, lúc nào, làm gì, trên đối tượng nào, có lọc. API đọc và màn xem do một ADR riêng chốt; ADR này chỉ chốt khoá quyền của màn.

### Người dùng trả lời ngày 2026-11-18

| Câu | Trả lời |
| --- | --- |
| Q1 — tài khoản vận hành làm việc ở đơn vị khác thế nào | Người dùng gõ *"super admin được cấp full quyền mọi đơn vị, và là vị trí mạnh nhất ở mỗi repo"*. Phiên chính chọn phương án (1) — làm việc trong một đơn vị mỗi lúc — vì nó cho toàn quyền mà không phá cách ly; đã báo, người dùng chưa phản đối. **Cách hiểu của phiên chính:** theo câu *"vị trí mạnh nhất"*, tài khoản vận hành đang làm việc trong một đơn vị thao tác được cả lên tài khoản mang cờ của đơn vị đó |
| Q2 — thao tác chuẩn | Xem, Thêm, Sửa, Xoá, Xuất, Nhập; người dùng đã duyệt mẫu có đúng các cột này |
| Q3 — Core seed vai trò mặc định | Không |
| Q4 — Trang chủ, Hồ sơ có cột Xem | Không |
| Q5 — Thêm người dùng khi thiếu Gán vai trò | Không — Thêm đòi cả hai khoá |
| Q6 — quản trị đơn vị bắt buộc mang vai trò | Không — miễn |
| Q7 — tick một thao tác tự tick Xem | Có, chỉ ở FE |
| Q8 — người có Phân quyền cấp được khoá mình không có | Có — giữ ADR-0051 |
| Q9 — khoá, đặt lại mật khẩu, xoá tài khoản mang cờ | Giữ luật 4–6, trừ ngoại lệ của tài khoản vận hành ở Q1 |
| Q10 — quản trị đơn vị bị hạn chế ở đâu | Quản trị đơn vị toàn quyền trong đơn vị mình. Câu chốt, sau khi nghe cái giá của phương án *admin cũng quản lý đơn vị*: *"admin nào thì quản lý đơn vị của admin đó, chỉ có superadmin là toàn quyền ở tất cả đơn vị"* — quản trị đơn vị **không** vào khu Đơn vị |
| Q11 — module ví dụ trong bảng quyền | Có — màn *Học sinh* cùng sáu thao tác chuẩn, nút ẩn hiện theo quyền, kèm một script database nhỏ chỉ cho bản dev |

### Hiện trạng đọc ngày 2026-11-18

| Đo gì | Kết quả |
| --- | --- |
| Danh mục quyền Core | Khuôn `<tài nguyên>.<thao tác>` ở `src/BE/Core/CoreAndSkill.Core.Infrastructure/Permissions/CorePermissionCatalogSource.cs`, chuỗi `new(CorePermissions.UserWrite, CoreResourceKeys.User, "write"`. Đếm: `grep -c 'new(CorePermissions\.' <tệp đó>`. Hàng là `permission_resource`, ô là `permission` ([`../database/schema-core.md`](../database/schema-core.md) §5.1, §5.2) — mô hình đã là *tài nguyên × thao tác*; `core.user.role`, `core.permission`, `core.menu` là tài nguyên không có màn riêng |
| Một khoá gộp nhiều thao tác | `core.user.write` gác cả tạo lẫn sửa — `src/BE/Core/CoreAndSkill.Core.Web/Controllers/UsersController.cs`, chuỗi `[RequirePermission(CorePermissions.UserWrite)]`; `core.role.write` gác tạo, sửa, xoá vai trò — `RolesController.cs` cùng thư mục, chuỗi `[RequirePermission(CorePermissions.RoleWrite)]` |
| Khoá không endpoint nào hỏi | `grep -rn 'CorePermissions\.Menu' src/BE --include=*.cs` chỉ in hai dòng của tệp danh mục |
| Ma trận chung | `src/BE/Core/CoreAndSkill.Core.Web/Controllers/PermissionsController.cs`, chuỗi `[HttpPut("matrix")]`; FE `src/FE/src/app/platform/quan-tri/phan-quyen/services/phan-quyen.service.ts`, chuỗi `'/core/permissions/matrix'` — chỗ duy nhất FE gọi `/core/permissions` |
| Menu | `src/BE/Core/CoreAndSkill.Core.Infrastructure/Menu/MenuQueryService.cs`: bước 1 chuỗi `effectivePermissions.Contains(code)`, bước 2 chuỗi `db.MenuItemRoles`. Không đường nào ghi `menu_item_role`: `grep -rln 'MenuItemRole\.Create\|MenuItemRoles\.Add' src/BE --include=*.cs` chỉ in một tệp test đơn vị |
| Tuyến FE | `src/FE/src/app/platform/quan-tri/vai-tro/vai-tro.routes.ts`, chuỗi `permissionGuard('core.role.read')`; khu đơn vị gác bằng cờ — `src/FE/src/app/core/guards/system-operator.guard.ts`, chuỗi `auth.laVanHanhHeThong()` |
| Sửa người dùng | `src/BE/Core/CoreAndSkill.Core.Application/Users/UpdateUserCommand.cs`, chuỗi `record UpdateUserCommand(Guid Id, string Email, string FullName, string? Version)`; gán vai trò đi `UsersController.cs`, chuỗi `[HttpPut("{id:guid}/roles")]` |
| Ô vai trò khi tạo | `src/FE/src/app/platform/quan-tri/nguoi-dung/pages/danh-sach/danh-sach-nguoi-dung.page.ts`, chuỗi `this.auth.coQuyen('core.user.role.assign') && this.loc.coQuyenXemVaiTro()` |
| Đơn vị mới không có vai trò | `src/BE/Core/CoreAndSkill.Core.Infrastructure/Tenants/CoreTenantSeedSource.cs`, chuỗi `public IReadOnlyCollection<SeedRole> GetRoles() => [];` |
| Vai trò | `src/BE/Core/CoreAndSkill.Core.Application/Roles/UpdateRoleCommand.cs`, chuỗi `record UpdateRoleCommand(Guid Id, string Name, string? Version)`; cột mô tả không đường nào ghi — `src/BE/Core/CoreAndSkill.Core.Infrastructure/Identity/AppRole.cs`, chuỗi `public string? Description { get; private set; }`; `src/FE/src/app/platform/quan-tri/vai-tro/pages/` chỉ có `danh-sach` |
| Khu đơn vị | Endpoint gác `[RequireSystemOperator]` ([`../contracts/tenants.md`](../contracts/tenants.md)); đơn vị của người gọi đi vào nhật ký xuyên đơn vị — `src/BE/Core/CoreAndSkill.Core.Infrastructure/Tenants/TenantProvisioningService.cs`, chuỗi `var callerTenantId = tenantContext.TenantId;` |
| Mục menu khu đơn vị | Chỉ ở đơn vị hệ thống, không khoá — `CoreTenantSeedSource.cs`, chuỗi `new("he-thong-don-vi", "menu.he-thong-don-vi", "building", "/he-thong/don-vi", null, 100, null, null)` |
| Seed lại cho đơn vị đã có | `src/BE/Core/CoreAndSkill.Core.Web/Commands/CoreCommandRunner.cs`, chuỗi `case "seed-tenant-defaults":` ([ADR-0157](0157-database-core-va-module-da-tach-du-an-ha-nguon-them-module-theo-mot-muc-runbook-may-dev-mot-lenh-vao.md)) — chỉ thêm phần thiếu |
| Script module | Lệnh cài và lệnh máy dev áp `database/scripts/core/*.sql` rồi `database/scripts/modules/*/*.sql` ([`../database/script-runbook.md`](../database/script-runbook.md) §1.1 hàng 5) |

### Vì sao quản trị đơn vị và tài khoản vận hành thấy mình bị hạn chế — điều đọc được từ mã

**Quản trị đơn vị** mang `has_permission_bypass`, và cờ được tính ở mọi chỗ quyết hiển thị: `src/BE/Core/CoreAndSkill.Core.Infrastructure/Permissions/PermissionChecker.cs`, chuỗi `if (hasBypass)`, trả mọi mã trong `core.permission`; `/auth/me` lấy từ cùng bộ đó — `src/BE/Core/CoreAndSkill.Core.Application/Auth/SessionDtoFactory.cs`, chuỗi `GetEffectivePermissionsAsync(userSummary.Id, ct)`; menu cũng vậy; FE `coQuyen` đọc đúng tập đó — `src/FE/src/app/core/auth/auth.service.ts`, chuỗi `return this.tapQuyen().has(ma);`. Chỗ quản trị đơn vị không làm được: khu `/he-thong` (cờ vận hành), luật 3–6 ở [`../contracts/users.md`](../contracts/users.md) §2, ô vai trò rỗng vì đơn vị chưa có vai trò, và mã thiếu trong database (database chưa áp script `0012` không có `core.user.delete`).

**Tài khoản vận hành** mang `is_system_operator`, cấm mang bypass — `src/BE/Core/CoreAndSkill.Core.Web/Commands/CoreCommandRunner.cs`, chuỗi `AdminIsSystemOperator: true,`; `TenantProvisioningService.cs`, chuỗi `EnsureSystemTenantAdminIsOperator`. Không vai trò (M9) nên tập quyền rỗng: menu chỉ còn *Trang chủ* và *Đơn vị*.

### Va chạm với quyết định cũ

| ADR | Câu đang bị chạm |
| --- | --- |
| [0013](0013-multi-tenant.md) | *"Một tài khoản thuộc đúng một đơn vị … không cần đổi tenant giữa phiên"*; không tài khoản nào đọc được dữ liệu nghiệp vụ của đơn vị khác |
| [0017](0017-khu-quan-tri-he-thong.md) | Khu hệ thống chỉ của tài khoản vận hành, và tài khoản đó *không thấy dữ liệu nghiệp vụ*; phương án B *một tài khoản nhìn và sửa được mọi đơn vị* bị loại là *tệ nhất*. Điều kiện lật: *ADR mới, kèm cơ chế ghi vết và giới hạn thời gian* |
| [0021](0021-hai-co-dac-quyen-la-hai-cot-loai-tru.md) | Bảng hai cờ: bypass *không thấy danh sách đơn vị*; tài khoản vận hành *không thấy dữ liệu nghiệp vụ*; bypass là *nhánh duy nhất* bỏ qua ma trận |
| [0024](0024-ba-muc-khai-bao-phan-quyen-endpoint.md) | `[RequireSystemOperator]` là mức của khu hệ thống |
| [0029](0029-dat-lai-mat-khau-ho-va-khoi-phuc-xuyen-don-vi.md) | *Người vận hành* khôi phục tài khoản quản trị *— và chỉ việc đó* |
| [0051](0051-permission-write-la-khoa-goc-cua-don-vi.md) | Khoá gốc mang tên `core.permission.write`, ghi qua `PUT …/matrix` |
| [0082](0082-gan-vai-tro-dung-token-cua-tai-khoan.md) | Cơ chế token nằm trên `PUT /users/{id}/roles` |
| [0085](0085-khoa-tai-khoan-mang-co-bypass-luon-bi-chan.md) | Luật 4 luôn chặn đích mang bypass, *bất kể người gọi* |
| [0122](0122-don-vi-he-thong-duoc-seed-mot-muc-menu-toi-he-thong-don-vi-moi-tai-khoan-cua-no-mang-co-van-hanh.md) | Mục `he-thong-don-vi` chỉ ở đơn vị hệ thống, không khoá; luật M17 |
| [0155](0155-repo-core-chua-mot-module-mau-giao-dien-chi-fe-chi-ban-dev-du-lieu-trong-bo-nho-menu-them-bang-tep-lap-rap-chi-dev.md) | Quyết định 3 *không khoá quyền*, quyết định 10 *không kiểm quyền* |
| [`../database/schema-core.md`](../database/schema-core.md) §5.2 ràng buộc 1 | *Một khoá đã phát hành thì không đổi tên* |

## Quyết định

### A. Danh mục quyền — màn hình × thao tác, trên hai bảng danh mục có sẵn

1. **Một màn là một tài nguyên.** Không thêm bảng, không thêm cột. `core.permission_resource` là *màn hình của bảng quyền* — hàng; `core.permission` là ô — thao tác của màn. Nhãn hàng: `name_key`; thứ tự: `display_order`; nhóm theo `module_key` — `null` là nhóm Core, mỗi module một nhóm; nhãn nhóm là khoá dịch `permission.group.<moduleKey>`, Core dùng `permission.group.core`. Hàng luôn dựng từ dòng danh mục trong database, không từ menu ([`../contracts/permissions.md`](../contracts/permissions.md) §2).
2. **Thao tác chuẩn — người dùng chốt:** `read` (Xem), `create` (Thêm), `update` (Sửa), `delete` (Xoá), `export` (Xuất), `import` (Nhập), đúng thứ tự đó. Mọi `action` khác là thao tác riêng, đứng sau theo `display_order`.
   - Tập này là một hằng ở `Core.Application`, cạnh `IPermissionCatalogSource`. FE nhận cờ `isStandard` từ API, không giữ bản sao.
   - Màn không khai một thao tác chuẩn thì ô đó trống, không có ô tick.
   - Kiểm lúc khởi động, cùng chỗ với phép kiểm danh mục đang có (`PermissionCatalogValidationHostedService`): mỗi tài nguyên **cấp được qua vai trò** có đúng một khoá `read`.
   - Tick một thao tác tự tick *Xem* của cùng màn; bỏ *Xem* tự bỏ cả hàng. Chỉ ở FE; BE không chặn (Q7).
   - Trang chủ, Hồ sơ cá nhân không có hàng (Q4): mục menu không khoá hiện cho mọi người đã đăng nhập.
3. **Mã giữ khuôn `<màn>.<thao tác>`; Core đổi những mã không khớp màn.** Bảng dịch là quyết định, và là đầu vào của bước di trú (quyết định 9):

   | Mã hôm nay | Mã sau | Màn · cột |
   | --- | --- | --- |
   | `core.user.read`, `core.user.delete`, `core.user.export` | giữ | Người dùng · Xem, Xoá, Xuất |
   | `core.user.lock`, `core.user.reset-password` | giữ | Người dùng · riêng: Khoá (gồm mở khoá), Đặt lại mật khẩu |
   | `core.user.write` | `core.user.create` + `core.user.update` | Người dùng · Thêm, Sửa |
   | `core.user.role.assign` | `core.user.assign-role` | Người dùng · riêng: Gán vai trò |
   | `core.role.read` | giữ | Vai trò · Xem |
   | `core.role.write` | `core.role.create` + `core.role.update` + `core.role.delete` | Vai trò · Thêm, Sửa, Xoá |
   | `core.permission.read` | gộp vào `core.role.read` | Xem quyền của vai trò là xem vai trò |
   | `core.permission.write` | `core.role.grant` | Vai trò · riêng: Phân quyền — khoá gốc của ADR-0051 |
   | `core.menu.read`, `core.menu.write` | bỏ | Không endpoint nào hỏi |
   | — | `core.audit.read` | Nhật ký hoạt động · Xem — màn mới, người dùng chốt |
   | — | `core.tenant.manage` | Đơn vị — **khoá đặc quyền**, quyết định 4 |

   Ba tài nguyên `core.user.role`, `core.permission`, `core.menu` bỏ; hai tài nguyên `core.audit`, `core.tenant` thêm. Ràng buộc 1 của `schema-core.md` §5.2 được nới **một lần, cho đúng bảng trên**. Ràng buộc 3 (*tách khoá theo sức phá hoại*) giữ: Khoá, Đặt lại mật khẩu, Gán vai trò, Phân quyền vẫn là cột riêng.

   **Nhật ký hoạt động không có `core.audit.export` ở đợt này.** Người dùng chọn *chức năng cơ bản nhất*; một endpoint xuất kéo theo dấu chống giả mạo, allowlist cột, dòng nhật ký của chính lần xuất (S20, B17, B37). Thêm sau là một khoá, một migration — đảo được. ADR của màn Nhật ký trỏ tới `core.audit.read`; nó muốn có xuất thì khai `core.audit.export` trong chính nó.
4. **Khoá đặc quyền `core.tenant.manage` — không cấp được qua vai trò.** Tài nguyên `core.tenant` mang đúng một khoá này. Danh sách khoá đặc quyền là một hằng ở `Core.Application`; khoá trong danh sách đó:
   - không có hàng trong bảng quyền của vai trò, `PUT …/permissions` từ chối nó (`CORE.PERMISSION.NOT_FOUND`);
   - bị bộ kiểm quyền **bỏ qua ở nhánh vai trò** — một dòng cấp chèn bằng SQL tay cũng không mở được gì;
   - chỉ đến **tài khoản vận hành** (quyết định 19). Tài khoản mang `has_permission_bypass` có toàn danh mục **trừ** khoá đặc quyền — nhánh bypass của bộ kiểm quyền cũng bỏ qua chúng.

   Vì sao một khoá, không giữ `[RequireSystemOperator]` cho khu Đơn vị: mục menu, tuyến FE, endpoint gác bằng cùng một khoá theo quyết định 5, không rẽ nhánh theo cờ ở FE; tài khoản vận hành đang làm việc trong một đơn vị vẫn thấy mục Đơn vị ở menu của đơn vị đó. Bất biến *ma trận không cấp được quyền hệ thống* của ADR-0017 cơ chế 2 giữ nguyên bằng ba điểm trên.
5. **Một chuỗi khoá `<màn>.read` nối bốn chỗ:** mục menu khai `RequiredPermissionCode` bằng khoá đó (`ITenantSeedSource`); tuyến FE gác `permissionGuard('<màn>.read')`; endpoint đọc mang `[RequirePermission]` cùng khoá; danh mục khai nó. Có *Xem* thì thấy menu và vào được màn. Ngoại lệ duy nhất: mục và tuyến khu đơn vị gác bằng `core.tenant.manage`.
   - Cổng: B7 canh khoá Core. `TenantSeedValidator` thêm phép: mục có `route` và có khoá thì khoá mang `action = read` hoặc là khoá đặc quyền.
   - Tuyến FE ↔ danh mục: review canh, như hôm nay.
6. **Module khai màn bằng seam đang có:** `IPermissionCatalogSource`; dòng vào `core.permission` qua migration của module (ngoại lệ E6, [`../database/migration-policy.md`](../database/migration-policy.md)); menu qua `ITenantSeedSource`. Màn của module tự hiện trong bảng quyền. Đơn vị có từ trước khi lắp module nhận mục menu khi người vận hành chạy `core seed-tenant-defaults`.
7. **Module ví dụ `sample-catalog` vào bảng quyền — người dùng chốt (Q11).** Sửa một phần [ADR-0155](0155-repo-core-chua-mot-module-mau-giao-dien-chi-fe-chi-ban-dev-du-lieu-trong-bo-nho-menu-them-bang-tep-lap-rap-chi-dev.md) quyết định 3, 10:
   - Màn `sample-catalog.students` — module `sample-catalog`, sáu thao tác chuẩn. Dòng vào `core.permission_resource`, `core.permission` bằng **một script SQL** ở `database/scripts/modules/sample-catalog/0001__sample-catalog__…`, khuôn script module ([`../database/script-runbook.md`](../database/script-runbook.md) §1.1 hàng 3): khối tự chặn, `ON CONFLICT … DO NOTHING`, id cố định, khối ghi lịch sử với `owner` `sample-catalog`. Không migration, không C#: module vẫn không có BE.
   - Không nguồn C# nào khai khoá đó, nên phép kiểm khởi động và B7 không thấy nó; bảng quyền thấy vì hàng dựng từ database. Tài khoản mang bypass nhận khoá đó như mọi khoá trong `core.permission`.
   - FE: tuyến gác `permissionGuard('sample-catalog.students.read')`; nút Thêm, Sửa, Xoá, Xuất, Nhập ẩn hiện theo `coQuyen`; `SampleCatalogMenuService` chỉ nối mục *Học sinh* khi có khoá `read`, và chỉ nối nút cha *Danh mục* khi có con. Nhãn màn, nhãn nhóm `permission.group.sample-catalog` ở `src/FE/public/i18n-sample/vi.json`.
   - **"Chỉ cho bản dev" giữ bằng quy ước, không bằng cơ chế:** lệnh cài database áp mọi `database/scripts/modules/*/*.sql`, kể cả script này. Repo Core không có bản cài cho người dùng thật; dự án hạ nguồn xoá script cùng module ([`../quy-uoc/repo-artifact.md`](../quy-uoc/repo-artifact.md) §15.6). Một bản cài `production` của repo Core có hàng *Học sinh* trong bảng quyền mà không có màn.
8. **Gỡ `core.menu_item_role` và bước 2 của thứ tự lọc menu.** Không đường nào ghi bảng đó, và một đường hiện menu theo vai trò nằm ngoài bảng quyền là đường người dùng không nhìn thấy. Lọc menu còn hai bước: mục có khoá hiện ⇔ có khoá; mục không khoá hiện cho mọi người đã đăng nhập. Mục `quan-tri-phan-quyen` bỏ khỏi `CoreTenantSeedSource`; mục `he-thong-don-vi` dời vào danh sách chung của Core, mang khoá `core.tenant.manage` — mọi đơn vị nhận nó, chỉ tài khoản mang cờ thấy nó. Danh sách riêng của đơn vị hệ thống (ADR-0122 điểm 2) rỗng và gỡ.
9. **Di trú dữ liệu: một migration Core cùng script `0013`, rồi một migration riêng gỡ `menu_item_role` (script `0014`).** Lượt đầu, trong một transaction:
   - seed khoá mới, tài nguyên mới ([`../database/migration-policy.md`](../database/migration-policy.md) §4.1 điều kiện 1–2);
   - với mỗi dòng cấp **còn hiệu lực** của một khoá bị đổi, thêm dòng cấp của khoá mới theo bảng quyết định 3, bỏ qua dòng đã có;
   - xoá mềm dòng cấp của khoá cũ;
   - xoá mềm mục menu `quan-tri-phan-quyen` ở mọi đơn vị; đặt `required_permission_id` của mục `he-thong-don-vi` đang có về `core.tenant.manage`;
   - xoá mềm khoá cũ và ba tài nguyên cũ.

   **Ngoại lệ có tên** của luật *migration chỉ seed danh mục*: nó ghi dữ liệu đơn vị. Chấp nhận vì phép dịch là hàm trên **mã quyền**, không trên tên vai trò — điều kiện 4 của §4.1 vẫn giữ; tách sang tệp bù thì có một khoảng mọi vai trò mất quyền ở khoá đổi. Migration không ghi nhật ký kiểm toán. Đơn vị nghiệp vụ đã có nhận mục `he-thong-don-vi` khi người vận hành chạy `core seed-tenant-defaults`. Cách B7 nhận một khoá bị bỏ có chủ đích do `backend-expert` dựng cùng lượt, không nới phép so hai chiều.

### B. Hợp đồng API

10. **Quyền của một vai trò — thay ma trận.**
    - `GET /api/v1/core/roles/{id}/permissions`, quyền `core.role.read`: `version` của vai trò và mọi màn cấp được qua vai trò, mỗi màn mang `resourceKey`, `nameKey`, `moduleKey`, `displayOrder` và các thao tác — `permissionId`, `code`, `action`, `nameKey`, `isStandard`, `granted`.
    - `PUT /api/v1/core/roles/{id}/permissions`, quyền `core.role.grant`: thân `{ version, entries: [{ permissionId, granted }] }`, **phủ đủ** các khoá cấp được — vắng mặt là lỗi client, không phải thu hồi. Trả `version` mới.
    - Token là `concurrency_stamp` của **vai trò**, so-và-đổi bằng một câu `UPDATE` có điều kiện trên `core.app_role` trước mọi thay đổi `role_permission` — cùng lý lẽ [ADR-0082](0082-gan-vai-tro-dung-token-cua-tai-khoan.md). Đổi tên và đổi quyền dùng chung một token.
    - Lỗi giữ `CORE.PERMISSION.ENTRIES_INCOMPLETE`, `DUPLICATE_ENTRY`, `NOT_FOUND`; `CORE.ROLE.NOT_FOUND` 404; lệch token là `CORE.CONCURRENCY.CONFLICT`; mã giữ bất biến *đường sửa* là `CORE.PERMISSION.SYSTEM_ROLE_CANNOT_LOSE_GRANT`.
    - Nhật ký giữ S17, S18, [ADR-0052](0052-ghi-ma-tran-phan-quyen-luon-vao-nhat-ky-kiem-toan.md), [ADR-0054](0054-o-ma-tran-chi-doi-bang-them-dong-va-xoa-mem.md); mã hành động giữ `core.permission.matrix_update`.
11. **Chi tiết vai trò.** `POST`, `PUT /roles/{id}` nhận `description` (tối đa 500 ký tự); `GET /roles`, `GET /roles/{id}` trả `description`. Thành viên đọc bằng `GET /api/v1/core/users?roleId={id}` đang có — khu thành viên đòi thêm `core.user.read`. Vai trò `is_system`: tên không đổi được, mô tả đổi được.
12. **Tạo và sửa người dùng mang vai trò — một lời gọi, một transaction.**
    - `POST /users`: quyền `core.user.create` **và** `core.user.assign-role` (Q5). `roleIds` bắt buộc, một tới 50 phần tử; rỗng hay `null` là `CORE.VALIDATION.FAILED`, `fieldErrors["RoleIds"]` mã `CORE.VALIDATION.REQUIRED`.
    - `PUT /users/{id}`: quyền `core.user.update`; thân thêm `roleIds` bắt buộc. Tập gửi lên bằng tập hiện tại thì không đòi `core.user.assign-role`; khác thì đòi, và luật 1, luật 2 xét trên phần thêm và phần gỡ. Cơ chế token của ADR-0082 dời nguyên vào endpoint này.
    - FE gửi lại tập hiện tại khi ô vai trò chỉ đọc. `roleIds` bắt buộc biến ca *form quên gửi vai trò* thành lỗi 400, không thành lệnh gỡ.
    - Nhật ký: sửa có đổi vai trò sinh hai dòng `core.user.update` và `core.user.role_assign`.
    - Gỡ `PUT /api/v1/core/users/{id}/roles`.
13. **Gỡ `PermissionsController` cả bốn action.**

### C. Luật

14. **Tối thiểu một vai trò** áp cho tài khoản không mang cờ, ở `POST`, `PUT /users`. Tài khoản mang `has_permission_bypass` được không có vai trò (Q6) — form hiện ô vai trò chỉ đọc, *Toàn quyền — quản trị đơn vị*. Tài khoản đang có không vai trò nào giữ nguyên tới lần sửa kế tiếp.
15. **Core không seed vai trò (Q3)** — luật S1. Đơn vị mới: quản trị đơn vị tạo vai trò → tick quyền → tạo người dùng chọn vai trò. Form Thêm khi đơn vị chưa có vai trò hiện thông báo kèm đường tới *Thêm vai trò*.
16. **Vai trò hệ thống** không xoá, không đổi tên, không mất `core.role.grant`.
17. **Không tự nâng quyền.** Gán vai trò qua form: luật 1, luật 2 giữ, áp trên phần chênh. Ghi quyền của vai trò: ADR-0051 giữ (Q8). Sửa tên, mô tả vai trò không xét leo thang.

### D. Toàn quyền — quản trị đơn vị và tài khoản vận hành

18. **Quản trị đơn vị = tài khoản mang `has_permission_bypass`: mọi thao tác trên mọi màn của đơn vị mình, gồm màn module** — người dùng chốt (Q10).
    - Tập quyền hiệu lực: toàn danh mục **trừ** khoá đặc quyền. Mã hôm nay đã cho toàn danh mục; lô BE 1 trừ khoá đặc quyền ra.
    - **Không** vào khu Đơn vị, không thấy đơn vị khác, không làm việc trong đơn vị khác. Khu Đơn vị chỉ của tài khoản vận hành — như [ADR-0017](0017-khu-quan-tri-he-thong.md); mọi endpoint của khu gác `[RequirePermission]` bằng `core.tenant.manage`, `[RequireSystemOperator]` còn đúng cho hai endpoint của quyết định 19.
    - Luật 3–6 giữ với quản trị đơn vị (Q9).
19. **Tài khoản vận hành = toàn quyền ở mọi đơn vị, qua chế độ làm việc trong một đơn vị mỗi lúc** — người dùng chốt hướng, phiên chính chọn cách (Q1).
    - `POST /api/v1/core/system/tenants/{id}/enter`, `POST /api/v1/core/system/tenants/leave`, mức `[RequireSystemOperator]`. `enter` nhận một đơn vị nghiệp vụ đang hoạt động, cấp lại cookie phiên mang thêm claim *đơn vị đang làm việc*; claim đơn vị gốc giữ. `leave` cấp lại cookie không có claim đó.
    - `HttpContextTenantContext` — chỗ duy nhất đọc đơn vị từ phiên — trả đơn vị đang làm việc **chỉ khi** phiên mang cờ vận hành; phiên khác bỏ qua claim. Bộ lọc truy vấn không đổi: vẫn lọc một đơn vị.
    - Tập quyền hiệu lực của tài khoản vận hành: ngoài chế độ làm việc — đúng `core.tenant.manage`; trong chế độ làm việc — toàn danh mục. Nhánh mới ở `PermissionChecker`, cạnh nhánh bypass. M9 giữ: quyền không đi qua vai trò.
    - **Vị trí mạnh nhất** (cách hiểu của phiên chính, Q1): trong chế độ làm việc, tài khoản vận hành khoá, đặt lại mật khẩu, xoá được tài khoản mang bypass của đơn vị đó — các vế *đích mang cờ* của luật 4, 5, 6 không chặn nó. Vế *chính mình* không áp vì tài khoản vận hành không thuộc đơn vị đó. Mọi người gọi khác: luật 4–6 nguyên vẹn.
    - Đường tra **chính người gọi** — cờ, security stamp, `/auth/me`, hồ sơ, đổi mật khẩu — tra theo đơn vị gốc, qua `IExecutionContextScope` hay bộ lọc có tên trong allowlist M5. Quên một đường thì hỏng theo chiều **đóng**.
    - Mỗi request trong chế độ làm việc đặt `CrossTenantActorScope` — `src/BE/Core/CoreAndSkill.Core.Infrastructure/Audit/CrossTenantActorScope.cs`, chuỗi `public sealed class CrossTenantActorScope` — nên mọi dòng nhật ký ở đơn vị đích mang `actor_tenant_id` (M14). `enter`, `leave` ghi hai dòng theo khuôn ADR-0029 §4.
    - Giới hạn thời gian ADR-0017 đòi: chế độ làm việc sống trong phiên — hết phiên, đăng xuất hay `leave` là hết; trần tuyệt đối của phiên áp nguyên.
    - FE: `/auth/me` trả đơn vị đang làm việc ở `tenantCode`, `tenantName`, cộng `workingTenant` — `true` khi đang làm việc hộ; khung hiện dải *Đang làm việc trong đơn vị … — Thoát*; màn Đơn vị có hành động *Làm việc trong đơn vị này*, chỉ cho tài khoản vận hành; vào, ra đều tải lại `/auth/me` và menu.
    - Luật M2 nhận ngoại lệ có tên: `enter` nhận đơn vị từ đường dẫn để **đổi phiên**; request dữ liệu sau đó vẫn đọc đơn vị từ phiên.
20. **Rủi ro rò dữ liệu giữa đơn vị ([`../RULES-BE.md`](../RULES-BE.md) §9) — người dùng nhận khi chốt hướng, ghi ra để canh:**
    - **Một tài khoản vận hành bị chiếm là mọi đơn vị bị mở.** Đó là lý do ADR-0017 loại phương án B. Không cơ chế nào ở đây bù được; nhật ký chỉ cho biết sau.
    - Claim *đơn vị đang làm việc* lọt sang phiên không mang cờ vận hành là rò dữ liệu. Chặn ở đúng một chỗ, có test bắt buộc (luật M18).
    - Bộ nhớ đệm FE — menu, quyền, chế độ xem — phải làm mới khi vào, ra.
21. **Quan hệ với ADR cũ.** ADR này **sửa một phần** 0013, 0017, 0021, 0024, 0029, 0051, 0082, 0085, 0122, 0155 — mỗi ADR một dòng ở dòng trạng thái của nó nói phần nào. Không ADR nào bị thay thế trọn.

### E. Tài liệu đã sửa cùng ngày theo ADR này

[`../contracts/permissions.md`](../contracts/permissions.md) · [`../contracts/roles.md`](../contracts/roles.md) · [`../contracts/users.md`](../contracts/users.md) · [`../contracts/meta-menu.md`](../contracts/meta-menu.md) · [`../contracts/tenants.md`](../contracts/tenants.md) · [`../contracts/auth.md`](../contracts/auth.md) §5 · [`../luong/P1-tao-vai-tro-va-gan-quyen.md`](../luong/P1-tao-vai-tro-va-gan-quyen.md) · [`../luong/P2-gan-vai-tro-cho-nguoi-dung.md`](../luong/P2-gan-vai-tro-cho-nguoi-dung.md) · [`../luong/P3-menu-theo-quyen.md`](../luong/P3-menu-theo-quyen.md) · [`../luong/N1-tao-nguoi-dung-moi.md`](../luong/N1-tao-nguoi-dung-moi.md) · [`../database/schema-core.md`](../database/schema-core.md) §4.2, §5, §6 · [`../quy-uoc/be-api-controller.md`](../quy-uoc/be-api-controller.md) §4.2, §4.3 · [`../quy-uoc/repo-artifact.md`](../quy-uoc/repo-artifact.md) §15.6 · [`../RULES-BE.md`](../RULES-BE.md) §6, §9. Mỗi tệp mang bảng *có thật hôm nay → sẽ thành* tới khi mã về. `docs/Design/` do `design-expert` sửa.

### F. Lô thi công, theo thứ tự

1. **Thiết kế** — `design-expert`: `docs/Design/Screens/10-nguoi-dung.md`, `11-vai-tro.md`, `12-ma-tran-phan-quyen.md`, `00-khung-ung-dung.md`, `20-don-vi.md`, `30-sample-catalog-students.md`.
2. **BE lô 1 — danh mục và di trú:** quyết định 1–5, 8, 9; phép kiểm khởi động; `CoreTenantSeedSource`; hằng khoá, danh sách khoá đặc quyền; `[RequirePermission]` theo bảng quyết định 3; khu đơn vị sang `core.tenant.manage`; B7 nhận khoá bỏ có chủ đích; script module ví dụ (quyết định 7).
3. **BE lô 2 — hợp đồng:** quyết định 10–18.
4. **BE lô 3 — chế độ làm việc trong đơn vị:** quyết định 19, 20.
5. **FE:** gỡ `quan-tri/phan-quyen/`; trang chi tiết vai trò; form người dùng mang vai trò, bỏ hộp gán vai trò; khoá mới ở `coQuyen`, `permissionGuard`; khu đơn vị gác `core.tenant.manage`; chế độ làm việc; module ví dụ theo quyết định 7; khoá dịch; lưới giao diện theo spec mới.

### Luật sinh ra — đã vào `RULES-BE.md`

| Mã | Luật |
| --- | --- |
| B38 | Mỗi tài nguyên cấp được qua vai trò có đúng một khoá `read` |
| B39 | Mục menu có `route` và khoá thì khoá mang `action = read` hoặc là khoá đặc quyền |
| S33 | Khoá đặc quyền không cấp được qua vai trò |
| S34 | Tài khoản không mang cờ được tạo, sửa với ít nhất một vai trò |
| M18 | Phiên không mang cờ vận hành không bao giờ lọc theo đơn vị đang làm việc |

Sửa: M2 (ngoại lệ `enter`), M9 (tài khoản vận hành đọc, ghi dữ liệu đơn vị nghiệp vụ chỉ trong chế độ làm việc), M17 (mục khu đơn vị gác bằng khoá đặc quyền).

## Phương án đã cân nhắc và vì sao loại

### Phương án A — Giữ mã, chỉ đổi cách vẽ ma trận

**Được:** không đổi khoá, không di trú. **Mất:** `write` gộp Thêm với Sửa, nên không có cột riêng như người dùng chốt. **Vì sao loại:** không đáp ứng điểm chốt 1.

### Phương án B — Bảng `screen`, `screen_action` mới

**Được:** nhóm, liên kết menu có chỗ riêng. **Mất:** hai danh mục song song phải khớp nhau, thêm một nửa của B7. **Vì sao loại:** `permission_resource` đã là trục hàng.

### Phương án C — Hàng của bảng quyền lấy từ cây menu của đơn vị

**Mất:** menu là dữ liệu từng đơn vị, có thể thiếu mục; hàng vắng là khoá không cấp được nữa — lỗi tự nhốt `permissions.md` §2 cấm. **Vì sao loại:** hàng dựng từ danh mục.

### Phương án D — Cột `group_name_key` cho nhóm hiển thị

**Được:** một module chia nhiều nhóm. **Mất:** đổi lược đồ, seam, B7 cho nhu cầu chưa ai nêu. **Vì sao loại:** nhóm theo `module_key` đủ hôm nay; thêm sau đảo được.

### Phương án E — Giữ ma trận chung, thêm trang chi tiết

**Vì sao loại:** người dùng chốt bỏ; hai đường ghi một bảng là bẫy `permissions.md` đã ghi.

### Phương án F — Token là băm tập dòng cấp của vai trò

**Được:** thấy cả thay đổi SQL tay. **Mất:** hai lượt ghi đồng thời không xếp hàng ở một dòng khoá — lỗ ADR-0082 đã vá; hai token trên một trang. **Vì sao loại:** tập có bản ghi cha dùng token của bản ghi đó.

### Phương án G — Sửa người dùng bằng hai lời gọi

**Mất:** hai transaction, nửa thành công nửa hỏng. **Vì sao loại:** form một nút Lưu cần một lần ghi.

### Phương án H — Giữ `menu_item_role`

**Mất:** một đường hiện menu ngoài bảng quyền, không người ghi. **Vì sao loại:** mã chết.

### Phương án I — Giữ `[RequireSystemOperator]` cho khu Đơn vị và mục menu riêng của đơn vị hệ thống

**Được:** ít đổi nhất — ADR-0024, ADR-0122 nguyên vẹn, không khái niệm khoá đặc quyền. **Mất:** hai cơ chế gác song song — cờ ở endpoint và guard FE, mục không khoá ở đơn vị hệ thống; trong chế độ làm việc, menu của đơn vị đích không có mục Đơn vị. **Vì sao loại:** một khoá gác menu, tuyến, endpoint bằng đúng cơ chế mọi màn khác dùng; cái giá — một danh sách khoá đặc quyền mà bộ kiểm quyền phải trừ ở hai nhánh — nằm ở một chỗ.

### Phương án J — Khu đơn vị gác bằng một khoá cấp được qua vai trò

**Mất:** quản trị đơn vị tick một ô là cho một nhân viên quyền ngưng mọi đơn vị — quyền xuyên đơn vị cấp được từ bên trong một đơn vị; người dùng chốt chỉ tài khoản vận hành có quyền trên mọi đơn vị. **Vì sao loại:** phá ADR-0017 cơ chế 2.

### Phương án K — Tài khoản vận hành theo (3), gộp dữ liệu mọi đơn vị

**Mất:** bộ lọc tắt có điều kiện trên mọi truy vấn; lệnh ghi nhận đơn vị đích từ client (trái M2); khoá duy nhất theo đơn vị trùng nhau trên một màn; hỏng theo chiều **mở**; thay thế trọn ADR-0013. **Vì sao loại:** phiên chính chọn (1).

### Phương án L — Cho tài khoản vận hành mang thêm cờ bypass

**Mất:** phá M11, và bypass không vượt bộ lọc đơn vị (ADR-0021 quyết định 1). **Vì sao loại:** không giải được bài toán.

### Phương án M — Core seed vai trò *Quản trị đơn vị*

**Mất:** tên vai trò thành hằng trong Core — S1 đỏ; trùng việc với cờ bypass. **Vì sao loại:** người dùng chốt không seed (Q3).

### Phương án N — Khoá module ví dụ khai bằng nguồn C# trong một project BE nhỏ

**Được:** B7, phép kiểm khởi động phủ khoá đó. **Mất:** repo Core có BE của module ví dụ — trái lời người dùng ngày ADR-0155 và phần còn lại của quyết định 3. **Vì sao loại:** một script SQL đủ cho bảng quyền.

## Hệ quả

### Tích cực

- Bảng quyền đọc theo cách người dùng nghĩ — màn và việc trên màn —, mô hình dữ liệu không đổi hình.
- Một khoá `read` quyết menu, tuyến, endpoint đọc; không còn đường hiện menu thứ hai.
- Khu đơn vị gác bằng một khoá không cấp được qua vai trò: menu, tuyến, endpoint chung một cơ chế, không nhánh cờ ở FE.
- Form người dùng một lần Lưu, một transaction, một token.
- Tài khoản vận hành hỗ trợ được trong đơn vị mà bộ lọc đơn vị vẫn chạy.

### Tiêu cực — cái giá thật

| Cái giá | Nghĩa là |
| --- | --- |
| **Một tài khoản vận hành bị chiếm mở mọi đơn vị** | Mất tính chất ADR-0017 dựng; nhật ký chỉ cho biết sau |
| Đổi tên khoá đã có trong database | Script, migration, hằng, `[RequirePermission]`, FE, khoá dịch, test, tài liệu đổi cùng lượt |
| Migration ghi dữ liệu đơn vị, không nhật ký | Ngoại lệ có tên của §4.1 |
| Token vai trò không thấy thay đổi SQL tay trên tập quyền | Băm tập thì thấy |
| Nhóm theo module | Màn Core chung một nhóm; module không chia nhóm được |
| Thành viên vai trò đòi thêm `core.user.read` | Người chỉ xem vai trò không thấy ai mang nó |
| Đơn vị mới phải tạo vai trò trước người dùng đầu tiên | Một bước thêm cho quản trị đơn vị |
| Mã nhật ký `core.permission.matrix_update` mang tên màn đã bỏ | Đổi lấy việc tra dòng cũ, mới chung một mã |
| Đường tra chính người gọi phải theo đơn vị gốc | Đường mới về sau phải nhớ; quên thì 401 trong chế độ làm việc |
| Khoá module ví dụ ngoài B7 và ngoài phép kiểm khởi động | Script gõ sai khuôn không cổng nào bắt; bản cài `production` của repo Core có hàng *Học sinh* không màn |
| Nhật ký hoạt động không xuất được | Thêm `core.audit.export` khi có nhu cầu |

### Sáu câu hỏi

| # | Câu | Trả lời |
| --- | --- | --- |
| 1 | Vấn đề thật | Người dùng test tay: không cấp quyền theo màn được; form tạo không có vai trò để chọn; vai trò chỉ đổi được tên; tài khoản vận hành không thấy màn quản trị — cả bốn đọc thấy ở mã (bảng hiện trạng) |
| 2 | Phương án đơn giản hơn | A — loại vì không có cột Thêm, Sửa, Xoá riêng; I — loại vì hai cơ chế gác song song cho khu Đơn vị |
| 3 | Chi phí vận hành | Không hạ tầng, không phụ thuộc mới. Mỗi bản cài chạy hai script Core, rồi `core seed-tenant-defaults`. Tài khoản vận hành thành tài khoản giá trị cao nhất hệ thống — canh nhật ký `enter` |
| 4 | Ai bảo trì | Danh mục, hợp đồng: `backend-expert`, `core-reviewer` canh; bảng quyền, trang vai trò: `frontend-expert`; `HttpContextTenantContext`, `PermissionChecker` là chỗ phải soát kỹ nhất mỗi lượt chạm |
| 5 | Rút lui | Mục dưới |
| 6 | Buộc Core biết nghiệp vụ | Không. Core chỉ biết tập thao tác chuẩn và khoá đặc quyền của chính nó; màn module là dữ liệu module khai; module ví dụ vào bằng script ở vùng dự án |

### Điều gì là dấu hiệu quyết định này bắt đầu sai

- Một màn cần hai khoá đọc, hay một khoá dùng cho hai màn.
- Người dùng đòi chia nhóm trong một module — tới lúc phương án D.
- Nhật ký có dòng `enter` mà không ai giải thích được, hay số tài khoản vận hành lớn dần.
- Một phiên thường thấy dữ liệu đơn vị khác.

### Rút lui nếu sai

1. **Danh mục:** khoá mới trong database không đổi tên lại; quay về khoá gộp bằng một migration dịch ngược theo bảng quyết định 3, cùng khuôn quyết định 9.
2. **Trang chi tiết vai trò, form người dùng:** thêm lại `PUT /users/{id}/roles` từ lịch sử git; dữ liệu không đổi hình.
3. **`menu_item_role`:** migration tạo lại bảng rỗng; hôm nay không dòng nào.
4. **Chế độ làm việc trong đơn vị:** gỡ hai endpoint, nhánh trong `HttpContextTenantContext`, `PermissionChecker`, `UserPrivilegeGuard`; phiên mang claim tự hết hiệu lực vì không còn ai đọc. Dữ liệu đã ghi là dữ liệu thường, mang `actor_tenant_id` để tra.
5. **Module ví dụ:** xoá script, chạy câu xoá ở `repo-artifact.md` §15.6; FE bỏ `permissionGuard`, `coQuyen` của module.

## Liên quan

- [ADR-0005](0005-permission-based.md) · [ADR-0013](0013-multi-tenant.md) · [ADR-0017](0017-khu-quan-tri-he-thong.md) · [ADR-0021](0021-hai-co-dac-quyen-la-hai-cot-loai-tru.md) · [ADR-0024](0024-ba-muc-khai-bao-phan-quyen-endpoint.md) · [ADR-0029](0029-dat-lai-mat-khau-ho-va-khoi-phuc-xuyen-don-vi.md) · [ADR-0051](0051-permission-write-la-khoa-goc-cua-don-vi.md) · [ADR-0082](0082-gan-vai-tro-dung-token-cua-tai-khoan.md) · [ADR-0085](0085-khoa-tai-khoan-mang-co-bypass-luon-bi-chan.md) · [ADR-0122](0122-don-vi-he-thong-duoc-seed-mot-muc-menu-toi-he-thong-don-vi-moi-tai-khoan-cua-no-mang-co-van-hanh.md) · [ADR-0155](0155-repo-core-chua-mot-module-mau-giao-dien-chi-fe-chi-ban-dev-du-lieu-trong-bo-nho-menu-them-bang-tep-lap-rap-chi-dev.md) · [ADR-0157](0157-database-core-va-module-da-tach-du-an-ha-nguon-them-module-theo-mot-muc-runbook-may-dev-mot-lenh-vao.md) · [ADR-0158](0158-nhap-tep-dung-chung-dinh-nghia-anh-xa-dong-sang-lenh-tao-co-san-them-tep-mau-va-kiem-truoc-khong-ghi-thuc-hien-van-chay-nen-chi-them-moi-hop-nhap-chung-nhan-nguon-qua-ham.md)
