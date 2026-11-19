---
kind: quyet-dinh
scope: core
verified: chua-doi-chieu
---

# ADR-0154 — *Ngừng hoạt động* người dùng hỏi chính là *Khoá* đang có, giữ nguyên nghiệp vụ và nhãn; người dùng có `DELETE` là xoá mềm — cột `is_deleted`, quyền `core.user.delete` riêng, gỡ vai trò, đổi security stamp, giải phóng email, tên đăng nhập không dùng lại; luật 6 chặn tự xoá và xoá tài khoản cao hơn hay mang cờ; màn người dùng mở hàng loạt Khoá, Mở khoá, Xoá theo khuôn ADR-0147, tối đa 100 dòng đã chọn; Xuất khi có dòng chọn ghi đúng các dòng đó — ADR-0148 hết hoãn, id không còn thì bỏ qua thay vì làm hỏng cả request

> **Trạng thái:** Đã chấp nhận (2026-11-17) · Sửa một phần bởi [nhật ký quyết định](nhat-ky-quyet-dinh.md) (2026-11-17) — quyết định 8: *Khoá* hàng loạt mức `warning`, không `danger`; người dùng chốt

## Bối cảnh

### Người dùng yêu cầu ngày 2026-11-17

> *"Vừa thêm XOÁ, vừa thêm NGỪNG HOẠT ĐỘNG (không cho đăng nhập nữa) => update nghiệp vụ và làm cho tôi"* — kèm *"grid chưa có chọn nhiều, vậy đã có xoá nhiều chưa?"*

Tức là: thao tác từng dòng **và** hàng loạt trên màn Người dùng.

### Hiện trạng đọc ngày 2026-11-17

| Đo gì | Kết quả |
| --- | --- |
| Hợp đồng xoá | [`../contracts/users.md`](../contracts/users.md) §10 trước lượt này: **cố ý không có** `DELETE` — lý do: id trần ở bảng module mồ côi, vết `created_by` mất tra ngược, *"yêu cầu thật gần như luôn là chặn người nghỉ việc vào — đúng nghĩa `lock`"*. `src/BE/Core/CoreAndSkill.Core.Web/Controllers/UsersController.cs` không có `[HttpDelete`; có chuỗi `[HttpPost("{id:guid}/lock")]` |
| Khoá do quản trị đã là *không cho sử dụng tới khi quản trị mở* | `src/BE/Core/CoreAndSkill.Core.Infrastructure/Identity/UserAdminService.cs`: chuỗi `var lockoutEnd = locked ? DateTimeOffset.MaxValue : (DateTimeOffset?)null;`, chuỗi `user.MarkLockedByAdmin();`, và chỉ khi khoá mới gọi `UpdateSecurityStampAsync(user)` |
| Khoá tự động không ghi đè khoá của quản trị | `src/BE/Core/CoreAndSkill.Core.Infrastructure/Identity/IdentityService.cs`, chuỗi `if (!isLockedOut)` trước `AccessFailedAsync` — đang khoá thì không tính lần sai |
| Phiên | Cookie, kiểm security stamp ở **mỗi** request: `src/BE/Core/CoreAndSkill.Core.Web/DependencyInjection/CoreWebServiceCollectionExtensions.cs`, chuỗi `var sessionValid = await identityService.IsSessionValidAsync(userId, stamp, ct);`; `IsSessionValidAsync` trả `false` khi `FindByIdAsync` không thấy tài khoản. **Không có refresh token** — `grep -rniE 'refresh.?token' src/BE/Core` chỉ trúng một chú thích của `SensitiveTextRedactor.cs`, danh sách tên trường cần che trong log |
| Đăng nhập | Thứ tự kiểm ở `docs/contracts/auth.md:262` (card `AGREED`): tài khoản không có → `CORE.AUTH.INVALID_CREDENTIALS` sau một phép băm giả (`IdentityService.cs`, chuỗi `VerifyAgainstDummyHash(password);`); đúng mật khẩu mà đang khoá → `CORE.AUTH.LOCKED_OUT` |
| `core.app_user` không có `is_deleted` | `src/BE/Core/CoreAndSkill.Core.Infrastructure/Identity/AppUser.cs`, chuỗi `lockout_end thay cho is_active`; `UserNameIndex`, `EmailIndex` UNIQUE **đủ dòng** (`tenant_id`, giá trị chuẩn hoá) — `docs/database/schema-core.md:525` |
| Tên đăng nhập mang quyền đọc tệp | Ngoại lệ (2) của S10: `FileAccessPolicy.IsUploader` so `created_by` của tệp với tên đăng nhập người gọi — `docs/RULES-BE.md:128` |
| Đếm người mang vai trò | `src/BE/Core/CoreAndSkill.Core.Infrastructure/Roles/RoleAdminService.cs`, chuỗi `var userCount = await db.UserRoles.CountAsync(ur => ur.RoleId == roleId, ct);` — đếm thẳng `app_user_role`, không qua `app_user` |
| Quyền mới vào vai trò nào | Core không seed ánh xạ vai trò → quyền: `src/BE/Core/CoreAndSkill.Core.Infrastructure/Tenants/CoreTenantSeedSource.cs`, chuỗi `public IReadOnlyCollection<SeedRolePermission> GetRolePermissions() => [];` |
| Hàng loạt | [ADR-0147](0147-hanh-dong-hang-loat-mot-request-ket-qua-tung-muc-khoa-mo-khoa-nguoi-dung-xoa-vai-tro-nhap-dung-khuon-co-san.md) chốt khuôn và `bulk-lock`, `bulk-unlock` cho người dùng; tạm hoãn bởi ADR-0149, ADR-0152 quyết định 3 giữ hoãn tới *ADR mở lượt BE*. Lưới đã có phía FE: `src/FE/src/app/shared/components/data-grid/data-grid.component.ts`, chuỗi `readonly bulkLimit = input<number | null>(null);` và `readonly selectionSnapshot = input<(row: T) => unknown>(() => null);`; cột chọn tự bật — `data-grid-columns.ts` cùng thư mục, chuỗi `return config?.bulk?.some((b) => !b.hidden) ?? false;` |
| Xuất | Theo bộ lọc, nhận `columns` — `src/BE/Core/CoreAndSkill.Core.Application/Users/ExportUsersCommand.cs`, chuỗi `IReadOnlyList<string>? Columns = null) : ICommand<ExportFile>;`. [ADR-0148](0148-co-dong-chon-thi-xuat-dung-cac-id-da-chon-khong-chon-thi-xuat-theo-bo-loc-chon-tat-ca-n-ket-qua-van-theo-bo-loc.md) — xuất theo id — tạm hoãn; quyết định 2 của nó cho *id lạ làm hỏng cả request*, dựa trên tiền đề *người dùng không bị xoá* |
| Hành động dòng | `src/FE/src/app/platform/quan-tri/nguoi-dung/pages/danh-sach/hanh-dong-dong-nguoi-dung.component.ts`, chuỗi `ds.push({ key: 'khoa', label: t('nguoiDung.hanhDong.khoa'), icon: 'locked' });` — không mục xoá |
| Luật *quản trị cuối cùng* | Đã cân nhắc và **loại** ở [`../contracts/users.md`](../contracts/users.md) §2 — đếm toàn bảng mỗi lần ghi, vẫn thua hai request đồng thời |

### Người dùng trả lời cùng ngày

Kiến trúc sư nêu ba câu hỏi; người dùng trả lời ngày 2026-11-17:

| # | Câu hỏi | Người dùng chốt |
| --- | --- | --- |
| 1 | *Ngừng hoạt động* có phải chính là *Khoá* do quản trị? | *"Khoá thì user phải không được sử dụng chứ… trước đây đã confirm nghiệp vụ rồi"* — **Khoá đã là ngừng hoạt động.** Giữ nguyên nghiệp vụ và nhãn *Khoá*, *Mở khoá* đã duyệt; không đổi tên, không thêm trạng thái; chỉ thêm hàng loạt |
| 2 | Xoá có đòi tài khoản đã khoá trước? | **Không** — xoá thẳng sau hộp xác nhận đỏ |
| 3 | Đang chọn dòng thì Xuất xuất gì? | **Đúng các dòng đã chọn** — *"cập nhật core theo hướng này"*: ADR-0148 mở cùng lượt |

## Quyết định

### Khoá — giữ nguyên

1. **Người dùng chốt: *ngừng hoạt động* là *Khoá* do quản trị đang có.** Nghiệp vụ, nhãn *Khoá* / *Mở khoá*, cách hiển thị trạng thái giữ như hôm nay ([`../contracts/users.md`](../contracts/users.md) §8). Không cột `is_active`, không endpoint, quyền, giá trị lọc, mã đăng nhập mới. Phiên đã thu hồi ở request kế tiếp nhờ đổi stamp; repo không có refresh token. Luật 3, 4 ở [`../contracts/users.md`](../contracts/users.md) §2 áp nguyên. Phần mới của Khoá chỉ là đường hàng loạt — quyết định 7.

### Xoá

2. **Người dùng có `DELETE /api/v1/core/users/{id}`, và đó là xoá mềm.** Card ở [`../contracts/users.md`](../contracts/users.md) §10.
   - **Người dùng chốt:** không đòi tài khoản đã khoá trước; xoá sau hộp xác nhận đỏ.
   - `core.app_user` thêm `is_deleted boolean NOT NULL DEFAULT false`. `AppUser` mang trường đó (setter riêng, method tên nghiệp vụ) và chịu bộ lọc xoá mềm có tên — cùng khoá `SoftDeleteKey` với hậu duệ `BaseEntity` ([`../quy-uoc/be-entity-domain.md`](../quy-uoc/be-entity-domain.md) §5.1). Nối bằng mở rộng vòng lặp hay bằng interface đánh dấu: `backend-expert` chọn, một dòng nhật ký.
   - **Một transaction:** đặt `is_deleted`; gỡ mọi dòng `app_user_role` qua `ChangeTracker` — sinh dòng `core.user.role_assign` theo S21; đặt `email`, `normalized_email` về `null`; đổi security stamp; một dòng nhật ký `core.user.delete`.
   - **Tài khoản đã xoá là tài khoản không tồn tại** với mọi endpoint của thẻ người dùng: 404 `CORE.USER.NOT_FOUND`; vắng ở danh sách, chi tiết, tệp xuất. Đăng nhập đi nhánh *không có tài khoản* — `INVALID_CREDENTIALS` sau phép băm giả, không lộ tài khoản từng có.
   - **Không thân, không `version`** — như `DELETE` vai trò ([`../contracts/roles.md`](../contracts/roles.md) §4). Luật 6 đọc trạng thái hiện tại của đích, không dựa vào bản FE đã xem.
   - **Không endpoint khôi phục.**
3. **Tên đăng nhập của tài khoản đã xoá không dùng lại được; email thì được.**
   - Tên đăng nhập: **ràng buộc, không phải lựa chọn.** `created_by`, `updated_by` giữ tên đăng nhập, và ngoại lệ (2) của S10 dùng nó để quyết ai đọc tệp. Người mới mang lại tên cũ thì thừa hưởng vết và quyền đọc tệp chưa gắn bản ghi của người cũ. `UserNameIndex` giữ nguyên, đủ dòng; phép kiểm trùng ở đường tạo — `UserNameExistsAsync` của `IUserLookupService` — bỏ riêng bộ lọc xoá mềm, nên trùng tên đã xoá ra đúng 409 `CORE.USER.USERNAME_DUPLICATED` như hôm nay.
   - Email: **lựa chọn của kiến trúc sư** — ca dùng chính của *Xoá* là tài khoản tạo nhầm, và tài khoản tạo lại cần đúng email đó. Giải phóng bằng cách đặt `null` lúc xoá; `EmailIndex` không đổi.
   - Mọi phương thức khác của `IUserLookupService` theo bộ lọc mặc định — không thấy tài khoản đã xoá.
4. **Quyền `core.user.delete` mới**, tách khỏi `core.user.write` theo ràng buộc 3 của [`../database/schema-core.md`](../database/schema-core.md) §5.2 — xoá phá hoại hơn sửa email. Dòng vào database bằng migration ([`../database/migration-policy.md`](../database/migration-policy.md) §4.1). Core không seed vai trò nào, nên tới khi quản trị cấp qua ma trận, chỉ tài khoản mang `has_permission_bypass` có quyền này.
5. **Luật 6 — xoá tài khoản**, ở `UserPrivilegeGuard` cùng năm luật kia, xét trước phép tra đích như luật 3, 4 ở `lock`:

   | Đích | `code` | HTTP |
   | --- | --- | ---: |
   | Chính người gọi | `CORE.USER.CANNOT_DELETE_SELF` — `BusinessRule` | 422 |
   | Mang `has_permission_bypass`, là `is_system_operator`, hoặc tập quyền hiệu lực vượt tập quyền người gọi | `CORE.USER.DELETE_TARGET_FORBIDDEN` — `Forbidden` | 403 |

   Vế *vượt quyền* chính là luật 1 chiều gỡ, áp cho mọi vai trò đích đang mang — vì xoá gỡ hết chúng. Hai cờ: cùng lý do với luật 4, 5 — tài khoản mang cờ chỉ quản lý từ khu hệ thống.
   - **Không thêm luật *quản trị cuối cùng*.** Phương án đó đã loại ở [`../contracts/users.md`](../contracts/users.md) §2 và lý do không đổi; luật 6 giữ tài khoản mang cờ, và khu hệ thống tạo được quản trị mới cho đơn vị ([`../contracts/tenants.md`](../contracts/tenants.md) §6).
6. **Schema, script:** migration thêm cột và migration seed quyền là hai migration — một việc mỗi cái ([`../database/migration-policy.md`](../database/migration-policy.md) §3.1, §8); script `.sql` dưới `database/scripts/core/` theo [`../database/script-runbook.md`](../database/script-runbook.md) §4. **Người dùng chạy script lên database thật.** Thêm cột `NOT NULL` có `DEFAULT` hằng trên PostgreSQL 11 trở lên không viết lại bảng; tài khoản ứng dụng không cần quyền mới.

### Hàng loạt

7. **Màn người dùng hết hoãn hàng loạt theo khuôn ADR-0147 quyết định 1–3:** `bulk-lock`, `bulk-unlock` (ADR-0147 quyết định 4) và thêm `bulk-delete` — quyền `core.user.delete`, mục không mang `version`. Từ 1 tới 100 mục; mỗi mục chạy đúng lệnh đơn lẻ, một transaction; 200 kèm kết quả từng mục. Card ở [`../contracts/users.md`](../contracts/users.md) §13.
   - **Lựa chọn của kiến trúc sư — mã trường cho id trùng:** `CORE.VALIDATION.DUPLICATE_ITEMS`, thêm vào catalog dùng chung ([`../quy-uoc/be-cqrs-handler.md`](../quy-uoc/be-cqrs-handler.md) §7.1), không `messageParams`. Catalog không có mã nào nói đúng ca này; ADR-0147 chỉ chốt mã gốc `CORE.VALIDATION.FAILED`. Tham số `ids` của xuất dùng cùng mã — quyết định 10.
   - **Khuôn hàng loạt sống ở `users.md` §13 tới khi tài nguyên thứ hai có endpoint hàng loạt** — lúc đó tách thành card khuôn của ADR-0147 quyết định 1. Một card khuôn cho đúng một tài nguyên là trừu tượng có một bản cài.
8. **FE màn người dùng:** `toolbarConfig.bulk` khai *Khoá* `danger` và *Mở khoá* `neutral` — quyền `core.user.lock` —, *Xoá* `danger` — quyền `core.user.delete`; mục thiếu quyền mang `hidden`. Nhãn của hai mục đầu là nhãn *Khoá*, *Mở khoá* đã duyệt. `bulkLimit` 100; `selectionSnapshot` giữ `version`. Cột chọn bật vì `bulk` có mục ([ADR-0152](0152-mo-luot-chuyen-man-ba-danh-sach-sang-datagrid-phan-trang-so-toolbar-chi-hanh-dong-co-be-go-data-table-roi-table-cuoi-luot.md) quyết định 7).
   - `danger` hỏi xác nhận [Huỷ][Xác nhận] có **số lượng** trong câu; nút xác nhận của *Xoá* là `danger` — thao tác không lấy lại được (nhật ký 2026-11-16, điểm va HIG). Kết quả từng mục theo [ADR-0145](0145-mot-datagrid-phan-trang-so-phia-may-chu-toolbar-cau-hinh-khai-bao-chon-theo-id-qua-trang-thay-table-data-table-va-tai-them.md) quyết định 9; đọc `failedCount` ở một chỗ dùng chung dưới `core/` theo ADR-0147 quyết định 3.
   - ***Chọn tất cả N kết quả* chỉ cho Xuất** — ADR-0145 quyết định 8, người dùng đã chốt. Hàng loạt chỉ chạy trên các dòng đã chọn, tối đa 100; ở chế độ *mọi kết quả* chúng vô hiệu kèm lý do.
9. **Từng dòng và trang chi tiết:** *Khoá*, *Mở khoá* giữ như hôm nay; thêm *Xoá* vào menu "⋯" của dòng và menu đầu trang chi tiết — `danger`, có xác nhận. Xoá ở trang chi tiết xong thì về danh sách, giữ truy vấn. Thứ tự mục: `design-expert`.

### Xuất theo id — ADR-0148 hết hoãn

10. **Người dùng chốt: có dòng được chọn thì Xuất ghi đúng các dòng đó.** ADR-0148 hết hoãn toàn bộ. Không chọn dòng nào, hay đang ở chế độ *chọn tất cả N kết quả*, thì xuất theo bộ lọc như hôm nay. Khuôn ở [`../contracts/exports.md`](../contracts/exports.md) §1, bản cài ở [`../contracts/users.md`](../contracts/users.md) §12.
    - **Giữ từ ADR-0148 quyết định 2:** `ids` lặp khoá trên query string; trần **100** — bằng trần hàng loạt và cỡ trang tối đa; `ids` loại trừ tham số lọc và `searchText` — gửi cả hai là 400; `sortBy`, `sortDescending`, `columns`, `format` vẫn áp; quyền là quyền xuất, không phân quyền theo dòng; nhật ký ghi danh sách id; lựa chọn trên 100 dòng thì nút *Xuất N* vô hiệu kèm lý do.
    - **Mã trường** — `fieldErrors["Ids"]`: `CORE.VALIDATION.MAX_ITEMS` (`MaxItems`) khi quá 100; `CORE.VALIDATION.DUPLICATE_ITEMS` khi id lặp; `CORE.VALIDATION.FORMAT` khi sai dạng uuid hay khi đi cùng tham số lọc, `searchText`.
    - **Lựa chọn của kiến trúc sư — thay vế *id lạ làm hỏng cả request*: id không khớp bản ghi đọc được thì bị bỏ qua.** Không có, đã xoá, hay thuộc đơn vị khác — cùng một cách xử lý. Tệp chứa các bản ghi còn lại theo thứ tự sắp xếp. **Không id nào khớp** ⇒ 422 `CORE.EXPORT.NO_SELECTED_ROWS`, không `messageParams`, không dòng nhật ký.
      - Vì sao đổi: từ quyết định 2 ở trên, một tài khoản có thể bị xoá giữa lúc chọn và lúc xuất — hết là *lỗi của FE hay một lần dò* như ADR-0148 phương án D viết. Làm hỏng cả request mà không trả id nào — trả id là để lộ sự tồn tại — thì người dùng không biết bỏ chọn dòng nào: ngõ cụt.
      - Vẫn không lộ gì: truy vấn chỉ đọc trong đơn vị hiện hành, nên id của đơn vị khác và id không có cho cùng kết quả.
    - **Nhật ký:** `ids` đã gửi nằm ở chỗ của bộ lọc; `rowCount` là số bản ghi tìm thấy.
    - **Không header đếm dòng.** FE không báo *đã xuất M trên N*; tệp ít dòng hơn nhãn khi có tài khoản bị xoá đồng thời — cái giá ở *Hệ quả*.
    - **Đo một lần** dòng request 100 id cộng `columns` qua Caddy và Kestrel của repo — ADR-0148 quyết định 4; hỏng thì theo *Rút lui nếu sai* 1 của ADR đó.

### Thứ tự

11. Thẻ hợp đồng — lượt này; spec màn 10 — `design-expert`; BE — `backend-expert`, kết thúc bằng `CẦN CORE-REVIEW: BE`; người dùng chạy script; FE — `frontend-expert`; lưới giao diện — `test-engineer`. Không còn câu hỏi nào chặn thi công; BE và spec màn 10 chạy song song được.

### Luật sinh ra

Không dòng mới ở [`../RULES-BE.md`](../RULES-BE.md), [`../RULES-FE.md`](../RULES-FE.md). Luật 6 là luật của thẻ hợp đồng như luật 1–5, canh bằng test của `UserPrivilegeGuard`. Bộ lọc xoá mềm trên `AppUser` nằm ngoài tầm dò của E3 — E3 chỉ quét hậu duệ `BaseEntity`; ca kiểm riêng ở bảng chuyển tiếp canh nó. Không dựng cổng mới khi chưa có vi phạm thật lặp lại ([ADR-0114](0114-bo-so-no-luat-ve-rules-viec-ton-sang-issues-review-khong-sinh-viec-stop-chan-review-mot-lan-go-nhanh-chua-co-src.md)).

## Phương án đã cân nhắc và vì sao loại

### Phương án A — Chỉ thêm hàng loạt cho Khoá, Mở khoá; không xoá

Đây là phương án đơn giản nhất: không cột, không quyền, không migration.

**Được:** dùng lại toàn bộ cơ chế đã chạy, đã test.

**Mất:** tài khoản tạo nhầm vẫn chiếm email và nằm mãi trong danh sách; tạo lại đúng người thì báo trùng.

**Vì sao loại:** người dùng yêu cầu xoá tường minh.

### Phương án B — *Ngừng hoạt động* là trạng thái riêng, cột `is_active`

**Được:** tách *nghỉ hẳn* khỏi *tạm khoá vì sai mật khẩu*; quyền riêng được.

**Mất:** hai cơ chế cùng chặn đăng nhập; bốn tổ hợp trạng thái; migration; lật câu *"không thêm cột `is_active`"* ở [`../database/schema-core.md`](../database/schema-core.md) §4.1.

**Vì sao loại:** người dùng chốt — Khoá đã là ngừng hoạt động.

### Phương án B' — Đổi nhãn *Khoá* thành *Ngừng hoạt động* trên giao diện

Kiến trúc sư đề xuất ở vòng hỏi.

**Được:** khớp chữ người dùng dùng trong yêu cầu.

**Mất:** đổi câu chữ đã duyệt của màn 10; giao diện và dây gọi một thứ hai tên.

**Vì sao loại:** người dùng chốt giữ nhãn đã duyệt.

### Phương án C — Xoá cứng

**Mất:** bảng module giữ id người dùng trần, không khoá ngoại ([`../database/schema-core.md`](../database/schema-core.md) §1.1) — id mồ côi không gì báo; `app_user_role` xoá dây chuyền; `target_id` của nhật ký kiểm toán trỏ vào hư không.

**Vì sao loại:** đúng ba lý do của thẻ người dùng §10 cũ, và cả ba còn nguyên.

### Phương án D — Xoá mềm, tên đăng nhập dùng lại được bằng index một phần

**Được:** tạo lại cùng tên được.

**Mất:** người mới cùng tên đọc được tệp chưa gắn bản ghi của người cũ (S10 ngoại lệ 2); `created_by` không còn phân biệt hai người.

**Vì sao loại:** lỗ hổng phân quyền, không phải bất tiện.

### Phương án E — Xoá mềm, email giữ, không dùng lại

**Được:** dòng đã xoá còn nguyên dữ liệu.

**Mất:** tạo lại tài khoản tạo nhầm báo *email đã tồn tại* cho một tài khoản không ai thấy — đúng bẫy ở [`../wiki-core/be/10-data-retention.md`](../wiki-core/be/10-data-retention.md) §2.2.

**Vì sao loại:** hỏng ca dùng chính.

### Phương án F — Email dùng lại bằng index một phần `WHERE is_deleted = false`

**Được:** dòng đã xoá giữ email; khôi phục sau này đủ dữ liệu.

**Mất:** khai lại `EmailIndex` của Identity, đổi tên theo hậu tố `_active` ([`../database/schema-core.md`](../database/schema-core.md) §2.3), sửa bảng dịch vi phạm `AppUserUniqueIndexes`; không ai đọc email của dòng đã xoá.

**Vì sao loại:** đặt `null` cho cùng kết quả, không đổi index.

### Phương án G — Xoá giữ vai trò

**Mất:** tài khoản đã xoá vẫn được đếm ở `CORE.ROLE.IN_USE` và số người của vai trò — đếm đi thẳng qua `app_user_role`.

**Vì sao loại:** chặn xoá vai trò vì người không còn tồn tại.

### Phương án H — Luật *không xoá, không khoá quản trị cuối cùng*

**Vì sao loại:** đã loại ở thẻ người dùng §2 — đếm toàn bảng mỗi lần ghi, thua hai request đồng thời; luật 4 và 6 giữ đường sửa rẻ hơn.

### Phương án I — Card khuôn hàng loạt riêng ngay

**Mất:** một tệp, một khuôn cho đúng một tài nguyên; card vai trò về sau có thể đòi khuôn khác.

**Vì sao loại:** chờ tài nguyên thứ hai, như ngưỡng hai nơi dùng ở [`../kien-truc-core-module.md`](../kien-truc-core-module.md) §4.2.

### Phương án J — Hàng loạt áp cho *chọn tất cả N kết quả*

**Mất:** trái ADR-0145 quyết định 8 người dùng đã chốt; không trần số mục; endpoint phải nhận bộ lọc thay danh sách id.

**Vì sao loại:** người dùng đã chốt.

### Phương án K — Xuất theo id: id lạ làm hỏng cả request (ADR-0148 quyết định 2)

**Được:** tệp luôn đúng *N* dòng như nhãn, hoặc không có tệp.

**Mất:** tài khoản bị xoá giữa lúc chọn và lúc xuất làm hỏng cả lần xuất; mã lỗi không mang id — để không lộ — nên người dùng không biết bỏ dòng nào.

**Vì sao loại:** sau quyết định 2, id không còn là chuyện bình thường; lỗi không sửa được là ngõ cụt.

### Phương án L — Bỏ qua id lạ, kèm header đếm dòng cho FE báo *M trên N*

**Được:** người dùng biết tệp thiếu dòng.

**Mất:** thêm header vào danh sách CORS lộ ra (`WithExposedHeaders`), một nhánh FE, một câu thông báo — cho ca hai quản trị viên cùng lúc xoá và xuất; dòng đã xoá thành công bằng tay chính người dùng thì đã rời lựa chọn (ADR-0145 quyết định 9).

**Vì sao loại:** ca hiếm; thêm khi có người phàn nàn.

### Phương án M — Không id nào khớp thì trả tệp rỗng

**Được:** không mã lỗi mới.

**Mất:** người dùng tải về một tệp chỉ có tiêu đề cột mà không biết vì sao.

**Vì sao loại:** một câu lỗi rõ hơn một tệp rỗng.

## Hệ quả

### Tích cực

- Người dùng có Xoá và hàng loạt; Khoá giữ nguyên nghiệp vụ, nhãn đã duyệt và cơ chế đã test.
- Không thêm cơ chế chặn đăng nhập thứ hai.
- Tài khoản đã xoá không lộ qua đăng nhập, không giữ quyền, không chặn xoá vai trò.
- Nút *Xuất N* làm đúng điều nhãn nói, và không bao giờ hỏng chỉ vì một dòng vừa bị xoá.
- Không luật nghiệp vụ nào nhân đôi cho đường hàng loạt.

### Tiêu cực

| Cái giá | Nghĩa là |
| --- | --- |
| **Xoá không hoàn tác qua giao diện** | Khôi phục chỉ bằng tệp bù dữ liệu chạy tay, và mất email, vai trò |
| **Tên đăng nhập bị giữ vĩnh viễn** | Tạo lại người cũ phải dùng tên khác; báo *đã tồn tại* cho một tài khoản không ai thấy |
| **Xoá mềm ngoài `BaseEntity`** | E3 không dò `AppUser`; một đường SQL thô hay `ExecuteUpdate` quên lọc làm tài khoản đã xoá hiện lại — chỉ test canh |
| **Migration và script trên bảng có dữ liệu thật** | Người dùng phải chạy; bản mã mới trên database chưa áp script hỏng ở mọi truy vấn đọc `app_user` — kể cả đăng nhập — vì cột chưa có |
| **Quyền mới không ai có** | Vai trò đang có phải được cấp `core.user.delete` bằng tay qua ma trận |
| **Bố cục màn người dùng đổi lần hai** | Cột chọn và chế độ chọn xuất hiện — cái giá ADR-0152 đã báo trước |
| **Tệp xuất có thể ít dòng hơn *Xuất N* mà không báo** | Khi có tài khoản bị xoá giữa lúc chọn và lúc xuất; chỉ nhật ký ghi `rowCount` thật |
| **Hai mã mới** | `CORE.VALIDATION.DUPLICATE_ITEMS` vào catalog dùng chung, `CORE.EXPORT.NO_SELECTED_ROWS` vào khuôn xuất; cả hai cần khoá dịch |
| **Dòng request dài** | Khoảng 4–5 KB ở 100 id — **chưa đo** qua Caddy, Kestrel |
| **Lượt lớn** | Xoá, ba endpoint hàng loạt và xuất theo id cùng một lượt BE — mỗi phạm vi hai vòng `core-reviewer` |
| **Thời gian một lô 100 mục chưa đo** | Như ADR-0147; xoá thêm gỡ vai trò và hai dòng nhật ký mỗi mục |

### Dấu hiệu quyết định này bắt đầu sai

- Người dùng xin tách *tạm khoá vì sai mật khẩu* khỏi *khoá do quản trị*, hay có người *Mở khoá* nhầm một người đã nghỉ — xét phương án B.
- Người dùng xin khôi phục tài khoản đã xoá, hay dùng lại tên đăng nhập của tài khoản đã xoá.
- Một màn hay một tệp xuất hiện tài khoản đã xoá.
- Người dùng thắc mắc tệp *Xuất N* thiếu dòng — xét phương án L.
- Lần đo dòng request 100 id bị cắt hay bị từ chối.
- Lô 100 mục xoá chạy quá vài giây trên database thật.

### Rút lui nếu sai

1. **Phương án B thắng sau này:** ADR mới thêm `is_active`. Tài khoản đang khoá do quản trị chuyển sang `is_active = false` bằng một tệp bù dữ liệu dưới `database/bu-du-lieu/` ([`../database/script-runbook.md`](../database/script-runbook.md)), người dùng chạy. Route `lock`, `unlock` không đổi.
2. **Gỡ xoá:** ẩn hành động bằng cấu hình toolbar và menu, gỡ route, gỡ quyền khỏi vai trò — khoá quyền giữ theo ràng buộc 1 của schema-core §5.2. Cột `is_deleted` ở lại: migration chỉ đi xuôi ([`../database/migration-policy.md`](../database/migration-policy.md) §6).
3. **Khôi phục một tài khoản đã xoá:** tệp bù dữ liệu đặt `is_deleted = false` và email, người dùng chạy; quản trị gán lại vai trò qua màn, có nhật ký.
4. **Xuất theo id:** theo *Rút lui nếu sai* của ADR-0148 — thêm `POST` nếu dòng request quá dài, gỡ `ids` nếu bỏ hẳn; muốn báo dòng thiếu thì thêm header của phương án L.
5. **Hàng loạt:** theo mục *Rút lui nếu sai* của ADR-0147.

## Sáu câu hỏi trước khi chấp nhận

| # | Câu hỏi | Trả lời |
| --- | --- | --- |
| 1 | Vấn đề thật, đã đo chưa | Người dùng yêu cầu và trả lời ba câu hỏi ngày 2026-11-17. Đọc được: không có xoá, không có hàng loạt, Khoá đã chặn sử dụng. **Chưa đo:** thời gian một lô 100 mục; độ dài dòng request 100 id |
| 2 | Phương án đơn giản hơn, vì sao không đủ | A — chỉ hàng loạt Khoá — giữ email và dòng của tài khoản tạo nhầm; người dùng đòi xoá |
| 3 | Chi phí vận hành thêm | Một cột, hai migration, một script người dùng chạy; một quyền phải cấp tay; một endpoint đơn, ba endpoint hàng loạt, một tham số xuất, một luật, hai mã mới; bộ lọc xoá mềm trên `AppUser` mà mọi truy vấn mới phải tôn trọng — trả mãi |
| 4 | Ai bảo trì | `backend-expert`: luật 6, xoá mềm, hàng loạt, `ids`, migration. Kiến trúc sư: thẻ người dùng, khuôn xuất, khuôn hàng loạt, schema-core khi mã về. `design-expert`: spec màn 10. `frontend-expert`: toolbar, menu, chỗ đọc kết quả dùng chung, chuyển phạm vi chọn thành `ids` |
| 5 | Rút lui thế nào | Mục *Rút lui nếu sai* — gỡ hành động hay tham số không chạm dữ liệu; khôi phục bằng tệp bù dữ liệu; cột ở lại |
| 6 | Có buộc Core biết nghiệp vụ không | Không — người dùng là tài nguyên của Core; xoá, khoá, xuất theo id có nghĩa với mọi sản phẩm. Khuôn hàng loạt chưa nâng thành card khuôn chính vì mới một tài nguyên dùng |

## ADR cũ — phần nào còn hiệu lực

| ADR | Quan hệ | Hết, hết hoãn, còn hoãn | Còn áp dụng hôm nay |
| --- | --- | --- | --- |
| [0147](0147-hanh-dong-hang-loat-mot-request-ket-qua-tung-muc-khoa-mo-khoa-nguoi-dung-xoa-vai-tro-nhap-dung-khuon-co-san.md) | Sửa một phần, hết hoãn, tạm hoãn một phần | Hết: quyết định 1 và 10 vế *card khuôn riêng viết trước mã* — thay bằng quyết định 7 ở đây; phạm vi *chỉ ba endpoint* — thêm `bulk-delete` người dùng. Hết hoãn: mọi quyết định trừ quyết định 5. Còn hoãn: quyết định 5 — xoá vai trò hàng loạt — và phần vai trò của quyết định 10 | Quyết định 1–4, 6–10 cho màn người dùng, theo phần hết ở cột trước |
| [0148](0148-co-dong-chon-thi-xuat-dung-cac-id-da-chon-khong-chon-thi-xuat-theo-bo-loc-chon-tat-ca-n-ket-qua-van-theo-bo-loc.md) | Sửa một phần, hết hoãn | Hết: quyết định 2 vế *id không có hay thuộc đơn vị khác làm hỏng cả request* — thay bằng quyết định 10 ở đây; vế mã trường *`CORE.VALIDATION.FAILED`, `fieldErrors["Ids"]`* — cụ thể hoá thành ba mã trường. Hết hoãn: toàn bộ | Quyết định 1, 3–5; quyết định 2 các vế còn lại |
| [0145](0145-mot-datagrid-phan-trang-so-phia-may-chu-toolbar-cau-hinh-khai-bao-chon-theo-id-qua-trang-thay-table-data-table-va-tai-them.md) | Sửa một phần, hết hoãn, tạm hoãn một phần | Hết: quyết định 17 vế *màn người dùng — Khoá, Mở khoá* — thêm *Xoá*. Hết hoãn: quyết định 17 phần màn người dùng. Còn hoãn: quyết định 17 phần màn vai trò | Mọi phần khác theo dòng trạng thái của nó; quyết định 8 giữ |
| [0152](0152-mo-luot-chuyen-man-ba-danh-sach-sang-datagrid-phan-trang-so-toolbar-chi-hanh-dong-co-be-go-data-table-roi-table-cuoi-luot.md) | Sửa một phần | Hết: quyết định 6 hàng *Người dùng* cột *Không khai* vế Khoá, Mở khoá hàng loạt, và vế *Xuất … không gửi `ids`* với màn người dùng; quyết định 7 vế *cả ba màn không có cột chọn* với màn người dùng | Mọi phần khác |

## Bảng chuyển tiếp — có thật hôm nay → sẽ thành

**Lượt viết ADR này sửa:** tệp này, [`muc-luc.md`](muc-luc.md), dòng trạng thái của ADR-0145, 0147, 0148, 0152; [`../contracts/users.md`](../contracts/users.md) — bảng đầu tệp, §2 luật 6, §5, §10, §12, §13; [`../contracts/exports.md`](../contracts/exports.md) — bảng đầu tệp, §1 tham số `ids`, mã `NO_SELECTED_ROWS`, ghi chú *Xuất theo id*; [`../database/schema-core.md`](../database/schema-core.md) §5.2 một dòng khoá quyền `📐`; [`../OWNERSHIP.md`](../OWNERSHIP.md) một dòng mốc.

| Có thật hôm nay | Sẽ thành | Khi nào | Ai |
| --- | --- | --- | --- |
| Không `DELETE`, không route `bulk-` ở `UsersController.cs` — `grep -n -e HttpDelete -e bulk- src/BE/Core/CoreAndSkill.Core.Web/Controllers/UsersController.cs` không in gì | `DELETE {id}`, `bulk-lock`, `bulk-unlock`, `bulk-delete`; luật 6 ở `UserPrivilegeGuard`; test tích hợp: mục hỏng giữa lô không huỷ mục khác, 101 mục, `id` trùng, thiếu quyền không chạy mục nào, thứ tự `items`, tự xoá trong lô | Ngay | `backend-expert` — `CẦN CORE-REVIEW: BE` |
| `AppUser` không có `is_deleted` — chuỗi `lockout_end thay cho is_active` ở `AppUser.cs` | Cột, bộ lọc `SoftDeleteKey`; ca `RequiresDocker`: đăng nhập tài khoản đã xoá ra `INVALID_CREDENTIALS`, phiên đang mở ra 401, tạo lại cùng tên ra 409, tạo lại cùng email thành công, xoá rồi xoá vai trò từng gán không ra `IN_USE` | Cùng lượt BE | `backend-expert` |
| Danh mục quyền không có `core.user.delete` — `CorePermissionCatalogSource.cs` | Khoá, dòng seed, khoá dịch `permission.core.user.delete`; B7 xanh | Cùng lượt BE | `backend-expert` |
| Xuất người dùng không nhận `ids` — chuỗi `IReadOnlyList<string>? Columns = null) : ICommand<ExportFile>;` ở `ExportUsersCommand.cs` | Nhận `ids` theo quyết định 10; test 100, 101 id, id trùng, `ids` cùng tham số lọc, id đã xoá bị bỏ qua, không id nào khớp ra 422, thứ tự cột giữ, dòng nhật ký ghi `ids` | Cùng lượt BE | `backend-expert` |
| Script tới `0010__core__add-user-list-view.sql` | Script của hai migration | Cùng lượt BE | `backend-expert` sinh; **người dùng chạy** |
| [`../database/schema-core.md`](../database/schema-core.md) §1.2, §4.1 và [`../quy-uoc/be-entity-domain.md`](../quy-uoc/be-entity-domain.md) §1.4 nói `app_user` không có `is_deleted` | Viết lại theo cột mới, kèm lý do quyết định 3 | Khi mã về | Kiến trúc sư |
| Spec màn 10 nói *KHÔNG nút xoá*, *không cột chọn*, Xuất *theo bộ lọc hiện tại* — [`../Design/Screens/10-nguoi-dung.md`](../Design/Screens/10-nguoi-dung.md) mục *Sơ đồ bố cục* | Cột chọn, ba hành động hàng loạt, *Xoá* ở menu dòng và trang chi tiết, hộp xác nhận, nhãn *Xuất N* khi có lựa chọn; nhãn *Khoá*, *Mở khoá* và hiển thị trạng thái giữ | Trước mã FE | `design-expert` |
| Màn chỉ có Khoá, Mở khoá từng dòng — chuỗi `ds.push({ key: 'khoa'` ở `hanh-dong-dong-nguoi-dung.component.ts` | Toolbar `bulk`, *Xoá* ở menu dòng và trang chi tiết, chỗ đọc `failedCount` dùng chung, phạm vi chọn thành `ids` khi xuất | Sau BE xanh và spec | `frontend-expert` |
| Luồng [`../luong/N3-xuat-du-lieu.md`](../luong/N3-xuat-du-lieu.md) chỉ có xuất theo bộ lọc; chưa có luồng xoá người dùng | Nhánh xuất theo id; luồng xoá người dùng | Khi mã về | Kiến trúc sư |

## Liên quan

- [ADR-0147](0147-hanh-dong-hang-loat-mot-request-ket-qua-tung-muc-khoa-mo-khoa-nguoi-dung-xoa-vai-tro-nhap-dung-khuon-co-san.md) — khuôn hàng loạt; [ADR-0148](0148-co-dong-chon-thi-xuat-dung-cac-id-da-chon-khong-chon-thi-xuat-theo-bo-loc-chon-tat-ca-n-ket-qua-van-theo-bo-loc.md) — xuất theo id; [ADR-0145](0145-mot-datagrid-phan-trang-so-phia-may-chu-toolbar-cau-hinh-khai-bao-chon-theo-id-qua-trang-thay-table-data-table-va-tai-them.md), [ADR-0152](0152-mo-luot-chuyen-man-ba-danh-sach-sang-datagrid-phan-trang-so-toolbar-chi-hanh-dong-co-be-go-data-table-roi-table-cuoi-luot.md) — lưới, toolbar, cột chọn.
- [ADR-0085](0085-khoa-tai-khoan-mang-co-bypass-luon-bi-chan.md) — luật 4 với cờ bypass; [ADR-0083](0083-doi-vai-tro-nguoi-dung-luon-vao-nhat-ky-kiem-toan.md) — nhật ký đổi vai trò; [ADR-0066](0066-dong-nhat-ky-xuat-ghi-luc-cho-phep-khong-luc-giao-xong.md) — nghĩa dòng nhật ký xuất.
- [`../contracts/users.md`](../contracts/users.md) §2, §8, §10, §12, §13; [`../contracts/exports.md`](../contracts/exports.md) §1; [`../contracts/auth.md`](../contracts/auth.md) §3; [`../database/schema-core.md`](../database/schema-core.md) §1.1, §3.3, §4.1, §5.2; [`../wiki-core/be/10-data-retention.md`](../wiki-core/be/10-data-retention.md) §2.2, §6.
