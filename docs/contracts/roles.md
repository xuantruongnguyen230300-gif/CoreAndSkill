---
kind: luat
scope: core
verified: chua-doi-chieu
---

# Contract card — Quản trị vai trò

> 🚧 **ĐÃ CHỐT — ĐANG THI CÔNG** (đối chiếu 2026-09-20, **chỉ ở mức định tuyến**). Mọi card giữ
> `Status: DRAFT`: chưa endpoint nào được gọi thử ([`README.md`](README.md) §3).
>
> | Có thật hôm nay | Sẽ thành |
> | --- | --- |
> | `src/BE/Core/CoreAndSkill.Core.Web/Controllers/RolesController.cs` có action `GetList`, `GetById`, `Create`, `Update`, `Delete` — khớp route §1–§5 | Gọi thử thật, thay ví dụ bằng response thật, rồi mới lật `Status:` |
> | Thân request/response, bảng lỗi, luật xoá vai trò đang có người giữ: **chưa ai đối chiếu với handler** | Đối chiếu từng card rồi mới lật `verified:` |
> | §1 `searchText` không phân biệt dấu và `sortBy=name` — đối chiếu 2026-10-06, **chỉ hai điểm này**: `src/BE/Core/CoreAndSkill.Core.Infrastructure/Roles/RoleQueryService.cs`, chuỗi `EF.Functions.ILike(EF.Functions.Unaccent(r.Name!), EF.Functions.Unaccent(pattern)`; sắp theo cột `name` mang collation `core.vi_vn`, không còn theo `normalized_name` — chuỗi `roles.OrderBy(r => r.Name)`. `ViVnCollationAndUnaccentTests` xanh (`dotnet test`, 2026-10-06, không database) | Script `0009` áp lên database ngoài container test — **chưa ai áp**; tìm và thứ tự của vai trò trên PostgreSQL thật chưa đo |
> | §2, §3 trùng `name` khi ghi đồng thời — đối chiếu 2026-10-06, **chỉ điểm này**: `src/BE/Core/CoreAndSkill.Core.Infrastructure/Roles/RoleAdminService.cs` — `CreateAsync` và `RenameAsync` đều có `catch (DbUpdateException ex) when (UniqueViolations.IsOn(ex, UniqueViolations.NormalizedNameIndex))` trả `RoleErrors.NameDuplicate`. `RoleNameUniqueViolationTests` xanh (`dotnet test`, 2026-10-06, không Docker). Ca tạo đồng thời trên PostgreSQL thật — `TenantCodeAndRoleNameUniqueViolationDatabaseTests` (nhóm `RequiresDocker`), chuỗi `CreateRole_WhileAnotherCreateOfTheSameNameCommits_Is409NameDuplicate_AndWritesNothing` — xanh: `dotnet test` 2026-11-03 ở máy Windows, Docker `postgres:18`. Ca **đổi tên** đồng thời (§3), cùng lớp — chuỗi `RenameRole_WhileAnotherRenameToTheSameNameCommits_Is409NameDuplicate_AndWritesNothing` và `RenameRole_WhileAnotherCreateOfTheSameNameCommits_Is409NameDuplicate_AndWritesNothing` — xanh: `dotnet test` 2026-11-05 ở máy Windows, Docker `postgres:18` | Lớp đó xanh trên CI — CI chưa chạy với bản này |
> | Một khoá `core.role.write` gác tạo, sửa, xoá — `src/BE/Core/CoreAndSkill.Core.Web/Controllers/RolesController.cs`, chuỗi `[RequirePermission(CorePermissions.RoleWrite)]`; `name` là trường duy nhất ghi được — `src/BE/Core/CoreAndSkill.Core.Application/Roles/UpdateRoleCommand.cs`, chuỗi `record UpdateRoleCommand(Guid Id, string Name, string? Version)` | [ADR-0159](../adr/0159-quyen-theo-man-hinh-va-thao-tac-tren-danh-muc-co-san-trang-chi-tiet-vai-tro-thay-ma-tran-form-nguoi-dung-mang-vai-tro-van-hanh-toan-quyen-moi-don-vi.md): §2 `core.role.create`, §3 `core.role.update`, §4 `core.role.delete`; `description` ở §1, §2, §3, §5; quyền của vai trò ở [`permissions.md`](permissions.md) §4, §6 dùng chung token `version` |
>
> Quyền của một vai trò: [`permissions.md`](permissions.md). Gán vai trò cho người dùng: [`users.md`](users.md) §5, §6. Bảng dữ liệu: [`../database/schema-core.md`](../database/schema-core.md) §4.2.

> **Vai trò là DỮ LIỆU, không phải hằng số trong code** ([`../adr/0005-permission-based.md`](../adr/0005-permission-based.md)). Thêm một vai trò là thêm một dòng, không phải một lần triển khai. Đó là lý do file này tồn tại.

---

## 1. `GET /api/v1/core/roles`

**Status:** DRAFT
**Quyền:** `core.role.read`

Danh sách vai trò của đơn vị hiện hành, phân trang theo khuôn chung ([`README.md`](README.md) §8).

### Request — query string

| Tham số | Mặc định | Ghi chú |
| --- | --- | --- |
| `page` · `pageSize` · `sortBy` · `sortDescending` | | Theo quy ước chung, [`README.md`](README.md) §8 |
| `sortBy` allowlist | `name` (tăng dần) | `name`, `createdAt` |
| `searchText` | — | Khớp một phần trên `name`; không phân biệt hoa thường **và dấu** — `d` khớp `đ` ([ADR-0119](../adr/0119-cot-ten-dung-collation-icu-core-vi-vn-tim-khong-dau-qua-unaccent-is-deleted-co-default-false.md)). Tối đa 200 ký tự |

### Response 200

```json
{
  "success": true,
  "data": {
    "items": [
      { "id": "0192f3c1-8a4e-7d21-9f10-2b7c5e0a1234", "name": "Quản trị hệ thống", "description": "Quản trị người dùng và vai trò của đơn vị", "isSystem": true, "userCount": 3, "createdAt": "2026-09-10T03:12:44Z", "version": "4b1f0c2e-7a3d-4e59-9c86-2d0e5f7a1b34" }
    ],
    "totalCount": 1,
    "page": 1,
    "pageSize": 20
  },
  "error": null,
  "traceId": "5d5705f6a8446bb7e0a8119e513f5fd5"
}
```

| Field | Kiểu | Ghi chú |
| --- | --- | --- |
| `name` | string | Tên hiển thị |
| `description` | string \| null | Mô tả, tối đa 500 ký tự; `null` khi chưa ai ghi |
| `isSystem` | bool | Vai trò hệ thống — không sửa, không xoá (§3, §4) |
| `userCount` | int | Số người dùng đang mang vai trò này |
| `createdAt` | string \| null | Ứng với cột `created_at` cho phép NULL ([`../database/schema-core.md`](../database/schema-core.md) §4.2, §3.2) |
| `version` | string | Token đồng thời của vai trò, **luôn** có mặt; FE gửi lại nguyên chuỗi khi gọi §3 và [`permissions.md`](permissions.md) §6 — hai đường ghi dùng chung token. Nguồn giá trị và khuôn: [`../wiki-core/be/06-concurrency-control.md`](../wiki-core/be/06-concurrency-control.md) §6.3 |

`userCount` có mặt để màn hình cảnh báo **trước** khi người dùng bấm xoá, thay vì để họ bấm rồi nhận lỗi.

### Lỗi

**Mã dùng chung** — `type` và HTTP tra ở [`auth.md`](auth.md) §11:

| `code` | Khi nào |
| --- | --- |
| `CORE.VALIDATION.FAILED` | Tham số danh sách ngoài khoảng hợp lệ, `searchText` quá dài ([`README.md`](README.md) §8). `fieldErrors` mang khoá của tham số sai |
| `CORE.AUTH.NOT_AUTHENTICATED` | Chưa đăng nhập |
| `CORE.AUTH.FORBIDDEN` | Thiếu quyền `core.role.read` |

---

## 2. `POST /api/v1/core/roles`

**Status:** DRAFT
**Quyền:** `core.role.create`

### Request

```json
{ "name": "Kế toán trưởng", "description": "Duyệt chứng từ kế toán" }
```

| Field | Ghi chú |
| --- | --- |
| `name` | Tên hiển thị, đổi được. Tối đa 256 ký tự. **Duy nhất trong đơn vị**, so trên tên đã chuẩn hoá — tức không phân biệt hoa thường (`RoleNameIndex`, [`../database/schema-core.md`](../database/schema-core.md) §4.2) |
| `description` | Tuỳ chọn, tối đa 500 ký tự |

Vai trò mới được tạo **không có quyền nào**. Cấp quyền là việc của bảng quyền trên trang chi tiết vai trò ([`permissions.md`](permissions.md) §6) — hai bước tách nhau, vì trộn chúng vào một lời gọi thì một nửa hỏng là cả hai không rõ đã tới đâu.

### Response 201

```json
{
  "success": true,
  "data": { "id": "0192f3c2-1111-7000-8000-000000000002" },
  "error": null,
  "traceId": "9c2f0ad5b4e1476a8c3d1e7f5a0b2c64"
}
```

Kèm header `Location: /api/v1/core/roles/0192f3c2-1111-7000-8000-000000000002`. Cùng khuôn với tạo người dùng ([`users.md`](users.md) §5): `data` chỉ mang `id`, FE gọi lại §1 nếu cần dòng đầy đủ.

### Lỗi

| `code` | `type` | HTTP | Khi nào |
| --- | --- | ---: | --- |
| `CORE.ROLE.NAME_DUPLICATE` | `Conflict` | 409 | `name` trùng tên một vai trò khác trong đơn vị này. `messageParams.Name` là `name` như request gửi |

**Mã dùng chung** — `type` và HTTP tra ở [`auth.md`](auth.md) §11:

| `code` | Khi nào |
| --- | --- |
| `CORE.VALIDATION.FAILED` | Thiếu `name`, `name` quá 256 ký tự, hoặc `description` quá 500 ký tự. Kèm `fieldErrors["Name"]` / `["Description"]` |
| `CORE.AUTH.NOT_AUTHENTICATED` | Chưa đăng nhập |
| `CORE.AUTH.CSRF_REJECTED` | Thiếu hoặc sai `X-XSRF-TOKEN` |
| `CORE.AUTH.ORIGIN_REJECTED` | Header `Origin` ngoài allowlist |
| `CORE.AUTH.FORBIDDEN` | Thiếu quyền `core.role.create` |

**Hai lượt ghi cùng `name` chạy đồng thời** (tạo ở đây, hoặc đổi tên ở §3) có thể cùng lọt phép kiểm trước. Lượt sau nhận `CORE.ROLE.NAME_DUPLICATE` như ca trùng thường — `messageParams.Name` là `name` như request gửi —, không nhận 500. Nguyên tắc 1–2 của [ADR-0089](../adr/0089-trung-unique-khi-ghi-dong-thoi-dich-o-kho-identity.md) mở rộng sang `RoleNameIndex` ([`../adr/nhat-ky-quyet-dinh.md`](../adr/nhat-ky-quyet-dinh.md), dòng 2026-10-06). Code, test không database và test trên PostgreSQL thật cho cả ca tạo lẫn ca đổi tên đã có, xanh ở máy; CI chưa chạy với bản này (bảng đầu file).

---

## 3. `PUT /api/v1/core/roles/{id}`

**Status:** DRAFT
**Quyền:** `core.role.update`

Đổi `name` và `description`.

### Request

```json
{ "name": "Kế toán trưởng", "description": "Duyệt chứng từ kế toán", "version": "4b1f0c2e-7a3d-4e59-9c86-2d0e5f7a1b34" }
```

| Field | Bắt buộc | Ghi chú |
| --- | --- | --- |
| `name` | ✔ | Cùng ràng buộc với §2 — tối đa 256 ký tự, duy nhất trong đơn vị, so trên tên đã chuẩn hoá |
| `description` | ✘ | Tối đa 500 ký tự; vắng hay `null` ghi `null` |
| `version` | ✔ | Token nhận từ `GET` gần nhất (§1, §5). Thiếu hoặc lệch ⇒ 409, vì `null` không bao giờ khớp |

Payload **không** có chỗ cho quyền: cấp quyền đi [`permissions.md`](permissions.md) §6, cùng lý do tách hai bước ở §2.

### Response 200

`data` là vai trò sau khi đổi, **cùng shape một phần tử `items` của §1** — `version` trong đó là token **mới**; FE thay ngay, không cần `GET` lại trước lần ghi kế tiếp.

```json
{
  "success": true,
  "data": { "id": "0192f3c2-1111-7000-8000-000000000002", "name": "Kế toán trưởng", "description": "Duyệt chứng từ kế toán", "isSystem": false, "userCount": 2, "createdAt": "2026-09-10T03:12:44Z", "version": "c7e2a915-0b4d-4f36-8a1e-5d9b3c6f2e70" },
  "error": null,
  "traceId": "f1a70c6b2d8e4539a0b6c4d2e8f13579"
}
```

### Lỗi

| `code` | `type` | HTTP | Khi nào |
| --- | --- | ---: | --- |
| `CORE.ROLE.NOT_FOUND` | `NotFound` | 404 | Không có vai trò đó trong đơn vị này |
| `CORE.ROLE.NAME_DUPLICATE` | `Conflict` | 409 | `name` mới trùng tên một vai trò khác trong đơn vị này. `messageParams.Name` như §2 |
| `CORE.ROLE.SYSTEM_IMMUTABLE` | `BusinessRule` | 422 | Vai trò hệ thống — `name` khác tên hiện tại. Mô tả của vai trò hệ thống đổi được |

**Mã dùng chung** — `type` và HTTP tra ở [`auth.md`](auth.md) §11:

| `code` | Khi nào |
| --- | --- |
| `CORE.VALIDATION.FAILED` | `name` rỗng hoặc quá 256 ký tự, `description` quá 500 ký tự — như §2 |
| `CORE.AUTH.NOT_AUTHENTICATED` | Chưa đăng nhập |
| `CORE.AUTH.CSRF_REJECTED` | Thiếu hoặc sai `X-XSRF-TOKEN` |
| `CORE.AUTH.ORIGIN_REJECTED` | Header `Origin` ngoài allowlist |
| `CORE.AUTH.FORBIDDEN` | Thiếu quyền `core.role.update` |
| `CORE.CONCURRENCY.CONFLICT` | `version` thiếu, hoặc lệch với vai trò `{id}` trong database — một thao tác khác đã ghi xong sau khi FE đọc: người quản trị khác vừa đổi tên, mô tả, hay lưu quyền của vai trò. Không ghi gì |

---

## 4. `DELETE /api/v1/core/roles/{id}`

**Status:** DRAFT
**Quyền:** `core.role.delete`

### Request

Không có body. Vai trò xác định bằng `{id}` trên đường dẫn.

### Response 200

```json
{ "success": true, "data": null, "error": null, "traceId": "3e5c9b1470af62d8e1c05b7a4936f2d8" }
```

### Lỗi

| `code` | `type` | HTTP | Khi nào |
| --- | --- | ---: | --- |
| `CORE.ROLE.NOT_FOUND` | `NotFound` | 404 | Không có vai trò đó |
| `CORE.ROLE.SYSTEM_IMMUTABLE` | `BusinessRule` | 422 | Vai trò hệ thống — không xoá |
| `CORE.ROLE.IN_USE` | `BusinessRule` | 422 | Còn người dùng mang vai trò này. Kèm `messageParams` khoá `Count` — số người đang mang vai trò. Thông báo **phải** nói rõ số đó |

**Mã dùng chung** — `type` và HTTP tra ở [`auth.md`](auth.md) §11:

| `code` | Khi nào |
| --- | --- |
| `CORE.AUTH.NOT_AUTHENTICATED` | Chưa đăng nhập |
| `CORE.AUTH.CSRF_REJECTED` | Thiếu hoặc sai `X-XSRF-TOKEN` |
| `CORE.AUTH.ORIGIN_REJECTED` | Header `Origin` ngoài allowlist |
| `CORE.AUTH.FORBIDDEN` | Thiếu quyền `core.role.delete` |

```json
{
  "code": "CORE.ROLE.IN_USE",
  "type": "BusinessRule",
  "message": "Vai trò còn 3 người dùng.",
  "messageParams": { "Count": "3" },
  "fieldErrors": null
}
```

### Ghi chú

**`Count` tính lúc xoá, không phải `userCount` FE đang giữ.** Danh sách ở §1 có thể đã cũ khi người dùng bấm xoá; câu hiển thị dựng từ `messageParams` của chính lỗi này.

**Không xoá vai trò đang có người dùng** — và đây là lý do `userCount` có mặt ở §1. Cách đúng khi muốn bỏ một vai trò: gỡ vai trò khỏi từng người ([`users.md`](users.md)) rồi mới xoá. Tự động gỡ hộ là âm thầm hạ quyền của một nhóm người mà không ai thấy.

**Vai trò hệ thống không sửa, không xoá.** Vai trò mang `is_system` là vai trò mặc định do nguồn seed của dự án khai kèm cờ đó (seam `ITenantSeedSource`, [`../adr/0023-dich-vu-tao-don-vi-dung-chung.md`](../adr/0023-dich-vu-tao-don-vi-dung-chung.md)), dựng lúc tạo đơn vị để đơn vị còn đường quản trị; xoá được nó là tự khoá mình ra ngoài. Không nguồn nào khai vai trò thì đơn vị không có vai trò hệ thống nào — đường quản trị lúc đó là cờ `has_permission_bypass` của tài khoản quản trị đầu tiên ([`tenants.md`](tenants.md) §2).

**Mọi thao tác ở file này ghi nhật ký kiểm toán.** Đổi vai trò là đổi ai làm được gì.

---

## 5. `GET /api/v1/core/roles/{id}`

**Status:** DRAFT
**Quyền:** `core.role.read`

Một vai trò của đơn vị hiện hành, theo `{id}` — đầu trang chi tiết vai trò, và chip lọc ở màn người dùng dựng tên vai trò từ `roleId` trên URL mà không tải cả danh sách §1.

### Request

Không có tham số ngoài `{id}` trên đường dẫn.

### Response 200

`data` là **một phần tử `items` của §1, cùng shape** — `id`, `name`, `description`, `isSystem`, `userCount`, `createdAt`, `version`. Không mang tập quyền của vai trò: thứ đó ở [`permissions.md`](permissions.md) §4. Không mang danh sách thành viên: trang chi tiết đọc `GET /api/v1/core/users?roleId={id}` ([`users.md`](users.md) §3), khu đó đòi thêm `core.user.read`.

### Lỗi

| `code` | `type` | HTTP | Khi nào |
| --- | --- | ---: | --- |
| `CORE.ROLE.NOT_FOUND` | `NotFound` | 404 | Không có vai trò đó trong đơn vị này — kể cả khi `{id}` là vai trò của một đơn vị khác (luật M7) |

**Mã dùng chung** — `type` và HTTP tra ở [`auth.md`](auth.md) §11:

| `code` | Khi nào |
| --- | --- |
| `CORE.AUTH.NOT_AUTHENTICATED` | Chưa đăng nhập |
| `CORE.AUTH.FORBIDDEN` | Thiếu quyền `core.role.read` |

### Ghi chú

**Trang chi tiết vai trò đọc hai lần, giữ một token.** Đầu trang đọc §5 — tên, mô tả, `version`; bảng quyền đọc [`permissions.md`](permissions.md) §4 — cùng `version`. Hai lời đọc giữ tách: hộp Sửa tên, mô tả ghi §3, nút Lưu quyền ghi [`permissions.md`](permissions.md) §6, và hai đường ghi đòi hai khoá khác nhau. Trang giữ **một** `version`: lấy từ §5; `version` của lời đọc quyền khác nó thì đọc lại cả hai; mỗi lần ghi thành công — ở §3 hay ở [`permissions.md`](permissions.md) §6 — thay bằng `version` lời ghi đó trả. Hai nút Lưu dùng chung token nên lưu tên xong vẫn lưu quyền được ngay, không 409.

**`userCount` ở đây tính lúc gọi**, như ở §1 — vẫn có thể cũ khi người dùng bấm xoá; số dùng để hiển thị trong lỗi xoá là `messageParams` của `CORE.ROLE.IN_USE` (§4).
