---
kind: quyet-dinh
scope: du-an
verified: chua-doi-chieu
---

# ADR-0167 — Module BE đầu tiên dùng một khoá viết ba kiểu (`trung-tam`, `trung_tam`, `TrungTam`); bốn project dưới `src/BE/Modules/TrungTam/`; schema `trung_tam` và bảng `class` giữ tên (Q-29); khoá quyền cả module trong migration đầu, menu qua nguồn seed, không seed vai trò; API `/api/v1/trung-tam/<tài nguyên>`; FE `modules/trung-tam/` gọi HTTP và gỡ module ví dụ; không ArchTest mới; chừa chỗ ngân hàng bằng cột sẵn và mã tham chiếu ngẫu nhiên

> **Trạng thái:** Đã chấp nhận (2026-11-21) · Sửa một phần bởi [ADR-0176](0176-nhanh-du-an-manager-green-mot-module-nong-nghiep-go-trung-tam-sau-khi-commit-db-dev-rieng-mau-xanh-la-qua-bang-token-sau-pha.md) (2026-11-28)
>
> **Sửa tại chỗ cùng ngày, trước khi có dòng mã nào của module:** người dùng trả lời năm câu hỏi của bản đầu. Quyết định 3, 7, 10 và mục *Câu hỏi đã chốt* theo các câu trả lời; câu 2 khác đề xuất của kiến trúc sư. Bản đầu và lý do sửa tại chỗ thay vì viết ADR mới: dòng 2026-11-21 *Năm câu của ADR-0167* ở [`nhat-ky-quyet-dinh.md`](nhat-ky-quyet-dinh.md).
>
> **Sửa tại chỗ lần hai, cùng ngày, sau khi đã có mã:** người dùng bỏ menu Phòng học và cho trùng tên môn (spec README §8, Q-16). Bối cảnh, quyết định 4, 5, 7, phương án C và bảng *Thi công và kiểm* bỏ tuyến `/trung-tam/rooms` và con số menu; quyết định 4 thêm đường gỡ một menu đã có bảng. Bản trước và lý do: dòng 2026-11-21 *Bỏ menu Phòng học* ở [`nhat-ky-quyet-dinh.md`](nhat-ky-quyet-dinh.md).
>
> **Sửa tại chỗ lần ba, cùng ngày:** người dùng chốt đường gỡ khoá của màn đã bỏ — ngoại lệ hẹp của E6, [ADR-0168](0168-migration-cua-module-duoc-xoa-dong-cua-chinh-module-o-bon-bang-core-khi-go-man-da-bo-theo-id-co-dinh-kem-module-key-xoa-cung-chi-tren-nhanh-du-an.md). Quyết định 4, vế khoá `rooms`, theo đó. Bản trước: dòng 2026-11-21 *Gỡ khoá Phòng học* ở [`nhat-ky-quyet-dinh.md`](nhat-ky-quyet-dinh.md).

## Bối cảnh

Người dùng chốt ngày 2026-11-20 feature *Trung tâm dạy thêm* là một **module** trên Core, schema riêng `trung_tam` ([`../../spec/trung-tam-day-them/README.md`](../../spec/trung-tam-day-them/README.md); mô hình dữ liệu: [`../../spec/trung-tam-day-them/erd.md`](../../spec/trung-tam-day-them/erd.md)). Ngày 2026-11-21 người dùng duyệt các đề xuất mặc định Q-01…Q-27, Q-31; Q-28, Q-30 — giai đoạn ngân hàng — để sau; Q-29 giao kiến trúc sư. Người dùng muốn thi công đủ các menu của spec, thử tay, rồi mới review và commit. Nhánh `projects/trung-tam-day-them/dev` không gộp về `main` ([ADR-0165](0165-nhanh-du-an-dat-navy-dong-nen-vua-lam-mac-dinh-bang-token-core-them-token-nhan-va-phan-loai-cho-tag-badge-avatar-the-so-lieu-khong-gop-ve-main.md)).

Đây là module BE đầu tiên của repo. Kiến trúc sư đọc ngày 2026-11-21:

| Đọc gì | Kết quả |
| --- | --- |
| Project BE | `src/BE/Modules/` không có; `src/BE/CoreAndSkill.slnx` chỉ có Core, test Core và host — chuỗi `<Project Path="CoreAndSkill.Api/CoreAndSkill.Api.csproj" />`. `src/BE/CoreAndSkill.Api/Program.cs`, chuỗi `// builder.Services.AddSkillModule(builder.Configuration);` |
| Module ví dụ | Chỉ FE, dữ liệu trong bộ nhớ: `src/FE/eslint.boundaries.cjs`, chuỗi `BUSINESS_MODULES: ['sample-catalog']`; khoá quyền màn *Học sinh* bằng script `database/scripts/modules/sample-catalog/0001__sample-catalog__seed-student-permissions.sql`. Dự án thật xoá nó chậm nhất khi bắt đầu module đầu tiên — [`../quy-uoc/repo-artifact.md`](../quy-uoc/repo-artifact.md) §15.6 |
| Tên trong FE Core | Thư mục, tệp tiếng Việt: `src/FE/src/app/platform/quan-tri/nguoi-dung/services/nguoi-dung.service.ts` |
| Tên schema có gạch dưới | Lệnh cài đã áp một script module có owner, thư mục mang gạch dưới: `src/BE/Tests/CoreAndSkill.Core.IntegrationTests/Persistence/OperationsInstallScriptTests.cs`, chuỗi `0001__demo_mod__bang-mau.sql` |
| Khuôn mã quyền | Nhận gạch ngang trong mỗi đoạn: `src/BE/Core/CoreAndSkill.Core.Infrastructure/Permissions/PermissionCatalogValidationHostedService.cs`, chuỗi `[GeneratedRegex(@"^[a-z][a-z0-9-]*` |
| Test tích hợp Core | Chỉ áp script Core: `src/BE/Tests/CoreAndSkill.Core.IntegrationTests/Support/PostgresFixture.cs`, chuỗi `LocateDatabaseDirectory("scripts", "core")` |
| ArchTests | A3 nhận module theo tiền tố namespace: `src/BE/Tests/CoreAndSkill.ArchTests/BoundaryRuleTests.cs`, chuỗi `"CoreAndSkill.Modules."`; chỉ nạp năm assembly Core: `src/BE/Tests/CoreAndSkill.ArchTests/ArchitectureFixture.cs`, chuỗi `.LoadAssemblies(DomainAssembly, ApplicationAssembly, InfrastructureAssembly, WebAssembly, ContractsAssembly)` |
| Xuất tệp | Một tài nguyên có BE xuất: `src/BE/Core/CoreAndSkill.Core.Application/Users/ExportUsersCommandHandler.cs`, chuỗi `ColumnMap =` |

Những kích hoạt tới cùng lượt này:

| Kích hoạt | Ở đâu | Lượt này làm |
| --- | --- | --- |
| B22 — `DbContext` module đầu tiên | [`../RULES-BE.md`](../RULES-BE.md) | [ADR-0166](0166-dbcontext-cua-module-dang-ky-qua-ham-cong-khai-cua-core-infrastructure-dung-chung-cau-hinh-voi-coredbcontext-unitofwork-lay-chien-luoc-tu-coredbcontext.md) |
| B19 — fixture chỉ áp script Core | [ADR-0102](0102-module-o-src-be-modules-test-canh-module.md) *Tiêu cực* và bảng thi công | Quyết định 8 |
| H1 — nghiệm thu chỉ kiểm schema `core` | [ADR-0157](0157-database-core-va-module-da-tach-du-an-ha-nguon-them-module-theo-mot-muc-runbook-may-dev-mot-lenh-vao.md) quyết định 3 | Quyết định 8 |
| Khung xuất chung — tài nguyên thứ hai có BE xuất | [ADR-0158](0158-nhap-tep-dung-chung-dinh-nghia-anh-xa-dong-sang-lenh-tao-co-san-them-tep-mau-va-kiem-truoc-khong-ghi-thuc-hien-van-chay-nen-chi-them-moi-hop-nhap-chung-nhan-nguon-qua-ham.md) quyết định 17 | Quyết định 6 |
| Câu mở 2, 3 — ca lưới và tên tiếng Anh cho module thật | [ADR-0155](0155-repo-core-chua-mot-module-mau-giao-dien-chi-fe-chi-ban-dev-du-lieu-trong-bo-nho-menu-them-bang-tep-lap-rap-chi-dev.md) *Câu hỏi mở* | Câu hỏi 2, 4 |
| B9 — đối chiếu khoá quyền của module | [`../RULES-BE.md`](../RULES-BE.md) | Quyết định 8 |

## Quyết định

Kiến trúc sư chốt ngày 2026-11-21; năm câu người dùng chốt cùng ngày nằm ở mục *Câu hỏi đã chốt*, quyết định nào theo câu nào thì ghi rõ.

1. **Một khoá module, ba cách viết.** Mỗi cách viết là quy ước sẵn có của nơi dùng nó.

   | Cách viết | Giá trị | Dùng ở |
   | --- | --- | --- |
   | kebab | `trung-tam` | `module_key` của tài nguyên quyền và mục menu; tiền tố mã quyền `trung-tam.<tài nguyên>.<thao tác>` mà spec đã chốt; khu của API; thư mục và `owner` của script `database/scripts/modules/trung-tam/`; thư mục FE `src/FE/src/app/modules/trung-tam/` và tên trong `BUSINESS_MODULES`; đoạn đầu của URL FE |
   | snake | `trung_tam` | Schema PostgreSQL — quyết định 3 |
   | Pascal | `TrungTam` | Thư mục `src/BE/Modules/TrungTam/`; project và namespace `CoreAndSkill.Modules.TrungTam.<Tầng>` |

   Thư mục spec giữ tên `trung-tam-day-them`: đó là tên feature, không phải khoá module.

2. **Bốn project, một điểm đăng ký.**
   - `Domain` → `Core.Domain`. `Application` → `Domain`, `Core.Application`. `Infrastructure` → `Application`, `Core.Infrastructure` (cạnh bắt buộc của [`../kien-truc-core-module.md`](../kien-truc-core-module.md) §2). `Endpoints` → `Application`, `Infrastructure`, `Core.Web`.
   - Không có project `Contracts`: chưa module nào khác cần (§7 cùng tệp).
   - `AddTrungTamModule()` ở `Endpoints` là điểm đăng ký duy nhất: ghi nhận assembly của `Application` với Core, gộp controller, đăng ký `TrungTamDbContext` qua hàm của ADR-0166, đăng ký nguồn khoá quyền và nguồn seed.
   - Host: một tham chiếu tới `Endpoints`, một dòng trước `AddCore`; Dockerfile thêm dòng `COPY` cho bốn `.csproj`; `.slnx` thêm thư mục `/Modules/TrungTam/` — vùng dùng chung có thủ tục, chỉ thêm.
   - `Endpoints` tham chiếu `Infrastructure` chỉ để đăng ký. Controller không dùng kiểu nào của `Infrastructure` — review canh.

3. **Q-29 — schema `trung_tam`; bảng `class` giữ tên.**
   - **Schema `trung_tam`**, như người dùng yêu cầu. Câu *"snake_case, một từ"* ở [`../database/schema-core.md`](../database/schema-core.md) §2.1 không có lý do ghi lại, không cổng nào đọc, và không cơ chế nào dựa vào nó: script nhận `owner` tuỳ ý, lệnh cài đã chạy với `demo_mod`, bảng lịch sử migration nhận tên schema làm tham số. Người dùng chốt câu 5: §2.1 sửa ngay trên nhánh thành *schema của module là khoá module viết snake_case*, không nêu tên module; `main` không đổi.
   - **Bảng `class`, `class_schedule`, `class_fee`, `class_session` và cột `class_id` giữ như ERD.** `class` không phải từ khoá dành riêng của PostgreSQL, và Npgsql đặt mọi định danh trong ngoặc kép. Đổi sang `class_group` kéo theo đổi cột khoá ngoại ở bốn bảng để giữ khuôn `<bảng>_id` — không mua được gì. Tên entity C# do `backend-expert` đặt; trùng tên bảng thì quy ước snake_case tự ánh xạ.
   - **Một ràng buộc:** không trường JSON, thuộc tính, input Angular hay biến nào tên trơn `class` — `class` là từ khoá của C# và TypeScript, và đụng ràng buộc `[class]` của template Angular. Dùng `classId`, `className` hay một tên có tiền tố.

4. **Migration và script.**
   - `TrungTamDbContext` ở `Infrastructure`; migration ở `Persistence/Migrations/` của project đó; tên migration PascalCase tiếng Việt như Core ([`../database/migration-policy.md`](../database/migration-policy.md) §3).
   - **Migration đầu tiên chỉ ghi khoá quyền của cả module** — mọi khoá ở mục *Quyền* của các tệp menu, một lần, theo ngoại lệ của luật E6 ([`../database/migration-policy.md`](../database/migration-policy.md) §1, §4.1). Sau đó mỗi khối menu một migration cho bảng của nó.
   - Mỗi migration một script `database/scripts/modules/trung-tam/NNNN__trung-tam__<mô tả>.sql`, sinh bằng `--idempotent` ([`../database/script-runbook.md`](../database/script-runbook.md) §4), mở bằng khối tự chặn, kết bằng khối ghi lịch sử có checksum — khuôn của script module ví dụ.
   - **Migration sinh nối tiếp, một luồng.** Hai lượt song song cùng sinh migration cho `TrungTamDbContext` làm hỏng snapshot.
   - Không gộp migration cuối đợt: gộp cần `dotnet ef migrations remove`, lệnh agent bị cấm.
   - **Bỏ một menu đã có bảng đi bằng migration xuôi của module** — không `dotnet ef migrations remove`, không sửa migration đã sinh: bảng đã áp ở database dev, script của nó đã vào lịch sử script. Phòng học (bỏ ngày 2026-11-21): một migration mới xoá bảng `room`, script `0004` giữ nguyên. Cùng đường cho unique theo tên môn `ux_subject_tenant_name_active`, bỏ khi người dùng cho trùng tên môn cùng ngày.
   - **Tài nguyên `trung-tam.rooms`, khoá `trung-tam.rooms.*`, mục menu `trung-tam-rooms` và gán quyền vai trò của chúng gỡ cùng migration xoá bảng** — ngoại lệ hẹp của E6 người dùng chốt cùng ngày, [ADR-0168](0168-migration-cua-module-duoc-xoa-dong-cua-chinh-module-o-bon-bang-core-khi-go-man-da-bo-theo-id-co-dinh-kem-module-key-xoa-cung-chi-tren-nhanh-du-an.md): migration của module xoá dòng của chính module ở bốn bảng `core`, theo id cố định đã seed. Khoá rời nguồn khoá, mục rời nguồn seed; migration đầu và script `0001` giữ nguyên — cặp đối chiếu của luật B9 là tập ròng sau migration gỡ.
   - **Áp là việc của người dùng.** Từ khối đăng ký module trở đi, host từ chối khởi động trên database thiếu script của module. Máy dev: dựng lại database bằng `scripts/dev/dung-may-dev.sh`; hoặc áp từng tệp ([`../database/script-runbook.md`](../database/script-runbook.md) §3.4) rồi chạy `core seed-tenant-defaults` (§9 cùng tệp).

5. **Quyền và seed.**
   - Một `IPermissionCatalogSource` ở `Infrastructure`, giữ mọi khoá của các menu. Thao tác riêng `set-fee`, `mark-paid` giữ như spec — cùng khuôn gạch ngang với `core.user.assign-role`. Có `students.import` (Q-23). Khoá dịch theo khuôn của module ví dụ: `resource.trung-tam.<tài nguyên>` và `permission.<mã quyền>`.
   - Một `ITenantSeedSource` chỉ cấp **mục menu**. Mã mục lá `trung-tam-<tài nguyên>`, mã mục cha `trung-tam-<nhóm>` — gạch ngang, cùng khuôn mục menu của Core (`quan-tri-nguoi-dung`), khớp nhãn `menu.<mã>` ở spec màn 40–42 (sửa tại chỗ 2026-11-21 khi thi công M2); mục lá gắn khoá `read` của màn; `ModuleKey` là `trung-tam`. Mã mục không đổi sau khi đã dùng ([`../database/schema-core.md`](../database/schema-core.md) §6.1, luật 3).
   - Nhãn, icon, nhóm, thứ tự mục menu: spec màn của `design-expert`. Icon lấy từ bảng §5.2 của [`../Design/Icons.md`](../Design/Icons.md); thiếu thì thủ tục §6 cùng tệp — chạm Core.
   - **Không seed vai trò** — người dùng chốt câu 3.
   - Đổi nhãn, icon, nhóm sau lần seed đầu không tới đơn vị đã có: lệnh seed bỏ qua mã đã có. Trước bản cài thật đầu tiên, máy dev dựng lại database.

6. **API và card hợp đồng.**
   - Route `/api/v1/trung-tam/<tài nguyên>`, tài nguyên là khoá tiếng Anh số nhiều của quyền. Tiền tố dựng từ `ApiRoutes.V1` qua một hằng của module (luật A16). Mỗi action đúng một mức phân quyền (luật S11).
   - Card ở `docs/contracts/du-an/<tài nguyên>.md`, `kind: luat`, `scope: du-an`, kèm một `README.md` mục lục trong thư mục đó. Thư mục mang tên `du-an/` để mục lục Core của khu contracts không nhắc tên module nào.
   - `architect` ghi card từ phần bàn giao của `backend-expert`, trước khối FE của màn đó.
   - Xuất danh sách học sinh làm tài nguyên thứ hai có BE xuất: khối đó trích khung xuất chung theo quyết định 17 của ADR-0158 — chạm Core.

7. **FE.**
   - Thư mục `src/FE/src/app/modules/trung-tam/` với `trung-tam.routes.ts`; `app.routes.ts` thêm một tuyến lười `trung-tam`. `BUSINESS_MODULES` thành `['trung-tam']`, kèm bước canary tay ở [`../quy-uoc/fe-architecture.md`](../quy-uoc/fe-architecture.md) §4.4.
   - **Feature, tệp và đoạn URL tiếng Anh, theo khoá tài nguyên — người dùng chốt câu 2, khác đề xuất.** Các tuyến khớp spec màn [`../Design/Screens/40-trung-tam-danh-muc-goc.md`](../Design/Screens/40-trung-tam-danh-muc-goc.md), [`../Design/Screens/41-trung-tam-lop-hoc-ghi-danh.md`](../Design/Screens/41-trung-tam-lop-hoc-ghi-danh.md), [`../Design/Screens/42-trung-tam-diem-danh-hoc-phi-bao-cao.md`](../Design/Screens/42-trung-tam-diem-danh-hoc-phi-bao-cao.md): `/trung-tam/students`, `/trung-tam/teachers`, `/trung-tam/subjects`, `/trung-tam/classes`, `/trung-tam/enrollments`, `/trung-tam/attendance`, `/trung-tam/receivables`, `/trung-tam/reports`. Thư mục feature cùng tên đoạn URL.
   - **Đây là lệch có chủ đích** khỏi [`../quy-uoc/fe-routing-guard.md`](../quy-uoc/fe-routing-guard.md) §1.1 — đoạn URL tiếng Việt khớp thư mục feature — và khỏi cách đặt tên của màn Core. Tệp đó ghi module này là ngoại lệ có tên thứ hai, chỉ trên nhánh. Câu hỏi mở 3 của ADR-0155 đóng theo hướng *module thật cũng dùng định danh tiếng Anh*, chỉ cho nhánh này.
   - Service gọi HTTP theo [`../quy-uoc/fe-api-client.md`](../quy-uoc/fe-api-client.md) §4. Màn Học sinh dựng từ cấu trúc của module ví dụ theo quyết định 13 của ADR-0155: viết lại thân service, giữ trang, store, component.
   - Menu đến từ BE; không lớp con `MenuService`. Tuyến gác bằng `permissionGuard` với khoá `read` của màn.
   - Khoá dịch của module ở `src/FE/public/i18n-app/vi.json`; `app.config.ts` thêm `'/i18n-app/'` vào `sources` ([`../quy-uoc/fe-architecture.md`](../quy-uoc/fe-architecture.md) §1.1). `vi.json` là tệp chung: hai lượt FE song song không cùng sửa nó.
   - **Gỡ module ví dụ** theo §15.6 ngay sau khi màn Học sinh thật dựng xong: bước 1–3 và 5 — `frontend-expert`; bước 4 — `ba-analyst` (spec) và `design-expert` (spec màn); bước 4a — `backend-expert`, cùng khối migration đầu.

8. **Test và cổng — đợt này không dựng ArchTest hay cổng mới** ([ADR-0114](0114-bo-so-no-luat-ve-rules-viec-ton-sang-issues-review-khong-sinh-viec-stop-chan-review-mot-lan-go-nhanh-chua-co-src.md) quyết định 3: cổng dựng khi vi phạm thật lặp lại).
   - Đã tự phủ module: A3 qua namespace `CoreAndSkill.Modules.`; A6; A7; B8; phép kiểm danh mục quyền và nguồn seed lúc khởi động; S11 trên endpoint thật của host.
   - **Phải có trước khi chạy test tích hợp Core với module trong host:** `PostgresFixture` áp `database/scripts/modules/*/` sau `core/` — B19 của ADR-0102, vùng Core.
   - **Làm theo kích hoạt đã chốt:** H1 — các phép nghiệm thu chạy trên mọi schema thuộc chủ, vùng Core. Mọi bảng module có `tenant_id` (erd §1), nên không có danh sách miễn trừ.
   - **Review canh, chưa cổng:** B9, B22, E4, E5, E6, M3, A4, A5, phần còn lại của quyết định 4 ở ADR-0102.
   - Test của module ở `src/BE/Modules/TrungTam/Tests/`. Đợt này một project unit test cho luật Domain. Test tích hợp của module chờ: `PostgresFixture` và factory của host nằm trong `src/BE/Tests/CoreAndSkill.Core.IntegrationTests/Support/`, không ở `src/BE/Tests/Shared/` — đường dùng chung quyết ở lượt test.
   - Test tích hợp Core sẽ chạy với module trong host. Ca nào khẳng định đúng một tập khoá hay mục menu của Core sẽ đỏ — **chưa đo**.
   - Ca lưới giao diện (luật F56) cho màn module: không làm ở đợt này — người dùng chốt câu 4; người dùng thử tay. Chỗ đặt ca lưới của module, ngoài khối `core-paths`, quyết khi cần.

9. **Chừa chỗ cho giai đoạn ngân hàng — không thi công gì của giai đoạn đó.**
   - Các cột ở erd §4 có từ bản đầu. `payment.receivable_id` giữ NOT NULL: bỏ NOT NULL về sau là một migration không viết lại dữ liệu (Q-27).
   - **Mã tham chiếu — phần kiến trúc sư của Q-26: ngẫu nhiên, 8 ký tự** từ bảng chữ HOA và số bỏ ký tự dễ nhầm (`0`, `O`, `1`, `I`, `L`), sinh bằng bộ sinh số ngẫu nhiên mật mã. Cột giữ `varchar(30)` của spec. Đối chiếu không phân biệt hoa thường: viết HOA đầu vào rồi so.
   - **Duy nhất theo đơn vị, tính cả dòng đã xoá mềm:** `ux_receivable_tenant_reference_code`, không mệnh đề lọc — database tự ép *không cấp lại khi khoản bị xoá* (Q-26). Spec hôm nay ghi tên có hậu tố `_active`; tên này thay.
   - `external_txn_id`: duy nhất theo đơn vị khi có giá trị, như spec. Khoá đổi theo Q-30 ở giai đoạn ngân hàng; cột rỗng tới lúc đó nên đổi index rẻ.
   - Không đầu API ẩn danh, không sự kiện outbox (ADR-0166 quyết định 4), không project `Contracts`.
   - ADR của Q-28 sẽ phải quyết: đầu API ẩn danh và cách xác định đơn vị — chạm Core, gồm allowlist của luật A12; chữ ký; hạn mức; mã tham chiếu có phải duy nhất toàn hệ không. Nếu có: thêm index toàn hệ bằng một migration xuôi — mã ngẫu nhiên làm trùng giữa hai đơn vị gần như không xảy ra, và mã chưa đi ra ngân hàng nên gặp trùng thì đổi mã của một trong hai khoản trước lượt đó.

10. **Phần chạm Core của đợt ở lại nhánh dự án, không chuyển về `main` — người dùng chốt câu 1**, cùng tinh thần [ADR-0165](0165-nhanh-du-an-dat-navy-dong-nen-vua-lam-mac-dinh-bang-token-core-them-token-nhan-va-phan-loai-cho-tag-badge-avatar-the-so-lieu-khong-gop-ve-main.md): hàm và `UnitOfWork` của ADR-0166, B19, H1, trích khung xuất, dòng `BUSINESS_MODULES`, câu §2.1 của schema-core. `main` không đổi dòng nào. Trên nhánh, luật 1 của [ADR-0016](0016-phan-phoi-core-bang-clone.md) — dự án không sửa vùng Core — và [`../quy-uoc/repo-artifact.md`](../quy-uoc/repo-artifact.md) §15.4 tạm hoãn cho đúng các tệp đó.

## Phương án đã cân nhắc và vì sao loại

### Phương án A — Schema `trungtam`, đúng chữ *"một từ"*

**Được:** khớp chữ §2.1; không ghi lệch.

**Mất:** khác yêu cầu của người dùng; schema thôi là phép đổi cách viết của khoá `trung-tam` — thêm một dạng phải nhớ riêng; không cơ chế nào được lợi.

**Vì sao loại:** không chỉ ra được thứ gì hỏng với `trung_tam`.

### Phương án B — Bảng `class_group`

**Được:** không trùng từ khoá của ngôn ngữ lập trình.

**Mất:** cột `class_group_id` ở bốn bảng; ERD và các tệp menu của spec lệch. Không ORM nào vướng `class`.

**Vì sao loại:** trả giá cho một vấn đề không có; bẫy thật nằm ở định danh mã nguồn, đã chặn bằng ràng buộc ở quyết định 3.

### Phương án C — Khoá quyền theo khối menu, mỗi khối một migration seed

**Được:** khoá đi cùng màn của nó.

**Mất:** mỗi menu một lần sửa nguồn khoá, một migration seed. Nguồn seed menu nhắc khoá chưa có thì tiến trình không khởi động, nên menu cũng phải thêm từng mục theo khối.

**Vì sao loại:** tập khoá đã chốt đủ ở spec.

### Phương án D — Mã tham chiếu tuần tự qua `ICodeSequence`

**Được:** ngắn, dễ đọc qua điện thoại.

**Mất:** dựng một seam Core chưa thi công cho một module; mã đoán được, trong khi giai đoạn ngân hàng đưa nó qua một đầu API công khai.

**Vì sao loại:** đi trước ngưỡng §4.2 và yếu hơn ở đúng chỗ mã sẽ được dùng.

### Phương án E — Mã tham chiếu duy nhất toàn hệ ngay từ đầu

**Được:** giai đoạn ngân hàng tra đơn vị từ mã mà không cần migration.

**Mất:** trái luật M3 cho một nhu cầu chưa có ADR; Q-28 có thể chọn xác định đơn vị bằng cấu hình riêng.

**Vì sao loại:** đoán nhu cầu; đường thêm về sau đã nêu ở quyết định 9.

### Phương án F — `AddTrungTamModule()` ở `Infrastructure`, host gọi thêm một dòng cho `Endpoints`

**Được:** `Endpoints` không tham chiếu `Infrastructure`.

**Mất:** mỗi module hai dòng ở host — trái [`../quy-uoc/be-architecture.md`](../quy-uoc/be-architecture.md) §3.

**Vì sao loại:** trái luật host.

### Phương án G — Card hợp đồng của module đặt trong `spec/`

**Được:** mọi thứ của dự án trong một thư mục.

**Mất:** card là luật kỹ thuật, `spec/` giữ nghiệp vụ ([`../../.claude/CLAUDE.md`](../../.claude/CLAUDE.md) §2); [`../OWNERSHIP.md`](../OWNERSHIP.md) §7 đặt tham số danh sách ở card dưới khu contracts.

**Vì sao loại:** trộn hai khu.

### Phương án H — Giữ module ví dụ trên nhánh

**Được:** còn một màn mẫu để thử component.

**Mất:** bản dev có hai mục *Học sinh*; trái §15.6.

**Vì sao loại:** trái luật đang có, và màn Học sinh thật thay nó.

### Phương án I — Dựng ngay test tích hợp của module và ArchTest quét module

**Được:** cổng đầy đủ trước khi thử tay.

**Mất:** đợt dài thêm trước lượt thử tay; chạm Core (`src/BE/Tests/Shared/`, ArchTests); dựng cổng khi chưa có vi phạm.

**Vì sao loại:** trái ADR-0114 quyết định 3 và thứ tự người dùng chọn — thi công, thử tay, review, test.

## Hệ quả

### Tích cực

- Một khoá module đọc ra được mọi tên khác bằng một phép đổi cách viết.
- Host, `.slnx`, Dockerfile mỗi chỗ đổi một lần cho cả module.
- Tập khoá quyền, menu có đủ từ khối đầu; khối menu sau chỉ thêm bảng và màn.
- Giai đoạn ngân hàng không phải đổi cấu trúc bảng nào ngoài index và một ràng buộc NOT NULL.

### Tiêu cực

| Cái giá | Nghĩa là |
| --- | --- |
| **Core của nhánh lệch `main` vĩnh viễn ở các tệp của quyết định 10** | Lấy Core từ nhánh cho dự án khác là mang theo các tệp đó; gộp `main` vào nhánh có thể xung đột ở chúng. Luật 1 của ADR-0016 không áp trên nhánh cho các tệp đó |
| **FE của module lệch luật đặt tên đang có** | Màn Core tên tiếng Việt, màn module tên tiếng Anh; người mới đọc [`../quy-uoc/fe-routing-guard.md`](../quy-uoc/fe-routing-guard.md) §1.1 phải gặp được dòng ngoại lệ mới hiểu |
| **Ba cách viết một khoá** | Tìm mọi chỗ của module phải dò ba dạng |
| **Không ArchTest, cổng mới** | Vi phạm A4, A5, E4–E6, M3, B9, B22 trong module chỉ review bắt |
| **Khoá quyền có trước màn** | Suốt đợt, màn Vai trò hiện hàng cho những màn chưa dựng |
| **Migration nối tiếp** | Các khối BE của module không chạy song song được |
| **Host từ chối khởi động trên database cũ** | Từ khối đăng ký module, người dùng không chạy app được cho tới khi áp script hay dựng lại database dev |
| **Gỡ module ví dụ** | Database dev đã áp script của nó lệch lịch sử script với repo — dựng lại database |
| **Mã tham chiếu ngẫu nhiên** | Khó đọc qua điện thoại hơn mã tuần tự; đổi khuôn về sau chỉ áp cho mã mới |
| **Test tích hợp Core chạy cùng module** | Ca khẳng định tập khoá, menu của Core có thể đỏ — chưa đo |
| **Test tích hợp module chưa có** | Bộ lọc đơn vị, xoá mềm trên bảng module chỉ được kiểm tay ở đợt này |

### Rút lui nếu sai

| Phần | Cách lùi | Điểm hết rẻ |
| --- | --- | --- |
| Tên khoá, schema, bảng (1, 3) | Trước bản cài thật: sửa tên, sinh lại script, dựng lại database dev. Sau: `ALTER SCHEMA … RENAME` hay đổi tên bảng bằng migration xuôi, sửa `module_key` bằng một tệp bù | Bản cài thật đầu tiên |
| Migration, script (4) | Xuôi-chỉ: migration sửa lỗi ([`../database/migration-policy.md`](../database/migration-policy.md) §6) | — |
| Seed menu, vai trò (5) | Thêm mục, vai trò: `core seed-tenant-defaults` thêm phần thiếu cho mọi đơn vị. Sửa mục đã có: database dev dựng lại; bản cài thật cần một tệp bù | Bản cài thật đầu tiên |
| Tên FE (7) | Đổi tên thư mục, tệp trước commit | Commit đầu |
| Mã tham chiếu, index (9) | Khuôn mới cho mã mới; xoá rồi tạo lại index bằng migration xuôi | Mã đầu tiên đi ra ngân hàng |

### Dấu hiệu quyết định này bắt đầu sai

- Một lượt phải sửa Core để module chạy mà không qua ADR — ví dụ sửa interceptor cho entity module.
- Controller của module dùng kiểu của `Infrastructure`.
- Nghiệp vụ tách thành hai module → cần `Contracts`, và luật A4 thôi rỗng.
- Kế toán đọc mã tham chiếu qua điện thoại thường xuyên.

## Câu hỏi đã chốt

Kiến trúc sư hỏi năm câu ở bản đầu; người dùng trả lời ngày 2026-11-21.

| # | Câu hỏi | Đề xuất của kiến trúc sư | Người dùng chốt |
| --- | --- | --- | --- |
| 1 | Phần chạm Core của đợt làm ở đâu | Trên nhánh, commit Core tách riêng, sau chuyển về `main` | **Trên nhánh, và ở lại nhánh — không chuyển về `main`**, không đụng Core ở `main`. Quyết định 10 |
| 2 | FE của module thật đặt tên tiếng Việt như luật đang có, hay tiếng Anh như module ví dụ | Tiếng Việt | **Tiếng Anh**, theo khoá tài nguyên, URL khớp ba spec màn. Quyết định 7 |
| 3 | Seed vai trò *Giáo vụ*, *Kế toán* (README §6) | Không seed | **Không seed.** Quyết định 5 |
| 4 | Ca lưới giao diện (F56) cho màn module | Không làm ở đợt này | **Không làm ở đợt này.** Quyết định 8 |
| 5 | Sửa câu *"snake_case, một từ"* ở schema-core §2.1 | Sửa, cùng đợt chuyển về `main` | **Sửa ngay trên nhánh**, không nêu tên module, không đụng `main`. Quyết định 3 |

## Sáu câu hỏi trước khi chấp nhận

| # | Câu hỏi | Trả lời |
| --- | --- | --- |
| 1 | Vấn đề thật, đã đo chưa | **Đã đọc:** không có project module, cách Core nhận module (A3, fixture, khuôn mã quyền, lệnh cài với owner có gạch dưới) — các neo ở *Bối cảnh*. **Chưa đo:** test tích hợp Core có ca nào khẳng định tập khoá, menu; giới hạn ký tự nội dung chuyển khoản của nhà cung cấp (Q-30) |
| 2 | Phương án đơn giản hơn, vì sao không đủ | Đơn giản nhất là làm như module ví dụ — FE, dữ liệu trong bộ nhớ: không thay được sổ thu tiền. Trong cách làm module, các phương án A, C, F đơn giản hơn ở một chỗ và đắt hơn ở chỗ khác — mục trên |
| 3 | Chi phí vận hành thêm | Một schema, một thư mục script mà người vận hành áp sau Core; lệnh `core seed-tenant-defaults` mỗi lần thêm mục menu trên bản cài đã có. Không hạ tầng, không gói mới |
| 4 | Ai bảo trì | Module: dự án — `backend-expert`, `frontend-expert`. Phần chạm Core: vùng Core, `core-reviewer` soát. Card: `architect`. Spec màn, menu: `design-expert`. Áp script: người dùng |
| 5 | Rút lui thế nào | Bảng *Rút lui nếu sai*. Điểm hết rẻ: bản cài thật đầu tiên |
| 6 | Có buộc Core biết nghiệp vụ không | Không. Phần chạm Core — hàm `DbContext`, fixture, nghiệm thu, khung xuất — nhận module qua tham số hay thư mục; dòng `BUSINESS_MODULES` là ngoại lệ có tên của tệp đó. Rủi ro còn lại: thi công Core và module trên cùng nhánh dễ để lọt tên nghiệp vụ vào Core — luật A5 chưa có cổng, `core-reviewer` canh |

## Thi công và kiểm

Thứ tự phụ thuộc; mỗi phần chia thành khối 30–40 phút ở lượt giao việc.

| # | Phần | Ai | Phụ thuộc |
| --- | --- | --- | --- |
| 1 | ADR-0166 — hàm đăng ký `DbContext` module, `UnitOfWork` | `backend-expert` — Core của nhánh | — |
| 2 | B19 — fixture áp script module | `test-engineer` — Core | Trước khi chạy test tích hợp có module |
| 3 | Khung module, khoá quyền, nguồn seed, migration và script đầu; xoá script của module ví dụ | `backend-expert` | 1 |
| 4 | Các menu BE theo thứ tự README §4, mỗi menu một hay hai khối, migration nối tiếp; xuất học sinh kèm trích khung xuất (Core) | `backend-expert` | 3 |
| 5 | Card hợp đồng từng tài nguyên | `architect` | Khối BE của tài nguyên đó |
| 6 | ui-spec, spec màn, cây menu | `ba-analyst`, `design-expert` | Song song với 3, 4 |
| 7 | Khung FE, tệp dịch dự án, `BUSINESS_MODULES` | `frontend-expert` — Core của nhánh một dòng | — |
| 8 | Màn Học sinh từ module ví dụ, rồi gỡ module ví dụ | `frontend-expert` | 5, 6, 7 cho Học sinh |
| 9 | Các màn còn lại | `frontend-expert` | 5, 6 của màn đó |
| 10 | H1 — nghiệm thu mọi schema thuộc chủ | `backend-expert` — Core | Script bảng đầu tiên của module |
| 11 | Áp script, dựng lại database dev, thử tay | Người dùng | 3, 4 |
| 12 | `core-reviewer` BE, FE cho phần chạm Core | Phiên chính | 1, 2, 4, 7, 8, 10 |
| 13 | Unit test Domain của module; chạy test tích hợp Core có module, sửa ca khẳng định tập | `test-engineer` | 11 |

## Bảng chuyển tiếp — có thật hôm nay → sẽ thành

Neo đọc 2026-11-21.

| Có thật hôm nay | Sẽ thành |
| --- | --- |
| `src/BE/CoreAndSkill.slnx` không có thư mục module | Thư mục `/Modules/TrungTam/` với bốn project và project test |
| `src/BE/CoreAndSkill.Api/Program.cs`, chuỗi `// builder.Services.AddSkillModule(builder.Configuration);` | Một dòng `AddTrungTamModule` trước `AddCore` |
| `database/scripts/modules/` chỉ có thư mục `sample-catalog` | Chỉ có thư mục `trung-tam` |
| `src/FE/eslint.boundaries.cjs`, chuỗi `BUSINESS_MODULES: ['sample-catalog']` | `['trung-tam']` |
| `PostgresFixture.cs`, chuỗi `LocateDatabaseDirectory("scripts", "core")` | Áp thêm thư mục module, sau Core |
| Spec mang tên index `ux_receivable_tenant_reference_code_active` và câu *kiểu sinh, độ dài còn mở* của Q-26 | Theo quyết định 9 — phiên chính chuyển sang spec cùng kết quả Q-29 |

## ADR cũ — phần nào còn hiệu lực

Mọi quan hệ dưới đây chỉ đúng trên nhánh `projects/trung-tam-day-them/dev`; trên `main` các ADR đó giữ nguyên.

| ADR | Quan hệ | Còn hiệu lực |
| --- | --- | --- |
| [0016](0016-phan-phoi-core-bang-clone.md) | Tạm hoãn một phần | **Hoãn:** luật 1 cho các tệp Core của quyết định 10. **Còn:** mọi phần khác, kể cả phần hoãn của ADR-0165 giữ nguyên |
| [0155](0155-repo-core-chua-mot-module-mau-giao-dien-chi-fe-chi-ban-dev-du-lieu-trong-bo-nho-menu-them-bang-tep-lap-rap-chi-dev.md) | Sửa một phần | **Hết hiệu lực:** quyết định 2, vế *định danh tiếng Anh chỉ cho module ví dụ*; câu hỏi mở 3 đóng. **Còn:** mọi phần khác; câu hỏi mở 2 vế chỗ đặt ca lưới của module vẫn mở |

## Liên quan

- [ADR-0166](0166-dbcontext-cua-module-dang-ky-qua-ham-cong-khai-cua-core-infrastructure-dung-chung-cau-hinh-voi-coredbcontext-unitofwork-lay-chien-luoc-tu-coredbcontext.md) — đường `DbContext` của module vào `UnitOfWork`
- [ADR-0102](0102-module-o-src-be-modules-test-canh-module.md) — chỗ đặt module và test
- [ADR-0157](0157-database-core-va-module-da-tach-du-an-ha-nguon-them-module-theo-mot-muc-runbook-may-dev-mot-lenh-vao.md) — database module ở dự án hạ nguồn
- [ADR-0159](0159-quyen-theo-man-hinh-va-thao-tac-tren-danh-muc-co-san-trang-chi-tiet-vai-tro-thay-ma-tran-form-nguoi-dung-mang-vai-tro-van-hanh-toan-quyen-moi-don-vi.md) — quyền theo màn và thao tác
- [`../../spec/trung-tam-day-them/hoc-phi/business-rules.md`](../../spec/trung-tam-day-them/hoc-phi/business-rules.md) — cột tiền, mã tham chiếu, giao dịch
