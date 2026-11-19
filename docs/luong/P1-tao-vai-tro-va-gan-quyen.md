---
kind: luat
scope: core
verified: chua-doi-chieu
---

# `P1` — Tạo vai trò và gán quyền cho nó

> 🚧 **ĐÃ CHỐT — ĐANG THI CÔNG** ([ADR-0159](../adr/0159-quyen-theo-man-hinh-va-thao-tac-tren-danh-muc-co-san-trang-chi-tiet-vai-tro-thay-ma-tran-form-nguoi-dung-mang-vai-tro-van-hanh-toan-quyen-moi-don-vi.md)).
>
> | Có thật hôm nay | Sẽ thành |
> | --- | --- |
> | Hai màn — Vai trò, Ma trận phân quyền chung — và hai khoá `core.role.write`, `core.permission.write`; neo ở mục *Đối chiếu với `src/`* cuối tệp, đối chiếu 2026-10-06 | §1–§6 dưới: một trang chi tiết vai trò; khoá `core.role.create`, `core.role.update`, `core.role.grant` |

> Hai việc — tạo vai trò, tick quyền — trên **một trang, hai nút Lưu, hai khoá**. Lý do ở §3.

---

## 1. Ai bắt đầu, ở đâu

Quản trị đơn vị, từ màn **Vai trò**: *Thêm vai trò*, rồi trang **chi tiết vai trò** — tên, mô tả, bảng quyền màn × thao tác, danh sách thành viên.

## 2. Điều kiện trước

| Cần có | Ghi chú |
| --- | --- |
| Quyền `core.role.create` | Tạo vai trò. Sửa tên, mô tả: `core.role.update` |
| Quyền `core.role.grant` | Lưu bảng quyền — **khoá riêng**, khoá gốc của đơn vị ([ADR-0051](../adr/0051-permission-write-la-khoa-goc-cua-don-vi.md)) |
| Quyền `core.role.read` | Mở trang chi tiết, đọc bảng quyền |
| Danh mục quyền đã có trong database | Vào database bằng migration lúc áp lược đồ (luồng `V1` bước 2), dùng chung toàn hệ |

Đơn vị mới không có vai trò nào — Core không seed vai trò. Quản trị đơn vị mang cờ `has_permission_bypass` có mọi khoá, nên tạo được vai trò đầu tiên.

## 3. Các bước

| # | Ai làm | Hệ thống làm gì | Chi tiết ở |
| --- | --- | --- | --- |
| 1 | Quản trị | `POST /api/v1/core/roles` với tên, mô tả | [`../contracts/roles.md`](../contracts/roles.md) §2 |
| 2 | BE | Tạo vai trò **không có quyền nào** | cùng trên |
| 3 | Quản trị | Mở trang chi tiết: `GET /api/v1/core/roles/{id}` và `GET /api/v1/core/roles/{id}/permissions` | [`../contracts/roles.md`](../contracts/roles.md) §5 · [`../contracts/permissions.md`](../contracts/permissions.md) §4 |
| 4 | Quản trị | Tick ô màn × thao tác. Tick một thao tác tự tick *Xem* của màn; bỏ *Xem* bỏ cả hàng — chỉ ở FE | `docs/Design/Screens/11-vai-tro.md` |
| 5 | Quản trị | `PUT /api/v1/core/roles/{id}/permissions` — đủ mọi khoá cấp được, kèm `version` của vai trò | [`../contracts/permissions.md`](../contracts/permissions.md) §6 |
| 6 | BE | So-và-đổi token của vai trò, rồi ghi tập quyền **của đơn vị này**; một dòng nhật ký `core.permission.matrix_update` | [`../database/schema-core.md`](../database/schema-core.md) §5 |
| 7 | BE, rồi FE của người mang vai trò đó | Quyền mới có hiệu lực từ **request kế tiếp** của họ. FE của họ làm mới tập quyền khi nhận 403 | [`../contracts/users.md`](../contracts/users.md) §7 |

### Vì sao tạo vai trò và cấp quyền là hai khoá

Vai trò mới sinh ra **rỗng**. Gộp hai việc thì **mọi người sửa được tên vai trò cũng cấp được quyền** — đổi tên là việc hành chính, cấp thêm một quyền là việc bảo mật. Trên cùng một trang, hai nút Lưu đi hai endpoint, hai khoá; chung một token `version` của vai trò, mỗi lần lưu trả token mới.

### Danh mục quyền dùng chung, cấp quyền thuộc đơn vị

| Thứ | Phạm vi | Vì sao |
| --- | --- | --- |
| **Danh mục quyền** — màn và thao tác | Dùng chung toàn hệ | Chuỗi khoá nằm trong code (`[RequirePermission(...)]`) và phải khớp một dòng dữ liệu |
| **Cấp quyền cho vai trò** | Thuộc đơn vị | Mỗi đơn vị tự quyết vai trò của mình gồm những quyền nào |
| **Vai trò** | Thuộc đơn vị | Mỗi đơn vị đặt tên riêng, sửa riêng |

Khoá đặc quyền `core.tenant.manage` không có hàng trong bảng quyền và không cấp được qua vai trò ([`../contracts/permissions.md`](../contracts/permissions.md) §5).

**Xoá vai trò không có luồng riêng:** một endpoint, một luật chặn — còn người mang vai trò thì `CORE.ROLE.IN_USE` ([`../contracts/roles.md`](../contracts/roles.md) §4).

## 4. Hỏng ở đâu — và người dùng thấy gì

> 📖 Loại lỗi và HTTP status của từng mã: [`../contracts/roles.md`](../contracts/roles.md) §2–§3 và [`../contracts/permissions.md`](../contracts/permissions.md) §6. Bảng dưới chỉ giữ `code`.

| Ca | Mã lỗi | Người dùng thấy |
| --- | --- | --- |
| Tên vai trò trùng, khi tạo hoặc khi đổi tên | `CORE.ROLE.NAME_DUPLICATE` | Trùng **trong phạm vi đơn vị này** |
| Đổi tên một vai trò hệ thống | `CORE.ROLE.SYSTEM_IMMUTABLE` | Tên không đổi được; mô tả thì đổi được |
| Người khác vừa đổi tên, mô tả hay lưu quyền của vai trò này | `CORE.CONCURRENCY.CONFLICT` | Cảnh báo xung đột, tải lại trang; không gì bị ghi — tên và bảng quyền chung một token |
| Thiếu `core.role.grant` | `CORE.AUTH.FORBIDDEN` | Bảng quyền chỉ đọc; người này sửa được tên nhưng **không** cấp được quyền — đúng thiết kế |
| Bảng gửi lên bỏ `core.role.grant` khỏi một vai trò hệ thống | `CORE.PERMISSION.SYSTEM_ROLE_CANNOT_LOSE_GRANT` | Lưu bị từ chối, không gì bị ghi |
| Bảng gửi lên thiếu, lặp một khoá, hay mang khoá đặc quyền | `CORE.PERMISSION.ENTRIES_INCOMPLETE` · `CORE.PERMISSION.DUPLICATE_ENTRY` · `CORE.PERMISSION.NOT_FOUND` | Lưu bị từ chối, không gì bị ghi. Dấu hiệu FE dựng payload sai |
| FE không làm mới tập quyền khi nhận 403 ở bước 7 | `CORE.AUTH.FORBIDDEN` | 🛑 Người vừa bị gỡ quyền thấy nút cũ mãi tới lần đăng nhập sau |
| Tạo vai trò xong, không tick gì | không có mã lỗi | 🛑 Vai trò tồn tại, gán được cho người, và **người đó không làm được gì**. Trang chi tiết cho thấy ngay: bảng quyền trống |

## 5. Quan hệ với đơn vị

**Thuộc đơn vị** — trừ danh mục quyền, dùng chung toàn hệ (bảng ở §3).

Ba thứ nghe giống nhau, hai phạm vi khác nhau. Một truy vấn quyền của vai trò quên lọc đơn vị trả dòng cấp của mọi đơn vị. Tài khoản vận hành đang làm việc trong một đơn vị ([`../contracts/tenants.md`](../contracts/tenants.md) §7) chạy đúng luồng này trong đơn vị đó, bộ lọc vẫn theo một đơn vị.

## 6. Câu chưa trả lời được

Không còn.

---

## Đối chiếu với `src/`

Neo **có thật hôm nay** — luồng hai màn, trước lô thi công ADR-0159; đối chiếu 2026-10-06. Đường dẫn BE tính từ `src/BE/Core/`, FE từ `src/FE/src/app/platform/quan-tri/`. Lô thi công thay bảng này bằng neo của §3.

| Bước, ca | Neo bằng chuỗi |
| --- | --- |
| Hai khoá quyền riêng, hai endpoint | `CoreAndSkill.Core.Web/Controllers/RolesController.cs`: `[RequirePermission(CorePermissions.RoleWrite)]` trên `[HttpPost]`, `[HttpPut("{id:guid}")]`, `[HttpDelete("{id:guid}")]`; `CoreAndSkill.Core.Web/Controllers/PermissionsController.cs`: `[HttpPut("matrix")]` với `[RequirePermission(CorePermissions.PermissionWrite)]` |
| Bước 2 — vai trò sinh ra rỗng; tên trùng trong đơn vị | `CoreAndSkill.Core.Infrastructure/Roles/RoleAdminService.cs`, hàm `CreateAsync`: `roleManager.CreateAsync(role)`, `RoleErrors.NameDuplicate` — không ghi dòng quyền nào |
| Đổi tên: vai trò hệ thống, xung đột đồng thời | cùng tệp, hàm `RenameAsync`: `if (role.IsSystem)` → `RoleErrors.SystemImmutable`; `if (version is null \|\| !string.Equals(version, role.ConcurrencyStamp, StringComparison.Ordinal))` → `CommonErrors.ConcurrencyConflict` |
| Bước 5–6 — ghi ma trận của đơn vị, bốn mã riêng | `CoreAndSkill.Core.Infrastructure/Permissions/PermissionMatrixService.cs`, hàm `ReplaceMatrixAsync`: `PermissionErrors.EntriesIncomplete`, `PermissionErrors.VersionMismatch`, `PermissionErrors.SystemRoleCannotLoseWrite`; mã lặp ở `CoreAndSkill.Core.Application/Permissions/PermissionErrors.cs`: `"CORE.PERMISSION.DUPLICATE_ENTRY"` |
| Bước 7 — FE làm mới tập quyền khi nhận 403 | `src/FE/src/app/core/interceptors/error.interceptor.ts`: `err.status === 403 && body?.error.code === 'CORE.AUTH.FORBIDDEN'` rồi `auth.lamMoiQuyen();` |
| Màn ma trận bắt mã riêng của nó | `phan-quyen/pages/ma-tran/ma-tran-phan-quyen.page.ts`: `if (ma === 'CORE.PERMISSION.VERSION_MISMATCH') {` |
| Xoá vai trò còn người mang | `RoleAdminService.cs`: `return Result.Failure(RoleErrors.InUse.WithParams(("Count", userCount)));` |
| FE — hai màn, hai guard | `vai-tro/vai-tro.routes.ts`: `permissionGuard('core.role.read')`; `phan-quyen/phan-quyen.routes.ts`: `permissionGuard('core.permission.read')` |
