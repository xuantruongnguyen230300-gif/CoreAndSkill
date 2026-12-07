---
kind: luat
scope: du-an
verified: chua-doi-chieu
---

# Contract card — Thông báo hệ thống (module `nong-nghiep`, pha 6)

> 🚧 **ĐÃ CHỐT — ĐANG THI CÔNG** (card viết TRƯỚC mã, lượt Pha 6 luồng B, 2026-11-28). Card giữ `Status: DRAFT` ([`../README.md`](../README.md) §3): chưa endpoint nào được gọi thử.
>
> | Có thật hôm nay | Sẽ thành |
> | --- | --- |
> | Controller — `src/BE/Modules/NongNghiep/CoreAndSkill.Modules.NongNghiep.Endpoints/Controllers/NoticeControllers.cs`, chuỗi `private const string SystemNoticesRoute = NongNghiepRoutes.V1 + "/system-notices";`; thực thể — `src/BE/Modules/NongNghiep/CoreAndSkill.Modules.NongNghiep.Domain/Notices/SystemNotice.cs`, chuỗi `public sealed class SystemNotice : CatalogEntity`; lệnh gửi — `src/BE/Modules/NongNghiep/CoreAndSkill.Modules.NongNghiep.Application/SystemNotices/SystemNoticeCommands.cs`, chuỗi `internal sealed class SendSystemNoticeCommandHandler(`; khoá dòng `FOR UPDATE` — `src/BE/Modules/NongNghiep/CoreAndSkill.Modules.NongNghiep.Infrastructure/SystemNotices/EfSystemNoticeServices.cs`, chuỗi `public async Task<SystemNotice?> FindForSendAsync(Guid id, CancellationToken ct)`; test — `src/BE/Modules/NongNghiep/Tests/CoreAndSkill.Modules.NongNghiep.IntegrationTests/Phase6EndpointsTests.cs`, chuỗi `SendingToAll_NotifiesEveryActiveUser_WritesOneLogRowEach_SkipsTheLocked_AndLocksTheNotice_THT_AC_03_1_03_5_03_6` (đọc mã 2026-11-28). Build xanh; test Docker chưa chạy ở lượt này | Người dùng áp script `0016`, `0017` (**chưa áp**), gọi thử thật, thay ví dụ bằng response thật rồi lật `Status:`; hình dạng dưới đây không đổi. **Chưa gọi thử trên database dev** |
>
> Nghiệp vụ: [`../../../spec/nong-nghiep/thong-bao-he-thong/business-rules.md`](../../../spec/nong-nghiep/thong-bao-he-thong/business-rules.md). Cơ chế gửi: [ADR-0181](../../adr/0181-nhanh-du-an-thong-bao-he-thong-gui-ngay-qua-inotificationpublisher-cung-giao-dich-khong-outbox-hen-gio-de-sau-khu-thong-bao-fe-a16-dung-o-core.md). Card đi cùng: [`notice-history.md`](notice-history.md), [`../notifications.md`](../notifications.md). Tham số danh sách, `fieldErrors`, `version` theo [`../README.md`](../README.md) §8 và [`catalog.md`](catalog.md) §0.

Đường dẫn `/api/v1/nong-nghiep/system-notices`; quyền `nong-nghiep.system-notices.{read,create,update,delete,send}`. **Gửi là quyền riêng `send`**, không dùng lại `update` (`THT-AC-03.9`).

## 0. Mô hình

Quản trị soạn **thông báo hệ thống** rồi **gửi ngay** cho người dùng của đơn vị; người nhận đọc **trong ứng dụng** (khu thông báo của Core). Bản đầu: chỉ kênh trong ứng dụng; **không** hẹn giờ/định kỳ, **không** đính kèm, **không** liên kết sang màn khác (`THT-BR-01`, `THT-BR-03`, `THT-BR-07`; ADR-0181 quyết định 5).

| Field | Miền |
| --- | --- |
| `code` | ≤ 50, duy nhất trong đơn vị không phân biệt hoa thường |
| `title` | Bắt buộc, ≤ 200 (cột `name` của khuôn danh mục) |
| `content` | Bắt buộc, **chữ thuần**, ≤ 1.000 ký tự (`THT-BR-06`); chuỗi lưu nguyên văn (kể cả thẻ HTML — FE hiện như chữ), chỉ cắt khoảng trắng hai đầu |
| `recipientType` | `ALL` Tất cả người dùng của đơn vị · `ROLE` Theo vai trò · `USER` Theo người dùng (nhận cả nhãn) |
| `recipientIds` | `ROLE`: id vai trò (≥ 1, có thật); `USER`: id người dùng **Hoạt động** (≥ 1); `ALL`: bỏ qua, danh sách rỗng. Tối đa 500 |
| `status` | `DRAFT` Nháp · `SENT` Đã gửi (một chiều) |
| `sentAt` | Lúc gửi; `null` ở bản nháp |

- **Nháp** sửa, xoá được. **Đã gửi** khoá `code`, `title`, `content`, `recipientType`, `recipientIds` và **không xoá**; chỉ `isActive` bật tắt được (người nhận vẫn giữ thông báo đã nhận) — `PUT` đổi ô khác là `NONGNGHIEP.SYSTEM_NOTICE.ALREADY_SENT` (422).
- **Gửi** chạy trong **một giao dịch** ([ADR-0181](../../adr/0181-nhanh-du-an-thong-bao-he-thong-gui-ngay-qua-inotificationpublisher-cung-giao-dich-khong-outbox-hen-gio-de-sau-khu-thong-bao-fe-a16-dung-o-core.md) quyết định 2): khoá dòng `FOR UPDATE` (hai lượt đồng thời chỉ gửi **một** lần), dựng tập người nhận, gọi bên gửi tập trung của Core (mã `nong-nghiep.system-notice`, tham số `Title`, `Content`, `ModuleKey` `nong-nghiep`, kênh trong ứng dụng), thêm một dòng lịch sử mỗi người, đánh dấu `SENT`. Hoặc cả thông báo của Core, mọi dòng lịch sử và trạng thái cùng có, hoặc không gì cả (`THT-AC-03.7`).
- **Tập người nhận** khi gửi: `ALL` = mọi người dùng Hoạt động của đơn vị (người bị khoá không nhận); `ROLE` = người dùng Hoạt động mang **một trong** các vai trò **tại lúc gửi** (người nhận vai trò sau đó không thấy thông báo cũ); `USER` = các người được chọn mà còn Hoạt động lúc gửi. Trần 10.000 người một lần gửi.

## 1. `GET /api/v1/nong-nghiep/system-notices`

**Status:** DRAFT
**Quyền:** `nong-nghiep.system-notices.read`

`page` · `pageSize` · `sortDescending` theo [`../README.md`](../README.md) §8; `sortBy` mặc định `code`, allowlist `code`, `title`, `status`, `sentAt`, `isActive`; `searchText` khớp mã hoặc tiêu đề (không phân biệt hoa thường và dấu, ≤ 100); lọc `status` (`DRAFT`/`SENT`), `isActive`. Đơn vị khác không thấy (`CH-BR-01`).

`items[]`: `{ "id", "code", "title", "content", "recipientType", "recipientCount", "recipients": [], "status", "sentAt", "isActive", "createdAt", "createdBy", "updatedAt", "updatedBy", "version" }` — danh sách để `recipients` rỗng; `recipientCount` = số dòng vai trò/người dùng đã chọn (0 với `ALL`).

## 2. `GET /api/v1/nong-nghiep/system-notices/{id}`

**Status:** DRAFT
**Quyền:** `nong-nghiep.system-notices.read`

Như §1 nhưng `recipients` đủ: `[{ "id": "…", "name": "Cán bộ kỹ thuật" }]` (tên vai trò hay họ tên người dùng; người đã xoá thì vắng). Lỗi: `NONGNGHIEP.SYSTEM_NOTICE.NOT_FOUND` (404).

## 3. `POST /api/v1/nong-nghiep/system-notices` — Lưu nháp

**Status:** DRAFT
**Quyền:** `nong-nghiep.system-notices.create`

```json
{ "code": "TB-002", "title": "Họp tổng kết", "content": "Họp lúc 8h sáng mai.", "recipientType": "ROLE", "recipientIds": ["0193a4d0-…"], "isActive": true }
```

**201** `{ "id": "…" }` kèm `Location`; trạng thái `DRAFT`, **chưa ai nhận** (`THT-AC-02.8`). Lỗi `fieldErrors`: `Code`, `Title`, `Content`, `RecipientType` `CORE.VALIDATION.REQUIRED`/`MAX_LENGTH`/`FORMAT` (nội dung 1.001 ký tự: `MAX_LENGTH` ở `Content` — `THT-TB-02`); `RecipientIds` `NONGNGHIEP.SYSTEM_NOTICE.NO_RECIPIENT` (kiểu vai trò/người dùng mà chưa chọn ai), `…RECIPIENT_NOT_FOUND` (không có thật / người dùng không Hoạt động); `Code` `NONGNGHIEP.CATALOG.CODE_TAKEN`.

## 4. `PUT /api/v1/nong-nghiep/system-notices/{id}`

**Status:** DRAFT
**Quyền:** `nong-nghiep.system-notices.update`

Thân như §3 cộng `version`. Nháp: sửa mọi ô, **THAY** người nhận. Đã gửi: chỉ `isActive` (các ô khác gửi nguyên như đang lưu). **200** `data: null`. Lỗi: như §3; `NONGNGHIEP.SYSTEM_NOTICE.ALREADY_SENT` (422); `NOT_FOUND`; `CORE.CONCURRENCY.CONFLICT` (409).

## 5. `DELETE /api/v1/nong-nghiep/system-notices/{id}`

**Status:** DRAFT
**Quyền:** `nong-nghiep.system-notices.delete`

Chỉ nháp → **200** `data: null` (xoá mềm kéo theo người nhận). Đã gửi: `ALREADY_SENT` (422) — chỉ ngừng hoạt động (`THT-AC-04.2`).

## 6. `POST /api/v1/nong-nghiep/system-notices/{id}/send` — Gửi

**Status:** DRAFT
**Quyền:** `nong-nghiep.system-notices.send`

Không thân. **200** `data` = `{ "recipientCount": 10, "sentAt": "2026-11-28T03:00:00+00:00" }`. Lỗi: `NONGNGHIEP.SYSTEM_NOTICE.ALREADY_SENT` (422; lượt sau của hai lượt đồng thời — `THT-AC-03.5`), `NONGNGHIEP.SYSTEM_NOTICE.NO_RECIPIENT` (422; tập người dùng Hoạt động rỗng — `THT-AC-03.4`; thông báo vẫn `DRAFT`, không gửi gì), `NOT_FOUND` (404); lỗi của bên gửi tập trung đi nguyên (giao dịch huỷ, thông báo vẫn `DRAFT`, không dòng lịch sử).

## 7. `GET …/recipient-options/roles` và `GET …/recipient-options/users` — ô chọn người nhận

**Status:** DRAFT
**Quyền:** `nong-nghiep.system-notices.read`

Tham số `searchText` (≤ 100), `page`, `pageSize`. `roles` trả vai trò của đơn vị `[{ "id", "name" }]`; `users` trả **người dùng Hoạt động** `[{ "id", "userName", "fullName" }]`. Để người soạn không phải có quyền xem màn Vai trò, Người dùng của Core.

## 8. Khu thông báo trong ứng dụng của người nhận (`THT-US-05`, `THT-BR-10`)

Là endpoint **của Core**, không của module — [`../notifications.md`](../notifications.md): `GET /api/v1/core/notifications` (danh sách của tôi, `unreadOnly`, phân trang), `GET …/unread-count` (số chưa đọc; **FE hiện `99+` từ 100** và hỏi lại **mỗi 60 giây**), `PUT …/{id}/read`, `PUT …/read-all`. Mỗi người nhận một dòng thông báo của Core lúc gửi nên "gửi cho tôi / cho vai trò của tôi / cho tất cả" đều là dòng **của chính người đó**; chỉ thấy của mình, không xét khoá quyền (mọi người dùng đăng nhập có chuông). Thông báo hệ thống của module đến với `code = nong-nghiep.system-notice`, `params`: `Title`, `Content`, không `linkRoute` — FE dựng câu từ khoá và tham số (bảng dịch `src/FE/public/i18n-app/vi.json`). **Module không thêm endpoint đọc thông báo**; khu thông báo FE (A16) do lượt khác dựng.

## Ghi chú cho FE

- Form chỉ có hai nút lưu: *Lưu nháp* (`POST`/`PUT`) và *Gửi* (`POST …/send`, có hộp xác nhận "gửi ngay, không rút lại được" — `THT-AC-03.10`). Không có ô kênh, lịch gửi, tải tệp.
- `content` hiện như chữ thuần, giữ xuống dòng; **không** render HTML.
