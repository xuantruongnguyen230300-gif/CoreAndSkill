---
kind: quyet-dinh
scope: du-an
verified: chua-doi-chieu
---

# ADR-0181 — Nhánh dự án: thông báo hệ thống của module `nong-nghiep` gửi ngay bằng `INotificationPublisher` công khai của Core, trong cùng giao dịch với dòng lịch sử của module, không qua outbox — pha 6 không cần ADR Core mở outbox cho module; hẹn giờ, đính kèm không vào bản đầu; khu thông báo trong ứng dụng của FE (A16) dựng ở `platform/` của Core trước màn thông báo của module

> **Trạng thái:** Đã chấp nhận (2026-11-28)
>
> Mục *Câu hỏi chờ người dùng* áp theo đề xuất kể từ ngày chấp nhận — người dùng chọn mặc định cho câu mở ngày 2026-11-28. Pha 6 còn xa: người dùng trả lời khác trước pha 6 thì một dòng nhật ký; sau khi pha 6 có mã thì ADR mới.

## Bối cảnh

[ADR-0176](0176-nhanh-du-an-manager-green-mot-module-nong-nghiep-go-trung-tam-sau-khi-commit-db-dev-rieng-mau-xanh-la-qua-bang-token-sau-pha.md) câu 7 — người dùng duyệt 2026-11-28: thông báo chỉ trong ứng dụng; email, SMS, Zalo để sau. §5 hàng pha 6 của ADR đó ghi ở cột *Phải có trước*: *ADR Core: đường vào outbox cho module — kích hoạt ADR-0166 quyết định 4*, và ở cột đề xuất: *thông báo trong ứng dụng, đã có ở Core*.

| Spec pha 6 | Đòi gì |
| --- | --- |
| [`../../spec/nong-nghiep/thong-bao-he-thong/business-rules.md`](../../spec/nong-nghiep/thong-bao-he-thong/business-rules.md) | Quản trị đơn vị soạn thông báo — mã, tiêu đề, nội dung, người nhận — rồi gửi; kênh chỉ *Hệ thống*; người nhận là người dùng hoạt động của chính đơn vị; mỗi lần gửi tới một người một dòng lịch sử; đã gửi thì khoá nội dung, không xoá. Giả định P6-Q13 (a): gửi ngay **hoặc hẹn một lần**. THT-BR-07: ba ô tải tệp |
| [`../../spec/nong-nghiep/lich-su-thong-bao/business-rules.md`](../../spec/nong-nghiep/lich-su-thong-bao/business-rules.md) | Nhật ký chỉ đọc: thẻ Đã gửi / Thành công / Thất bại; *thông báo nghiệp vụ* tự sinh **chưa có sự kiện nào** ở bản đầu (LSTB-AC-01.6, P6-Q13 b) |

### Đọc mã và tài liệu ngày 2026-11-28

| Đọc gì | Kết quả |
| --- | --- |
| Bên gửi tập trung của Core | Interface công khai ở `Core.Application`, đăng ký scoped: `src/BE/Core/CoreAndSkill.Core.Application/Notifications/NotificationPublisher.cs`, chuỗi `public interface INotificationPublisher`; `src/BE/Core/CoreAndSkill.Core.Application/DependencyInjection.cs`, chuỗi `services.AddScoped<INotificationPublisher, NotificationPublisher>();`. Kênh trong ứng dụng chỉ thêm dòng vào `CoreDbContext` qua repository — `src/BE/Core/CoreAndSkill.Core.Application/Notifications/InAppNotificationChannel.cs`, chuỗi `await notifications.AddAsync(notification.Value, recipients, ct);` — nên đi chung giao dịch của `IUnitOfWork` ([ADR-0025](0025-luu-du-lieu-module-mot-transaction.md) quyết định 2) |
| Ai đang dùng nó | Bên nhận sự kiện việc nền kết thúc của Core: `src/BE/Core/CoreAndSkill.Core.Application/Jobs/JobOutboxHandlers.cs`, chuỗi `internal sealed class JobFinishedOutboxHandler(INotificationPublisher publisher)` |
| Luật thiết kế | Nghiệp vụ phát sự kiện, không gọi thẳng việc gửi: [`../wiki-core/be/12-notifications.md`](../wiki-core/be/12-notifications.md):43 |
| Liên kết của thông báo | `link_route` chưa dùng ở v1: `src/BE/Core/CoreAndSkill.Core.Domain/Notifications/Notification.cs`, chuỗi `link_route luôn rỗng`; [`../contracts/notifications.md`](../contracts/notifications.md):64 |
| Khu thông báo phía FE | **Không có** — chuông, danh sách, đánh dấu đã đọc chưa có dưới `src/FE/src/app/`: [`../wiki-core/fe/trien-khai/00-lo-trinh-tong-the.md`](../wiki-core/fe/trien-khai/00-lo-trinh-tong-the.md):21; thành phần A16 ở [`../wiki-core/fe/01-core-components.md`](../wiki-core/fe/01-core-components.md):55. `grep -rl 'core/notifications' src/FE/src` không in gì. Thông báo *việc nền kết thúc* mà Core đã phát — kể cả của nhập tệp — hôm nay không ai đọc được trên giao diện |
| Module vào outbox | Chưa có đường; entity module mang sự kiện thì `OutboxInterceptor` ném — [ADR-0166](0166-dbcontext-cua-module-dang-ky-qua-ham-cong-khai-cua-core-infrastructure-dung-chung-cau-hinh-voi-coredbcontext-unitofwork-lay-chien-luoc-tu-coredbcontext.md) quyết định 4 |
| Mở phạm vi ngữ cảnh khi không có request | Chỉ các cặp trong bảng allowlist A12 — [`../quy-uoc/be-architecture.md`](../quy-uoc/be-architecture.md):123; bộ dò của luật A12 chỉ quét mã Core và host: `src/BE/Tests/CoreAndSkill.ArchTests/Support/ExecutionContextScopeEntryScanner.cs`, chuỗi `(module dự án ngoài năm project Core và host)` |

## Quyết định

Kiến trúc sư chốt ngày 2026-11-28.

### 1. Pha 6 không cần ADR Core mở outbox cho module

Bản đầu không có sự kiện nghiệp vụ nào có người nhận (P6-Q13 b). Thông báo hệ thống là **một thao tác người quản trị chủ động làm**, không phải phản ứng với một sự kiện. Sửa một phần ADR-0176 §5 hàng pha 6, cột *Phải có trước*: bỏ mục *ADR Core: đường vào outbox cho module*. ADR-0166 quyết định 4 giữ nguyên — sự kiện đầu tiên của module có người nhận vẫn là lúc kích hoạt ADR đó.

### 2. Gửi ngay — một giao dịch

Lệnh *Gửi* của tài nguyên `system-notices` — quyền `nong-nghiep.system-notices.update` hay một thao tác riêng do spec pha 6 đặt — chạy **một** lần `IUnitOfWork.ExecuteInTransactionAsync`:

1. Khoá dòng thông báo `FOR UPDATE`, điều kiện đơn vị tường minh (luật M6); nạp lại bằng EF; đã gửi thì `NONGNGHIEP.SYSTEM_NOTICE.ALREADY_SENT`. Hai lần bấm chỉ gửi một lần.
2. Dựng tập người nhận: người dùng hoạt động của đơn vị, theo kiểu người nhận của thông báo — đọc qua `IUserQueryService.StreamAsync` của Core với bộ lọc trạng thái và vai trò; *theo người dùng* thì kiểm từng id thuộc đơn vị. Tập rỗng thì `NONGNGHIEP.SYSTEM_NOTICE.NO_RECIPIENT` (THT-TB-01).
3. Gọi `INotificationPublisher.PublishAsync` với: mã `nong-nghiep.system-notice`, tham số `Title` và `Content`, tập người nhận, `ModuleKey` `nong-nghiep`, kênh `InApp`. Kết quả `Failure` thì quay lại cả giao dịch và trả lỗi đó.
4. Thêm một dòng `notice_log` mỗi người nhận — kênh `IN_APP`, trạng thái `SUCCESS`, `sent_at` (THT-BR-05, LSTB-BR-02); đặt `sent_at` của thông báo, khoá nội dung (THT-BR-04); `IAuditTrail.Record` một dòng.
5. Commit: dòng `core.notification`, người nhận của nó và dòng lịch sử của module vào cùng lúc hoặc cùng không.

### 3. Vì sao không trái luật *nghiệp vụ không gọi thẳng việc gửi*

Luật ở [`../wiki-core/be/12-notifications.md`](../wiki-core/be/12-notifications.md) §1.1 cấm một nghiệp vụ **khác** — khoá tài khoản, duyệt phiếu — tự quyết định gửi gì cho ai qua kênh nào. Ở đây chính đối tượng nghiệp vụ là bức thông điệp, người nhận do người soạn chọn; handler không chọn kênh theo sở thích, không ghép câu, không biết bảng thông báo của Core — nó trao mã và tham số cho bên gửi tập trung, đúng bước (4) của luồng ở §1.2 tài liệu đó. **Thông báo nghiệp vụ** về sau — một chứng từ được duyệt thì báo người lập — **không** đi đường này: đó là sự kiện, và nó kích hoạt ADR của ADR-0166 quyết định 4.

### 4. Nội dung và hiển thị

1. Tham số `Title`, `Content` theo khoá PascalCase của [`../contracts/notifications.md`](../contracts/notifications.md) §1. `Content` là chữ thuần, tối đa 1000 ký tự — câu 2.
2. Câu hiển thị của mã `nong-nghiep.system-notice` nằm ở bảng dịch của dự án, `src/FE/public/i18n-app/vi.json`, theo khuôn khoá mà spec của khu A16 đặt; FE dựng câu từ khoá và tham số, không nhận câu ghép sẵn.
3. Không liên kết tới màn nào — `link_route` chưa dùng ở v1. Người nhận đọc trọn nội dung ngay trong khu thông báo.

### 5. Hẹn giờ và đính kèm — ngoài bản đầu

1. **Hẹn giờ** (P6-Q13 a) không thi công ở bản đầu; form chỉ có *Lưu nháp* và *Gửi* — câu 1. Đường khi người dùng cần: một dịch vụ nền của module quét thông báo tới giờ của mọi đơn vị và mở phạm vi ngữ cảnh theo từng thông báo — tức thêm một dòng vào allowlist A12 **và** mở rộng bộ dò của luật A12 sang mã module, vì bộ dò hôm nay không quét module. Hai việc đó là chạm Core, chỉ trên nhánh dự án, và cần ADR riêng lúc đó.
2. **Đính kèm** — ba ô tải tệp của THT-BR-07 — không vào bản đầu: người nhận không có màn nào để mở tệp khi thông báo không có liên kết — câu 3.

### 6. Khu thông báo FE (A16) — dựng ở Core, trước màn của module

1. **`design-expert` viết spec của khu** — chuông ở thanh đầu kèm số chưa đọc, danh sách, đánh dấu đã đọc từng cái và tất cả, cách dựng câu từ mã và tham số, hỏi định kỳ — dưới `docs/Design/` trước lượt FE.
2. **`frontend-expert` dựng ở `platform/notifications`** — chỗ thành phần A16 đã khai —, gọi bốn endpoint của [`../contracts/notifications.md`](../contracts/notifications.md). Đây là chạm Core FE trên nhánh dự án: báo cáo lượt ghi `CẦN CORE-REVIEW: FE`, review dồn về hàng *Cuối* của ADR-0176 §5.
3. **Ngưỡng §4.2 không chặn**: A16 không phải mã mới cho một module. Core tự phát thông báo — việc nền kết thúc — mà chưa ai đọc được trên giao diện; module là bên thứ hai. Khu này là ứng viên đưa lên `main` — việc người dùng mở (ADR-0176 quyết định 2.4).

### 7. Lịch sử thông báo — bảng của module

`notice_log` chỉ đọc, của module, theo cột ở spec lịch sử §5. Bản đầu mọi dòng `SUCCESS`: kênh trong ứng dụng ghi trong cùng giao dịch nên hoặc cả lần gửi thành công, hoặc không dòng nào. `FAILED` để dành cho kênh ngoài về sau; thẻ *Thất bại* hiện `0`. Loại thông báo bản đầu chỉ `SYSTEM`.

### 8. Test — viết ở pha 6, chạy ở hàng *Cuối*

`RequiresDocker`: gửi tới tất cả người dùng hoạt động — đúng số dòng `core.notification_recipient` và `notice_log`, người bị khoá không nhận; hai lượt *Gửi* đồng thời — một lần gửi; bên gửi trả lỗi thì không dòng lịch sử nào, thông báo vẫn nháp; người dùng đơn vị khác không thấy thông báo, không thấy lịch sử.

## Phương án đã cân nhắc và vì sao loại

### Phương án A — ADR Core mở outbox cho module ngay ở pha 6

**Được:** đúng luồng đầy đủ của tài liệu thông báo; có thử lại, thư chết; đường sẵn cho thông báo nghiệp vụ về sau.

**Mất:** `OutboxInterceptor` phải nhận entity của module, sự kiện cần hợp đồng có phiên bản, đăng ký bên nhận — chạm Core cho đúng một module, dưới ngưỡng §4.2 — trong khi bản đầu không có sự kiện nào.

**Vì sao loại:** dựng đường cho một nhu cầu chưa có. Sự kiện đầu tiên có người nhận là lúc làm.

### Phương án B — Module tự giữ bảng thông báo và một chuông riêng

**Được:** không chạm Core FE; không phụ thuộc lượt A16.

**Mất:** hai chuông trong một thanh đầu — thông báo của Core và của module —, hai bảng, hai bộ đánh dấu đã đọc; `core.notification` đã có đủ thứ module cần.

**Vì sao loại:** nhân đôi thứ Core đã có.

### Phương án C — Hẹn giờ ngay ở bản đầu bằng dịch vụ nền của module

**Được:** đủ giả định P6-Q13 a của spec.

**Mất:** nới luật A12 — một luật MUST NOT —, sửa bộ dò của Core cho quét module, truy vấn thông báo tới giờ vượt đơn vị trong module bằng bỏ bộ lọc tên `Tenant` (luật M5); tất cả cho một tính năng người dùng chưa duyệt riêng.

**Vì sao loại cho bản đầu:** chạm Core và nới một luật cho thứ có thể thêm sau mà không đổi dữ liệu đã có. Giữ làm đường ở quyết định 5.1.

### Phương án D — Core thêm việc nền hẹn giờ chung

**Được:** mọi module hẹn giờ được, không nới A12 cho module.

**Mất:** một khả năng Core mới — lưu lịch, khôi phục khi khởi động lại — cho một module.

**Vì sao loại:** dưới ngưỡng §4.2.

### Phương án E — Gửi qua việc nền của Core để có outbox mà không mở outbox cho module

**Được:** có thử lại mà không chạm `OutboxInterceptor`.

**Mất:** biến `core.job` thành đường chở thông báo — việc nền dành cho thao tác dài có tiến độ; người soạn thấy một *việc* thay vì một lần gửi; lạm dụng một seam cho mục đích khác.

**Vì sao loại:** dùng seam sai việc.

## Hệ quả

### Tích cực

- Không chạm Core BE; pha 6 không chờ ADR Core nào.
- Thông báo và lịch sử nhất quán tuyệt đối — một giao dịch.
- Khu A16 làm thông báo *việc nền kết thúc* của Core — đã phát từ lâu — lần đầu đọc được trên giao diện.

### Tiêu cực

| Cái giá | Nghĩa là |
| --- | --- |
| **Một giao dịch cho mọi người nhận** | Đơn vị càng đông, giao dịch càng dài: một dòng thông báo người nhận và một dòng lịch sử mỗi người, khoá dòng thông báo suốt thời gian đó |
| **Không thử lại, không thư chết** | Lỗi giữa chừng là cả lần gửi không xảy ra; người soạn bấm lại |
| **Lệch giả định của spec ở bản đầu** | Không hẹn giờ, không đính kèm — P6-Q13 a, THT-BR-07 — cho tới khi người dùng chốt câu 1, câu 3 |
| **Nội dung nằm trong tham số của thông báo Core** | Dọn thông báo đã đọc quá hạn của Core xoá cả nội dung phía người nhận; bản gốc chỉ còn ở bảng module |
| **Thêm một khu Core trên nhánh dự án** | Core của nhánh lệch `main` thêm khu A16; đem về `main` là một lần chuyển người dùng chạy |
| **Thẻ *Thất bại* luôn bằng 0** | Một ô trên màn không bao giờ mang thông tin ở bản đầu |

### Rút lui nếu sai

| Phần | Cách lùi | Điểm hết rẻ |
| --- | --- | --- |
| Gửi thẳng → sự kiện qua outbox (A) | Khi có ADR outbox cho module: handler phát sự kiện thay vì gọi bên gửi; bảng, card không đổi | Không có |
| Không hẹn giờ (5.1) | Thêm cột `scheduled_at`, dịch vụ nền, ADR Core cho A12 | Không có — dữ liệu cũ không đổi |
| A16 ở Core | Gỡ khu khỏi `platform/` của nhánh; thông báo vẫn lưu ở `core.notification` | Không có |

### Dấu hiệu quyết định này bắt đầu sai

- Spec của một pha khai sự kiện nghiệp vụ có người nhận — mở ADR của ADR-0166 quyết định 4.
- Lượt gửi cho toàn đơn vị chạm thời hạn của lệnh.
- Người dùng đòi đính kèm hay nội dung dài có định dạng — cần màn xem thông báo và `link_route`, tức sửa hợp đồng thông báo của Core.

## Sáu câu hỏi trước khi chấp nhận

| # | Câu hỏi | Trả lời |
| --- | --- | --- |
| 1 | Vấn đề thật, đã đo chưa | **Đã đọc:** `INotificationPublisher` công khai, kênh trong ứng dụng ghi qua `CoreDbContext`; FE không có khu thông báo; spec không có sự kiện nghiệp vụ; bộ dò A12 không quét module. **Chưa đo:** thời gian một lần gửi cho toàn đơn vị — đo ở thử tay pha 6 |
| 2 | Phương án đơn giản hơn, vì sao không đủ | Chuông riêng của module (B) — không chạm Core FE nhưng nhân đôi. Đường đang chọn đã là đơn giản nhất phía BE |
| 3 | Chi phí vận hành thêm | Không hạ tầng, không gói mới, không kênh ngoài |
| 4 | Ai bảo trì | Khu A16: `design-expert`, `frontend-expert`, `core-reviewer` ở cuối. Thông báo, lịch sử: `backend-expert`, `frontend-expert` |
| 5 | Rút lui thế nào | Bảng *Rút lui nếu sai* |
| 6 | Có buộc Core biết nghiệp vụ không | Không. Mã thông báo, câu hiển thị ở module và bảng dịch dự án; A16 là thành phần Core vốn có trong danh sách |

## Câu hỏi chờ người dùng

> Đề xuất áp ngay; pha 6 cần câu trả lời trước lượt nền của pha.

| # | Câu hỏi | Đề xuất — đang áp |
| --- | --- | --- |
| 1 | Hẹn giờ gửi một lần (P6-Q13 a) | **Chưa làm ở bản đầu** — chỉ *Gửi ngay*. Cần thì ADR Core riêng theo quyết định 5.1 |
| 2 | Độ dài nội dung | Chữ thuần, tối đa 1000 ký tự |
| 3 | Đính kèm (THT-BR-07) | **Chưa làm ở bản đầu** |

## Việc chuyển cho `ba-analyst` trước pha 6

Tệp thông báo hệ thống tự mâu thuẫn ở kiểu người nhận: THT-AC-02.2, THT-BR-02 ghi *tất cả* hoặc *theo nhóm sản xuất → người*; mục *Dữ liệu* §5 của cùng tệp và P6-Q12 ở README spec ghi `ALL`, `ROLE`, `USER`. Cơ chế ở quyết định 2.2 đúng với cả hai — mọi kiểu đều quy về một tập id người dùng —, nhưng card không viết được khi spec chưa thống nhất.

## Thi công — trong pha 6, sau lượt nền của [ADR-0177](0177-nhanh-du-an-manager-green-thi-cong-nong-nghiep-song-song-trung-tam-go-trung-tam-truoc-luot-cuoi-card-truoc-ma-mot-luot-be-mot-luc.md)

| # | Việc | Ai | Phụ thuộc |
| --- | --- | --- | --- |
| 1 | Spec khu thông báo A16 | `design-expert` | — |
| 2 | Khu A16 ở `platform/notifications` | `frontend-expert` — `CẦN CORE-REVIEW: FE` | 1 |
| 3 | Kiểu người nhận thống nhất | `ba-analyst` | — |
| 4 | Bảng, lệnh *Gửi*, lịch sử, card | `backend-expert` | 3 |
| 5 | Màn thông báo hệ thống, lịch sử | `frontend-expert` | 2, 4 |
| 6 | Ca test của quyết định 8 | `test-engineer` | 4 |

## Bảng chuyển tiếp — có thật hôm nay → sẽ thành

🚧 ĐÃ CHỐT — ĐANG THI CÔNG. Neo đọc 2026-11-28.

| Có thật hôm nay | Sẽ thành | Khi nào |
| --- | --- | --- |
| `grep -rl 'core/notifications' src/FE/src` không in gì | Dịch vụ của khu A16 gọi bốn endpoint của card thông báo | Pha 6 |
| `src/BE/Core/CoreAndSkill.Core.Application/Jobs/JobOutboxHandlers.cs`, chuỗi `internal sealed class JobFinishedOutboxHandler(INotificationPublisher publisher)` là bên gọi duy nhất của bên gửi | Thêm lệnh *Gửi* của module | Pha 6 |

## Liên quan

- [ADR-0176](0176-nhanh-du-an-manager-green-mot-module-nong-nghiep-go-trung-tam-sau-khi-commit-db-dev-rieng-mau-xanh-la-qua-bang-token-sau-pha.md) câu 7, §5 hàng pha 6
- [ADR-0166](0166-dbcontext-cua-module-dang-ky-qua-ham-cong-khai-cua-core-infrastructure-dung-chung-cau-hinh-voi-coredbcontext-unitofwork-lay-chien-luoc-tu-coredbcontext.md) quyết định 4 — điều kiện mở outbox cho module, giữ nguyên
- [`../wiki-core/be/12-notifications.md`](../wiki-core/be/12-notifications.md) §1, §5 — ba khái niệm, thông báo trong ứng dụng
