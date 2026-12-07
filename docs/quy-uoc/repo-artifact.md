---
kind: luat
scope: core
verified: chua-doi-chieu
---

# Cái gì được vào repo — artifact, dữ liệu chạy, file sinh, secret

> 🚧 **ĐÃ CHỐT — ĐANG THI CÔNG** (đối chiếu 2026-09-20). `src/` đã có trên đĩa, nên quy ước dưới đây **đang áp cho cả `src/` lẫn `docs/`**, không còn chờ. Chưa ai đối chiếu toàn file với code, nên `verified:` giữ `chua-doi-chieu`.
>
> 📖 `src/`, `scripts/`, `database/` đã vào git chưa, job CI nào đã chạy: [`../README.md`](../README.md) mục *Trạng thái repo*.

---

## 1. Một câu nguyên tắc

> **Repo giữ NGUỒN. Mọi thứ dựng lại được từ nguồn thì không vào repo.**

Phép thử một dòng: *"Xoá file này đi, chạy một lệnh dựng, nó có quay lại y hệt không?"*

- Có → **không** commit.
- Không, và nó cần cho người khác chạy được dự án → **commit**.
- Không, nhưng nó là dữ liệu do lúc chạy sinh ra → **không** commit, và phải nằm ngoài cây làm việc hoặc bị loại trừ tường minh.

---

## 2. Bảng phân loại

| Nhóm | Ví dụ | Vào repo | Vì sao |
| --- | --- | --- | --- |
| **Nguồn** | `.cs`, `.ts`, `.html`, `.scss`, `.csproj`, `angular.json` | ✔ | Là repo |
| **Cấu hình dựng** | `eslint.config.js`, `tsconfig*.json`, `Directory.Build.props` | ✔ | Quyết định cách build; thiếu thì mỗi máy build ra một kiểu |
| **Lockfile** | `package-lock.json` | ✔ | Xem §3 |
| **Bảng dịch** | `public/i18n/*.json` | ✔ | Nguồn, không phải kết quả |
| **Tài liệu và ảnh minh hoạ** | `docs/**`, ảnh trong [`../Design/`](../Design/) | ✔ | Xem §5 |
| **Artifact build** | thư mục output của .NET và của Angular | ✘ | Dựng lại được |
| **Thư viện tải về** | thư mục gói của trình quản lý gói | ✘ | Dựng lại được từ lockfile |
| **Dữ liệu chạy** | file người dùng tải lên, log, cơ sở dữ liệu tệp | ✘ | Xem §4 |
| **Secret** | chuỗi kết nối, khoá ký, mật khẩu, khoá riêng của chứng chỉ HTTPS dev | ✘ | Xem §6 |
| **Cấu hình riêng máy** | file cấu hình của IDE cho từng người | ✘ | Sở thích cá nhân |
| **Cấu hình hạ tầng** | cấu hình reverse proxy phục vụ app | ✔ | Quyết định hành vi của sản phẩm khi chạy thật; phải được review như code |
| **File sinh tự động** | file `.g.cs`, kiểu sinh từ OpenAPI | tuỳ | Xem §7 |

> 📖 Lý do, bẫy, ví dụ mở rộng: [`repo-artifact.md`](../wiki-core/be/ly-do/repo-artifact.md) §2

---

## 3. Lockfile — commit, không bàn lại

**`package-lock.json` vào repo.** Ba hệ quả phải chấp nhận:

1. Diff của lockfile rất lớn và không đọc được bằng mắt — review bằng câu hỏi *"lần cài này có nâng gói nào ngoài ý định không?"*, đối chiếu với `package.json`.
2. **Không bao giờ sửa tay lockfile.**
3. **Xung đột lockfile không giải bằng cách chọn một bên.** Lấy `package.json` đã hợp nhất rồi chạy lại lệnh cài để sinh lockfile mới.

Phía .NET, vai trò tương đương do phiên bản gói khai tường minh ở `Directory.Packages.props` đảm nhiệm (§3.1) — **không** dùng khoảng phiên bản mở (dạng "bản mới nhất").

> 📖 Lý do, bẫy, ví dụ mở rộng: [`repo-artifact.md`](../wiki-core/be/ly-do/repo-artifact.md) §3

### 3.1 Phiên bản gói .NET khai ở MỘT chỗ cho cả solution

**Luật:** phiên bản khai tập trung ở **`Directory.Packages.props`** (Central Package Management của NuGet) cấp solution; `.csproj` chỉ nêu **tên** gói, không nêu phiên bản. Đây là luật **A14** ở [`../RULES.md`](../RULES.md), ép bằng chính NuGet: một `Version=` còn sót trong `.csproj` là lỗi NU1008, build đỏ.

Kèm theo, khai ở **`Directory.Build.props`** cấp solution: coi cảnh báo biên dịch là lỗi cho **toàn bộ** solution, không chỉ cho một nhóm cảnh báo. Ngoại lệ duy nhất là CS8524, tắt riêng — lý do ở [`be-api-controller.md`](be-api-controller.md) §1.2.

> 📖 Lý do, bẫy, ví dụ mở rộng: [`repo-artifact.md`](../wiki-core/be/ly-do/repo-artifact.md) §3.1

### 3.2 Nâng cấp và lỗ hổng phụ thuộc — luật riêng của một Core dùng lại

Ba việc dưới đây thuộc về Core, không thuộc về từng dự án:

| Việc | Nhịp |
| --- | --- |
| Quét lỗ hổng phụ thuộc, cả .NET lẫn npm | Mỗi lần CI chạy |
| Nâng bản vá trong dòng phiên bản hiện tại | Theo lịch, không theo sự cố |
| Nâng phiên bản nền tảng (.NET, Angular) | Một quyết định có ADR |

**Nâng SDK .NET — sửa đúng một tệp.** Số SDK chỉ nằm ở khoá `sdk.version` của `src/BE/global.json`: máy dev đọc nó khi chạy `dotnet` trong `src/BE` ([`chay-may-dev.md`](chay-may-dev.md) §1), job `backend-gate` đọc nó qua khoá `global-json-file` của bước `actions/setup-dotnet`. Không ghi số SDK vào workflow hay tài liệu nào khác ([`../adr/nhat-ky-quyet-dinh.md`](../adr/nhat-ky-quyet-dinh.md), Q42). Thứ tự: sửa `version` → mỗi máy dev cài bản khớp, `cd src/BE && dotnet --version` in ra số thay vì báo lỗi → build và test ở máy → push, job `backend-gate` xanh. Bản vá và băng tính năng trong cùng một bản lớn theo hàng thứ hai của bảng trên; đổi bản lớn theo hàng thứ ba.

> ✅ **CÓ THẬT** (đối chiếu 2026-10-06): `.github/workflows/docs-gate.yml`, chuỗi `global-json-file: src/BE/global.json`; workflow không còn khoá `dotnet-version` nào. CI chưa chạy lần nào với bước này — thay đổi chưa push.

**Cổng:** lệnh quét lỗ hổng của cả hai hệ sinh thái chạy trong CI và **làm đỏ build** khi có lỗ hổng từ mức `high` trở lên (người dùng chốt 2026-10-06, [`../adr/nhat-ky-quyet-dinh.md`](../adr/nhat-ky-quyet-dinh.md)) — luật T4 phía .NET ([`../RULES-BE.md`](../RULES-BE.md)), F61 phía npm ([`../RULES-FE.md`](../RULES-FE.md)):

| Hệ sinh thái | Cách quét |
| --- | --- |
| .NET | NuGetAudit lúc restore. `NuGetAuditMode=all` (cả gói gián tiếp) và `NuGetAuditLevel=high` khai tường minh ở `src/BE/Directory.Build.props`; `TreatWarningsAsErrors` cùng tệp biến cảnh báo của NuGetAudit thành lỗi |
| npm | Bước `npm audit --audit-level=high --omit=dev` ở job `frontend-gate` |
| Giữa hai lần CI chạy | Dependabot alerts của GitHub — chỉ báo, không chặn; người dùng bật ở phần cài đặt bảo mật của repo |

> ✅ **CÓ THẬT** (đối chiếu 2026-11-05) — hai hàng đầu: `src/BE/Directory.Build.props`, chuỗi `<NuGetAuditLevel>high</NuGetAuditLevel>`, cùng `<NuGetAuditMode>all</NuGetAuditMode>` và `<TreatWarningsAsErrors>true</TreatWarningsAsErrors>`; `.github/workflows/docs-gate.yml`, job `frontend-gate`, chuỗi `npm audit --audit-level=high --omit=dev`. CI chưa chạy lần nào với hai thay đổi này — chưa push. Hàng Dependabot là cài đặt của repo trên GitHub, không đối chiếu được từ cây làm việc.

> 📖 Lý do, bẫy, ví dụ mở rộng: [`repo-artifact.md`](../wiki-core/be/ly-do/repo-artifact.md) §3.2

---

## 4. Dữ liệu chạy — không nằm trong cây làm việc

Thư mục mà ứng dụng ghi vào lúc chạy (file tải lên, log, ảnh sinh ra) **không được** đặt bên trong thư mục source. Khuôn đúng: đường dẫn gốc lưu trữ khai trong cấu hình, mặc định trỏ ra ngoài cây làm việc. Chi tiết phía server ở [`../wiki-core/be/14-file-storage.md`](../wiki-core/be/14-file-storage.md).

FE không có "dữ liệu chạy" theo nghĩa này — mọi thứ trong thư mục FE đều là tài sản của source.

> 📖 Lý do, bẫy, ví dụ mở rộng: [`repo-artifact.md`](../wiki-core/be/ly-do/repo-artifact.md) §4

---

## 5. Ảnh trong `docs/Design/`

Ảnh màn hình và ảnh minh hoạ trong [`../Design/`](../Design/) **vào repo** — ngoại lệ có chủ đích với quy tắc "không commit file nhị phân", vì [`../Design/`](../Design/) là nguồn giao diện duy nhất ([`../../.claude/CLAUDE.md`](../../.claude/CLAUDE.md) §7). Ba ràng buộc đi kèm:

| Ràng buộc |
| --- |
| Ảnh đã nén, định dạng web (PNG cho ảnh chụp giao diện, SVG cho sơ đồ) |
| Không commit file nguồn của công cụ thiết kế |
| Ảnh thay thế thì **ghi đè cùng tên**, không thêm hậu tố phiên bản |

> 📖 Lý do, bẫy, ví dụ mở rộng: [`repo-artifact.md`](../wiki-core/be/ly-do/repo-artifact.md) §5

---

## 6. Secret và cấu hình theo môi trường

### 6.1 Luật

> **Không secret dạng rõ nào trong source, không khoá giải mã nào trong repo, và không secret nào trong bundle FE** (luật S6). Hai ngoại lệ có tên: **giá trị dev công khai** ngay dưới; dạng mã hoá của §6.4 cùng khoá `dev` của nó — **hoãn cùng DB dev chung**, hôm nay không giá trị nào dùng.

**Giá trị dev công khai — định nghĩa gốc.** Giá trị mang dạng của một bí mật nhưng **cố ý công khai**, nằm trong `appsettings.Development.json` hoặc `database/dev/tao-db-local.sql` để máy vừa clone về dựng được database cục bộ và chạy được mà không đặt gì thêm ([`../adr/0110-db-cuc-bo-moi-dev-gia-tri-dev-cong-khai-trong-git-hoan-db-chung.md`](../adr/0110-db-cuc-bo-moi-dev-gia-tri-dev-cong-khai-trong-git-hoan-db-chung.md) quyết định 1, 2). Chỉ các nhóm trong bảng dưới là giá trị dev công khai; giá trị ngoài bảng thì không:

| Nhóm | Ranh giới — ra ngoài ranh giới là bí mật thật, S6 cấm |
| --- | --- |
| Mật khẩu của role `coreandskill_owner` và `coreandskill_app` — các câu `ALTER ROLE … PASSWORD` trong `database/dev/tao-db-local.sql` | Chỉ nằm trong tệp dưới `database/dev/`; chỉ đặt cho role trên PostgreSQL của chính máy dev; không role nào trên máy khác mang các mật khẩu này (luật S28). `coreandskill_owner` là chủ database, chạy được DDL — mật khẩu của nó lọt lên máy chủ thì mất cả schema, không chỉ dữ liệu. Không rule gitleaks nào nhắm tệp `.sql`: rule mặc định bỏ lọt mật khẩu người chọn tay dán vào tệp `.sql` ngoài `database/dev/` — chỗ hở của cổng S6, nêu ở ô *Ép bằng gì* của S6 trong [`../RULES-BE.md`](../RULES-BE.md) |
| Mật khẩu trong `ConnectionStrings:Core` | Máy đích là máy cục bộ; mật khẩu trùng mật khẩu `coreandskill_app` mà `database/dev/tao-db-local.sql` đặt. Sửa bên nào thì sửa bên kia trong cùng thay đổi |
| Mật khẩu ban đầu của hai tài khoản do lệnh bootstrap tạo — khoá mật khẩu dưới `Core:Bootstrap` | Chỉ nằm ở `appsettings.Development.json`; không tệp cấu hình nào khác của repo mang giá trị cho các khoá này |

Chúng chỉ mở được một database cục bộ dựng từ script công khai, trên chính máy của dev. **Không tái dùng ở môi trường nào khác** (luật S28, [`../RULES-BE.md`](../RULES-BE.md)). Rủi ro còn lại — Postgres của máy dev nhận kết nối có mật khẩu từ mạng; lệnh bootstrap chạy vào database trên máy khác mà không đè hai mật khẩu — nằm ở mục *Tiêu cực* của ADR-0110. Lệnh `reset-operator-password` chạy vào database trên máy khác mà quên đặt mật khẩu mới mang cùng rủi ro với lệnh bootstrap — mô tả ở [`../database/script-runbook.md`](../database/script-runbook.md) §8.

| Nơi | Được chứa | Cấm |
| --- | --- | --- |
| File cấu hình mặc định của server (vào repo) | Cấu trúc khoá, giá trị không nhạy cảm, giá trị mặc định an toàn | Mọi giá trị thật của môi trường chạy; mọi giá trị dev công khai; mọi giá trị mã hoá của §6.4 — tệp này đi theo artifact lên máy chủ |
| `appsettings.Development.json` của server (**vào** repo) | Giá trị **không bí mật** cho máy lập trình viên — origin FE trong allowlist CORS, mã và tên đơn vị của lệnh bootstrap, thư mục kho tệp. **Giá trị dev công khai** của `ConnectionStrings:Core` và `Core:Bootstrap` ở bảng trên. Tệp **không** đi vào gói publish — luật S23 vế (e); `src/BE/CoreAndSkill.Api/CoreAndSkill.Api.csproj`, chuỗi `CopyToPublishDirectory="Never"` | Mọi bí mật **thật**: chuỗi kết nối mang mật khẩu tới máy khác máy cục bộ, khoá ký, mật khẩu của bất kỳ môi trường nào khác; khoá giải mã |
| File cấu hình của môi trường khác (**không** vào repo) | Chuỗi kết nối, khoá ký | — |
| Kho secret của công cụ phát triển (`user-secrets`, ngoài cây làm việc) | Mọi bí mật thật của máy lập trình viên; giá trị riêng đè giá trị dev công khai — nguồn này nạp sau `appsettings.Development.json` | — |
| Biến môi trường lúc triển khai | Như trên, cho môi trường chạy | — |
| `environments/*.ts` của FE | `apiBaseUrl`, cờ `production` | Bất cứ thứ gì lộ ra là phải đổi |

**Cổng của S6:** gitleaks chạy trong CI **ngay từ giai đoạn 1**, trên toàn repo kể cả `docs/`. Allowlist toàn cục của nó (`.gitleaks.toml` ở gốc repo) chỉ chứa **placeholder rõ ràng** trong tài liệu, không chứa mẫu nới cho mã nguồn. Các rule tuỳ chỉnh `appsettings-*` bắt mật khẩu rõ trong `appsettings*.json` bất kể entropy (luật S23 vế (b), (f) — [`RULES-BE.md`](../RULES-BE.md)) miễn trừ đúng các giá trị dev công khai **theo giá trị**, trong đúng `appsettings.Development.json`, không theo cả tệp; khi DB dev chung quay lại, thêm đúng dạng §6.4. Rule mặc định mà báo khoá `dev` thì allowlist chỉ phủ đúng khoá cấu hình đó, trong đúng tệp đó. Phát hiện đã xét là báo sai — chuỗi giả trong test — thì ghi đúng fingerprint của nó vào `.gitleaksignore` ở gốc repo, kèm lý do; không nới `.gitleaks.toml` cho cả một thư mục.

⚠️ Rule mặc định **không** thay được các rule đó: gitleaks 8.30.1 — bản CI ghim — bỏ lọt nhiều mật khẩu người chọn tay dán vào `appsettings*.json`, kể cả khi khác giá trị dev công khai (đo 2026-09-29). Bước *Canary S23* của CI giữ cho hai rule còn đỏ được; mật khẩu người chọn tay ở tệp khác vẫn là chỗ hở của cổng S6 — ô *Ép bằng gì* của S6 ở [`../RULES-BE.md`](../RULES-BE.md).

> 📖 Lý do, bẫy, ví dụ mở rộng: [`repo-artifact.md`](../wiki-core/be/ly-do/repo-artifact.md) §6.1

### 6.2 File cấu hình mặc định vẫn phải vào repo

Khuôn đúng: **file mặc định vào repo với cấu trúc đầy đủ và giá trị rỗng hoặc vô hại; `appsettings.Development.json` vào repo với giá trị không bí mật và giá trị dev công khai (§6.1) — đủ để máy vừa clone khởi động được với database cục bộ**. File của môi trường khác bị loại trừ theo mẫu tên, và mẫu đó chừa đúng `appsettings.Development.json`. Bí mật thật đi qua `user-secrets` và không bao giờ nằm trong tệp; gitleaks (S6) quét cả tệp này.

> 📖 Lý do, bẫy, ví dụ mở rộng: [`repo-artifact.md`](../wiki-core/be/ly-do/repo-artifact.md) §6.2

### 6.3 Máy mới clone về cần tạo gì

| Cần tạo | Ở đâu | Lấy giá trị từ đâu |
| --- | --- | --- |
| Hai role, database cục bộ, schema, quyền của tài khoản ứng dụng | máy cá nhân | [`../database/script-runbook.md`](../database/script-runbook.md) §6 |
| Thư mục kho tệp | máy cá nhân, đúng đường dẫn khai ở `Core:File:RootPath` của `appsettings.Development.json` | tạo tay — Core không tự tạo; [`../database/script-runbook.md`](../database/script-runbook.md) §6 |
| Đơn vị hệ thống, đơn vị nghiệp vụ đầu tiên và hai tài khoản đầu tiên | cơ sở dữ liệu cục bộ | Lệnh bootstrap — **cùng lệnh** với bản cài thật; mật khẩu ban đầu có sẵn trong `appsettings.Development.json` — [`../database/script-runbook.md`](../database/script-runbook.md) §3.3 |
| Giá trị riêng thay giá trị dev công khai — **tuỳ chọn** | kho secret của công cụ phát triển (`user-secrets`) | tự đặt; tên khoá của lệnh bootstrap: [`../database/script-runbook.md`](../database/script-runbook.md) §3.3 |
| Thư viện của FE | thư mục FE | lệnh cài, đọc từ lockfile |
| Chứng chỉ HTTPS phát triển được máy tin cậy, và bản xuất cho máy chủ dev của FE | kho chứng chỉ của máy cá nhân; tệp xuất nằm ở thư mục `.cert/` trong `src/FE/` — thư mục bị `.gitignore` loại trừ, không bao giờ commit (lệnh kiểm 5 ở §10) | Lệnh và khai báo trong `angular.json`: [`../wiki-core/fe/17-phuc-vu-va-trien-khai.md`](../wiki-core/fe/17-phuc-vu-va-trien-khai.md) §4.2 |
| Origin của FE được API nhận — `https://localhost`, cổng nào cũng được | không phải khai: ở Development API nhận mọi cổng `https://localhost` ([`be-api-controller.md`](be-api-controller.md) §7.3, [ADR-0129](../adr/0129-development-nhan-moi-cong-https-localhost-mot-ham-origin-chung-cho-cors-va-lop-1-go-kiem-cong-prestart.md)). ✅ CÓ THẬT (đối chiếu 2026-11-09): `src/BE/Core/CoreAndSkill.Core.Web/Security/OriginAllowlist.cs`, chuỗi `isDevelopment && IsDevelopmentLocalhostOrigin(origin)` | Cụm phải khớp và lệnh kiểm: [`chay-may-dev.md`](chay-may-dev.md) §5 |

Máy dev cũng chạy HTTPS — [`../adr/0015-fe-va-api-khac-nguon.md`](../adr/0015-fe-va-api-khac-nguon.md).

> 📖 Lý do, bẫy, ví dụ mở rộng: [`repo-artifact.md`](../wiki-core/be/ly-do/repo-artifact.md) §6.3

### 6.4 Giá trị cấu hình mã hoá — định nghĩa gốc

> 📐 **ĐÍCH ĐẾN — CHƯA THI CÔNG.** Quyết định và cái giá: [`../adr/0097-mat-khau-db-dev-chung-vao-git-ma-hoa-aes-gcm-khoa-ngoai-repo.md`](../adr/0097-mat-khau-db-dev-chung-vao-git-ma-hoa-aes-gcm-khoa-ngoai-repo.md), sửa một phần bởi [`../adr/0098-giai-ma-o-buoc-dung-options-mot-db-dev-chung-khoa-dev-trong-git.md`](../adr/0098-giai-ma-o-buoc-dung-options-mot-db-dev-chung-khoa-dev-trong-git.md) — giải mã ở bước dựng `CoreConnectionOptions`, khoá `dev` nằm trong git. Luật: S6, S23 ([`../RULES-BE.md`](../RULES-BE.md)); S24, S25 là luật của ADR-0097, ADR-0098 đang tạm hoãn, không có dòng (bảng *Phân loại* của [`../adr/0114-bo-so-no-luat-ve-rules-viec-ton-sang-issues-review-khong-sinh-viec-stop-chan-review-mot-lan-go-nhanh-chua-co-src.md`](../adr/0114-bo-so-no-luat-ve-rules-viec-ton-sang-issues-review-khong-sinh-viec-stop-chan-review-mot-lan-go-nhanh-chua-co-src.md)).
>
> 🛑 **Với khoá `dev`, mã hoá chỉ là che mắt**: khoá nằm cạnh bản mã, nên ai đọc được repo thì giải được mật khẩu DB dev. Điều kiện để chấp nhận được: ADR-0098, quyết định 3.4.
>
> **Hoãn cùng DB dev chung** ([`../adr/0110-db-cuc-bo-moi-dev-gia-tri-dev-cong-khai-trong-git-hoan-db-chung.md`](../adr/0110-db-cuc-bo-moi-dev-gia-tri-dev-cong-khai-trong-git-hoan-db-chung.md)): hôm nay không giá trị nào trong repo dùng dạng này, không khoá `dev` nào nằm trong repo. Mục này là luật cho lúc nhóm dựng lại DB dev chung.

| Mục | Giá trị |
| --- | --- |
| Chỗ được phép | Phần mật khẩu của `ConnectionStrings:Core` — khoá `Password` hoặc một tên đồng nghĩa mà Npgsql nhận. Trong repo: chỉ trong `appsettings.Development.json`, và chỉ mang mã khoá `dev`. Ngoài repo: biến môi trường của máy chủ, mã do DevOps đặt — được, không bắt buộc. **Không khoá cấu hình nào khác** |
| Dạng | `enc:v1:<mã khoá>:<dữ liệu>` |
| `v1` | AES-256-GCM. Nonce 12 byte ngẫu nhiên, mới cho mỗi lần mã hoá; tag 16 byte. `<dữ liệu>` là base64url không đệm của nonce ‖ bản mã ‖ tag. Dữ liệu liên kết (AAD) là các byte ASCII của chuỗi đầu `enc:v1:<mã khoá>:`. Bản rõ mã UTF-8 |
| Mã khoá | Chữ thường và chữ số, 1–16 ký tự. `dev` là mã **dành riêng** cho khoá nằm trong git. Mã khác không dùng lại mã đã từng phát |
| Khoá | 32 byte ngẫu nhiên, base64 chuẩn, ở khoá cấu hình `Core:ConfigEncryption:Keys:<mã khoá>`. Khoá `dev`: trong `appsettings.Development.json`, cạnh bản mã. Khoá mọi mã khác: biến môi trường `Core__ConfigEncryption__Keys__<mã khoá>` do DevOps cấp, **không bao giờ** trong tệp nào của repo. Nhóm khoá trống là hợp lệ |
| Nhận diện dấu | Chuỗi con `enc:v<số>:` ở bất kỳ đâu trong một giá trị, **không phân biệt hoa thường**. Dấu này là không gian tên dành riêng: bản rõ không được chứa nó |
| Xét trên | Giá trị **hiệu lực**, sau khi mọi nguồn cấu hình đã gộp. Giá trị bị nguồn sau đè thì không bao giờ được giải |
| Không có dấu | Dùng nguyên |
| Có dấu mà không giải được — thiếu khoá mang đúng mã, sai khoá, bị sửa, sai dạng, phiên bản lạ, nằm ngoài chỗ được phép — hoặc một khoá sai dạng | Tiến trình **không khởi động**. Thông điệp nêu khoá cấu hình và mã khoá, trỏ về mục này; không in bản rõ, bản mã hay khoá |

Khi có DB dev chung, máy clone về có sẵn khoá `dev`. Máy không dùng DB dev chung thì đè `ConnectionStrings:Core` bằng `user-secrets` trỏ vào database cục bộ: `user-secrets` đứng sau `appsettings.Development.json` trong thứ tự nguồn của framework, nên thắng.

```bash
# Sinh khoá — in base64 của 32 byte ngẫu nhiên. Khoá dev: chỉ khi dựng DB dev chung lần đầu.
openssl rand -base64 32

# Mã hoá một mật khẩu: lệnh đọc mật khẩu từ đầu vào chuẩn, KHÔNG nhận nó qua tham số.
dotnet run --project src/BE/CoreAndSkill.Api -- core encrypt-secret --key dev
```

Khoá mang mã khác `dev` không bao giờ truyền làm tham số dòng lệnh: lịch sử shell giữ lại nó.

**Khoá `dev` không xoay.** Lịch sử git giữ cả khoá cũ lẫn bản mã cũ, nên xoay khoá không thu hồi gì. Khi có người rời nhóm: gỡ quyền đọc repo; nếu người đó còn với tới DB dev, **đổi mật khẩu `coreandskill_app`** của DB dev, mã hoá lại bằng khoá `dev`, commit. Khoá của môi trường máy chủ là việc của DevOps.

Không có lệnh giải mã — lý do ở ADR-0097, quyết định 7.

> 📖 Lý do, bẫy, ví dụ mở rộng: [`repo-artifact.md`](../wiki-core/be/ly-do/repo-artifact.md) §6.4

---

## 7. File sinh tự động

| Loại | Vào repo |
| --- | --- |
| Sinh **mỗi lần build** bởi chính chuỗi build | ✘ |
| Sinh **theo yêu cầu** bằng một lệnh chạy tay (kiểu từ hợp đồng API, mã từ lược đồ) | ✔ |

Với loại thứ hai, hai điều bắt buộc:

**Một — mọi file sinh phải mang dấu ở dòng đầu:**

```text
// <auto-generated>
//     File này do <lệnh sinh> tạo ra. ĐỪNG SỬA TAY.
//     Sửa nguồn rồi chạy lại lệnh: <lệnh chính xác>
// </auto-generated>
```

**Hai — cổng phải kiểm file sinh còn khớp nguồn.** Chạy lại lệnh sinh, rồi kiểm cây làm việc còn sạch không:

```bash
<lệnh sinh>
git diff --exit-code   # PASS khi không có thay đổi
```

> 📖 Lý do, bẫy, ví dụ mở rộng: [`repo-artifact.md`](../wiki-core/be/ly-do/repo-artifact.md) §7

---

## 8. `.gitignore` không cứu được file ĐÃ track — đây là cái bẫy

`.gitignore` chỉ có tác dụng với file **git chưa từng biết tới**.

| Việc vừa làm | Kết quả thật |
| --- | --- |
| Thêm mẫu vào `.gitignore` | File đã track: **không đổi gì cả** |
| Thêm mẫu + gỡ khỏi chỉ mục | File thôi được theo dõi từ commit này trở đi |
| Cả hai bước trên | Nội dung cũ **vẫn còn trong lịch sử** — với secret, coi như đã lộ |

**Với secret đã lỡ commit, xử lý duy nhất đúng là: coi nó đã lộ và đổi giá trị.** Viết lại lịch sử không bao giờ thay thế được việc đổi khoá.

> Mọi lệnh git ghi thuộc về người dùng, không phải agent ([`../../.claude/CLAUDE.md`](../../.claude/CLAUDE.md) §1). Khi phát hiện file cần gỡ khỏi chỉ mục, agent **báo lệnh cần chạy** và dừng lại.

> 📖 Lý do, bẫy, ví dụ mở rộng: [`repo-artifact.md`](../wiki-core/be/ly-do/repo-artifact.md) §8

---

## 9. Tổ chức `.gitignore`

Một file gốc cho thứ chung; mỗi cây con một file riêng cho thứ đặc thù.

```
.gitignore              # thứ chung: cấu hình IDE, file tạm của hệ điều hành
src/BE/.gitignore       # output build .NET, cấu hình theo môi trường
src/FE/.gitignore       # thư mục gói, output build, cache công cụ
```

Hai quy tắc: **không mẫu nào lặp ở hai file**; mỗi mẫu không hiển nhiên phải có chú thích một dòng nói nó loại trừ cái gì.

> 📖 Lý do, bẫy, ví dụ mở rộng: [`repo-artifact.md`](../wiki-core/be/ly-do/repo-artifact.md) §9

---

## 10. Kiểm bằng lệnh, không bằng bảng liệt kê

Theo [`../../.claude/CLAUDE.md`](../../.claude/CLAUDE.md) §6, không chép danh sách file vi phạm vào tài liệu. Kiểm bằng lệnh:

```bash
# 1. Artifact build lọt vào chỉ mục — PASS khi in ra 0
git ls-files | grep -cE '/(bin|obj|dist|node_modules)/' || true

# 2. File cấu hình của môi trường khác Development lọt vào chỉ mục — PASS khi in ra 0
#    appsettings.Development.json được phép: nó vào repo, chỉ mang giá trị không bí mật và giá trị dev công khai (§6.1)
git ls-files | grep -E 'appsettings\.[A-Za-z]+\.json$' | grep -vc 'appsettings\.Development\.json$' || true

# 3. Đường dẫn lẽ ra bị loại trừ nhưng .gitignore không khai — PASS khi không in gì
git status --porcelain --ignored=no | grep -E '/(bin|obj|dist|node_modules)/' || true

# 4. File lớn bất thường mới vào — PASS khi danh sách chỉ chứa ảnh của docs/Design/
git ls-files -s | awk '{print $4}' | xargs -I{} du -k {} 2>/dev/null | awk '$1 > 500'

# 5. Thư mục chứng chỉ HTTPS dev bị loại trừ, và chưa tệp nào trong đó vào chỉ mục
#    PASS khi dòng đầu in ra src/FE/.cert/probe.pem và dòng sau in ra 0
git check-ignore src/FE/.cert/probe.pem
git ls-files | grep -c '^src/FE/\.cert/' || true

# 6. Tệp môi trường của bản cài bị loại trừ, và chưa vào chỉ mục (luật F54, quy-uoc/fe-architecture.md §1.1)
#    PASS khi dòng đầu in ra src/FE/src/environments/environment.ban-cai.ts và dòng sau in ra 0
git check-ignore src/FE/src/environments/environment.ban-cai.ts
git ls-files | grep -c '^src/FE/src/environments/environment\.ban-cai\.ts$' || true
```

> 📖 Lý do, bẫy, ví dụ mở rộng: [`repo-artifact.md`](../wiki-core/be/ly-do/repo-artifact.md) §10

---

## 11. Cảnh báo — tài liệu không được neo vào file bị loại trừ

> **Luật D5:** trích dẫn trong tài liệu không được trỏ vào file bị `.gitignore` loại khỏi repo.

| Dạng vi phạm | Ví dụ | Thay bằng |
| --- | --- | --- |
| Trích dẫn file cấu hình môi trường để minh hoạ khoá cấu hình | trỏ vào file cấu hình riêng của máy | Trích file cấu hình **mặc định** đã vào repo |
| Trỏ vào file bên trong thư mục thư viện tải về | dẫn chứng hành vi của một gói | Nêu tên gói và phiên bản, kèm lệnh để người đọc tự mở |
| Trỏ vào output build để chứng minh kết quả | dẫn chứng bundle | Nêu lệnh dựng và tiêu chí PASS |

Cổng tài liệu kiểm luật này tự động; phần cổng không nhận ra là đường dẫn thuộc về người viết và người review ([`tieu-chi-review.md`](tieu-chi-review.md)).

> 📖 Lý do, bẫy, ví dụ mở rộng: [`repo-artifact.md`](../wiki-core/be/ly-do/repo-artifact.md) §11

---

## 12. Tên tệp phân biệt hoa thường — máy dev Windows, máy chủ Linux

Máy lập trình viên chạy Windows, máy chủ chạy Linux ([`../wiki-core/be/18-trien-khai-va-van-hanh.md`](../wiki-core/be/18-trien-khai-va-van-hanh.md) §7); Windows coi `NguoiDung.ts` và `nguoi-dung.ts` là **một** tệp, Linux coi là **hai**.

| Luật | Chi tiết |
| --- | --- |
| Đường dẫn viết trong code khớp **chính xác** hoa thường với tên tệp trên đĩa | Áp cho cả import mã nguồn lẫn đường dẫn tài nguyên |
| Không có hai tệp chỉ khác nhau ở hoa thường | Chỉ một bản sống sót khi clone trên Windows |
| Tên tệp phía FE viết **chữ thường, nối bằng gạch ngang** | C# giữ `PascalCase` theo quy ước .NET |

Ba lớp chặn, và mỗi lớp có chỗ mù riêng:

| Lớp | Bắt được | Không bắt được |
| --- | --- | --- |
| `forceConsistentCasingInFileNames` trong `tsconfig` | Import TypeScript lệch hoa thường | Tệp dịch, ảnh, mọi tài nguyên trình biên dịch không nhìn tới |
| Build trong CI **trên Linux** | Mọi đường dẫn được phân giải lúc build | Đường dẫn ghép chuỗi lúc chạy |
| Đọc và review | Phần còn lại | — |

> 📖 Lý do, bẫy, ví dụ mở rộng: [`repo-artifact.md`](../wiki-core/be/ly-do/repo-artifact.md) §12

---

## 13. Checklist trước khi đề nghị commit

- [ ] Không có file nào trong nhóm "✘" của bảng §2 nằm trong thay đổi.
- [ ] Nếu có file cấu hình mới: giá trị thật nằm ngoài repo, file mặc định có đủ cấu trúc khoá (§6.2).
- [ ] Nếu đổi `appsettings.Development.json`: mọi mật khẩu trong đó vẫn nằm trong ranh giới của giá trị dev công khai (§6.1) — chuỗi kết nối trỏ máy cục bộ, mật khẩu khớp `database/dev/tao-db-local.sql`; không giá trị nào của môi trường khác vào tệp.
- [ ] Nếu có file sinh tự động: mang dấu "đừng sửa tay" kèm lệnh sinh (§7).
- [ ] Nếu `package.json` đổi: lockfile đổi theo, và không sửa tay (§3).
- [ ] Nếu thêm ảnh vào [`../Design/`](../Design/): đã nén, đúng định dạng, ghi đè đúng tên cũ (§5).
- [ ] Nếu thêm mẫu vào `.gitignore`: đã kiểm file tương ứng chưa bị track (§8).
- [ ] Nếu tài liệu có trích dẫn mới: không trỏ vào file bị loại trừ (§11).
- [ ] Chạy `bash .claude/check-docs.sh` nếu có sửa `.md`.

---

## 14. Nhánh và pull request

Mục này định nghĩa *"pull request"* mà [`../adr/0011-ci-github-actions.md`](../adr/0011-ci-github-actions.md) gắn cổng vào.

| Luật | Chi tiết |
| --- | --- |
| **Nhánh chính luôn ở trạng thái triển khai được** | Không đẩy thẳng lên nhánh chính. Mọi thay đổi đi qua một nhánh việc rồi hợp nhất bằng pull request |
| Nên: một nhánh việc cho một việc | Đặt tên theo việc, không theo người |
| **Cổng chạy trên pull request, và đỏ thì không hợp nhất** | Cổng tài liệu ở giai đoạn 1; thêm cổng BE và FE ở giai đoạn 2 |
| **Không viết lại lịch sử của nhánh đã đẩy lên** | Người khác đã kéo về rồi |
| **Tag phát hành Core đánh trên nhánh chính**, sau khi cổng xanh | §15 |

Luật A25 ([`../RULES.md`](../RULES.md) §3) phủ mọi hàng in đậm của bảng. Vế nào đang tạm dừng, khi nào áp lại: ô *Ép bằng gì* của hàng A25 ở [`../RULES-BE.md`](../RULES-BE.md).

> 🛑 **Mọi lệnh git ghi ở đây là của người dùng**, không phải của agent ([`../../.claude/CLAUDE.md`](../../.claude/CLAUDE.md) §1). Agent dừng lại và nói rõ cần chạy lệnh gì.

> 📖 Lý do, bẫy, ví dụ mở rộng: [`repo-artifact.md`](../wiki-core/be/ly-do/repo-artifact.md) §14

---

## 15. Phiên bản Core và cách một dự án lấy Core

Quyết định nền: [`../adr/0016-phan-phoi-core-bang-clone.md`](../adr/0016-phan-phoi-core-bang-clone.md). Mục này chỉ nói **thao tác**.

### 15.1 Tệp `CORE_VERSION` ở gốc repo dự án

Ba dòng, không hơn: tag Core đang dùng, mã commit đầy đủ của tag đó, ngày kéo về. Cập nhật **cùng lúc** với lần kéo — một tệp nói sai còn tệ hơn không có tệp.

### 15.2 Đánh tag ở repo Core

Tag theo dạng `core-vMAJOR.MINOR.PATCH`, tăng theo đúng nghĩa quen thuộc: `PATCH` cho sửa lỗi không đổi hợp đồng, `MINOR` cho thêm khả năng mà bản cũ vẫn chạy, `MAJOR` cho thay đổi phá vỡ. Cùng lúc đánh tag, ghi một mục trong `CHANGELOG.md` ở gốc repo Core; mục của thay đổi phá vỡ **bắt buộc** có phần *"dự án phải làm gì"*. Thay đổi mà dự án phải làm theo ở vùng dự án (§15.5) — một dòng mới ở `Program.cs`, một khoá mới ở `appsettings.json` của host, một dòng mới ở Dockerfile — cũng **bắt buộc** có phần đó, kể cả khi không phá vỡ: host thuộc dự án, nên lần kéo bản mới không tự mang thay đổi đó tới ([`../adr/0100-host-thuoc-vung-du-an-ba-vung-so-huu-tep.md`](../adr/0100-host-thuoc-vung-du-an-ba-vung-so-huu-tep.md)).

### 15.3 Kéo một bản Core mới về dự án

Repo dự án giữ thêm một remote trỏ về repo Core. Trình tự: đọc `CHANGELOG.md` trước → kéo về theo **tag**, không theo nhánh → xử lý xung đột (xung đột ở tệp vùng Core nghĩa là luật 1 của ADR-0016 đã bị vi phạm từ trước; xung đột ở host thì giải theo phần *"dự án phải làm gì"* của `CHANGELOG.md`) → chạy cổng và bộ test → cập nhật `CORE_VERSION`.

> 🛑 Các lệnh git ghi ở bước này là **của người dùng**, không phải của agent ([`../../.claude/CLAUDE.md`](../../.claude/CLAUDE.md) §1). Agent dừng lại và nói rõ cần chạy lệnh gì.

### 15.4 Dự án cần đổi một hành vi của Core

| Tình huống | Làm gì |
| --- | --- |
| Có seam sẵn | Cấp giá trị qua seam. Không sửa tệp Core |
| Chưa có seam, nhưng nhu cầu chung | Thêm seam **ở repo Core**, đánh tag, rồi kéo về dự án |
| Nhu cầu chỉ của riêng dự án này | Viết trong module của dự án. Không nâng lên Core — ngưỡng ở [`../kien-truc-core-module.md`](../kien-truc-core-module.md) §4.2 |

Không sửa thẳng tệp thuộc vùng Core (§15.5) của bản clone.

> 📖 Lý do, bẫy, ví dụ mở rộng: [`repo-artifact.md`](../wiki-core/be/ly-do/repo-artifact.md) §15.4

### 15.5 Vùng sở hữu tệp — định nghĩa gốc

Luật 1 của [`../adr/0016-phan-phoi-core-bang-clone.md`](../adr/0016-phan-phoi-core-bang-clone.md) — *dự án không sửa vùng Core* — đọc theo bảng này ([`../adr/0100-host-thuoc-vung-du-an-ba-vung-so-huu-tep.md`](../adr/0100-host-thuoc-vung-du-an-ba-vung-so-huu-tep.md)). Bảng trả lời *"dự án được sửa tệp nào"*. Câu *"đổi tệp nào cần `core-reviewer`"* là câu khác, trả lời ở khối `core-paths` ([`../kien-truc-core-module.md`](../kien-truc-core-module.md) §10). Mọi đường dẫn trong khối đó thuộc vùng Core.

| Vùng | Đường dẫn | Dự án được làm gì |
| --- | --- | --- |
| **Dự án** | `src/BE/CoreAndSkill.Api/` · `src/BE/Modules/` · `database/scripts/modules/` · `database/dev/` · `CORE_VERSION` · `src/FE/src/app/modules/` · tệp lắp ráp `src/FE/src/app/sample-catalog.assembly*.ts` và `src/FE/public/i18n-sample/` của module ví dụ ([ADR-0155](../adr/0155-repo-core-chua-mot-module-mau-giao-dien-chi-fe-chi-ban-dev-du-lieu-trong-bo-nho-menu-them-bang-tep-lap-rap-chi-dev.md) quyết định 5) | Mọi thứ. Core không phụ thuộc nội dung của chúng; repo Core giữ host và `database/dev/` làm **mẫu** — tệp ở `database/dev/` phải khớp host (§6.1), nên đi cùng vùng với host. Module ví dụ `sample-catalog` thì dự án **xoá** — §15.6, mục *Gỡ module ví dụ* |
| **Dùng chung có thủ tục** | `src/BE/CoreAndSkill.slnx` · `src/BE/Directory.Packages.props` | Chỉ **thêm** dòng của mình — project của module, gói của module. Không sửa, không xoá dòng của Core |
| **Core** | Mọi đường dẫn trong khối `core-paths` · `src/BE/Tests/` · `CHANGELOG.md` · mọi đường dẫn còn lại dưới `src/BE/` và `database/` | Không sửa. Cần đổi hành vi thì theo §15.4 |
| `docs/`, `spec/` | Theo khoá `scope` của từng tệp ([`../../.claude/CLAUDE.md`](../../.claude/CLAUDE.md) §9): `core` thuộc vùng Core, `du-an` thuộc vùng dự án | — |
| **Chưa phân vùng** | Phần `src/FE/` nằm ngoài khối `core-paths` — composition root `app.config.ts`, `angular.json`, `environments/` ([`../adr/0059-cong-fe-canary-va-tai-san-fe-cua-core-vao-core-paths.md`](../adr/0059-cong-fe-canary-va-tai-san-fe-cua-core-vao-core-paths.md), phương án C); tệp gốc repo không kể ở trên. Style toàn cục `src/FE/src/styles/`, gồm bảng màu ở các tệp sinh `sinh-*.css` (đối chiếu 2026-11-12), đã vào khối nên thuộc vùng Core; dự án cần màu riêng chờ cơ chế bảng màu theo §15.4 ([`../adr/0125-ca-thu-muc-styles-fe-vao-core-paths-bang-mau-du-an-cho-co-che-rieng.md`](../adr/0125-ca-thu-muc-styles-fe-vao-core-paths-bang-mau-du-an-cho-co-che-rieng.md) quyết định 3) | Chưa có luật. Cổng của A17 ([`../RULES-BE.md`](../RULES-BE.md)) chờ hàng này rỗng |

### 15.6 Dựng dự án mới từ bản clone — giá trị mang tên Core phải thay

Bốn nhóm giá trị trong vùng dự án mang tên của repo Core. Dự án thay chúng **một lần**, lúc dựng, cùng lúc tạo `CORE_VERSION` (luật A19):

| Giá trị | Ở đâu | Không thay thì |
| --- | --- | --- |
| `UserSecretsId` — sinh GUID mới | `.csproj` của host | Hai repo trên một máy dùng chung một kho `user-secrets`: chuỗi kết nối, mật khẩu bootstrap chạy sang repo kia mà không báo |
| Tên cookie phiên và cookie antiforgery | `Core:Auth:CookieName`, `Core:Auth:AntiforgeryCookieName` trong `appsettings.json` của host | Trình duyệt không cách ly cookie theo cổng: hai app trên `localhost`, hoặc dưới cùng miền cha, ghi đè phiên của nhau |
| Thư mục kho tệp | Dockerfile của host; `Core:File:RootPath` của mỗi môi trường | Hai sản phẩm chung thư mục thì bảo trì kho tệp của bên này xoá tệp *"không có bản ghi"* của bên kia |
| Tên database dev `coreandskill_dev` và hai role `coreandskill_owner`, `coreandskill_app` | Máy dev: `database/dev/tao-db-local.sql` và chuỗi kết nối của `appsettings.Development.json` — hai tệp phải khớp nhau (§6.1), cả hai thuộc vùng dự án (§15.5); lệnh máy dev đọc tên từ hai tệp đó. Bản cài: tên database ở `PGDATABASE` hay khoá `POSTGRES_DB` của `.env`; tên hai role qua biến `POSTGRES_OWNER_ROLE`, `POSTGRES_APP_ROLE` — biến môi trường của lệnh cài, hay khoá cùng tên, bắt buộc, trong `.env` của bản cài Compose ([ADR-0157](../adr/0157-database-core-va-module-da-tach-du-an-ha-nguon-them-module-theo-mot-muc-runbook-may-dev-mot-lenh-vao.md) quyết định 17–22; cách gọi: [`../database/script-runbook.md`](../database/script-runbook.md) §3.3, đoạn *Tên hai role*). ✅ CÓ THẬT (đối chiếu 2026-11-17, đọc tệp): `database/cai-dat-db-moi.sh`, chuỗi `vh_nhan_ten_vai "${POSTGRES_OWNER_ROLE:-$VH_VAI_CHU_MAC_DINH}"`; `scripts/dev/ap-db-dev.sh` đọc role chủ từ câu `CREATE DATABASE … OWNER` của `tao-db-local.sql`. Chọn tên một lần, lúc dựng: đổi biến trên bản cài đã có không đổi tên role thật | Hai repo trên một máy dùng chung một database dev: script schema, lệnh bootstrap của repo này ghi vào database của repo kia, và dựng lại bằng `dropdb` xoá dữ liệu của cả hai — rủi ro ở mục *Tiêu cực* của [ADR-0110](../adr/0110-db-cuc-bo-moi-dev-gia-tri-dev-cong-khai-trong-git-hoan-db-chung.md). Role thuộc cả cụm Postgres: giữ tên thì hai repo dùng chung một cặp tài khoản, cùng mật khẩu công khai |

Database của module: [`../database/script-runbook.md`](../database/script-runbook.md) §1.1.

#### Gỡ module ví dụ

✅ **CÓ THẬT** (đối chiếu 2026-11-22, nhánh `projects/trung-tam-day-them/dev`) — nhánh này đã gỡ module ví dụ theo các bước dưới đây ([ADR-0167](../adr/0167-module-trung-tam-mot-khoa-ba-cach-viet-schema-trung-tam-bang-class-giu-ten-khoa-quyen-trong-migration-dau-fe-goi-http-go-module-vi-du-chua-cho-ngan-hang.md) quyết định 7). Bước 1–3, 4a: thư mục `src/FE/src/app/modules/sample-catalog/`, `src/FE/public/i18n-sample/`, `database/scripts/modules/sample-catalog/` và tệp `src/FE/src/app/sample-catalog.assembly.ts` không có; `grep -rln -e 'sample-catalog' -e 'SAMPLE_CATALOG' -e 'i18n-sample' src/FE/src/app/app.routes.ts src/FE/src/app/app.config.ts src/FE/angular.json src/FE/eslint.boundaries.cjs src/FE/public database/scripts`, chạy ở gốc repo, không in gì. Bước 4: thư mục feature `sample-catalog` dưới `spec/` và spec màn của module dưới `docs/Design/Screens/` không có. Bước 5: `bash scripts/fe-gate.sh` xanh, section F4 `OK`; lượt đối chiếu không build. Phần database của bước 4a — dựng lại database dev hay chạy transaction xoá mềm — chưa ai đối chiếu.

Repo Core giữ một module ví dụ, `sample-catalog`: ví dụ cách dựng một module FE trên Core, chỉ bản dev, dữ liệu giả, không BE — khoá quyền màn *Học sinh* vào database bằng một script SQL ([ADR-0159](../adr/0159-quyen-theo-man-hinh-va-thao-tac-tren-danh-muc-co-san-trang-chi-tiet-vai-tro-thay-ma-tran-form-nguoi-dung-mang-vai-tro-van-hanh-toan-quyen-moi-don-vi.md) quyết định 7). Nó **không** phải phần của Core. Dự án thật **xoá** nó — lúc dựng, hoặc chậm nhất khi bắt đầu module đầu tiên của mình. Đây là danh sách bước duy nhất; `README.md` trong thư mục module chỉ trỏ về đây.

1. Xoá thư mục `src/FE/src/app/modules/sample-catalog/` và `src/FE/public/i18n-sample/`; xoá hai tệp `src/FE/src/app/sample-catalog.assembly.ts`, `src/FE/src/app/sample-catalog.assembly.empty.ts`.
2. Gỡ dòng trải `SAMPLE_CATALOG_ROUTES` ở `src/FE/src/app/app.routes.ts`; gỡ `SAMPLE_CATALOG_PROVIDERS`, `SAMPLE_CATALOG_I18N_SOURCES` ở `src/FE/src/app/app.config.ts`; gỡ dòng `fileReplacements` của tệp lắp ráp ở cấu hình `production` và `e2e` của `src/FE/angular.json`.
3. Gỡ `sample-catalog` khỏi `BUSINESS_MODULES` của `src/FE/eslint.boundaries.cjs`. Tệp đó thuộc khối `core-paths` — đây là dòng duy nhất bước gỡ sửa trong vùng Core.
4. Xoá thư mục feature `sample-catalog` dưới `spec/` và spec màn của module dưới `docs/Design/Screens/`.
4a. Xoá thư mục script của module dưới `database/scripts/modules/` — tên thư mục `sample-catalog`. Database đã áp script đó còn dòng danh mục và dòng cấp quyền của màn *Học sinh*: máy dev dựng lại database ([`../database/script-runbook.md`](../database/script-runbook.md) §6, đoạn *Dựng lại từ đầu khi lỡ tay*); database khác chạy, bằng tài khoản chủ schema `core`, một transaction xoá mềm dòng `core.role_permission` trỏ tới khoá `sample-catalog.students.%`, rồi xoá mềm các khoá đó và tài nguyên `sample-catalog.students`.
5. Build và chạy cổng FE: F4 xanh — không còn module nào thì rỗng khớp rỗng ([ADR-0036](../adr/0036-f4-rong-khop-rong-la-hop-le.md)).

Lần kéo bản vá sau mà repo Core có sửa module ví dụ thì gặp xung đột *sửa–xoá* trên tệp đã gỡ: giữ việc xoá. Tài liệu chế độ xem dưới khoá `sample-catalog.students` trong database dev nằm lại, không ảnh hưởng gì.
