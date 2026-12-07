---
kind: luat
scope: du-an
verified: chua-doi-chieu
---

# Contract card — Lịch sử thông báo (module `nong-nghiep`, pha 6)

> 🚧 **ĐÃ CHỐT — ĐANG THI CÔNG** (card viết TRƯỚC mã, lượt Pha 6 luồng B, 2026-11-28). Card giữ `Status: DRAFT` ([`../README.md`](../README.md) §3): chưa endpoint nào được gọi thử.
>
> | Có thật hôm nay | Sẽ thành |
> | --- | --- |
> | Controller (chỉ `GET`) — `src/BE/Modules/NongNghiep/CoreAndSkill.Modules.NongNghiep.Endpoints/Controllers/NoticeControllers.cs`, chuỗi `private const string NoticeHistoryRoute = NongNghiepRoutes.V1 + "/notice-history";`; dòng lịch sử — `src/BE/Modules/NongNghiep/CoreAndSkill.Modules.NongNghiep.Domain/Notices/SystemNotice.cs`, chuỗi `public sealed class NoticeLog : BaseEntity, ITenantScoped`; đọc, ba thẻ — `src/BE/Modules/NongNghiep/CoreAndSkill.Modules.NongNghiep.Infrastructure/NoticeHistory/EfNoticeHistoryQueryService.cs`, chuỗi `public async Task<NoticeLogSummaryDto> SummarizeAsync(`; test — `src/BE/Modules/NongNghiep/Tests/CoreAndSkill.Modules.NongNghiep.IntegrationTests/Phase6EndpointsTests.cs`, chuỗi `SendingByUser_ReachesOnlyThoseUsers_AndARoleWithoutActiveUsers_SendsNothing_THT_AC_03_3_03_4` (đọc mã 2026-11-28). Build xanh; test Docker chưa chạy ở lượt này | Người dùng áp script `0016`, `0017` (**chưa áp**), gọi thử thật, thay ví dụ bằng response thật rồi lật `Status:`; hình dạng dưới đây không đổi. **Chưa gọi thử trên database dev** |
>
> Nghiệp vụ: [`../../../spec/nong-nghiep/lich-su-thong-bao/business-rules.md`](../../../spec/nong-nghiep/lich-su-thong-bao/business-rules.md). Cơ chế: [ADR-0181](../../adr/0181-nhanh-du-an-thong-bao-he-thong-gui-ngay-qua-inotificationpublisher-cung-giao-dich-khong-outbox-hen-gio-de-sau-khu-thong-bao-fe-a16-dung-o-core.md) quyết định 7. Card đi cùng: [`system-notices.md`](system-notices.md). Tham số danh sách theo [`../README.md`](../README.md) §8.

Đường dẫn `/api/v1/nong-nghiep/notice-history`; quyền duy nhất `nong-nghiep.notice-history.read`. **Chỉ đọc** (`LSTB-BR-01`): không `POST`, `PUT`, `DELETE`, không xuất tệp, không *Gửi lại*.

## 0. Mô hình

Một dòng = một lần gửi tới **một người nhận** qua **một kênh** (`LSTB-BR-02`), do lệnh *Gửi* của thông báo hệ thống ghi **trong cùng giao dịch** — nên hoặc cả lần gửi có đủ dòng, hoặc không dòng nào. Bản đầu mọi dòng: `channel = IN_APP`, `noticeType = SYSTEM`, `status = SUCCESS`; `FAILED` và `BUSINESS` dành cho kênh ngoài và thông báo nghiệp vụ về sau (thẻ *Thất bại* luôn `0`, lọc `BUSINESS` ra rỗng). Họ tên người nhận là **bản chụp** lúc gửi. Đơn vị khác không thấy (`CH-BR-01`).

## 1. `GET /api/v1/nong-nghiep/notice-history`

**Status:** DRAFT
**Quyền:** `nong-nghiep.notice-history.read`

| Tham số | Mặc định | Ghi chú |
| --- | --- | --- |
| `page` · `pageSize` | `1` · `20` | Theo [`../README.md`](../README.md) §8 |
| `sortBy` · `sortDescending` | `sentAt` · `true` | Allowlist: `sentAt`, `title`, `recipientName`, `channel`, `status` |
| `searchText` | — | Khớp tiêu đề **hoặc** tên người nhận, không phân biệt hoa thường và dấu. ≤ 100 |
| `from` · `to` | — | `yyyy-MM-dd`, ngày giờ Việt Nam, hai đầu đều gồm. `to < from` là `CORE.VALIDATION.FORMAT` ở `To` |
| `channel` | — | `IN_APP` |
| `noticeType` | — | `SYSTEM`, `BUSINESS` |
| `status` | — | `SUCCESS`, `FAILED` |

`items[]`: `{ "id", "systemNoticeId", "noticeType", "channel", "recipientUserId", "recipientName", "title", "status", "errorReason", "sentAt" }` — `systemNoticeId` null với thông báo nghiệp vụ; `errorReason` null khi thành công.

## 2. `GET /api/v1/nong-nghiep/notice-history/summary` — ba thẻ

**Status:** DRAFT
**Quyền:** `nong-nghiep.notice-history.read`

Tham số `from`, `to`, `channel`, `noticeType` (không `status`, không `searchText` — thẻ chỉ theo khoảng thời gian, `LSTB-AC-01.4`). `data` = `{ "sent": 10, "success": 10, "failed": 0 }`; `sent = success + failed` (`LSTB-BR-03`); chưa gửi gì: cả ba `0`.

## 3. `GET /api/v1/nong-nghiep/notice-history/{id}`

**Status:** DRAFT
**Quyền:** `nong-nghiep.notice-history.read`

`data` là một phần tử §1 (xem lý do của dòng `FAILED` — `LSTB-AC-02.1`; bản đầu không phát sinh). Lỗi: `NONGNGHIEP.NOTICE_LOG.NOT_FOUND` (404).

## Ghi chú cho FE

- Bộ lọc *Doanh nghiệp liên kết*, *Nhóm sản xuất* của nguồn **không có** ở bản đầu (`P6-Q17`).
- Cột *Đã gửi* của nguồn (ý nghĩa không rõ) chưa có trường tương ứng; ba thẻ lấy từ §2.
