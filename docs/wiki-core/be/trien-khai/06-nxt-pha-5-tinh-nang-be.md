---
kind: luat
scope: core
verified: chua-doi-chieu
---

# Pha 5 của đợt NXT — tính năng BE trong TK-D6

> 🚧 **ĐÃ CHỐT — ĐANG THI CÔNG.** Danh sách lập ngày 2026-11-10 theo [ADR-0131](../../../adr/0131-thay-primeng-bang-component-tu-so-huu-theo-nxt-design-go-primeng-trong-lo-dau-roi-thay-tai-cho-trong-shared-components.md) *Việc thi công*, pha 5. Phần đã có đối chiếu bằng đọc mã ngày 2026-11-10, chỉ các dòng dưới đây; `verified:` giữ `chua-doi-chieu`. Mọi đường dẫn mã tính từ `src/BE/Core/`.
>
> | Có thật hôm nay | Sẽ thành |
> | --- | --- |
> | Tìm không dấu ở máy chủ trên cả ba danh sách: `CoreAndSkill.Core.Infrastructure/Users/UserQueryService.cs` chuỗi `EF.Functions.Unaccent(`; `CoreAndSkill.Core.Infrastructure/Roles/RoleQueryService.cs` chuỗi `EF.Functions.ILike(EF.Functions.Unaccent(r.Name!)`; `CoreAndSkill.Core.Infrastructure/Tenants/TenantAdminQueryService.cs` chuỗi `EF.Functions.ILike(EF.Functions.Unaccent(t.Name)` | Giữ nguyên — không việc BE |
> | Lọc ở máy chủ cho người dùng: `CoreAndSkill.Core.Application/Users/GetUsersListQuery.cs` chuỗi `Guid? RoleId = null,` cùng tham số `Status`. Tổng số bản ghi trả kèm mọi danh sách: `CoreAndSkill.Core.Application/Common/Paging/PagedList.cs` chuỗi `public int TotalCount` | Giữ nguyên — không việc BE |
> | Xuất người dùng có, sáu cột cố định: `CoreAndSkill.Core.Web/Controllers/UsersController.cs` chuỗi `[HttpGet("export")]`; `CoreAndSkill.Core.Application/Users/ExportUsersCommandHandler.cs` chuỗi `private static readonly string[] Headers` | Nhận `columns` — T6 |
> | Không có chỗ lưu chế độ xem ở máy chủ: `grep -rn 'list-views' CoreAndSkill.Core.Web/Http/ApiRoutes.cs` không in gì | Bảng `core.user_list_view` và hai endpoint — T5 |

Phạm vi TK-D6 người dùng chốt ngày 2026-11-10: chỉ việc BE phục vụ **chức năng đang có** mà khuôn màn NXT cần — chế độ xem đã lưu, tuỳ biến cột lưu ở máy chủ, lọc và tìm phía máy chủ, xuất tệp. Việc vượt TK-D6 không làm; nó được gom lại để hỏi ở lần duyệt cuối (§3). Khuôn màn NXT đọc ở bản chụp `nxt-2026-11-10`, gồm pattern `list-page` và `object-page`, cùng các entry point `view-manager`, `filter`, `table`, `value-help`, `object-page`.

---

## 1. Theo màn

Các màn của TK-D6, mỗi trang một dòng — riêng hai trang lỗi chung một dòng. Màn danh sách theo pattern List Report: người dùng, vai trò, đơn vị.

| Màn | Spec | BE màn cần — có thật hôm nay | Việc BE pha 5 |
| --- | --- | --- | --- |
| Khung ứng dụng | [`00-khung-ung-dung.md`](../../../Design/Screens/00-khung-ung-dung.md) | Menu theo quyền, phiên, đăng xuất — [`meta-menu.md`](../../../contracts/meta-menu.md) §1, [`auth.md`](../../../contracts/auth.md) | Không. Icon Tabler của menu seed đã đi ở pha 2 ([ADR-0132](../../../adr/0132-nen-giao-dien-nxt-token-ba-tang-mot-mat-do-gon-layer-khai-mot-lan-lop-noi-top-layer-font-plus-jakarta-icon-tabler-chep-vao-repo.md) quyết định 14) |
| Đăng nhập | [`01-dang-nhap.md`](../../../Design/Screens/01-dang-nhap.md) | Đăng nhập, đổi mật khẩu lần đầu — [`auth.md`](../../../contracts/auth.md) | Không |
| Không có quyền · Không tìm thấy | [`02-trang-loi.md`](../../../Design/Screens/02-trang-loi.md) | Không gọi BE | Không |
| Hồ sơ cá nhân | [`03-ho-so-ca-nhan.md`](../../../Design/Screens/03-ho-so-ca-nhan.md) | [`profile.md`](../../../contracts/profile.md) | Không |
| Trang chủ | [`04-trang-chu.md`](../../../Design/Screens/04-trang-chu.md) | Lối tắt dựng từ cây menu | Không |
| Danh sách người dùng | [`10-nguoi-dung.md`](../../../Design/Screens/10-nguoi-dung.md) | Tìm, lọc `roleId` và `status`, sắp xếp, phân trang, tổng số — [`users.md`](../../../contracts/users.md) §3. Ô chọn vai trò gọi máy chủ — [`roles.md`](../../../contracts/roles.md) §1, §5. Xuất — §12 cùng card | **T5**, **T6** |
| Chi tiết người dùng | [`10-nguoi-dung.md`](../../../Design/Screens/10-nguoi-dung.md) | [`users.md`](../../../contracts/users.md) §4, §6–§9 | Không |
| Danh sách vai trò | [`11-vai-tro.md`](../../../Design/Screens/11-vai-tro.md) | Tìm, sắp xếp, phân trang, tổng số — [`roles.md`](../../../contracts/roles.md) §1 | **T5** nếu spec màn đặt quản lý chế độ xem hay cài đặt bảng — BE không đổi gì thêm |
| Quyền của vai trò (thay ma trận, ADR-0159) | [`11-vai-tro.md`](../../../Design/Screens/11-vai-tro.md) mục *Chi tiết vai trò* | [`permissions.md`](../../../contracts/permissions.md) | Không |
| Danh sách đơn vị (khu hệ thống) | [`20-don-vi.md`](../../../Design/Screens/20-don-vi.md) | Tìm, sắp xếp, phân trang, tổng số — [`tenants.md`](../../../contracts/tenants.md) §1 | **T5** như dòng vai trò |

Vai trò và đơn vị hôm nay không có tiêu chí lọc nào. Entry point `filter` của NXT chỉ dùng khi danh sách có từ một tiêu chí trở lên (mục *Khi nào dùng* ở `apps/docs/src/content/components/filter.md` của bản chụp), nên hai màn đó không cần BE lọc thêm. Thêm tiêu chí lọc mới là chức năng mới — V2 ở §3.

---

## 2. Tính năng trong TK-D6

| # | Tính năng | Có thật hôm nay | Hợp đồng | DB | ADR | Cỡ | Phụ thuộc |
| --- | --- | --- | --- | --- | --- | --- | --- |
| T1 | Tìm không dấu ở máy chủ | Có, cả ba danh sách — bảng đầu tệp | Không đổi | Không | Không — [ADR-0119](../../../adr/0119-cot-ten-dung-collation-icu-core-vi-vn-tim-khong-dau-qua-unaccent-is-deleted-co-default-false.md) đã chốt | — | — |
| T2 | Lọc ở máy chủ | Có, người dùng — bảng đầu tệp | Không đổi | Không | Không | — | — |
| T3 | Sắp xếp, phân trang, tổng số bản ghi | Có, cả ba danh sách | Không đổi — [`README.md`](../../../contracts/README.md) §8 | Không | Không | — | — |
| T4 | Value help chọn vai trò phía máy chủ | Có — `GET` danh sách vai trò với `searchText`, kèm `totalCount`; `GET` một vai trò theo id cho nhãn chip | Không đổi | Không | Không | — | — |
| T5 | Chế độ xem đã lưu và tuỳ biến cột, lưu ở máy chủ | **Chưa** | **Mới:** [`list-views.md`](../../../contracts/list-views.md) | **Mới:** `core.user_list_view` — [`schema-core.md`](../../../database/schema-core.md) §9.9; một migration EF và một script `database/scripts/core/` | [ADR-0134](../../../adr/0134-che-do-xem-va-tuy-bien-cot-luu-o-may-chu-mot-tai-lieu-json-mo-moi-nguoi-dung-moi-danh-sach-ghi-de-ca-tai-lieu.md) — đổi hợp đồng API và DB | Ba lượt BE | Không chờ gì; FE pha 6 chờ nó |
| T6 | Xuất theo cột đang xem | Xuất có, `columns` **chưa** | **Sửa:** [`exports.md`](../../../contracts/exports.md) §1 (khuôn); **mới:** [`users.md`](../../../contracts/users.md) §12 | Không | [ADR-0135](../../../adr/0135-endpoint-xuat-nhan-columns-theo-thu-tu-trong-allowlist-cot-xuat-vang-thi-du-cot-nhat-ky-ghi-cot-da-xuat.md) — đổi khuôn hợp đồng API | Một lượt BE | Không chờ gì; nút xuất ở FE pha 6 chờ nó |

T1–T4 không sinh việc BE: khuôn màn NXT dùng được endpoint đang có. Lượt FE pha 6 nối các component NXT vào chúng.

---

## 3. Vượt TK-D6 — gom hỏi ở lần duyệt cuối, không làm

Mỗi mục là chức năng mới, không phải chức năng đang có. Nguồn là chỗ khuôn NXT nêu nó.

| # | Việc | Vì sao vượt | Khuyên |
| --- | --- | --- | --- |
| V1 | Xuất danh sách vai trò, xuất danh sách đơn vị | Hôm nay chỉ người dùng có xuất. Xuất vai trò cần thêm khoá quyền `core.role.export` — tức seed danh mục quyền, cấp cho vai trò hệ thống, và luật ai được xuất là nghiệp vụ | Chưa làm — hai danh sách ít bản ghi |
| V2 | Tiêu chí lọc mới: đơn vị theo trạng thái hoạt động; vai trò theo loại hệ thống hay tự tạo | Thêm tiêu chí là thêm hành vi cho màn | Chưa làm |
| V3 | Chọn nhiều hàng, thao tác hàng loạt, xuất các hàng đã chọn | Hôm nay không màn nào có chọn hàng | Chưa làm |
| V4 | Xuất chạy nền cho danh sách lớn | [`exports.md`](../../../contracts/exports.md) §1: chưa có ở v1 | Chưa làm |
| V5 | Tiêu đề cột tệp xuất theo ngôn ngữ | Câu hỏi nghiệp vụ còn mở ở [`N3-xuat-du-lieu.md`](../../../luong/N3-xuat-du-lieu.md) §6 | Người dùng chọn: ngôn ngữ người xuất hay của đơn vị |
| V6 | "Hoàn tác" thay hộp xác nhận | Cần endpoint BE mới; người dùng đã chốt không làm trong đợt này — [`Dialog.md`](../../../Design/Components/Dialog.md) | Giữ chốt cũ |
| V7 | Lịch sử thay đổi trên chi tiết người dùng | Cần endpoint đọc nhật ký kiểm toán theo bản ghi, kèm quyết định ai được xem | Chưa làm |
| V8 | Quên mật khẩu, đăng nhập một lần (SSO) | Chức năng mới của màn đăng nhập; SSO thêm phụ thuộc ngoài | Chưa làm |
| V9 | Số liệu tổng quan trên trang chủ | Cần endpoint tổng hợp; số nào hiện cho ai là nghiệp vụ | Chưa làm |
| V10 | Nhập từ Excel cho người dùng, vai trò | Core có cơ chế nhập nhưng chưa có endpoint nhập nào ([`exports.md`](../../../contracts/exports.md) §2); luật nhập là nghiệp vụ | Chưa làm |
| V11 | Chia sẻ chế độ xem; chế độ xem do quản trị định sẵn cho đơn vị | [ADR-0134](../../../adr/0134-che-do-xem-va-tuy-bien-cot-luu-o-may-chu-mot-tai-lieu-json-mo-moi-nguoi-dung-moi-danh-sach-ghi-de-ca-tai-lieu.md) quyết định 7 | Chưa làm |
| V12 | Chuông thông báo, tìm kiếm toàn cục trên thanh trên cùng | Khuôn app-shell của NXT có chỗ cho hai thứ này. BE thông báo đã có card ([`notifications.md`](../../../contracts/notifications.md)), nhưng bật nó trên khung là chức năng mới; tìm toàn cục cần endpoint mới | Chưa làm |
| V13 | Xuất kèm cột mở rộng của dự án | [ADR-0135](../../../adr/0135-endpoint-xuat-nhan-columns-theo-thu-tu-trong-allowlist-cot-xuat-vang-thi-du-cot-nhat-ky-ghi-cot-da-xuat.md) quyết định 5 | Chờ dự án thật |

---

## 4. Thứ tự thi công — lượt cho `backend-expert`

Ba nguyên tắc. BE xanh trước khi FE pha 6 nối vào. Lượt chạy song song không chạm chung một tệp. Mỗi lượt kết thúc bằng `CẦN CORE-REVIEW: BE`, vì mọi tệp dưới đây thuộc `core-paths`.

| Đợt | Lượt | Việc | Tệp của lượt — chỉ lượt này chạm | Xanh khi |
| --- | --- | --- | --- | --- |
| 1 | **L1** — T5, nền dữ liệu | Entity; cấu hình EF; `DbSet`; tên index duy nhất cho bộ dịch lỗi trùng; migration; script schema; test schema | Thư mục mới `CoreAndSkill.Core.Domain/ListViews/`; mọi tệp dưới `CoreAndSkill.Core.Infrastructure/Persistence/` — gồm `Configurations/`, `Migrations/`, `CoreDbContext.cs`, `UniqueViolations.cs`; tệp mới dưới `database/scripts/core/`; tệp test mới | `dotnet build` xanh; `dotnet ef migrations has-pending-model-changes` báo không còn thay đổi; test của lượt xanh, kể cả lớp `RequiresDocker` |
| 1 | **L4** — T6 | `Columns` trên lệnh xuất, allowlist cột xuất, validator, handler ghi cột theo thứ tự, nhật ký ghi `columns`; test ghim luật B37 ở [`../../../RULES-BE.md`](../../../RULES-BE.md) — khoá lạ, khoá lặp, nhật ký mang cột | `CoreAndSkill.Core.Application/Users/` — chỉ `ExportUsersCommand.cs`, `ExportUsersCommandHandler.cs`, `ExportUsersCommandValidator.cs`, `UsersListAllowlists.cs`; test xuất đang có — `B4ExportEndpointTests.cs`, `ExportUsersDatabaseTests.cs` và test đơn vị của lệnh xuất | Như L1, với các test xuất |
| 2 | **L2** — T5, nghiệp vụ đọc ghi | Query, command, validator, mã `CORE.LIST_VIEW.LIMIT_REACHED`, kho đọc ghi, đăng ký DI; test đơn vị | Thư mục mới `CoreAndSkill.Core.Application/ListViews/`; thư mục mới `CoreAndSkill.Core.Infrastructure/ListViews/`; `CoreAndSkill.Core.Infrastructure/DependencyInjection/CoreInfrastructureServiceCollectionExtensions.cs`; tệp test mới | `dotnet build`; test của lượt xanh |
| 3 | **L3** — T5, HTTP | Controller mức `[AuthenticatedOnly]`, khai kiểu phản hồi cho ArchTest R11; hằng số route; test qua HTTP — gồm ca hai người dùng ghim luật S32 ở [`../../../RULES-BE.md`](../../../RULES-BE.md) —, test PostgreSQL thật | Tệp mới `CoreAndSkill.Core.Web/Controllers/ListViewsController.cs`; `CoreAndSkill.Core.Web/Http/ApiRoutes.cs`; tệp test mới | `dotnet build`; toàn bộ `dotnet test` xanh, kể cả ArchTest |

- **Phụ thuộc:** L2 chờ L1, vì cần entity. L3 chờ L2, vì cần handler. L4 không chờ gì và không ai chờ nó.
- **Song song:** đợt 1 chạy hai agent cùng lúc. Đợt 2 và 3 nối tiếp nhau.
- **Chồng tệp:** L4 chỉ chạm tệp xuất trong `Users/`; L2 chỉ chạm thư mục `ListViews/` mới và tệp DI, nên đợt 2 chạy được trong lúc L4 còn dở.
- **Cỡ:** mỗi lượt khoảng 30–40 phút.

Sau BE:

| Việc | Ai | Khi |
| --- | --- | --- |
| Chạy script schema mới, rồi khối cấp quyền ([`script-runbook.md`](../../../database/script-runbook.md) §3.4, §3.6) trên máy dev | Người dùng | Sau L1 |
| Lật nhãn §9.9 của schema-core, bảng đầu card `list-views.md`, `exports.md`, `users.md` §12 theo code | `architect` | Sau L3 và L4 |
| Ca biên ngoài test của lượt: tài liệu đúng trần độ dài, khoá thứ 101, hai lần ghi đầu đồng thời, `columns` rỗng | `test-engineer` | Sau L3 và L4 |
| Adapter `NxtViewStore` gọi `list-views`; nút xuất gửi bộ lọc và `columns` đã ánh xạ | `frontend-expert` | Pha 6, sau khi BE xanh |
