---
kind: quyet-dinh
scope: core
verified: chua-doi-chieu
---

# ADR-0157 — Database Core và module đã tách ở cấu trúc, giữ nguyên; dự án hạ nguồn thêm database module theo một mục ở runbook §1.1; làm ngay `core seed-tenant-defaults` và tên hai role qua biến, hai chỗ hở còn lại mở theo kích hoạt; máy dev có một lệnh vào `scripts/dev/dung-may-dev.sh`

> **Trạng thái:** Đã chấp nhận (2026-11-17)
>
> Sửa tại chỗ cùng ngày, trước khi ai dựa vào: người dùng trả lời hai câu hỏi mở *"Làm cả hai ngay"* — quyết định 11–23 thay mục câu hỏi mở ([`nhat-ky-quyet-dinh.md`](nhat-ky-quyet-dinh.md), dòng 2026-11-17 về ADR-0157).

## Bối cảnh

### Người dùng yêu cầu ngày 2026-11-17

Ngay sau [ADR-0156](0156-repo-core-chi-giu-script-dung-database-core-go-tep-bu-du-lieu-database-tu-seed-cu-dung-lai.md), người dùng yêu cầu *"refactor lại script DB"*: *"Giữ DB Core các chức năng cốt lõi của Core; khi clone qua dự án khác thì chỉ cần tập trung vào Modules nghiệp vụ riêng"*. Cùng ngày người dùng thêm: *"Dev khác chỉ cần chạy script được refactor là đủ để chạy project."* Người dùng không yêu cầu gộp chuỗi script `0001`–`0012` thành bản nền.

### Kiểm kê ngày 2026-11-17 — đọc tệp và test, không chạy lệnh database

| Lớp | Đọc được | Tách Core ↔ module? |
| --- | --- | --- |
| Schema, `DbContext` | `src/BE/Core/CoreAndSkill.Core.Infrastructure/Persistence/CoreDbContext.cs`, chuỗi `modelBuilder.HasDefaultSchema(CoreSchema.Name);` — `HasDefaultSchema` duy nhất ngoài thư mục migration. Migration Core ở thư mục `Migrations` cạnh đó. `src/BE/Modules/` không có trên đĩa — chưa module BE nào | Có ở Core; phía module chỉ có luật — [`../kien-truc-core-module.md`](../kien-truc-core-module.md) §5, §7 |
| Thư mục script | `database/scripts/core/` (vùng Core) và `database/scripts/modules/<x>/` (vùng dự án — [`../quy-uoc/repo-artifact.md`](../quy-uoc/repo-artifact.md) §15.5); khuôn tên đánh số theo owner — [`../database/script-runbook.md`](../database/script-runbook.md) §1, §2 | Có |
| Lệnh áp | `database/van-hanh/ham-chung.sh`, hàm `vh_liet_ke_script`, chuỗi `database/scripts/core/*.sql database/scripts/modules/*/*.sql` — lệnh cài và `scripts/dev/ap-db-dev.sh` cùng gọi. Test `RequiresDocker`: `src/BE/Tests/CoreAndSkill.Core.IntegrationTests/Persistence/OperationsInstallScriptTests.cs`, chuỗi `Install_WithAValidModuleScript_AppliesItAfterCore_GrantsDmlOnItsTable_AndKeepsHistoryEqualToFiles` và `Install_WithABrokenModuleScript_ExitsOne_NamingTheFile` | Có — module áp sau Core, không sửa lệnh |
| Cấp quyền | `database/van-hanh/cap-quyen.sql`, chuỗi `WHERE pg_catalog.pg_get_userbyid(n.nspowner) = chu_ung_dung` — vòng trên mọi schema thuộc chủ | Có — schema module được cấp mà không sửa tệp |
| Nghiệm thu | `database/van-hanh/nghiem-thu.sql`: `[S11-4-fk-vuot-schema]` và `[M13-b]` phủ mọi schema; `[S11-2-cot-audit]`, `[S11-3-unique-loc-is-deleted]`, `[S11-5-tenant-id]`, `[S11-6-unique-gom-tenant-id]`, `[B2-chu-bang]` lọc `'core'` — chuỗi `WHERE table_schema = 'core'`, `schemaname = 'core'` | **Một phần** — bảng module không qua năm phép đó |
| Seed Core | `src/BE/Core/CoreAndSkill.Core.Infrastructure/Tenants/CoreTenantSeedSource.cs`: chỉ `trang-chu`, `quan-tri`, ba màn quản trị, `he-thong-don-vi`. Khoá quyền trong `0002`, `0012`: chỉ `core.*` | Có — không nghiệp vụ |
| Seam | `IPermissionCatalogSource`, `ITenantSeedSource` có thật dưới `src/BE/Core/CoreAndSkill.Core.Application/`; khoá quyền của module vào database bằng migration của chính module — [`../database/migration-policy.md`](../database/migration-policy.md) §1, ngoại lệ của E6 | Có cho đơn vị **mới**. Đơn vị **đã có** cần `core seed-tenant-defaults` — 📐, chưa có code ([`../database/script-runbook.md`](../database/script-runbook.md) §9, luật E22) |
| Lịch sử, checksum | Một bảng `core.schema_script_history`, cột `owner`; so checksum của `ap-db-dev.sh` tìm tệp dưới cả `database/scripts` — chuỗi `find database/scripts -name "$name"`. ArchTest B7 chỉ quét `database/scripts/core/` — `src/BE/Tests/CoreAndSkill.ArchTests/PermissionScriptParityTests.cs`, chuỗi `"database", "scripts", "core"`; phía module là B9, B10 — 🕳️, kích hoạt module đầu tiên | Có — theo thiết kế |
| Tên role | `coreandskill_owner`, `coreandskill_app` viết cứng ở `database/cai-dat-db-moi.sh` (chuỗi `OWNER=coreandskill_owner`), `database/van-hanh/cap-quyen.sql` (chuỗi `chu_ung_dung constant text := 'coreandskill_owner'`), `database/van-hanh/nghiem-thu.sql` — vùng Core. Trong khi đó [`../quy-uoc/repo-artifact.md`](../quy-uoc/repo-artifact.md) §15.6 hàng 4 bảo dự án đổi tên hai role | **Không** — làm theo §15.6 thì lệnh cài và cấp quyền hỏng |
| Tệp bù dữ liệu | Runbook §11 áp luật *"cho mọi tệp dưới `database/bu-du-lieu/`, của Core hay của module"*; thư mục đó thuộc vùng Core — khối `core-paths` ở [`../kien-truc-core-module.md`](../kien-truc-core-module.md) §10 | **Không** — tệp bù của module không có chỗ ở vùng dự án |
| Tài liệu cho dự án hạ nguồn | Rải ở runbook §1–§3, migration-policy §1, §4.1, kien-truc §5, §7, repo-artifact §15.5–§15.6 | Không có một chỗ |

### Máy dev hôm nay — hai script

| Việc | `scripts/dev/chuan-bi-may-dev.sh` | `scripts/dev/ap-db-dev.sh` | Còn thiếu |
| --- | --- | --- | --- |
| Kiểm Git Bash, .NET theo `global.json`, Node theo `.nvmrc`, npm | Có | — | — |
| Kiểm `psql` | Chỉ cảnh báo (người dùng DBeaver bỏ qua được) | Thiếu thì dừng | Kiểm Postgres **đang trả lời**; kiểm Docker |
| Chứng chỉ HTTPS dev, thư mục kho tệp, `npm ci` | Có; `npm ci` chạy **mỗi lần** | — | `npm ci` chỉ khi cần |
| Build BE | — | Ngầm trong `dotnet run` của bootstrap, chỉ nhánh *chưa có* | Build trước khi chạm database |
| Database chưa có: tạo, áp, cấp quyền, nghiệm thu, bootstrap, nghiệm thu sau bootstrap | — | Có | — |
| Database đã có: áp phần thiếu, so checksum, cấp quyền, nghiệm thu | — | Có | Chưa bootstrap thì chỉ **in** lệnh; nghiệm thu sau bootstrap chỉ **in** |
| Tên database dev | — | Mặc định viết cứng — chuỗi `PGDATABASE:=coreandskill_dev` | Đọc từ tệp vùng dự án |
| In lệnh chạy BE, FE | Có | Có, một phần | Tài khoản đăng nhập |
| Một lệnh cho cả hai | — | — | Thiếu: README ghi hai lệnh, năm bước — dòng nhật ký 2026-11-17 *Đường ngắn chạy máy mới* |

## Quyết định

Kiến trúc sư chốt, theo yêu cầu người dùng ngày 2026-11-17:

### Database — giữ cấu trúc, gom một chỗ cho dự án hạ nguồn

1. **Database Core và module đã tách ở cấu trúc; giữ nguyên.** Không đổi layout `database/scripts/core/`, `database/scripts/modules/<x>/`, lệnh cài, tệp cấp quyền, bảng lịch sử, khuôn tên. Không gộp chuỗi `0001`–`0012`.
2. **Câu *"dự án hạ nguồn thêm database cho module thế nào"* có một nguồn: [`../database/script-runbook.md`](../database/script-runbook.md) §1.1.** Mục liệt kê việc dự án làm, việc dự án không làm, và bốn chỗ hở dưới. [`../quy-uoc/repo-artifact.md`](../quy-uoc/repo-artifact.md) §15.6 còn một dòng trỏ. Kiến trúc sư viết cả hai trong lượt này.
3. **Bốn chỗ hở. H2, H3 làm ngay — người dùng chốt, vượt đề xuất *chờ kích hoạt* của kiến trúc sư. H1, H4 mở theo kích hoạt, không dựng trước** ([ADR-0114](0114-bo-so-no-luat-ve-rules-viec-ton-sang-issues-review-khong-sinh-viec-stop-chan-review-mot-lan-go-nhanh-chua-co-src.md); chưa module BE nào):

   | Chỗ hở | Kích hoạt | Lượt đó làm |
   | --- | --- | --- |
   | H1 — năm phép nghiệm thu chỉ kiểm schema `core` | Script đầu tiên dưới `database/scripts/modules/` | Phép chạy trên mọi schema thuộc chủ; danh sách miễn trừ `tenant_id` của module khai ở tài liệu schema của module. Sửa `nghiem-thu.sql` — vùng Core, qua `core-reviewer` |
   | H2 — seed của module không tới đơn vị đã có | **Làm ngay** | Quyết định 11–16 |
   | H3 — tên hai role viết cứng ở vùng Core, trái §15.6 hàng 4 | **Làm ngay** | Quyết định 17–22 |
   | H4 — tệp bù dữ liệu của module không có chỗ ở vùng dự án | Tệp bù đầu tiên của một module | Chốt chỗ ngoài khối `core-paths`. Mục seed của module — vai trò, ánh xạ, menu — tới đơn vị cũ qua H2, không qua tệp bù |

### Máy dev — một lệnh vào

4. **Máy dev có một lệnh vào: `bash scripts/dev/dung-may-dev.sh`.** Lệnh gọi lần lượt, dừng ở bước hỏng đầu tiên:
   1. `scripts/dev/chuan-bi-may-dev.sh` — kiểm điều kiện, chứng chỉ, kho tệp, `npm ci`.
   2. Điều kiện của phần database: `psql` thiếu là **thiếu**, không chỉ cảnh báo; Postgres trả lời ở `localhost` theo `PGPORT` — `pg_isready`. Postgres không trả lời mà có `docker`: lệnh **hỏi** `y/N` rồi khởi động container Postgres dev đã có, hay tạo mới. Không có `docker`: dừng, nêu hai đường — bật Postgres đã cài, hoặc cài Docker.
   3. `dotnet build` project API trong `src/BE` — lỗi biên dịch dừng trước khi chạm database.
   4. `scripts/dev/ap-db-dev.sh` — hai nhánh như hôm nay.
   5. In hai lệnh chạy BE, FE, cùng tài khoản đăng nhập **đọc lúc chạy** từ `src/BE/CoreAndSkill.Api/appsettings.Development.json`: tên, mật khẩu ban đầu, mã đơn vị hệ thống. Kèm câu: lần đầu buộc đổi mật khẩu, đã đổi thì mật khẩu in ra hết dùng được.
5. **Lệnh vào không tự khởi chạy BE, FE**, không cài .NET, Node, Postgres hay Docker — chỉ nói thiếu gì, cài ở đâu.
6. **`--kiem-tra` chỉ đọc**: chạy `chuan-bi-may-dev.sh --kiem-tra`, kiểm `psql`, `pg_isready`, `docker`. Không build, không ghi, không đăng nhập database. Agent chạy được `--kiem-tra`; lệnh đầy đủ là của người dùng — nó chạm database.
7. **Mã thoát như hai script con:** `0` xong · `1` dừng, dòng `DUNG — …` · `2` không chạy được, chưa ghi gì.
8. **Ba sửa ở script con**, mỗi thứ vẫn một bản:
   - `chuan-bi-may-dev.sh`: `npm ci` chỉ chạy khi thư mục thư viện của FE chưa có, hoặc `src/FE/package-lock.json` mới hơn bản khoá mà lần `npm ci` trước để lại trong thư mục đó.
   - `ap-db-dev.sh`: tên database mặc định đọc từ `database/dev/tao-db-local.sql`, câu `CREATE DATABASE`, thay giá trị viết cứng — `PGDATABASE` đặt tay vẫn thắng.
   - `ap-db-dev.sh`, nhánh *đã có*: `core.tenant` rỗng thì chạy bootstrap rồi nghiệm thu sau bootstrap, như nhánh *chưa có*; có đơn vị thì **chạy** nghiệm thu sau bootstrap — chỉ đọc — thay cho in lệnh.
9. **Lệnh vào không viết cứng tên riêng của dự án.** Giá trị đọc từ tệp vùng dự án hay tệp nguồn phiên bản — `tao-db-local.sql`, `appsettings.Development.json`, `global.json`, `.nvmrc`, `docker-compose.yml` —, để dự án hạ nguồn dùng nguyên. Ngoại lệ duy nhất: tham số container Postgres dev — tên container, mật khẩu quản trị `dev`, cổng chỉ mở trên `127.0.0.1`. Script thành **nguồn** của chúng; khối lệnh container ở runbook §6 còn một dòng trỏ vào script.
10. **Tài liệu theo lệnh vào khi script có, không trước** — [`../../.claude/CLAUDE.md`](../../.claude/CLAUDE.md) §4:
    - `README.md` gốc, mục *Chạy trên máy mới*: cần cài gì (một dòng trỏ [`../quy-uoc/chay-may-dev.md`](../quy-uoc/chay-may-dev.md) §1), **một** lệnh, một dòng trỏ chi tiết.
    - `chay-may-dev.md`: đoạn *Hai script bọc các bước trên* thành đoạn chủ của lệnh vào — bước nào, `--kiem-tra`, mã thoát. Bảng bước tay §2 giữ cho người không dùng script.
    - Dòng nhật ký 2026-11-17 *Đường ngắn chạy máy mới* hết hiệu lực vế *hai script, năm bước*. Vế *README làm chủ đường ngắn* đổi: README chỉ giữ lệnh, nội dung về `chay-may-dev.md`.

### H2 — `core seed-tenant-defaults`, làm ngay

11. **Hình dạng: động từ runner của host, như `core bootstrap`** — `(cd src/BE && dotnet run --project CoreAndSkill.Api -- core seed-tenant-defaults)`, hay `docker compose run --rm api core seed-tenant-defaults`. Lệnh nối bằng chuỗi kết nối của ứng dụng. Không endpoint HTTP. Ai chạy: người chạy được tiến trình host với cấu hình của bản cài — cùng mức với bootstrap. Không khoá cấu hình. Tham số duy nhất: `--dry-run`. Không cờ xác nhận: lệnh chỉ thêm dòng thiếu, không sửa, không xoá.
12. **Phạm vi: mọi đơn vị — nghiệp vụ, hệ thống, đang ngưng hoạt động.** Seed của một đơn vị có một định nghĩa: các nguồn đã gộp, cộng danh sách riêng của đơn vị hệ thống ([ADR-0122](0122-don-vi-he-thong-duoc-seed-mot-muc-menu-toi-he-thong-don-vi-moi-tai-khoan-cua-no-mang-co-van-hanh.md) điểm 2) — đúng thứ lệnh tạo đơn vị ghi. Đây là phạm vi mà điều kiện kích hoạt 2 của [ADR-0088](0088-seed-don-vi-he-thong-hoan-co-dieu-kien.md) đòi chốt cho cả hai đường cùng lúc: đường tạo giữ phương án D của ADR-0088 — đơn vị hệ thống nhận seed —, đường chạy lại theo đúng nó. Tách đơn vị hệ thống ra vẫn hoãn, ở điều kiện 1 của ADR-0088.
13. **"Đã có thì bỏ qua" — theo khoá, từng loại:**
    - Vai trò: khoá là tên đã chuẩn hoá trong đơn vị. Chưa có thì tạo.
    - Ánh xạ vai trò → quyền: chỉ ghi cho vai trò **chính lần chạy này vừa tạo**. Vai trò đã có giữ nguyên ánh xạ — quản trị đơn vị có thể đã bỏ bớt quyền, lệnh không cấp lại.
    - Mục menu: khoá là mã đã chuẩn hoá trong đơn vị, **tính cả dòng đã xoá mềm** — đơn vị có dòng nào mang mã đó thì bỏ qua, không dựng lại. Mục con tìm cha cấp một trong cả mục vừa tạo lẫn dòng đang có của đơn vị.
14. **Một đường ghi seed.** Lệnh tạo đơn vị và lệnh chạy lại gọi **cùng một** hàm *ghi phần seed còn thiếu* trong `TenantProvisioningService`. Đơn vị vừa tạo thì mọi mục đều thiếu, nên kết quả của lệnh tạo không đổi. Kiểm nguồn seed — `TenantSeedValidator.Validate` — và kiểm mọi khoá quyền được tham chiếu đã có trong `core.permission` chạy **một lần, trước dòng ghi đầu tiên**. Hỏng thì thoát 1, không ghi gì, câu báo bảo áp script của module trước (runbook §3.4).
15. **Mỗi đơn vị một transaction, theo thứ tự mã đơn vị.** Một đơn vị hỏng thì rollback riêng nó, in lỗi, chạy tiếp đơn vị sau. `--dry-run` chạy y hệt rồi rollback mọi đơn vị.
16. **Báo cáo và nhật ký.** Mỗi đơn vị, mỗi nguồn một dòng: tên kiểu của nguồn — danh sách riêng của đơn vị hệ thống đứng tên riêng —, số vai trò, ánh xạ, mục menu đã thêm. Cuối cùng một dòng tổng và số đơn vị hỏng. Đơn vị có dòng thêm thì ghi **một** dòng nhật ký kiểm toán, mã `core.tenant.seed_defaults`, kèm ba con số; không thêm gì thì không ghi; `--dry-run` không ghi. Mã thoát: `0` mọi đơn vị xong, kể cả không thêm gì · `1` kiểm đầu hỏng — chưa ghi gì —, hoặc ít nhất một đơn vị hỏng — các đơn vị khác đã ghi; sửa nguyên nhân rồi chạy lại.

### H3 — tên hai role qua biến, làm ngay

17. **Tên hai role đọc từ hai biến `POSTGRES_OWNER_ROLE`, `POSTGRES_APP_ROLE`** — cùng họ với `POSTGRES_OWNER_PASSWORD`, `POSTGRES_APP_PASSWORD` mà lệnh cài và `.env` đã dùng.
18. **Giá trị mặc định có một nguồn: `database/van-hanh/ham-chung.sh`** — `coreandskill_owner`, `coreandskill_app`. Cùng tệp giữ một hàm nhận và kiểm hai tên: khớp `^[a-z_][a-z0-9_]{0,62}$`, hai tên khác nhau, không mở đầu `pg_`, khác `postgres`. Sai thì lệnh gọi từ chối, mã 2, trước lệnh ghi đầu tiên.
19. **Tệp SQL không mang tên role, không mang giá trị mặc định.** `cap-quyen.sql`, `nghiem-thu.sql` đọc tên từ hai thiết lập phiên `coreandskill.vai_chu`, `coreandskill.vai_ung_dung`, bằng `current_setting(…, true)`. Thiếu hay rỗng thì dừng ở câu đầu, nêu tên thiết lập và câu `SET` cần chạy. Câu lệnh mang tên role nằm ngoài khối `DO` chuyển vào khối, dựng bằng `format('%I')`. Người gọi chạy `SET coreandskill.vai_chu = '…'` và `SET coreandskill.vai_ung_dung = '…'` trên cùng phiên, trước tệp — `psql` bằng `-c` đặt trước `-f`; DBeaver bằng hai câu trong cùng cửa sổ. `nghiem-thu-sau-bootstrap.sql` chỉ nhắc tên trong chú thích — sửa chú thích. Script dưới `database/scripts/core/` **không** sửa: chú thích của chúng nằm trong phần được băm (runbook §3.2), và khối tự chặn đã đọc chủ từ chính schema `core`.
20. **Mỗi đường gọi lấy tên ở đâu:**
    - Lệnh cài, chế độ thường: hai biến môi trường; không có thì mặc định ở `ham-chung.sh`.
    - Lệnh cài, `--compose`: môi trường container `db` — `COREANDSKILL_OWNER_ROLE`, `COREANDSKILL_APP_ROLE`, Compose lấy từ `.env`. Tên role không bí mật, nên lệnh đọc giá trị được.
    - `scripts/dev/ap-db-dev.sh`: tệp vùng dự án — chủ là `OWNER` của câu `CREATE DATABASE` trong `database/dev/tao-db-local.sql`; ứng dụng là `Username=` của `ConnectionStrings:Core` trong `src/BE/CoreAndSkill.Api/appsettings.Development.json` — lớp ArchTest của S23 vế (b) đã giữ hai tệp đó khớp nhau. Không đọc được thì thoát 2. Lệnh chuyển hai tên cho lệnh cài qua hai biến ở quyết định 17.
21. **Compose bắt buộc hai khoá, không mặc định.** `docker-compose.yml` dùng `${POSTGRES_OWNER_ROLE:?…}`, `${POSTGRES_APP_ROLE:?…}` cho môi trường `db` và cho `Username=` trong `ConnectionStrings__Core` của `api`. `.env.example` mang hai khoá, giá trị bằng mặc định — mẫu để chép, không phải giá trị dự phòng. `--compose` từ chối, mã 2, khi `.env` thiếu một trong hai.
22. **Tên role chọn một lần, lúc dựng.** Đổi biến trên bản cài đã có không đổi tên role thật: lệnh cài từ chối database không trống, và không lệnh nào đổi tên role. Dự án chọn cùng lúc với `tao-db-local.sql`, `appsettings.Development.json`, `.env` — [`../quy-uoc/repo-artifact.md`](../quy-uoc/repo-artifact.md) §15.6.

### Tên project host trong lệnh máy dev — cùng lượt H3

23. **Lệnh máy dev tìm project host theo một luật, ở một chỗ:** host là thư mục **duy nhất** dưới `src/BE/` có `appsettings.Development.json` — luật `scripts/dev/dung-may-dev.sh` đang dùng, chuỗi `[ -f "${d}appsettings.Development.json" ] || continue`. Luật chuyển vào một tệp hàm dùng chung mới, `scripts/dev/ham-chung-dev.sh`, chỉ định nghĩa hàm — như `database/van-hanh/ham-chung.sh`. `dung-may-dev.sh`, `ap-db-dev.sh` — lệnh bootstrap, đường dẫn `appsettings.Development.json` —, `chuan-bi-may-dev.sh` và `scripts/dev-config-check.sh` gọi hàm đó, không viết `CoreAndSkill.Api`. Không thấy, hay thấy hơn một thư mục: thoát 2, nêu luật. Ngoài phạm vi: `Dockerfile` của host và khối `build` của `docker-compose.yml` — dự án đổi tên host thì sửa chúng cùng lúc, như mọi tệp vùng dự án.

## Phương án đã cân nhắc và vì sao loại

### Phương án A — Chỉ viết mục cho dự án hạ nguồn, giữ hai script

**Được:** đơn giản nhất. Phần database của quyết định này chính là phương án này.

**Mất:** dev vẫn chạy hai lệnh, tự bật Postgres, tự build. Bootstrap hỏng giữa chừng thì lần chạy lại chỉ in lệnh.

**Vì sao loại** (phần máy dev): người dùng yêu cầu một lệnh.

### Phương án B — Gộp hai script con thành một tệp

**Được:** một tệp, không lớp gọi lồng.

**Mất:** tệp dài gấp đôi. Mất phần chạy riêng không chạm database — agent chạy `chuan-bi-may-dev.sh --kiem-tra` được, lệnh chạm database thì không. Đổi vai `ap-db-dev.sh` mà [ADR-0136](0136-cai-database-trong-bang-mot-lenh-bash-cap-quyen-va-nghiem-thu-thanh-tep-sql-tu-choi-database-khong-trong.md) quyết định 7 đặt.

**Vì sao loại:** lệnh vào mỏng cho cùng kết quả với người dùng, giữ ranh giới đọc ↔ ghi database.

### Phương án C — Lệnh vào tự khởi chạy BE, FE (cờ `--chay`)

**Được:** đúng một lệnh từ clone tới trình duyệt.

**Mất:** hai tiến trình dài trong một cửa sổ Git Bash, log trộn nhau. `Ctrl+C` trên Windows không chắc dừng cả hai; tiến trình mồ côi giữ cổng 7100 và khoá thư mục `bin`, lần build sau hỏng. Người chạy BE trong IDE không dùng được.

**Vì sao loại:** in hai lệnh rẻ hơn, và lỗi của hai tiến trình mỗi cái nằm ở cửa sổ riêng. Thêm cờ sau này không phá gì.

### Phương án D — Lệnh vào tự cài .NET, Node, Postgres bằng trình quản lý gói

**Được:** máy trắng cũng chạy được.

**Mất:** cần quyền quản trị; winget, choco, apt khác nhau; repo cài phần mềm hệ thống của máy người khác.

**Vì sao loại:** ngoài phạm vi repo. Báo thiếu kèm nguồn phiên bản là đủ.

### Phương án E — Không tạo container, chỉ trỏ lệnh ở runbook §6

**Được:** tham số container giữ ở runbook, script không giữ giá trị nào.

**Mất:** dev có Docker mà chưa có Postgres phải chép tay một lệnh — đúng bước người dùng muốn bỏ.

**Vì sao loại:** hỏi `y/N` giữ quyền chọn của dev; script thành nguồn, runbook trỏ — vẫn một bản.

### Phương án F — Dựng ngay cơ chế module đầy đủ

H1–H4 cùng lượt, kèm cổng B9, B10.

**Được:** dự án hạ nguồn đầu tiên không gặp chỗ hở nào.

**Mất:** Core thêm mã và test cho module chưa ai viết. Nghiệm thu theo schema module, hay chỗ tệp bù của module, phải đoán hình dạng module.

**Vì sao loại:** ngưỡng ở [`../kien-truc-core-module.md`](../kien-truc-core-module.md) §4.2 và ADR-0114 — đếm module thật đang cần: không có. Module đầu tiên cho biết nó cần gì; đường thêm seam vào Core rồi kéo về đã có ([`../quy-uoc/repo-artifact.md`](../quy-uoc/repo-artifact.md) §15.4). Người dùng sau đó chọn làm ngay H2, H3 — phần còn lại của phương án này, H1, H4, B9, B10, vẫn loại.

### Phương án G — H2, H3 chờ dự án hạ nguồn đầu tiên cần

Đề xuất ban đầu của kiến trúc sư: H2 làm khi cần, H3 giữ tên role làm hợp đồng cố định của Core.

**Được:** Core không có mã chưa ai gọi; không sửa lệnh cài.

**Mất:** dự án đầu tiên lắp module vào bản cài đang chạy, hay cần tên role riêng, phải chờ một bản Core mới.

**Vì sao loại:** người dùng chọn làm ngay, 2026-11-17.

### Phương án H — H2 là endpoint vận hành ở khu hệ thống

**Được:** chạy được từ trình duyệt, không cần vào máy chủ.

**Mất:** thêm một bề mặt HTTP ghi xuyên mọi đơn vị, cùng quyền, kiểm Origin, test của nó — cho một thao tác chạy một lần sau khi lắp module. Người lắp module đã phải áp script trên máy chủ.

**Vì sao loại:** runbook §9 đã chốt động từ runner; bootstrap, `outbox-replay` cùng khuôn.

### Phương án I — H2 chỉ chạy cho đơn vị nghiệp vụ — chữ cũ của runbook §9

**Được:** đơn vị hệ thống không nhận thêm vai trò, menu của module.

**Mất:** hai đường seed hai phạm vi — đúng tình trạng ADR-0088 nêu: đơn vị hệ thống dựng sau khi lắp module có mục mà lệnh chạy lại không bao giờ đưa tới đơn vị hệ thống dựng trước.

**Vì sao loại:** một định nghĩa seed cho cả hai đường rẻ hơn. Tách đơn vị hệ thống là việc của điều kiện 1 ở ADR-0088.

### Phương án J — H2 bù cả ánh xạ còn thiếu cho vai trò đã có

**Được:** module bản sau thêm quyền cho vai trò của chính nó thì đơn vị cũ cũng nhận.

**Mất:** quyền mà quản trị đơn vị đã bỏ khỏi vai trò quay lại, không ai báo — leo thang quyền im lặng.

**Vì sao loại:** sai về an toàn. Cái giá ghi ở *Tiêu cực*.

### Phương án K — H2 có bảng sổ *"đơn vị nào đã nhận mục seed nào"*

**Được:** phân biệt được *chưa từng seed* với *quản trị đã xoá*, nên không dựng lại vai trò đã xoá.

**Mất:** một bảng mới trong schema `core`, một migration, một script, và lệnh tạo đơn vị phải ghi sổ.

**Vì sao loại:** chi phí lớn cho ca vai trò đã xoá bị dựng lại — vai trò đó không có thành viên. Kích hoạt xét lại: có người báo vai trò đã xoá quay lại gây hại.

### Phương án L — H3 truyền tên role bằng biến `psql -v`

**Được:** cú pháp quen của `psql`.

**Mất:** `psql` không thay biến bên trong khối `$$`, nên vẫn phải qua `set_config`. DBeaver — đường làm tay ở runbook §6 — không hiểu `:'bien'`, nên đường đó gãy.

**Vì sao loại:** thiết lập phiên chạy được ở cả `psql` lẫn công cụ đồ hoạ.

### Phương án M — H3: Compose mặc định bằng `${…:-coreandskill_owner}`, như `POSTGRES_DB`

**Được:** `.env` có sẵn của bản cài Compose không phải thêm khoá.

**Mất:** hằng mặc định nằm ở hai tệp, `ham-chung.sh` và `docker-compose.yml` — hai bản phải giữ khớp tay.

**Vì sao loại:** trái *một nguồn* ([`../../.claude/CLAUDE.md`](../../.claude/CLAUDE.md) §5). Hôm nay chưa có bản cài hạ nguồn nào phải thêm khoá.

## Hệ quả

### Tích cực

- Dự án hạ nguồn có một mục để đọc trước khi viết script module, và biết trước các chỗ hở.
- Lắp module vào bản cài đang chạy có đường: áp script của module, cấp quyền, rồi `core seed-tenant-defaults`.
- Dự án đặt tên role riêng mà không sửa tệp vùng Core; hai sản phẩm trên một cụm Postgres dùng chung không chung tài khoản.
- Dev mới chạy một lệnh. Máy cũ cũng chạy đúng lệnh đó: áp script thiếu, so checksum, cấp quyền, nghiệm thu, bootstrap khi chưa có.
- Lỗi biên dịch và thiếu Postgres lộ ra trước khi database bị ghi.

### Tiêu cực

| Cái giá | Nghĩa là |
| --- | --- |
| **H1, H4 vẫn hở** | Bảng module thiếu `tenant_id` hay cột audit qua nghiệm thu. Tệp bù dữ liệu của module không có chỗ ở vùng dự án |
| **Core có mã chưa module nào gọi** | `core seed-tenant-defaults` vào Core khi số module BE đang cần là 0 — người dùng chọn vượt ngưỡng ở [`../kien-truc-core-module.md`](../kien-truc-core-module.md) §4.2. Lệnh chỉ được thử bằng nguồn seed giả trong test cho tới module thật đầu tiên |
| **Vai trò seed đã bị quản trị đơn vị xoá thì quay lại** | Vai trò xoá cứng, nên lệnh không phân biệt được *chưa từng có* với *đã xoá*. Vai trò quay lại không có thành viên, mang ánh xạ theo seed |
| **Module đổi ánh xạ cho vai trò của chính nó: đơn vị cũ không nhận** | Quyết định 13 chỉ ghi ánh xạ cho vai trò vừa tạo. Module muốn đơn vị cũ nhận quyền mới thì quản trị đơn vị tự gán |
| **Đơn vị hệ thống nhận vai trò, menu của module** | Như đường tạo hôm nay (ADR-0088 phương án D). Tài khoản vận hành không mang quyền nên không thấy mục đòi quyền; vai trò nằm đó không ai dùng |
| **⚠️ Phá vỡ: `.env` của bản cài Compose phải thêm hai khoá** | Thiếu `POSTGRES_OWNER_ROLE`, `POSTGRES_APP_ROLE` thì `docker compose` dừng. Cần một mục ⚠️ ở `CHANGELOG.md` |
| **Chạy tay `cap-quyen.sql`, `nghiem-thu.sql` thêm hai câu `SET`** | Quên thì tệp dừng ở câu đầu, không ghi gì |
| **Tên thiết lập phiên mang tên Core** | `coreandskill.vai_chu`, `coreandskill.vai_ung_dung` giống nhau ở mọi dự án — là định danh, không phải giá trị |
| **Lượt thi công lớn hơn** | Thêm mã Core, lệnh cài, hai tệp SQL vùng Core, test `RequiresDocker` — hai lượt `core-reviewer` BE |
| **Thêm một tệp bash không có test tự động** | Chỉ `bash -n`, cùng hai lần người dùng chạy: máy sạch và máy có database cũ. Ba sửa ở script con cũng vậy — `ap-db-dev.sh` hôm nay chưa ai chạy trọn |
| **Nhánh *đã có* đổi hành vi** | Database có schema mà chưa bootstrap: chạy lại lệnh thì lệnh tạo hai đơn vị, hai tài khoản với mật khẩu dev công khai, không hỏi. Trước đây chỉ in lệnh |
| **Nghiệm thu sau bootstrap chạy mỗi lần** | Database bootstrap từ seed cũ ([ADR-0156](0156-repo-core-chi-giu-script-dung-database-core-go-tep-bu-du-lieu-database-tu-seed-cu-dung-lai.md)) đỏ ở `[M17]`: lệnh vào thoát 1 dù BE vẫn chạy được. Đúng ý — database đó cần dựng lại — nhưng dev thấy *"hỏng"* |
| **Tham số container chuyển vào script** | Người làm tay đọc giá trị trong mã bash, không trong runbook |
| **Mỗi lần chạy thêm một lần `dotnet build`** | Build tăng dần thì nhanh; lần đầu trên máy sạch thêm thời gian khôi phục gói |

### Dấu hiệu quyết định này bắt đầu sai

- Dev mới vẫn phải làm tay một bước ngoài lệnh vào, trừ cài công cụ.
- Dự án hạ nguồn sửa lệnh vào để chạy được — có giá trị viết cứng chưa đọc từ tệp vùng dự án.
- Module BE đầu tiên phải sửa một tệp vùng Core ngoài H1, H4 để database của nó chạy.
- Có người báo một quyền đã bỏ khỏi vai trò quay lại sau `core seed-tenant-defaults` — quyết định 13 bị vi phạm, hoặc phương án K đến lúc.
- Một bản cài phải đổi tên role sau khi đã cài.

### Rút lui nếu sai

1. Lệnh vào là tệp mới: xoá `scripts/dev/dung-may-dev.sh`; lấy lại `README.md`, `chay-may-dev.md`, khối container ở runbook §6 bằng `git show <commit trước lượt thi công>:<đường dẫn>`.
2. Ba sửa ở script con độc lập nhau: hoàn từng cái bằng `git show` bản trước của tệp đó.
3. **H2:** gỡ nhánh `seed-tenant-defaults` của runner. Hàm *ghi phần seed còn thiếu* giữ lại được — lệnh tạo đơn vị dùng nó với kết quả như cũ. Dòng lệnh đã thêm vào database là dữ liệu seed hợp lệ, không cần dọn.
4. **H3:** giá trị mặc định bằng đúng tên cũ, nên bản cài không đặt biến không đổi gì khi hoàn. Hoàn mã bằng git; bản cài đã dùng tên riêng thì giữ bản lệnh cài cũ cho tới khi dựng lại.
5. Runbook §1.1 và dòng ở repo-artifact §15.6 là tài liệu: ADR mới thay mục.
6. ADR mới thay hay sửa một phần ADR này; dòng trạng thái của ADR-0136, ADR-0088 thêm đoạn tương ứng.

Không bước nào do agent chạm database thật. Chi phí: ba lượt `backend-expert` — máy dev, H2, H3 —, hai lượt `core-reviewer` BE, một lượt kiến trúc sư sửa tài liệu.

## Câu hỏi mở — đã chốt

Người dùng trả lời ngày 2026-11-17, *"Làm cả hai ngay"*: câu 1 — `core seed-tenant-defaults` thi công ngay (quyết định 11–16); câu 2 — tên hai role đọc từ biến (quyết định 17–22). Đề xuất ban đầu của kiến trúc sư — chờ khi cần, giữ tên cố định — là phương án G.

## Sáu câu hỏi trước khi chấp nhận

| # | Câu hỏi | Trả lời |
| --- | --- | --- |
| 1 | Vấn đề thật, đã đo chưa | Đo bằng đọc tệp và test ở *Kiểm kê*: cấu trúc tách; bốn chỗ hở có neo. Máy dev: hai lệnh, bảng *Máy dev hôm nay*. **Chưa đo:** thời gian một dev mới đi từ clone tới đăng nhập — chưa ai chạy trọn trên máy sạch |
| 2 | Phương án đơn giản hơn, vì sao không đủ | A — chỉ viết mục, giữ hai script: đủ cho phần database, chọn. Không đủ cho phần máy dev vì người dùng yêu cầu một lệnh |
| 3 | Chi phí vận hành thêm | Một tệp bash cần giữ đúng khi hai script con đổi mã thoát hay tên tệp. Một động từ runner người vận hành chạy sau mỗi lần lắp module. Hai khoá `.env` mới. Không thêm dịch vụ, gói hay cổng |
| 4 | Ai bảo trì | Lệnh vào và hai script con: `backend-expert` của lượt chạm chúng. `core seed-tenant-defaults`, lệnh cài, hai tệp SQL: vùng Core — `backend-expert` thi công, `core-reviewer` BE soát. Runbook §1.1, §9: kiến trúc sư. H1, H4: lượt kích hoạt nêu ở quyết định 3 |
| 5 | Rút lui thế nào | Mục *Rút lui nếu sai* — xoá một tệp, gỡ một động từ, hoàn mã bằng git; giá trị mặc định bằng tên cũ nên không database nào phải đổi |
| 6 | Có buộc Core biết nghiệp vụ không | Không. `core seed-tenant-defaults` đọc nguồn seed qua seam, không biết tên module. Tên role đi vào qua biến. Lệnh vào đọc giá trị từ tệp vùng dự án |

## ADR cũ — phần nào còn hiệu lực

| ADR | Quan hệ | Còn áp dụng hôm nay |
| --- | --- | --- |
| [0136](0136-cai-database-trong-bang-mot-lenh-bash-cap-quyen-va-nghiem-thu-thanh-tep-sql-tu-choi-database-khong-trong.md) | Bổ sung | Toàn bộ. Quyết định 7 thêm: lệnh vào bọc `ap-db-dev.sh`; nhánh *đã có* bootstrap khi `core.tenant` rỗng và chạy nghiệm thu sau bootstrap; tên database đọc từ `tao-db-local.sql` |
| [0156](0156-repo-core-chi-giu-script-dung-database-core-go-tep-bu-du-lieu-database-tu-seed-cu-dung-lai.md) | Không đổi | Toàn bộ. H4 không đổi luật tệp bù — chỉ ghi rằng tệp của module chưa có chỗ |
| [0088](0088-seed-don-vi-he-thong-hoan-co-dieu-kien.md) | Bổ sung | Toàn bộ — phương án D giữ nguyên. Điều kiện kích hoạt 2 xảy ra: quyết định 12 chốt phạm vi chung cho hai đường seed. Điều kiện 1 vẫn chờ |
| [0016](0016-phan-phoi-core-bang-clone.md), [0100](0100-host-thuoc-vung-du-an-ba-vung-so-huu-tep.md) | Không đổi | Toàn bộ. H3 hết trái luật 1 của ADR-0016 khi quyết định 17–22 về: dự án đổi tên role qua biến, không sửa tệp vùng Core |

## Bảng chuyển tiếp — có thật hôm nay → sẽ thành

**Lượt viết ADR này sửa:** tệp này, [`muc-luc.md`](muc-luc.md), dòng trạng thái ADR-0136, ADR-0088, [`../database/script-runbook.md`](../database/script-runbook.md) §1.1 mới và §9, [`../quy-uoc/repo-artifact.md`](../quy-uoc/repo-artifact.md) §15.6, hàng `core seed-tenant-defaults` ở [`../quy-uoc/be-architecture.md`](../quy-uoc/be-architecture.md) §3, hàng E22 ở [`../RULES-BE.md`](../RULES-BE.md), [`nhat-ky-quyet-dinh.md`](nhat-ky-quyet-dinh.md).

| Có thật hôm nay | Sẽ thành | Khi nào | Ai |
| --- | --- | --- | --- |
| `ls scripts/dev/` không có `dung-may-dev.sh` | Tệp có, theo quyết định 4–9; `bash -n` xanh | Lượt thi công | `backend-expert` |
| `scripts/dev/chuan-bi-may-dev.sh`, chuỗi `(cd src/FE && npm ci)` chạy không điều kiện | `npm ci` chỉ khi thiếu `node_modules` hay khoá gói mới hơn | Cùng lượt | `backend-expert` |
| `scripts/dev/ap-db-dev.sh`, chuỗi `PGDATABASE:=coreandskill_dev` | Tên đọc từ `database/dev/tao-db-local.sql` | Cùng lượt | `backend-expert` |
| `scripts/dev/ap-db-dev.sh`, chuỗi `Chưa bootstrap (core.tenant rỗng)` — chỉ in lệnh | Nhánh *đã có* chạy bootstrap và nghiệm thu sau bootstrap | Cùng lượt | `backend-expert` |
| Runbook §6, khối lệnh `docker run -d --name coreandskill-db` | Một dòng trỏ vào lệnh vào | Sau lượt thi công | Kiến trúc sư |
| `README.md` mục *Chạy trên máy mới*: hai script, năm bước | Một lệnh, hai dòng trỏ | Sau lượt thi công | Kiến trúc sư |
| [`../quy-uoc/chay-may-dev.md`](../quy-uoc/chay-may-dev.md), đoạn *Hai script bọc các bước trên* | Đoạn chủ của lệnh vào | Sau lượt thi công | Kiến trúc sư |
| Chưa ai chạy lệnh vào | Người dùng chạy hai ca: máy không có database dev, máy có database dev cũ; cả hai thoát 0 rồi đăng nhập được | Sau lượt thi công | Người dùng |
| `src/BE/Core/CoreAndSkill.Core.Web/Commands/CoreCommandRunner.cs` không có `case "seed-tenant-defaults":` | Động từ theo quyết định 11–16; test E22 và các ca ở bàn giao xanh; runbook §9 lật nhãn | Lượt thi công H2 | `backend-expert`, rồi `core-reviewer` BE; nhãn: kiến trúc sư |
| `database/cai-dat-db-moi.sh`, chuỗi `OWNER=coreandskill_owner`; `database/van-hanh/cap-quyen.sql`, chuỗi `chu_ung_dung constant text := 'coreandskill_owner'`; `docker-compose.yml`, chuỗi `Username=coreandskill_app`; `.env.example` không có `POSTGRES_OWNER_ROLE` | Tên role qua biến theo quyết định 17–22; test cài với tên riêng xanh | Lượt thi công H3 — lượt máy dev đã xong (phiên chính báo 2026-11-17), chạy được ngay | `backend-expert`, rồi `core-reviewer` BE |
| `scripts/dev/ap-db-dev.sh`, chuỗi `dotnet run --project CoreAndSkill.Api`; `scripts/dev/chuan-bi-may-dev.sh`, chuỗi `src/BE/CoreAndSkill.Api/appsettings.Development.json`; `scripts/dev-config-check.sh`, chuỗi `LAUNCH="$ROOT/src/BE/CoreAndSkill.Api/` | Bốn lệnh máy dev tìm host qua hàm ở `scripts/dev/ham-chung-dev.sh` — quyết định 23; `grep -n "CoreAndSkill.Api" scripts/dev/*.sh scripts/dev-config-check.sh` không ra dòng mã nào | Cùng lượt H3 | `backend-expert` |
| [`../quy-uoc/repo-artifact.md`](../quy-uoc/repo-artifact.md) §15.6 hàng 4 mang nhãn 🚧 cho vế đổi tên role | Bỏ nhãn | Sau lượt H3 | Kiến trúc sư |
| `CHANGELOG.md` chưa có mục cho hai khoá `.env` và động từ mới | Mục ⚠️ Phá vỡ — hai khoá `.env`; mục thêm khả năng — `core seed-tenant-defaults` | Sau lượt H2, H3 | Kiến trúc sư |
| H1, H4 hở | Theo kích hoạt ở quyết định 3 | Kích hoạt | Theo quyết định 3 |

## Liên quan

- [`../database/script-runbook.md`](../database/script-runbook.md) §1.1, §6, §9, §11; [`../database/migration-policy.md`](../database/migration-policy.md) §1; [`../kien-truc-core-module.md`](../kien-truc-core-module.md) §5, §7, §10.
- [`../quy-uoc/repo-artifact.md`](../quy-uoc/repo-artifact.md) §15.4–§15.6; [`../quy-uoc/chay-may-dev.md`](../quy-uoc/chay-may-dev.md).
- [ADR-0110](0110-db-cuc-bo-moi-dev-gia-tri-dev-cong-khai-trong-git-hoan-db-chung.md) — database cục bộ mỗi dev, giá trị dev công khai.
