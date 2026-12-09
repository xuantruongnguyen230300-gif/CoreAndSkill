---
kind: quyet-dinh
scope: du-an
verified: chua-doi-chieu
---

# ADR-0166 — `DbContext` của module đăng ký qua một hàm công khai của `Core.Infrastructure`, dùng chung đúng sáu thứ cấu hình với `CoreDbContext`; `UnitOfWork` lấy chiến lược thực thi từ `CoreDbContext`; module chưa có đường vào outbox, nhật ký thao tác của module đi qua `IAuditTrail`

> **Trạng thái:** Đã chấp nhận (2026-11-21) · Bổ sung bởi [ADR-0176](0176-nhanh-du-an-manager-green-mot-module-nong-nghiep-go-trung-tam-sau-khi-commit-db-dev-rieng-mau-xanh-la-qua-bang-token-sau-pha.md) (2026-11-28)
>
> **Sửa tại chỗ cùng ngày:** người dùng chốt câu 1 của ADR-0167 — phần chạm Core của đợt ở lại nhánh `projects/trung-tam-day-them/dev`, không chuyển về `main`. ADR này vì thế chỉ sống trên nhánh và mang `scope: du-an`, như ADR-0165; dòng *Tiêu cực* về nơi thi công ghi theo câu trả lời đó.

## Bối cảnh

Module BE đầu tiên — `trung-tam`, [ADR-0167](0167-module-trung-tam-mot-khoa-ba-cach-viet-schema-trung-tam-bang-class-giu-ten-khoa-quyen-trong-migration-dau-fe-goi-http-go-module-vi-du-chua-cho-ngan-hang.md) — mang `DbContext` đầu tiên ngoài `CoreDbContext`. Đó là điều kiện kích hoạt của luật **B22** ở [`../RULES-BE.md`](../RULES-BE.md): mọi `DbContext` chạy đủ sáu thứ cấu hình và bốn interceptor đúng thứ tự, `UnitOfWork` không phụ thuộc thứ tự đăng ký. Lý do của B22 đòi một ADR đúng lúc này, trả lời cả đường vào outbox của module ([`../wiki-core/be/ly-do/RULES-BE.md`](../wiki-core/be/ly-do/RULES-BE.md)).

[ADR-0025](0025-luu-du-lieu-module-mot-transaction.md) đã chốt *cái gì*: `IUnitOfWork` điều phối mọi `DbContext` trên một kết nối, một transaction. ADR này chốt *bằng đường nào* module vào được hợp đồng đó.

Kiến trúc sư đọc mã ngày 2026-11-21:

| Đọc gì | Kết quả |
| --- | --- |
| Cấu hình `CoreDbContext` | Sáu thứ của [`../quy-uoc/be-performance.md`](../quy-uoc/be-performance.md) §7.2 nằm trong một lambda: `src/BE/Core/CoreAndSkill.Core.Infrastructure/DependencyInjection/CoreInfrastructureServiceCollectionExtensions.cs`, chuỗi `services.AddDbContext<CoreDbContext>`; thứ tự interceptor có chú thích, chuỗi `THỨ TỰ LÀ LUẬT` |
| Chiến lược thực thi | `src/BE/Core/CoreAndSkill.Core.Infrastructure/Persistence/CoreExecutionStrategy.cs`, chuỗi `internal sealed class CoreExecutionStrategy` — module không dựng được |
| `UnitOfWork` chọn chiến lược | `src/BE/Core/CoreAndSkill.Core.Infrastructure/Persistence/UnitOfWork.cs`, chuỗi `var strategy = _contexts[0].Database.CreateExecutionStrategy();` — của `DbContext` đăng ký **đầu tiên**. Dòng của module ở `Program.cs` đứng **trước** `AddCore` ([`../quy-uoc/be-architecture.md`](../quy-uoc/be-architecture.md) §3), nên `DbContext` của module đứng đầu: chiến lược của nó quyết cho mọi lần ghi, kể cả lần ghi chỉ chạm schema `core` |
| Host test không database | Chỉ thay chiến lược của `CoreDbContext`: `src/BE/Tests/CoreAndSkill.Core.IntegrationTests/Support/CoreWebApplicationFactory.cs`, chuỗi `services.ConfigureDbContext<CoreDbContext>`. Module đứng đầu thì test đó chạy chiến lược của module |
| `OutboxInterceptor` | Ghi dòng outbox vào **chính** `DbContext` đang lưu: `src/BE/Core/CoreAndSkill.Core.Infrastructure/Persistence/Interceptors/OutboxInterceptor.cs`, chuỗi `context.Set<OutboxMessage>().Add(message.Value);`. Model của `DbContext` module không có `OutboxMessage` |
| `AuditLogInterceptor` | Chỉ đọc entity của Core: `src/BE/Core/CoreAndSkill.Core.Infrastructure/Persistence/Interceptors/AuditLogInterceptor.cs`, chuỗi `context.ChangeTracker.Entries<AppUser>()`. Trên `DbContext` module nó không làm gì |
| Tài liệu | [`../quy-uoc/be-performance.md`](../quy-uoc/be-performance.md) §7.2 đã dán 📐 *`DbContext` của module: chưa hỗ trợ* |

Nếu module tự cấu hình bằng những kiểu đang công khai: thiếu chiến lược của Core (luật E11), thứ tự interceptor chép sang module, và — vì đứng đầu danh sách — đổi chiến lược của mọi transaction mà không ai thấy.

## Quyết định

Kiến trúc sư chốt ngày 2026-11-21.

1. **`Core.Infrastructure` có một extension công khai đăng ký `DbContext` của module.** Hàm nhận kiểu `DbContext` và tên schema của module; đăng ký đủ sáu thứ của [`../quy-uoc/be-performance.md`](../quy-uoc/be-performance.md) §7.2 — kết nối dùng chung, `CoreExecutionStrategy`, `CommandTimeout(30)`, bảng `__ef_migrations_history` trong schema của module, quy ước tên snake_case, bốn interceptor đúng thứ tự —, rồi đăng ký lại `DbContext` đó dưới kiểu `DbContext` cho `UnitOfWork`. `CoreDbContext` đi qua **cùng** hàm dựng tuỳ chọn nội bộ: một chỗ giữ sáu thứ, không hai bản. Tên hàm do `backend-expert` đặt.
2. **`UnitOfWork` lấy chiến lược thực thi từ `CoreDbContext`, không từ phần tử đầu của danh sách.** Thứ tự đăng ký hết đổi hành vi — vế hai của B22; host test không database vẫn chỉ thay một chỗ.
3. **Phần model là của module.** `OnModelCreating` của module: schema mặc định của mình, nạp cấu hình entity, rồi `ApplyCoreQueryFilters` và `ApplyBaseEntityColumnDefaults` — hai extension đã công khai. Module không khai lại collation hay extension của Core; cột cần `core.vi_vn` chỉ tham chiếu nó.
4. **Module chưa có đường vào outbox.** Entity của module không phát sự kiện miền. Lưu một entity mang sự kiện qua `DbContext` của module thì `OutboxInterceptor` ném ngay lúc lưu — hỏng ồn, không mất sự kiện trong im lặng. Kích hoạt một ADR riêng: sự kiện đầu tiên của một module có người nhận.
5. **Nhật ký thao tác nhạy cảm của module đi qua seam `IAuditTrail` đang có** — `Record`, transaction của người gọi quyết commit; dòng nhật ký vào `CoreDbContext` trong cùng transaction của `UnitOfWork`. `AuditLogInterceptor` không mở rộng sang entity của module.
6. **Ngưỡng [`../kien-truc-core-module.md`](../kien-truc-core-module.md) §4.2.** Hàm ở quyết định 1 có hai bên dùng ngay từ ngày đầu — `CoreDbContext` và `DbContext` của module đầu tiên —, không mang tên nghiệp vụ nào, và là nửa phía Core của hợp đồng ADR-0025 đã chốt. Nó không phải khả năng mới cho riêng một module.

## Phương án đã cân nhắc và vì sao loại

### Phương án A — Module tự cấu hình; Core chỉ mở `CoreExecutionStrategy` thành `public`

**Được:** Core đổi một từ khoá; không hàm mới trong API công khai.

**Mất:** sáu thứ và thứ tự interceptor chép sang mỗi module. Chép sai thì không cổng nào bắt — B22 chỉ có review canh: thiếu bộ gán đơn vị là không ai điền `tenant_id`, thiếu bộ kiểm toán là cột kiểm toán trống. Vế *thứ tự đăng ký* của B22 vẫn hở.

**Vì sao loại:** một luật đang ở một chỗ thành luật ở N chỗ, mỗi chỗ hỏng im lặng.

### Phương án B — Chỉ sửa `UnitOfWork` theo quyết định 2

**Được:** sửa một dòng; thứ tự đăng ký hết quan trọng.

**Mất:** năm thứ còn lại vẫn chép như phương án A; `DbContext` của module đọc ngoài `UnitOfWork` không có phân loại lỗi thử lại của Core.

**Vì sao loại:** chỉ đóng một vế của B22.

### Phương án C — Lớp cơ sở `ModuleDbContextBase` tự cấu hình trong `OnConfiguring`

**Được:** module kế thừa là đủ, không phải nhớ gọi hàm.

**Mất:** `OnConfiguring` không có phạm vi DI; lấy kết nối dùng chung và interceptor theo phạm vi thì phải tra service locator. [`../quy-uoc/be-architecture.md`](../quy-uoc/be-architecture.md) §8 chỉ cho kế thừa `BaseEntity` và `ApiControllerBase`.

**Vì sao loại:** trái luật kế thừa, và phải dựng service locator.

### Phương án D — Chờ module thứ hai rồi mới trích

**Được:** đúng chữ của ngưỡng §4.2.

**Mất:** module đầu tiên không dựng đúng được: hoặc phương án A, hoặc đổi chiến lược của mọi transaction.

**Vì sao loại:** B22 đã kích hoạt; hàm có hai bên dùng ngay — quyết định 6.

### Phương án E — Mở đường vào outbox cho module ngay

Ví dụ `UnitOfWork` chuyển sự kiện của entity module sang `CoreDbContext` trước khi lưu.

**Được:** module phát sự kiện được từ ngày đầu.

**Mất:** dựng cho một nhu cầu chưa có: module `trung-tam` không có người nhận sự kiện — không thông báo, không module thứ hai.

**Vì sao loại:** đoán nhu cầu; kích hoạt ở quyết định 4.

## Hệ quả

### Tích cực

- Một chỗ giữ sáu thứ cấu hình; module mới gọi một hàm.
- Thứ tự đăng ký `DbContext` hết đổi hành vi; B22 đứng bằng cấu trúc, không chỉ bằng review.
- Module phát sự kiện nhầm thì hỏng ngay lần lưu đầu, không mất dữ liệu trong im lặng.

### Tiêu cực

| Cái giá | Nghĩa là |
| --- | --- |
| **API công khai của `Core.Infrastructure` thêm một hàm hôm nay chỉ một module gọi** | Đổi chữ ký về sau là đổi mọi module. Dấu hiệu Core phình ở [`../../.claude/agents/architect.md`](../../.claude/agents/architect.md) — *abstraction một implementation* — không áp: hàm có hai bên dùng, nhưng bên thứ hai chỉ là module đầu tiên |
| **Module không tuỳ biến được cấu hình** | Thời hạn lệnh riêng, chiến lược riêng cho một module là sửa Core |
| **Module chưa phát sự kiện được** | Giai đoạn ngân hàng (HP-US-05), nếu cần thông báo, phải mở ADR theo quyết định 4 trước |
| **Nhật ký của module là việc tường minh** | Handler quên gọi `IAuditTrail` thì thao tác đó không có dòng nhật ký; không cổng nào bắt |
| **`DbContext` module trong host test không database giữ chiến lược thử lại** | Lần đọc của module ngoài `UnitOfWork` trên host đó sẽ chờ hết các lượt thử. Hôm nay không test nào làm vậy |
| **Hàm chỉ có trên nhánh dự án** | Người dùng chốt không chuyển về `main` (ADR-0167 quyết định 10). Dự án khác lấy Core từ `main` không có hàm này, `UnitOfWork` ở đó vẫn lấy chiến lược của `DbContext` đăng ký đầu tiên — module đầu tiên của dự án đó gặp lại đúng vấn đề ở *Bối cảnh* |

### Rút lui nếu sai

1. Hàm ở quyết định 1 là phần **thêm**. Gỡ: module tự đăng ký theo phương án A — đổi `CoreExecutionStrategy` sang `public`, chép sáu thứ vào module —, rồi xoá hàm. Không chạm database, không đổi dữ liệu, không đổi migration nào.
2. Quyết định 2: hoàn một dòng của `UnitOfWork`.

Một lượt `backend-expert`, một lượt `core-reviewer` BE.

### Dấu hiệu quyết định này bắt đầu sai

- Hàm nhận thêm tham số để tuỳ biến theo từng module.
- Một module đăng ký `DbContext` không qua hàm.
- Một test trên host không database chậm vì chiến lược thử lại của `DbContext` module.

## Sáu câu hỏi trước khi chấp nhận

| # | Câu hỏi | Trả lời |
| --- | --- | --- |
| 1 | Vấn đề thật, đã đo chưa | **Đã đọc mã**: chiến lược `internal`; `UnitOfWork` dùng phần tử đầu; dòng module đứng trước `AddCore`; host test chỉ thay một chỗ — các neo ở *Bối cảnh*. **Chưa đo bằng chạy**: chưa có `DbContext` module nào |
| 2 | Phương án đơn giản hơn, vì sao không đủ | B — sửa một dòng — đơn giản hơn, nhưng để năm thứ còn lại chép tay vào module |
| 3 | Chi phí vận hành thêm | Không hạ tầng, không gói mới. Một hàm công khai phải giữ tương thích |
| 4 | Ai bảo trì | Hàm và `UnitOfWork`: vùng Core — `backend-expert` thi công, `core-reviewer` BE soát. Gọi hàm: module |
| 5 | Rút lui thế nào | Mục *Rút lui nếu sai* — không chạm database |
| 6 | Có buộc Core biết nghiệp vụ không | Không: hàm nhận kiểu và tên schema làm tham số; Core không biết module nào gọi |

## Thi công và kiểm

| # | Ai | Việc |
| --- | --- | --- |
| 1 | `backend-expert` | Quyết định 1, 2. Chạm Core — cuối báo cáo `CẦN CORE-REVIEW: BE` |
| 2 | `test-engineer` | Một ca tích hợp: `DbContext` giả của module đăng ký **trước** `AddCore`, một lần ghi qua `UnitOfWork` vẫn chạy chiến lược của Core. Luật B8 đã phủ việc `UnitOfWork` thấy `DbContext` mới |
| 3 | `architect` | Khi mã về: lật nhãn 📐 ở [`../quy-uoc/be-performance.md`](../quy-uoc/be-performance.md) §7.2 và [`../quy-uoc/be-cqrs-handler.md`](../quy-uoc/be-cqrs-handler.md) §4, kèm neo |

## Bảng chuyển tiếp — có thật hôm nay → sẽ thành

Neo đọc 2026-11-21.

| Có thật hôm nay | Sẽ thành |
| --- | --- |
| Sáu thứ cấu hình chỉ trong lambda đăng ký `CoreDbContext` — chuỗi `services.AddDbContext<CoreDbContext>` | Một hàm dựng tuỳ chọn nội bộ; `CoreDbContext` và hàm công khai mới cùng dùng nó |
| `UnitOfWork`, chuỗi `var strategy = _contexts[0].Database.CreateExecutionStrategy();` | Chiến lược lấy từ `CoreDbContext` |
| [`../quy-uoc/be-performance.md`](../quy-uoc/be-performance.md) §7.2 và [`../quy-uoc/be-cqrs-handler.md`](../quy-uoc/be-cqrs-handler.md) §4: *`DbContext` của module: chưa hỗ trợ* | Nhãn lật, trỏ hàm mới |

## ADR cũ — phần nào còn hiệu lực

| ADR | Quan hệ | Còn hiệu lực |
| --- | --- | --- |
| [0025](0025-luu-du-lieu-module-mot-transaction.md) | Bổ sung | Toàn bộ. ADR này thêm đường module vào hợp đồng đó |

## Liên quan

- [ADR-0167](0167-module-trung-tam-mot-khoa-ba-cach-viet-schema-trung-tam-bang-class-giu-ten-khoa-quyen-trong-migration-dau-fe-goi-http-go-module-vi-du-chua-cho-ngan-hang.md) — module đầu tiên gọi hàm này
- [ADR-0053](0053-thu-lai-khong-ap-cho-het-han-cho-va-commit-khong-ro-ket-qua.md) — chiến lược thử lại của Core
- [`../kien-truc-core-module.md`](../kien-truc-core-module.md) §5, §7 — ranh giới dữ liệu và hợp đồng lắp ghép
