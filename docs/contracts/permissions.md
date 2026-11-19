---
kind: luat
scope: core
verified: chua-doi-chieu
---

# Contract card — Permissions (phân quyền theo màn hình × thao tác)

> 🚧 **ĐÃ CHỐT — ĐANG THI CÔNG** ([ADR-0159](../adr/0159-quyen-theo-man-hinh-va-thao-tac-tren-danh-muc-co-san-trang-chi-tiet-vai-tro-thay-ma-tran-form-nguoi-dung-mang-vai-tro-van-hanh-toan-quyen-moi-don-vi.md)). Mọi card giữ `Status: DRAFT`: chưa endpoint nào được gọi thử ([`README.md`](README.md) §3).
>
> | Có thật hôm nay | Sẽ thành |
> | --- | --- |
> | Ma trận chung vai trò × quyền: `src/BE/Core/CoreAndSkill.Core.Web/Controllers/PermissionsController.cs`, chuỗi `[HttpPut("matrix")]`, token là băm cả tập; màn FE `src/FE/src/app/platform/quan-tri/phan-quyen/` | Quyền của **một** vai trò ở §4, §6, token của vai trò; `PermissionsController` và màn ma trận gỡ |
> | Bộ kiểm quyền không phân biệt khoá đặc quyền: `src/BE/Core/CoreAndSkill.Core.Infrastructure/Permissions/PermissionChecker.cs`, chuỗi `if (hasBypass)` | §5 — khoá đặc quyền bị bỏ qua ở nhánh vai trò |
> | Nhật ký của lần ghi `role_permission` — đối chiếu 2026-09-22, mục *Nhật ký kiểm toán* ở §6 | Giữ nguyên, đường ghi đổi endpoint |
>
> Envelope, `ErrorType` → HTTP, khuôn mã lỗi: [`README.md`](README.md). Bảng dữ liệu:
> [`../database/schema-core.md`](../database/schema-core.md) §5.

---

## 1. Mô hình — màn hình × thao tác

```text
người dùng ──< vai trò >──< quyền >── màn hình (tài nguyên)
```

| Khái niệm | Bảng | Trên giao diện |
| --- | --- | --- |
| Màn hình | `core.permission_resource` | Một hàng của bảng quyền. Nhãn `name_key`, thứ tự `display_order`, nhóm theo `module_key` — `null` là nhóm Core, khoá dịch nhóm `permission.group.<moduleKey>`, Core dùng `permission.group.core` |
| Thao tác | `core.permission` | Một ô của hàng. Khuôn mã `<màn>.<thao tác>` |
| Cấp quyền | `core.role_permission` | Ô được tick, của một vai trò |

**Thao tác chuẩn — định nghĩa gốc.** Sáu cột cố định, theo đúng thứ tự: `read` (Xem), `create` (Thêm), `update` (Sửa), `delete` (Xoá), `export` (Xuất), `import` (Nhập). Mọi `action` khác là **thao tác riêng**, đứng sau sáu cột theo `display_order` — ví dụ Khoá, Đặt lại mật khẩu, Gán vai trò, Phân quyền. Màn không khai một thao tác chuẩn thì ô đó trống, không có ô tick. Tập thao tác chuẩn là một hằng ở `Core.Application`; FE nhận cờ `isStandard`, không giữ bản sao.

| Thứ tự | `action` | Nhãn cột | Khoá dịch của nhãn cột |
| ---: | --- | --- | --- |
| 1 | `read` | Xem | `permission.action.read` |
| 2 | `create` | Thêm | `permission.action.create` |
| 3 | `update` | Sửa | `permission.action.update` |
| 4 | `delete` | Xoá | `permission.action.delete` |
| 5 | `export` | Xuất | `permission.action.export` |
| 6 | `import` | Nhập | `permission.action.import` |

Nhãn cột chuẩn là khoá dịch **chung** ở tầng Core của FE, không lấy từ `nameKey` của từng khoá: sáu cột cùng một nhãn trên mọi màn. Cột của thao tác riêng mang nhãn từ `actions[].nameKey` của chính khoá đó.

**Mỗi màn cấp được qua vai trò có đúng một khoá `read`** (luật B38). Có *Xem* thì thấy mục menu và vào được màn — mục menu, tuyến FE và endpoint đọc dùng chung khoá đó ([`meta-menu.md`](meta-menu.md) §1.4).

**Không endpoint nào dựa trên một hằng số vai trò** — vai trò là dữ liệu ([ADR-0005](../adr/0005-permission-based.md), luật S1/S2 ở [`../RULES-BE.md`](../RULES-BE.md) §6).

**Quyền dùng trong file này:** `core.role.read` (đọc) và `core.role.grant` (Phân quyền). Danh mục đầy đủ:
[`../database/schema-core.md`](../database/schema-core.md) §5.2 — card không chép lại.

**Module khai màn và thao tác** bằng `IPermissionCatalogSource`; dòng vào `core.permission` qua migration của chính module. Bảng quyền dựng từ dòng danh mục trong database, nên màn của module tự hiện. Module ví dụ `sample-catalog` vào bằng một script SQL ở vùng dự án ([ADR-0159](../adr/0159-quyen-theo-man-hinh-va-thao-tac-tren-danh-muc-co-san-trang-chi-tiet-vai-tro-thay-ma-tran-form-nguoi-dung-mang-vai-tro-van-hanh-toan-quyen-moi-don-vi.md) quyết định 7).

---

## 2. Deny-by-default — và hệ quả của nó

> **Không có dòng cấp quyền nghĩa là KHÔNG được phép.**

1. **Vai trò chưa tick gì thì người mang nó bị 403 ở mọi endpoint có kiểm quyền** — trừ tài khoản mang `has_permission_bypass`. Danh mục không chờ ai nạp: nó vào database **bằng migration idempotent** ([`../database/migration-policy.md`](../database/migration-policy.md) §4.1); tiến trình ứng dụng **không** ghi danh mục.
2. **Hàng của bảng quyền KHÔNG dựng từ bảng cấp quyền, cũng không từ menu.** Dựng từ đó thì màn chưa cấp cho ai **biến mất khỏi UI** — và không còn đường nào cấp nó nữa. Hàng luôn dựng từ danh mục; ô chưa cấp là ô trống.

Điểm 2 là loại lỗi tự nhốt mình: hệ thống vẫn chạy, chỉ là một tính năng không bao giờ bật lên được.

---

## 3. Phiên bản — token của vai trò

> 📖 Token đi trên dây theo khuôn chung — `GET` trả `version`, `PUT` gửi lại, lệch ⇒ 409 không ghi gì:
> [`../wiki-core/be/06-concurrency-control.md`](../wiki-core/be/06-concurrency-control.md) §6.3.

| # | Luật riêng của tập quyền một vai trò |
| --- | --- |
| 1 | `version` là `concurrency_stamp` của **vai trò** — cùng token với [`roles.md`](roles.md) §1, §3. Tập quyền có một bản ghi cha, cùng lý lẽ [ADR-0082](../adr/0082-gan-vai-tro-dung-token-cua-tai-khoan.md) |
| 2 | Phép so-và-đổi là **một** câu `UPDATE … WHERE id = @id AND concurrency_stamp = @version` trên `core.app_role`, chạy **trước** mọi thay đổi `role_permission`, trong cùng transaction; 0 dòng ⇒ 409. Hai lượt lưu cùng lúc xếp hàng ở dòng vai trò |
| 3 | `PUT` phải **phủ đủ** mọi khoá cấp được của danh mục. Thiếu bất kỳ phần tử nào ⇒ **400**, **không ghi gì** |

**Luật 3 mạnh hơn "cấm mảng rỗng".** Một payload tải được 4 trên 7 khoá vẫn thu hồi 3 khoá kia, mà `NotEmpty()` không thấy gì bất thường. Vắng mặt một phần tử là **lỗi của client**, không phải lệnh thu hồi: muốn thu hồi thì gửi phần tử đó với `granted: false`.

> **Một ngữ nghĩa mà SỰ VẮNG MẶT mang ý nghĩa phá huỷ là ngữ nghĩa không an toàn** — mọi lỗi tải
> thiếu đều trở thành một lệnh xoá hợp lệ.

Hệ quả phải chấp nhận: đổi tên vai trò và lưu quyền dùng chung một token; mỗi `PUT` trả token mới để FE thay ngay. Thay đổi bằng SQL tay trên `role_permission` không đổi token.

---

## 4. `GET /api/v1/core/roles/{id}/permissions`

**Status:** DRAFT
**Quyền:** `core.role.read`

Bảng quyền của **một** vai trò: mọi màn cấp được qua vai trò, mọi thao tác của từng màn, kể cả ô chưa tick.

### Response 200

```json
{
  "success": true,
  "data": {
    "roleId": "0192f3c2-1111-7000-8000-000000000002",
    "version": "4b1f0c2e-7a3d-4e59-9c86-2d0e5f7a1b34",
    "screens": [
      {
        "resourceKey": "core.user",
        "nameKey": "resource.core.user",
        "moduleKey": null,
        "displayOrder": 10,
        "actions": [
          { "permissionId": "0192f3d0-0001-7000-8000-000000000001", "code": "core.user.read", "action": "read", "nameKey": "permission.core.user.read", "isStandard": true, "granted": true },
          { "permissionId": "0192f3d0-0001-7000-8000-000000000003", "code": "core.user.lock", "action": "lock", "nameKey": "permission.core.user.lock", "isStandard": false, "granted": false }
        ]
      }
    ]
  },
  "error": null,
  "traceId": "431c80978b79e341f1008b198d1cfb86"
}
```

| Field | Ghi chú |
| --- | --- |
| `screens` | **Mọi** màn cấp được qua vai trò trong danh mục, sắp theo nhóm rồi `displayOrder` — §2 điểm 2. Không có màn của khoá đặc quyền (§5) |
| `moduleKey` | `null` = màn của Core; khác `null` = màn của module đó. FE gom nhóm theo trường này |
| `actions` | Thao tác **màn đó khai**, không đệm ô trống. BE trả thao tác chuẩn trước, theo thứ tự ở bảng §1, rồi thao tác riêng theo `display_order`. FE đặt ô vào cột theo `action`, không theo vị trí trong mảng; cột chuẩn mà màn không khai là ô trống không tick |
| `actions[].isStandard` | `true` khi `action` thuộc sáu thao tác chuẩn (§1) |
| `actions[].granted` | Vai trò này có dòng cấp còn hiệu lực cho khoá đó |
| `nameKey`, `actions[].nameKey` | **Khoá i18n**, không phải câu tiếng Việt (luật R8) |
| `version` | Token của vai trò — §3 |

### Lỗi

| `code` | `type` | HTTP | Khi nào |
| --- | --- | ---: | --- |
| `CORE.ROLE.NOT_FOUND` | `NotFound` | 404 | Không có vai trò đó trong đơn vị này — kể cả vai trò của đơn vị khác (luật M7) |

**Mã dùng chung** — `type` và HTTP tra ở [`auth.md`](auth.md) §11: `CORE.AUTH.NOT_AUTHENTICATED`, `CORE.AUTH.FORBIDDEN` (thiếu `core.role.read`).

**Không phân trang.** FE cần **toàn bộ** để dựng bảng; phân trang ở đây chỉ tạo ra một đường tải thiếu.

---

## 5. Khoá đặc quyền — định nghĩa gốc

Danh sách khoá đặc quyền là một hằng ở `Core.Application`. Hôm nay có đúng `core.tenant.manage` — gác khu Đơn vị ([`tenants.md`](tenants.md)). Một khoá đặc quyền:

1. không có trong `screens` của §4;
2. bị `PUT` §6 từ chối — `CORE.PERMISSION.NOT_FOUND`, như một khoá không tồn tại;
3. bị bộ kiểm quyền **bỏ qua ở nhánh vai trò** — một dòng cấp chèn bằng SQL tay cũng không mở được gì;
4. chỉ **tài khoản vận hành** có nó ([`tenants.md`](tenants.md) §7). Tài khoản mang `has_permission_bypass` có toàn danh mục **trừ** khoá đặc quyền — quản trị đơn vị không vào khu Đơn vị.

Luật S33 ở [`../RULES-BE.md`](../RULES-BE.md) §6. Vì sao: quyền trên mọi đơn vị chỉ thuộc tài khoản vận hành; một khoá cấp được qua vai trò, hay đến qua cờ bypass, là quyền xuyên đơn vị cấp từ bên trong một đơn vị ([ADR-0159](../adr/0159-quyen-theo-man-hinh-va-thao-tac-tren-danh-muc-co-san-trang-chi-tiet-vai-tro-thay-ma-tran-form-nguoi-dung-mang-vai-tro-van-hanh-toan-quyen-moi-don-vi.md) phương án J).

---

## 6. `PUT /api/v1/core/roles/{id}/permissions`

**Status:** DRAFT
**Quyền:** `core.role.grant`

**Ghi đè toàn bộ** tập quyền của vai trò `{id}` theo đúng nội dung gửi lên.

> 🛑 **`core.role.grant` tương đương toàn quyền trong đơn vị.** Endpoint này **không** đối chiếu tập
> quyền của người gọi: người giữ khoá tự gắn được mọi khoá cấp được vào vai trò của mình. Lý do, phương
> án đã loại: [ADR-0051](../adr/0051-permission-write-la-khoa-goc-cua-don-vi.md).

### Request

```json
{
  "version": "4b1f0c2e-7a3d-4e59-9c86-2d0e5f7a1b34",
  "entries": [
    { "permissionId": "0192f3d0-0001-7000-8000-000000000001", "granted": true },
    { "permissionId": "0192f3d0-0001-7000-8000-000000000003", "granted": false }
  ]
}
```

| Field | Bắt buộc | Ghi chú |
| --- | --- | --- |
| `version` | ✔ | Token của vai trò từ `GET` gần nhất (§4, [`roles.md`](roles.md) §1, §5). Thiếu ⇒ 409 |
| `entries` | ✔ | **Phủ đủ** mọi khoá cấp được của danh mục (§3 luật 3) |
| `entries[].granted` | ✔ | `false` là hợp lệ và nghĩa là "vai trò này không có khoá đó" |

Tick một thao tác tự tick *Xem* của cùng màn, bỏ *Xem* tự bỏ cả hàng — **chỉ ở FE**. BE không chặn một tập có thao tác mà thiếu *Xem*.

### Response 200

```json
{ "success": true, "data": { "version": "c7e2a915-0b4d-4f36-8a1e-5d9b3c6f2e70" }, "error": null, "traceId": "4bc61c0135830e5f663567b22dcf5c40" }
```

Trả `version` **mới** để FE lưu thay ngay.

### Lỗi

| `code` | `type` | HTTP | Khi nào | Khoá `fieldErrors` |
| --- | --- | ---: | --- | --- |
| `CORE.PERMISSION.ENTRIES_INCOMPLETE` | `Validation` | 400 | `entries` thiếu bất kỳ khoá cấp được nào | `Entries` |
| `CORE.PERMISSION.DUPLICATE_ENTRY` | `Validation` | 400 | Cùng một `permissionId` từ hai lần. `messageParams.PermissionId` là id lặp đầu tiên | `Entries` |
| `CORE.ROLE.NOT_FOUND` | `NotFound` | 404 | Không có vai trò đó trong đơn vị này | — |
| `CORE.PERMISSION.NOT_FOUND` | `BusinessRule` | 422 | `permissionId` không tồn tại, hoặc là khoá đặc quyền (§5). `messageParams.PermissionId` | — |
| `CORE.PERMISSION.SYSTEM_ROLE_CANNOT_LOSE_GRANT` | `BusinessRule` | 422 | Payload bỏ `core.role.grant` khỏi một vai trò `is_system` | — |
| `CORE.CONCURRENCY.CONFLICT` | `Conflict` | 409 | `version` thiếu hoặc lệch token của vai trò — §3 | — |

**Mã dùng chung** — `type` và HTTP tra ở [`auth.md`](auth.md) §11: `CORE.VALIDATION.FAILED` (`entries` là `null` — `fieldErrors["Entries"]`; một phần tử `null` — `fieldErrors["Entries[i]"]`; mã `CORE.VALIDATION.REQUIRED`), `CORE.AUTH.NOT_AUTHENTICATED`, `CORE.AUTH.CSRF_REJECTED`, `CORE.AUTH.ORIGIN_REJECTED`, `CORE.AUTH.FORBIDDEN` (thiếu `core.role.grant`).

> **Một id trỏ tới bản ghi không tồn tại là `BusinessRule` 422, KHÔNG kèm `fieldErrors`** — `Validation`
> là thứ tính được từ payload, không cần DB ([`../quy-uoc/be-cqrs-handler.md`](../quy-uoc/be-cqrs-handler.md) §3.2).

### Ghi chú — mọi nhánh lỗi phải chặn TRƯỚC khi ghi

Toàn bộ phép kiểm ở bảng trên nằm ở validator, hoặc ở đầu handler trước mọi thao tác ghi. Phép thử nghiệm thu kiểm **cả hai vế**: mã lỗi đúng **và** bảng không đổi một dòng nào — đọc qua `IgnoreQueryFilters([CoreQueryFilters.SoftDeleteKey])`. Dạng không tham số bị luật **B6** cấm.

`permissionId` trùng là 400, không phải "tự lọc trùng": `ToDictionary` trên khoá trùng ném `ArgumentException` ⇒ 500.

### Ghi đè xoá MỀM, không `DELETE`

Thao tác ghi đè xoá mềm dòng cũ rồi thêm dòng mới. Unique index phải là index **một phần** — nếu không, cấp lại một khoá đã thu hồi vỡ khoá trùng `23505` ([`../database/schema-core.md`](../database/schema-core.md) §3.3).

**Hiệu lực với phiên đang chạy:** từ request kế tiếp của mọi người mang vai trò — [`users.md`](users.md) §6.

### Nhật ký kiểm toán của lần ghi ma trận — định nghĩa gốc

Lý do và phương án đã loại: [ADR-0052](../adr/0052-ghi-ma-tran-phan-quyen-luon-vao-nhat-ky-kiem-toan.md). Luật áp cho **mọi** đường ghi `core.role_permission` qua ứng dụng, không riêng endpoint này. Seed khi tạo đơn vị cũng thuộc diện.

1. Mỗi vai trò có **ít nhất một ô đổi** trong lượt `SaveChanges` sinh **đúng một** dòng, trong cùng transaction. Không ô nào đổi thì không dòng nào.
2. "Ô đổi" xác định **theo giá trị**: dòng mới thêm, hoặc `is_deleted` đổi từ `false` sang `true`.
3. Không ghi `core.role_permission` bằng đường bỏ qua `ChangeTracker` (`ExecuteUpdateAsync`, `ExecuteDeleteAsync`, SQL thô).
4. Ô chỉ đổi bằng hai đường ở luật 2. Mã ứng dụng **không** khôi phục dòng đã xoá mềm và **không** xoá cứng dòng `RolePermission` qua `ChangeTracker`: interceptor ném ngoại lệ. Ngoại lệ có tên: entry `Deleted` mà vai trò chủ cũng `Deleted` trong cùng lượt, và cascade khi xoá cứng vai trò ([ADR-0054](../adr/0054-o-ma-tran-chi-doi-bang-them-dong-va-xoa-mem.md)). Ép bằng gì: hàng S18 ở [`../RULES-BE.md`](../RULES-BE.md) §6.

| Cột ([`../database/schema-core.md`](../database/schema-core.md) §9.4) | Giá trị |
| --- | --- |
| `action_code` | `core.permission.matrix_update` — giữ tên này để dòng mọi thời điểm tra chung một mã |
| `tenant_id` | Đơn vị của vai trò |
| `actor_user_id` · `actor_display` | Người gọi. `null` · `system` khi không có người |
| `actor_tenant_id` | Đơn vị của người gọi khi khác đơn vị của vai trò — tài khoản vận hành đang làm việc trong đơn vị (luật M14) |
| `target_type` · `target_id` | `core.role` · id vai trò |
| `target_display` | Tên vai trò **tại thời điểm ghi** |
| `before_value` | `null` |
| `after_value` | Hai danh sách **mã khoá** (không phải id), sắp theo thứ tự chữ. Danh sách rỗng vẫn khai |

```json
{ "granted": ["core.user.delete", "core.user.lock"], "revoked": [] }
```

Dòng có `after_value` rỗng nghĩa là **không biết ô nào**, không phải **không ô nào**.

> ✅ **CÓ THẬT** (đối chiếu 2026-09-22) cho đường ghi qua interceptor:
> `src/BE/Core/CoreAndSkill.Core.Infrastructure/Persistence/Interceptors/AuditLogInterceptor.cs` — chuỗi
> `StageMatrixUpdatesAsync` và chuỗi `ClassifyCell`. Test trên PostgreSQL thật xanh ở máy (`dotnet test` 2026-11-03,
> Docker `postgres:18`), CI chưa chạy: luật S17 ở [`../RULES-BE.md`](../RULES-BE.md) §6.

---

## 7. Rủi ro rollout — thêm khoá mới cho một tính năng mới

Thêm `[RequirePermission("core.bao-cao.read")]` mà **không** thêm dòng seed nghĩa là attribute hỏi một khoá không có trong database: 403 cho **mọi** người ở đúng tính năng vừa thêm. Test B7 đối chiếu **hai chiều** hằng số khoá ↔ dòng seed chặn ca này với khoá của Core; khoá, dòng migration và endpoint đổi **cùng lượt** — [`../database/migration-policy.md`](../database/migration-policy.md) §8. Khoá của module đi cùng đường, trong migration của chính module (B9).

**Dòng cấp trỏ tới khoá đã xoá mềm** là rác — vô hại về an ninh, nhưng là dấu hiệu đường bỏ khoá chưa dọn dòng cấp:

```sql
SELECT rp.id, p.code
FROM   core.role_permission rp
JOIN   core.permission      p ON p.id = rp.permission_id
WHERE  rp.is_deleted = false
  AND  p.is_deleted  = true;
```

Mong đợi: 0 dòng.

---

## 8. Nghiệm thu — sáu phép thử

| # | Phép thử | PASS |
| --- | --- | --- |
| 1 | `PUT` với `entries: []` | **400**, bảng **không đổi một dòng nào** |
| 2 | `PUT` thiếu đúng một khoá cấp được | **400** |
| 3 | `GET` rồi `PUT` ngay với `version` vừa nhận | **200**, response mang `version` mới |
| 4 | Hai `PUT` liên tiếp dùng **cùng một** `version` | Lần đầu 200, lần sau **409**, lần sau không ghi gì |
| 5 | Lưu hai lần cùng một cặp (vai trò, khoá) | Không vỡ khoá trùng `23505` |
| 6 | `PUT` có `core.tenant.manage`; và một dòng cấp `core.tenant.manage` chèn bằng SQL cho một vai trò | **422** `CORE.PERMISSION.NOT_FOUND`; người mang vai trò đó vẫn bị 403 ở khu Đơn vị |
