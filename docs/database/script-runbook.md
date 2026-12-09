---
kind: luat
scope: core
verified: chua-doi-chieu
---

# Runbook script database — đường đi cụ thể từ model tới database

> 🚧 **ĐÃ CHỐT — ĐANG THI CÔNG** (đối chiếu 2026-09-17). `src/` và `database/scripts/` đã tồn tại
> thật, nhưng chỉ một phần cơ chế trong file này có code thật. Đối chiếu diễn ra theo **từng
> mục** — mục nào bảng dưới không nhắc tới thì vẫn đứng nguyên `📐 ĐÍCH ĐẾN — CHƯA THI CÔNG`.
>
> **File chủ về thao tác áp schema.** Nội dung schema: [`schema-core.md`](schema-core.md).
> Ai sở hữu migration nào: [`migration-policy.md`](migration-policy.md).

| Mục | Có thật hôm nay | Sẽ thành |
| --- | --- | --- |
| §1–§2 | `database/scripts/core/` đã có **nhiều hơn một** script, mọi tên đúng khuôn `NNNN__owner__mo-ta` (đối chiếu 2026-09-19). Danh sách không chép vào đây — nó đếm được bằng `ls database/scripts/core/` ([`../../.claude/CLAUDE.md`](../../.claude/CLAUDE.md) §6) | Script mới theo cùng khuôn mỗi lần Core đổi model; số thứ tự tăng, không sửa script đã chạy (§2) |
| §3.1 | Khối ghi `core.schema_script_history` có thật, cuối transaction — bảng tạo ở `../../database/scripts/core/0001__core__initial.sql:15-29`, khối ghi lịch sử là khối cuối cùng của file đó, ngay trước `COMMIT;`. Khối tự chặn ở đầu script mới có từ Core `0008` (đối chiếu 2026-10-06) — tệp nào mang: `grep -rl 'DO \$guard\$' database/scripts`; PASS khi mọi script Core từ `0008` và mọi script module có mặt. Bản đóng vai chủ schema `core` khớp nguyên văn khối mẫu ở `0008`, `0009` — chuỗi `EXECUTE format('SET LOCAL ROLE %I', chu_core);` (đối chiếu 2026-10-07). Test tích hợp áp mọi script bằng `postgres` trên database trống — `src/BE/Tests/Shared/PostgresFixture.cs`, chuỗi `SuperUser = "postgres"` —, nên schema `core` ở đó thuộc `postgres` và khối chỉ đóng vai chính tài khoản đã nối; phiên chính báo `ViVnCollationAndUnaccentTests` xanh 2026-10-07 | Áp `0008` bằng `postgres` trên database có schema `core` thuộc `coreandskill_owner`, rồi phép `[B2-chu-bang]` của tệp nghiệm thu (§3.3) vẫn đạt — **chưa ai chạy** |
| §3.2 | Checksum lưu ở cột `checksum_sha256` của khối ghi lịch sử cuối `0001__core__initial.sql` khớp đúng nội dung thật phía trước nó — lệnh mẫu ở §3.2/§3.5 đã sửa sang cắt theo byte (`grep -ab` + `head -c`) và tự kiểm lại khớp giá trị đó (2026-09-17), thay cho bản `awk` cũ (đọc CRLF sai byte, lệch cả mẫu regex với chú thích thật trong file). `.gitattributes` ép CRLF khi checkout — neo ở §3.2 (đối chiếu 2026-10-06) | Phép kiểm checksum của luật E26 (§2.1) |
| §3.3 — cụm có ICU và gói contrib | Script `0009__core__add-collation-vi-vn-and-unaccent.sql` tạo collation bằng `PROVIDER = icu` và chạy `CREATE EXTENSION IF NOT EXISTS unaccent SCHEMA public` (đối chiếu 2026-10-06, [ADR-0119](../adr/0119-cot-ten-dung-collation-icu-core-vi-vn-tim-khong-dau-qua-unaccent-is-deleted-co-default-false.md)). Trên Docker `postgres:18`, `0009` áp dưới vai `coreandskill_owner` và `unaccent` thuộc chủ đó — `src/BE/Tests/CoreAndSkill.Core.IntegrationTests/Persistence/OperationsScriptsDatabaseTests.cs`, chuỗi `Prerequisites_UnaccentIsCreatedUnderOwner_SetRoleYieldsOwnerOwnedObjects_PsqlSkipsBom`; phiên chính báo xanh 2026-11-11 | Áp `0009` trên một cụm ngoài container — **chưa ai áp**; quyền tạo extension của chủ trên cụm được quản lý chưa kiểm |
| §3.3 — lệnh cài database trống ([ADR-0136](../adr/0136-cai-database-trong-bang-mot-lenh-bash-cap-quyen-va-nghiem-thu-thanh-tep-sql-tu-choi-database-khong-trong.md)) | ✅ Có thật (đối chiếu 2026-11-11, đọc tệp): `database/cai-dat-db-moi.sh`, chuỗi `--compose) CHE_DO=compose`; `database/van-hanh/` có `cap-quyen.sql`, `nghiem-thu.sql`, `nghiem-thu-sau-bootstrap.sql`, `ham-chung.sh`. Chế độ thường chạy trong test nhóm `RequiresDocker` trên cụm trống, Docker `postgres:18`: `OperationsInstallScriptTests.cs` — chuỗi `Install_OnEmptyCluster_ExitsZero_AppCanLogIn` —, kèm ca từ chối, ca chạy lại, ca script module hỏng; `OperationsBootstrapAfterInstallTests.cs` chạy lệnh cài, rồi `core bootstrap` thật bằng `coreandskill_app`, rồi `nghiem-thu-sau-bootstrap.sql` — chuỗi `Bootstrap_AfterInstall_ByTheAppAccount_ExitsZero`; `OperationsScriptsDatabaseTests.cs` chạy riêng `cap-quyen.sql`, `nghiem-thu.sql`, kèm canary. Các lớp trên ở `src/BE/Tests/CoreAndSkill.Core.IntegrationTests/Persistence/`; phiên chính báo xanh 2026-11-11, máy Windows. `--compose` chạy trọn một vòng trên bản chép repo 2026-11-11 (phiên chính báo): khởi động `db`, script, quyền, nghiệm thu, build `api`, bootstrap, nghiệm thu sau bootstrap, `api` khởi động và nối được database | CI chạy các lớp test đó — **chưa chạy**. `--compose` không có test tự động (ADR-0136 quyết định 8); `docker compose up -d` đủ cả Caddy trên máy chủ có tên miền — **chưa ai chạy**. Mật khẩu hai role không nằm lại ở log máy chủ ([ADR-0137](../adr/0137-mat-khau-role-cua-lenh-cai-database-khong-toi-may-chu-o-dang-ro.md)): mã và test có từ 2026-11-11 — đoạn *Mật khẩu role phía máy chủ* ở §3.3; test đọc cả view `pg_stat_statements` — cùng tệp test, chuỗi `Install_OnClusterWithPgStatStatementsLoaded_LeavesNoRolePasswordAndNoCreateRoleStatementInTheView` (CI chưa chạy) |
| §3.3, §3.6, §6 | `core bootstrap` và service tạo đơn vị có code thật — nhánh `case "bootstrap":` của `RunCoreCommandAsync` và hàm `RunBootstrapAsync` trong `../../src/BE/Core/CoreAndSkill.Core.Web/Commands/CoreCommandRunner.cs` | Chạy tay trên một bản cài thật — **chưa**. Lệnh đã chạy trên PostgreSQL thật bằng `coreandskill_app` trong test `OperationsBootstrapAfterInstallTests` — tiến trình con của host API — và ở lần chạy `--compose` 2026-11-11: hàng *§3.3 — lệnh cài database trống* trên. Test không database gọi `RunBootstrapAsync`, xanh (`dotnet test`, 2026-09-25): `BootstrapReservedUserNameTests` (service tạo đơn vị giả) và `BootstrapSeedValidationTests` (runner và service thật trên `CoreDbContext` không database). Service tạo đơn vị có test riêng trên PostgreSQL thật — `TenantProvisioningDatabaseTests` (nhóm `RequiresDocker`) gọi thẳng service, xanh: `dotnet test` 2026-11-03 ở máy Windows, Docker `postgres:18`; CI chưa chạy với bản này. Hai khoá email ở bước 4 ([ADR-0091](../adr/0091-bootstrap-doi-hai-khoa-email-bat-buoc.md)) **đã khớp** (đối chiếu 2026-09-25): `src/BE/Core/CoreAndSkill.Core.Application/Configuration/CoreBootstrapOptions.cs` có `public string OperatorEmail` và `public string AdminEmail`, mỗi khoá mang `[EmailAddress(ErrorMessage =` và `[MaxLength(EmailMaxLength` (256, bằng cột `core.app_user.email`); `CoreCommandRunner.cs` in từng lỗi con kèm khoá cấu hình — chuỗi `(khoá {CoreBootstrapOptions.SectionName}:{configKey})`; `ITenantProvisioningService.cs` khai `string AdminEmail,` không giá trị mặc định. `BootstrapAccountConfigTests` xanh cùng ngày — Identity lấy từ đăng ký thật (`OfflineBootstrapHarness`), không database. `docker-compose.yml` có `CORE_BOOTSTRAP_OPERATOR_EMAIL` và `CORE_BOOTSTRAP_ADMIN_EMAIL`; `.env.example` có cả hai. Hai mã đơn vị trùng nhau ở bước 4 thì lệnh dừng — **đã khớp** (đối chiếu 2026-10-08): `CoreBootstrapOptions.cs` có `public IEnumerable<ValidationResult> Validate(`, so `SystemTenantCode.Trim().ToUpperInvariant()` với `FirstTenantCode.Trim().ToUpperInvariant()`; `TenantCodesEqualAfterNormalisation_ExitsOne_WritesNothing_NamesBothKeys` (`BootstrapAccountConfigTests`) và `TenantCodesEqualAfterNormalisation_FailsValidation_NamingBothKeys` (`CoreBootstrapOptionsTests`) xanh (`dotnet test`, 2026-10-08) |
| §6 — đường máy dev | `database/dev/tao-db-local.sql` (chuỗi `CREATE DATABASE coreandskill_dev OWNER coreandskill_owner`) và `src/BE/CoreAndSkill.Api/appsettings.Development.json` (chuỗi `Database=coreandskill_dev;Username=coreandskill_app;Password=coreandskill_app`) khớp nhau về database, tài khoản, mật khẩu (đối chiếu 2026-09-28) | `scripts/dev/ap-db-dev.sh` viết lại theo ADR-0136 quyết định 7 — chuỗi `DATABASE DEV CHƯA CÓ` —, mới qua `bash -n`: chạy trọn trên một máy sạch — **chưa ai chạy**. Phần nó gọi có test: lệnh cài chạy sau `tao-db-local.sql` — `src/BE/Tests/CoreAndSkill.Core.IntegrationTests/Persistence/OperationsInstallScriptTests.cs`, chuỗi `Install_AfterTheDevCreateScript_ExitsZero_WithoutPasswords_AndKeepsThePublicDevPassword`. Máy giữ hai tệp khớp nhau: lớp ArchTest của S23 vế (b) — dòng S23 ở [`../RULES-BE.md`](../RULES-BE.md); lớp gitleaks ở [`../RULES-BE.md`](../RULES-BE.md) S23 không đọc tệp `.sql` |
| §6 — chữ tiếng Việt ở console Windows | 🚧 Code đang về, lượt `backend-expert` chưa qua review: `src/BE/Core/CoreAndSkill.Core.Web/DependencyInjection/CoreConsoleEncoding.cs`, chuỗi `if (!OperatingSystem.IsWindows() \|\| Console.IsOutputRedirected)`, gọi từ `CoreServiceCollectionExtensions.cs` cùng thư mục (đối chiếu 2026-10-06) | Qua review Core; chạy thử lệnh `core bootstrap` trong PowerShell 5.1 — **chưa ai chạy** |
| §4 | Khuôn `--idempotent` (`DO $EF$ … IF NOT EXISTS (… __ef_migrations_history …)`) đã dùng thật để sinh `0001__core__initial.sql` | — |
| §5.1–§5.2 | `ISchemaVerifier`/`SchemaVerifier` có code thật, khớp mẫu (`../../src/BE/Core/CoreAndSkill.Core.Infrastructure/Persistence/SchemaVerifier.cs`). Phép kiểm lúc khởi động là `DatabaseSchemaStartupCheck` (`../../src/BE/Core/CoreAndSkill.Core.Web/DependencyInjection/DatabaseSchemaStartupCheck.cs`), gọi từ `VerifyDatabaseSchemaAsync` trong `CoreApplicationBuilderExtensions.cs` cùng thư mục; hai khoá `Core:SchemaCheck:*` khớp `CoreSchemaCheckOptions` (đối chiếu 2026-09-25). Lớp không database của luật E8 xanh — hàng E8 ở [`../RULES.md`](../RULES.md) §4 | Nhánh `SchemaVerifier` trên PostgreSQL thật thiếu migration **chưa có test** — ô *Ép bằng gì* của dòng E8 ở [`../RULES-BE.md`](../RULES-BE.md) |
| §8 | `core reset-operator-password` có code thật — hàm `RunResetOperatorPasswordAsync` trong `CoreCommandRunner.cs`; kết quả hỏng thì `Environment.ExitCode = 1` sau `ReportFailureAsync(`. Service dừng ở lệnh ghi hỏng: `PasswordResetWriteFailureTests` xanh (2026-09-25), gọi thẳng service. Nhánh dừng của runner chỉ kiểm hai khoá có giá trị, không kiểm mật khẩu có mới — chuỗi `string.IsNullOrWhiteSpace(options.OperatorPassword)` (đối chiếu 2026-09-29) | Chưa chạy tay; lệnh qua runner chưa có test |
| §9 | `core seed-tenant-defaults` có code và test (đối chiếu 2026-11-17) — neo ở nhãn đầu §9 | Chạy tay trên một bản cài thật sau khi lắp module — **chưa ai chạy**; CI chạy các test đó — **chưa chạy** |
| §10 | `core outbox-replay` có code thật (đối chiếu 2026-09-30): nhánh `case "outbox-replay":` trong `src/BE/Core/CoreAndSkill.Core.Web/Commands/CoreCommandRunner.cs`; service `src/BE/Core/CoreAndSkill.Core.Infrastructure/Outbox/OutboxReplayService.cs` — `.Where(o => o.Status == OutboxStatus.Dead)` cho `--all-dead`, `message.Replay(` từ chối dòng không `dead`, `RecordAudit(message);` mỗi dòng. Lớp không database của luật E23 xanh (`dotnet test`, 2026-09-30) | Chạy tay trên PostgreSQL thật — **chưa ai chạy**; lớp PostgreSQL của E23 xanh ở máy, CI chưa chạy — hàng E23 ở [`../RULES-BE.md`](../RULES-BE.md) §4 |
| §1, §11 | Repo Core không mang tệp bù dữ liệu nào ([ADR-0156](../adr/0156-repo-core-chi-giu-script-dung-database-core-go-tep-bu-du-lieu-database-tu-seed-cu-dung-lai.md)): thư mục `database/bu-du-lieu/` không có trên đĩa (đọc 2026-11-17). Database Core cài mới mang sẵn tên icon ổn định, không cần tệp bù — `src/BE/Tests/CoreAndSkill.Core.IntegrationTests/Tenants/SystemTenantMenuDatabaseTests.cs`, chuỗi `FreshSystemTenant_CarriesCurrentStableIconNames_WithoutAnyBackfill`; phiên chính báo xanh 2026-11-17 | Tệp bù đầu tiên, số từ `0006`, khi một quyết định đòi bù dữ liệu cho bản cài đã có — theo §11 |

---

## 0. Quyết định nền — áp schema CHẠY TAY

> **Không có `Database.Migrate()` ở bất kỳ đâu trong code sản phẩm. Không auto-migrate lúc khởi
> động. Schema áp bằng script `.sql` do con người chạy.**
>
> Phía code: luật **E9** ([`../RULES.md`](../RULES.md)).

Ràng buộc này được cưỡng chế bằng máy, không bằng câu văn: khối `permissions.deny` trong cấu
hình harness chặn thẳng `dotnet ef database update`, `dotnet ef database drop`,
`dotnet ef migrations remove`. Agent không chạm database, kể cả khi được nhờ.

📖 Quyết định gốc và các phương án đã loại:
[`../adr/0009-ap-schema-chay-tay.md`](../adr/0009-ap-schema-chay-tay.md).

> 🛑 **Không auto-migrate ở BẤT KỲ môi trường nào — kể cả máy dev.** Nguyên tắc: đường đưa thay đổi vào database phải **giống nhau ở mọi môi trường**; chỉ khác ở
> người bấm nút.

Lệnh cài database trống ở đầu §3.3 vẫn là chạy tay ([ADR-0136](../adr/0136-cai-database-trong-bang-mot-lenh-bash-cap-quyen-va-nghiem-thu-thanh-tep-sql-tu-choi-database-khong-trong.md)):
con người gọi nó, nó áp đúng các tệp `.sql` của `database/scripts/`, và nó từ chối database không trống. Database có dữ
liệu đi §3.4, từng tệp một.

File này trả lời năm câu, mỗi câu một mục, cụ thể tới mức chép ra chạy được.

> 📖 Lý do, bẫy, ví dụ mở rộng: [`script-runbook.md`](../wiki-core/be/ly-do/script-runbook.md) §0

---

## 1. Câu 1 — Script nằm ở đâu

**Một đường dẫn cố định, tính từ gốc repo: `<gốc repo>/database/scripts/`.**

```text
database/
  scripts/
    core/                          ← Core sở hữu, schema `core`
      0001__core__initial.sql
      0099__core__vi-du.sql        ← tên minh hoạ; danh sách thật: ls database/scripts/core/
    modules/
      banhang/                     ← Module `banhang` sở hữu, schema `banhang`
        0001__banhang__initial.sql
    README.md                      ← trỏ về chính file này, không chép nội dung
  bu-du-lieu/                      ← bù dữ liệu cho bản cài ĐÃ bootstrap — §11; hôm nay không có tệp nào
  dev/
    tao-db-local.sql               ← CHỈ máy dev: tạo hai role và database cục bộ — §6
```

| Thư mục | Ai được thêm file vào | Chạy khi nào |
| --- | --- | --- |
| `core/` | Chỉ người đang sửa `Core.Infrastructure` | **Trước** mọi script module |
| `modules/<x>/` | Chỉ người đang sửa `Modules.<X>.Infrastructure` | Sau `core/` |
| `bu-du-lieu/` | Lượt thi công một quyết định đòi bù dữ liệu cho bản cài đã có. Hôm nay không có tệp nào; số mới từ `0006` — [ADR-0156](../adr/0156-repo-core-chi-giu-script-dung-database-core-go-tep-bu-du-lieu-database-tu-seed-cu-dung-lai.md) | Tay, từng tệp, **chỉ** trên bản cài đã bootstrap trước lượt đó, theo điều kiện ở mục con của tệp — §11. Tệp đảo chỉ chạy khi hoàn lô của nó |

**Dữ liệu không đi trong script schema.** Danh mục quyền là ngoại lệ: nó đi trong migration, tức nằm ngay trong script
schema ([`migration-policy.md`](migration-policy.md) §4.1). Dữ liệu của một đơn vị — vai trò mặc
định, ánh xạ vai trò → quyền, menu — do service tạo đơn vị ghi, gọi từ lệnh bootstrap (§3.3) hoặc
từ khu quản trị hệ thống ([`../adr/0023-dich-vu-tao-don-vi-dung-chung.md`](../adr/0023-dich-vu-tao-don-vi-dung-chung.md)).
Service chỉ ghi lúc tạo đơn vị, nên mục seed mới không tự tới đơn vị đã có; `bu-du-lieu/` bù đúng chỗ đó, và chỉ khi
một quyết định đòi.

> 🛑 **Hai thư mục trên chỉ chứa script schema đánh số.** Vòng lặp ở §3.3 chạy glob `*.sql` **không có allowlist**.

`database/dev/` nằm **ngoài** `database/scripts/`, nên không vòng lặp nào của §3.3 hay §3.4 nhặt nó; không bảng lịch sử nào ghi nó. Nó không mang dòng dữ liệu nào — chỉ tạo role và database, mật khẩu công khai ([`../adr/0110-db-cuc-bo-moi-dev-gia-tri-dev-cong-khai-trong-git-hoan-db-chung.md`](../adr/0110-db-cuc-bo-moi-dev-gia-tri-dev-cong-khai-trong-git-hoan-db-chung.md)). **Không chạy tệp trong đó ở đâu ngoài máy dev.**

> 📖 Lý do, bẫy, ví dụ mở rộng: [`script-runbook.md`](../wiki-core/be/ly-do/script-runbook.md) §1

### 1.1 Dự án hạ nguồn — database Core giữ nguyên, module thêm bên cạnh

**Database của module ở dự án hạ nguồn — định nghĩa gốc** ([ADR-0157](../adr/0157-database-core-va-module-da-tach-du-an-ha-nguon-them-module-theo-mot-muc-runbook-may-dev-mot-lenh-vao.md)). Chưa module BE nào đi đường này — `src/BE/Modules/` chưa có trên đĩa (đọc 2026-11-17).

| # | Dự án làm | Theo |
| --- | --- | --- |
| 1 | **Không** sửa `database/scripts/core/`, `database/cai-dat-db-moi.sh`, `database/van-hanh/` — vùng Core | [`../quy-uoc/repo-artifact.md`](../quy-uoc/repo-artifact.md) §15.5 |
| 2 | Module có schema riêng, `DbContext` riêng, migration riêng | [`../kien-truc-core-module.md`](../kien-truc-core-module.md) §5, §7 · [`migration-policy.md`](migration-policy.md) §1 |
| 3 | Sinh script vào `database/scripts/modules/<x>/`, tên `NNNN__<x>__…`, số đếm riêng từ `0001`; mở bằng khối tự chặn, kết bằng khối ghi lịch sử với `owner` là khoá module | §2, §3.1, §4 |
| 4 | Khoá quyền của module: migration của chính module ghi thêm vào `core.permission`, `core.permission_resource`. Vai trò, ánh xạ, menu mặc định: nguồn seed `ITenantSeedSource` | [`migration-policy.md`](migration-policy.md) §1, ngoại lệ của E6 · [`../kien-truc-core-module.md`](../kien-truc-core-module.md) §7 |
| 5 | Áp, cấp quyền: **không sửa lệnh nào**. Lệnh cài và lệnh máy dev áp Core rồi module; tệp cấp quyền phủ mọi schema thuộc chủ | ✅ CÓ THẬT (đối chiếu 2026-11-17, đọc tệp): `database/van-hanh/ham-chung.sh`, chuỗi `database/scripts/core/*.sql database/scripts/modules/*/*.sql`; `database/van-hanh/cap-quyen.sql`, chuỗi `pg_get_userbyid(n.nspowner) = chu_ung_dung`; test `src/BE/Tests/CoreAndSkill.Core.IntegrationTests/Persistence/OperationsInstallScriptTests.cs`, chuỗi `Install_WithAValidModuleScript_AppliesItAfterCore_GrantsDmlOnItsTable_AndKeepsHistoryEqualToFiles` |
| 6 | Cổng đối chiếu khoá quyền và script của module: module tự mang — B7 của Core chỉ quét `core/` | B9, B10 ở [`../RULES-BE.md`](../RULES-BE.md) |
| 7 | Đổi tên database dev, và tên hai role, cho riêng dự án — lúc dựng, một lần | [`../quy-uoc/repo-artifact.md`](../quy-uoc/repo-artifact.md) §15.6 |
| 8 | Lắp module vào bản cài **đã có đơn vị**: áp script của module (§3.4), cấp quyền (§3.6), rồi `core seed-tenant-defaults` | §9 |

Hàng 7, 8 có code từ 2026-11-17 ([ADR-0157](../adr/0157-database-core-va-module-da-tach-du-an-ha-nguon-them-module-theo-mot-muc-runbook-may-dev-mot-lenh-vao.md) quyết định 11–23): tên hai role qua biến — §3.3, đoạn *Tên hai role*; lệnh seed lại — §9, nhãn đầu mục.

**Hai chỗ hở ADR-0157 quyết định 3 nêu** — mỗi chỗ mở ở lượt kích hoạt của nó:

- **Nghiệm thu trên schema module** — đã kích hoạt ở script module đầu tiên. ✅ Có thật (`dotnet test` cả bộ IntegrationTests, gồm `RequiresDocker`, xanh 2026-11-22; CI chưa chạy): bốn phép `[S11-2-cot-audit]`, `[S11-3-unique-loc-is-deleted]`, `[S11-5-tenant-id]`, `[S11-6-unique-gom-tenant-id]` chạy trên mọi schema thuộc role chủ, tệp không ghi tên module; module miễn phép (3) cho một index bằng dấu trên chính index. Luật và hiện trạng mã: [`schema-core.md`](schema-core.md) §11. Phép `[B2-chu-bang]` vẫn chỉ kiểm bảng schema `core`.
- **Tệp bù dữ liệu của module chưa có chỗ ở vùng dự án** — `database/bu-du-lieu/` thuộc vùng Core (§11). Vai trò, ánh xạ, menu của module tới đơn vị cũ qua §9, không qua tệp bù. Kích hoạt: tệp bù đầu tiên của một module.

---

## 2. Câu 2 — Đặt tên thế nào

```text
NNNN__<owner>__<mo-ta-ngan-khong-dau>.sql
```

| Phần | Luật | Ví dụ |
| --- | --- | --- |
| `NNNN` | Bốn chữ số, có số 0 đứng đầu, **cấp theo từng owner** | `0007` |
| `owner` | `core` hoặc khoá module, chữ thường | `core`, `banhang` |
| Mô tả | kebab-case, **không dấu**, ngắn nhưng đủ đoán nội dung | `add-notification` |
| Ngăn cách | **Hai** dấu gạch dưới giữa các phần | `__` |

Ví dụ hợp lệ: `0001__core__initial.sql`, `0008__core__rename-menu-name-to-label-key.sql`,
`0003__banhang__add-index-don-hang-ngay-tao.sql`.

> 📖 Lý do, bẫy, ví dụ mở rộng: [`script-runbook.md`](../wiki-core/be/ly-do/script-runbook.md) §2

### 2.1 Hai người cùng thêm script — cách xử lý

Hai nhánh cùng tạo `0007__core__…` là chuyện sẽ xảy ra. Luật:

> **Số thứ tự được chốt lúc MERGE, không phải lúc tạo nhánh. Ai merge sau thì đổi tên file của
> mình.**

Đổi tên là an toàn **khi và chỉ khi** script đó chưa được áp lên bất kỳ database dùng chung nào; quy trình cấm chạy script từ một nhánh chưa vào `main` lên database dùng chung.

> 🛑 **Không bao giờ đổi tên một script đã có dòng trong `core.schema_script_history` của bất kỳ
> database nào.** Nếu buộc phải đổi: `UPDATE core.schema_script_history SET script_name = …`
> trên **mọi** database, cùng lượt.

**Cổng kiểm trùng số** — luật **E26** ([`../RULES-BE.md`](../RULES-BE.md) §4), 📐: ArchTest cạnh
`PermissionScriptParityTests` kiểm trùng số, khối ghi lịch sử (§3.1) và checksum (§3.2) của mọi script, viết sau
dòng `.gitattributes` ở §3.2. Cho tới khi có, lệnh tra tay:

```bash
for dir in database/scripts/core database/scripts/modules/*; do
  dup=$(ls "$dir" 2>/dev/null | grep -oE '^[0-9]{4}' | sort | uniq -d)
  if [ -n "$dup" ]; then echo "TRÙNG SỐ trong $dir: $dup"; exit 1; fi
done
```

PASS: không in gì, thoát 0.

> 📖 Lý do, bẫy, ví dụ mở rộng: [`script-runbook.md`](../wiki-core/be/ly-do/script-runbook.md) §2.1

---

## 3. Câu 3 — Chạy theo thứ tự nào, và biết mình đang ở đâu

### 3.1 Bảng lịch sử áp dụng

`core.schema_script_history` — định nghĩa cột đầy đủ ở [`schema-core.md`](schema-core.md) §9.1.
Nó trả lời câu *"database này đã chạy những script nào"* cho **con người**; đừng nhầm với `core.__ef_migrations_history` — hai bảng, hai câu hỏi, không suy ra nhau được.

Mỗi script kết thúc bằng đúng khối này — **chép nguyên văn, kể cả hai dòng comment**, rồi chỉ đổi
tên file và giá trị checksum:

```sql
-- Ghi nhận đã áp — docs/database/script-runbook.md §3.1. Checksum tính trên nội dung file NGAY
-- TRƯỚC khối này (§3.2: grep -abm1 '^-- Ghi nhận đã áp' rồi head -c "$offset" | sha256sum).
INSERT INTO core.schema_script_history (script_name, checksum_sha256, owner, applied_by, note)
VALUES ('0099__core__vi-du.sql',
        'a3f1…',
        'core',
        current_user,
        NULL)
ON CONFLICT (script_name) DO NOTHING;
```

Khối trên là **thứ duy nhất được copy** khi viết script mới. Đừng copy từ script liền trước: khuôn
này chỉ có một bản, ở đây.

**`ON CONFLICT DO NOTHING` là bắt buộc.** **Nằm trong cùng transaction cũng bắt buộc** — đặt ở CUỐI
file, trước `COMMIT;`, trong cùng transaction với phần thay đổi schema.

**Hai dòng comment là một phần của khối, không phải trang trí.** Dòng đầu phải bắt đầu bằng đúng
chuỗi `-- Ghi nhận đã áp` — đó là **điểm cắt** mà lệnh §3.2 tìm để biết hash tới đâu. Cả khối nằm
**sau** điểm cắt đó, nên chữ trong nó không ảnh hưởng giá trị checksum; đổi chữ ở đầu dòng thứ nhất
thì có.

**Khối tự chặn ở đầu script mới.** Script schema mới — Core từ `0008`, mọi script module — mở đầu bằng
khối dưới, đặt **ngay sau** `START TRANSACTION;`, trước mọi lệnh tạo đối tượng (người dùng chốt 2026-10-06;
vế tài khoản đổi 2026-10-07 — [nhật ký quyết định](../adr/nhat-ky-quyet-dinh.md)). Nối nhầm database, hay
nối bằng tài khoản không đóng được vai chủ schema `core`, thì script dừng trước khi tạo gì, và transaction không
để lại dấu vết. Chép nguyên văn, không sửa chữ nào — khuôn này cũng chỉ có một bản, ở đây:

```sql
-- Tu chan — docs/database/script-runbook.md §3.1. Sai database thi DUNG truoc moi lenh. Chay bang tai khoan
-- nao cung duoc (postgres, coreandskill_owner...) mien la dong duoc vai chu schema core: khoi nay tu
-- SET LOCAL ROLE sang chu schema core cho het transaction, nen doi tuong tao ra van thuoc chu schema core.
DO $guard$
DECLARE
  chu_core text;
BEGIN
  IF to_regclass('core.schema_script_history') IS NULL THEN
    RAISE EXCEPTION 'Database % khong co core.schema_script_history - sai database, DUNG', current_database();
  END IF;
  SELECT pg_get_userbyid(nspowner) INTO chu_core FROM pg_namespace WHERE nspname = 'core';
  IF NOT pg_has_role(current_user, chu_core, 'MEMBER') THEN
    RAISE EXCEPTION 'Tai khoan % khong dong duoc vai % (chu schema core) - DUNG', current_user, chu_core;
  END IF;
  EXECUTE format('SET LOCAL ROLE %I', chu_core);
END $guard$;
```

Khối nằm **trước** điểm cắt nên thuộc phần được băm (§3.2). Bảy script `0001`–`0007` không mang khối — thêm
vào là đổi checksum đã ghi trên database. Câu kiểm tay *đang ở đâu, là ai* ở §3.3 bước 2 vẫn chạy trước mọi
script: khối này chặn sau khi đã nối, câu kiểm tay chặn trước. Không cổng nào kiểm khối này — E26 chỉ kiểm khối
ghi lịch sử; lớp bắt là review.

**Tài khoản chạy script — định nghĩa gốc.** Mọi chỗ khác trong tệp này nói *chạy bằng `coreandskill_owner`* cho
một script schema thì đọc theo hai hàng dưới.

| Script | Chạy được bằng | Vì sao |
| --- | --- | --- |
| Mang khối tự chặn — Core từ `0008`, mọi script module | `coreandskill_owner`, hoặc tài khoản đóng được vai đó: superuser như `postgres` — kể cả kết nối `postgres` trên DBeaver —, hay role là thành viên của `coreandskill_owner` | Khối tự `SET LOCAL ROLE` sang chủ schema `core` tới hết transaction, nên đối tượng script tạo ra vẫn thuộc chủ đó và khối cấp quyền §3.6 chạy bằng chủ vẫn được. `coreandskill_app` không đóng được vai đó — script dừng với `khong dong duoc vai … (chu schema core)` |
| Không mang khối — Core `0001`–`0007` | **Chỉ** `coreandskill_owner` — nối thẳng bằng nó, hoặc tài khoản quản trị cụm đã đổi vai sang nó trên cùng phiên (đoạn *Đổi vai trên cùng phiên* dưới) | Script không tự đổi vai: chạy bằng `postgres` mà không đổi vai thì schema `core` và mọi bảng thuộc `postgres` (lý do: đoạn *kiểm chủ bảng* ở [`script-runbook.md`](../wiki-core/be/ly-do/script-runbook.md) §3.3). Database trống luôn chạy bảy script này, nên §3.3 bước 2 chạy dưới vai `coreandskill_owner` |

Hệ quả của hàng đầu:

- `applied_by` ở khối ghi lịch sử là `current_user` **sau** `SET LOCAL ROLE`, tức chủ schema `core` — không phải tài
  khoản đã nối. Với script mang khối, lịch sử không còn ghi ai thật sự bấm chạy.
- Khối đọc chủ từ chính schema `core` đang có, không so với tên `coreandskill_owner`. Schema `core` đã lỡ thuộc
  `postgres` — `0001`–`0007` chạy bằng `postgres` — thì khối cho qua và đối tượng mới cũng thuộc `postgres`; chỉ
  phép `[B2-chu-bang]` ở bảng nghiệm thu §3.3 bắt được.
- `SET LOCAL` hết hiệu lực ở `COMMIT`: lệnh chạy sau script trên cùng kết nối lại mang tài khoản đã nối.

**Đổi vai trên cùng phiên.** Tài khoản quản trị cụm nối vào database ứng dụng rồi chạy `SET ROLE coreandskill_owner` thì
`current_user` là chủ **tới hết phiên**, không riêng một transaction. Mọi script chạy sau đó, cả `0001`–`0007`, tạo đối tượng thuộc
chủ; tệp ở `database/van-hanh/` cũng chạy được; và không cần mật khẩu của chủ. Lệnh cài database trống chạy theo cách này
([ADR-0136](../adr/0136-cai-database-trong-bang-mot-lenh-bash-cap-quyen-va-nghiem-thu-thanh-tep-sql-tu-choi-database-khong-trong.md)
quyết định 4). Với `psql`, đặt `-c` trước `-f` — hai tham số chạy theo thứ tự trên một phiên:

```bash
psql -X -v ON_ERROR_STOP=1 -h "$PGHOST" -U "$PGADMIN" -d "$PGDATABASE" -c 'SET ROLE coreandskill_owner' -f <tệp>
```

Tài khoản chỉ đổi được vai khi là superuser hay thành viên của `coreandskill_owner`; không thì `SET ROLE` báo lỗi quyền và `psql`
dừng trước tệp. Đo 2026-11-11 trên Docker `postgres:18`: áp mọi script Core theo cách này thì mọi bảng, sequence, collation và chính
schema `core` thuộc `coreandskill_owner` —
`src/BE/Tests/CoreAndSkill.Core.IntegrationTests/Persistence/OperationsScriptsDatabaseTests.cs`, chuỗi
`Prerequisites_UnaccentIsCreatedUnderOwner_SetRoleYieldsOwnerOwnedObjects_PsqlSkipsBom`. Công cụ đồ hoạ: chạy câu `SET ROLE`
trong cửa sổ SQL trước khi chạy tệp — **chưa ai kiểm** công cụ nào giữ vai qua *Execute script*.

> 📖 Lý do, bẫy, ví dụ mở rộng: [`script-runbook.md`](../wiki-core/be/ly-do/script-runbook.md) §3.1

### 3.2 Tính `checksum_sha256`

**Checksum là của phần nội dung script TRƯỚC khối ghi lịch sử ở §3.1 — không bao giờ là hash của
file đã có khối đó.** Lệnh dưới luôn cắt bỏ khối `INSERT` (nếu đã có) trước khi hash, cắt theo
**byte** chứ không qua xử lý dòng của `awk`/`sed` — cắt theo dòng làm một số công cụ tự bỏ `\r`
lúc đọc, ra hash khác byte thật của file có CRLF. Dùng đúng ở cả hai thời điểm: lúc soạn thảo
(file chưa có khối) lẫn lúc đối soát lại sau này ở §3.5 (3) (file đã commit, đã có khối).

```bash
file=database/scripts/core/0099__core__vi-du.sql
offset=$(grep -abm1 '^-- Ghi nhận đã áp' "$file" | cut -d: -f1)
head -c "$offset" "$file" | sha256sum
```

Chạy trên Git Bash. Đã tự kiểm lại đúng cách này trên `0001__core__initial.sql` (2026-09-17): ra
đúng `2be447a3aa4d1c1b4add8716d9b0a2ed2f71fc88237de82f369cdf20133123e7`, khớp từng ký tự với giá
trị đã dán ở cột `checksum_sha256` của khối ghi lịch sử cuối file đó.

> 🛑 **Trỏ vào khối ghi lịch sử, không trỏ vào số dòng** — mỗi script có đúng **một** khối (§3.1).

Dán giá trị vào khối `INSERT` **trước khi** commit script.

> 🛑 **Mọi lần GHI lại một script đã áp đều có thể làm lệch checksum — kể cả khi chỉ sửa comment.**
> Script trong `database/scripts/` là UTF-8 **có BOM, xuống dòng CRLF** (khuôn `dotnet ef migrations
> script` sinh ra trên Windows). Nhiều công cụ ghi đè âm thầm chuẩn hoá: `sed -i` và một số trình
> soạn thảo đổi CRLF → LF cho **cả file**, làm mọi byte sau đó dịch chỗ và hash đổi hẳn. Đã đo thật
> trên `0001__core__initial.sql` (2026-09-19): sửa bằng công cụ giữ nguyên BOM/CRLF thì offset vẫn
> `21496` và hash vẫn `2be447a3aa4d…`; sửa bằng `sed -i` thì offset tụt còn `20964` và hash thành
> `f932765b221e…` — một script đã áp lên database thật lập tức bị câu kiểm §3.5 (3) báo `LECH`.
>
> **Vì vậy:** sửa script bằng công cụ **giữ nguyên BOM và CRLF**, và **sau mỗi lần ghi, chạy lại
> lệnh §3.2 trên chính file đó** rồi so với giá trị đang lưu trong khối `INSERT` của nó. Hash đổi ⇒
> **hoàn tác ngay**, đừng cập nhật giá trị lưu — giá trị lưu là thứ database đã ghi nhận, sửa nó chỉ
> xoá dấu vết chứ không sửa được gì.
>
> Nhắc lại cho rõ, vì hay bị suy luận nhầm theo chiều ngược: nội dung **khối ghi lịch sử ở §3.1** nằm
> **sau** điểm cắt, nên sửa chữ trong khối đó **không** đổi checksum. Thứ làm đổi checksum là công cụ
> ghi, không phải chỗ sửa.

**`.gitattributes` gốc repo giữ CRLF trên mọi máy.** Dòng `database/scripts/**/*.sql text eol=crlf` ép
xuống dòng CRLF khi checkout trên mọi hệ điều hành (người dùng chốt 2026-10-06, Q06 —
[nhật ký quyết định](../adr/nhat-ky-quyet-dinh.md)). Kho git lưu script ở LF; thiếu dòng đó thì clone trên
Linux — máy chủ bản cài, CI — ra LF, và lệnh trên ra hash khác giá trị đã lưu ở mọi script. Gỡ dòng đó,
hay thêm một dòng sau nó khớp cùng tệp với `eol` khác, là làm lệch checksum trên mọi clone mới. ✅ Có thật
(đối chiếu 2026-10-06): `.gitattributes`, chuỗi `database/scripts/**/*.sql text eol=crlf`. Chưa ai ghi lại
một lần chạy lệnh trên trong một clone sạch trên Linux.

> 📖 Lý do, bẫy, ví dụ mở rộng: [`script-runbook.md`](../wiki-core/be/ly-do/script-runbook.md) §3.2

### 3.3 Quy trình từ database TRỐNG — một đường cho mọi môi trường

**Lệnh cài database trống — định nghĩa gốc.** Một lệnh làm bước 1–3 dưới, và cả bước 5 ở bản cài Compose. Lệnh tự làm
những bước nào, theo thứ tự nào, và vì sao: [ADR-0136](../adr/0136-cai-database-trong-bang-mot-lenh-bash-cap-quyen-va-nghiem-thu-thanh-tep-sql-tu-choi-database-khong-trong.md)
quyết định 3. Tệp `database/cai-dat-db-moi.sh` là nguồn của logic — `bash database/cai-dat-db-moi.sh --help` in phần đầu
tệp. Mục này chỉ giữ cách gọi.

> ✅ **CÓ THẬT** (đối chiếu 2026-11-11, đọc tệp): `database/cai-dat-db-moi.sh`, chuỗi `--compose) CHE_DO=compose`; thư mục
> `database/van-hanh/` có `cap-quyen.sql`, `nghiem-thu.sql`, `nghiem-thu-sau-bootstrap.sql`, `ham-chung.sh`. Đường nào đã chạy,
> đường nào chưa: hàng *§3.3 — lệnh cài database trống* ở bảng trạng thái đầu tệp.

| Ở đâu | Lệnh — Git Bash trên Windows, bash trên Linux |
| --- | --- |
| Bản cài Compose | Ở gốc repo, nơi có `docker-compose.yml`. Chép `.env.example` thành `.env`, điền giá trị thật, rồi `bash database/cai-dat-db-moi.sh --compose`. Lệnh không hỏi gì: tên database, mật khẩu hai role và khoá `Core:Bootstrap:*` đi từ `.env` qua Compose vào container. Lệnh tự khởi động riêng service `db`, làm bước 1–3, chạy bước 5 — `docker compose run --rm api core bootstrap` — rồi `database/van-hanh/nghiem-thu-sau-bootstrap.sql`. Xong thì `docker compose up -d` — **sau cùng**, khi DNS của `API_DOMAIN` và `FE_DOMAIN` đã trỏ về máy chủ ([ADR-0120](../adr/0120-https-ket-thuc-o-caddy-trong-compose-header-chia-doi-postgres-quan-tri-cum-rieng-quet-bundle-fe-khi-dung-ban-cai.md)) |
| Postgres cài sẵn, nối bằng `psql` | `PGHOST=<máy> PGADMIN=<tài khoản quản trị cụm> PGDATABASE=<tên database> bash database/cai-dat-db-moi.sh` — thêm `PGPORT=<cổng>` khi cụm không ở cổng mặc định. Lệnh hỏi bằng ô ẩn: mật khẩu quản trị cụm khi không có `PGPASSWORD` hay `~/.pgpass`, mật khẩu hai role khi phải tạo role. Lệnh **không** chạy bước 5 — nó không biết ứng dụng triển khai ở đâu: cuối cùng nó in lệnh bootstrap và lệnh nghiệm thu sau bootstrap. Làm bước 4, 5 dưới |
| Máy dev | `bash scripts/dev/ap-db-dev.sh` — §6 |

- **Database trống** là database chưa có, hoặc có mà không có schema `core` và không có bảng, view, sequence nào ngoài schema hệ thống. Không trống thì lệnh từ chối — đường §3.4. Chạy lại sau một lần cài xong cũng bị từ chối, không đổi gì.
- **Biến của chế độ thường.** `PGHOST`, `PGADMIN`, `PGDATABASE` bắt buộc, thiếu một biến thì lệnh từ chối; `PGPORT` tuỳ chọn. `PGDATABASE` chỉ nhận chữ, số, dấu gạch dưới, không mở đầu bằng số; tên database hệ thống bị từ chối. `--compose` bỏ qua cả bốn biến và in ra điều đó: tên database là `POSTGRES_DB` của `.env`, quản trị là `postgres` qua socket trong container.
- **Tên hai role** ([ADR-0157](../adr/0157-database-core-va-module-da-tach-du-an-ha-nguon-them-module-theo-mot-muc-runbook-may-dev-mot-lenh-vao.md) quyết định 17–22). Chế độ thường: biến `POSTGRES_OWNER_ROLE`, `POSTGRES_APP_ROLE`; không đặt thì mặc định ở `database/van-hanh/ham-chung.sh` — `coreandskill_owner`, `coreandskill_app`. `--compose`: hai khoá cùng tên trong `.env`, **bắt buộc**, Compose chuyển vào container `db` thành `COREANDSKILL_OWNER_ROLE`, `COREANDSKILL_APP_ROLE`. Tên phải khớp `^[a-z_][a-z0-9_]{0,62}$`, không mở đầu `pg_`, khác `postgres`, hai tên khác nhau — sai thì từ chối, mã 2. Tên chọn một lần, lúc cài: đặt biến khác trên bản cài đã có không đổi tên role thật. Các khối lệnh của tệp này viết bằng tên mặc định — bản cài dùng tên khác thì thay. ✅ CÓ THẬT (đối chiếu 2026-11-17, đọc tệp): `database/van-hanh/ham-chung.sh`, chuỗi `VH_VAI_CHU_MAC_DINH=coreandskill_owner` và hàm `vh_nhan_ten_vai`; `docker-compose.yml`, chuỗi `COREANDSKILL_OWNER_ROLE: "${POSTGRES_OWNER_ROLE:?`; test `src/BE/Tests/CoreAndSkill.Core.IntegrationTests/Persistence/OperationsInstallScriptTests.cs`, chuỗi `Install_WithCustomRoleNames_CreatesThoseRoles_GrantsAndVerifiesUnderThem_AndCreatesNoDefaultRole` — phiên chính báo xanh 2026-11-17, CI chưa chạy.
- **Tài khoản quản trị cụm phải đổi vai được** sang `coreandskill_owner`: bước 2, 3 chạy dưới vai đó (§3.1, *Đổi vai trên cùng phiên*). **Phải tạo role** — một trong hai role chưa có — thì tài khoản quản trị phải là **superuser**: đoạn *Mật khẩu role phía máy chủ* dưới. Không đạt thì lệnh từ chối. Cụm được quản lý mà tài khoản quản trị không đổi vai được thì chưa có đường — ADR-0136, mục *Hệ quả*.
- **`.env` của `--compose`.** Lệnh từ chối khi một dòng giá trị của `.env` còn chuỗi mẫu `doi-gia-tri-nay` hay `doi-thanh-`, và nêu tên khoá. Dòng mở đầu bằng `#` không tính. Lệnh cũng tự kiểm `.env.example` còn hai chuỗi đó, để phép từ chối không im lặng thành vô hiệu: đổi cách đặt giá trị mẫu ở `.env.example` thì sửa cả phép kiểm ở đầu lệnh — chuỗi `for mau in doi-gia-tri-nay doi-thanh-`. Cần Docker Compose 2.1 trở lên: lệnh gọi `docker compose up -d --wait db`.
- **Mã thoát:** `0` xong · `1` dừng **sau khi đã ghi** — dòng `DỪNG — …` nêu bước hay tệp · `2` từ chối, **chưa ghi gì** — dòng `TỪ CHỐI — …`: tham số, công cụ, biến; database không trống; database có sẵn lệch chủ hay mã hoá; role có sẵn mang đặc quyền thừa; tài khoản quản trị không đổi vai được, hay phải tạo role mà không phải superuser; `.env` thiếu hay còn giá trị mẫu.
- **Biến cho người gọi không tương tác** (test, script khác): `PGPASSWORD` của tài khoản quản trị cụm; `POSTGRES_OWNER_PASSWORD`, `POSTGRES_APP_PASSWORD` — chỉ đọc khi phải tạo role. 🛑 Người gõ tay **không** `export` mật khẩu: lệnh `export` vào lịch sử của shell. Để lệnh tự hỏi.
- **Gọi từ Git Bash, không từ PowerShell**: gõ `bash` trong PowerShell có thể chạy bash của WSL.
- **Mật khẩu role phía máy chủ** — [ADR-0137](../adr/0137-mat-khau-role-cua-lenh-cai-database-khong-toi-may-chu-o-dang-ro.md). Câu tạo role mang mật khẩu dạng rõ tới máy chủ. Ngay trước nó, trong cùng phiên, lệnh tắt mọi đường máy chủ ghi câu lệnh — `log_statement`, log câu lỗi, log câu chậm và lấy mẫu, `pg_stat_statements.track_utility` —, nên mật khẩu không nằm lại ở log máy chủ. Chỉ superuser đặt được các tham số đó, nên phải tạo role mà tài khoản quản trị không phải superuser thì lệnh từ chối, mã 2. `pg_stat_activity` vẫn thấy câu trong lúc nó chạy. ✅ CÓ THẬT (đối chiếu 2026-11-11): `database/cai-dat-db-moi.sh`, biến `KHOI_TAT_LOG_CAU_LENH`; test đọc log của máy chủ — `src/BE/Tests/CoreAndSkill.Core.IntegrationTests/Persistence/OperationsInstallScriptServerLogTests.cs`, chuỗi `LeavesNeitherRolePasswordInTheServerLog`. Test đọc cả view `pg_stat_statements` trên cụm có nạp nó — cùng tệp, chuỗi `Install_OnClusterWithPgStatStatementsLoaded_LeavesNoRolePasswordAndNoCreateRoleStatementInTheView`; ca đối chứng bật lại `track_utility` trên bản sao script và thấy mật khẩu hiện trong view, nên phép kiểm "không chứa" đỏ được.

**Quản trị không phải superuser — tạo role tay trước.** Tài khoản quản trị cụm tạo hai role không mật khẩu, rồi đặt mật khẩu bằng
`\password` của `psql` — lệnh này băm ở phía client, nên mật khẩu dạng rõ không tới máy chủ. Tài khoản đó còn phải đổi vai được sang
`coreandskill_owner` — thành viên của nó, với quyền `SET`; cách cấp tuỳ cụm. Rồi chạy lệnh cài: role đã có thì lệnh giữ nguyên, không
gửi mật khẩu nào. Đường này **chưa ai chạy** trên cụm thật.

```bash
psql -X -h "$PGHOST" -U "$PGADMIN" -d postgres -c 'CREATE ROLE coreandskill_owner LOGIN NOSUPERUSER NOCREATEDB NOCREATEROLE'
psql -X -h "$PGHOST" -U "$PGADMIN" -d postgres -c 'CREATE ROLE coreandskill_app LOGIN NOSUPERUSER NOCREATEDB NOCREATEROLE'
psql -X -h "$PGHOST" -U "$PGADMIN" -d postgres -c '\password coreandskill_owner'
psql -X -h "$PGHOST" -U "$PGADMIN" -d postgres -c '\password coreandskill_app'
```

**Cài hỏng ở bước 1–3 — mã 1.** Database dở dang không sửa tiếp: xoá nó, rồi chạy lại đúng lệnh cũ. Hỏng ở bước bootstrap thì
**không** xoá — đoạn *Bootstrap lỗi ở `--compose`* dưới. Role thì giữ — lần chạy sau thấy role
đã có thì giữ nguyên, **kể cả mật khẩu**.

```bash
# Postgres cài sẵn — PGDATABASE là tên vừa dùng cho lệnh cài.
psql -X -h "$PGHOST" -U "$PGADMIN" -d postgres -c "DROP DATABASE \"$PGDATABASE\""

# Bản cài Compose, ở gốc repo — PGDATABASE là POSTGRES_DB của .env.
docker compose exec -T db psql -X -U postgres -d postgres -c "DROP DATABASE \"$PGDATABASE\""
```

Bản cài Compose mà `.env` đã đổi `POSTGRES_OWNER_PASSWORD` hay `POSTGRES_APP_PASSWORD` sau lần chạy hỏng: role còn mật khẩu cũ,
và `api` không nối được. Xoá cả hai role sau database — `-c 'DROP ROLE coreandskill_app, coreandskill_owner'` trên cùng lệnh
`docker compose exec` — rồi mới chạy lại.

**Bootstrap lỗi ở `--compose`.** Lệnh dừng mã 1, dòng `DỪNG — bootstrap lỗi`. Lúc đó database đã cài và đã qua nghiệm thu, nên
chạy lại lệnh cài sẽ bị từ chối: database không còn trống. **Không** xoá database. Sửa nguyên nhân — thường là khoá `CORE_BOOTSTRAP_*` của `.env`, bước 4 —,
chạy `docker compose run --rm api core bootstrap`, rồi tệp nghiệm thu sau bootstrap bằng lệnh ở *Nghiệm thu từng bước* dưới.
Lệnh bootstrap chạy lại không nhân đôi (bước 5).

**Dòng `Cannot load library libgssapi_krb5.so.2`** trên stderr của `api`, lúc bootstrap hay lúc khởi động, là vô hại: thấy ở lần
chạy `--compose` 2026-11-11 (phiên chính báo), và `api` vẫn nối được database bằng mật khẩu.

**Năm bước, theo đúng thứ tự.** Bước 2, 3, 5 giống hệt nhau ở máy dev và bản cài thật. Máy dev khác ở bước 1 — chạy một tệp
dành riêng với mật khẩu công khai — và ở bước 4 — giá trị có sẵn trong `appsettings.Development.json`: §6.

| # | Bước | Chạy bằng | Lệnh cài |
| --- | --- | --- | --- |
| 1 | Tạo hai tài khoản database và database rỗng | Tài khoản quản trị cụm Postgres | Làm |
| 2 | Áp script schema — Core rồi tới module. Script mang sẵn danh mục quyền: khoá Core trong script Core, khoá module trong script của module | Vai `coreandskill_owner` — database trống chạy cả `0001`–`0007`, không mang khối tự chặn: §3.1 *Tài khoản chạy script* | Làm |
| 3 | Cấp quyền cho tài khoản ứng dụng — §3.6 — rồi nghiệm thu | Vai `coreandskill_owner` | Làm |
| 4 | Đặt cấu hình cho lệnh bootstrap: hai đơn vị, hai tài khoản | Người vận hành | Không — `--compose` đọc `.env` |
| 5 | Chạy lệnh bootstrap **một lần** | `coreandskill_app`, qua chuỗi kết nối của ứng dụng | Chỉ `--compose` |

Luồng nghiệp vụ của cả quy trình: [`../luong/V1-cai-dat-lan-dau.md`](../luong/V1-cai-dat-lan-dau.md).
Vì sao hai tài khoản ở hai đơn vị: [`../adr/0017-khu-quan-tri-he-thong.md`](../adr/0017-khu-quan-tri-he-thong.md).

Lệnh tay trong tệp này — §3.4, §3.6, §7, §11 — dùng ba biến của chế độ thường: `PGHOST`, `PGADMIN` (tài khoản quản trị cụm
Postgres), `PGDATABASE` (tên database của ứng dụng).

**Bản cài Compose** ([ADR-0120](../adr/0120-https-ket-thuc-o-caddy-trong-compose-header-chia-doi-postgres-quan-tri-cum-rieng-quet-bundle-fe-khi-dung-ban-cai.md)
quyết định 3, QC4). Container `db` không mở cổng ra máy chủ: mọi `psql` chạy **trong** container, qua socket, bằng
`docker compose exec -T db psql` ở gốc repo, tài khoản `postgres`. Qua socket, image Postgres chính thức không hỏi mật khẩu: ai
chạy được `docker compose exec` trên máy chủ thì vào được mọi tài khoản database — đã chấp nhận ở QC4. Lệnh tay của §3.4, §3.6,
§11 trên bản cài Compose đổi ba chỗ:

| Ở lệnh `psql` của máy có `psql` | Bản cài Compose |
| --- | --- |
| `psql -h "$PGHOST" -U "$PGADMIN"` | `docker compose exec -T db psql -U postgres` — không `-h`: `psql` trong container nối socket mặc định. `-T` để stdin vào được container |
| `-d "$PGDATABASE"` | Giữ nguyên, với `PGDATABASE` bằng `POSTGRES_DB` của `.env` — chuỗi kết nối của `api` đọc đúng biến đó |
| `-f <tệp>` | `-f - < <tệp>` — container chỉ gắn `./database/scripts`, chỉ-đọc, ở `/scripts`; tệp ngoài đó, như `database/van-hanh/`, `database/bu-du-lieu/`, phải đi qua stdin |

Trong Git Bash, tham số mở đầu bằng `/` bị đổi thành đường Windows trước khi tới `docker`; cần một tham số như vậy thì đặt
`MSYS_NO_PATHCONV=1` — lệnh cài tự đặt, chuỗi `export MSYS_NO_PATHCONV=1`. Mật khẩu hai role và tên database đi từ `.env` vào môi
trường của container `db` qua ba biến `COREANDSKILL_*` của `docker-compose.yml`, nên role mang đúng giá trị `api` dùng. Tên hai role
cố định ở lệnh cài và hai tệp `.sql` (ADR-0136, mục *Hệ quả*). `.env` không có khoá tên role:
`api` nối bằng `Username=coreandskill_app` ghi thẳng ở `docker-compose.yml` (đọc mã 2026-11-11) —
[nhật ký quyết định](../adr/nhat-ky-quyet-dinh.md) 2026-11-11. Câu kiểm *đang ở đâu, là ai* ra cột thứ ba rỗng: nối qua socket.
Image `api` lấy `dotnet CoreAndSkill.Api.dll` làm điểm vào, nên lệnh `core …` chỉ truyền tham số:
`docker compose run --rm api core bootstrap`.

**Bước 1 — hai tài khoản database và database rỗng.** Lệnh cài làm bước này — ADR-0136 quyết định 3, điểm 1–2: database tạo
với chủ `coreandskill_owner`, mã `UTF8`, mẫu `template0`. Database có sẵn mà trống thì lệnh nhận, sau khi kiểm chủ và mã hoá.

**Bước 2 — script schema.** Lệnh cài áp mọi `database/scripts/core/*.sql`, rồi mọi `database/scripts/modules/*/*.sql`, theo thứ
tự tên tính theo byte — hàm `vh_liet_ke_script` ở `database/van-hanh/ham-chung.sh`, glob không allowlist. Mỗi tệp một lần gọi
`psql`, dưới vai chủ; lệnh dừng ở tệp lỗi đầu tiên, mã 1, dòng `DỪNG — tại <tệp>`. Chưa có thư mục module nào thì không phải lỗi.
Xong vòng, lệnh đối chiếu: mỗi tệp có đúng một dòng cùng tên trong `core.schema_script_history`. Xong bước 2 là `core.permission`
đã có dòng của cả Core lẫn module ([`migration-policy.md`](migration-policy.md) §1, §4.1) — không có bước nạp danh mục quyền riêng.

**Câu kiểm *đang ở đâu, là ai*** — chạy **trước** script đầu tiên, trên đúng kết nối sẽ chạy script. Lệnh cài chạy nó dưới vai
chủ; §3.4, §6, §7, §11 dùng đúng câu này.

```sql
SELECT current_database(), current_user, inet_server_addr();
```

Mong đợi: cột một là database ứng dụng; cột hai là tài khoản sẽ chạy script, được phép theo §3.1 *Tài khoản chạy script* — trên
database trống là `coreandskill_owner`, vì có `0001`–`0007`; cột ba là địa chỉ máy chủ định nhắm, rỗng khi nối qua socket. Lệch
một cột thì **dừng**. Công cụ đồ hoạ: chạy câu này trong chính cửa sổ SQL sẽ chạy script. Lỡ chạy nhầm chỗ: §6 *Lỡ chạy nhầm*.

> 🛑 **`-v ON_ERROR_STOP=1` là bắt buộc** ở mọi lần gọi `psql -f` trong file này — lệnh cài đã mang sẵn: mặc định `psql` **chạy
> tiếp** sau khi một câu lệnh lỗi và thoát với mã 0. **Trong DBeaver/pgAdmin:** bấm **Execute script** (`Alt+X` ở DBeaver),
> **không** phải `Ctrl+Enter`.
>
> ⚠️ **Script schema mang BOM UTF-8 ở đầu tệp.** Lệnh cài và `scripts/dev/ap-db-dev.sh` bỏ BOM theo byte trước khi đưa tệp cho
> `psql` — hàm `vh_bo_bom` ở `database/van-hanh/ham-chung.sh`. `psql` của image `postgres:18` chạy được tệp mang BOM: đo
> 2026-11-11 — `src/BE/Tests/CoreAndSkill.Core.IntegrationTests/Persistence/OperationsScriptsDatabaseTests.cs`, chuỗi
> `Prerequisites_UnaccentIsCreatedUnderOwner_SetRoleYieldsOwnerOwnedObjects_PsqlSkipsBom`; bản `psql` khác chưa ai kiểm. pgAdmin
> 9.15 bỏ BOM khi mở tệp (đọc mã nguồn pgAdmin, 2026-09-28); DBeaver: **chưa ai kiểm**. Tệp đầu tiên dừng ngay ở câu đầu với lỗi
> cú pháp thì nghi BOM trước.

**Cụm phải có ICU và gói contrib** ([ADR-0119](../adr/0119-cot-ten-dung-collation-icu-core-vi-vn-tim-khong-dau-qua-unaccent-is-deleted-co-default-false.md)).
Script Core `0009` tạo collation `core.vi_vn` với `PROVIDER = icu` và cài extension `unaccent` vào schema `public`
([`schema-core.md`](schema-core.md) §3.9). Cụm thiếu một trong hai thì `0009` dừng — ở câu `CREATE COLLATION` hay
`CREATE EXTENSION` —, transaction của script không để lại gì, và lệnh cài thoát 1 tại tệp đó: cài phần cụm còn thiếu, xoá database,
chạy lại. Kiểm gói contrib trước, nối vào database nào của cụm cũng được:
`SELECT default_version FROM pg_available_extensions WHERE name = 'unaccent'` — mong đợi **một** dòng.

**Chủ database tạo extension.** `0009` chạy `CREATE EXTENSION` dưới vai `coreandskill_owner` — kể cả khi nối bằng `postgres`, vì
khối tự chặn đã đổi vai (§3.1). `unaccent` là extension *trusted*: trên Docker `postgres:18`, chủ database tạo được nó, và nó thuộc
`coreandskill_owner` — đo 2026-11-11, cùng test ở cảnh báo BOM trên. Cụm khác từ chối — lỗi quyền ở đúng câu đó — thì tài khoản
quản trị cụm tạo extension trước: với database đang có dữ liệu, trước khi áp `0009` (§3.4); với lệnh cài, tạo trước database trống
— chủ `coreandskill_owner`, `UTF8`, mẫu `template0` — cùng extension trong nó, rồi chạy lệnh cài: extension không tạo bảng, view,
sequence nào nên database vẫn tính là trống. Đường lệnh cài này **chưa ai chạy**.

```bash
psql -h "$PGHOST" -U "$PGADMIN" -d "$PGDATABASE" -v ON_ERROR_STOP=1 \
     -c 'CREATE EXTENSION IF NOT EXISTS unaccent SCHEMA public'
```

Câu trong `0009` khi đó không làm gì. Extension thuộc tài khoản quản trị cụm, nên gỡ nó — đường rút lui của ADR-0119 —
cũng phải bằng tài khoản đó. Bản cài Compose: đổi lệnh theo bảng *Bản cài Compose* trên.

**Bước 3 — cấp quyền cho tài khoản ứng dụng.** Lệnh cài chạy `database/van-hanh/cap-quyen.sql`, rồi
`database/van-hanh/nghiem-thu.sql`, dưới vai chủ. Chạy tay — sau mỗi lần áp script trên database đang có (§3.4): lệnh ở §3.6,
gồm hai câu `SET coreandskill.vai_chu = '…'`, `SET coreandskill.vai_ung_dung = '…'` trên cùng phiên trước tệp — thiếu thì tệp dừng ở câu đầu.

**Bước 4 — cấu hình cho lệnh bootstrap.**

**Khoá cấu hình của lệnh bootstrap — định nghĩa gốc.** Mọi khoá nằm dưới tiền tố `Core:Bootstrap:`, khoá lá viết
PascalCase; file này là chủ của tên khoá — thêm khoá thì thêm dòng vào bảng này, không khai ở chỗ khác. Nguồn giá trị
theo môi trường: bảng *Môi trường* dưới. Tên lệnh và tham số:
[`../quy-uoc/be-architecture.md`](../quy-uoc/be-architecture.md) §3, bảng *Lệnh của runner*.

| Giá trị | Khoá | Bí mật |
| --- | --- | --- |
| Mã **đơn vị hệ thống**. Tài khoản vận hành chọn nó ở ô đơn vị của trang đăng nhập — danh sách đơn vị đang hoạt động là công khai ([ADR-0162](../adr/0162-man-dang-nhap-chon-don-vi-tu-danh-sach-cong-khai-bo-ma-don-vi-nhung-luc-build-nho-lua-chon-tren-trinh-duyet.md)) | `Core:Bootstrap:SystemTenantCode` | Không |
| Tên **đơn vị hệ thống** | `Core:Bootstrap:SystemTenantName` | Không |
| Mã **đơn vị nghiệp vụ đầu tiên**. Phải khác `SystemTenantCode` sau khi cắt khoảng trắng và đổi chữ HOA — trùng thì lệnh dừng, mã thoát 1, không ghi dòng nào (luật M16) | `Core:Bootstrap:FirstTenantCode` | Không |
| Tên **đơn vị nghiệp vụ đầu tiên** | `Core:Bootstrap:FirstTenantName` | Không |
| Tên đăng nhập **tài khoản vận hành hệ thống** (ví dụ `superadmin`) — mang `is_system_operator` và `must_change_password`, thuộc đơn vị hệ thống | `Core:Bootstrap:OperatorUserName` | Không |
| Mật khẩu tài khoản vận hành hệ thống | `Core:Bootstrap:OperatorPassword` | **Có** |
| Email tài khoản vận hành hệ thống — **bắt buộc**: Identity chạy với email duy nhất nên email rỗng bị từ chối ([`schema-core.md`](schema-core.md) §4.1, [`../adr/0091-bootstrap-doi-hai-khoa-email-bat-buoc.md`](../adr/0091-bootstrap-doi-hai-khoa-email-bat-buoc.md)) | `Core:Bootstrap:OperatorEmail` | Không |
| Tên đăng nhập **tài khoản quản trị đơn vị** (ví dụ `admin`) — mang `has_permission_bypass` và `must_change_password`, thuộc đơn vị nghiệp vụ đầu tiên | `Core:Bootstrap:AdminUserName` | Không |
| Mật khẩu tài khoản quản trị đơn vị | `Core:Bootstrap:AdminPassword` | **Có** |
| Email tài khoản quản trị đơn vị — **bắt buộc**, cùng lý do. Được trùng với email vận hành: hai tài khoản ở hai đơn vị | `Core:Bootstrap:AdminEmail` | Không |

> 📖 Vì sao nhóm khoá này không gắn `ValidateOnStart`, và nó được kiểm ở mốc nào thay thế: đọc
> [`../quy-uoc/be-architecture.md`](../quy-uoc/be-architecture.md) §4.4

| Môi trường | Nguồn giá trị |
| --- | --- |
| Máy dev | **Mọi khoá có sẵn** trong `appsettings.Development.json` — không phải đặt gì. Hai mật khẩu ở đó là giá trị dev công khai, chỉ dùng được trên database cục bộ ([`../quy-uoc/repo-artifact.md`](../quy-uoc/repo-artifact.md) §6.1); hai tài khoản mang `must_change_password`. Hai khoá email là địa chỉ ví dụ trên tên miền `example.com`, không phải email thật của ai. Muốn giá trị riêng: `dotnet user-secrets set "Core:Bootstrap:<khoá>" "<giá trị>" --project src/BE/CoreAndSkill.Api` — nguồn này nạp sau tệp nên thắng. 🛑 Chuỗi kết nối trỏ database trên máy khác thì **đè luôn hai mật khẩu**, nếu không lệnh bootstrap tạo tài khoản mang mật khẩu công khai trên database đó |
| Bản cài thật | Nguồn bí mật của môi trường đó — [`../wiki-core/be/18-trien-khai-va-van-hanh.md`](../wiki-core/be/18-trien-khai-va-van-hanh.md) §2. Bản cài Compose: khoá `CORE_BOOTSTRAP_*` của `.env` — `docker-compose.yml` đổi chúng thành `Core__Bootstrap__*` của service `api`. `user-secrets` chỉ được nạp ở môi trường Development |

**FE không mang mã đơn vị.** Tệp môi trường của bản cài chỉ mang `apiBaseUrl`; trang đăng nhập lấy danh sách đơn vị từ API ([ADR-0162](../adr/0162-man-dang-nhap-chon-don-vi-tu-danh-sach-cong-khai-bo-ma-don-vi-nhung-luc-build-nho-lua-chon-tren-trinh-duyet.md) quyết định 4). Tên tệp, mẫu để chép: [`../quy-uoc/fe-architecture.md`](../quy-uoc/fe-architecture.md) §1.1; build và triển khai FE: [`../wiki-core/fe/17-phuc-vu-va-trien-khai.md`](../wiki-core/fe/17-phuc-vu-va-trien-khai.md) §8.

Chuỗi kết nối của ứng dụng dùng `coreandskill_app`, **không** dùng `coreandskill_owner` — lý do
ở §3.6.

**Bước 5 — lệnh bootstrap.**

```bash
dotnet run --project src/BE/CoreAndSkill.Api -- core bootstrap   # máy có mã nguồn
docker compose run --rm api core bootstrap                       # bản cài Compose, ở gốc repo
```

Bản cài Compose: `bash database/cai-dat-db-moi.sh --compose` đã chạy bước này; dòng thứ hai chỉ dùng khi chạy lại tay — đoạn
*Bootstrap lỗi ở `--compose`* trên.

Lệnh gọi **service tạo đơn vị** — cùng service mà endpoint tạo đơn vị ở khu quản trị hệ thống gọi
([`../adr/0023-dich-vu-tao-don-vi-dung-chung.md`](../adr/0023-dich-vu-tao-don-vi-dung-chung.md))
— để tạo đơn vị hệ thống, đơn vị nghiệp vụ đầu tiên kèm dữ liệu mặc định của nó, và hai tài khoản
ở bước 4. Xong thì **thoát, không mở cổng**. Tính chất bắt buộc:

- **Thiếu một giá trị ở bước 4, một email sai dạng hoặc dài quá cột, hoặc một tên đăng nhập ở bước 4 là tên dành riêng
  ([`../contracts/users.md`](../contracts/users.md) §5, *Tên dành riêng*) ⇒ thoát mã 1, không ghi dòng nào.**
- **Chạy lại không nhân đôi.**
- **Tài khoản đi qua `UserManager`, không qua SQL** ([`schema-core.md`](schema-core.md) §4.1).
- **Tiến trình API phục vụ thật không tạo gì cả.**

> 🛑 **Từ đơn vị thứ hai trở đi: không dùng dòng lệnh.** Tạo đơn vị đi qua khu quản trị hệ thống,
> bằng tài khoản vận hành vừa tạo ([`../luong/V2-tao-don-vi-moi.md`](../luong/V2-tao-don-vi-moi.md)).

Tên `superadmin` / `admin` là **dữ liệu** do người vận hành đặt, không phải vai trò (luật **S10**).

**Nghiệm thu từng bước:**

| Sau bước | Kiểm | Mong đợi |
| --- | --- | --- |
| 1–3 | `database/van-hanh/nghiem-thu.sql` — hai role và cờ của chúng, mã hoá, chủ bảng, danh mục quyền, các phép của [`schema-core.md`](schema-core.md) §11, luật M13. Lệnh cài tự chạy ở cuối bước 3; chạy tay: lệnh ở §3.6 | Thoát 0. Lệch thì `psql` thoát khác 0 và in `NGHIEM THU LECH [<mã phép>]` kèm đối tượng lệch; mỗi khối của tệp ghi mục nguồn của phép đó. `[B2-chu-bang]` lệch ⇒ bước 2 chạy nhầm tài khoản — dựng lại từ đầu |
| 5 | `database/van-hanh/nghiem-thu-sau-bootstrap.sql` — đúng một đơn vị hệ thống, có đơn vị nghiệp vụ, luật M16; luật M17: **mọi** đơn vị có đúng một mục `/he-thong%` chưa xoá, mã `he-thong-don-vi`, khoá `core.tenant.manage` ([ADR-0159](../adr/0159-quyen-theo-man-hinh-va-thao-tac-tren-danh-muc-co-san-trang-chi-tiet-vai-tro-thay-ma-tran-form-nguoi-dung-mang-vai-tro-van-hanh-toan-quyen-moi-don-vi.md) quyết định 8; 🚧 tệp chưa sửa theo hình dạng này). `--compose` tự chạy; chế độ thường in lệnh — dạng ở khối dưới bảng | Thoát 0. Chạy trước bootstrap thì đỏ ở `[BB-1-don-vi-he-thong]`. `[M16]` lệch ⇒ đơn vị hệ thống có tài khoản không mang cờ vận hành. `[M17]` lệch vì một đơn vị **thiếu** mục — database bootstrap trước ADR-0159 ⇒ `core seed-tenant-defaults` (§9); lệch kiểu khác ⇒ đoạn *Database bootstrap từ seed cũ* ở §11 |
| 5 | `SELECT code, is_system FROM core.tenant ORDER BY is_system DESC` | Mã đơn vị hệ thống với `is_system = true`, mã đơn vị nghiệp vụ đầu tiên với `false` — **khớp giá trị ở bước 4**: tệp nghiệm thu không biết giá trị đó |
| 5 | Chạy lại bước 5, rồi lặp câu kiểm trên và tệp nghiệm thu sau bootstrap | Vẫn đúng hai dòng; tệp vẫn thoát 0 |
| 5 | Máy dev: bỏ một giá trị ở bước 4, chạy bước 5, rồi `SELECT count(*) FROM core.tenant` | `0` — lệnh dừng mà không ghi gì |
| 5 | Đăng nhập tài khoản quản trị đơn vị — chọn đơn vị nghiệp vụ đầu tiên ở ô đơn vị | Thành công, và `mustChangePassword` là `true` |
| 5 | Đăng nhập tài khoản vận hành — chọn mục đơn vị hệ thống ở ô đơn vị | Thành công, và `mustChangePassword` là `true` |
| 5 | Tài khoản vận hành chưa đổi mật khẩu gọi một endpoint của khu quản trị hệ thống | **403** `CORE.AUTH.PASSWORD_CHANGE_REQUIRED` — buộc đổi mật khẩu trước mọi thao tác |
| 5 | Tài khoản vận hành đổi mật khẩu, rồi mở khu quản trị hệ thống qua mục *Đơn vị* cuối `Sidebar` | Vào được, **không** thấy dữ liệu nghiệp vụ của đơn vị nghiệp vụ đầu tiên |

Tệp nghiệm thu sau bootstrap, chạy tay — chỉ đọc, chạy lại bao nhiêu lần cũng được:

```bash
# Máy có psql — tài khoản quản trị cụm đổi vai trên cùng phiên (§3.1).
psql -X -v ON_ERROR_STOP=1 -h "$PGHOST" -U "$PGADMIN" -d "$PGDATABASE" \
     -c 'SET ROLE coreandskill_owner' -f database/van-hanh/nghiem-thu-sau-bootstrap.sql

# Bản cài Compose, ở gốc repo — PGDATABASE là POSTGRES_DB của .env.
docker compose exec -T db psql -X -v ON_ERROR_STOP=1 -U postgres -d "$PGDATABASE" \
     -c 'SET ROLE coreandskill_owner' -f - < database/van-hanh/nghiem-thu-sau-bootstrap.sql
```

> 📖 Lý do, bẫy, ví dụ mở rộng: [`script-runbook.md`](../wiki-core/be/ly-do/script-runbook.md) §3.3

### 3.4 Quy trình trên database ĐANG CÓ DỮ LIỆU

Khác ở chỗ: **không chạy từ đầu**, chỉ chạy phần còn thiếu.

```sql
-- Bước 1: xem đang ở đâu.
SELECT script_name, owner, applied_at, applied_by
FROM   core.schema_script_history
ORDER  BY owner, script_name;
```

```bash
# Bước 2: đối chiếu với file trong repo — in ra script còn THIẾU.
psql -h "$PGHOST" -U "$PGUSER" -d "$PGDATABASE" -At \
     -c "SELECT script_name FROM core.schema_script_history" | sort > /tmp/da-chay.txt
(cd database/scripts && ls core/*.sql modules/*/*.sql | xargs -n1 basename) | sort > /tmp/trong-repo.txt
comm -13 /tmp/da-chay.txt /tmp/trong-repo.txt        # còn thiếu, theo đúng thứ tự
```

```bash
# Bước 3: chạy đúng những file ở bước 2, theo thứ tự, TỪNG FILE MỘT, đọc kết quả từng cái.
psql -h "$PGHOST" -U coreandskill_owner -d "$PGDATABASE" -v ON_ERROR_STOP=1 \
     -f database/scripts/core/<tên file>.sql
```

**Từng file một, không vòng lặp**, khi database có dữ liệu thật. File mang khối tự chặn thì `-U` nhận cả tài khoản đóng được vai chủ schema `core`, như `postgres`; file không mang khối thì chỉ `coreandskill_owner` — §3.1 *Tài khoản chạy script*. Câu kiểm *đang ở đâu, là ai* (§3.3 bước 2) vẫn chạy trước file đầu: cột một phải là database ứng dụng, cột hai là tài khoản vừa chọn. Sắp áp Core `0009`: đọc trước *Cụm phải có ICU và gói contrib* ở §3.3.

**Bước 4: chạy lại `database/van-hanh/cap-quyen.sql`, rồi `database/van-hanh/nghiem-thu.sql`** — lệnh ở §3.6. Bảng do script
vừa áp tạo ra chưa có quyền nào cho tài khoản ứng dụng.

**Bước 5: tệp bù dữ liệu ở §11**, nếu có — từng tệp, theo điều kiện ở mục con của nó. Hôm nay repo không có tệp nào; database
bootstrap từ seed cũ: đoạn *Database bootstrap từ seed cũ* ở §11.

> 📖 Lý do, bẫy, ví dụ mở rộng: [`script-runbook.md`](../wiki-core/be/ly-do/script-runbook.md) §3.4

### 3.5 Ba câu kiểm sức khoẻ

```sql
-- (1) Script trong repo mà DB chưa chạy?  → dùng lệnh comm ở §3.4.

-- (2) Script DB đã chạy mà repo không còn?  Mong đợi: 0 dòng.
--     Có dòng nghĩa là ai đó đã xoá hoặc đổi tên một script đã áp (§2.1).
SELECT script_name FROM core.schema_script_history
WHERE  script_name NOT IN ( /* dán danh sách tên file từ repo vào đây */ );

-- (3) Nội dung script đã đổi sau khi áp?
--     KHÔNG so bằng sha256sum của nguyên file trong repo — file đã commit mang thêm khối ghi lịch
--     sử ở §3.1, còn checksum lưu ở đây chỉ tính trên phần TRƯỚC khối đó (§3.2). So trực tiếp
--     sha256sum của nguyên file sẽ lệch 100% số lần, kể cả với script chưa ai sửa gì.
SELECT script_name, checksum_sha256 FROM core.schema_script_history ORDER BY script_name;
```

Tính lại đúng cách (§3.2) cho toàn bộ script rồi so với DB:

```bash
psql -h "$PGHOST" -U "$PGUSER" -d "$PGDATABASE" -At -F',' \
     -c "SELECT script_name, checksum_sha256 FROM core.schema_script_history" \
| while IFS=',' read -r name db_hash; do
    file=$(find database/scripts -name "$name")
    offset=$(grep -abm1 '^-- Ghi nhận đã áp' "$file" | cut -d: -f1)
    real_hash=$(head -c "$offset" "$file" | sha256sum | cut -d' ' -f1)
    [ "$db_hash" = "$real_hash" ] || echo "LECH: $name (DB=$db_hash, file=$real_hash)"
done
```

PASS: không in gì. Đã tự kiểm cách cắt byte này khớp đúng checksum thật của
`0001__core__initial.sql` — xem §3.2.

> 📖 Lý do, bẫy, ví dụ mở rộng: [`script-runbook.md`](../wiki-core/be/ly-do/script-runbook.md) §3.5

### 3.6 Quyền của hai tài khoản database — định nghĩa gốc

| Tài khoản | Ai dùng | Quyền |
| --- | --- | --- |
| `coreandskill_owner` | Người vận hành, **chỉ** để áp script schema (§3.3 bước 2, §3.4) và chạy khối cấp quyền dưới đây | Chủ database và mọi schema của ứng dụng; không cờ cấp cụm nào — đoạn *Cờ role và thành viên role* |
| `coreandskill_app` | Tiến trình ứng dụng — **kể cả** lệnh bootstrap (§3.3 bước 5) và lệnh khôi phục (§8) | Bảng dưới; không cờ cấp cụm, không thành viên role định sẵn nào — đoạn *Cờ role và thành viên role* |

| Bảng | `coreandskill_app` được | Vì sao |
| --- | --- | --- |
| `core.audit_log` | `SELECT`, `INSERT` — **không** `UPDATE`, `DELETE`, `TRUNCATE` | Nhật ký chỉ ghi thêm, và bất biến đó ép bằng quyền DB chứ không bằng quy ước ([`schema-core.md`](schema-core.md) §9.4) |
| `core.permission`, `core.permission_resource` | Chỉ `SELECT` | Danh mục vào database bằng migration ([`migration-policy.md`](migration-policy.md) §4.1); tiến trình ứng dụng không ghi danh mục |
| `core.schema_script_history`, và bảng lịch sử migration EF của **mọi** schema — `<schema>.__ef_migrations_history`, gồm `core.__ef_migrations_history` ([`migration-policy.md`](migration-policy.md) §1) | Chỉ `SELECT` | Hai loại bảng này nói *schema đang ở đâu*, và chỉ người vận hành áp script (§3.3 bước 2, §3.4) mới được ghi chúng. Ứng dụng cần đọc để tự từ chối khởi động khi còn thiếu migration (§5.1); ghi được thì một tiến trình lỗi tự đánh dấu một migration là đã áp |
| Mọi bảng khác của schema `core` và của schema module | `SELECT`, `INSERT`, `UPDATE`, `DELETE` | — |

**Cờ role và thành viên role** — phần của định nghĩa gốc §3.6. Bảng trên là quyền trên bảng. Cờ của role và thành viên của role định sẵn cho
quyền cấp cụm, vượt qua bảng trên — nên chúng là một phần của luật M13.

| Tài khoản | Không được mang | Phép trong tệp nghiệm thu |
| --- | --- | --- |
| `coreandskill_app` — chính nó và mọi role trong chuỗi thành viên của nó, trực tiếp hay gián tiếp, kể cả khi không `INHERIT` | Cờ `SUPERUSER`, `CREATEROLE`, `CREATEDB`, `REPLICATION`, `BYPASSRLS` | ✅ `[B1-app-khong-thua-dac-quyen]` |
| `coreandskill_app` — qua mọi đường thành viên, trực tiếp hay gián tiếp, bất kể `INHERIT` | Thành viên của `pg_execute_server_program`, `pg_read_server_files`, `pg_write_server_files`, `pg_read_all_data`, `pg_write_all_data` | ✅ `[B1-app-khong-thanh-vien-role-he-thong]` |
| `coreandskill_owner` | Cờ `SUPERUSER`, `CREATEDB`, `CREATEROLE` | ✅ `[B1-vai-tro]` |
| `coreandskill_owner` | Cờ `REPLICATION`, `BYPASSRLS` | ✅ `[B1-vai-tro]`, khối riêng cho chủ |

- **Vì sao năm role định sẵn.** Ba role đầu cho `COPY` đọc, ghi tệp và chạy chương trình trên máy chủ database, dưới tài khoản
  hệ điều hành của PostgreSQL. Hai role sau cho đọc, ghi mọi bảng của mọi database trong cụm — gồm `UPDATE`, `DELETE` trên
  `core.audit_log` và ghi bảng lịch sử migration mà bảng trên cấm. `REPLICATION` mở kết nối sao chép đọc được dữ liệu cả cụm khi
  `pg_hba.conf` cho; `BYPASSRLS` bỏ qua mọi chính sách bảo mật hàng.
- **Đỏ thừa có chủ đích.** Thành viên cấp `WITH SET FALSE` — không đổi vai được sang role đó — vẫn bị báo, `WITH INHERIT FALSE`
  cũng vậy. Phép đi chuỗi `pg_auth_members` mà không xét tuỳ chọn của từng cấp: một thành viên không cho gì thì không có lý do
  tồn tại, còn xét tuỳ chọn là thêm nhánh cho phép kiểm sai.
- **Có thật** (đọc mã 2026-11-11): `database/van-hanh/nghiem-thu.sql`, chuỗi `[B1-app-khong-thanh-vien-role-he-thong]` và chuỗi
  `role chu mang co dac quyen cap cum`. Canary `RequiresDocker` phá database từng kiểu — cấp thẳng, `WITH INHERIT TRUE, SET FALSE`,
  qua role trung gian `NOINHERIT` — và đòi tệp đỏ đúng mã: `src/BE/Tests/CoreAndSkill.Core.IntegrationTests/Persistence/OperationsScriptsDatabaseTests.cs`,
  chuỗi `VerifyScript_WhenAppIsDirectMemberOfABuiltInServerRole_FailsNamingTheRole`,
  `VerifyScript_WhenAppReachesABuiltInServerRoleThroughAnIntermediateRole_FailsNamingTheWholeChain`, và hai hàng
  `ALTER ROLE coreandskill_owner REPLICATION`, `ALTER ROLE coreandskill_owner BYPASSRLS` của
  `VerifyScript_AfterBreakingARole_FailsNamingTheCheckAndTheRole`; ca đối chứng giữ xanh với role định sẵn ngoài năm role —
  `VerifyScript_WhenAppIsMemberOfABuiltInRoleOutsideTheForbiddenFive_StaysGreen`. Kết quả chạy: chưa đối chiếu trong lượt này.
- **Lệnh cài từ chối trước khi ghi chỉ ba cờ.** Với role có sẵn, `database/cai-dat-db-moi.sh` chỉ xét `SUPERUSER`, `CREATEDB`,
  `CREATEROLE` — chuỗi `SELECT rolname, rolsuper, rolcreatedb, rolcreaterole FROM pg_roles` (đọc mã 2026-11-11). Phần còn lại của
  bảng trên chỉ tệp nghiệm thu bắt, ở cuối bước 3: mã 1, sau khi đã ghi — đường *Cài hỏng ở bước 1–3* ở §3.3.

Luật **M13** ép bảng quyền trên bảng và bảng cờ, thành viên role bằng tệp nghiệm thu dưới và bằng test đăng nhập bằng chính tài khoản ứng dụng — hàng M13 ở
[`../RULES-BE.md`](../RULES-BE.md). Ứng dụng **không** chạy bằng tài khoản chủ.

**Khối cấp quyền** — tệp `database/van-hanh/cap-quyen.sql`, bản duy nhất của câu lệnh cấp quyền
([ADR-0136](../adr/0136-cai-database-trong-bang-mot-lenh-bash-cap-quyen-va-nghiem-thu-thanh-tep-sql-tu-choi-database-khong-trong.md)
quyết định 6). Bảng trên là định nghĩa *cấp cái gì*; tệp là *cấp bằng câu nào*.

- Chạy dưới vai `coreandskill_owner` ở §3.3 bước 3 — lệnh cài tự chạy — và **sau MỖI lần áp script** (§3.4). **Không** dùng
  `ALTER DEFAULT PRIVILEGES` thay thế. Chạy lại bao nhiêu lần cũng cho cùng một kết quả.
- Tệp phủ mọi schema thuộc `coreandskill_owner` bằng một vòng trên catalog, nên schema module mới không phải sửa tệp. Chỉ các bảng
  Core ở bảng trên có tên riêng.
- `GRANT` và `REVOKE` nằm trong **một** transaction.
- Tài khoản chạy tệp không đổi vai được sang chủ thì tệp dừng trước khi cấp gì — chuỗi `khong dong duoc vai`.
- **Tên hai role không nằm trong tệp.** `cap-quyen.sql` và `nghiem-thu.sql` đọc hai thiết lập phiên `coreandskill.vai_chu`,
  `coreandskill.vai_ung_dung`; thiếu hay rỗng thì dừng ở khối đầu, chuỗi `Thieu thiet lap`, chưa làm gì. Lệnh cài và lệnh máy dev
  tự đặt hai thiết lập; chạy tay thì đặt bằng hai câu `SET` trên **cùng phiên**, trước tệp — khối dưới; DBeaver: chạy hai câu trong
  cửa sổ SQL đó trước *Execute script*. Giá trị là tên role của bản cài — bản cài trước
  [ADR-0157](../adr/0157-database-core-va-module-da-tach-du-an-ha-nguon-them-module-theo-mot-muc-runbook-may-dev-mot-lenh-vao.md)
  là `coreandskill_owner`, `coreandskill_app`. ✅ CÓ THẬT (đối chiếu 2026-11-17, đọc tệp): `database/van-hanh/cap-quyen.sql`, chuỗi
  `nullif(current_setting('coreandskill.vai_chu', true), '')`; test thiếu thiết lập —
  `src/BE/Tests/CoreAndSkill.Core.IntegrationTests/Persistence/OperationsScriptsDatabaseTests.cs`, chuỗi
  `RoleScripts_RunWithoutBothRoleSettings_StopAtTheFirstBlock_NamingTheSettingAndTheSetStatement`.

**Câu nghiệm thu (luật M13)** — tệp `database/van-hanh/nghiem-thu.sql`, ba phép: `[M13-a]` bảng có tên cố định; `[M13-b]` bảng lịch
sử migration EF của **mọi** schema, tìm theo khuôn tên ở [`migration-policy.md`](migration-policy.md) §1; `[M13-c]` chốt tập đầu
vào — không thấy bảng lịch sử nào thì `[M13-b]` đang không kiểm gì, luật T6 ([`../RULES.md`](../RULES.md) §8). Cùng tệp mang các phép
của [`schema-core.md`](schema-core.md) §11 và của bước 1–2 ở bảng nghiệm thu §3.3. Phần cờ và thành viên role: cột cuối bảng
*Cờ role và thành viên role* trên; `[B1-app-khong-thua-dac-quyen]`, `[B1-app-khong-thanh-vien-role-he-thong]` lệch thì in cả chuỗi
`app -> … -> role`, phép đầu kèm cờ mang. Tệp chỉ đọc;
thoát 0 là đạt, lệch thì in
`NGHIEM THU LECH [<mã phép>]` kèm đối tượng lệch.

```bash
# Tên hai role của bản cài — bản cài Compose: POSTGRES_OWNER_ROLE, POSTGRES_APP_ROLE của .env.
CHU=coreandskill_owner; UNG_DUNG=coreandskill_app

# Máy có psql — tài khoản quản trị cụm đổi vai trên cùng phiên (§3.1). Nối bằng role chủ thì bỏ -c 'SET ROLE …'; hai câu SET coreandskill.* luôn giữ.
psql -X -v ON_ERROR_STOP=1 -h "$PGHOST" -U "$PGADMIN" -d "$PGDATABASE" -c "SET ROLE $CHU" \
     -c "SET coreandskill.vai_chu = '$CHU'" -c "SET coreandskill.vai_ung_dung = '$UNG_DUNG'" -f database/van-hanh/cap-quyen.sql
psql -X -v ON_ERROR_STOP=1 -h "$PGHOST" -U "$PGADMIN" -d "$PGDATABASE" -c "SET ROLE $CHU" \
     -c "SET coreandskill.vai_chu = '$CHU'" -c "SET coreandskill.vai_ung_dung = '$UNG_DUNG'" -f database/van-hanh/nghiem-thu.sql

# Bản cài Compose, ở gốc repo — PGDATABASE là POSTGRES_DB của .env.
docker compose exec -T db psql -X -v ON_ERROR_STOP=1 -U postgres -d "$PGDATABASE" -c "SET ROLE $CHU" \
     -c "SET coreandskill.vai_chu = '$CHU'" -c "SET coreandskill.vai_ung_dung = '$UNG_DUNG'" -f - < database/van-hanh/cap-quyen.sql
docker compose exec -T db psql -X -v ON_ERROR_STOP=1 -U postgres -d "$PGDATABASE" -c "SET ROLE $CHU" \
     -c "SET coreandskill.vai_chu = '$CHU'" -c "SET coreandskill.vai_ung_dung = '$UNG_DUNG'" -f - < database/van-hanh/nghiem-thu.sql
```

Bảng Core mới cần quyền khác hàng cuối của bảng trên, hay một phép nghiệm thu mới, thì sửa bảng trên, tệp `.sql` tương ứng và
script tạo bảng **cùng lượt** — ADR-0136, mục *Hệ quả*.

> 📖 Lý do, bẫy, ví dụ mở rộng: [`script-runbook.md`](../wiki-core/be/ly-do/script-runbook.md) §3.6

---

## 4. Câu 4 — Sinh script bằng lệnh gì

**Chạy từ gốc repo.** Project chứa migration là `Core.Infrastructure`; startup project là host.

```bash
# Script cho MỘT migration mới (từ migration trước đó tới nó).
dotnet ef migrations script AddIndexRolePermission AddNotificationRecipientTable \
    --idempotent \
    --project        src/BE/Core/CoreAndSkill.Core.Infrastructure \
    --startup-project src/BE/CoreAndSkill.Api \
    --context        CoreDbContext \
    --output         database/scripts/core/0009__core__add-notification-recipient.sql
```

| Tham số | Nghĩa |
| --- | --- |
| `--from` (đối số thứ nhất) | Migration **đã có** trên database đích. Không bỏ trống |
| `--to` (đối số thứ hai) | Migration đích. Bỏ trống ⇒ tới migration cuối cùng |
| `--idempotent` | Xem §4.1 — bắt buộc |
| `--project` | Nơi migration sống. Với schema `core` là `Core.Infrastructure` ([`migration-policy.md`](migration-policy.md) §1) |
| `--startup-project` | Nơi `dotnet ef` lấy cấu hình (connection string, design-time factory) |
| `--context` | **Bắt buộc khi có nhiều `DbContext`** |

Script của module đổi ba tham số cuối, giữ nguyên khuôn:

```bash
dotnet ef migrations script <từ> <tới> \
    --idempotent \
    --project        src/BE/Modules/BanHang/CoreAndSkill.Modules.BanHang.Infrastructure \
    --startup-project src/BE/CoreAndSkill.Api \
    --context        BanHangDbContext \
    --output         database/scripts/modules/banhang/0003__banhang__them-cot-ghi-chu.sql
```

> 📖 Lý do, bẫy, ví dụ mở rộng: [`script-runbook.md`](../wiki-core/be/ly-do/script-runbook.md) §4

### 4.1 Vì sao `--idempotent`

Có cờ này, **mỗi migration** được bọc trong một khối kiểm:

```sql
DO $EF$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM core."__ef_migrations_history"
                   WHERE "migration_id" = '20260908143255_AddNotificationRecipientTable') THEN
        CREATE TABLE core.notification_recipient ( ... );
    END IF;
END $EF$;
```

**Bảo vệ theo `migration_id`, không theo nội dung.** DDL viết tay chèn thêm vào file, **ngoài**
khối `DO`, hoàn toàn không được bảo vệ và sẽ chạy lại mỗi lần. Chèn tay thì phải tự bọc:

```sql
-- Ten bang, ten cot, ten index o day la GIA — chi minh hoa cach boc. Index that khai o schema-core.md.
CREATE INDEX IF NOT EXISTS ix_bang_vi_du_tenant_cot_vi_du
    ON core.bang_vi_du (tenant_id, cot_vi_du)
    WHERE is_deleted = false;
```

> 📖 Lý do, bẫy, ví dụ mở rộng: [`script-runbook.md`](../wiki-core/be/ly-do/script-runbook.md) §4.1

### 4.2 Sau khi sinh — ba việc bắt buộc

1. **Đọc file.** Đối chiếu với bảng dấu hiệu ở [`migration-policy.md`](migration-policy.md) §3.2.
   `DropTable` hoặc `CreateTable` cho bảng đã có ⇒ **dừng**, `--from` sai hoặc snapshot lệch.
2. **Đổi tên file theo §2** nếu `--output` chưa đúng khuôn.
3. **Thêm khối tự chặn** ngay sau `START TRANSACTION;` **và khối ghi `schema_script_history`** ở cuối
   file (§3.1), kèm checksum tính ở §3.2. Checksum tính **sau** khi đã thêm mọi thứ khác.

> 📖 Lý do, bẫy, ví dụ mở rộng: [`script-runbook.md`](../wiki-core/be/ly-do/script-runbook.md) §4.2

### 4.3 Sửa tay `COLLATE` có tên schema

EF Npgsql bọc cả tên collation trong một cặp nháy kép: cột mang `UseCollation("core.vi_vn")` sinh ra `COLLATE "core.vi_vn"`.
PostgreSQL đọc chuỗi trong nháy kép là **một** định danh có dấu chấm bên trong, không phải collation `vi_vn` của schema `core`,
nên không tìm thấy collation và script dừng. Sửa thành `COLLATE core.vi_vn` — cách script Core `0009` viết — trước bước 3 của
§4.2, vì checksum tính sau mọi sửa đổi. Gặp ở mọi script sinh từ migration có cột mang collation đó, của Core hay của module.
Bằng chứng: `database/scripts/modules/nong-nghiep/0003__nong-nghiep__them-bang-danh-muc-nuoi-trong.sql`, chuỗi `COLLATE "core.vi_vn" -> COLLATE core.vi_vn`;
`database/scripts/core/0009__core__add-collation-vi-vn-and-unaccent.sql`, chuỗi `COLLATE core.vi_vn;`.

Dò trên tệp vừa sinh — PASS khi lệnh không in dòng nào; dòng chú thích `--` được bỏ qua:

```bash
grep -n 'COLLATE "[^"]*\.[^"]*"' database/scripts/<owner>/<tệp vừa sinh>.sql | grep -v '^[0-9]*:[[:space:]]*--'
```

---

## 5. Câu 5 — Làm sao biết DB đã lệch model

> 📖 Lý do, bẫy, ví dụ mở rộng: [`script-runbook.md`](../wiki-core/be/ly-do/script-runbook.md) §5

### 5.1 Cơ chế: app TỪ CHỐI KHỞI ĐỘNG khi thiếu migration

Lúc khởi động, với **từng** `DbContext`, so migration mà assembly biết với migration mà database
đã ghi nhận:

| Trạng thái | Nghĩa | Hành động |
| --- | --- | --- |
| Database **thiếu** migration mà app biết | Chưa chạy script | 🛑 **Từ chối khởi động** |
| Database **có thừa** migration mà app không biết | Schema đi trước code — trạng thái **hợp lệ** ở bước "mở rộng" của quy trình thay đổi phá vỡ, [`../wiki-core/be/13-core-data-migration.md`](../wiki-core/be/13-core-data-migration.md) §4 | ⚠️ Ghi log cảnh báo, **vẫn khởi động** |
| Khớp | Bình thường | Khởi động |

Ca thứ hai **cố ý không chặn**, nhưng vẫn phải **ồn ào**.

> 📖 Lý do, bẫy, ví dụ mở rộng: [`script-runbook.md`](../wiki-core/be/ly-do/script-runbook.md) §5.1

### 5.2 Code mẫu

`Core.Infrastructure` — bộ kiểm:

```csharp
namespace CoreAndSkill.Core.Infrastructure.Persistence;

public sealed record SchemaDriftReport(
    string ContextName,
    IReadOnlyList<string> MissingInDatabase,
    IReadOnlyList<string> UnknownToApplication);

public interface ISchemaVerifier
{
    Task<IReadOnlyList<SchemaDriftReport>> InspectAsync(CancellationToken ct);
}

internal sealed class SchemaVerifier(IEnumerable<DbContext> contexts) : ISchemaVerifier
{
    public async Task<IReadOnlyList<SchemaDriftReport>> InspectAsync(CancellationToken ct)
    {
        var reports = new List<SchemaDriftReport>();

        foreach (var context in contexts)
        {
            var known   = context.Database.GetMigrations().ToHashSet(StringComparer.Ordinal);
            var applied = (await context.Database.GetAppliedMigrationsAsync(ct))
                          .ToHashSet(StringComparer.Ordinal);

            reports.Add(new SchemaDriftReport(
                ContextName:          context.GetType().Name,
                MissingInDatabase:    known.Except(applied).Order().ToList(),
                UnknownToApplication: applied.Except(known).Order().ToList()));
        }

        return reports;
    }
}
```

`Core.Web` — phép kiểm chạy bên trong `UseCoreAsync()`, **trước** khi server nhận request:
`RunAsync` của `DatabaseSchemaStartupCheck`
(`../../src/BE/Core/CoreAndSkill.Core.Web/DependencyInjection/DatabaseSchemaStartupCheck.cs`), gọi
từ `VerifyDatabaseSchemaAsync`. Code thật là nguồn của thân hàm; file này không chép lại.

Thông điệp lỗi bắt buộc nêu **đúng tên** từng migration còn thiếu, **đường dẫn thư mục script** cần chạy, và **file tài liệu** cần đọc tiếp. Thư mục script là thư mục của chủ sở hữu từng context; code hôm nay ghi cứng `database/scripts/core/`, chỉ đúng khi mọi context là `CoreDbContext`.

**Khoá cấu hình của phép kiểm khởi động — định nghĩa gốc.** Không kết nối được database thì phép
kiểm không chạy được, và *không kiểm được* không bao giờ được coi là *khớp* (§5.3). Phép kiểm thử
lại trong một khoảng có hạn. Khoá nằm dưới tiền tố `Core:SchemaCheck:`, khớp `CoreSchemaCheckOptions`:

| Khoá | Mặc định | Miền | Nghĩa |
| --- | --- | --- | --- |
| `Core:SchemaCheck:ConnectWaitSeconds` | `60` | `0`–`600` | Tổng thời gian chờ database nhận kết nối, tính từ lần thử đầu. `0` = thử đúng một lần |
| `Core:SchemaCheck:ConnectRetryIntervalSeconds` | `5` | `1`–`60` | Khoảng nghỉ giữa hai lần thử. Lần nghỉ cuối bị cắt cho vừa hạn |

- **Giá trị ngoài miền ⇒ app từ chối khởi động**, thông điệp nêu tên khoá.
- **Lỗi kết nối tạm thời** — lỗi mà Npgsql đánh dấu `IsTransient`, ví dụ bị từ chối kết nối,
  database đang khởi động ⇒ thử lại. Kết nối được thì phép kiểm §5.1 chạy như thường. Hết hạn ⇒
  từ chối khởi động, tiến trình dừng.
- **Lỗi không tạm thời** — sai mật khẩu, database không tồn tại, thiếu quyền ⇒ từ chối khởi động
  ngay, không thử lại.
- Vòng thử này là của riêng phép kiểm khởi động. Nó **không** phải chiến lược thử lại của luật E11.

> 🛑 **Trong lúc chờ, tiến trình chưa trả lời endpoint nào — kể cả `/health/live`.** Bộ điều phối
> phải cho giai đoạn khởi động dài hơn `ConnectWaitSeconds` rồi mới áp liveness. Không thì nó giết
> tiến trình giữa lúc chờ — đúng vòng lặp khởi động lại mà
> [`../wiki-core/be/07-observability.md`](../wiki-core/be/07-observability.md) §8 cảnh báo.

Luật E8 ([`../RULES-BE.md`](../RULES-BE.md) §4) canh cơ chế này. Cổng đang chạy và phần chưa có cổng
cùng khai ở ô *Ép bằng gì* của dòng E8 trong file đó.

> 📖 Lý do, bẫy, ví dụ mở rộng: [`script-runbook.md`](../wiki-core/be/ly-do/script-runbook.md) §5.2

### 5.3 Vì sao im lặng chạy tiếp với DB lệch là cách hỏng TỆ NHẤT

Ba phương án khi phát hiện lệch: tự chạy migration (đã loại ở §0), im lặng chạy tiếp (tệ nhất), **từ chối khởi động** — hỏng **ngay**, hỏng **ồn ào**, hỏng **đúng chỗ**.

> 📖 Lý do, bẫy, ví dụ mở rộng: [`script-runbook.md`](../wiki-core/be/ly-do/script-runbook.md) §5.3

### 5.4 Lệch chiều ngược — model đổi mà chưa sinh migration

Mục 5.1 bắt ca *"code đi trước database"*. Ca *"model đi trước migration"* — có người sửa
entity mà quên `migrations add` — bắt ở CI, không ở lúc chạy — luật **E10** ([`../RULES.md`](../RULES.md)). Job backend chạy
`dotnet tool restore` trước để có `dotnet ef`, rồi chạy lệnh dưới cho **từng** `DbContext`:

```bash
dotnet ef migrations has-pending-model-changes \
    --project        src/BE/Core/CoreAndSkill.Core.Infrastructure \
    --startup-project src/BE/CoreAndSkill.Api \
    --context        CoreDbContext
```

PASS: *"No changes have been made to the model since the last migration."*

| Lệch | Ai bắt |
| --- | --- |
| Model → migration (quên sinh) | CI, lệnh `has-pending-model-changes` — luật E10 |
| Migration → database (quên chạy script) | Lúc khởi động, §5.1 |

> 📖 Lý do, bẫy, ví dụ mở rộng: [`script-runbook.md`](../wiki-core/be/ly-do/script-runbook.md) §5.4

### 5.5 Giới hạn thật của cơ chế — đừng coi nó là hàng rào chống mọi kiểu lệch

Phép kiểm §5.1 đọc **bảng lịch sử migration**, không đọc cấu trúc bảng. Vì vậy nó **không** bắt
được hai ca sau:

| Ca không bắt được | Tại sao | Lưới thay thế |
| --- | --- | --- |
| Ai đó sửa cột **trực tiếp** trên database | Lịch sử migration vẫn đầy đủ, app vẫn khởi động | `database/van-hanh/nghiem-thu.sql` — gồm các phép ở [`schema-core.md`](schema-core.md) §11 —, chạy định kỳ; lệnh ở §3.6 |
| Ai đó **sửa nội dung** một script đã áp | Tên file không đổi nên câu đối chiếu ở §3.4 vẫn khớp | `checksum_sha256` ở §3.2 — đây chính là lý do cột đó tồn tại |

> 🛑 **Bảng lịch sử migration là thứ KHÔNG được đụng tay.** Nếu
> app từ chối khởi động, đường đúng là **chạy script**, không phải sửa bảng lịch sử.

> 📖 Lý do, bẫy, ví dụ mở rộng: [`script-runbook.md`](../wiki-core/be/ly-do/script-runbook.md) §5.5

---

## 6. Môi trường dev — cùng đường với §3.3

**Mỗi dev dùng một database cục bộ** ([`../adr/0110-db-cuc-bo-moi-dev-gia-tri-dev-cong-khai-trong-git-hoan-db-chung.md`](../adr/0110-db-cuc-bo-moi-dev-gia-tri-dev-cong-khai-trong-git-hoan-db-chung.md)). `appsettings.Development.json` đã mang sẵn chuỗi kết nối, thư mục kho tệp và hai mật khẩu bootstrap, khớp tệp `database/dev/tao-db-local.sql` — giá trị dev công khai ([`../quy-uoc/repo-artifact.md`](../quy-uoc/repo-artifact.md) §6.1). Clone về, chạy lệnh một chạm dưới — hay năm bước tay —, là BE kết nối được; không phải đặt `user-secrets` nào.

**Database dev dùng chung tạm hoãn, chưa áp dụng.** Luật của nó giữ nguyên cho lúc nhóm dựng lại: [`../adr/0098-giai-ma-o-buoc-dung-options-mot-db-dev-chung-khoa-dev-trong-git.md`](../adr/0098-giai-ma-o-buoc-dung-options-mot-db-dev-chung-khoa-dev-trong-git.md), [`../adr/0099-luat-van-hanh-db-dev-chung.md`](../adr/0099-luat-van-hanh-db-dev-chung.md), [`../adr/0104-tai-khoan-ung-dung-cua-dev-tren-db-chung-tao-qua-man-quan-tri.md`](../adr/0104-tai-khoan-ung-dung-cua-dev-tren-db-chung-tao-qua-man-quan-tri.md).

**Lệnh một chạm** — `scripts/dev/ap-db-dev.sh` ([ADR-0136](../adr/0136-cai-database-trong-bang-mot-lenh-bash-cap-quyen-va-nghiem-thu-thanh-tep-sql-tu-choi-database-khong-trong.md)
quyết định 7). **Người dùng chạy**, từ gốc repo trong Git Bash, khi Postgres trên máy đã chạy — container Postgres dev (đoạn dưới), hay
Postgres cài sẵn:

```bash
bash scripts/dev/ap-db-dev.sh
```

| Database dev | Lệnh làm |
| --- | --- |
| Chưa có | `database/dev/tao-db-local.sql` bằng tài khoản quản trị cụm — thay cho §3.3 bước 1 —, rồi lệnh cài ở chế độ thường — §3.3 bước 2, 3 và nghiệm thu —, rồi `core bootstrap` qua `dotnet run` một lần, rồi `database/van-hanh/nghiem-thu-sau-bootstrap.sql`. Thiếu `dotnet` hay thiếu project API thì dừng trước lệnh ghi đầu tiên |
| Đã có | Câu kiểm *đang ở đâu, là ai*, kiểm gói `unaccent`, áp **từng** script còn thiếu bằng `coreandskill_owner` (§3.4), so checksum (§3.5), rồi `cap-quyen.sql` và `nghiem-thu.sql`. `core.tenant` rỗng thì chạy `core bootstrap` như nhánh *Chưa có*; rồi **luôn** chạy `nghiem-thu-sau-bootstrap.sql` (chỉ đọc). Có đơn vị thì không bootstrap lại — [ADR-0157](../adr/0157-database-core-va-module-da-tach-du-an-ha-nguon-them-module-theo-mot-muc-runbook-may-dev-mot-lenh-vao.md) quyết định 8 |

- **Biến**, mặc định theo hàng *Biến của §3.3* ở bảng *Chỗ* dưới: `PGHOST` — chỉ nhận `localhost`, `127.0.0.1`, `::1` —, `PGADMIN`,
  `PGDATABASE`; `PGPORT` khi Postgres không ở `5432` — đổi cổng thì đổi cả chuỗi kết nối ở `appsettings.Development.json`.
- **Mật khẩu**: lệnh hỏi một lần, bằng ô ẩn, mật khẩu tài khoản quản trị cụm. Mật khẩu `coreandskill_owner` nó đọc từ
  `tao-db-local.sql` — nguồn duy nhất của giá trị dev công khai; lệnh cài không biết giá trị đó (ADR-0110).
- **Kho tệp**: lần bootstrap trong lệnh trỏ `Core:File:RootPath` vào thư mục tạm. Thư mục thật cho lúc chạy BE — bước 4 của bảng
  làm tay dưới — vẫn phải có: `bash scripts/dev/chuan-bi-may-dev.sh`.
- **Mã thoát**: `0` xong · `1` dừng, dòng `DUNG — …` · `2` không chạy được, chưa ghi gì.
- **Lệnh cài hỏng** ở nhánh *chưa có*: role đã có, database có thể dở dang — xoá database (*Dựng lại từ đầu khi lỡ tay* dưới) rồi
  chạy lại.
- **Bootstrap lỗi**: database đã cài và qua nghiệm thu. Sửa nguyên nhân rồi chạy lại lệnh một chạm — nhánh *đã có* thấy `core.tenant` còn rỗng thì bootstrap lại, rồi nghiệm thu sau bootstrap. Tên
  database mặc định đọc từ câu `CREATE DATABASE` của `tao-db-local.sql`; `PGDATABASE` đặt tay thắng.

> 🚧 **ĐÃ CHỐT — ĐANG THI CÔNG.** `scripts/dev/ap-db-dev.sh` viết theo ADR-0136 quyết định 7 — chuỗi `DATABASE DEV CHƯA CÓ` —, mới
> qua `bash -n`: **chưa ai chạy**. Phần nó gọi thì có test — hàng *§6 — đường máy dev* ở bảng trạng thái đầu tệp.

**Làm tay** — công cụ đồ hoạ, hay khi không chạy được lệnh trên:

| # | Việc | Nối vào database | Tài khoản — mật khẩu |
| --- | --- | --- | --- |
| 1 | `database/dev/tao-db-local.sql`, **thay cho** §3.3 bước 1 — tạo `coreandskill_owner`, `coreandskill_app` với mật khẩu trùng tên role, rồi database `coreandskill_dev` | `postgres` | `postgres` — mật khẩu đặt lúc cài Postgres trên máy đó; container Postgres dev: `dev` |
| 2 | Câu kiểm *đang ở đâu, là ai* (§3.3 bước 2), rồi từng tệp `database/scripts/core/*.sql` theo thứ tự tên, rồi `database/scripts/modules/*/*.sql` nếu có. Câu kiểm phải ra `coreandskill_dev`, `coreandskill_owner` | `coreandskill_dev` | `coreandskill_owner` — trùng tên role |
| 3 | Câu kiểm như bước 2, rồi — **cùng phiên** — `SET coreandskill.vai_chu = 'coreandskill_owner'` và `SET coreandskill.vai_ung_dung = 'coreandskill_app'`, rồi `database/van-hanh/cap-quyen.sql`, rồi `database/van-hanh/nghiem-thu.sql` — §3.6. Tên role là tên trong `database/dev/tao-db-local.sql`; dự án đã đổi tên thì dùng tên đó | `coreandskill_dev` | `coreandskill_owner` — trùng tên role |
| 4 | Tạo thư mục kho tệp `C:\CoreAndSkillData\files` — đường dẫn ở `Core:File:RootPath` của `appsettings.Development.json`. Core **không** tự tạo; thiếu thì API không khởi động ([`../wiki-core/be/14-file-storage.md`](../wiki-core/be/14-file-storage.md) §2) | — | Người dùng máy |
| 5 | Lệnh bootstrap — §3.3 bước 5 —, rồi `database/van-hanh/nghiem-thu-sau-bootstrap.sql` | `coreandskill_dev` | Bootstrap: `coreandskill_app` — ứng dụng tự nối bằng chuỗi kết nối của `appsettings.Development.json`, không gõ. Tệp nghiệm thu: `coreandskill_owner` |

Bảng dùng chung cho `psql` và công cụ đồ hoạ; mọi kết nối tới `localhost`, cổng `5432` — cổng trong chuỗi kết nối đó. Ở DBeaver hay pgAdmin, bước 1 và bước 2–3 là **hai kết nối riêng**: không chạy bước 2 trên kết nối vừa chạy bước 1.

Bước 2 trên database trống chạy bằng `coreandskill_owner` như bảng ghi: các tệp có `0001`–`0007`. Database dev đã áp, chỉ còn thiếu script mang khối tự chặn — đường §3.4 — thì chạy được bằng `postgres` (§3.1 *Tài khoản chạy script*), trên một kết nối tới `coreandskill_dev`: kết nối tới database `postgres` thì khối dừng với `sai database` — trừ khi database đó đã lỡ nhận script, đoạn *Lỡ chạy nhầm* dưới.

Bước 2, 3, 5 chạy **đúng lệnh và đúng bảng nghiệm thu** của bản cài thật. Không có tệp `.sql` dữ liệu riêng cho dev: đơn vị và tài khoản vẫn do lệnh bootstrap tạo. BE chạy bằng `coreandskill_app`, không bằng `postgres` — không mã nào của BE từ chối chạy bằng siêu quản trị.

| Chỗ | Máy dev |
| --- | --- |
| Postgres | Container Postgres dev (đoạn dưới), hoặc Postgres đã cài sẵn. **Không** dùng `docker-compose.yml` ở gốc repo: tệp đó là bản cài thật (§3.3, *Bản cài Compose*) — không mở cổng Postgres ra máy, cần tên miền và chứng chỉ cho Caddy; máy dev chỉ mượn phiên bản Postgres của nó |
| Biến của §3.3 | `PGHOST=localhost`, `PGADMIN=postgres`, `PGDATABASE=coreandskill_dev` |
| Chạy bằng `psql` | `psql --version` phải in ra phiên bản. Khối lệnh của tệp này viết cho bash — PowerShell, cmd không chạy nguyên văn; trên Windows dùng Git Bash. Windows không thấy `psql` dù đã cài Postgres, hoặc dùng công cụ đồ hoạ: [`script-runbook.md`](../wiki-core/be/ly-do/script-runbook.md) §6 |
| Máy dev không chạy Windows | Đè `Core:File:RootPath` bằng `user-secrets` — đường dẫn `C:/…` ở đó không phải đường dẫn tuyệt đối |
| Chữ tiếng Việt ở console Windows | Lệnh `core …` và log của BE in tiếng Việt; console Windows mặc định dùng code page OEM nên chữ có dấu thành ký tự lạ hay `?`, ở cả Windows Terminal. BE tự chuyển console sang UTF-8 khi chạy trên Windows và đầu ra **không** bị chuyển hướng. Đầu ra đi qua ống (`\|`) hay vào tệp (`>`) thì BE không đổi gì — chạy `[Console]::OutputEncoding = [Text.Encoding]::UTF8` trong cửa sổ PowerShell đó trước lệnh; `cmd` dùng `chcp 65001`. Vẫn ra ô vuông thì phông của console thiếu chữ Việt — đổi sang Consolas hay Cascadia Mono |

**Container Postgres dev:** tham số — tên container, mật khẩu quản trị `dev`, cổng chỉ mở ở `127.0.0.1` — nằm ở `scripts/dev/dung-may-dev.sh`, khối chú thích `Container Postgres dev` ([ADR-0157](../adr/0157-database-core-va-module-da-tach-du-an-ha-nguon-them-module-theo-mot-muc-runbook-may-dev-mot-lenh-vao.md) quyết định 9); lệnh vào của máy dev — [`../quy-uoc/chay-may-dev.md`](../quy-uoc/chay-may-dev.md), đoạn *Lệnh vào* — hỏi `y/N` rồi tạo hay bật. Postgres cài sẵn thì không cần container.

> ⚠️ **Chưa ai chạy trọn đường máy dev trên một máy sạch** — lệnh một chạm lẫn năm bước tay. Chưa kiểm: chạy `tao-db-local.sql` trong công cụ đồ hoạ thay cho `psql`. `CREATE DATABASE` không chạy được trong một khối transaction — công cụ gửi cả tệp đi như một lệnh thì có thể gặp lỗi đó; khi đó chạy riêng câu cuối của tệp.

**Không chạy `tao-db-local.sql` trên máy chủ dùng chung hay bản cài thật.** Mật khẩu trong đó công khai trên GitHub. Postgres của máy dev mà nhận kết nối có mật khẩu từ mạng thì ai trong mạng đó cũng vào được database này — nên container Postgres dev chỉ mở cổng trên `127.0.0.1`, và Postgres cài sẵn giữ `listen_addresses = 'localhost'`.

**Dựng lại từ đầu khi lỡ tay:** `dropdb -h "$PGHOST" -U "$PGADMIN" "$PGDATABASE"`, rồi chạy lại lệnh một chạm — database chưa có nên nó đi nhánh dựng từ đầu —, hay làm lại từ bước 1 của bảng làm tay — tệp đặt lại mật khẩu cho role đã có và tạo lại database. Chạy tệp khi database còn đó thì câu cuối báo *"already exists"*; bỏ qua lỗi đó.

**Lỡ chạy nhầm vào database `postgres` — chỉ dùng trên máy dev.** Dấu hiệu: ở database `postgres`, `SELECT nspname FROM pg_namespace WHERE nspname = 'core'` ra một dòng. Dọn bằng `postgres`, nối vào database `postgres`:

```sql
DO $$
BEGIN
  IF current_database() <> 'postgres' THEN
    RAISE EXCEPTION 'Dang o database %, khong phai postgres - DUNG', current_database();
  END IF;
  DROP SCHEMA IF EXISTS core CASCADE;
END $$;
```

Vòng module cũng chạy nhầm thì thêm `DROP SCHEMA IF EXISTS <schema của module> CASCADE;` vào khối. Đã chạy tới Core `0009` thì extension `unaccent` nằm ở schema `public` của database `postgres`, ngoài schema `core`: thêm `DROP EXTENSION IF EXISTS unaccent;` — trừ khi database đó đã có extension này từ trước. Rồi làm lại từ bước 2 trên đúng kết nối. Nhầm tài khoản trên đúng database — phép `[B2-chu-bang]` ở bảng nghiệm thu §3.3 đỏ: dựng lại từ đầu.

> 📖 Lý do, bẫy, ví dụ mở rộng: [`script-runbook.md`](../wiki-core/be/ly-do/script-runbook.md) §6

---

## 7. Checklist trước khi chạy script trên PRODUCTION

Chạy theo thứ tự. **Không bỏ bước nào**, kể cả với script "chỉ thêm một index".

### 7.1 Trước — chuẩn bị

| ☐ | Việc | PASS |
| --- | --- | --- |
| ☐ | **Backup database**, và **kiểm tra khôi phục được** trên một database khác | Khôi phục xong, đếm được số dòng của một bảng lớn |
| ☐ | Đọc **toàn bộ** script sắp chạy, từ dòng đầu tới dòng cuối | Không có `DROP`/`TRUNCATE`/`DELETE` ngoài dự kiến |
| ☐ | Chạy script trên **bản sao production** trước | Không lỗi; đo được thời gian chạy |
| ☐ | Xác nhận đây là bước nào trong quy trình thay đổi phá vỡ ở [`../wiki-core/be/13-core-data-migration.md`](../wiki-core/be/13-core-data-migration.md) §4 | Điều kiện ở cột *Sang bước kế khi* của bước liền trước đã đạt |
| ☐ | Đối chiếu script còn thiếu bằng lệnh ở §3.4 | Danh sách khớp với thứ định chạy |
| ☐ | Ước lượng thời gian khoá bảng | Có `ALTER COLUMN … TYPE` hoặc `SET NOT NULL` trên bảng lớn ⇒ cần cửa sổ bảo trì |
| ☐ | Xác nhận connection string trỏ đúng database, đúng tài khoản | Câu kiểm *đang ở đâu, là ai* ở §3.3 bước 2 ra database production, tài khoản được phép chạy mọi file sắp áp theo §3.1 *Tài khoản chạy script*, địa chỉ máy chủ production |

> 📖 Lý do, bẫy, ví dụ mở rộng: [`script-runbook.md`](../wiki-core/be/ly-do/script-runbook.md) §7

### 7.2 Trong khi chạy

| ☐ | Việc |
| --- | --- |
| ☐ | Chạy **từng file một**, `-v ON_ERROR_STOP=1`, đọc kết quả từng file trước khi sang file kế |
| ☐ | Lưu toàn bộ output ra file: `psql … -f script.sql 2>&1 \| tee logs/apply-$(date +%F-%H%M).log` |
| ☐ | Có lỗi ⇒ **DỪNG**. Không chạy file tiếp theo, không "thử lại xem sao" |

### 7.3 Sau — nghiệm thu

| ☐ | Việc | PASS |
| --- | --- | --- |
| ☐ | `SELECT script_name, applied_at FROM core.schema_script_history ORDER BY id DESC LIMIT 5` | Có dòng của script vừa chạy |
| ☐ | Chạy lại `database/van-hanh/cap-quyen.sql`, rồi `database/van-hanh/nghiem-thu.sql` — phép của [`schema-core.md`](schema-core.md) §11 và luật M13; lệnh ở §3.6 | Cả hai thoát 0 |
| ☐ | Khởi động lại app | Lên được — tức phép kiểm §5.1 đã qua |
| ☐ | Gọi thử một endpoint chạm bảng vừa đổi | Trả đúng, không 500 |
| ☐ | Đọc log 15 phút đầu | Không có cảnh báo *"Database di TRUOC code"* ngoài dự kiến |

### 7.4 Ba thứ TUYỆT ĐỐI không làm trên production

| Không làm | Vì sao |
| --- | --- |
| Sửa script cho khớp lỗi rồi chạy tiếp | Script trong repo và thứ đã chạy trên DB sẽ khác nhau, và checksum ở §3.2 sẽ tố cáo điều đó sau — nhưng lúc đó đã muộn |
| Chạy `dotnet ef database update` | Bị chặn bằng máy, và đi ngược §0. Nó cũng bỏ qua bước ghi `schema_script_history` |
| Chạy một script từ nhánh chưa merge | Nó có thể bị đổi số thứ tự lúc merge (§2.1), và khi đó database mang một tên script không tồn tại trong repo |

---

## 8. Khôi phục mật khẩu tài khoản vận hành hệ thống

Lệnh của mục này còn là đường **đá mọi phiên** của tài khoản vận hành khi nghi nó bị chiếm: mật khẩu mới đổi security stamp, mọi
phiên đang mở trả 401 ở request kế tiếp. Không ai trong ứng dụng buộc tài khoản vận hành đăng xuất được
([`../adr/0160-dang-xuat-xoay-security-stamp-huy-moi-phien-quan-tri-buoc-dang-xuat-mot-nguoi-khong-them-bang-phien.md`](../adr/0160-dang-xuat-xoay-security-stamp-huy-moi-phien-quan-tri-buoc-dang-xuat-mot-nguoi-khong-them-bang-phien.md) mục *Hệ quả*).

Tài khoản vận hành (`superadmin`, mang `is_system_operator`) quên mật khẩu thì **không ai trong ứng
dụng đặt lại hộ được** ([`../adr/0029-dat-lai-mat-khau-ho-va-khoi-phuc-xuyen-don-vi.md`](../adr/0029-dat-lai-mat-khau-ho-va-khoi-phuc-xuyen-don-vi.md)).
Đường duy nhất là **một lệnh chạy tay trên máy chủ** — lệnh con của cùng runner với lệnh bootstrap
([`../adr/0023-dich-vu-tao-don-vi-dung-chung.md`](../adr/0023-dich-vu-tao-don-vi-dung-chung.md)).

| # | Việc |
| --- | --- |
| 1 | Đặt mật khẩu mới vào nguồn giá trị như §3.3 bước 4 — máy dev: `user-secrets`; bản cài thật: nguồn bí mật của môi trường. Tên khoá: cùng chỗ khai với §3.3 bước 4. 🛑 Máy dev mà chuỗi kết nối trỏ database trên máy khác thì **không được bỏ bước này**: bỏ nó thì lệnh vẫn chạy, và tài khoản vận hành trên database đó nhận mật khẩu dev công khai — đọc được trên GitHub |
| 2 | Chạy lệnh dưới, một lần |

```bash
dotnet run --project src/BE/CoreAndSkill.Api -- core reset-operator-password
```

| Tính chất | Vì sao |
| --- | --- |
| **Khoá tên đăng nhập hay khoá mật khẩu không có giá trị, hoặc một lệnh ghi của Identity hỏng ⇒ dừng, thoát mã 1, không ghi gì** | Cùng lý do với lệnh bootstrap (§3.3 bước 5). Lệnh ghi hỏng thì lệnh dừng ngay ở đó, không ghi nhật ký — [`../adr/0096-lenh-ghi-usermanager-kiem-ket-qua-hong-thi-dung.md`](../adr/0096-lenh-ghi-usermanager-kiem-ket-qua-hong-thi-dung.md) |
| **Máy dev: vế *khoá không có giá trị* ở dòng trên không bắn với lệnh `dotnet run`.** Quên bước 1 thì lệnh đặt mật khẩu dev công khai và thoát mã 0 | Lệnh chỉ kiểm hai khoá có giá trị, không kiểm mật khẩu có mới — `src/BE/Core/CoreAndSkill.Core.Web/Commands/CoreCommandRunner.cs`, hàm `RunResetOperatorPasswordAsync`, chuỗi `string.IsNullOrWhiteSpace(options.OperatorPassword)`. `dotnet run` chạy ở môi trường Development — `src/BE/CoreAndSkill.Api/Properties/launchSettings.json`, chuỗi `"ASPNETCORE_ENVIRONMENT": "Development"` — và môi trường đó nạp `appsettings.Development.json`, tệp mang giá trị dev công khai cho khoá này ([`../quy-uoc/repo-artifact.md`](../quy-uoc/repo-artifact.md) §6.1) |
| **Mật khẩu đi qua `UserManager`, không qua SQL** | Không hàm SQL nào sinh được chuỗi băm hợp lệ ([`schema-core.md`](schema-core.md) §4.1). Mật khẩu mới phải đạt chính sách mật khẩu như ở mọi môi trường (luật S9) |
| **Chạy bằng `coreandskill_app`** | Cùng chuỗi kết nối với ứng dụng — bảng quyền ở §3.6 |

Hành vi còn lại của lệnh — phiên đang mở, nhật ký kiểm toán, cờ đổi mật khẩu — theo ADR-0023.

**Nghiệm thu:**

| Kiểm | Mong đợi |
| --- | --- |
| Đăng nhập tài khoản vận hành bằng mật khẩu mới, chọn mục đơn vị hệ thống ở ô đơn vị | Thành công, và `mustChangePassword` là `true` |
| Đăng nhập bằng mật khẩu cũ | Trượt |

> 📖 Lý do, bẫy, ví dụ mở rộng: [`script-runbook.md`](../wiki-core/be/ly-do/script-runbook.md) §8

---

## 9. Seed lại dữ liệu mặc định cho mọi đơn vị — khi lắp module mới

> ✅ **CÓ THẬT** (đối chiếu 2026-11-17, đọc tệp — [ADR-0157](../adr/0157-database-core-va-module-da-tach-du-an-ha-nguon-them-module-theo-mot-muc-runbook-may-dev-mot-lenh-vao.md) quyết định 11–16). Động từ: `src/BE/Core/CoreAndSkill.Core.Web/Commands/CoreCommandRunner.cs`, chuỗi `case "seed-tenant-defaults":` và hàm `RunSeedTenantDefaultsAsync`. Hàm ghi chung với lệnh tạo đơn vị: `src/BE/Core/CoreAndSkill.Core.Infrastructure/Tenants/TenantProvisioningService.cs`, chuỗi `ApplyMissingSeedAsync(tenant.IsSystem, ct)` — hai chỗ gọi; mục menu đã xoá mềm tính là có — chuỗi `.IgnoreQueryFilters([CoreQueryFilters.SoftDeleteKey])`. Test: `src/BE/Tests/CoreAndSkill.Core.IntegrationTests/Tenants/SeedTenantDefaultsDatabaseTests.cs` (`RequiresDocker`, gọi thẳng service) và `SeedTenantDefaultsCommandTests.cs` cùng thư mục (vòng của runner, không database) — phiên chính báo xanh 2026-11-17; CI chưa chạy. **Chưa ai chạy** lệnh trên một bản cài thật.

Lắp một module mới vào bản cài **đã có đơn vị**: script schema của module (§3.4) mang khoá quyền,
nhưng vai trò, ánh xạ quyền và menu của module cho từng đơn vị do nguồn seed ghi — chỉ chạy lúc tạo
đơn vị. Lệnh dưới ghi phần seed còn thiếu cho **mọi** đơn vị — nghiệp vụ, hệ thống, đang ngưng —, qua
cùng hàm mà lệnh tạo đơn vị dùng; định nghĩa gốc ở
[`../quy-uoc/be-architecture.md`](../quy-uoc/be-architecture.md) §3, bảng *Lệnh của runner*.

Khoá cấu hình: **không có**. Chạy sau §3.4 và sau khối cấp quyền §3.6, một lần sau mỗi lần lắp module.

```bash
(cd src/BE && dotnet run --project CoreAndSkill.Api -- core seed-tenant-defaults --dry-run)   # xem trước, không ghi
(cd src/BE && dotnet run --project CoreAndSkill.Api -- core seed-tenant-defaults)
docker compose run --rm api core seed-tenant-defaults                                         # bản cài Compose
```

| Tính chất | Vì sao |
| --- | --- |
| **Idempotent theo khoá** — vai trò theo tên, mục menu theo mã; có rồi thì bỏ qua. Mục menu đã xoá mềm cũng tính là có, không dựng lại | Cùng lý do với lệnh bootstrap (§3.3 bước 5): chạy lại là phản xạ đúng |
| **Ánh xạ quyền chỉ cho vai trò chính lần chạy này vừa tạo** | Quản trị đơn vị có thể đã bỏ bớt quyền của vai trò đã có; lệnh không cấp lại |
| **Mỗi đơn vị một transaction** | Một đơn vị hỏng không kéo đơn vị khác về nửa chừng; chạy lại thì đơn vị đã xong bị bỏ qua |
| **Kiểm nguồn seed và khoá quyền trước dòng ghi đầu tiên** | Khoá quyền mà seed nhắc chưa có trong `core.permission` — chưa áp script của module — thì dừng, không ghi gì |
| **Chạy bằng tài khoản ứng dụng** | Cùng chuỗi kết nối với ứng dụng — bảng quyền ở §3.6 |

Dòng 1 và dòng 3 của bảng là luật **E22** ([`../RULES-BE.md`](../RULES-BE.md) §4), áp từ lượt dựng lệnh này — lệnh chưa có code không làm chúng thành đích đến.

**Đầu ra:** mỗi đơn vị, mỗi nguồn seed một dòng — số vai trò, ánh xạ, mục menu đã thêm —; cuối cùng một dòng tổng và số
đơn vị hỏng. Đơn vị có dòng thêm thì có **một** dòng nhật ký kiểm toán, mã `core.tenant.seed_defaults`; `--dry-run` không ghi gì.
Mã thoát: `0` mọi đơn vị xong, kể cả không thêm gì · `1` kiểm đầu hỏng — chưa ghi gì —, hoặc ít nhất một đơn vị hỏng — đơn vị
khác đã ghi: sửa nguyên nhân, chạy lại.

**Nghiệm thu:**

| Kiểm | Mong đợi |
| --- | --- |
| Đăng nhập một đơn vị đã có từ trước | Menu của module mới xuất hiện với tài khoản có quyền |
| Chạy lại lệnh | Mọi dòng đầu ra báo thêm 0; `SELECT count(*) FROM core.app_role` không đổi |
| `database/van-hanh/nghiem-thu-sau-bootstrap.sql` (§3.3) | Thoát 0 |

---

## 10. Phát lại bản ghi outbox chết

Bản ghi `core.outbox_message` chạm ngưỡng thử lại mang `status = 'dead'` và bộ phát không tự chạm nữa
([`../wiki-core/be/12-notifications.md`](../wiki-core/be/12-notifications.md) §2.5). Sau khi sửa nguyên
nhân (đọc `last_error`), phát lại bằng lệnh dưới; định nghĩa gốc ở
[`../quy-uoc/be-architecture.md`](../quy-uoc/be-architecture.md) §3, bảng *Lệnh của runner*.

Khoá cấu hình: **không có**. Chọn đối tượng bằng tham số sau động từ.

```bash
# Một dòng
dotnet run --project src/BE/CoreAndSkill.Api -- core outbox-replay --id <id>

# Mọi dòng đang dead
dotnet run --project src/BE/CoreAndSkill.Api -- core outbox-replay --all-dead
```

| Tính chất | Vì sao |
| --- | --- |
| **Chỉ chạm dòng `dead`** — `--id` trỏ dòng ở trạng thái khác ⇒ dừng, không ghi gì | Phát lại một dòng `pending` hay `done` là phát trùng |
| **Đặt `status = 'pending'`, `attempt_count = 0`**; bộ phát nhặt ở nhịp quét kế | Không gọi bên nhận ngay trong lệnh — cùng đường phát với mọi dòng khác |
| **Mỗi dòng phát lại một dòng nhật ký kiểm toán** | Phát lại là thao tác vận hành có hậu quả nghiệp vụ; danh sách việc phải ghi ở [`../wiki-core/be/10-data-retention.md`](../wiki-core/be/10-data-retention.md) §5.4 |
| **Chạy bằng `coreandskill_app`** | Cùng chuỗi kết nối với ứng dụng — bảng quyền ở §3.6 |

Ba dòng đầu bảng là luật **E23** ([`../RULES-BE.md`](../RULES-BE.md) §4).

**Nghiệm thu:**

| Kiểm | Mong đợi |
| --- | --- |
| `SELECT count(*) FROM core.outbox_message WHERE status = 'dead'` sau `--all-dead` | `0` |
| `/health/ready` sau một nhịp quét | Không còn `Degraded` vì bản ghi `dead` |

---

## 11. Bù dữ liệu cho bản cài đã có — thư mục `bu-du-lieu/`

Service tạo đơn vị chỉ seed lúc tạo (§1), nên bản cài bootstrap **trước** một lượt đổi mục seed không có thay đổi đó.
Tệp ở `database/bu-du-lieu/` bù đúng chỗ ấy. Khác script schema ở bốn điểm:

| | Script schema — `scripts/` | Bù dữ liệu — `bu-du-lieu/` |
| --- | --- | --- |
| Ai nhặt | Vòng lặp §3.3, §3.4 | Không vòng nào — người dùng chạy tay từng tệp, theo điều kiện ở mục con của tệp; agent chỉ viết |
| Bản cài mới | Chạy mọi tệp | **Không** chạy: lệnh bootstrap đã seed theo nguồn seed hiện hành |
| `core.schema_script_history` | Ghi một dòng | **Không** ghi — "đã chạy chưa" đọc ở chính dòng dữ liệu, bằng câu nghiệm thu |
| Chạy lại | Khối lịch sử `ON CONFLICT DO NOTHING` | Tệp tự thấy việc đã xong ở chính dòng dữ liệu, không ghi gì |

### Tính chất bắt buộc của tệp bù dữ liệu — định nghĩa gốc

Áp cho mọi tệp dưới `database/bu-du-lieu/`, của Core hay của module:

1. **Khối tự chặn** ở §3.1, chép nguyên văn, ngay sau `START TRANSACTION;`. Nối nhầm database, hay nối bằng tài khoản không
   đóng được vai chủ schema `core`, thì tệp dừng trước mọi lệnh ghi và transaction không để lại gì.
2. **Chạy lại không ghi gì.** Tệp nhận ra việc đã xong bằng chính dòng dữ liệu và báo ra bằng `NOTICE` — không im lặng.
3. **Không ghi `core.schema_script_history`.**
4. **Kết quả khớp nguồn seed C#** sau khi các tệp chạy theo thứ tự ở mục con. Cột audit ghi tác nhân `system`, như dòng do
   lệnh bootstrap ghi. Tệp cũ lệch nguồn seed vì không được sửa (tính chất 5) thì tệp sau đưa về.
5. **Tệp đã chạy ở bản cài nào thì không sửa nội dung** — đổi bằng tệp mới.
6. **Test chạy chính tệp.** Một integration test PostgreSQL thật chạy tệp hai lần rồi so kết quả với nguồn seed, để giá trị
   trong SQL không lệch giá trị trong C#.
7. **Tệp đảo** — chỉ chạy khi hoàn lô của nó — dừng trước mọi lệnh ghi khi phiên chưa đặt khoá `coreandskill.xac_nhan_dao`
   bằng đúng tên tệp, bỏ đuôi `.sql`.

> ⚠️ **Rủi ro đã biết, chưa canh — khối xác nhận của tính chất 7 bị đặt sẵn.** Hôm nay không tệp đảo nào chịu rủi ro này;
> tệp đảo đầu tiên về sau mang nó. Khối đọc
> `current_setting('coreandskill.xac_nhan_dao', true)`: giá trị có hiệu lực của phiên, không biết nó tới từ đâu.
> `ALTER DATABASE <database> SET coreandskill.xac_nhan_dao = '<tên tệp>'` — chủ database làm được —, `ALTER ROLE … SET`, cấu hình máy
> chủ hay `PGOPTIONS` cố định trong shell đều đặt sẵn giá trị cho mọi phiên mới: từ đó tệp đảo đúng tên chạy không cần câu `SET`, và
> vòng lặp ở cảnh báo *Không chạy cả thư mục theo số* dưới chạy luôn nó. Không phép nào canh. Hôm nay canh bằng người vận hành:
> chỉ đặt khoá này bằng `SET` trong phiên chạy tệp. Cách canh đề xuất, **chưa chốt — chờ người dùng**, cả hai chưa đo trên
> PostgreSQL thật: (a) khối xác nhận đọc giá trị, chạy `SET LOCAL coreandskill.xac_nhan_dao TO DEFAULT`, đọc lại — vẫn bằng tên tệp
> thì giá trị tới từ một mặc định bền, tệp dừng; phủ mọi nguồn ở trên. (b) tệp nghiệm thu báo lệch khi `pg_db_role_setting` có dòng
> mang khoá này; chỉ phủ hai câu `ALTER`, và chỉ khi có người chạy tệp.

Gốc: tính chất 1–4, 6 là [ADR-0122](../adr/0122-don-vi-he-thong-duoc-seed-mot-muc-menu-toi-he-thong-don-vi-moi-tai-khoan-cua-no-mang-co-van-hanh.md)
điểm 5; tính chất 5 là [ADR-0132](../adr/0132-nen-giao-dien-nxt-token-ba-tang-mot-mat-do-gon-layer-khai-mot-lan-lop-noi-top-layer-font-plus-jakarta-icon-tabler-chep-vao-repo.md)
quyết định 14 bước 3; tính chất 7 ở [nhật ký quyết định](../adr/nhat-ky-quyet-dinh.md) 2026-11-10. Repo hôm nay không có
tệp bù nào; luật giữ cho tệp về sau ([ADR-0156](../adr/0156-repo-core-chi-giu-script-dung-database-core-go-tep-bu-du-lieu-database-tu-seed-cu-dung-lai.md)
quyết định 3). Tính chất riêng một tệp — như dừng khi bản cài chưa bootstrap — nằm ở mục con của tệp đó.

### Cách chạy — chung cho mọi tệp

| Chỗ | Cách |
| --- | --- |
| Tài khoản | Tệp mang khối tự chặn (§3.1), nên `postgres` hay `coreandskill_owner` đều được — hàng đầu bảng *Tài khoản chạy script*. `coreandskill_app` thì tệp dừng với `khong dong duoc vai` |
| Nối vào | Database ứng dụng; câu kiểm *đang ở đâu, là ai* (§3.3 bước 2) trước. Nối nhầm database thì tệp dừng với `sai database` |
| DBeaver, pgAdmin | Mở tệp trên kết nối tới database ứng dụng, bấm **Execute script** (`Alt+X` ở DBeaver) — tệp có nhiều câu, `Ctrl+Enter` chỉ chạy một. DBeaver hiện `NOTICE` ở khung output của trình soạn SQL — chưa ai kiểm trên máy này; không thấy thông báo thì đọc kết quả bằng câu nghiệm thu |
| BOM | Tệp mang BOM UTF-8 như script schema — cảnh báo BOM ở §3.3 bước 2 áp nguyên, cả khi đưa tệp qua stdin |
| Bản cài Compose | `docker-compose.yml` chỉ gắn `./database/scripts` vào `db`, nên `-f` trong container không thấy tệp: đưa tệp qua stdin, `-T` bắt buộc. Đổi lệnh theo bảng *Bản cài Compose* ở §3.3 — không `-h`, `PGDATABASE` bằng `POSTGRES_DB` của `.env`. **Chưa ai chạy** đường này với tệp bù dữ liệu |

```bash
# Máy có psql nối thẳng tới cụm. Thay <tên tệp> bằng tên ở mục con.
psql -h "$PGHOST" -U postgres -d "$PGDATABASE" -v ON_ERROR_STOP=1 \
     -f database/bu-du-lieu/<tên tệp>.sql

# Bản cài Compose, ở gốc repo — CHƯA AI CHẠY. PGDATABASE là POSTGRES_DB của .env.
docker compose exec -T db psql -U postgres -d "$PGDATABASE" -v ON_ERROR_STOP=1 \
     < database/bu-du-lieu/<tên tệp>.sql
```

> 🛑 **Không chạy cả thư mục theo số.** Một vòng kiểu `for f in database/bu-du-lieu/*.sql` — chép từ §3.3 bước 2 — chạy
> luôn tệp đảo ngay sau tệp xuôi của nó. Nhờ tính chất 7, tệp đảo thiếu câu `SET` xác nhận thì dừng ở khối xác nhận, không
> ghi gì — vòng lặp báo lỗi ở tệp đó. Mỗi tệp có điều kiện chạy riêng ở mục con; tệp đảo chỉ chạy khi hoàn lô.

### Database bootstrap từ seed cũ — không có tệp bù

Repo Core không cấp tệp bù nào ([ADR-0156](../adr/0156-repo-core-chi-giu-script-dung-database-core-go-tep-bu-du-lieu-database-tu-seed-cu-dung-lai.md)).
Database bootstrap từ seed cũ có thể mang tên icon cũ ở mục menu Core — FE không vẽ icon cho tên lạ, không lỗi nào báo
([`../contracts/meta-menu.md`](../contracts/meta-menu.md) §1.3) —, hay thiếu mục `he-thong-don-vi` ở một đơn vị
([`../contracts/meta-menu.md`](../contracts/meta-menu.md) §1.7).

**Kiểm** — câu dưới mong đợi **không dòng nào**, và tệp nghiệm thu sau bootstrap (§3.3, *Nghiệm thu từng bước*) thoát 0: phép
`[M17]` đòi **mọi** đơn vị có đúng một mục `/he-thong`, mã `he-thong-don-vi`, khoá `core.tenant.manage`. `[M17]` đỏ vì một đơn vị
thiếu mục thì chạy `core seed-tenant-defaults` (§9) trước — mục nằm ở danh sách chung của Core, lệnh đó thêm nó cho mọi đơn vị
còn thiếu. Danh sách mã và tên cũ cố định cùng câu này; không sửa theo seed về sau.

```sql
SELECT t.code AS don_vi, m.code, m.icon, m.is_deleted
FROM core.menu_item m JOIN core.tenant t ON t.id = m.tenant_id
WHERE m.code IN ('trang-chu', 'quan-tri', 'quan-tri-nguoi-dung', 'quan-tri-vai-tro',
                 'quan-tri-phan-quyen', 'he-thong-don-vi')
  AND (m.icon LIKE 'pi-%'
       OR (m.code = 'quan-tri-nguoi-dung' AND m.icon = 'users')
       OR (m.code = 'quan-tri-vai-tro' AND m.icon = 'shield-check'));
```

| Câu ra dòng, hay `[M17]` còn đỏ, trên | Làm gì |
| --- | --- |
| Máy dev | Đoạn *Dựng lại từ đầu khi lỡ tay* ở §6 — `dropdb`, rồi lệnh một chạm |
| Bản cài khác | Dựng lại bằng lệnh cài ở §3.3, hoặc viết tệp bù theo §11 từ bảng đổi tên ở mục *Chưa đánh tag* của `CHANGELOG.md`, số từ `0006`. Repo không cấp tệp cho đường này |

Rồi đăng nhập **lại** — menu chỉ tải một lần sau đăng nhập — và thấy icon ở mọi mục Core của `Sidebar`.
