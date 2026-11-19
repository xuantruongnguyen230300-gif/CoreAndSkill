---
kind: luat
scope: core
verified: chua-doi-chieu
---

# Contract card — Nhật ký hoạt động (đọc nhật ký kiểm toán)

> 🚧 **ĐÃ CHỐT — ĐANG THI CÔNG** — có mã, **test chưa chạy** (đối chiếu 2026-11-18). Quyết định: [ADR-0161](../adr/0161-man-nhat-ky-hoat-dong-chi-doc-khoang-thoi-gian-bat-buoc-loc-don-vi-tuong-minh-them-ghi-sua-nguoi-dung-va-bo-co.md).
>
> | Có thật hôm nay | Sẽ thành |
> | --- | --- |
> | Route §1, §2 — `src/BE/Core/CoreAndSkill.Core.Web/Controllers/AuditLogsController.cs`, chuỗi `[RequirePermission(CorePermissions.AuditRead)]` trên `[HttpGet]` và `[HttpGet("{id:guid}")]`; lọc đơn vị ở `src/BE/Core/CoreAndSkill.Core.Infrastructure/Audit/AuditLogQueryService.cs`; lỗi §2 — `src/BE/Core/CoreAndSkill.Core.Application/Audit/AuditErrors.cs`, chuỗi `"CORE.AUDIT_LOG.NOT_FOUND"` | Test `AuditLogsEndpointDatabaseTests` (nhóm `RequiresDocker`), `AuditLogQueryHandlersTests` xanh — **chưa chạy**; gọi thử thật rồi mới lật `Status:` |

> Envelope, `ErrorType` → HTTP, phân trang: [`README.md`](README.md). Cột của bảng: [`../database/schema-core.md`](../database/schema-core.md) §9.4. Thao tác nào ghi gì: [`../wiki-core/be/10-data-retention.md`](../wiki-core/be/10-data-retention.md) §5.4. Khoá `core.audit.read`: [`../database/schema-core.md`](../database/schema-core.md) §5.2.

---

## 1. `GET /api/v1/core/audit-logs`

**Status:** DRAFT
**Quyền:** `core.audit.read`

Nhật ký của **đơn vị đang làm việc**, mới nhất trước khi màn gửi `sortDescending=true`.

### Tham số

| Tham số | Kiểu | Mặc định | Ghi chú |
| --- | --- | --- | --- |
| `page` · `pageSize` · `sortBy` · `sortDescending` | | | Theo quy ước chung, [`README.md`](README.md) §8 |
| `sortBy` allowlist | | `occurredAt` | Chỉ `occurredAt`; tiêu chí phụ `id` |
| `from` | datetime, ISO 8601 | — | **Bắt buộc.** Dòng có `occurredAt ≥ from` |
| `to` | datetime, ISO 8601 | — | **Bắt buộc.** Dòng có `occurredAt < to`; `to` phải sau `from`; `to − from` không quá **366 ngày** |
| `actor` | string | — | Khớp một phần, không phân biệt hoa thường, trên `actorDisplay` — tên đăng nhập của người làm. Tối đa 100 ký tự |
| `actionCode` | string | — | Khớp đúng một mã thao tác. Tối đa 100 ký tự |

Không `searchText`.

**Gửi `from`, `to` kèm múi giờ** (`2026-11-18T00:00:00+07:00`). Dấu `+` của múi giờ phải mã hoá URL thành `%2B` — để nguyên thì máy chủ đọc thành khoảng trắng và giá trị sai khuôn. Chuỗi **không** múi giờ vẫn được nhận, và hiểu theo giờ của **máy chủ** — FE không gửi dạng đó.

### Response 200

```json
{
  "success": true,
  "data": {
    "items": [
      {
        "id": "0193a1b2-7c4d-7e8f-9a0b-1c2d3e4f5a6b",
        "occurredAt": "2026-11-18T08:15:02+07:00",
        "actorDisplay": "an.nv",
        "isCrossTenant": false,
        "actionCode": "core.user.lock",
        "targetType": "core.user",
        "targetId": "0192f3c1-8a4e-7d21-9f10-2b7c5e0a1234",
        "targetDisplay": "Trần Thị Bình"
      }
    ],
    "page": 1,
    "pageSize": 20,
    "totalCount": 1
  },
  "error": null,
  "traceId": "9b8c7d6e5f4a3b2c1d0e9f8a7b6c5d4e"
}
```

| Field | Ghi chú |
| --- | --- |
| `actorDisplay` | Tên đăng nhập của người làm **tại thời điểm ghi**; `system` khi không có người |
| `isCrossTenant` | `true` khi người làm thuộc đơn vị khác — tài khoản vận hành làm việc trong đơn vị này |
| `actionCode` | Mã thao tác, khuôn `<tài nguyên>.<hành động>`. Nhãn do FE dịch |
| `targetDisplay` | Nhãn của đối tượng **tại thời điểm ghi**; có thể `null` |

Không trả `actorUserId`, `actorTenantId`; không `version` — dòng không ghi đè được.

### Lỗi

**Mã dùng chung** — `type` và HTTP tra ở [`auth.md`](auth.md) §11:

| `code` | Khi nào |
| --- | --- |
| `CORE.VALIDATION.FAILED` | `fieldErrors["From"]`, `["To"]` mã `CORE.VALIDATION.REQUIRED` khi thiếu; `fieldErrors["To"]` mã `CORE.VALIDATION.DATE_RANGE_INVALID` khi `to` không sau `from`, mã `CORE.VALIDATION.DATE_RANGE_TOO_LONG` kèm `messageParams.MaxDays` khi quá 366 ngày; `Actor`, `ActionCode` quá dài — `CORE.VALIDATION.MAX_LENGTH`; `Page`, `PageSize`, `SortBy` theo [`README.md`](README.md) §8 |
| `CORE.AUTH.NOT_AUTHENTICATED` | Chưa đăng nhập |
| `CORE.AUTH.FORBIDDEN` | Thiếu `core.audit.read` |

### Ghi chú

**Khoảng thời gian bắt buộc có trần là chủ đích.** Bảng nhật ký là bảng lớn nhất hệ theo thời gian; khoảng bắt buộc giữ cả
phép lọc lẫn phép đếm `totalCount` trong một đoạn có hạn của chỉ mục `(tenant_id, occurred_at DESC)`. Muốn xem dài hơn thì
xem từng đoạn.

**Lọc người bằng chuỗi, không bằng id.** Tên đăng nhập của tài khoản đã xoá vẫn nằm trong dòng, tài khoản vận hành làm việc
hộ không có trong danh sách người dùng của đơn vị, và người xem nhật ký không cần quyền xem người dùng để lọc.

---

## 2. `GET /api/v1/core/audit-logs/{id}`

**Status:** DRAFT
**Quyền:** `core.audit.read`

### Response 200

Mọi trường của phần tử §1, cộng:

| Field | Ghi chú |
| --- | --- |
| `beforeValue` | Đối tượng JSON hay `null` — đúng như đã ghi |
| `afterValue` | Đối tượng JSON hay `null` — đúng như đã ghi |
| `ipAddress` | Địa chỉ của người làm, sau bước chuyển tiếp của proxy; có thể `null` |
| `traceId` | Mã lần gọi đã ghi dòng này — nối với log vận hành và với dòng thứ hai của thao tác xuyên đơn vị |

### Lỗi

| `code` | `type` | HTTP | Khi nào |
| --- | --- | ---: | --- |
| `CORE.AUDIT_LOG.NOT_FOUND` | `NotFound` | 404 | Không có dòng nào mang `id` này **trong đơn vị đang làm việc** — dòng của đơn vị khác cũng nhận đúng mã này. Catalog `AuditErrors` |

**Mã dùng chung:** `CORE.AUTH.NOT_AUTHENTICATED`, `CORE.AUTH.FORBIDDEN` như §1.

### Ghi chú

**Hình dạng `beforeValue`, `afterValue` theo mã.** Dòng `core.user.update` mang đúng các trường đã đổi, trong ba khoá `email`, `fullName`, `phoneNumber` — ví dụ `{ "email": "cu@vd.vn" }` → `{ "email": "moi@vd.vn" }`. Hình dạng của mã khác: thẻ của thao tác ghi ra mã đó ([`users.md`](users.md) §7 cho `core.user.role_assign`, [`permissions.md`](permissions.md) §6 cho `core.permission.matrix_update`).

**Không lớp che ở đường đọc.** Giá trị trả đúng như đã ghi; nội dung nhạy cảm không bao giờ được đưa vào nhật ký — luật ở
đường ghi (S13 ở [`../RULES-BE.md`](../RULES-BE.md)). Thấy giá trị nhạy cảm ở đây là thấy một đường ghi sai: sửa đường ghi,
không thêm lớp che.

---

## 3. Luật chung của hai endpoint

1. **Lọc đơn vị tường minh.** `core.audit_log` không có bộ lọc đơn vị toàn cục
   ([`../database/schema-core.md`](../database/schema-core.md) §1.3, miễn trừ thứ ba): mọi truy vấn tự đặt `tenant_id` bằng
   đơn vị của ngữ cảnh. Luật B12 ở [`../RULES-BE.md`](../RULES-BE.md).
2. **Đơn vị của ngữ cảnh** là đơn vị của phiên — với tài khoản vận hành đang làm việc trong một đơn vị, là đơn vị đó
   ([ADR-0159](../adr/0159-quyen-theo-man-hinh-va-thao-tac-tren-danh-muc-co-san-trang-chi-tiet-vai-tro-thay-ma-tran-form-nguoi-dung-mang-vai-tro-van-hanh-toan-quyen-moi-don-vi.md)
   quyết định 19). Nhật ký của đơn vị hệ thống không có đường đọc qua giao diện — người dùng chốt chưa làm.
3. **Đọc nhật ký không ghi nhật ký.**
4. **Không xuất** — người dùng chốt; không khoá `core.audit.export`.
