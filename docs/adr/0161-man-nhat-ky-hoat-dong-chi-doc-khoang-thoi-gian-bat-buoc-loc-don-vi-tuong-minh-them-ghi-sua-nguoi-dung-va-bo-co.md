---
kind: quyet-dinh
scope: core
verified: chua-doi-chieu
---

# ADR-0161 — Màn *Nhật ký hoạt động* chỉ đọc: một API danh sách lọc theo người, khoảng thời gian bắt buộc và loại thao tác, một API chi tiết; truy vấn tự lọc đơn vị tường minh; giá trị trước và sau trả nguyên, không lớp che; nhãn thao tác là khoá dịch; không xuất; ghi thêm sửa thông tin người dùng và bỏ cờ đặc quyền

> **Trạng thái:** Đã chấp nhận (2026-11-18)
>
> Người dùng chọn chức năng ngày 2026-11-18; kiến trúc sư chốt hình dạng. **Sửa tại chỗ cùng ngày, trước khi có dòng mã nào dựa vào:** bản đầu để năm câu chờ người dùng; người dùng trả lời cùng ngày — mục *Người dùng trả lời*. Các quyết định viết theo đó. Khoá quyền của màn do [ADR-0159](0159-quyen-theo-man-hinh-va-thao-tac-tren-danh-muc-co-san-trang-chi-tiet-vai-tro-thay-ma-tran-form-nguoi-dung-mang-vai-tro-van-hanh-toan-quyen-moi-don-vi.md) quyết định 3 khai — ADR này không khai lại.

## Bối cảnh

### Người dùng chọn ngày 2026-11-18

Người dùng muốn Core ở mức cơ bản nhất. Trong các chức năng được tư vấn, người dùng chọn mục mô tả là: *"Danh sách ai – lúc nào – làm gì – trên đối tượng nào, lọc theo người/thời gian/loại thao tác; có quyền 'Xem' riêng trong bảng phân quyền. BE đã ghi sẵn."* Cùng ngày người dùng đưa màn này vào danh mục quyền (ADR-0159 điểm chốt 5), và ADR-0159 khai `core.audit.read`, **không** khai `core.audit.export`.

### Hiện trạng đọc ngày 2026-11-18

| Đo gì | Kết quả |
| --- | --- |
| Bảng | `core.audit_log` đủ cột, chỉ ghi thêm — [`../database/schema-core.md`](../database/schema-core.md) §9.4; chỉ mục `(tenant_id, occurred_at DESC)` và `(tenant_id, target_type, target_id)` — `docs/database/schema-core.md:1098` (§9.4) |
| Đường ghi tự động | `src/BE/Core/CoreAndSkill.Core.Infrastructure/Persistence/Interceptors/AuditLogInterceptor.cs` — với tài khoản, chỉ ba cột sinh dòng: chuỗi `ValueChanged(entry, nameof(AppUser.IsDeleted))`, `ValueChanged(entry, nameof(AppUser.LockedByAdmin))`, `ValueChanged(entry, nameof(AppUser.PasswordHash))`; cộng vai trò, ô ma trận, gán vai trò. Mã ở `AuditActionCodes.cs` cùng thư mục |
| Đường ghi tường minh | `src/BE/Core/CoreAndSkill.Core.Application/Audit/IAuditTrail.cs` — `AuditActions` có xuất người dùng, phát lại outbox; khu đơn vị ghi hai dòng trong `TenantProvisioningService` |
| `before_value` | Có cột, không đường ghi nào điền: `grep -rn "beforeValue:" src/BE/Core --include=*.cs` không in dòng nào |
| `actor_display` | Tên **đăng nhập** của người làm, không phải họ tên — `AuditLogInterceptor.cs`, chuỗi `currentUser.UserName ?? SystemActor.UserName` |
| Đường đọc | Không có. `docs/luong/N6-nhat-ky-kiem-toan.md:66` ghi rõ; không khoá quyền đọc nào — `docs/luong/N6-nhat-ky-kiem-toan.md:70` |
| Không có bộ lọc đơn vị toàn cục | `src/BE/Core/CoreAndSkill.Core.Domain/Audit/AuditLog.cs`, chuỗi `KHÔNG khai ITenantScoped`; nghĩa vụ *mọi đường đọc tự lọc `tenant_id`* — `docs/database/schema-core.md:133`; luật B12 chờ đường đọc đầu tiên — `docs/RULES-BE.md:198` (hàng B12) |
| Thao tác chưa ghi | Sửa email, họ tên, điện thoại (quản trị sửa hay tự sửa hồ sơ); bỏ cờ `has_permission_bypass` — `src/BE/Core/CoreAndSkill.Core.Infrastructure/Identity/AppUser.cs`, chuỗi `public void RenouncePermissionBypass()`, không mã nhật ký nào cho nó, trong khi hợp đồng đòi ghi — `docs/contracts/profile.md:186`; đăng nhập; đăng xuất |
| Thành phần Nhóm B | Màn đọc nhật ký nằm ở Nhóm B, ngưỡng kích hoạt *có yêu cầu tuân thủ, hoặc có tranh chấp dữ liệu thật* — `docs/wiki-core/be/01-core-components.md:178`. Chưa sự kiện nào trong hai thứ đó xảy ra; người dùng kích hoạt bằng quyết định của mình |
| Khuôn danh sách | Tham số chung, hình dạng response, mặc định `sortDescending = false` — [`../contracts/README.md`](../contracts/README.md) §8; FE `ListStateStore` và `DataGrid` phân trang số ([ADR-0145](0145-mot-datagrid-phan-trang-so-phia-may-chu-toolbar-cau-hinh-khai-bao-chon-theo-id-qua-trang-thay-table-data-table-va-tai-them.md), [ADR-0152](0152-mo-luot-chuyen-man-ba-danh-sach-sang-datagrid-phan-trang-so-toolbar-chi-hanh-dong-co-be-go-data-table-roi-table-cuoi-luot.md)) |
| Khoá dịch có dấu chấm | Mã lỗi dịch bằng nhánh lồng theo dấu chấm — `src/FE/public/i18n/vi.json`, nhánh `loi` → `CORE` → … |

### Màn này thuộc Core

Bảng, đường ghi và mã thao tác đều đã là của Core; dòng do module ghi qua `IAuditTrail` cũng nằm trong cùng bảng. Màn đọc dữ liệu của chính Core, không mang từ vựng nghiệp vụ nào, có nghĩa với mọi sản phẩm — phép thử [`../kien-truc-core-module.md`](../kien-truc-core-module.md) §4.1. Ngưỡng *hai module* ở §4.2 nói về mã một module cần được nâng lên Core; ở đây không có module nào và không có mã nào đi lên.

## Quyết định

Kiến trúc sư chốt: Core thêm **một màn chỉ đọc** cho nhật ký kiểm toán của đơn vị, trên **hai endpoint** — danh sách có phân trang và chi tiết một dòng — gác bằng `core.audit.read`; mọi truy vấn **tự lọc `tenant_id`** của ngữ cảnh; danh sách **bắt buộc một khoảng thời gian có trần**; Core **không** che giá trị ở đường đọc, **không** xuất; và Core **ghi thêm** đăng nhập thành công, đăng xuất, việc sửa thông tin người dùng và việc bỏ cờ đặc quyền.

### A. API

1. **`GET /api/v1/core/audit-logs`** — quyền `core.audit.read`.
   - Tham số chung theo [`../contracts/README.md`](../contracts/README.md) §8: `page`, `pageSize`, `sortBy`, `sortDescending`. Không `searchText`.
   - `sortBy` allowlist: chỉ `occurredAt`, mặc định `occurredAt`; tiêu chí phụ `id` — UUID v7, cùng chiều thời gian. Màn gửi `sortDescending=true` — mới nhất trước; API giữ mặc định chung.
   - Bộ lọc riêng:

     | Tham số | Nghĩa | Kiểm |
     | --- | --- | --- |
     | `from`, `to` | `from ≤ occurredAt < to`, dạng ISO 8601 có múi giờ | **Bắt buộc cả hai**; `to > from`; `to − from` không quá **366 ngày** (Q3) |
     | `actor` | Khớp một phần, không phân biệt hoa thường, trên `actor_display` | Tối đa 100 ký tự |
     | `actionCode` | Khớp đúng một mã thao tác | Tối đa 100 ký tự |

   - Mã lỗi trường mới, dùng chung cho mọi bộ lọc khoảng ngày về sau: `CORE.VALIDATION.DATE_RANGE_INVALID` (`to` không sau `from`) và `CORE.VALIDATION.DATE_RANGE_TOO_LONG` (`messageParams.MaxDays`). Thiếu `from` hay `to`: `CORE.VALIDATION.REQUIRED`.
   - Phần tử: `id`, `occurredAt`, `actorDisplay`, `isCrossTenant` (`actor_tenant_id` khác `null`), `actionCode`, `targetType`, `targetId`, `targetDisplay`. Không `actorUserId`, không `actorTenantId` — `actorTenantId` là định danh đơn vị khác (tinh thần M2), `actorUserId` không có màn nào dùng. Không `version` — dòng không ghi đè được.
2. **`GET /api/v1/core/audit-logs/{id}`** — cùng quyền. Trả mọi trường của phần tử danh sách cộng `beforeValue`, `afterValue` (đối tượng JSON, không phải chuỗi), `ipAddress`, `traceId`. Dòng không có, hay thuộc đơn vị khác: 404 `CORE.AUDIT_LOG.NOT_FOUND` — một mã cho hai ca, không lộ dòng của đơn vị khác có tồn tại.
3. **Mọi truy vấn tự lọc `tenant_id = ITenantContext.TenantId`** — danh sách lẫn chi tiết, trong một query service ở `Core.Infrastructure`.
   - Không thêm bộ lọc truy vấn toàn cục cho `AuditLog`: miễn trừ thứ ba ở `docs/database/schema-core.md:131` giữ nguyên, và một bộ lọc toàn cục làm hỏng các test hôm nay đọc dòng của hai đơn vị.
   - **Luật B12 kích hoạt bằng chính đường đọc này.** Cổng: integration test hai đơn vị — dòng của đơn vị B không bao giờ ra ở danh sách hay chi tiết khi gọi từ phiên của đơn vị A. Lật ô trạng thái B12 khi test có thật.
   - Tài khoản vận hành trong chế độ làm việc ([ADR-0159](0159-quyen-theo-man-hinh-va-thao-tac-tren-danh-muc-co-san-trang-chi-tiet-vai-tro-thay-ma-tran-form-nguoi-dung-mang-vai-tro-van-hanh-toan-quyen-moi-don-vi.md) quyết định 19): `ITenantContext` đã trả đơn vị đang làm việc, tập quyền là toàn danh mục — đọc nhật ký của đơn vị đó, không mã riêng. Ngoài chế độ đó tập quyền chỉ có `core.tenant.manage`, nên không vào màn.
   - Dòng xuyên đơn vị nằm trong nhật ký của đơn vị đích, mang `isCrossTenant`; màn hiện nhãn cho biết người làm thuộc đơn vị khác, cạnh `actorDisplay`.
4. **Lọc người bằng chuỗi trên `actor_display`, không bằng `actorUserId`.** Tên đăng nhập của tài khoản đã xoá vẫn nằm trong dòng; tài khoản vận hành làm việc hộ không có trong danh sách người dùng của đơn vị; và người xem nhật ký không cần thêm `core.user.read` để chọn người. Cái giá: lọc theo tên đăng nhập, không theo họ tên; hai người lần lượt mang cùng một tên đăng nhập thì không tách được — không xảy ra vì tên đăng nhập không dùng lại ([ADR-0154](0154-ngung-hoat-dong-la-khoa-do-quan-tri-xoa-nguoi-dung-la-xoa-mem-giu-ten-dang-nhap-mo-hang-loat-man-nguoi-dung.md)).
5. **Không lớp che ở đường đọc.** Luật S13 — không đưa nội dung nhạy cảm vào nhật ký — ép ở **đường ghi**: `AuditEntry` chỉ mang thứ chỗ gọi đã chọn (`IAuditTrail.cs`, chú thích trên `record AuditEntry`). Hôm nay không dòng nào mang mật khẩu: dòng `core.user.password_change` không có giá trị trước hay sau. Một lớp che theo tên khoá (`password`, `token`…) ở đường đọc bị loại: nó giấu vi phạm S13 khỏi đúng người sẽ thấy vi phạm, trong khi bí mật vẫn nằm trong database và bản sao lưu. Màn hiện `beforeValue`, `afterValue` đúng như đã ghi.
6. **Hiệu năng: không thêm chỉ mục ở lượt này.** Mọi truy vấn mang `tenant_id` và một khoảng `occurred_at` — đúng chỉ mục `(tenant_id, occurred_at DESC)` đang có. `actor`, `actionCode` lọc trên các dòng của khoảng đó; `totalCount` đếm trong khoảng đó. **Khoảng bắt buộc có trần là thứ giữ phép đếm có trần** trên bảng sẽ lớn nhất hệ (`docs/luong/N6-nhat-ky-kiem-toan.md:43`). Chốt nó ngay dù chưa đo vì hai chiều không đối xứng: thêm một tham số bắt buộc về sau là đổi phá hợp đồng; nới hay bỏ trần thì không phá ai.

### B. Giao diện

7. **Menu và tuyến.** Mục menu mới dưới nhóm *Quản trị*, sau *Vai trò*; tuyến `/quan-tri/nhat-ky-hoat-dong`; mã mục `quan-tri-nhat-ky-hoat-dong`; khoá `core.audit.read` nối menu, tuyến, endpoint (ADR-0159 quyết định 5). Seed qua `CoreTenantSeedSource`; đơn vị có sẵn nhận mục qua `core seed-tenant-defaults` ([ADR-0157](0157-database-core-va-module-da-tach-du-an-ha-nguon-them-module-theo-mot-muc-runbook-may-dev-mot-lenh-vao.md)). Feature FE đặt cạnh `nguoi-dung`, `vai-tro` dưới `src/FE/src/app/platform/quan-tri/`. Icon: tên Lucide ổn định do `design-expert` chọn ([ADR-0144](0144-gia-tri-token-chi-o-bang-may-doc-cua-design-md-bo-sinh-css-co-cong-khop-bang-icon-lucide-ten-on-dinh-phong-inter-khong-them-thu-vien-ui.md)).
8. **Màn.** `DataGrid` với `ListStateStore`, phân trang số; bộ lọc khoảng thời gian mặc định 7 ngày gần nhất (Q3), người làm, loại thao tác; không cột chọn, không hành động hàng loạt, không Thêm, Nhập, Xuất. Bấm một dòng mở chi tiết; dạng hiện chi tiết — hộp thoại hay ngăn bên — do spec màn quyết. Chi tiết hiện giá trị trước và sau ở dạng khoá–giá trị đọc được, chung cho mọi mã; không bộ vẽ riêng cho từng mã ở bản tối giản.
9. **Nhãn.** Nhãn thao tác là khoá dịch dưới nhánh của màn, nối thêm chính mã thao tác — dấu chấm của mã thành tầng của khoá, cùng khuôn nhánh `loi` của mã lỗi đang có. Nhãn loại đối tượng theo cùng cách với `targetType`. Thiếu khoá thì hiện mã thô — dòng của module chưa khai nhãn vẫn đọc được. **Danh sách chọn của ô lọc *loại thao tác* dựng từ chính nhánh nhãn đã nạp:** thêm nhãn là thêm lựa chọn; không danh mục mã thứ hai. Module có BE thêm nhãn cho mã của mình trong tệp dịch của module, dưới cùng nhánh.
10. **Không xuất** — người dùng chốt (Q4). Không khai `core.audit.export` cho tới khi có endpoint xuất — ADR-0159 vừa gỡ `core.menu.*` đúng vì là khoá không endpoint nào hỏi.

### C. Thao tác ghi thêm

11. **Đăng nhập, đăng xuất — người dùng chốt (Q1):** ghi `core.user.login` khi đăng nhập thành công, `core.user.logout` khi tự đăng xuất; **không** ghi đăng nhập trượt. Buộc đăng xuất đã có dòng `core.user.session_revoke` ở [ADR-0160](0160-dang-xuat-xoay-security-stamp-huy-moi-phien-quan-tri-buoc-dang-xuat-mot-nguoi-khong-them-bang-phien.md). Đích của cả hai dòng là chính tài khoản (`core.user`).
    - đăng nhập chạy `INoTransaction` ([ADR-0033](0033-luong-dang-nhap-outcome-va-claim.md)), nên handler lưu dòng tường minh sau khi kiểm thông tin thành công, trong phạm vi đơn vị vừa nạp; lúc đó request chưa có danh tính, nên phạm vi ngữ cảnh phải mang id và tên đăng nhập của chính tài khoản vừa qua phép kiểm — người làm là chính người đó;
    - đăng xuất ghi trong cùng transaction với phép xoay stamp của ADR-0160;
    - lối hỏng: ghi dòng đăng nhập hỏng thì đăng nhập hỏng — không phát cookie cho một lần đăng nhập không để lại dấu.
12. **`core.user.update` — người dùng chốt (Q2):** `AuditLogInterceptor` sinh dòng khi `email`, `full_name` hay `phone_number` của một tài khoản đổi giá trị; `before_value`, `after_value` mang đúng các cột đã đổi. Áp cho cả quản trị sửa lẫn tự sửa hồ sơ — `actor_display` cho biết ai. `preferred_language` không ghi — sở thích hiển thị, không phải dữ liệu định danh. ADR-0159 quyết định 12 đã viết dòng `core.user.update` cho form sửa người dùng; quyết định này dựng nó.
    - **Ràng buộc thi công:** bỏ qua tài khoản đã xoá mềm. Xoá đặt email về `null` ở một lượt lưu sau của cùng lệnh — `src/BE/Core/CoreAndSkill.Core.Infrastructure/Identity/UserAdminService.cs`, chuỗi `user.NormalizedEmail = null;` — và lượt đó không được sinh thêm một dòng *sửa* sau dòng *xoá*.
13. **`core.user.permission_bypass_renounce` — không chờ.** `AuditLogInterceptor` sinh dòng khi `has_permission_bypass` đổi từ `true` sang `false`. Đây là sửa chỗ mã lệch hợp đồng đã chốt (`docs/contracts/profile.md:186`), không phải lựa chọn mới.
14. **Đọc nhật ký không ghi nhật ký.**

## Người dùng trả lời ngày 2026-11-18

| Câu | Đề xuất đã đưa | Trả lời |
| --- | --- | --- |
| Q1 — Có ghi đăng nhập và đăng xuất không? | Ghi đăng nhập thành công và tự đăng xuất, không ghi đăng nhập trượt — đăng nhập trượt đã ở log vận hành, ghi vào database cho kẻ dò một cách nhân lệnh ghi | **"Ghi đăng nhập thành công + đăng xuất"**, không ghi đăng nhập sai |
| Q2 — Có ghi sửa email, họ tên, điện thoại, cả quản trị sửa lẫn tự sửa hồ sơ, kèm giá trị trước và sau? | Có | Theo đề xuất |
| Q3 — Khoảng thời gian mặc định và trần? | Mặc định 7 ngày, trần 366 ngày | Theo đề xuất |
| Q4 — Có xuất nhật ký ra tệp? | Không, ở bản tối giản | Theo đề xuất |
| Q5 — Có màn xem nhật ký của đơn vị hệ thống? | Chưa | Theo đề xuất |

## Phương án đã cân nhắc và vì sao loại

### Phương án A — Không làm màn; ai cần thì đọc database

**Được:** không gì phải làm — đúng ngưỡng Nhóm B. **Mất:** chức năng người dùng chọn. **Vì sao loại:** người dùng chọn kích hoạt.

### Phương án B — Phân trang con trỏ, không `totalCount`

**Được:** không phép đếm; trang sâu nhanh như trang đầu. **Mất:** lệch hình dạng danh sách dùng chung; `DataGrid` phân trang số không dùng được, phải dựng điều khiển *trang sau* riêng. **Vì sao loại:** khoảng thời gian bắt buộc đã giữ phép đếm có trần với giá rẻ hơn.

### Phương án C — Không bắt buộc khoảng thời gian

**Được:** người dùng mở màn là thấy hết, không phải chọn ngày. **Mất:** phép đếm không trần trên bảng lớn nhất hệ; thêm điều kiện về sau là đổi phá hợp đồng. **Vì sao loại:** quyết định 6.

### Phương án D — Lọc người bằng `actorUserId` qua ô chọn người dùng

**Được:** khớp đúng một người; hiện được họ tên. **Mất:** ô chọn đòi `core.user.read`; không chọn được tài khoản đã xoá hay tài khoản vận hành làm hộ. **Vì sao loại:** quyết định 4.

### Phương án E — Bộ lọc truy vấn toàn cục cho `AuditLog`

**Được:** đường đọc hỏng theo chiều đóng — quên điều kiện thì không ra dòng nào thay vì ra dòng đơn vị khác. **Mất:** đổi một miễn trừ có tên; các test đang đọc dòng của hai đơn vị phải gỡ bộ lọc từng chỗ; đường đọc chỉ có một. **Vì sao loại:** một đường đọc, một điều kiện tường minh và một test hai đơn vị rẻ hơn. Có đường đọc thứ hai thì xét lại.

### Phương án F — Che giá trị theo tên khoá ở đường đọc

**Vì sao loại:** quyết định 5.

### Phương án G — Danh mục mã thao tác ở BE — endpoint liệt kê mã, hay seam cho module khai mã

**Được:** một nguồn mã ở phía máy chủ. **Mất:** thêm endpoint và seam; nếu đọc mã từ dữ liệu thì một `DISTINCT` trên bảng lớn nhất hệ. **Vì sao loại:** nhãn bắt buộc phải nằm ở tệp dịch; lấy danh sách lựa chọn từ đó là một nguồn, không thêm gì.

### Phương án H — Thêm ngay chỉ mục theo người làm và theo mã thao tác

**Được:** lọc theo người, theo mã nhanh trên khoảng dài. **Mất:** mỗi chỉ mục là chi phí ghi trên **mọi** dòng nhật ký mãi mãi, cho một điểm nghẽn chưa đo. **Vì sao loại:** đo trước; thêm chỉ mục là việc đảo được.

### Phương án I — Ghi mọi thay đổi cột của tài khoản

**Được:** không phải chọn cột. **Mất:** dòng rác từ mỗi lần Identity lưu tài khoản (đếm lần sai, đổi stamp) — đúng lý do interceptor so theo giá trị từng cột. **Vì sao loại:** nhật ký đọc được quan trọng hơn nhật ký đầy đủ (`docs/wiki-core/be/10-data-retention.md:164`).

## Hệ quả

### Tích cực

- Nhật ký đã ghi từ đầu cuối cùng đọc được mà không mở database — một nửa còn thiếu của cơ chế ở luồng N6.
- Luật B12 có đường đọc đầu tiên và có cổng.
- Hợp đồng `profile.md` về bỏ cờ khớp lại với mã.
- Không bảng, không chỉ mục, không phụ thuộc mới.

### Tiêu cực — cái giá thật

| Cái giá | Nghĩa là |
| --- | --- |
| **Phải chọn khoảng thời gian** | Người dùng không xem *mọi thứ từ trước tới nay* trong một lần; muốn xem dài hơn trần thì xem nhiều lần |
| **Lọc người theo tên đăng nhập** | Người xem phải biết tên đăng nhập, không gõ họ tên được; cột người làm hiện tên đăng nhập |
| **Không lớp che** | Một module vi phạm S13 thì mọi người có `core.audit.read` thấy giá trị đó |
| **Chi tiết hiện JSON chung** | Dòng gán vai trò, đổi quyền hiện danh sách khoá thô, chưa có câu chữ như *"Cấp 3 quyền, thu 1 quyền"* |
| **Lựa chọn của ô lọc phụ thuộc tệp dịch** | Một mã chưa có nhãn không chọn được trong ô lọc, dù dòng của nó vẫn hiện |
| **Thêm dòng ghi** | Mỗi lần sửa thông tin tài khoản, mỗi lần đăng nhập, đăng xuất là một dòng mãi mãi trong bảng chỉ ghi thêm |
| **Dữ liệu cá nhân trong `before_value`** | Email, điện thoại cũ ở lại nhật ký; quyền được quên phải xử lý thêm hai cột |
| **Nhật ký đơn vị hệ thống không ai đọc qua giao diện** | Q5 — việc của tài khoản vận hành chỉ đọc được ở dòng thứ hai trong nhật ký đơn vị đích, hay bằng quyền database |
| **Mã nhật ký trùng chuỗi khoá quyền** | `core.user.update` vừa là mã thao tác vừa là khoá quyền (ADR-0159) — hai danh mục khác nhau trùng chữ, như `core.user.lock` hôm nay |

## Sáu câu hỏi

| # | Câu | Trả lời | Chắc chắn? |
| --- | --- | --- | --- |
| 1 | Vấn đề thật, đã đo chưa | Không đường đọc nào cho bảng nhật ký (N6); người dùng chọn có màn. Không đo tải: chưa có dữ liệu thật | Có về vấn đề; chưa đo hiệu năng |
| 2 | Phương án đơn giản hơn | A — không làm gì; loại vì người dùng chọn. C — không bắt buộc khoảng; loại vì phép đếm không trần | Có |
| 3 | Chi phí vận hành thêm | Không hạ tầng. Bảng lớn nhanh hơn vì Q1, Q2: đăng nhập thành nhóm dòng nhiều nhất bảng. Chưa có chính sách lưu giữ cho bảng này (`docs/wiki-core/be/10-data-retention.md` §8) — không đổi ở đây | Có |
| 4 | Ai bảo trì | `backend-expert` (API, interceptor) trong vùng Core, `core-reviewer` canh B12 ở mỗi lượt chạm query service; `frontend-expert` (màn, nhãn); mỗi mã thao tác mới phải kèm nhãn — người thêm mã | Có |
| 5 | Rút lui nếu sai | Mục dưới | Có |
| 6 | Buộc Core biết nghiệp vụ không | Không. Màn đọc mã thao tác như chuỗi; nhãn của mã module do module khai; Core không biết tên module nào | Có |

## Dấu hiệu quyết định này bắt đầu sai

- Truy vấn danh sách chậm thấy được trên dữ liệu thật — đo, rồi phương án H.
- Người dùng liên tục chọn khoảng dài nhất để tìm một người — tới lúc chỉ mục theo người làm, hay lọc theo đối tượng.
- Có dòng nhật ký mang giá trị nhạy cảm — S13 bị vi phạm ở một đường ghi; sửa đường ghi, không thêm lớp che.
- Có đường đọc `core.audit_log` thứ hai — xét lại phương án E.
- Người dùng hỏi *ai đã làm gì với người này* từ màn Người dùng — tới lúc lọc theo đối tượng, dùng chỉ mục `(tenant_id, target_type, target_id)` đã có.

## Rút lui nếu sai

1. **Gỡ màn:** gỡ mục menu khỏi `CoreTenantSeedSource` và xoá mềm mục đó ở đơn vị đã có bằng một tệp bù; gỡ tuyến, feature FE, hai endpoint. Khoá `core.audit.read` xoá mềm theo khuôn di trú của ADR-0159 quyết định 9. Dữ liệu nhật ký không chạm.
2. **Nới hay bỏ trần khoảng:** đổi một hằng của validator — không phá client nào.
3. **Bỏ ghi một mã:** gỡ nhánh ở interceptor hay handler; dòng đã ghi giữ nguyên — bảng chỉ ghi thêm; nhãn của mã giữ để dòng cũ còn đọc được.

## Lô thi công, theo thứ tự

1. **Tài liệu — `architect`:** thẻ hợp đồng mới cho hai endpoint ở `docs/contracts/` cùng dòng ở mục lục thẻ; [`../luong/N6-nhat-ky-kiem-toan.md`](../luong/N6-nhat-ky-kiem-toan.md) bước 4 và §6; [`../wiki-core/be/10-data-retention.md`](../wiki-core/be/10-data-retention.md) §5.4 các mã mới; [`../wiki-core/be/01-core-components.md`](../wiki-core/be/01-core-components.md) §2 hàng màn đọc nhật ký; [`../database/schema-core.md`](../database/schema-core.md) §1.3 câu *hôm nay chưa có đường đọc nào*; [`../RULES-BE.md`](../RULES-BE.md) B12 và luật sinh ra; mã lỗi trường mới ở chỗ giữ catalog `CORE.VALIDATION.*`.
2. **Thiết kế — `design-expert`:** spec màn *Nhật ký hoạt động* ở `docs/Design/Screens/`; icon menu.
3. **BE — `backend-expert`:** quyết định 1–6, 11–13; mục menu; test B12 hai đơn vị.
4. **FE — `frontend-expert`:** quyết định 7–9; khoá dịch cho mọi mã Core trong `AuditActionCodes`, `AuditActions` và mã mới.

### Luật sinh ra — vào `RULES-BE.md` ở lô tài liệu

| Luật | Ép bằng (dự kiến) |
| --- | --- |
| B12 — mọi đường đọc `core.audit_log` tự lọc `tenant_id` | Integration test hai đơn vị trên cả hai endpoint |
| Danh sách nhật ký bắt buộc khoảng thời gian có trần | Test validator |
| Mỗi mã thao tác Core có nhãn trong tệp dịch | Review — chưa có cổng |

## Liên quan

- [ADR-0033](0033-luong-dang-nhap-outcome-va-claim.md) · [ADR-0052](0052-ghi-ma-tran-phan-quyen-luon-vao-nhat-ky-kiem-toan.md) · [ADR-0065](0065-actor-tenant-id-cua-dong-nhat-ky-sinh-ngoai-request.md) · [ADR-0083](0083-doi-vai-tro-nguoi-dung-luon-vao-nhat-ky-kiem-toan.md) · [ADR-0145](0145-mot-datagrid-phan-trang-so-phia-may-chu-toolbar-cau-hinh-khai-bao-chon-theo-id-qua-trang-thay-table-data-table-va-tai-them.md) · [ADR-0154](0154-ngung-hoat-dong-la-khoa-do-quan-tri-xoa-nguoi-dung-la-xoa-mem-giu-ten-dang-nhap-mo-hang-loat-man-nguoi-dung.md) · [ADR-0159](0159-quyen-theo-man-hinh-va-thao-tac-tren-danh-muc-co-san-trang-chi-tiet-vai-tro-thay-ma-tran-form-nguoi-dung-mang-vai-tro-van-hanh-toan-quyen-moi-don-vi.md) · [ADR-0160](0160-dang-xuat-xoay-security-stamp-huy-moi-phien-quan-tri-buoc-dang-xuat-mot-nguoi-khong-them-bang-phien.md)
- [`../database/schema-core.md`](../database/schema-core.md) §1.3, §9.4 · [`../wiki-core/be/10-data-retention.md`](../wiki-core/be/10-data-retention.md) §5 · [`../luong/N6-nhat-ky-kiem-toan.md`](../luong/N6-nhat-ky-kiem-toan.md) · [`../contracts/profile.md`](../contracts/profile.md) · [`../contracts/README.md`](../contracts/README.md) §8
