---
kind: quyet-dinh
scope: du-an
verified: chua-doi-chieu
---

# ADR-0176 — Nhánh dự án `projects/manager-green/dev` dựng Manager Green bằng một module `nong-nghiep` theo khuôn ADR-0167; gỡ module `trung-tam` khỏi nhánh chỉ sau khi nó đã được commit trên nhánh của nó; tên sản phẩm qua seam `CORE_BRANDING`, database dev, cookie, kho tệp riêng theo repo-artifact §15.6; bộ màu xanh lá thay giá trị Pastel trong bảng token của nhánh, giữ cấu trúc hình; sáu pha tuần tự, cổng giữa pha là biên dịch, áp script, thử tay

> **Trạng thái:** Đã chấp nhận (2026-11-28) · Sửa một phần bởi [ADR-0177](0177-nhanh-du-an-manager-green-thi-cong-nong-nghiep-song-song-trung-tam-go-trung-tam-truoc-luot-cuoi-card-truoc-ma-mot-luot-be-mot-luc.md) (2026-11-28) · Bổ sung bởi [ADR-0178](0178-nhanh-du-an-don-vi-hanh-chinh-va-thu-vien-danh-muc-mau-la-tep-json-nhung-trong-module-api-chi-doc-don-vi-sao-chep-mang-library-key.md) (2026-11-28) · Bổ sung bởi [ADR-0179](0179-nhanh-du-an-tai-khoan-nong-ho-la-household-user-id-bo-loc-co-ten-household-scope-trong-nongnghiepdbcontext-nap-mot-lan-moi-request-dong-mac-dinh.md) (2026-11-28) · Bổ sung bởi [ADR-0180](0180-nhanh-du-an-loi-chung-tu-kho-chung-vat-tu-nong-san-ghi-so-khoa-dong-chung-tu-roi-dong-kho-theo-id-bang-ton-va-so-bien-dong-bo-dem-so-chung-tu-cua-module.md) (2026-11-28) · Sửa một phần bởi [ADR-0181](0181-nhanh-du-an-thong-bao-he-thong-gui-ngay-qua-inotificationpublisher-cung-giao-dich-khong-outbox-hen-gio-de-sau-khu-thong-bao-fe-a16-dung-o-core.md) (2026-11-28)
>
> Quyết định gắn *chờ câu N* chưa có hiệu lực cho tới khi người dùng trả lời câu N ở mục *Câu hỏi chờ người dùng*. Trả lời theo đề xuất thì ghi tại chỗ, cùng ngày, trước khi có dòng mã nào theo ADR này — tiền lệ ADR-0167 —, kèm một dòng ở [`nhat-ky-quyet-dinh.md`](nhat-ky-quyet-dinh.md). Trả lời khác đề xuất ở một phần đã thi công thì viết ADR mới.

## Bối cảnh

Người dùng chốt ngày 2026-11-27: dự án mới **Manager Green** — quản lý sản xuất nông nghiệp theo nghiệp vụ của VNPT Green, trừ Bản đồ số; giao diện theo Core, không chép thương hiệu VNPT; màu chủ đạo xanh lá; thi công tuần tự sáu pha, `core-reviewer` chỉ ở pha cuối, không hỏi lẻ từng bước. Ba BA đang soạn spec nháp ngoài repo; bản nháp sẽ vào thư mục spec `nong-nghiep`. Nhánh `projects/manager-green/dev` tách từ `projects/trung-tam-day-them/dev` và, như nhánh đó, không gộp về `main` ([ADR-0167](0167-module-trung-tam-mot-khoa-ba-cach-viet-schema-trung-tam-bang-class-giu-ten-khoa-quyen-trong-migration-dau-fe-goi-http-go-module-vi-du-chua-cho-ngan-hang.md) quyết định 10).

### Đọc hiện trạng ngày 2026-11-27

| Đọc gì | Kết quả |
| --- | --- |
| Ba nhánh | `git log --all --oneline --decorate`: `main`, `projects/trung-tam-day-them/dev`, `projects/manager-green/dev` cùng trỏ commit `a4abe74`. Toàn bộ mã module `trung-tam` và phần chạm Core của nhánh trung-tam — ADR-0165 tới ADR-0175 — đang ở index và cây làm việc, **chưa commit ở nhánh nào** |
| Module trong bản dựng | `src/BE/CoreAndSkill.Api/Program.cs`, chuỗi `builder.Services.AddTrungTamModule();`; `src/FE/eslint.boundaries.cjs`, chuỗi `BUSINESS_MODULES: ['trung-tam']`; trang chủ là trang doanh thu của module: `src/FE/src/app/app.config.ts`, chuỗi `provideCoreHome(TRANG_CHU_DU_AN)` |
| Tên sản phẩm | Seam `src/FE/src/app/core/config/core-branding.ts`, chuỗi `export interface CoreBranding` — `name` là hậu tố tiêu đề tab và panel màn đăng nhập, `shortName` là ô thương hiệu, `logoUrl` tuỳ chọn. Giá trị: `src/FE/src/app/app.config.ts`, chuỗi `provideCoreBranding({ name: 'CoreAndSkill', shortName: 'CS' })`. Bảng dịch Core không mang tên sản phẩm: `grep -i coreandskill src/FE/public/i18n/vi.json` không in gì |
| Bốn nhóm giá trị của [`../quy-uoc/repo-artifact.md`](../quy-uoc/repo-artifact.md) §15.6 | Nhánh trung-tam giữ nguyên giá trị của repo Core: `database/dev/tao-db-local.sql`, chuỗi `CREATE DATABASE coreandskill_dev OWNER coreandskill_owner`; `src/BE/CoreAndSkill.Api/appsettings.json`, chuỗi `"CookieName": "coreandskill.session"`; `src/BE/CoreAndSkill.Api/appsettings.Development.json`, chuỗi `"RootPath": "C:/CoreAndSkillData/files"`; `src/BE/CoreAndSkill.Api/CoreAndSkill.Api.csproj`, chuỗi `<UserSecretsId>4cc79a6c-` |
| Mã ngoài thư mục module nhắc module | `git grep -l -e trung-tam -e TrungTam -e trung_tam` trừ thư mục module, spec, docs, script: host, `.slnx`, Dockerfile, `app.config.ts`, `app.routes.ts`, `public/i18n-app/vi.json`, `eslint.boundaries.cjs`, `CHANGELOG.md` và các tệp dưới `src/FE/e2e/` — vùng Core. Phép đo chuyển động và kính đo trên màn module: `src/FE/e2e/hieu-nang/chuyen-dong.do-kinh.ts`, chuỗi `'/trung-tam/students?pageSize=100'`. Mã nguồn dưới `src/BE/Tests/` không nhắc module |
| Docs Core nhắc nhánh trung-tam | `git grep -l 'trung-tam-day-them/dev' -- docs/quy-uoc docs/database docs/RULES-FE.md docs/wiki-core` — các tệp in ra ghi phần chạm Core đang có trên cây là *chỉ trên nhánh `projects/trung-tam-day-them/dev`* |
| Kiểm khoá quyền lúc khởi động | `src/BE/Core/CoreAndSkill.Core.Infrastructure/Permissions/PermissionCatalogValidationHostedService.cs`, chuỗi `foreach (var source in sources)` — chỉ kiểm các nguồn đã đăng ký, không so với dòng trong database. Database còn khoá, mục menu của một module đã gỡ không chặn khởi động; chúng hiện ở màn Vai trò và trong menu |
| Bảng không thuộc đơn vị trong schema module | Phép nghiệm thu `S11-5-tenant-id` đòi mọi bảng ở schema module có `tenant_id`, danh sách miễn trừ không áp: `docs/database/schema-core.md:1256`. Thêm một miễn trừ là quyết định kiến trúc: `docs/database/schema-core.md:135` |
| Module vào outbox | Chưa có đường — [ADR-0166](0166-dbcontext-cua-module-dang-ky-qua-ham-cong-khai-cua-core-infrastructure-dung-chung-cau-hinh-voi-coredbcontext-unitofwork-lay-chien-luoc-tu-coredbcontext.md) quyết định 4; kích hoạt ADR riêng ở sự kiện đầu tiên của một module có người nhận |
| Bộ màu | `docs/Design/DESIGN.md:179` — bộ Pastel của khách trung-tam ([ADR-0170](0170-nhanh-du-an-thay-navy-dong-bang-bo-pastel-hai-che-do-nen-chu-trang-6e4efb-nen-trang-co-trang-tri-thanh-ben-chuyen-sac-vien-thuoc-component-giu-api.md)) |

Đây là bộ màu thứ ba trong dòng nhánh này: Navy + Đồng (ADR-0165), Pastel (ADR-0170), nay xanh lá. ADR-0170 ghi *khách đổi bộ màu lần thứ ba thì xét lại* đường tệp theme ngoài Core — phương án G dưới đây xét lại.

## Quyết định

Kiến trúc sư chốt ngày 2026-11-28; phần chờ người dùng ghi *chờ câu N*.

### 1. Cổng G0 và số phận module `trung-tam`

1. **G0 — người dùng, trước mọi lượt thi công trên nhánh này:** commit cây làm việc hiện tại lên `projects/trung-tam-day-them/dev`, kể cả tệp ADR này và dòng của nó ở [`muc-luc.md`](muc-luc.md); rồi tiến nhanh `projects/manager-green/dev` tới commit đó. Tệp ADR này chỉ trỏ tới tệp có trên nhánh trung-tam, nên cổng tài liệu nhánh đó vẫn chạy; số 0176 bị chiếm trên cả hai nhánh, nhánh trung-tam không cấp lại.
2. **Gỡ module `trung-tam` khỏi nhánh này sau G0 — chờ câu 1.** Gỡ mã BE, FE, script, spec, spec màn, card hợp đồng, khoá dịch của module; host, tuyến, trang chủ, `BUSINESS_MODULES` về trạng thái không module. Các tệp ADR của nhánh trung-tam giữ nguyên — lịch sử.
3. **Khuôn mẫu đọc từ git, không từ cây làm việc.** Agent đọc mã trung-tam bằng lệnh đọc đã cho phép: `git show projects/trung-tam-day-them/dev:<đường dẫn>`, `git grep <mẫu> projects/trung-tam-day-them/dev -- <thư mục>`, `git ls-tree -r --name-only projects/trung-tam-day-them/dev -- <thư mục>`.
4. **Database:** không migration gỡ nào cho trung-tam. Manager Green dùng database dev riêng dựng từ trống (quyết định 3) — không schema `trung_tam`, không dòng khoá hay mục menu của nó. Database `coreandskill_dev` của nhánh trung-tam, kể cả dữ liệu mẫu ở đơn vị `DEMO`, để nguyên.
5. **e2e Core sau khi gỡ:** tệp dữ liệu giả của module xoá; ca đo trên màn module dời sang màn Core có cùng loại phần tử — danh sách 100 dòng sang màn Người dùng; ô đo chỉ có ở màn module — `Segmented` mỗi dòng của Điểm danh — treo, ghi lý do trỏ ADR này, tới khi một màn nông nghiệp có phần tử đó. Ca trang chủ về trang chào của Core. Đây là việc một lần của lượt gỡ, không phải luật mới; chỗ đặt ca e2e cho màn module vẫn mở như ADR-0167 quyết định 8.
6. **Giữ mọi phần chạm Core mà trung-tam kéo vào** — đăng ký `DbContext` module, khung xuất, cột số xlsx, đường gỡ dòng của chính module, nghiệm thu mọi schema và dấu miễn index, biểu đồ, seam trang chủ: module `nong-nghiep` dùng lại. Phần nào tới hết pha 6 vẫn không ai dùng thì `core-reviewer` nêu ở lượt review cuối.

### 2. Module `nong-nghiep`

1. **Một khoá, bốn cách viết** — cùng phép đổi cách viết của ADR-0167 quyết định 1:

   | Cách viết | Giá trị | Dùng ở |
   | --- | --- | --- |
   | kebab | `nong-nghiep` | `module_key`; tiền tố mã quyền `nong-nghiep.<tài nguyên>.<thao tác>`; mã mục menu `nong-nghiep-<tài nguyên>`, `nong-nghiep-<nhóm>`; khu API `/api/v1/nong-nghiep/<tài nguyên>`; thư mục và `owner` của script `database/scripts/modules/nong-nghiep/`; thư mục FE `src/FE/src/app/modules/nong-nghiep/`, tên trong `BUSINESS_MODULES`, đoạn đầu URL FE; thư mục spec |
   | snake | `nong_nghiep` | Schema PostgreSQL |
   | Pascal | `NongNghiep` | `src/BE/Modules/NongNghiep/`, project và namespace `CoreAndSkill.Modules.NongNghiep.<Tầng>`, `NongNghiepDbContext`, `AddNongNghiepModule()` |
   | HOA liền | `NONGNGHIEP` | Tiền tố mã lỗi công khai `NONGNGHIEP.<TÀI NGUYÊN>.<LỖI>`, cùng khuôn mã lỗi của module trung-tam |

2. **Một module cho cả sáu pha, không tách kho hay thu mua.** Danh mục, tổ chức, mùa vụ, kho vật tư, thu mua, kho nông sản join chéo nhau — tiêu chí 2 của [`../kien-truc-core-module.md`](../kien-truc-core-module.md) §4.3 không đạt. Ghi sang module khác chỉ đi bằng sự kiện outbox, mà module chưa có đường vào outbox: tách là buộc mở Core trước pha 3.
3. **Áp khuôn ADR-0167** quyết định 2, 4, 5, 6, 7 phần cấu trúc, 8, 10 cho khoá mới; ADR-0168 cho màn bỏ về sau. Bốn chỗ khác:
   - **Khoá quyền theo pha.** Migration đầu của mỗi pha ghi khoá của mọi màn trong spec pha đó; mục menu vào nguồn seed cùng pha. Spec về theo pha, nên khuôn *một lần cho cả module* không dùng được. Sau mỗi pha, máy dev dựng lại database hay chạy `core seed-tenant-defaults`.
   - **FE định danh tiếng Anh theo khoá tài nguyên — chờ câu 3.** Dòng ngoại lệ có tên ở [`../quy-uoc/fe-routing-guard.md`](../quy-uoc/fe-routing-guard.md) §1.1 đổi tên module.
   - **Không seed vai trò** cho tới khi spec đề xuất vai trò và người dùng chốt — như câu 3 của ADR-0167.
   - **Spec màn đánh số từ 50**, không dùng lại 40–43 của nhánh trung-tam.
4. **Ngưỡng [`../kien-truc-core-module.md`](../kien-truc-core-module.md) §4.2 đếm module trên nhánh này: một.** Ghi sổ chứng từ, duyệt nhiều cấp, số chứng từ, đơn vị hành chính ở module. Module trên nhánh khác không tính là module thứ hai ở đây; khi hai nhánh dự án cùng có mã cho một thứ, đó là ứng viên đưa lên `main` — việc người dùng mở, không làm trên nhánh này.
5. **Core không mang tên module:** không chuỗi `nong-nghiep`, `nong_nghiep`, `NongNghiep` dưới `src/BE/Core/`, `src/BE/Tests/` và ba tầng `core/`, `shared/`, `platform/` của FE, trừ dòng `BUSINESS_MODULES` và dòng ngoại lệ có tên trong docs. Luật A5, chưa cổng; `core-reviewer` canh.
6. **Tổ chức là dữ liệu module trong một đơn vị Core.** Nhóm sản xuất, ban quản lý, nông hộ, vườn/ao/chuồng không ánh xạ vào `core.tenant`. Người đăng nhập là `core.app_user` của đơn vị, nối tới bản ghi module bằng id, không khoá ngoại xuyên schema. Nông hộ có đăng nhập không, ai thấy dữ liệu của ai: spec pha 1 trả lời; lọc theo dòng trong một đơn vị là việc của module.

### 3. Tên Manager Green — dự án đổi, Core giữ

| Nơi | Vùng | Làm gì |
| --- | --- | --- |
| Tiêu đề tab, panel màn đăng nhập, ô thương hiệu | Seam Core, giá trị ở `app.config.ts` — composition root, vùng dự án trên thực tế | `name: 'Manager Green'`, `shortName: 'MG'`, không `logoUrl`. Tiêu đề tab tự theo seam; `<title>` tạm của `src/FE/src/index.html` không mang tên sản phẩm, giữ |
| `src/FE/public/favicon.ico` | Dự án — ngoài khối `core-paths` | Giữ tới khi người dùng cấp logo riêng |
| `src/FE/public/i18n/` | Core | Không mang tên sản phẩm — không đổi |
| `src/FE/public/i18n-app/vi.json` | Dự án | Bỏ khoá trung-tam; thêm khoá nong-nghiep theo pha |
| Bốn nhóm §15.6 — chờ câu 2 | Dự án | `UserSecretsId` GUID mới; cookie `managergreen.session`, `managergreen.antiforgery`; kho tệp `C:/ManagerGreenData/files`; database dev `manager_green_dev`, role `manager_green_owner`, `manager_green_app`, mật khẩu dev công khai trùng tên role như khuôn [ADR-0110](0110-db-cuc-bo-moi-dev-gia-tri-dev-cong-khai-trong-git-hoan-db-chung.md). `tao-db-local.sql` và chuỗi kết nối đổi cùng lượt |
| `.env.example`, `docker-compose.yml` | Gốc repo, chưa phân vùng | Đổi giá trị mặc định mang tên: tên database, hai role, hai cookie, thư mục kho tệp. Giữ tên biến `COREANDSKILL_*`, tên tham số phiên `coreandskill.vai_chu`, `coreandskill.vai_ung_dung`: script Core đọc đúng các tên đó |
| Namespace, project, host `CoreAndSkill.*`, `.slnx` | Core và dùng chung | Không đổi. Module mang `CoreAndSkill.Modules.NongNghiep.*`: A3 nhận module bằng tiền tố `CoreAndSkill.Modules.` |
| `README.md` gốc, `src/FE/README.md`, `CHANGELOG.md` | Mô tả bộ khung; `CHANGELOG.md` thuộc Core | Không đổi tên. Tên và mô tả sản phẩm sống ở README của thư mục spec `nong-nghiep` |
| Đơn vị bootstrap `HETHONG`, `DEMO` | Dự án | Giữ |

Không thương hiệu VNPT: không logo, tên, bộ màu nhận diện, không dùng ảnh chụp màn hình VNPT Green làm nguồn giá trị hình. Spec được nêu VNPT Green là nguồn nghiệp vụ tham khảo.

### 4. Bộ màu xanh lá — phạm vi và cơ chế; mã màu do `design-expert` đề xuất, người dùng duyệt

1. **Cơ chế giữ như ADR-0165 quyết định 5, 6 — chờ câu 4:** giá trị chỉ ở bảng [`../Design/DESIGN.md`](../Design/DESIGN.md) §12 của nhánh; CSS do `node scripts/sinh-token.mjs` phát; F78 canh. Không tệp theme ngoài Core.
2. **Đổi giá trị, giữ cấu trúc hình — chờ câu 4.** Bộ xanh lá hai theme thay các màu Pastel ở bảng nguyên thuỷ; mọi bậc khác suy bằng `mix()` như ADR-0165 quyết định 3. Giữ: thanh bên tối chuyển sắc, khối trang trí, thẻ số liệu chuyển sắc, viên thuốc (ADR-0170 quyết định 4, 5); kính chỉ ở `core-card`, trừ thẻ số liệu ([ADR-0171](0171-nhanh-du-an-backdrop-filter-chi-o-core-card-tru-the-so-lieu-nen-dac-du-phong-do-cuon-tren-gpu-theo-adr-0146-va-thu-tay-khong-dat-thi-lui-cong-f79-chi-mien-card.md)); thẻ thanh đầu (ADR-0172); chuyển động mức Rõ (ADR-0173). Component giữ API.
3. **Token đổi giá trị, theo nhóm của §2:** nền trang, bề mặt, bề mặt trong mờ; màu chủ đạo — tách hai vai như ADR-0170 quyết định 3 nếu một giá trị không đạt cả hai ngưỡng; nhấn; sáu phân loại `--core-color-cat-*` kèm `-subtle`, `-text`; ba trạng thái `success`, `warning`, `info` — `danger` giữ đỏ hiện có; khối trang trí `--core-color-bg-deco-*`; thanh bên `--core-color-bg-sidebar*`; thẻ số liệu `--core-color-bg-stat-*`; biểu đồ `--core-color-chart-1…6` — tỉ lệ pha trong công thức được đổi nếu cần để giữ 3:1. Không đổi: chữ, khoảng cách, bo góc, cỡ, bóng, chuyển động.
4. **Ràng buộc, hai theme, trên nền đặc lẫn nền trong mờ của `core-card`:** chữ thường ≥ 4,5:1, chữ lớn ≥ 3:1; ranh giới control, vòng focus, chuỗi biểu đồ ≥ 3:1. Màu chủ đạo xanh lá và tông `success` dễ trùng sắc: `design-expert` đề xuất cách phân biệt, hay nêu rõ chỗ trùng để người dùng nhận; luật *màu không là kênh thông tin duy nhất* ở §2 giữ.
5. **Thứ tự:** (1) `design-expert` dựng bản xem trước từ màn thật của nhánh sau khi gỡ trung-tam, kèm bảng tương phản tính theo WCAG 2.2, ngoài git như bản xem trước của ADR-0165, ADR-0170; (2) người dùng duyệt; (3) `design-expert` ghi §12.2 → §12.3, gồm biểu đồ → §12.6 tính lại → §2 vai và ghi chú → một dòng §11 → bảng màu biểu đồ ở `Components/Chart.md`; §12.4 chỉ khi bộ sinh cần; (4) `frontend-expert` chạy bộ sinh; loại giá trị bộ sinh không diễn đạt được thì báo, không đoán; (5) ca test ghim giá trị theo bảng cũ đo lại theo bảng mới ở đợt test cuối. Không bước nào chạm database hay API.
6. **Phép đo kính của ADR-0171 quyết định 4 làm lại vì dời màn đo** (quyết định 1.5), không vì màu: màu không đổi chi phí kết xuất.

### 5. Sáu pha và cổng giữa pha

| Pha | Nội dung | Phải có trước khi vào pha | Kiến trúc sư đề xuất |
| --- | --- | --- | --- |
| 0 | Gỡ trung-tam, đổi tên, database dev riêng, bộ màu; spec nhập vào repo | G0; câu 1, 2, 4 | Mục *Thi công pha 0* |
| 1 | Danh mục nông nghiệp, vật tư, dịch bệnh; ngân hàng giá; tổ chức — nhóm sản xuất, ban quản lý, nông hộ, vườn/ao/chuồng; địa chỉ Tỉnh → Xã | **Dữ liệu chung mọi đơn vị** — đơn vị hành chính, thư viện danh mục mẫu — chờ câu 9. **Tổ chức ↔ người dùng** — quyết định 2.6, spec trả lời. Tệp đính kèm — ảnh, giấy chứng nhận: Core có `IFileStorage`, module cấp bộ kiểm quyền và mục đích tệp, không cần quyết định Core | Đơn vị hành chính là tệp dữ liệu có phiên bản trong mã module, chỉ đọc; bản ghi lưu mã kèm tên. Thư viện mẫu cũng trong mã module, đơn vị sao chép vào danh mục của mình rồi sửa được. Không bảng toàn hệ, không chạm Core. Bảng toàn hệ trong schema module chỉ khi spec đòi người vận hành sửa lúc chạy — khi đó ADR Core: miễn `S11-5` cho bảng module, đường ghi của tài khoản vận hành, entity không `ITenantScoped` |
| 2 | Quy trình, mùa vụ, kế hoạch, công việc, nhật ký dịch bệnh, dự báo | Quy trình nhiều cấp — mẫu quy trình nhiều bước hay duyệt nhiều cấp. Dự báo có dùng dữ liệu ngoài không — chờ câu 8. Giao việc có phát thông báo không | Quy trình trong module (§4.2). Dự báo chỉ tính từ dữ liệu trong hệ. Pha 2 không phát thông báo; dồn sang pha 6 |
| 3 | Kho vật tư | ADR dự án đầu pha: chứng từ có Ghi sổ; số chứng từ; chống âm kho khi hai người ghi sổ cùng lúc | Ghi sổ trong module: nháp → đã ghi sổ, bất biến sau ghi sổ, huỷ bằng chứng từ đảo. Số chứng từ: bộ đếm của module trong cùng transaction — `ICodeSequence` của Core 📐 chưa thi công, một module cần. Khoá dòng hay token đồng thời qua `IUnitOfWork`; `IUnitOfWork` không cho khoá dòng thì ADR Core — chưa đo |
| 4 | Thu mua, thu hoạch | — | Trong module. Thu hoạch nhập kho nông sản cùng module, cùng transaction, không sự kiện; phần nhập kho nối ở pha 5 |
| 5 | Kho nông sản | — | Dùng lại chứng từ và tồn kho của pha 3 trong module |
| 6 | Kiểm soát nội bộ, thông báo, trang chủ | ADR Core: đường vào outbox cho module — kích hoạt ADR-0166 quyết định 4. Kênh thông báo — chờ câu 7 | Thông báo trong ứng dụng, đã có ở Core. Email cần `IEmailSender` của dự án và một nhà cung cấp; SMS, Zalo là phụ thuộc ngoài — để sau. Trang chủ: seam `CORE_HOME` và `core-chart` đã có, không chạm Core |
| Cuối | `core-reviewer` BE, FE `toàn bộ` phần chạm Core từ G0, mỗi phạm vi tối đa hai vòng; test toàn bộ; người dùng commit | Pha 6 xong | — |

Spec có trang công khai không đăng nhập — ví dụ trang truy xuất bằng mã QR — thì ADR Core trước pha đó: đầu API ẩn danh và allowlist của luật A12.

**Cổng giữa pha N và N+1:**

1. Spec pha N+1 đã vào thư mục spec `nong-nghiep`, câu hỏi mở của nó người dùng đã duyệt; spec màn của mỗi màn có trước khối FE của màn đó.
2. Mọi mục ở cột *Phải có trước* của pha N+1 đã thành ADR hay dòng nhật ký.
3. Pha N kết thúc khi: `dotnet build` BE xanh; FE build và `bash scripts/fe-gate.sh` xanh; người dùng áp script của pha lên database dev riêng — host từ chối khởi động khi thiếu; người dùng thử tay đạt; `bash .claude/check-docs.sh` xanh.
4. Không chạy bộ test, không `core-reviewer` giữa các pha — lựa chọn của người dùng; cả hai dồn về hàng *Cuối*.

### 6. Dữ liệu mẫu — chờ câu 6

1. Một tài khoản riêng `du-lieu-mau` ở đơn vị `DEMO`, người dùng tạo qua màn Người dùng — mật khẩu không vào repo ([ADR-0022](0022-seed-dev-khong-co-duong-code-rieng.md)).
2. Script sinh dữ liệu viết trong thư mục tạm của phiên, **ngoài repo**: không vào git, không vào `database/scripts/` — vòng cài chạy mọi `*.sql` ở đó —, không vào `database/bu-du-lieu/` — vùng Core.
3. Ghi qua API của module bằng phiên của `du-lieu-mau`: luật miền, Ghi sổ, tồn kho chạy đúng như thao tác thật; `created_by` tự mang `du-lieu-mau`. SQL thẳng chỉ cho bảng không có luật ghi sổ, và tự ghi `created_by = 'du-lieu-mau'`.
4. Chỉ trên database dev `manager_green_dev`, chỉ đơn vị `DEMO`. Người dùng chạy, hay phiên chính chạy khi người dùng bảo.
5. Dọn bằng dấu `created_by = 'du-lieu-mau'` theo đơn vị, bảng con trước bảng cha. Script xoá sau khi chạy.

Đây là đường nạp dữ liệu mẫu tách khỏi việc tạo đơn vị mà *Dấu hiệu* 3 của [ADR-0023](0023-dich-vu-tao-don-vi-dung-chung.md) nêu, đặt ngoài repo nên không thêm đường mã nào.

## Phương án đã cân nhắc và vì sao loại

### Phương án A — Giữ `trung-tam` trong bản dựng làm khuôn mẫu sống

**Được:** khuôn mẫu đọc được bằng `Read`, `Grep`; bộ test module trung-tam tiếp tục canh phần chạm Core mà nó kéo vào; không lượt gỡ.

**Mất:** bản dựng Manager Green mang menu, khoá, trang chủ doanh thu của trung tâm dạy thêm; database dev mang hai schema; màn Vai trò hiện tài nguyên của cả hai. Có hai module trên nhánh thì ngưỡng §4.2 đếm được hai — một module không phải sản phẩm của nhánh thành lý do đưa mã vào Core. Sửa trung-tam trên nhánh này không về nhánh trung-tam; hai bản module lệch nhau.

**Vì sao loại:** sản phẩm sai, và làm méo phép đếm chống Core phình. Khuôn mẫu đọc được qua `git show` (quyết định 1.3).

### Phương án B — Giữ mã `trung-tam`, tắt khỏi bản dựng

**Được:** không xoá tệp nào; bật lại bằng ba dòng.

**Mất:** mã chết không biên dịch, không test, vẫn bị quét lint và tìm kiếm; người đọc không biết thư mục nào đang sống.

**Vì sao loại:** cái giá của A cộng cái giá của gỡ, không được gì của bên nào.

### Phương án C — Gỡ ngay, trước G0

**Được:** đơn giản nhất về thao tác: một lượt xoá trên cây làm việc.

**Mất:** ba nhánh cùng trỏ `a4abe74`; mã trung-tam chỉ ở index. Xoá trước khi commit là mất bốn ngày việc, không lệnh nào lấy lại.

**Vì sao loại:** không đảo được.

### Phương án D — Dùng chung database `coreandskill_dev`, dựng lại cho Manager Green

**Được:** không tạo database, role mới; không đổi tệp nào của §15.6.

**Mất:** dựng lại xoá dữ liệu thử tay và dữ liệu mẫu của trung-tam; mỗi lần đổi nhánh là dựng lại; cùng tên cookie trên `localhost` nên phiên của sản phẩm này đè phiên của sản phẩm kia — đúng rủi ro §15.6 nêu.

**Vì sao loại:** hai sản phẩm trên một máy là điều kiện §15.6 viết cho.

### Phương án E — Tách nhiều module: `nong-nghiep`, `kho`, `thu-mua`

**Được:** module nhỏ, migration của từng module chạy song song được.

**Mất:** thu hoạch nhập kho, thu mua trừ kho, kế hoạch đọc vật tư — ghi xuyên module chỉ qua outbox, module chưa có đường vào outbox; phải dựng `Contracts` và đường outbox ở Core trước pha 3.

**Vì sao loại:** tiêu chí 2 của §4.3 không đạt, và tách đòi mở Core cho một nhu cầu do chính việc tách sinh ra. Xét lại cuối pha 5 nếu module quá lớn để một luồng migration theo kịp.

### Phương án F — Khoá quyền của cả module trong migration đầu, như ADR-0167

**Được:** khoá có đủ một lần; nguồn khoá không đổi sau đó.

**Mất:** đòi spec đủ sáu pha trước pha 1, trong khi BA soạn theo pha; khoá đoán trước rồi đổi tên thì phải gỡ theo ADR-0168.

**Vì sao loại:** điều kiện của ADR-0167 — tập khoá chốt đủ ở spec — không có ở đây.

### Phương án G — Bộ màu qua tệp theme ngoài Core, như ADR-0164

Đây là lần đổi bộ màu thứ ba trong dòng nhánh này — điều kiện xét lại mà ADR-0170 ghi.

**Được:** Core của nhánh không đổi giá trị; bộ màu sau chỉ chạm tệp theme; hai nhánh dự án dùng chung một Core màu nếu cơ chế lên `main`.

**Mất:** dựng cơ chế ở Core mà ADR-0165 và ADR-0170 đã loại. Chỉ trả công khi cơ chế nằm ở `main` và cả hai nhánh kéo về — mà người dùng chưa mở `main`. Dựng trên riêng nhánh này thì vẫn lệch Core như hôm nay, cộng một cơ chế.

**Vì sao loại:** chưa có `main` để đặt nó. Lý do của nó mạnh lên ở *Dấu hiệu* bên dưới.

### Phương án H — Chỉ đổi màu chủ đạo, giữ Pastel cho phần còn lại

**Được:** một lượt nhỏ nhất: hai vai chủ đạo và focus.

**Mất:** phân loại, trạng thái, khối trang trí, thanh bên, thẻ số liệu vẫn tím hồng pastel quanh nút xanh lá — không phải bộ màu xanh lá người dùng yêu cầu.

**Vì sao loại:** không đạt yêu cầu. Phương án đơn giản hơn còn đủ — đổi giá trị, giữ cấu trúc — là cái quyết định 4 chọn.

### Phương án I — Đổi namespace, host sang `ManagerGreen.*`

**Được:** tên sản phẩm có ở mọi chỗ.

**Mất:** đổi mọi project Core, test, Dockerfile, `.slnx`; A3 nhận module theo tiền tố `CoreAndSkill.Modules.`; mọi lần đem sửa lỗi Core giữa các nhánh xung đột ở từng tệp.

**Vì sao loại:** tên sản phẩm là việc của seam `CORE_BRANDING`, không của namespace.

### Phương án J — Đơn vị hành chính, thư viện danh mục mẫu vào Core

**Được:** dự án sau dùng lại được.

**Mất:** một khái niệm hành chính Việt Nam vào Core — sản phẩm ngoài Việt Nam không dùng; một module cần, dưới ngưỡng §4.2; thêm miễn trừ `tenant_id` vào danh sách phải ngắn.

**Vì sao loại:** dưới ngưỡng, và Core biết nghiệp vụ.

### Phương án K — Dữ liệu mẫu chỉ bằng SQL, như dự án trước

**Được:** nhanh viết, nhanh chạy, không cần BE chạy; người dùng đã dùng một lần.

**Mất:** bỏ qua luật miền — chứng từ đã ghi sổ mà tồn kho không khớp, số chứng từ trùng bộ đếm; phải tự viết `tenant_id`, năm cột audit, UUID v7 cho từng dòng.

**Vì sao loại một phần:** giữ cho bảng không có luật ghi sổ (quyết định 6.3); với chứng từ thì dữ liệu sai làm thử tay sai.

## Hệ quả

### Tích cực

- Bản dựng chỉ có Manager Green; database dev sạch từ đầu; ngưỡng §4.2 đếm đúng một module.
- Đổi nhánh tự đổi database: chuỗi kết nối nằm trong tệp của nhánh.
- Một khoá module đọc ra mọi tên; khuôn ADR-0167 và mã trung-tam làm mẫu cho từng tầng.
- Tên sản phẩm đổi bằng một dòng seam; không tệp Core nào mang tên Manager Green.
- Bộ màu theo đúng đường đã chạy hai lần: một bảng, một bộ sinh, một cổng.
- Mọi quyết định Core có thể cần đều đã có tên và pha, nên không pha nào dừng giữa chừng vì gặp chúng.

### Tiêu cực

| Cái giá | Nghĩa là |
| --- | --- |
| **Ba bản Core lệch nhau** | `main`, nhánh trung-tam, nhánh này. Sửa lỗi ở vùng Core của nhánh này không tới nhánh trung-tam và ngược lại; mỗi lần đem sang là một lệnh git người dùng chạy, có thể xung đột. Luật 1 của ADR-0016 không áp cho các tệp Core của nhánh |
| **Khuôn mẫu không còn trong cây làm việc** | `Read`, `Grep` không thấy mã trung-tam; agent phải dùng `git show`, `git grep` với tên nhánh — chậm hơn và dễ quên |
| **Phép đo kính, chuyển động mất màn module** | Ô `Segmented` mỗi dòng không có màn Core tương đương: từ pha 0 tới màn nông nghiệp đầu tiên có phần tử đó, ô đó không được đo |
| **Hai database dev trên một máy** | Người dùng tạo database và role mới một lần, chạy bootstrap, tạo thư mục kho tệp; hai bản dữ liệu dev riêng |
| **Đổi cookie** | Người dùng đang đăng nhập phải đăng nhập lại một lần |
| **Khoá quyền theo pha** | Sáu migration khoá; cặp đối chiếu B9 là tập ròng của nhiều migration; mỗi pha người dùng chạy thêm `core seed-tenant-defaults` hay dựng lại database |
| **`core-reviewer` và bộ test chỉ ở cuối** | Lỗi Core ở pha 0 — bảng token, e2e — lộ sau nhiều tuần, khi mọi màn đã dựng trên nó; lỗi module tích qua sáu pha mới gặp bộ test |
| **Số ADR theo nhánh** | Từ 0177, nhánh này và nhánh trung-tam có thể cấp cùng số cho hai quyết định khác nhau |
| **Màu chủ đạo dễ trùng tông thành công** | Nếu người dùng nhận chỗ trùng, nút chính và nhãn *thành công* chỉ phân biệt bằng chữ |
| **Đơn vị hành chính trong mã** | Danh sách đổi thì phải phát hành bản mới; người dùng không tự sửa được |
| **Kế thừa nợ của nhánh trung-tam** | Các 🟠 còn treo ở phần chạm Core của nhánh trung-tam vào nhánh này cùng G0 |

### Rút lui nếu sai

| Phần | Cách lùi | Điểm hết rẻ |
| --- | --- | --- |
| Gỡ trung-tam (1) | Lấy lại thư mục từ nhánh trung-tam bằng lệnh git ghi người dùng chạy, nối lại host, tuyến, `BUSINESS_MODULES`, áp script trung-tam lên database dev riêng. Một lượt BE, một lượt FE | Không có, miễn G0 đã xong. Trước G0 thì không lùi được — phương án C |
| Database, cookie, kho tệp (3) | Trả hai tệp của §15.6 về tên cũ; xoá `manager_green_dev` | Không có |
| Khoá, schema (2.1) | Trước bản cài thật: sửa tên, sinh lại script, dựng lại database dev. Sau: như ADR-0167 *Rút lui* | Bản cài thật đầu tiên |
| Một module (2.2) | Tách về sau: ADR Core mở outbox cho module, `Contracts`, dời bảng sang schema mới bằng migration xuôi | Càng nhiều pha càng đắt — xét lại cuối pha 5 |
| Tên sản phẩm (3) | Một dòng seam | Không có |
| Bộ màu (4) | ADR mới; bảng §12; `node scripts/sinh-token.mjs`; `bash scripts/fe-gate.sh`. Một lượt `design-expert`, một lượt `frontend-expert` | Không có — không chạm database, API |
| Thứ tự pha (5) | Đổi pha chưa bắt đầu bằng một dòng nhật ký | Pha đã có migration |
| Dữ liệu mẫu (6) | Xoá theo dấu `created_by` ở đơn vị `DEMO` | Không có |

### Dấu hiệu quyết định này bắt đầu sai

- Một lượt phải khôi phục thư mục trung-tam vào cây làm việc vì đọc qua `git show` không đủ.
- Một khái niệm nông nghiệp — đơn vị hành chính, mùa vụ, chứng từ — xuất hiện dưới `src/BE/Core/` hay `core/`, `shared/`, `platform/`.
- Cùng một sửa lỗi Core phải đem sang nhánh kia lần thứ hai — giá của ba bản Core đã vượt giá của việc đưa chúng về `main`.
- Có bộ màu thứ tư, hay hai nhánh dự án cần chung một sửa ở bảng token — xét lại phương án G, đặt ở `main`.
- Người dùng muốn chạy cả hai sản phẩm trong một bản cài — mô hình hai nhánh sai, cần hai module trên một nhánh.
- Một pha cần ghi từ phần nghiệp vụ này sang phần kia qua sự kiện — tách module đã thành nhu cầu thật.

## Sáu câu hỏi trước khi chấp nhận

| # | Câu hỏi | Trả lời |
| --- | --- | --- |
| 1 | Vấn đề thật, đã đo chưa | **Đã đọc:** ba nhánh cùng một commit, mã trung-tam chưa commit; trung-tam trong host, tuyến, e2e Core; bốn nhóm §15.6 còn giá trị repo Core; `S11-5` chặn bảng không `tenant_id` ở schema module — neo ở *Bối cảnh*. **Chưa đo:** ca test Core nào đỏ khi không còn module; nghiệp vụ thật của sáu pha — spec chưa vào repo |
| 2 | Phương án đơn giản hơn, vì sao không đủ | Giữ trung-tam (A) — không phải gỡ, nhưng sản phẩm sai và làm méo §4.2. Gỡ ngay (C) — mất việc. Dùng chung database (D) — xoá dữ liệu nhánh kia. Chỉ đổi màu chủ đạo (H) — không đạt yêu cầu |
| 3 | Chi phí vận hành thêm | Một database dev, hai role, một thư mục kho tệp trên máy người dùng. Mỗi pha: áp script, `core seed-tenant-defaults` hay dựng lại database. Đem sửa lỗi Core giữa ba bản. Không hạ tầng, không gói mới — chưa biết pha 6 có cần nhà cung cấp email không |
| 4 | Ai bảo trì | Module: `backend-expert`, `frontend-expert`. Spec: `ba-analyst`. Spec màn, bảng token: `design-expert`. Card hợp đồng, docs luật: `architect`. Ca test: `test-engineer`. Phần chạm Core: `core-reviewer` ở cuối. G0, áp script, tạo database, lệnh git: người dùng |
| 5 | Rút lui thế nào | Bảng *Rút lui nếu sai*. Điểm không lùi được duy nhất là gỡ trước G0 — chặn bằng G0 |
| 6 | Có buộc Core biết nghiệp vụ không | Không. Gỡ trung-tam bớt tên module trong docs Core của nhánh; quyết định 2.4, 2.5 giữ nông nghiệp ở module; phương án J bị loại. Còn lại: dòng `BUSINESS_MODULES`, dòng ngoại lệ có tên trong docs — và rủi ro Core với module chung một nhánh, A5 chưa cổng, `core-reviewer` canh ở cuối |

## Câu hỏi chờ người dùng

> **Đã trả lời 2026-11-28** (người dùng, qua phiên chính): cả chín câu theo cột *Kiến trúc sư đề xuất*. Cùng ngày người dùng đặt thêm điều kiện chưa commit, chưa gỡ `trung-tam` — thời điểm G0 và database dev của quyết định 1 đổi ở [ADR-0177](0177-nhanh-du-an-manager-green-thi-cong-nong-nghiep-song-song-trung-tam-go-trung-tam-truoc-luot-cuoi-card-truoc-ma-mot-luot-be-mot-luc.md).

| # | Câu hỏi | Kiến trúc sư đề xuất |
| --- | --- | --- |
| 1 | Gỡ module `trung-tam` khỏi nhánh này sau G0, hay giữ trong bản dựng làm khuôn mẫu | **Gỡ** — quyết định 1. Giữ là phương án A |
| 2 | Manager Green có database dev, role, cookie, kho tệp, `UserSecretsId` riêng | **Có**, giá trị ở bảng quyết định 3; `coreandskill_dev` của trung-tam để nguyên. Không thì phương án D |
| 3 | FE của `nong-nghiep` đặt thư mục feature, tệp, đoạn URL tiếng Anh theo khoá tài nguyên, như trung-tam | **Có** — một cách đặt tên cho cả hai module của dòng nhánh này; lệch luật Core có tên như ADR-0167 quyết định 7 |
| 4 | Bộ màu: giữ cách ghi giá trị vào bảng token Core của nhánh; giữ cấu trúc hình của Pastel, chỉ đổi màu | **Có cả hai** — quyết định 4.1, 4.2. Khác thì phương án G, hay một ADR hình mới |
| 5 | Được sửa dòng trạng thái của các ADR cũ theo mục dưới | **Có** |
| 6 | Dữ liệu mẫu qua API bằng tài khoản `du-lieu-mau`, script ngoài repo, xoá sau khi chạy; SQL thẳng chỉ cho bảng không có ghi sổ | **Có** — quyết định 6. Chỉ SQL là phương án K |
| 7 | Pha 6: thông báo chỉ trong ứng dụng; email, SMS, Zalo để sau khi có nhà cung cấp | **Có** |
| 8 | Dự báo ở pha 2 chỉ tính từ dữ liệu trong hệ, không dịch vụ thời tiết hay giá ngoài | **Có** — spec cần dữ liệu ngoài thì người dùng chốt riêng nhà cung cấp |
| 9 | Đơn vị hành chính, thư viện danh mục mẫu nằm trong mã module, đơn vị sao chép vào danh mục của mình; không bảng toàn hệ | **Có** — chốt hẳn bằng ADR dự án khi spec pha 1 vào repo |

## ADR cũ — phần nào còn hiệu lực trên nhánh này

Chỉ đúng trên `projects/manager-green/dev`; trên nhánh trung-tam và `main` các ADR đó giữ nguyên. Các ADR từ 0165 tới 0175 tự ghi *chỉ trên nhánh `projects/trung-tam-day-them/dev`*; dòng dưới là cách chúng áp ở nhánh này.

| ADR | Quan hệ | Còn hiệu lực ở nhánh này | Đoạn thêm vào dòng trạng thái — chờ câu 5 |
| --- | --- | --- | --- |
| [0016](0016-phan-phoi-core-bang-clone.md) | Tạm hoãn một phần | **Hoãn:** luật 1 cho các tệp Core nhánh này mang — phần chạm Core thừa kế từ nhánh trung-tam, và tệp ADR này đổi: bảng token, CSS sinh, e2e, `eslint.boundaries.cjs`, docs Core. **Còn:** mọi phần khác | `· Tạm hoãn một phần bởi ADR-0176 (2026-11-28)` |
| [0165](0165-nhanh-du-an-dat-navy-dong-nen-vua-lam-mac-dinh-bang-token-core-them-token-nhan-va-phan-loai-cho-tag-badge-avatar-the-so-lieu-khong-gop-ve-main.md) | Bổ sung | Phần còn sau ADR-0170 | `· Bổ sung bởi ADR-0176 (2026-11-28)` |
| [0166](0166-dbcontext-cua-module-dang-ky-qua-ham-cong-khai-cua-core-infrastructure-dung-chung-cau-hinh-voi-coredbcontext-unitofwork-lay-chien-luoc-tu-coredbcontext.md) · [0168](0168-migration-cua-module-duoc-xoa-dong-cua-chinh-module-o-bon-bang-core-khi-go-man-da-bo-theo-id-co-dinh-kem-module-key-xoa-cung-chi-tren-nhanh-du-an.md) · [0169](0169-tep-xlsx-xuat-co-cot-so-o-so-chi-khi-gia-tri-la-so-thap-phan-chuan-invariant-con-lai-van-ban-khong-bao-gio-ghi-cong-thuc.md) · [0171](0171-nhanh-du-an-backdrop-filter-chi-o-core-card-tru-the-so-lieu-nen-dac-du-phong-do-cuon-tren-gpu-theo-adr-0146-va-thu-tay-khong-dat-thi-lui-cong-f79-chi-mien-card.md) · [0172](0172-nhanh-du-an-dau-trang-cap-mot-trong-khung-len-the-thanh-dau-bang-cach-doi-mot-view-core-page-header-giu-api-man-khong-sua.md) · [0173](0173-nhanh-du-an-chuyen-dong-muc-ro-tran-350-ms-chieu-ra-theo-duong-dong-cua-cdk-chuyen-trang-view-transitions-goc-do-tren-gpu-vuot-ngan-sach-thi-giam-dung-cho.md) · [0174](0174-bieu-do-core-boc-echarts-nap-dong-chi-canvas.md) | Bổ sung | Nguyên vẹn. ADR-0171 quyết định 4: phép đo làm lại trên màn Core — quyết định 4.6 ở đây | `· Bổ sung bởi ADR-0176 (2026-11-28)` ở mỗi tệp |
| [0167](0167-module-trung-tam-mot-khoa-ba-cach-viet-schema-trung-tam-bang-class-giu-ten-khoa-quyen-trong-migration-dau-fe-goi-http-go-module-vi-du-chua-cho-ngan-hang.md) | Sửa một phần | **Hết:** mọi giá trị riêng của module trung-tam — quyết định 1 phần giá trị, 3, danh sách tuyến ở 7, 9; quyết định 4 vế *migration đầu ghi khoá cả module*. **Còn, áp cho `nong-nghiep`:** quyết định 2, 4 trừ vế trên, 5, 6, 7 phần cấu trúc, 8, 10 | `· Sửa một phần bởi ADR-0176 (2026-11-28)` |
| [0170](0170-nhanh-du-an-thay-navy-dong-bang-bo-pastel-hai-che-do-nen-chu-trang-6e4efb-nen-trang-co-trang-tri-thanh-ben-chuyen-sac-vien-thuoc-component-giu-api.md) | Sửa một phần | **Hết:** mọi giá trị — tám màu của khách, hai màu tím, nền trang sáng. **Còn — chờ câu 4:** cấu trúc ở quyết định 4, 5; quyết định 6 | `· Sửa một phần bởi ADR-0176 (2026-11-28)` |
| [0175](0175-nhanh-du-an-tong-quan-trang-chu-mo-cho-moi-nguoi-dung-don-vi-bang-authenticated-only-go-khoa-reports.md) | Không áp | Endpoint, khoá, trang chủ của nó đi cùng việc gỡ; tới pha 6 trang chủ là trang chào của Core | Không đổi |

## Thi công pha 0

Mỗi dòng chia khối 30–40 phút ở lượt giao việc. Việc của người dùng in đậm.

| # | Việc | Ai | Phụ thuộc |
| --- | --- | --- | --- |
| 0 | **G0** — quyết định 1.1 | **Người dùng** | — |
| 1 | Gỡ BE: thư mục module kèm test, dòng ở `Program.cs`, tham chiếu ở `.csproj` của host, dòng `COPY` của module ở Dockerfile, thư mục ở `.slnx`, thư mục script | `backend-expert` | 0, câu 1 |
| 2 | Gỡ FE: thư mục module, tuyến, hàm nạp trang chủ, khoá dịch dự án, `BUSINESS_MODULES` về rỗng | `frontend-expert` | 0, câu 1 |
| 3 | e2e Core theo quyết định 1.5 — chỉ sửa cho biên dịch và lint xanh, chạy ở đợt test cuối | `test-engineer` | 2 |
| 4 | Docs: card ở `docs/contracts/du-an/`; dòng ngoại lệ có tên của module ở docs Core gỡ hay đổi tên; câu *chỉ trên nhánh `projects/trung-tam-day-them/dev`* thêm nhánh này; neo ✅ đối chiếu trên cây có trung-tam hạ về chưa đối chiếu | `architect` | 1, 2 |
| 5 | Spec trung-tam gỡ; spec nháp nhập vào thư mục spec `nong-nghiep`, kèm câu hỏi mở | `ba-analyst` | 0 |
| 6 | Bốn spec màn 40–43 của module gỡ; dòng nhắc trung-tam ở `docs/Design/` rà | `design-expert` | 0 |
| 7 | Tên: seam ở `app.config.ts` | `frontend-expert` | 2 |
| 8 | Bốn nhóm §15.6, `.env.example`, `docker-compose.yml` | `backend-expert` | 1, câu 2 |
| 9 | **Tạo database dev mới, bootstrap, thư mục kho tệp** — [`../database/script-runbook.md`](../database/script-runbook.md) §6 | **Người dùng** | 8 |
| 10 | Bản xem trước bộ màu, bảng tương phản → **người dùng duyệt** → bảng §12 | `design-expert`, Opus | 6, 9 — màn thật sau gỡ |
| 11 | Sinh token | `frontend-expert` | 10 |
| 12 | **Thử tay pha 0**; cổng giữa pha | **Người dùng** | 9, 11 |

## Bảng chuyển tiếp — có thật hôm nay → sẽ thành

🚧 ĐÃ CHỐT — ĐANG THI CÔNG. Neo đọc 2026-11-27, trừ hàng bộ màu đọc lại 2026-12-02; các hàng khác chưa đối chiếu lại từ ngày đó.

| Có thật hôm nay | Sẽ thành | Khi nào |
| --- | --- | --- |
| Ba nhánh cùng trỏ `a4abe74`; mã trung-tam ở index | Trung-tam commit trên nhánh của nó; nhánh này tiến nhanh tới đó | G0 |
| `src/BE/CoreAndSkill.Api/Program.cs`, chuỗi `builder.Services.AddTrungTamModule();` | Không dòng module; pha 1: `AddNongNghiepModule()` | Pha 0, pha 1 |
| `src/FE/eslint.boundaries.cjs`, chuỗi `BUSINESS_MODULES: ['trung-tam']` | Rỗng; pha 1: `nong-nghiep` | Pha 0, pha 1 |
| `src/FE/src/app/app.config.ts`, chuỗi `provideCoreHome(TRANG_CHU_DU_AN)` | Không khai — trang chào của Core; pha 6: trang chủ của module | Pha 0, pha 6 |
| `src/FE/src/app/app.config.ts`, chuỗi `provideCoreBranding({ name: 'CoreAndSkill', shortName: 'CS' })` | `Manager Green`, `MG` | Pha 0 |
| `database/dev/tao-db-local.sql`, chuỗi `CREATE DATABASE coreandskill_dev OWNER coreandskill_owner` | `manager_green_dev`, `manager_green_owner` | Pha 0, chờ câu 2 |
| `src/FE/e2e/hieu-nang/chuyen-dong.do-kinh.ts`, chuỗi `'/trung-tam/students?pageSize=100'` | Ca đo trên màn Core | Pha 0 |
| ✅ CÓ THẬT (đọc 2026-12-02): bảng §12.2, §12.3 mang bộ C xanh rêu người dùng duyệt 2026-12-02 — `docs/Design/DESIGN.md:548`, `docs/Design/DESIGN.md:560`. CSS sinh khớp bảng — `src/FE/src/styles/sinh-nguyen-thuy.css`, chuỗi `--core-color-pastel-primary-light: #478413;`; `node scripts/sinh-token.mjs --kiem` thoát 0 cùng ngày. Hai chỗ `design-expert` chọn khi ghi, trong phạm vi quyết định 4.2, 4.3, 4.4 nên không thành dòng nhật ký: giữ tên nhóm `pastel-*`, chỉ đổi giá trị; bốn chỉnh tương phản khỏi bản xem trước — lý do ở `docs/Design/DESIGN.md:503`, bảng ở `docs/Design/DESIGN.md:1300` | Ca test ghim giá trị theo bảng cũ đo lại theo bộ C — quyết định 4.5 bước (5); tương phản chưa đo trên bản build | Đợt test cuối |
| `spec/` không có thư mục nông nghiệp | `spec/nong-nghiep/<…>` | Pha 0, rồi theo pha |

## Liên quan

- [ADR-0167](0167-module-trung-tam-mot-khoa-ba-cach-viet-schema-trung-tam-bang-class-giu-ten-khoa-quyen-trong-migration-dau-fe-goi-http-go-module-vi-du-chua-cho-ngan-hang.md) — khuôn module áp ở đây
- [ADR-0170](0170-nhanh-du-an-thay-navy-dong-bang-bo-pastel-hai-che-do-nen-chu-trang-6e4efb-nen-trang-co-trang-tri-thanh-ben-chuyen-sac-vien-thuoc-component-giu-api.md) · [ADR-0165](0165-nhanh-du-an-dat-navy-dong-nen-vua-lam-mac-dinh-bang-token-core-them-token-nhan-va-phan-loai-cho-tag-badge-avatar-the-so-lieu-khong-gop-ve-main.md) · [ADR-0164](0164-bo-mau-du-an-qua-tep-theme-ngoai-core-core-them-lop-nen-nga-sac-tuy-chon-mot-token-cong-khai-nhan-va-phan-loai-la-token-du-an.md) — đường bộ màu của nhánh và đường tệp theme đã loại
- [`../quy-uoc/repo-artifact.md`](../quy-uoc/repo-artifact.md) §15.5, §15.6 — vùng sở hữu tệp, giá trị phải thay khi dựng dự án
- [`../kien-truc-core-module.md`](../kien-truc-core-module.md) §4 — ngưỡng và tiêu chí tách module
- [`../../spec/trung-tam-day-them/README.md`](../../spec/trung-tam-day-them/README.md) — khuôn spec của module trước
