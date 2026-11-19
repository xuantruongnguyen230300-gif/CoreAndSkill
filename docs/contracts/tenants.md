---
kind: luat
scope: core
verified: chua-doi-chieu
---

# Contract card — Quản trị đơn vị (khu hệ thống)

> 🚧 **ĐÃ CHỐT — ĐANG THI CÔNG** (đối chiếu 2026-09-20, **chỉ ở mức định tuyến**). Mọi card giữ
> `Status: DRAFT`: chưa endpoint nào được gọi thử, ví dụ JSON vẫn là phác thảo ([`README.md`](README.md) §3).
>
> | Có thật hôm nay | Sẽ thành |
> | --- | --- |
> | `src/BE/Core/CoreAndSkill.Core.Web/Controllers/TenantsController.cs` có action `GetList`, `Create`, `SetActive`, `RecoveryResetPassword`, `CreateAdmin` — khớp route §1–§4 và §6 | Gọi thử thật, thay ví dụ bằng response thật, rồi mới lật `Status:` |
> | Cả controller mang `RequireSystemOperator` ở mức lớp — `src/BE/Core/CoreAndSkill.Core.Web/Controllers/TenantsController.cs` | [ADR-0159](../adr/0159-quyen-theo-man-hinh-va-thao-tac-tren-danh-muc-co-san-trang-chi-tiet-vai-tro-thay-ma-tran-form-nguoi-dung-mang-vai-tro-van-hanh-toan-quyen-moi-don-vi.md): §1–§4, §6 gác bằng khoá đặc quyền `core.tenant.manage` — chỉ tài khoản vận hành có nó; §7 — chế độ làm việc trong đơn vị, mức `[RequireSystemOperator]`, ở controller riêng `src/BE/Core/CoreAndSkill.Core.Web/Controllers/TenantWorkController.cs` — có mã, **test chưa chạy** (đối chiếu 2026-11-18) |
> | Hai dòng nhật ký xuyên đơn vị ở §5, thân request/response, bảng lỗi: **chưa ai đối chiếu với handler** | Đối chiếu từng card rồi mới lật `verified:` |
> | §1 `searchText` không phân biệt dấu — đối chiếu 2026-10-06, **chỉ điểm này**: `src/BE/Core/CoreAndSkill.Core.Infrastructure/Tenants/TenantAdminQueryService.cs`, chuỗi `EF.Functions.ILike(EF.Functions.Unaccent(t.Name), EF.Functions.Unaccent(pattern)`. `ViVnCollationAndUnaccentTests` xanh (`dotnet test`, 2026-10-06, không database). Tìm không dấu trên PostgreSQL thật — `ViVnCollationDatabaseTests` (nhóm `RequiresDocker`), chuỗi `TenantSearch_IgnoresDiacriticsAndCase` — xanh: `dotnet test` 2026-11-03 ở máy Windows, Docker `postgres:18` | Lớp đó xanh trên CI — CI chưa chạy với bản này. Script `0009` áp lên database ngoài container test — **chưa ai áp** |
> | §2, §6 tên dành riêng (đối chiếu 2026-09-25, [ADR-0090](../adr/0090-ten-dang-nhap-system-la-ten-danh-rieng-chan-o-duong-tao.md)): `CreateTenantCommandValidator.cs` và `CreateTenantAdminCommandValidator.cs` dưới `src/BE/Core/CoreAndSkill.Core.Application/Tenants/` gọi `.NotReservedUserName()`; `TenantValidatorsTests` xanh (`dotnet test`, 2026-09-25). **Chưa có test đi qua HTTP** cho hai card này | Một ca endpoint cho mỗi card, cùng khuôn `CreateUserReservedUserNameEndpointTests` |
> | §4 không gỡ khoá và dòng `RECOVERY_RESET_FAILED` của bảng lỗi — đối chiếu 2026-09-25, **chỉ hai điểm này**: `src/BE/Core/CoreAndSkill.Core.Infrastructure/Tenants/TenantProvisioningService.cs` hàm `RecoveryResetAdminPasswordAsync(` gọi `ResetPasswordWritesAsync(`, hàm đó gọi `RemovePasswordAsync(`, `AddPasswordAsync(`, `RequirePasswordChange(`, `UpdateSecurityStampAsync(` và trả `false` ở lệnh ghi đầu tiên hỏng; thân hai hàm không có `SetLockoutEndDateAsync`, `ClearAdminLock`, `ResetAccessFailedCountAsync` — khớp [ADR-0087](../adr/0087-khoi-phuc-quan-tri-khong-go-khoa.md). Ca ghi hỏng: `PasswordResetWriteFailureTests` xanh (`dotnet test`, 2026-09-25) | — |
> | Đối chiếu 2026-10-06, **chỉ ba điểm này**. §2 trùng `code` khi tạo đồng thời: `src/BE/Core/CoreAndSkill.Core.Infrastructure/Tenants/TenantProvisioningService.cs` có `catch (DbUpdateException ex) when (UniqueViolations.IsOn(ex, UniqueViolations.TenantCode))` trả `TenantProvisioningErrors.CodeDuplicate`. §3: `src/BE/Core/CoreAndSkill.Core.Domain/Tenants/Tenant.cs` — cả `Deactivate()` lẫn `Activate()` trả `TenantErrors.SystemImmutable` khi `IsSystem`. §6 trần độ dài: `CreateTenantAdminCommandValidator.cs` (cùng thư mục với hai validator ở hàng trên) có `.MaximumLength(256)` cho `UserName`, `Email` và `.MaximumLength(200)` cho `FullName`. `TenantCodeUniqueViolationTests`, `TenantTests`, `TenantValidatorsTests` xanh (`dotnet test`, 2026-10-06, không Docker). Ca đồng thời trên PostgreSQL thật — `TenantCodeAndRoleNameUniqueViolationDatabaseTests` (nhóm `RequiresDocker`), chuỗi `CreateTenant_WhileAnotherCreateOfTheSameCodeCommits_IsCodeDuplicate_AndWritesNothing` — xanh: `dotnet test` 2026-11-03 ở máy Windows, Docker `postgres:18` | Lớp đó xanh trên CI — CI chưa chạy với bản này |
> | §2 `code` trùng mã đơn vị hệ thống (đối chiếu 2026-10-08, **chỉ điểm này**): `src/BE/Core/CoreAndSkill.Core.Infrastructure/Tenants/TenantProvisioningService.cs` trả `TenantProvisioningErrors.CodeDuplicate` khi `existingTenant.IsSystem != input.IsSystem`, trước mọi lệnh ghi và trước phép kiểm `input.FailIfExists`; `src/BE/Core/CoreAndSkill.Core.Application/Tenants/TenantProvisioningErrors.cs` khai `CodeDuplicate` với `ErrorType.Conflict`. `CreateTenant_BusinessRequestWithSystemTenantCode_ReturnsCodeDuplicate_AndAddsNoAccount` (nhóm `RequiresDocker`) xanh: `dotnet test` 2026-11-03 ở máy Windows, Docker `postgres:18` | Xanh trên CI — CI chưa chạy với bản này; ca đi qua HTTP — chưa có |
> | §4 trần độ dài `userName` (đối chiếu 2026-10-06, **chỉ điểm này**): `RecoveryResetTenantAdminPasswordCommandValidator.cs` (cùng thư mục với hai validator ở hàng trên) có `.MaximumLength(256).WithErrorCode(CommonErrors.MaxLength.Code)` cho `UserName`; `CommonErrors.MaxLength` mang mã `CORE.VALIDATION.MAX_LENGTH`. `TenantValidatorsTests` xanh, gồm `RecoveryResetTenantAdminPasswordCommandValidator_UserNameOver256_IsMaxLength` (`dotnet test`, 2026-10-06). **Chưa có test đi qua HTTP** | — |
>
> Quyết định nền: [`../adr/0017-khu-quan-tri-he-thong.md`](../adr/0017-khu-quan-tri-he-thong.md). Service tạo đơn vị dùng chung: [`../adr/0023-dich-vu-tao-don-vi-dung-chung.md`](../adr/0023-dich-vu-tao-don-vi-dung-chung.md). Khôi phục tài khoản quản trị đơn vị: [`../adr/0029-dat-lai-mat-khau-ho-va-khoi-phuc-xuyen-don-vi.md`](../adr/0029-dat-lai-mat-khau-ho-va-khoi-phuc-xuyen-don-vi.md). Vòng đời đơn vị và seed: [`../wiki-core/be/17-multi-tenant.md`](../wiki-core/be/17-multi-tenant.md) §10, §11.4. Envelope và mã lỗi: [`README.md`](README.md).

> 🛑 **§1–§4, §6 gác bằng khoá đặc quyền `core.tenant.manage`** ([ADR-0159](../adr/0159-quyen-theo-man-hinh-va-thao-tac-tren-danh-muc-co-san-trang-chi-tiet-vai-tro-thay-ma-tran-form-nguoi-dung-mang-vai-tro-van-hanh-toan-quyen-moi-don-vi.md) quyết định 4) — khoá **không cấp được qua vai trò**, và cờ `has_permission_bypass` cũng không mang nó ([`permissions.md`](permissions.md) §5). **Chỉ tài khoản vận hành hệ thống có nó.** Tài khoản thường — kể cả tài khoản quản trị của một đơn vị — nhận **403**. §7 mang mức `[RequireSystemOperator]` (luật S11).

---

## 1. `GET /api/v1/core/system/tenants`

**Status:** DRAFT
**Quyền:** `core.tenant.manage` — khoá đặc quyền

Danh sách đơn vị, có phân trang theo khuôn chung ([`README.md`](README.md) §8). Đơn vị hệ thống **không** nằm trong kết quả.

### Request — query string

| Tham số | Mặc định | Ghi chú |
| --- | --- | --- |
| `page` · `pageSize` · `sortBy` · `sortDescending` | | Theo quy ước chung, [`README.md`](README.md) §8 |
| `sortBy` allowlist | `name` (tăng dần) | `code`, `name`, `createdAt` |
| `searchText` | — | Khớp một phần trên `code`, `name`; không phân biệt hoa thường **và dấu** — `d` khớp `đ` ([ADR-0119](../adr/0119-cot-ten-dung-collation-icu-core-vi-vn-tim-khong-dau-qua-unaccent-is-deleted-co-default-false.md)). Tối đa 200 ký tự |

### Response 200

```json
{
  "success": true,
  "data": {
    "items": [
      { "id": "0192f3c1-8a4e-7d21-9f10-2b7c5e0a1234", "code": "SYT-HN", "name": "Sở Y tế Hà Nội", "isActive": true, "createdAt": "2026-09-10T03:12:44Z" }
    ],
    "totalCount": 1,
    "page": 1,
    "pageSize": 20
  },
  "error": null,
  "traceId": "4a8ed7907683feea0220fa2acb2d8bed"
}
```

| Field | Kiểu | Ghi chú |
| --- | --- | --- |
| `code` · `name` | string | Mã và tên đơn vị |
| `isActive` | bool | Cột `is_active` ([`../database/schema-core.md`](../database/schema-core.md) §1.3) |
| `createdAt` | string \| null | Cột `created_at` cho phép NULL (cùng mục trên, §3.2). FE phải dựng được lưới khi ô này rỗng |

### Lỗi

**Mã dùng chung** — `type` và HTTP tra ở [`auth.md`](auth.md) §11:

| `code` | Khi nào |
| --- | --- |
| `CORE.VALIDATION.FAILED` | Tham số danh sách ngoài khoảng hợp lệ, `sortBy` ngoài allowlist, `searchText` quá dài ([`README.md`](README.md) §8). `fieldErrors` mang khoá của tham số sai |
| `CORE.AUTH.NOT_AUTHENTICATED` | Chưa đăng nhập |
| `CORE.AUTH.FORBIDDEN` | Thiếu `core.tenant.manage` — tài khoản không mang cờ vận hành |

---

## 2. `POST /api/v1/core/system/tenants`

**Status:** DRAFT
**Quyền:** `core.tenant.manage` — khoá đặc quyền

Tạo một đơn vị qua **service tạo đơn vị dùng chung** — cùng service mà lệnh bootstrap dùng lúc cài đặt lần đầu ([`../adr/0023-dich-vu-tao-don-vi-dung-chung.md`](../adr/0023-dich-vu-tao-don-vi-dung-chung.md)). Đây là **một** thao tác đối với người dùng, dù bên trong gồm nhiều bước — và cũng là **một transaction**: hỏng ở bất kỳ bước nào thì không dòng nào còn lại, kể cả dòng đơn vị, tài khoản quản trị và nhật ký kiểm toán.

### Request

```json
{
  "code": "SYT-HN",
  "name": "Sở Y tế Hà Nội",
  "adminUserName": "quantri.syt-hn",
  "adminEmail": "quantri@syt-hn.gov.vn",
  "adminFullName": "Nguyễn Văn An",
  "adminTempPassword": "…"
}
```

| Field | Bắt buộc | Ghi chú |
| --- | --- | --- |
| `code` | ✅ | Mã gửi làm `tenantCode` khi đăng nhập ([`auth.md`](auth.md) §3). Không ai gõ mã này: trang đăng nhập cho chọn đơn vị từ danh sách công khai ([`auth.md`](auth.md) §12, [ADR-0162](../adr/0162-man-dang-nhap-chon-don-vi-tu-danh-sach-cong-khai-bo-ma-don-vi-nhung-luc-build-nho-lua-chon-tren-trinh-duyet.md)). Đơn vị vừa tạo, khi đang hoạt động, có mặt ngay trong danh sách đó. **Khuôn:** chỉ gồm chữ HOA `A`–`Z`, chữ số `0`–`9`, `-` và `_`; ký tự đầu phải là chữ hoặc số; tối đa **50** ký tự — trần của cột `core.tenant.code` ([`../database/schema-core.md`](../database/schema-core.md) §1.3). **Chuẩn hoá về chữ HOA trước khi kiểm khuôn, trước khi lưu và trước khi so trùng** — `syt-hn` và `SYT-HN` là một mã, và `CORE.TENANT.CODE_DUPLICATE` so trên bản đã chuẩn hoá. Biểu thức kiểm sau chuẩn hoá: `^[A-Z0-9][A-Z0-9_-]{0,49}$`. FE kiểm cùng khuôn ở ô nhập, nhưng BE mới là chỗ quyết |
| `name` | ✅ | Tên hiển thị. Tối đa 200 ký tự |
| `adminUserName` · `adminEmail` · `adminFullName` | ✅ | Tối đa lần lượt 256 · 256 · 200 ký tự. Tài khoản quản trị đầu tiên của đơn vị. Tạo qua `UserManager`, mang **hai** cờ: `must_change_password` **và** `has_permission_bypass` ([`../database/schema-core.md`](../database/schema-core.md) §4.1). Cờ thứ hai là thứ cho quản trị đơn vị dựng được vai trò và cấp quyền: khi không nguồn seed nào khai bộ vai trò mặc định (seam `ITenantSeedSource`, [`../adr/0023-dich-vu-tao-don-vi-dung-chung.md`](../adr/0023-dich-vu-tao-don-vi-dung-chung.md)), đơn vị vừa tạo **không có vai trò nào**, và thiếu cờ thì quản trị đăng nhập được nhưng **không làm được gì**. Cờ chỉ được đặt lúc **tạo** tài khoản (luật M12), qua service tạo đơn vị: lệnh bootstrap, endpoint này, và §6 |
| `adminTempPassword` | ✅ | Mật khẩu tạm của tài khoản quản trị đầu tiên — **người vận hành tự gõ**. Chính sách mật khẩu áp như mọi tài khoản (luật S9). **Không** xuất hiện trong response, log hay `messageParams` |

### Response 200

`data` là đơn vị vừa tạo, cùng hình dạng một phần tử ở §1. **Không** trả mật khẩu trong thân phản hồi.

### Lỗi

| `code` | `type` | HTTP | Khi nào |
| --- | --- | ---: | --- |
| `CORE.TENANT.CODE_DUPLICATE` | `Conflict` | 409 | `code` đã tồn tại — kể cả khi đó là mã của đơn vị hệ thống: đơn vị hệ thống không bao giờ được dùng lại làm đơn vị nghiệp vụ, không thêm tài khoản nào vào nó (luật M16). `messageParams.Code` là `code` như request gửi, chưa chuẩn hoá về chữ HOA |
| `CORE.TENANT.ADMIN_CREATE_FAILED` | `BusinessRule` | 422 | Identity từ chối tài khoản quản trị đầu tiên — `adminTempPassword` không đạt chính sách, hoặc tên đăng nhập/email không hợp lệ. Lý do ở `fieldErrors`, khoá `AdminTempPassword` / `AdminUserName` / `AdminEmail` |
| `CORE.TENANT.SEED_FAILED` | `BusinessRule` | 422 | Seed hỏng giữa chừng. **Không dòng nào được ghi** — không đơn vị, không tài khoản, không nhật ký. `code` vẫn còn trống: gửi lại sau khi sửa nguyên nhân không vướng `CORE.TENANT.CODE_DUPLICATE` |

**Mã dùng chung** — `type` và HTTP tra ở [`auth.md`](auth.md) §11:

| `code` | Khi nào |
| --- | --- |
| `CORE.VALIDATION.FAILED` | Thiếu field; `code` sai khuôn hoặc quá 50 ký tự (khuôn ở bảng Request); `name` rỗng; `name`, `adminUserName`, `adminEmail`, `adminFullName` quá trần ở bảng Request; `adminEmail` sai định dạng (mã `CORE.VALIDATION.FORMAT`); `adminUserName` là tên dành riêng (`fieldErrors["AdminUserName"]` mã `CORE.USER.USERNAME_RESERVED`, không `messageParams` — [`users.md`](users.md) §5, *Tên dành riêng*). `fieldErrors` mang khoá theo field request: `Code` / `Name` / `AdminUserName` / `AdminEmail` / `AdminFullName` / `AdminTempPassword` |
| `CORE.AUTH.NOT_AUTHENTICATED` | Chưa đăng nhập |
| `CORE.AUTH.CSRF_REJECTED` | Thiếu hoặc sai `X-XSRF-TOKEN` |
| `CORE.AUTH.ORIGIN_REJECTED` | Header `Origin` ngoài allowlist |
| `CORE.AUTH.FORBIDDEN` | Thiếu `core.tenant.manage` — tài khoản không mang cờ vận hành |

**Hai lượt tạo cùng `code` chạy đồng thời** có thể cùng lọt phép kiểm trước. Lượt sau nhận `CORE.TENANT.CODE_DUPLICATE` như ca trùng thường — `messageParams.Code` là `code` như request gửi —, không nhận 500. Nguyên tắc 1–2 của [ADR-0089](../adr/0089-trung-unique-khi-ghi-dong-thoi-dich-o-kho-identity.md) mở rộng sang `uq_tenant_code` ([`../adr/nhat-ky-quyet-dinh.md`](../adr/nhat-ky-quyet-dinh.md), dòng 2026-10-06). Code và test không database đã có; test trên PostgreSQL thật xanh ở máy, CI chưa chạy với bản này (bảng đầu file). Tài khoản quản trị đầu tiên thuộc một đơn vị vừa tạo, nên hai lượt không va nhau ở tên đăng nhập hay email.

---

## 3. `PUT /api/v1/core/system/tenants/{id}/active`

**Status:** DRAFT
**Quyền:** `core.tenant.manage` — khoá đặc quyền

Ngưng hoạt động hoặc bật lại một đơn vị. Thân request mang đúng một trường trạng thái.

### Request

```json
{ "isActive": false }
```

| Field | Bắt buộc | Ghi chú |
| --- | --- | --- |
| `isActive` | ✅ | `false` — ngưng hoạt động; `true` — bật lại. Ứng với cột `is_active` của bảng đơn vị ([`../database/schema-core.md`](../database/schema-core.md) §1.3) |

### Response 200

```json
{ "success": true, "data": null, "error": null, "traceId": "7c1e4b9a02d35f68e0a4c7b19d2f5e3a" }
```

### Lỗi

| `code` | `type` | HTTP | Khi nào |
| --- | --- | ---: | --- |
| `CORE.TENANT.NOT_FOUND` | `NotFound` | 404 | Không có đơn vị đó |
| `CORE.TENANT.SYSTEM_IMMUTABLE` | `BusinessRule` | 422 | Không được ngưng hoạt động **hoặc bật lại** **đơn vị hệ thống** — cả `isActive: false` lẫn `isActive: true` |

**Mã dùng chung** — `type` và HTTP tra ở [`auth.md`](auth.md) §11:

| `code` | Khi nào |
| --- | --- |
| `CORE.VALIDATION.FAILED` | Thiếu `isActive`. Kèm `fieldErrors["IsActive"]` |
| `CORE.AUTH.NOT_AUTHENTICATED` | Chưa đăng nhập |
| `CORE.AUTH.CSRF_REJECTED` | Thiếu hoặc sai `X-XSRF-TOKEN` |
| `CORE.AUTH.ORIGIN_REJECTED` | Header `Origin` ngoài allowlist |
| `CORE.AUTH.FORBIDDEN` | Thiếu `core.tenant.manage` — tài khoản không mang cờ vận hành |

### Ghi chú

**Ngưng hoạt động có hiệu lực ở hai chỗ**, không phải một: bước đăng nhập, và bước dựng danh tính của mỗi request ([`../wiki-core/be/17-multi-tenant.md`](../wiki-core/be/17-multi-tenant.md) §10). Chặn chỉ ở đăng nhập thì người đang mở phiên vẫn dùng tiếp tới khi phiên hết.

**Không có endpoint xoá đơn vị** — xoá là thao tác bị loại, không phải bị hoãn (§10 của file trên).

**Ngưng và bật lại ghi nhật ký kiểm toán hai dòng** — §5.

---

## 4. `POST /api/v1/core/system/tenants/{id}/recovery-reset-password`

**Status:** DRAFT
**Quyền:** `core.tenant.manage` — khoá đặc quyền

Mở lại **cửa quản trị** của một đơn vị: đặt mật khẩu tạm cho một tài khoản của đơn vị `{id}` đang mang `has_permission_bypass` **hoặc** đang giữ một vai trò `is_system` của đơn vị đó ([`../database/schema-core.md`](../database/schema-core.md) §4.1, §4.2). Chỉ nhận hai loại tài khoản đó — đặt lại mật khẩu cho người dùng thường là việc của quản trị trong chính đơn vị ([`users.md`](users.md) §9). Lý do và phương án đã loại: [`../adr/0029-dat-lai-mat-khau-ho-va-khoi-phuc-xuyen-don-vi.md`](../adr/0029-dat-lai-mat-khau-ho-va-khoi-phuc-xuyen-don-vi.md).

### Request

```json
{
  "userName": "quantri.syt-hn",
  "tempPassword": "…"
}
```

| Field | Bắt buộc | Ghi chú |
| --- | --- | --- |
| `userName` | ✅ | Tối đa 256 ký tự — cùng trần với `userName` ở §6. Tên đăng nhập của tài khoản đích **trong đơn vị `{id}`** |
| `tempPassword` | ✅ | Mật khẩu tạm — **người vận hành tự gõ**. Chính sách mật khẩu áp như mọi tài khoản (luật S9). **Không** xuất hiện trong response, log hay `messageParams` |

### Response 200

```json
{ "success": true, "data": null, "error": null, "traceId": "2211bc7167825e8ab25660eb26688289" }
```

**Không trả dữ liệu nào về tài khoản đích.** Sau lệnh này tài khoản đích có `mustChangePassword = true` và **mọi phiên đang mở của nó bị chấm dứt ở request kế tiếp** — `SecurityStamp` đổi. Lần đăng nhập kế tiếp đi qua `POST /api/v1/core/auth/change-password-required` ([`auth.md`](auth.md) §7).

**Lệnh này không gỡ khoá.** `lockout_end` và `locked_by_admin` giữ nguyên: tài khoản đích đang bị khoá thì đăng nhập đúng mật khẩu mới vẫn nhận `CORE.AUTH.LOCKED_OUT` ([`auth.md`](auth.md) §3), cho tới khi khoá tự động hết hạn hoặc một người trong đơn vị mở khoá ([`users.md`](users.md) §8). Không gỡ khoá là **có chủ đích**: người vận hành không hoàn tác quyết định khoá của một đơn vị. Tài khoản quản trị bị khoá tay mà trong đơn vị không còn ai mở được thì lối ra là §6 — tạo một tài khoản quản trị mới. Lý do và phương án đã loại: [ADR-0087](../adr/0087-khoi-phuc-quan-tri-khong-go-khoa.md).

### Lỗi

| `code` | `type` | HTTP | Khi nào |
| --- | --- | ---: | --- |
| `CORE.TENANT.NOT_FOUND` | `NotFound` | 404 | Không có đơn vị `{id}`, **hoặc** `{id}` là đơn vị hệ thống |
| `CORE.TENANT.RECOVERY_TARGET_NOT_ELIGIBLE` | `BusinessRule` | 422 | Không có tài khoản `userName` trong đơn vị đó, **hoặc** có nhưng không mang `has_permission_bypass` và không giữ vai trò `is_system` nào của đơn vị — **hai ca, một mã** |
| `CORE.TENANT.RECOVERY_RESET_FAILED` | `BusinessRule` | 422 | Identity từ chối. Hai ca: `tempPassword` không đạt chính sách — kiểm **trước** khi tra đích, lý do ở `fieldErrors`; **hoặc** một lệnh ghi hỏng sau khi đích đã đủ điều kiện — bộ kiểm người dùng từ chối, hoặc xung đột đồng thời — không `fieldErrors`, không dòng nhật ký, lệnh dừng ở lệnh ghi hỏng ([ADR-0096](../adr/0096-lenh-ghi-usermanager-kiem-ket-qua-hong-thi-dung.md)). Xung đột đồng thời ở card này ra **422 mã này**, không ra 409 |

**Mã dùng chung** — `type` và HTTP tra ở [`auth.md`](auth.md) §11:

| `code` | Khi nào |
| --- | --- |
| `CORE.VALIDATION.FAILED` | Thiếu `userName` hoặc `tempPassword`; `userName` quá trần ở bảng Request (`fieldErrors["UserName"]` mã `CORE.VALIDATION.MAX_LENGTH`). Kèm `fieldErrors["UserName"]` / `["TempPassword"]` |
| `CORE.AUTH.NOT_AUTHENTICATED` | Chưa đăng nhập |
| `CORE.AUTH.CSRF_REJECTED` | Thiếu hoặc sai `X-XSRF-TOKEN` |
| `CORE.AUTH.ORIGIN_REJECTED` | Header `Origin` ngoài allowlist |
| `CORE.AUTH.FORBIDDEN` | Thiếu `core.tenant.manage` — tài khoản không mang cờ vận hành |

### Ghi chú

**Hai ca gộp một mã là cố ý** — cùng khuôn với bốn ca của `CORE.AUTH.INVALID_CREDENTIALS` ([`auth.md`](auth.md) §3). Tách "không có tài khoản này" khỏi "có nhưng không đủ điều kiện" là cho người gọi dò được tên đăng nhập bên trong một đơn vị mà họ không được thấy dữ liệu.

**Vì sao nhận cả người giữ vai trò hệ thống.** Đơn vị đã từ bỏ cờ bypass ([`profile.md`](profile.md) §3) thì cửa quản trị nằm ở vai trò: vai trò `is_system` không bao giờ mất `core.role.grant` ([`../database/schema-core.md`](../database/schema-core.md) §5.3). Chỉ nhận đích mang cờ thì đơn vị làm đúng khuyến nghị vận hành lại mất lưới an toàn.

Hệ quả cho thứ tự kiểm: `CORE.TENANT.RECOVERY_RESET_FAILED` không được để lộ điều mà mã gộp đang che. Chính sách mật khẩu kiểm **trước** khi tra tài khoản đích, nên mã đó không nói gì về việc đích có tồn tại hay không.

**Khôi phục chính tài khoản vận hành hệ thống không đi qua HTTP** — đó là lệnh chạy tay trên máy chủ ([`../adr/0023-dich-vu-tao-don-vi-dung-chung.md`](../adr/0023-dich-vu-tao-don-vi-dung-chung.md)).

Hệ quả, ép ở ba chỗ:

| Đường | Hành vi |
| --- | --- |
| Endpoint này với `{id}` là đơn vị hệ thống | `CORE.TENANT.NOT_FOUND` — **cùng mã** với đơn vị không tồn tại, nên phản hồi không xác nhận `{id}` đó là đơn vị hệ thống |
| §6 với `{id}` là đơn vị hệ thống | Như trên — xem Ghi chú của §6 |
| Đặt lại mật khẩu hộ, khoá tài khoản ở [`users.md`](users.md) §2 khi đích là tài khoản vận hành | Chặn — luật 4 và luật 5 của file đó |

---

## 5. Nhật ký kiểm toán — thao tác xuyên đơn vị

**Mọi thao tác ở file này ghi nhật ký kiểm toán**, kèm danh tính tài khoản vận hành đã thực hiện.

Các thao tác tác động lên một đơn vị nghiệp vụ — tạo đơn vị (§2), ngưng và bật lại (§3), khôi phục tài khoản quản trị (§4), tạo tài khoản quản trị mới (§6), vào và ra chế độ làm việc (§7) — ghi **hai** dòng, không phải một:

| Dòng | Đơn vị của dòng | Người thực hiện |
| --- | --- | --- |
| 1 | Đơn vị hệ thống — nhật ký của người vận hành | Tài khoản vận hành |
| 2 | Đơn vị đích | Tài khoản vận hành, **đánh dấu là thao tác xuyên đơn vị** |

Cột của bảng nhật ký: [`../database/schema-core.md`](../database/schema-core.md) §9.4. Quyết định: [`../adr/0029-dat-lai-mat-khau-ho-va-khoi-phuc-xuyen-don-vi.md`](../adr/0029-dat-lai-mat-khau-ho-va-khoi-phuc-xuyen-don-vi.md).

Hai dòng trên là dòng **của thao tác**. Thực thể đổi trong cùng lượt — tài khoản được tạo, mật khẩu được đặt lại, vai trò được seed — còn sinh dòng tự động ở đơn vị đích, và các dòng đó **cũng** mang dấu xuyên đơn vị như dòng 2 (luật cột ở schema-core §9.4 điểm 4).

---

## 6. `POST /api/v1/core/system/tenants/{id}/admins`

**Status:** DRAFT
**Quyền:** `core.tenant.manage` — khoá đặc quyền

Tạo một tài khoản quản trị **mới** cho đơn vị `{id}`, mang `has_permission_bypass` và `must_change_password` — qua service tạo đơn vị dùng chung, cùng đường gán cờ với §2. Là lối khôi phục cuối khi đơn vị không còn tài khoản nào đủ điều kiện của §4 ([`../luong/V4-khoi-phuc-quan-tri-don-vi.md`](../luong/V4-khoi-phuc-quan-tri-don-vi.md)).

### Request

```json
{
  "userName": "quantri2.syt-hn",
  "email": "quantri2@syt-hn.gov.vn",
  "fullName": "Trần Thị Bình",
  "tempPassword": "…"
}
```

| Field | Bắt buộc | Ghi chú |
| --- | --- | --- |
| `userName` · `email` · `fullName` | ✅ | Tối đa lần lượt 256 · 256 · 200 ký tự — cùng trần với `adminUserName` · `adminEmail` · `adminFullName` ở §2. Tài khoản tạo qua `UserManager` **trong phạm vi đơn vị `{id}`**; `userName` duy nhất trong đơn vị đó ([`../database/schema-core.md`](../database/schema-core.md) §4.1) |
| `tempPassword` | ✅ | Mật khẩu tạm — **người vận hành tự gõ**. Chính sách mật khẩu áp như mọi tài khoản (luật S9). **Không** xuất hiện trong response, log hay `messageParams` |

### Response 200

```json
{ "success": true, "data": null, "error": null, "traceId": "5f0c2d8e91a74b3c8e6d1f2a0b9c7d4e" }
```

**Không trả dữ liệu nào về tài khoản vừa tạo.** Lần đăng nhập đầu của nó đi qua `POST /api/v1/core/auth/change-password-required` ([`auth.md`](auth.md) §7).

### Lỗi

| `code` | `type` | HTTP | Khi nào |
| --- | --- | ---: | --- |
| `CORE.TENANT.NOT_FOUND` | `NotFound` | 404 | Không có đơn vị `{id}`, **hoặc** `{id}` là đơn vị hệ thống |
| `CORE.TENANT.ADMIN_CREATE_FAILED` | `BusinessRule` | 422 | Identity từ chối tạo tài khoản — **mọi ca, một mã**, không nêu nguyên nhân liên quan `userName`. Chỉ lý do chính sách mật khẩu được trả ở `fieldErrors["TempPassword"]` |

**Mã dùng chung** — `type` và HTTP tra ở [`auth.md`](auth.md) §11:

| `code` | Khi nào |
| --- | --- |
| `CORE.VALIDATION.FAILED` | Thiếu field; `userName`, `email`, `fullName` quá trần ở bảng Request (mã `CORE.VALIDATION.MAX_LENGTH`); `email` sai định dạng (mã `CORE.VALIDATION.FORMAT`); `userName` là tên dành riêng (`fieldErrors["UserName"]` mã `CORE.USER.USERNAME_RESERVED`, không `messageParams` — [`users.md`](users.md) §5, *Tên dành riêng*). Kèm `fieldErrors["UserName"]` / `["Email"]` / `["FullName"]` / `["TempPassword"]` |
| `CORE.AUTH.NOT_AUTHENTICATED` | Chưa đăng nhập |
| `CORE.AUTH.CSRF_REJECTED` | Thiếu hoặc sai `X-XSRF-TOKEN` |
| `CORE.AUTH.ORIGIN_REJECTED` | Header `Origin` ngoài allowlist |
| `CORE.AUTH.FORBIDDEN` | Thiếu `core.tenant.manage` — tài khoản không mang cờ vận hành |

### Ghi chú

**Ghi nhật ký kiểm toán hai dòng** — §5. Phạm vi đơn vị `{id}` mở **bên trong** service tạo đơn vị, không thêm mục allowlist A12.

**Đơn vị hệ thống không nhận tài khoản quản trị bổ sung.** Tài khoản tạo ở đây mang `has_permission_bypass`; tạo nó trong đơn vị hệ thống là đặt một tài khoản có toàn bộ danh mục quyền vào **cùng đơn vị** với tài khoản vận hành — rồi đặt lại được mật khẩu của tài khoản vận hành qua [`users.md`](users.md) §9, tức khôi phục tài khoản vận hành qua HTTP mà §4 cấm. Trả `CORE.TENANT.NOT_FOUND`, cùng mã với đơn vị không tồn tại.

**Không sửa tài khoản đã có.** Endpoint chỉ **tạo mới**; bật cờ lên tài khoản đang tồn tại là việc luật M12 cấm ở mọi đường.

**Mọi ca thất bại tạo tài khoản gộp một mã là cố ý** — cùng nguyên tắc với §4: tách "`userName` đã có" ra một lý do riêng là cho người vận hành dò được tên đăng nhập trong đơn vị. Chính sách mật khẩu kiểm **trước** khi gọi `UserManager`, nên `fieldErrors["TempPassword"]` không nói gì về tên đăng nhập. Mã riêng cho tên dành riêng cũng không phá luật gộp: tên đó bị từ chối ở mọi đơn vị, bất kể database có gì. Hai lượt tạo cùng `userName` chạy đồng thời thì lượt sau cũng nhận mã gộp, không nhận 500 — **đang thi công**, cùng trạng thái với ghi chú đồng thời ở [`users.md`](users.md) §5.

---

## 7. `POST /api/v1/core/system/tenants/{id}/enter` · `POST /api/v1/core/system/tenants/leave`

**Status:** DRAFT — có mã, **test chưa chạy** ([ADR-0159](../adr/0159-quyen-theo-man-hinh-va-thao-tac-tren-danh-muc-co-san-trang-chi-tiet-vai-tro-thay-ma-tran-form-nguoi-dung-mang-vai-tro-van-hanh-toan-quyen-moi-don-vi.md) quyết định 19). Mã: `src/BE/Core/CoreAndSkill.Core.Web/Controllers/TenantWorkController.cs`, chuỗi `[HttpPost("{id:guid}/enter")]`, `[HttpPost("leave")]`; nghiệp vụ ở `TenantProvisioningService`, hàm `EnterWorkingTenantAsync(`. Test: `WorkingTenantDatabaseTests` (nhóm `RequiresDocker`), `WorkingTenantSessionTests`, `OperatorWorkingModeLogoutDatabaseTests`
**Quyền:** `[RequireSystemOperator]`

Tài khoản vận hành **làm việc trong một đơn vị nghiệp vụ**, mỗi lúc một đơn vị. Trong chế độ đó nó có **toàn quyền** ở đơn vị đó: tập quyền hiệu lực là toàn danh mục, bộ lọc đơn vị lọc theo đơn vị đang làm việc. Quản trị đơn vị (bypass) **không** có chế độ này.

### Request

`enter`: không thân; đơn vị là `{id}` trên đường dẫn — ngoại lệ có tên của luật M2: tham số này đổi **phiên**, không lọc dữ liệu. `leave`: không thân, không tham số.

### Response 200

```json
{ "success": true, "data": null, "error": null, "traceId": "9a41c07e5b2d48f3a1c6e0b7d2f39e58" }
```

Cả hai cấp lại cookie phiên: `enter` thêm claim `core.working_tenant_id`, `leave` gỡ nó. Mọi claim khác — đơn vị gốc, security stamp, thời điểm đăng nhập — giữ nguyên, nên trần tuyệt đối của phiên không reset. `leave` khi không ở chế độ làm việc vẫn trả 200 và không ghi nhật ký. FE gọi lại [`auth.md`](auth.md) §5 và menu sau mỗi lần.

### Lỗi

| `code` | `type` | HTTP | Khi nào |
| --- | --- | ---: | --- |
| `CORE.TENANT.NOT_FOUND` | `NotFound` | 404 | `enter`: không có đơn vị `{id}`, **hoặc** `{id}` là đơn vị hệ thống |
| `CORE.TENANT.INACTIVE` | `BusinessRule` | 422 | `enter`: đơn vị đang ngưng hoạt động |

**Mã dùng chung** — [`auth.md`](auth.md) §11: `CORE.AUTH.NOT_AUTHENTICATED`, `CORE.AUTH.CSRF_REJECTED`, `CORE.AUTH.ORIGIN_REJECTED`, `CORE.AUTH.FORBIDDEN` (không mang cờ vận hành).

### Ghi chú

| Luật | Vì sao |
| --- | --- |
| Claim *đơn vị đang làm việc* chỉ có nghĩa khi phiên **cũng** mang cờ vận hành; mọi phiên khác bỏ qua nó — một chỗ đọc, `OperatorWorkClaims` (`src/BE/Core/CoreAndSkill.Core.Web/Identity/OperatorWorkClaims.cs`), mà `HttpContextTenantContext` và `IOperatorWorkSession` cùng gọi (luật M18) | Claim lọt sang phiên thường là rò dữ liệu giữa đơn vị |
| Đường tra **chính người gọi** — cờ, security stamp, `/auth/*`, hồ sơ, thông báo, chế độ xem — và khu Đơn vị tra theo đơn vị gốc: controller mang dấu `[HomeTenantOnly]` ([`../quy-uoc/be-architecture.md`](../quy-uoc/be-architecture.md) §1.1) | Tài khoản vận hành không có dòng ở đơn vị đang làm việc; quên một đường thì đường đó trả 401 — hỏng theo chiều đóng |
| Mọi dòng nhật ký sinh trong chế độ làm việc mang `actor_tenant_id` (luật M14); `enter`, `leave` ghi hai dòng theo §5 | Đơn vị đích đọc được ai từ ngoài đã thao tác trên dữ liệu của mình |
| Chế độ làm việc sống trong phiên: hết phiên, đăng xuất, `leave` hay **đổi mật khẩu** là hết — đổi mật khẩu cấp lại cookie từ phiên mới, không mang claim đó; trần tuyệt đối của phiên áp nguyên | Giới hạn thời gian [`../adr/0017-khu-quan-tri-he-thong.md`](../adr/0017-khu-quan-tri-he-thong.md) đòi khi lật phần *không thấy dữ liệu nghiệp vụ* |
| Trong chế độ làm việc, các vế *đích mang cờ* của luật 4, 5, 6 ở [`users.md`](users.md) §2 không chặn tài khoản vận hành | *Vị trí mạnh nhất* — cách hiểu của phiên chính về lời người dùng |
