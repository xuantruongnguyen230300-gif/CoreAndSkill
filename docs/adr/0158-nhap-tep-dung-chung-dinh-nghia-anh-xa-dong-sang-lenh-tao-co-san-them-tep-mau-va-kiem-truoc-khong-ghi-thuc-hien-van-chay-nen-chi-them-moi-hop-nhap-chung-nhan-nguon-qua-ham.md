---
kind: quyet-dinh
scope: core
verified: chua-doi-chieu
---

# ADR-0158 — Nhập tệp dùng chung cho mọi màn có lưới: mỗi tài nguyên khai một định nghĩa ánh xạ một dòng sang lệnh tạo đang có; khuôn nhập thêm tệp mẫu; chọn tệp là nhập ngay, không bước kiểm trước — lỗi cả tệp về ngay request, dòng đúng vào qua việc nền mỗi dòng một transaction, chỉ thêm mới, dòng lỗi về người dùng bằng một tệp `.xlsx` sửa xong nhập lại được; khung BE và luồng nhập FE dựng sẵn, chưa màn Core nào dùng; người dùng duy nhất lượt này là module ví dụ, đọc ghi CSV, `.xlsx`, `.xls` bằng SheetJS chỉ ở bản dev; khung xuất chung trích ra khi tài nguyên thứ hai xuất

> **Trạng thái:** Đã chấp nhận (2026-11-17) · Sửa một phần bởi [ADR-0163](0163-toast-goc-phai-duoi-bon-tone-moi-toast-tu-tat-loi-thuong-ve-toast-loi-nang-giu-hop-thong-bao-hop-theo-tone-o-chua-luu-la-cham-tron.md) (2026-11-18) · Sửa một phần bởi [ADR-0169](0169-tep-xlsx-xuat-co-cot-so-o-so-chi-khi-gia-tri-la-so-thap-phan-chuan-invariant-con-lai-van-ban-khong-bao-gio-ghi-cong-thuc.md) (2026-11-22)

> **Sửa tại chỗ cùng ngày, trước khi có dòng mã nào** — tiền lệ [ADR-0155](0155-repo-core-chua-mot-module-mau-giao-dien-chi-fe-chi-ban-dev-du-lieu-trong-bo-nho-menu-them-bang-tep-lap-rap-chi-dev.md). Người dùng trả lời ba câu hỏi mở (mục *Câu trả lời của người dùng*); quyết định 20, 26, 27, 28, 29, 30 viết theo câu trả lời, quyết định 31–34 thêm; dòng trạng thái ADR-0147 nhận *Sửa một phần*.
>
> **Sửa tại chỗ lần hai, cùng ngày** — sau khi lượt FE `core/` đã có mã và lượt BE lô 1 đang chạy, chưa module thật nào dựa vào. Người dùng trả lời các câu mở của spec module ví dụ (mục *Câu trả lời lần hai*). Quyết định 1, 6, 7, 8, 11, 12, 14, 19, 21, 26, 30, 34 viết lại; quyết định 35–43 thêm — 43 trả lời năm mục *Cần chốt* mà spec `ImportDialog` giao kiến trúc sư. Phần đổi cho hai lượt đang chạy nằm ở bàn giao của kiến trúc sư, không ở tệp này.
>
> **Sửa tại chỗ lần ba, cùng ngày** — lô 1 BE đã có mã, test chưa chạy. Quyết định 43 vế lưới dòng lỗi: người dùng chốt giữ ô chọn cỡ 20, 50, 100, mặc định 20. Lựa chọn mà quyết định 1, 9, 14 để `backend-expert` chọn, cùng mã `choice` của enum và luật khớp giá trị, ghi ở [`nhat-ky-quyet-dinh.md`](nhat-ky-quyet-dinh.md), các dòng 2026-11-17.
>
> **Sửa tại chỗ lần bốn, cùng ngày** — người dùng chốt luồng nhập: *"import thì import file rồi load lại lưới khi import thành công"*, *"bước nào đơn giản nhất? dùng chung được nhiều nhất"*, *"nếu tệp có dòng lỗi thì các dòng đúng cho phép nhập và xuất trả các dòng lỗi"*, *"có thông báo + nút tải; tải hay không là do người dùng quyết định"*. Bỏ bước kiểm trước và hộp năm bước; quyết định 2–5, 8–15, 19–26, 30, 31, 35, 38, 43 viết lại. Tên tệp ADR giữ chữ *kiểm trước* vì tên tệp không đổi ([`README.md`](README.md) §4); tiêu đề mới là chuẩn. Câu ngân sách DOM của lưới dòng lỗi đóng — không còn lưới.
>
> **Sửa tại chỗ lần năm, 2026-11-18, cùng đợt, chưa commit** — người dùng thử tay luồng lô 2 rồi chốt: *"nút import cũng chỉ cần có icon như export. Khi click ra 1 form để chọn tệp đính kèm + 1 nút tải file mẫu chứ không phải dropdown… (sửa sẵn trong component cho tôi để tái sử dụng)"*; form chờ trong lúc nhập rồi đóng; lỗi cả tệp hiện trong form. Quyết định 19, 21–25, 43 viết lại; thêm phương án X. Vẫn không bước kiểm trước; BE không đổi.

## Bối cảnh

### Người dùng yêu cầu ngày 2026-11-17

*"Thiết kế 2 chức năng này (Nhập và Xuất Excel), đặc biệt là import có thể tái sử dụng ở nhiều menu có lưới khác."* Phiên chính giao kèm một phác thảo: khung nhập chung ở Core BE ánh xạ dòng sang lệnh tạo có sẵn; ba bước tải mẫu, kiểm tra, thực hiện; hộp nhập FE dùng chung cấu hình theo màn; khái quát xuất của màn Người dùng; module ví dụ dùng luồng chung; và đề xuất **thực hiện đồng bộ có trần, chạy nền để sau**.

### Hiện trạng đọc ngày 2026-11-17

| Đo gì | Kết quả |
| --- | --- |
| Khung nhập BE | Đã có ở Core theo phạm vi v1 ([`../wiki-core/be/15-import-export.md`](../wiki-core/be/15-import-export.md) §8), chưa tài nguyên nào dùng: `grep -rln "IImportDefinition" src/BE --include=*.cs \| grep -v Tests` chỉ in tệp của chính khung. `src/BE/Core/CoreAndSkill.Core.Application/Import/StartImportCommandHandler.cs` đếm dòng, chặn trần, ghi tệp tạm, tạo việc; `ImportJobExecutor.cs` cùng thư mục chạy nền theo chính sách *ghi phần đúng*, huỷ theo dõi sau mọi dòng, ghi tệp kết quả CSV. Test DB dùng một định nghĩa chỉ ở test ghi vai trò: `src/BE/Tests/CoreAndSkill.Core.IntegrationTests/Import/ImportJobDatabaseTests.cs`, chuỗi `private sealed class RoleImportDefinition` |
| Hình dạng một luồng nhập | `src/BE/Core/CoreAndSkill.Core.Application/Import/IImportDefinition.cs`, chuỗi `Task<ImportRowResult> ImportRowAsync(TabularRow row, CancellationToken ct);` — định nghĩa tự thêm entity vào ngữ cảnh dữ liệu, bộ chạy lưu từng dòng qua `IImportRowWriter`. Lệnh tạo của tài nguyên, validator và dòng nhật ký của lệnh đó **không** nằm trên đường này |
| Kiểm tiêu đề | Handler chỉ báo cột bắt buộc thiếu — chuỗi `.Where(c => c.Required && !source.Headers.Contains(` —; cột lạ bị bỏ qua im lặng, dù card khuôn nói *tiêu đề không khớp mẫu* cũng là `CORE.IMPORT.COLUMNS_MISMATCH` |
| Kết quả việc | `failed` mang `message` do BE dựng — `ImportJobExecutor.cs`, chuỗi `MessageTemplateRenderer.Render(error.MessageTemplate, error.Params)` —, không mang `messageParams` |
| Hợp đồng | Card khuôn [`../contracts/exports.md`](../contracts/exports.md) §2: `POST …/import`, `multipart/form-data`, trả `jobId`, *luôn* chạy nền; [`../luong/N4-nhap-du-lieu-tu-tep.md`](../luong/N4-nhap-du-lieu-tu-tep.md) nói cùng câu — *không có đường đồng bộ để chọn nhầm*. Không endpoint tệp mẫu, không bước kiểm trước. Wiki 15 §7: tệp mẫu sinh từ định nghĩa cột, có một dòng ví dụ |
| Đọc, ghi bảng tính ở BE | BCL thuần, không gói NuGet: `src/BE/Core/CoreAndSkill.Core.Infrastructure/Tabular/XlsxTabularSource.cs` — sheet đầu, trần số mục nén, cỡ giải nén đo theo byte thực đọc, cấm DTD —; `XlsxTabularWriter.cs` cùng thư mục — mọi ô `inlineStr`, công thức không bao giờ được tính, **không định dạng cột**. Bộ đọc chọn định dạng theo nội dung: chữ ký tệp nén là Excel, còn lại CSV. Không đọc `.xls` |
| Tải tệp lên | `[UploadSizeLimit]` đọc `Core:File:MaxUploadMb` lúc chạy; luật S14 ([`../RULES-BE.md`](../RULES-BE.md)) ép bằng ArchTest `EveryFormFileAction_DeclaresUploadSizeLimit` |
| Quyền | Nhiều `[RequirePermission]` trên một action thì đòi **tất cả** — `src/BE/Core/CoreAndSkill.Core.Web/Filters/RequirePermissionFilter.cs`, chuỗi `// 4 — đòi TẤT CẢ khoá.`. Không pipeline behavior nào kiểm quyền: quyền chỉ kiểm ở controller |
| Theo dõi việc nền | `GET /api/v1/core/jobs/{id}` có ở BE ([`../contracts/jobs.md`](../contracts/jobs.md) §1). FE chưa gọi: `grep -rln "core/jobs" src/FE/src/app --include=*.ts` không in gì. FE chưa có chỗ hiện thông báo trong ứng dụng: `grep -rln "/notifications" src/FE/src/app --include=*.ts` không in gì |
| Xuất | Một bản cài: `src/BE/Core/CoreAndSkill.Core.Application/Users/ExportUsersCommandHandler.cs` — bảng cột, đếm, trần, `ids`, nhật ký, dựng `ExportFile` đều trong handler của người dùng; tiêu đề cột là khoá kỹ thuật (chuỗi `["userName"] = ("UserName", u => u.UserName),`). Tệp xuất dùng ngôn ngữ nào là câu còn mở ở [`../luong/N3-xuat-du-lieu.md`](../luong/N3-xuat-du-lieu.md) §6 |
| FE | `Toolbar` vẽ nút Nhập khi màn khai `import` — `src/FE/src/app/shared/components/toolbar/toolbar-actions.ts`, chuỗi `if (nhap && !nhap.hidden) out.push(` —; không màn nào khai. `ToolbarExportAction` có `formats` nhưng `Toolbar` không vẽ gì từ nó — `src/FE/src/app/shared/components/toolbar/toolbar.types.ts`, chuỗi `readonly formats?: readonly string[];`; không nơi dùng nào khai. Spec `FileUpload` đã rút thành tài liệu lịch sử và tự loại ca nhập bảng tính: *luồng nhiều bước, không phải một control*. Xuất ở FE: service của màn trả `HttpResponse<Blob>`, trang gọi `luuTepXuat` — `src/FE/src/app/core/http/tai-tep.ts`, chuỗi `function luuTepXuat(` |
| Module ví dụ | Xuất CSV do FE dựng — `src/FE/src/app/modules/sample-catalog/students/in-memory/student-csv.ts`, chuỗi `function studentsCsv(` —, không vô hiệu hoá ô công thức; không nhập; không ô tải tệp vì Core chưa có (ADR-0155 quyết định 15); dữ liệu sau chữ ký service, không giả tầng HTTP (ADR-0155 phương án H) |

### Va chạm với quyết định đã có

1. **[ADR-0147](0147-hanh-dong-hang-loat-mot-request-ket-qua-tung-muc-khoa-mo-khoa-nguoi-dung-xoa-vai-tro-nhap-dung-khuon-co-san.md) quyết định 7:** không endpoint nhập mới cho tài nguyên Core; phần FE của nút Nhập *"là việc của module đầu tiên cần nó — dưới hai module cần thì không vào Core"*. Yêu cầu tái sử dụng chạm thẳng vế sau.
2. **[ADR-0145](0145-mot-datagrid-phan-trang-so-phia-may-chu-toolbar-cau-hinh-khai-bao-chon-theo-id-qua-trang-thay-table-data-table-va-tai-them.md) quyết định 17:** *Nhập Excel* ngoài phạm vi các màn Core; `Toolbar` hỗ trợ khai báo Nhập cho module.
3. **Card khuôn, luồng N4, wiki 15 §6:** nhập luôn chạy nền. Đề xuất *đồng bộ có trần* đổi hành vi đã duyệt.
4. **Ngưỡng hai module** ([`../kien-truc-core-module.md`](../kien-truc-core-module.md) §4.2). Người dùng thật hôm nay: BE — khung đã ở Core với 0 tài nguyên dùng; FE — 0 màn. Module ví dụ **không** tính: ADR-0155 gọi một seam cho module ví dụ là Core phình dưới ngưỡng.

### Câu trả lời của người dùng — 2026-11-17

| # | Câu hỏi | Người dùng trả lời |
| --- | --- | --- |
| Q1 | Hộp nhập vào `shared/components/` ngay, hay dựng trong màn Core đầu tiên rồi nâng? | **Vào `shared/` ngay** — chấp nhận sửa một phần ADR-0147 quyết định 7 |
| Q2 | Màn thật đầu tiên dùng nhập, xuất? | *"Cứ để đó, modules nào cần dùng thì hiện lên; hiện tại áp dụng cho Danh mục học sinh"* — **không màn Core nào** dùng nhập, xuất mới trong lượt này; cơ chế chung sẵn sàng để module hay màn nào cũng chỉ khai cấu hình; người dùng duy nhất lượt này là module ví dụ |
| Q3 | Module ví dụ đọc ghi tệp dạng gì? | **CSV, `.xlsx`, `.xls`** — cần thư viện bảng tính phía trình duyệt, chỉ bản dev |

### Câu trả lời lần hai — 2026-11-17

Người dùng trả lời các câu mở của `spec/sample-catalog/business-rules.md` §9:

| # | Nguyên văn | Kiến trúc sư đọc là |
| --- | --- | --- |
| (a) | *"thêm mới thế nào thì cho import từng đó cột, nhưng component này sẽ dùng chung cho nhiều danh mục khác tôi cần thiết kế toàn diện hơn có thể tái sử dụng nhiều danh mục"* | Cột nhập của một danh mục đúng bằng các trường của form *Thêm mới*, tức lệnh tạo. Mỗi danh mục khai trường một lần; danh mục mới chỉ khai rồi bật Nhập |
| (b) | *"Lớp thì phải gắn với học sinh chứ ? xuất lớp là được không cần khối. ngày khi import thì lấy mặc định ngày hiện tại"* | Xuất học sinh bỏ Khối. Ô ngày trống khi nhập nhận mặc định *hôm nay* như form điền sẵn — form *Thêm* điền sẵn Ngày nhập học là hôm nay. Trường hệ thống — thời điểm tạo — cũng lấy lúc nhập. Cách đọc *Ngày nhập học luôn là hôm nay, bỏ giá trị trong tệp* trái (a) nên không theo |
| (c) | Q-9: *"Theo mặc định Core"* | Trần của module ví dụ bằng mặc định Core: 50.000 dòng, 20 MB, 100 dòng lỗi trong phản hồi |

Phiên chính đọc thêm, người dùng chưa trả lời thẳng: cột không thuộc form thì bỏ qua và cảnh báo ở bước kiểm trước. Kiến trúc sư giữ cách đọc này — quyết định 8 — vì nó là điều kiện để tệp xuất, vốn có thêm cột không phải trường của form, nhập lại được.

## Quyết định

### Khung nhập ở BE

1. **Kiến trúc sư chốt: một luồng nhập là một định nghĩa gắn với lệnh tạo đang có của tài nguyên; cột nhập SUY từ chính lệnh đó, Core gửi lệnh qua pipeline MediatR như một request đơn lẻ.** Lệnh tạo là nơi khai trường một lần ở BE — người dùng chốt (a): form *Thêm* gửi gì thì nhập nhận đúng từng đó. Hình dạng này thay hình dạng hiện có của `IImportDefinition`.

   | Thành phần | Nguồn |
   | --- | --- |
   | Loại việc | `Type` trong `core.job`, như hôm nay — định nghĩa khai |
   | Danh sách cột | **Suy từ thuộc tính của lệnh tạo**, không khai tay: khoá cột là tên trường trên dây của thuộc tính; kiểu (`text`, `number`, `date`, `boolean`, `choice`) theo kiểu của thuộc tính — `choice` khi thuộc tính là tập giá trị đóng, mã là đúng chuỗi API nhận; thuộc tính không nhận `null` là cột **bắt buộc**, nhận `null` là cột **tuỳ chọn** |
   | Khoá tự nhiên | Định nghĩa khai, bắt buộc, như hôm nay |
   | Ngoại lệ của quy ước | Định nghĩa khai đúng ba loại: *loại trừ* một thuộc tính không phải trường người dùng gõ; *tra cứu* — cột chở giá trị hiển thị (ví dụ tên lớp), định nghĩa đổi sang id bằng truy vấn **chỉ đọc theo lô**, một lần cho cả lượt; *khoá tự nhiên* |
   | Tra khoá đã có **theo lô** | Một lời gọi cho nhiều khoá, thay lời gọi từng khoá |

   - **Kiểm lúc khởi động**, như danh mục quyền: mọi thuộc tính của lệnh phải là kiểu Core đổi được, một cột tra cứu, hay đã loại trừ — nếu không, host không khởi động. Thêm một trường vào lệnh tạo thì cột nhập có theo; quên khai thì hỏng ngay ở máy dev, không im lặng thiếu cột.
   - **Giá trị mặc định thuộc lệnh tạo**, không thuộc định nghĩa nhập: thuộc tính tuỳ chọn để trống thì handler điền mặc định — form và nhập đi cùng một đường (quyết định 36).

   - Bỏ khỏi hình dạng: thêm entity trực tiếp, lưu dòng qua `IImportRowWriter.SaveRowAsync` — lệnh đi qua `TransactionBehavior` thì tự commit. Bước *huỷ theo dõi sau mọi dòng* giữ nguyên: lệnh hỏng giữa chừng vẫn để entity trong bộ theo dõi (wiki 15 §4.2).
   - Không mã nghiệp vụ nào viết lại cho đường nhập. Validator, luật của handler, dòng nhật ký, sự kiện là của chính lệnh tạo — cùng nguyên tắc ADR-0147 quyết định 2.
   - Cơ chế gửi lệnh kiểu tổng quát do `backend-expert` chọn; chọn giữa hai cách thì một dòng ở [`nhat-ky-quyet-dinh.md`](nhat-ky-quyet-dinh.md).
2. **Nhập giữ đường việc nền đang có.** `POST /api/v1/<khu>/<tài nguyên>/import` trả `jobId`; mỗi dòng một transaction; *ghi phần đúng* — người dùng chốt *"các dòng đúng cho phép nhập và xuất trả các dòng lỗi"*; dòng lỗi về người dùng bằng tệp dòng lỗi (quyết định 43). Không thêm đường đồng bộ (phương án A).
3. **Chỉ thêm mới.** Dòng trùng khoá tự nhiên với bản ghi đã có hay với dòng trước trong tệp bị bỏ qua, mã `CORE.IMPORT.DUPLICATE_ROW` — như card khuôn đã chốt. Không chế độ cập nhật theo khoá (phương án D). Dòng trùng là một dòng lỗi: nó nằm trong tệp dòng lỗi kèm lý do.
4. **Không có bước kiểm trước** — người dùng chốt ở lần sửa thứ tư: *"bước nào đơn giản nhất? dùng chung được nhiều nhất"*, nhập là chọn tệp rồi nhập ngay (phương án K, phương án W bị loại).
   - Endpoint `POST …/import/preview` lô 1 đã dựng bị **gỡ** — không ai gọi, và [ADR-0114](0114-bo-so-no-luat-ve-rules-viec-ton-sang-issues-review-khong-sinh-viec-stop-chan-review-mot-lan-go-nhanh-chua-co-src.md) không giữ mã chưa ai dùng. Danh sách gỡ ở bàn giao của kiến trúc sư.
   - Vòng sửa lỗi của người dùng là: nhập, tải tệp dòng lỗi, sửa, nhập lại chính tệp đó. Dòng đã vào không bị nhân đôi nhờ khoá tự nhiên.
5. **Lỗi cả tệp về ngay request, trước khi tạo việc nền.** Request nhập đọc tiêu đề và đếm dòng **đồng bộ**, như bộ khởi tạo việc đang làm: sai định dạng, quá lớn, quá nhiều dòng, `COLUMNS_MISMATCH`, phần trình bày sai — trả lỗi ngay, không việc, không tệp tạm, không ghi gì. Cột lạ biết ngay ở đây nhưng chỉ báo trong kết quả việc. Kiểm từng dòng chạy trong việc nền.
6. **Tệp mẫu: `POST /api/v1/<khu>/<tài nguyên>/import/template`**, thân là phần trình bày của quyết định 7; sinh từ danh sách cột suy ở quyết định 1. `POST` vì nó mang nhãn FE gửi — không ghi gì, không nhật ký.
   - `.xlsx`, một sheet, đúng một dòng tiêu đề: nhãn FE gửi cho cột đó, vắng nhãn thì khoá cột; thứ tự là thứ tự thuộc tính của lệnh. Cột kiểu `text` định dạng văn bản, để mã có số 0 đầu hay số dài không bị bảng tính đổi (wiki 15 §2.2).
   - **Không dòng ví dụ**: dòng ví dụ quên xoá thì được nhập thành bản ghi thật. Không sheet hướng dẫn ở lượt này — cột thiếu lộ ra qua `COLUMNS_MISMATCH`, giá trị sai qua tệp dòng lỗi.
   - Tên tệp theo quyết định 41. Writer hôm nay không có định dạng cột: thêm vào `Core.Infrastructure/Tabular`, BCL thuần; cách làm do `backend-expert` chọn.
7. **Tiêu đề và giá trị theo lời của người dùng, chữ do FE cấp.** Mỗi request tệp mẫu, nhập mang một **phần trình bày** FE dựng từ khai báo trường (quyết định 35) và ngôn ngữ đang dùng: nhãn của từng khoá cột, nhãn của từng mã ở cột `choice`, `boolean`, khuôn ngày hiển thị. BE không giữ chữ hiển thị nào.
   - Tiêu đề khớp khi bằng **khoá cột hoặc nhãn** đã gửi; giá trị `choice`, `boolean` khớp khi bằng **mã hoặc nhãn**. Khoá và mã luôn được nhận — tệp do máy sinh, hay tệp xuất mang khoá kỹ thuật, nhập được ở mọi ngôn ngữ.
   - Phần trình bày vắng hay thiếu một khoá thì khớp bằng khoá, mã. Nhãn gửi trùng nhau hay khoá không có trong lệnh: 400 `CORE.VALIDATION.FAILED` trên `Presentation`.
   - Nhãn sai chỉ làm một giá trị đổi sang một mã khác; lệnh tạo vẫn kiểm mã đó như khi form gửi — FE không có thêm quyền gì.
   - Câu hỏi ngôn ngữ của tệp ở luồng N3 §6 được trả lời **cho nhập**: ngôn ngữ của người đang nhập. Tệp xuất giữ câu hỏi đó.
8. **Kiểm tiêu đề trước khi tạo việc — thiếu và lặp là lỗi, cột lạ được nêu tên.** So không phân biệt hoa thường, sau khi cắt khoảng trắng; thứ tự cột tự do.
   - Thiếu cột bắt buộc, hay hai tiêu đề cùng chỉ một cột — cùng chữ, hay một khoá một nhãn của cùng cột — là `CORE.IMPORT.COLUMNS_MISMATCH`, không ghi dòng nào.
   - Cột không chỉ trường nào của lệnh tạo — cột chỉ để xem như *Khối*, trường hệ thống như ngày tạo, cột gõ sai — **bị bỏ qua và được nêu tên** ở `ignoredColumns` của kết quả việc; thông báo kết quả nêu tên các cột đó (quyết định 21). Cột *Lỗi* của tệp dòng lỗi là ngoại lệ: bỏ qua im lặng (quyết định 43).
   - Vì sao không chặn: tệp xuất có thêm cột không phải trường của form — người dùng chốt (a) nhập đúng cột của form, nên tệp xuất phải nhập lại được. Cái giá: tiêu đề cột tuỳ chọn gõ sai làm mất dữ liệu của cột đó; người dùng chỉ biết sau khi đã nhập, qua thông báo.
9. **Giới hạn — không khoá cấu hình mới:**

   | Giới hạn | Khoá có sẵn | Áp cho |
   | --- | --- | --- |
   | Dung lượng tệp | `Core:File:MaxUploadMb`, qua `[UploadSizeLimit]` | Request nhập |
   | Số dòng | `Core:Import:MaxRows` | Request nhập, đếm trước khi tạo việc |
   | Việc chạy đồng thời | `Core:Jobs:MaxConcurrent` | Việc nền |
   | Giải nén, số mục nén, số cột | Hằng số của bộ đọc `.xlsx` | Request nhập, việc nền |

   Khoá `Core:Import:MaxFailedRowsInResult` **bị gỡ**: kết quả việc không còn danh sách dòng lỗi nhúng (quyết định 12) — tệp dòng lỗi chứa mọi dòng.

   Phép đo: lô 1 đo bước kiểm trước — đọc, ánh xạ, kiểm validator cả tệp — 0,87 s cho 50.000 dòng trên PostgreSQL thật. Phần đồng bộ của request nhập — đọc tiêu đề, đếm dòng — làm ít hơn hẳn việc đó, nên số đo ấy là cận trên; giữ mặc định 50.000, **không đo lại**. Thời gian việc nền ở trần — mỗi dòng một lệnh, một transaction — vẫn **chưa đo**: dấu hiệu xét lại ở *Hệ quả*.

### Hợp đồng

10. **Card khuôn ở `exports.md` §2 là nguồn duy nhất** — hai mục con cho tệp mẫu, nhập; không tạo card thứ hai. Card của một tài nguyên có nhập khai khoá tự nhiên, cột tra cứu, quyền nhập. Lượt này không card tài nguyên nào có mục nhập.
11. **Kết quả việc nhập** — `result` của việc khi `succeeded`: `totalRows`, `succeeded`, `failedCount` (tổng thật, gồm dòng trùng), `ignoredColumns` (tiêu đề bị bỏ qua, đúng chữ trong tệp; mảng rỗng khi không có). Có dòng lỗi thì việc mang `resultFileId` — tệp dòng lỗi của quyết định 43.
12. **Kết quả việc không còn danh sách dòng lỗi nhúng** `failed` — không ai hiện nó: FE chỉ hiện hai con số và nút tải tệp; tệp là chỗ duy nhất có dòng lỗi, đủ mọi dòng, không cắt. Gỡ cùng khoá `Core:Import:MaxFailedRowsInResult` (ADR-0114).
    - Không mã lỗi công khai mới. `CORE.IMPORT.COLUMNS_MISMATCH` mang `MissingColumns`, `DuplicateColumns` — khoá vắng khi rỗng; cột lạ không còn là lỗi.
    - Lỗi đổi kiểu dùng mã trường có sẵn: `CORE.VALIDATION.REQUIRED`, `CORE.VALIDATION.FORMAT`, `CORE.VALIDATION.MAX_LENGTH`.

### Bảo mật, quyền, nhật ký

13. **Hai endpoint nhập của một tài nguyên — tệp mẫu, nhập — đòi hai khoá:** quyền nhập riêng `<khu>.<tài nguyên>.import` **và** mọi quyền mà endpoint tạo đơn lẻ tương ứng đòi vô điều kiện. Nhập không bao giờ cho làm nhiều hơn tạo từng bản ghi; luồng N4 §2 đã đòi *quyền ghi của tài nguyên*.
    - Quyền đòi theo dữ liệu — ví dụ một quyền gán chỉ cần khi dòng có giá trị ở một cột — do định nghĩa kiểm ở bước ánh xạ, thành lỗi của dòng.
    - Khoá quyền nhập của tài nguyên Core: danh mục quyền ở BE, seed trong script schema `core`, và một tệp bù cho database đang chạy theo runbook §11 ([ADR-0156](0156-repo-core-chi-giu-script-dung-database-core-go-tep-bu-du-lieu-database-tu-seed-cu-dung-lai.md)) — người dùng chạy. Của tài nguyên module: migration của chính module ([`../database/migration-policy.md`](../database/migration-policy.md) §1). Lượt này không thêm khoá nào.
14. **Tệp là đầu vào không đáng tin.**
    - Endpoint nhận tệp mang `[UploadSizeLimit]` — S14, ArchTest có sẵn.
    - Định dạng xác định theo nội dung, không theo đuôi hay `Content-Type` client gửi. Tệp nén không phải bảng tính, hay vượt giới hạn giải nén, là `CORE.VALIDATION.FAILED` trên `File`.
    - Ô công thức: bộ đọc lấy giá trị đã tính, không tính công thức. Lúc nhập, không chặn giá trị bắt đầu bằng ký tự công thức — đó là dữ liệu hợp lệ như số âm, số điện thoại. Chống chèn công thức là việc của phía **xuất**. Tập ký tự, cách xử lý cho từng định dạng và việc bộ đọc CSV gỡ ký tự đã thêm: **một nguồn duy nhất** ở wiki 15 §5.4 (quyết định 40).
    - Nội dung tệp không vào log (S13). Request nhập lưu tệp tạm tới khi việc kết thúc, như hôm nay; tệp dòng lỗi là tệp gắn việc, chỉ người khởi tạo tải được ([`../contracts/jobs.md`](../contracts/jobs.md) §1).
    - Hai `POST` kiểm CSRF và `Origin` như mọi lệnh ghi. FE tải tệp mẫu bằng blob qua cùng một đường với tệp xuất; nhánh trả tệp đi qua lớp cơ sở ([ADR-0064](0064-nhanh-tra-tep-di-qua-apicontrollerbase.md), [ADR-0068](0068-nhanh-tai-tep-di-qua-handlefile.md)), lối cụ thể do `backend-expert` chọn — một dòng nhật ký.
15. **Nhật ký kiểm toán.** Bước thực hiện ghi một dòng `<khu>.<tài nguyên>.import` trong transaction tạo việc: loại nhập, số dòng, cỡ tệp, `jobId` — không tên tệp, không nội dung. Mỗi dòng được nhập ghi dòng nhật ký của chính lệnh tạo, người thực hiện là người khởi tạo việc. Tệp mẫu không ghi nhật ký: không dữ liệu nào rời hệ thống, không gì được ghi. Tải tệp dòng lỗi không ghi nhật ký: dữ liệu trong đó là dữ liệu người khởi tạo vừa gửi lên.
16. **Đơn vị.** Việc chạy với đơn vị và người khởi tạo mở lại từ dòng outbox ([`../quy-uoc/be-cqrs-handler.md`](../quy-uoc/be-cqrs-handler.md) §10.3 ràng buộc 5); lệnh tạo lọc theo đơn vị như khi gọi qua HTTP. Chỉ thêm mới nên định nghĩa không nhận cột định danh trỏ tới bản ghi có sẵn — rủi ro *sửa dữ liệu đơn vị khác* của luồng N4 §5 không mở ra.

### Xuất dùng chung

17. **Khung xuất chung ở BE trích ra trong lượt dựng endpoint xuất của tài nguyên thứ hai — không trước.** Hôm nay một tài nguyên xuất; trích lúc này là đoán hình dạng từ một mẫu. Hình dạng đích, để lượt đó không thiết kế lại:
    - Tài nguyên khai: bảng cột xuất — khoá → tiêu đề và cách lấy giá trị, chính là allowlist —; chỗ dựng truy vấn chung với danh sách (đếm, đọc theo luồng); hành động nhật ký; tiền tố tên tệp.
    - Core làm: kiểm `format`, `columns`, `ids` bằng validator dùng chung; đếm; trần `Core:Export:MaxRows`; `CORE.EXPORT.NO_SELECTED_ROWS`; dòng nhật ký theo ba câu của [ADR-0066](0066-dong-nhat-ky-xuat-ghi-luc-cho-phep-khong-luc-giao-xong.md); dựng `ExportFile`. Chống chèn công thức đã nằm ở writer.
    - Lượt đó gỡ phần chung khỏi `ExportUsersCommandHandler.cs`; hành vi và test của xuất người dùng không đổi.
18. **FE xuất giữ khuôn hôm nay:** service của màn trả `HttpResponse<Blob>`, trang gọi `luuTepXuat`, `Toolbar` khai `export` — cộng chọn định dạng ở quyết định 32. Màn thứ hai có BE xuất mà đoạn điều phối lặp lại thì trích một hàm dưới `core/` — một dòng nhật ký, không ADR.

### FE — luồng nhập dùng chung

19. **Một luồng nhập dùng chung, một form nhập nhỏ; màn chỉ khai cấu hình** — người dùng chốt ở lần sửa thứ tư *"import thì import file rồi load lại lưới khi import thành công"*, và ở lần sửa thứ năm, sau khi thử tay: *"khi click ra 1 form để chọn tệp đính kèm + 1 nút tải file mẫu… sửa sẵn trong component cho tôi để tái sử dụng"*. Màn khai nút `import` của `Toolbar` và một cấu hình gồm:
    - **nguồn nhập** — hai hàm: tải tệp mẫu (trả `HttpResponse<Blob>`), nhập (nhận tệp, trả một luồng sự kiện tiến độ rồi kết quả); cộng hai phần tuỳ chọn ở quyết định 43 — hàm tải tệp dòng lỗi, giá trị giới hạn. Không hàm kiểm trước;
    - danh sách đuôi tệp nhận — nguồn HTTP theo khuôn dùng `.xlsx`, `.csv`, đúng thứ bộ đọc BE nhận;
    - **khai báo trường** của danh mục (quyết định 35) — nguồn HTTP lấy từ đó phần trình bày của quyết định 7;
    - lệnh tải lại lưới của màn.

    Tiêu đề form là câu chung của Core, không phải khoá màn khai. Luồng không đọc nội dung tệp và không phụ thuộc thư viện bảng tính nào: nó đưa tệp cho nguồn.
    - **Nguồn là hàm, không là URL** — cùng khuôn `ListStateStore.connect()` nhận hàm tải trang của màn. Core cấp một hàm dựng nguồn theo khuôn cho một đường dẫn tài nguyên và một khai báo trường: tải mẫu, gửi nhập — mỗi request kèm phần trình bày —, rồi hỏi `GET /api/v1/core/jobs/{id}` mỗi 2 giây tới trạng thái cuối; đổi `result` thành kết quả. Module ví dụ cắm nguồn trong bộ nhớ của nó (quyết định 26).
    - Quyền: màn ẩn nút Nhập theo quyền như mọi hành động khác của `Toolbar`; cấu hình không mang khoá quyền.
    - Phần không giao diện — kiểu dữ liệu của khuôn, hàm dựng nguồn HTTP, hỏi việc nền — ở `core/`. Hỏi việc nền là chỗ duy nhất gọi `/core/jobs/`; việc nền khác dùng lại nó. Phần điều phối — mở form nhập, gọi nguồn, báo kết quả, tải lại lưới — là service `NhapTepService` dưới `shared/services/`; form là component dùng chung `core-import-dialog` dưới `shared/components/`. Cả hai chỉ có nghĩa khi có màn (phép thử `core/` ↔ `shared/` của [`../quy-uoc/fe-architecture.md`](../quy-uoc/fe-architecture.md) §2.1).
20. **Luồng nhập FE dùng chung ở `shared/`, dựng ngay** (người dùng chốt Q1). Đi trước ngưỡng §4.2 — lượt này chỉ module ví dụ dùng, và nó không tính; cái giá ở *Hệ quả*. Đây là phần sửa của ADR-0147 quyết định 7.
21. **Luồng** — lần sửa thứ năm, người dùng chốt sau khi thử tay:
    1. Nút Nhập của `Toolbar` **chỉ icon**, như nút Xuất — `display` mặc định của `import` đổi thành chỉ icon, màn vẫn khai được chữ; bấm thì mở form nhập `core-import-dialog`. Sự kiện của nút không mang mục con nào; `importAction` gỡ.
    2. Form gồm: một ô chọn tệp, nút **Tải tệp mẫu**, chân [Huỷ] [Nhập]. *Nhập* vô hiệu khi chưa chọn tệp. Không bước kiểm trước, không bước thứ hai.
    3. Bấm *Nhập*: form **vẫn mở**, nút *Nhập* đổi thành trạng thái đang xử lý — chữ không mang `…`, câu do `design-expert` chốt, chờ người dùng duyệt —; form không đóng được cho tới khi xong, như mọi hộp đang ghi của [`Dialog`](../Design/Components/Dialog.md). Form chờ hết cả việc nền.
    4. Lỗi cả tệp — sai đuôi, quá lớn, quá nhiều dòng theo `limits`, `COLUMNS_MISMATCH`, không đọc được, phần trình bày sai — và việc nền hỏng **hiện ngay dưới ô chọn tệp**; form ở lại, không gì được ghi, người dùng chọn tệp khác.
    5. Xong: form đóng; dòng đúng đã được thêm; lưới tải lại, giữ trang. Không dòng lỗi: thông báo ngắn *Đã thêm N*. Có dòng lỗi: thông báo **ở lại tới khi người dùng đóng**, nội dung *Đã thêm N · M dòng lỗi* kèm nút **Tải dòng lỗi** — người dùng chốt *"có thông báo + nút tải; tải hay không là do người dùng quyết định"*. Có cột bị bỏ qua thì thông báo nêu thêm tên các cột đó, kể cả khi không dòng lỗi — khi đó thông báo cũng ở lại.
    6. Câu chữ, cỡ form, dạng thông báo, trạng thái đang xử lý của nút: `design-expert` chốt trong spec.
22. **Form nhập là một hộp thoại nhỏ, không trang.** Một ô tệp và một nút phụ — đúng ngưỡng *1–3 trường thì `Dialog`* của nhật ký 2026-11-11; hàng 66 bảng dịch HIG ở [`../Design/DESIGN.md`](../Design/DESIGN.md) §1 (`sheets`) áp như mọi hộp có form. Lưới ở nguyên chỗ, không điều hướng, không tuyến mới.
23. **Lỗi của request nhập hiện trong form, không mở hộp lỗi chồng lên** — request của nguồn mang dấu màn tự hiện lỗi `MAN_TU_HIEN_LOI` ([ADR-0142](0142-loi-tu-tang-core-fe-hien-bang-hop-thong-bao-khong-bang-toast-co-bo-qua-toast-loi-doi-ten-man-tu-hien-loi.md)); hộp trong hộp là ca hàng 66 bảng dịch tránh. Tải tệp mẫu hỏng thì hiện ở cùng chỗ.
24. **Không huỷ được việc** — không có endpoint huỷ việc. Trong lúc xử lý, form không đóng bằng *Huỷ*, `Esc` hay nền che. Rời màn — điều hướng — thì luồng ngừng hỏi, việc vẫn chạy, kết quả không hiện lại vì FE chưa có chỗ hiện thông báo trong ứng dụng; kết quả và tệp dòng lỗi vẫn nằm ở `core.job`.
25. **Ô chọn tệp là phần riêng của `core-import-dialog`, không component công khai** — một nơi dùng. Theo luật truy cập của spec `FileUpload` đã rút: `input type="file"` thật, nút bấm được, nhận đúng danh sách đuôi của cấu hình; kéo thả chỉ là đường thêm. Nâng thành component `FileUpload` khi có nơi dùng thứ hai — đính kèm tệp vào bản ghi — bằng một spec mới của `design-expert`.

### Module ví dụ — người dùng duy nhất của lượt này

26. **`sample-catalog` dùng luồng nhập chung với một nguồn trong bộ nhớ** viết trong thư mục module, trả đúng kiểu của khuôn — kết quả việc ở quyết định 11, tệp dòng lỗi ở quyết định 43. Không giả tầng HTTP, không seam mới trong Core.
    - **Một khai báo trường của học sinh** (quyết định 35) — trường của form *Thêm*, không Khối — nuôi cả form *Thêm*, tệp mẫu, ánh xạ và kiểm từng dòng khi nhập, tệp dòng lỗi, cột của tệp xuất. Vì module không có BE, khai báo này mang luôn luật kiểm và giá trị mặc định mà ở module thật nằm trong lệnh tạo.
    - Đuôi nhận: `.csv`, `.xlsx`, `.xls`; nguồn đọc cả ba bằng thư viện ở quyết định 27 — không bộ tách CSV viết tay. Nguồn theo đúng luật đọc của khuôn: quyết định 5, 7, 8, 37–40, 43 — lỗi cả tệp trước khi ghi dòng nào, khớp tiêu đề bằng nhãn hay khoá, cột lạ bị bỏ qua và nêu tên, cột *Lỗi* bỏ qua im lặng, ngày, dòng trống, bảng mã, gỡ ký tự công thức của CSV, dòng lỗi không chiếm khoá.
    - Tệp mẫu: `.xlsx`, một dòng tiêu đề là nhãn của các trường, tên theo quyết định 41. Nhập: vài sự kiện tiến độ qua độ trễ hằng số, thêm dòng hợp lệ vào tập trong bộ nhớ, dựng tệp dòng lỗi `.xlsx` theo quyết định 43 bằng SheetJS.
    - Giới hạn bằng mặc định Core, người dùng chốt (c): 50.000 dòng, 20 MB — nguồn cấp `limits` (quyết định 43) và tự chặn.
    - Không kiểm quyền (ADR-0155 quyết định 10). Nút Nhập vào toolbar của màn danh sách học sinh; spec nghiệp vụ và spec màn ghi trước mã.
27. **Thư viện bảng tính của module ví dụ: SheetJS Community Edition `0.20.3`, cài từ tarball chính thức trên CDN của SheetJS, ghim URL và `integrity`, ở `devDependencies` của `src/FE`.**
    - Khai: `"xlsx": "https://cdn.sheetjs.com/xlsx-0.20.3/xlsx-0.20.3.tgz"`; khoá ở lock phải là `sha512-oLDq3jw7AcLqKWH2AhCpVTZl8mf6X2YReP+Neh0SJUzV/BdZYjth94tG5toiMB1PPrYtxOCfaoUCkvtuH+3AJA==` — kiến trúc sư tính từ tarball tải ngày 2026-11-17, và `npm install --package-lock-only` trong thư mục thử ngoài repo ghi đúng giá trị đó.
    - Bằng chứng chọn — mục *Bằng chứng thư viện*. Giấy phép Apache-2.0, đọc trong chính gói — dòng F77 ở [`nhat-ky-quyet-dinh.md`](nhat-ky-quyet-dinh.md), cùng ngày.
    - **Chỉ module ví dụ import nó, và chỉ bằng `import()` động** trong tệp của nguồn nhập, xuất — không import tĩnh, không ở `core/`, `shared/`, `platform/`. Bảng mã cho `.xls` cũ (`xlsx/dist/cpexcel.full.mjs`) không nạp, trừ khi ca kiểm `.xls` tiếng Việt của lượt FE hỏng — khi đó nạp động cùng chỗ, một dòng nhật ký.
    - Không vào bản `production`, `e2e`: tệp lắp ráp rỗng thay module (ADR-0155 quyết định 7), nên không gì trỏ tới gói. Lệnh ở quyết định 30 chứng minh.
    - `devDependencies` là tín hiệu *không phải phụ thuộc sản phẩm*; dự án hạ nguồn gỡ module ví dụ thì gỡ cả gói — bước thêm vào [`../quy-uoc/repo-artifact.md`](../quy-uoc/repo-artifact.md) §15.6 trong lượt gói vào `package.json`.
    - Theo dõi lỗ hổng: gói không đến từ registry npm, nên không dựa vào `npm audit`; người nâng phiên bản đọc trang advisories của SheetJS và CHANGELOG trong gói. Nâng phiên bản là đổi URL và `integrity` — một dòng nhật ký, không ADR.

### Màn thật đầu tiên

28. **Không màn Core nào dùng nhập, xuất mới trong lượt này** (người dùng chốt Q2). ADR-0145 quyết định 17 giữ nguyên: nhập Excel ngoài phạm vi các màn Core; ADR-0147 quyết định 7 vế *không endpoint nhập cho tài nguyên Core* giữ nguyên.
    - Màn hay module có BE đầu tiên cần nhập: viết định nghĩa, hai action mỏng, khoá quyền, mục ở card tài nguyên; FE khai `import` và dùng hàm dựng nguồn HTTP. Không đổi Core.
    - Khung xuất chung (quyết định 17) trích ra khi tài nguyên thứ hai có BE xuất.
    - Rủi ro đã nêu nếu một ngày nhập *Người dùng*: `tempPassword` bắt buộc khi tạo ([`../contracts/users.md`](../contracts/users.md) §5) — mật khẩu trong tệp, mật khẩu chung cho lô, hay kênh giao mật khẩu chưa có; vai trò trong tệp đòi quyền gán và luật chống leo quyền ở từng dòng; tên dành riêng; tên đăng nhập không dùng lại. Câu nghiệp vụ, `ba-analyst` hỏi người dùng khi đó.

### Quyết định thêm theo câu trả lời — dựng sẵn cơ chế, chọn định dạng Xuất

31. **Kiến trúc sư chọn dựng khung BE ngay (phương án L loại), chứng minh bằng một định nghĩa và một controller chỉ ở project test.**
    - Lượt BE khung dựng mọi thứ ở quyết định 1–16 trong Core, cộng một chỗ dùng chung ở `Core.Web` để controller của một tài nguyên khai hai action — tệp mẫu, nhập —, mỗi action một dòng gọi, kèm hai `[RequirePermission]`, `[UploadSizeLimit]` theo card.
    - **Không controller Core nào có action nhập; không khoá quyền mới; không script database.**
    - Định nghĩa chỉ ở test ánh xạ sang lệnh tạo vai trò đang có — validator, handler, nhật ký, transaction thật —, thay `RoleImportDefinition` chỉ ở test hiện có; controller chỉ ở test đi qua host thật, với khoá quyền nhập chỉ ở test.
    - Vì sao dựng ngay: người dùng chốt *cơ chế sẵn sàng, module nào cần thì khai*; khung đã thuộc phạm vi v1 (wiki 15 §8), tức đây là đổi hình dạng một thành phần Core có sẵn, không mở vùng mới; và chưa định nghĩa nào tồn tại nên đổi hình dạng hôm nay rẻ nhất — để tới module đầu tiên thì đổi hình dạng là thay đổi phá vỡ.
    - Cái giá — ngược tinh thần [ADR-0114](0114-bo-so-no-luat-ve-rules-viec-ton-sang-issues-review-khong-sinh-viec-stop-chan-review-mot-lan-go-nhanh-chua-co-src.md) *không dựng trước khi có nhu cầu thật*: mã Core và test không người dùng sản phẩm nào, một vòng `core-reviewer` BE; hình dạng chứng minh bằng một lệnh tạo một cột, nên module thật đầu tiên có thể vẫn đòi đổi.
32. **Hàm dựng nguồn HTTP và hỏi việc nền ở `core/` dựng cùng lượt FE chung, kiểm bằng `HttpTestingController` theo card khuôn** — chưa màn nào dùng; cùng lý lẽ và cùng cái giá với quyết định 31.
33. **`Toolbar` vẽ chọn định dạng Xuất từ `formats`.**
    - `ToolbarExportAction.formats` đổi từ `readonly string[]` thành danh sách `{ id, labelKey }` — không nơi dùng nào khai `formats` hôm nay, nên đổi kiểu không làm gãy màn nào; mục *Dự án phải làm gì* của `CHANGELOG.md` vẫn ghi.
    - Không khai hay một định dạng: nút Xuất như hôm nay. Từ hai định dạng: nút Xuất mở `Menu` liệt kê định dạng; chọn một mục phát `actionTriggered` kèm trường mới `format` mang `id` đã chọn. Áp cho cả Xuất theo bộ lọc lẫn *Xuất N* ở chế độ chọn. Ở khổ hẹp, khi Xuất gộp vào menu `…`, `design-expert` chốt cách vẽ — menu con hay một mục mỗi định dạng.
    - Đây là hiện thực của hàng *định dạng của Xuất* trong bảng cấu hình `Toolbar` ở ADR-0145, không phải seam cho module ví dụ: khuôn xuất BE đã nhận `csv`, `xlsx`, nên màn có BE dùng được ngay.
34. **Xuất của module ví dụ: ba định dạng `csv`, `xlsx`, `xls` qua `formats`.** Service bộ nhớ nhận thêm định dạng, vẫn trả `HttpResponse<Blob>` kèm `Content-Disposition`, trang vẫn gọi `luuTepXuat`. `.xlsx`, `.xls` ghi bằng SheetJS nạp động; CSV giữ luật đang có của module. **Cả ba định dạng vô hiệu hoá ô công thức** theo wiki 15 §5.4 — CSV hôm nay chưa làm. Cột của tệp xuất là các trường của khai báo, đúng thứ tự, tiêu đề là nhãn — người dùng chốt (b): có Lớp, không Khối —, nên tệp xuất nhập lại được nguyên vẹn. Tên tệp do spec nghiệp vụ chốt.

### Quyết định thêm theo câu trả lời lần hai — khai báo trường, luật đọc tệp, hộp nhập

35. **Mỗi danh mục khai trường một lần ở mỗi phía; nhập không thêm lần khai thứ ba.**
    - **BE — lệnh tạo là khai báo** (quyết định 1): tập trường, kiểu, bắt buộc, luật, giá trị mặc định. Định nghĩa nhập chỉ thêm khoá tự nhiên, cột tra cứu, thuộc tính loại trừ.
    - **FE — một danh sách trường của danh mục**, kiểu do Core khai ở `core/nhap-tep/` cạnh `CauHinhNhapTep`, danh sách nằm trong thư mục của danh mục. Mỗi trường: khoá — đúng tên trường trên dây của lệnh tạo —; khoá dịch nhãn — **cùng khoá nhãn ô của form**; kiểu `text`, `number`, `date`, `boolean`, `choice`; bắt buộc hay không; với `choice`, `boolean`: danh sách mã kèm khoá dịch nhãn.
    - Danh sách đó nuôi: nhãn của form *Thêm*, phần trình bày gửi máy chủ — từ đó tiêu đề tệp mẫu và tiêu đề tệp dòng lỗi —, và cột của tệp xuất khi màn muốn. Nó thay trường `columnLabelKeys` của cấu hình.
    - Danh sách chỉ gồm **trường của form *Thêm***. Trường hệ thống — id, thời điểm tạo, người tạo, phiên bản, đơn vị — không có trong lệnh tạo nên không bao giờ là cột; trường chỉ để xem như *Khối* cũng không. Cột của chúng trong tệp rơi vào `ignoredColumns`.
    - Dựng FormGroup — control, luật kiểm phía client, giá trị điền sẵn — từ danh sách đó: hàm của **module** trong lượt này; lên Core khi danh mục thứ hai có BE cần (phương án U).
    - Lệch giữa hai phía — FE thiếu một khoá BE có — lộ ra, không im lặng: tiêu đề tệp mẫu và tệp dòng lỗi dùng nguyên khoá cho khoá không có nhãn.
36. **Giá trị mặc định và trường hệ thống.** Ô trống của cột tuỳ chọn nhận giá trị mặc định của **lệnh tạo** — handler điền khi thuộc tính để trống, cùng đường với form —, ví dụ *Ngày nhập học* trống thì là hôm nay, người dùng chốt (b). Cột có giá trị mặc định là cột tuỳ chọn trong tệp dù ô của nó bắt buộc trên form — form điền sẵn giá trị. Thời điểm tạo, người tạo của bản ghi nhập là lúc nhập, người khởi tạo việc — interceptor đóng dấu như mọi lần ghi.
37. **Ô ngày và ô số** — luật đọc chung của khuôn.
    - Ngày nhận: ô kiểu ngày của bảng tính; chữ `yyyy-MM-dd`; chữ theo khuôn ngày của phần trình bày — Core giữ một allowlist khuôn, `dd/MM/yyyy` là khuôn của giao diện tiếng Việt. Không đọc được thì lỗi của ô, `CORE.VALIDATION.FORMAT`, `messageParams` khoá `Format` là khuôn đã gửi.
    - Không đoán: ô số ở cột chữ đọc thành đúng chuỗi chữ số của nó; số 0 đầu đã mất thì luật của trường báo lỗi, Core không tự thêm. Tệp mẫu định dạng cột chữ là văn bản để chặn từ đầu.
    - Số dạng chữ đọc theo dấu thập phân `.`; dấu thập phân theo ngôn ngữ chưa hỗ trợ ở lượt này.
38. **Dòng lỗi không chiếm khoá tự nhiên.** Chỉ dòng đã ghi mới làm dòng sau cùng khoá thành dòng trùng. Đúng hành vi bộ chạy đang có.
39. **Đọc tệp.** Dòng trống hoàn toàn bị bỏ qua, không tính vào `totalRows`; số dòng của các dòng khác vẫn theo tệp gốc. `.xlsx`, `.xls` đọc sheet đầu. CSV: UTF-8, có hay không dấu hiệu đầu tệp, hay UTF-16 có dấu hiệu; byte không phải UTF-8 hợp lệ là `CORE.VALIDATION.FAILED` trên `File` — không đọc thành chữ lỗi im lặng; dấu phân tách tự dò từ dòng tiêu đề trong `,`, `;`, tab — như bộ đọc đang có.
40. **Ký tự công thức — một nguồn, ba định dạng: wiki 15 §5.4.** Tập: `=`, `+`, `-`, `@`, tab, xuống dòng CR — đúng tập bộ ghi CSV đang dùng. `.xlsx`, `.xls`: mọi ô ghi kiểu văn bản, giá trị không đổi. CSV: thêm một `'` phía trước. Bộ đọc CSV **gỡ đúng một `'` đứng đầu ô khi ký tự sau nó thuộc tập** — tệp CSV xuất ra nhập lại không đổi dữ liệu. Cái giá: giá trị thật bắt đầu bằng `'` theo sau là ký tự công thức mất dấu `'` khi nhập từ CSV.
41. **Tên tệp mẫu:** tiền tố tên tệp của tài nguyên — cùng tiền tố tệp xuất — nối `-mau-nhap`, đuôi `.xlsx`, không ngày giờ: mẫu không phụ thuộc thời điểm, và khác tên tệp xuất nên không nhầm. Module ví dụ: `hoc-sinh-mau-nhap.xlsx`.
42. **Nhật ký của bản ghi nhập là nhật ký của lệnh tạo** — giống hệt tạo qua form, kể cả khi giá trị trạng thái khác mặc định. Đường nhập không ghi sự kiện riêng nào cho từng bản ghi; dòng nhật ký riêng duy nhất là dòng khởi tạo việc (quyết định 15). Form ghi gì là luật nghiệp vụ của danh mục.
43. **Tệp dòng lỗi, giới hạn, tải tệp, cột bị bỏ qua.**
    - **Tệp dòng lỗi — luôn `.xlsx`**, bất kể tệp nhập là CSV hay bảng tính: giữ định dạng văn bản của cột như tệp mẫu, không vướng bảng mã. Tên: tiền tố tên tệp của tài nguyên nối `-dong-loi-` và thời điểm tạo theo khuôn của tệp xuất, ví dụ `hoc-sinh-dong-loi-20261117T083000Z.xlsx`.
    - **Nội dung:** đúng các cột của tệp mẫu, cùng thứ tự, tiêu đề là nhãn trong phần trình bày đã gửi lúc nhập; giá trị là **chuỗi gốc** người dùng đã gửi; cuối cùng là cột *Lỗi*. **Mọi** dòng lỗi — cả dòng trùng —, theo thứ tự tệp, không cắt. **Không cột số dòng**: người dùng sửa ngay trên tệp dòng lỗi, thứ tự dòng giữ như tệp gốc, cột *Lỗi* nêu tên cột kèm lý do.
    - **Vô hiệu ô công thức như tệp xuất** — wiki 15 §5.4: tệp `.xlsx` ghi mọi ô kiểu văn bản, giá trị không đổi, không thêm ký tự; cột kiểu `text` định dạng văn bản như tệp mẫu. Giá trị độc trong tệp người khác gửi lên không thành công thức ở máy người tải về.
    - **Cột *Lỗi* ghi mọi lỗi của dòng** mà bước ánh xạ và validator của lệnh tạo thấy, mỗi lỗi *nhãn cột: câu*, nối bằng `; ` — người dùng sửa hết trong một lần. Luật chỉ handler biết dừng ở lỗi đầu, vì handler trả một lỗi. Câu dựng từ khuôn thông điệp của mã lỗi ở BE — ngôn ngữ của khuôn đó, không theo ngôn ngữ giao diện.
    - **Nhãn của cột *Lỗi*** là một khoá của phần trình bày (`errorColumn`); vắng thì khoá cột `errors`. Nhập lại tệp dòng lỗi — người dùng sửa rồi nhập lại chính tệp đó —: tiêu đề bằng nhãn hay khoá đó **bị bỏ qua im lặng**, không vào `ignoredColumns`, như một cột hệ thống đã biết.
    - **Tải tệp:** nguồn có hàm tuỳ chọn tải tệp theo `resultFileId`; nút *Tải dòng lỗi* hiện khi kết quả có `resultFileId` **và** nguồn có hàm. Kết quả là dữ liệu thuần, không mang hàm.
    - **Giới hạn:** nguồn có thể cấp giá trị `limits` — dung lượng, số dòng — **chỉ để chặn sớm ở máy khách** trước khi gửi; tệp vượt thì lỗi hiện dưới ô chọn tệp như mọi lỗi cả tệp. Nguồn HTTP theo khuôn **không** cấp: FE không giữ bản sao của khoá cấu hình BE; máy chủ chặn bằng `CORE.FILE.TOO_LARGE`, `CORE.IMPORT.TOO_MANY_ROWS`. Module ví dụ cấp, vì chính nó chặn.
    - **Cột bị bỏ qua:** từ `ignoredColumns` của kết quả việc, nêu tên trong thông báo kết quả (quyết định 21).
    - Không còn lưới dòng lỗi trên màn, nên câu ngân sách DOM của [ADR-0146](0146-ngan-sach-hieu-nang-fe-co-trang-toi-da-100-dom-luoi-3000-do-cpu-4x-tren-may-dev-cam-backdrop-filter-bong-hai-lop.md) cho lưới đó **đóng**.

### Thứ tự và phép thử

29. **Thứ tự lô** — mỗi lô một lượt nhỏ:
    - **Lô 0 — tài liệu, xong cùng ngày.** Kiến trúc sư sửa tại chỗ ADR này, thêm quan hệ ADR-0147; viết card khuôn `exports.md` §2; sửa wiki 15 §3.2, §7, luồng N4 §2, §3.
    - **Lô 1 — BE khung**, `backend-expert`: quyết định 1–16, 31; phép đo ở quyết định 9. `CẦN CORE-REVIEW: BE`.
    - **Lô 2 — FE chung:** `design-expert` viết spec luồng nhập — nút Nhập chỉ icon, form `core-import-dialog`, thông báo kết quả có nút — và sửa spec `Toolbar` cho quyết định 21, 33; `frontend-expert` dựng phần `core/`, service luồng nhập dưới `shared/`, `Toolbar`. `CẦN CORE-REVIEW: FE`. Lô 1 và lô 2 không phụ thuộc nhau — card khuôn là chỗ hẹn.
    - **Lô 3 — module ví dụ:** `ba-analyst` (luật nhập, xuất của học sinh) → `design-expert` (spec màn của module) → `frontend-expert` (gói, nguồn, xuất ba định dạng); sau lô 2.
30. **Phép thử.** Chạy ở gốc repo, trừ lệnh 4 chạy trong `src/FE` sau khi build `production` như bước 4b của cổng FE:

    ```bash
    grep -rnE "ImportRowAsync|SaveRowAsync" src/BE --include=*.cs                     # 1. PASS sau lô 1: không in gì
    grep -rlwE "Role|Roles|User|Users" src/BE/Core/CoreAndSkill.Core.Application/Import   # 2. PASS: không in gì — khung không biết tài nguyên nào
    grep -rln "core/jobs" src/FE/src/app --include=*.ts | grep -v '\.spec\.ts$'       # 3. PASS sau lô 2: mọi dòng in ra nằm dưới src/FE/src/app/core/
    grep -rli 'sheetjs' dist                                                          # 4. PASS: không in gì — gói không vào bản production
    grep -rlE "from 'xlsx|import\('xlsx" src/FE/src/app | grep -v '^src/FE/src/app/modules/sample-catalog/'   # 5. PASS: không in gì
    grep -rnE "^import .*from 'xlsx" src/FE/src/app/modules/sample-catalog | grep -v ':import type '         # 6. PASS: không in gì — chỉ import động; import kiểu được phép
    ```

    Lệnh 4 dựa vào chuỗi `SheetJS` có trong mã thư viện — kể cả chuỗi tên ứng dụng nó ghi vào tệp — và trong tệp giấy phép bên thứ ba mà bản build `production` trích; canary của lượt FE: build `development` có gói thì lệnh tìm ra.

    Test BE — `backend-expert` đặt tên ca; PASS khi có và xanh:
    - lỗi cả tệp — cột thiếu, cột lặp kể cả một khoá và một nhãn của cùng cột, quá nhiều dòng, phần trình bày sai — trả ngay ở request, không việc, không tệp tạm, không dòng nhật ký;
    - dòng lỗi giữa các dòng đúng không vào DB — `MiddleErrorRow_IsNotInTheDatabase_AndTheRowsAroundItAre` giữ, chạy với định nghĩa dạng mới;
    - cột lạ → `ignoredColumns` của kết quả việc, không lỗi; tiêu đề *Lỗi* của tệp dòng lỗi → bỏ qua im lặng, không vào `ignoredColumns`;
    - tệp dòng lỗi: `.xlsx` kể cả khi tệp nhập là CSV; đúng cột của tệp mẫu cộng cột cuối *Lỗi*; mọi dòng lỗi kể cả khi quá 100; một dòng sai hai cột ghi cả hai lỗi; nhập lại chính tệp đó sau khi sửa thì nhập được;
    - tiêu đề và giá trị `choice` khớp bằng nhãn của phần trình bày lẫn bằng khoá, mã; nhãn trùng → 400 trên `Presentation`;
    - thêm một thuộc tính kiểu chưa đổi được vào lệnh tạo của định nghĩa chỉ ở test mà không khai ngoại lệ → host không khởi động;
    - ô trống của thuộc tính tuỳ chọn → handler điền mặc định, như form;
    - dòng lỗi rồi dòng hợp lệ cùng khoá → dòng sau được nhập;
    - CSV có byte không phải UTF-8 → `CORE.VALIDATION.FAILED`; ô CSV `'=1+1` → giá trị `=1+1`;
    - thiếu một trong hai khoá quyền → 403, không việc nào được tạo;
    - lỗi validator của lệnh quy về đúng khoá cột;
    - tệp mẫu đọc lại bằng chính bộ đọc ra đúng tiêu đề — nhãn đã gửi —, không dòng dữ liệu; tên theo quyết định 41.

    Test FE: luồng nhập với nguồn giả — bấm nút Nhập chỉ icon mở `core-import-dialog`; *Nhập* vô hiệu khi chưa chọn tệp; bấm *Nhập* thì form ở lại, nút đang xử lý, không đóng được bằng *Huỷ*, `Esc`; không dòng lỗi thì form đóng, thông báo ngắn, lưới tải lại; có dòng lỗi thì form đóng, thông báo ở lại kèm nút tải, lưới vẫn tải lại; có cột bị bỏ qua thì thông báo nêu tên; lỗi cả tệp và tệp vượt `limits` hiện dưới ô chọn tệp, form ở lại, không request nhập nào được gửi khi vượt `limits`; *Tải tệp mẫu* gọi đúng hàm của nguồn; rời màn lúc đang chạy không gửi request nào nữa; `Toolbar` với hai định dạng phát `format` đúng mục chọn; nguồn HTTP gửi phần trình bày dựng từ khai báo trường; nguồn của module ví dụ đọc một tệp `.xls` và một tệp `.xlsx` có chữ tiếng Việt do chính nó ghi ra, đúng từng ô, và tệp xuất của nó nhập lại không lỗi tiêu đề. Sau lô 3, ba lệnh ở ADR-0155 quyết định 17 vẫn PASS.

### Luật sinh ra

Không thêm dòng `RULES-*`. Hình dạng định nghĩa ép *ánh xạ sang lệnh, không ghi entity* bằng kiểu; S14 đã ép giới hạn tải lên; F68 phủ việc module ví dụ — và gói của nó — không vào `production`, lệnh 4–6 ở quyết định 30 là phép kiểm của lượt. Bộ luật luôn đọc của `core-reviewer` sát ngưỡng `check-docs.sh` §23.

## Bằng chứng thư viện — đo ngày 2026-11-17

Lệnh chạy trong thư mục thử ngoài repo; tarball tải vào một thư mục riêng, chỉ giải nén để đọc, không chạy gì trong đó.

| Phép đo | Lệnh | Kết quả |
| --- | --- | --- |
| Bản trên npm | `npm view xlsx version license` | `0.18.5`, `Apache-2.0` |
| Lỗ hổng bản npm | `npm audit` trên lock chỉ có `xlsx@0.18.5`, `exceljs@4.4.0` | `xlsx *` mức **high**: GHSA-4r6h-8v6p-xvw6 (prototype pollution), GHSA-5pgg-2g8v-p4x9 (ReDoS), *No fix available*; `exceljs >=3.5.0` mức moderate qua `uuid <11.1.1` |
| Bản mới nhất trên CDN | `curl -s https://cdn.sheetjs.com/xlsx.lst` | Dòng cuối `0.20.3`; `0.20.4`, `0.21.0` trả 404 |
| Bản vá | `CHANGELOG.md` trong tarball | v0.19.3 sửa CVE-2023-30533, v0.20.2 sửa CVE-2024-22363 — hai mã trang advisories của SheetJS nêu |
| Giấy phép | `LICENSE`, `dist/LICENSE` (giống nhau), `package.json`, chú thích đầu `xlsx.mjs` | Apache License 2.0, *Copyright (C) 2012-present SheetJS LLC*; `"license": "Apache-2.0"`; `/*! xlsx.js (C) 2013-present SheetJS -- http://sheetjs.com */`. Không tệp `NOTICE`, `THIRDPARTY` |
| Phụ thuộc, script cài | `package.json` trong tarball | `dependencies` rỗng; `scripts` không có `preinstall`, `install`, `postinstall` |
| Đọc, ghi `.xls` | Tìm trong `xlsx.mjs` | Chuỗi `case "xls": o.bookType = "biff8"`, `case "biff8": wbpath = "/Workbook"` — ghi BIFF8; đọc `.xls` là chức năng gốc của thư viện |
| Cỡ | `ls -l`, `gzip -c … \| wc -c` | Tarball 2.409.319 B; `xlsx.mjs` 1.008.308 B, gzip 253.933 B; `dist/cpexcel.full.mjs` 472.893 B, gzip 176.068 B. Chưa đo sau minify — chunk chỉ có ở bản dev |
| Ghim | `npm install --package-lock-only --ignore-scripts` với URL tarball | Lock ghi `resolved` đúng URL, `integrity` đúng giá trị ở quyết định 27; `npm audit` sau đó: 0 lỗ hổng — không chứng minh gì vì gói ngoài registry |
| ExcelJS | `npm view exceljs version license description` | `4.4.0`, MIT, *Read and Write xlsx and csv Files* — không `.xls`; cỡ giải nén 21.825.509 B |
| `read-excel-file`, `write-excel-file` | `npm view … description` | Chỉ `.xlsx` |
| `@e965/xlsx` | `npm view @e965/xlsx version license repository.url` | `0.20.3`, Apache-2.0, kho `e965/sheetjs-npm-publisher` — một người ngoài đăng lại mã SheetJS lên npm |

## Phương án đã cân nhắc và vì sao loại

### Phương án A — Thực hiện đồng bộ có trần, việc nền để sau (phiên chính đề xuất)

**Được:** một request, kết quả ngay; FE không hỏi việc nền, không bước tiến độ; cùng khuôn hàng loạt ADR-0147 — 200, kết quả từng mục. Đơn giản nhất cho FE.

**Mất:**
- Đổi hành vi đã duyệt ở card khuôn, luồng N4, wiki 15 §6, và để đường việc nền đã dựng, đã có test trên PostgreSQL, không ai dùng — hoặc giữ cả hai, tức hai đường cho cùng một việc.
- Mỗi dòng đi trọn pipeline — validator, handler, transaction, nhật ký —, thời gian một dòng chưa đo. Trần phải nhỏ để vừa thời gian chờ của request, và trần đó đặt bằng đoán.
- Mất kết nối giữa chừng: máy chủ dừng hay chạy tiếp tuỳ token huỷ; người dùng không biết dòng nào đã vào.

**Vì sao loại:** cái được nằm ở FE và mua được bằng một chỗ hỏi việc nền viết một lần; cái mất là hành vi đã duyệt và một trần không có số đo. Dấu hiệu xét lại ở *Hệ quả*.

> Phương án B, C, H, J bàn về bước kiểm trước và hộp nhiều bước — hai thứ đã gỡ ở lần sửa thứ tư. Giữ lại để người sau thấy đã xét gì nếu bước kiểm trước quay lại.

### Phương án B — Kiểm trước bằng chạy thật trong transaction rồi huỷ

**Được:** kiểm trước bắt cả luật của handler — xem trước gần như khớp kết quả.

**Mất:** ghi rồi huỷ cả tệp trong một request — khoá dòng, chỉ mục unique, sequence; tới 50.000 dòng là một transaction dài trên DB thật. Handler có tác dụng ngoài transaction thì huỷ không gỡ được.

**Vì sao loại:** trả giá ở mọi lần kiểm cho một khác biệt chỉ xuất hiện ở ca đua; kết quả bước thực hiện đã báo ca đó theo từng dòng.

### Phương án C — Bước kiểm trước giữ tệp và trả mã; bước thực hiện chỉ gửi mã

**Được:** tải tệp một lần; chắc chắn thực hiện đúng tệp đã xem.

**Mất:** trạng thái ở máy chủ giữa hai request — tệp tạm có hạn, quyền theo người tải, dọn tệp bị bỏ dở, mã hết hạn là một mã lỗi mới.

**Vì sao loại:** bước thực hiện kiểm lại mọi dòng, nên *đúng tệp đã xem* không mua thêm an toàn; tải lại tối đa `Core:File:MaxUploadMb` rẻ hơn một vòng đời tệp mới.

### Phương án D — Thêm và cập nhật theo khoá tự nhiên

**Được:** sửa hàng loạt qua bảng tính — yêu cầu hay gặp.

**Mất:** lệnh sửa của tài nguyên đòi `version`; tệp không mang `version` thì cập nhật ghi đè im lặng sửa của người khác. Nhập lại cùng tệp không còn vô hại. Đổi hành vi đã chốt *bỏ qua, không ghi đè*.

**Vì sao loại:** chưa màn nào cần. Khi cần, đường đúng — tệp xuất mang cột `version`, nhập so `version` — là một ADR riêng.

### Phương án E — Tất cả hoặc không

**Được:** không trạng thái dở.

**Mất:** một transaction cho cả tệp; một dòng đua hỏng là cả tệp hỏng — PostgreSQL bỏ cả transaction sau lỗi đầu tiên. Đổi chính sách *ghi phần đúng* đã chốt.

**Vì sao loại:** cùng lý do ADR-0147 phương án B; bước kiểm trước đã cho người dùng sửa lỗi trước khi ghi.

### Phương án F — Giữ định nghĩa thêm entity trực tiếp

**Được:** không đổi hình dạng; ghi nhanh hơn — không validator, không nhật ký từng dòng.

**Mất:** mỗi luồng nhập viết lại luật đã có ở lệnh tạo — validator, trùng, nhật ký, sự kiện — và hai bản sẽ lệch: bản ghi tạo qua nhập khác bản ghi tạo qua form. Bước kiểm trước không có validator nào để chạy.

**Vì sao loại:** ngược với điều người dùng muốn — tái sử dụng. Chưa định nghĩa nào tồn tại, nên đổi hình dạng hôm nay là lúc rẻ nhất.

### Phương án G — Thư viện bảng tính ở BE

**Được:** đủ tính năng — nhiều sheet, chú thích ô, định dạng, cả `.xls`.

**Mất:** phụ thuộc ngoài mới — giấy phép, cập nhật bảo mật — thay một bộ đọc BCL đã chặn bom nén, XXE và có test.

**Vì sao loại:** không quyết định nào ở BE đòi; định dạng cột văn bản là vài phần tử XML. `.xls` chỉ module ví dụ cần, và nó không có BE.

### Phương án H — Trang riêng thay hộp thoại

**Được:** rộng cho lưới dòng lỗi; có URL; khớp nghĩa đen của hàng 66 bảng dịch.

**Mất:** mỗi màn khai thêm một tuyến; rời lưới rồi quay lại; tải lại trang là mất tệp đã chọn.

**Vì sao loại:** việc không có trường nhập; phần dài là chờ. Luồng nằm trong store riêng nên đổi vỏ về sau là đổi một component.

### Phương án I — FE đọc bảng tính trong trình duyệt và kiểm phía client cho mọi màn

**Được:** xem trước tức thì, không request kiểm trước.

**Mất:** thư viện bảng tính vào bundle Core; luật kiểm ở hai nơi, sẽ lệch; kiểm phía client không phải bảo mật.

**Vì sao loại:** máy chủ phải kiểm lại toàn bộ; bản thứ hai của luật là chỗ lệch. Module ví dụ đọc tệp trong trình duyệt chỉ vì nó không có máy chủ.

### Phương án J — Kiểm trước trả mọi dòng, cả dòng hợp lệ

**Được:** người dùng thấy hệ thống hiểu từng dòng thế nào — ngày, số.

**Mất:** phản hồi phình theo số dòng tới trần; lưới cần phân trang phía client; dòng hợp lệ chỉ là bản sao thứ người dùng đang có trong bảng tính.

**Vì sao loại:** câu người dùng hỏi ở bước này là *dòng nào sai, sai gì* (wiki 15 §1). Dấu hiệu xét lại ở *Hệ quả*.

### Phương án K — Không bước kiểm trước: nhập luôn, sửa dòng lỗi, nhập lại — **được chọn ở lần sửa thứ tư**

Phương án đơn giản nhất cho cả hai phía, và là luồng N4 trước ADR này. Ba lần sửa đầu loại nó vì phiên chính giao bước kiểm tra; người dùng chọn nó khi được hỏi *bước nào đơn giản nhất, dùng chung được nhiều nhất*.

**Được:** một endpoint ít hơn, không hộp nhiều bước; dòng đã vào bị bỏ qua khi nhập lại nhờ khoá tự nhiên; tệp dòng lỗi cho người dùng sửa đúng chỗ rồi nhập lại chính nó.

**Mất:** dòng đúng vào ngay cả khi người dùng muốn sửa cả tệp trước; tệp sai giá trị ở mọi dòng chỉ lộ ra sau khi việc chạy hết — lỗi tiêu đề vẫn lộ ngay (quyết định 5).

### Phương án X — Nút Nhập kéo xuống hai mục, chọn tệp là nhập ngay, không form (lần sửa thứ tư; đã dựng ở lô 2, người dùng bỏ sau khi thử tay)

**Được:** ít bước nhất — một lần bấm mục, một lần chọn tệp; không lớp nổi nào; màn không bị chặn trong lúc chạy.

**Mất:** nút Nhập khác nút Xuất chỉ icon; tải tệp mẫu nằm trong menu, khó thấy; lỗi cả tệp đi hộp lỗi chung, rời chỗ người dùng vừa chọn tệp; không chỗ nào để chọn lại tệp ngay sau lỗi.

**Vì sao loại:** người dùng thử tay rồi chốt *"nút import cũng chỉ cần có icon như export… ra 1 form để chọn tệp đính kèm + 1 nút tải file mẫu"*. Mã nút kéo xuống và `importAction` của lô 2 gỡ ở lô 2b.

### Phương án W — Kiểm trước đồng bộ, rồi xác nhận trong một hộp năm bước (ba lần sửa đầu)

**Được:** người dùng thấy mọi dòng lỗi trước khi có thay đổi nào; không dòng nào vào khi tệp còn sai.

**Mất:** một endpoint, một hộp nhiều bước, một lưới dòng lỗi trên màn; tệp gửi lên hai lần; dòng *hợp lệ* lúc xem vẫn có thể hỏng lúc ghi vì handler không chạy ở bước xem.

**Vì sao loại:** người dùng chốt luồng đơn giản nhất; vòng *nhập — tải tệp dòng lỗi — sửa — nhập lại* đạt cùng đích sửa lỗi mà không có hộp. Mã đã dựng ở lô 1 bị gỡ theo ADR-0114.

### Phương án L — Lượt này chỉ chốt hợp đồng, giữ khung BE như hôm nay

Phương án đơn giản hơn cho quyết định 31, và đúng ngưỡng §4.2.

**Được:** không mã Core nào không người dùng; hình dạng định nghĩa chốt cùng định nghĩa thật đầu tiên, khi biết cả hai phía cần gì; không vòng `core-reviewer` BE lượt này.

**Mất:** module có BE đầu tiên cần nhập phải đổi Core trước — qua kiến trúc sư, `core-reviewer` — chứ không *chỉ khai cấu hình*; card khuôn tả ba endpoint chưa ai dựng; hàm dựng nguồn HTTP ở FE không có endpoint nào để đối chiếu; và đổi hình dạng lúc đó đã là thay đổi phá vỡ cho dự án hạ nguồn.

**Vì sao loại:** người dùng chốt cơ chế phải sẵn sàng; khung đã thuộc phạm vi v1.

### Phương án M — SheetJS từ npm (`xlsx@0.18.5`)

**Được:** cài như mọi gói; `npm update`, `npm audit` theo dõi được.

**Mất:** hai lỗ hổng mức high đã công bố, npm không có bản vá.

**Vì sao loại:** cài một gói biết trước có lỗ hổng, dù chỉ ở bản dev, là bắt mọi máy dev và mọi lần `npm audit` mang nó.

### Phương án N — `@e965/xlsx`, bản SheetJS `0.20.3` do người ngoài đăng lên npm

**Được:** cùng mã đã vá, cài từ registry.

**Mất:** tin thêm một người đăng lại; bản trên npm có khớp tarball chính thức không thì phải tự so ở mỗi lần nâng.

**Vì sao loại:** tarball chính thức kèm `integrity` ghim đã cho đúng bản đó mà không thêm bên nào phải tin.

### Phương án O — ExcelJS, hay cặp `read-excel-file`, `write-excel-file`

**Được:** MIT, có trên npm.

**Mất:** không đọc, ghi `.xls` — người dùng chốt cần `.xls`. ExcelJS còn mang lỗ hổng mức moderate qua `uuid`.

**Vì sao loại:** không đáp ứng định dạng người dùng chốt.

### Phương án P — Chọn định dạng Xuất bằng một hộp thoại trong module ví dụ

**Được:** không đổi `Toolbar`; module chỉ ghép `Dialog`, `RadioGroup` của Core.

**Mất:** thêm một bước cho mọi lần xuất; mỗi module có nhiều định dạng tự dựng hộp riêng, trong khi `formats` đã nằm trong API `Toolbar` mà không làm gì.

**Vì sao loại:** `Toolbar` đã khai `formats`; hiện thực nó gọn hơn và màn có BE dùng được ngay.

### Phương án Q — Một khai báo duy nhất ở BE, FE vẽ form và hộp nhập từ siêu dữ liệu máy chủ

**Được:** đúng một nguồn cho cả hai phía; thêm một trường là thêm ở một chỗ.

**Mất:** một endpoint siêu dữ liệu; một ngôn ngữ mô tả luật đủ diễn tả luật liên trường như *ngày nhập học không sớm hơn ngày sinh cộng năm năm*; một bộ vẽ form động ở Core; nhãn vẫn phải là khoá dịch FE. Module ví dụ không có BE nên không dùng được.

**Vì sao loại:** cái giá là một khung form động cho một yêu cầu về nhập; quyết định 35 đạt *thêm trường một chỗ mỗi phía* mà không cần nó.

### Phương án R — Định nghĩa BE khai tay danh sách cột

**Được:** đọc định nghĩa là thấy cột; không quy ước ngầm.

**Mất:** lần khai thứ hai của trường ở BE; thêm một trường tuỳ chọn vào lệnh tạo mà quên định nghĩa thì cột thiếu im lặng — trái (a).

**Vì sao loại:** suy từ lệnh kèm kiểm lúc khởi động cho cùng sự rõ ràng mà không có bản thứ hai.

### Phương án S — Giữ kiểm tiêu đề chặt: cột lạ là lỗi cả tệp

**Được:** không bao giờ mất dữ liệu của một cột gõ sai tên.

**Mất:** tệp xuất — có cột không phải trường của form như ngày tạo, trạng thái khoá — không nhập lại được nếu người dùng không xoá cột; trái (a).

**Vì sao loại:** nêu tên cột bị bỏ qua trong thông báo kết quả giữ được một phần cái *Được* mà không chặn đường xuất rồi nhập.

### Phương án T — BE giữ nhãn tiêu đề và nhãn giá trị

**Được:** request không mang phần trình bày; tệp mẫu tải bằng `GET`.

**Mất:** nguồn chữ hiển thị thứ hai ngoài tệp dịch FE; trái nguyên tắc *BE trả mã, FE ghép câu*.

**Vì sao loại:** hai nguồn chữ sẽ lệch.

### Phương án U — Hàm dựng FormGroup từ khai báo trường ở `shared/forms/` ngay

**Được:** danh mục thứ hai khỏi viết lại hàm đó.

**Mất:** mã Core cho đúng một nơi dùng — module ví dụ, không tính ngưỡng —, và hình dạng chưa gặp form có BE thật.

**Vì sao loại:** hoãn, không bác — lên Core khi danh mục thứ hai cần, lúc đó biết hai phía cần gì.

### Phương án V — Tiêu đề là khoá kỹ thuật

**Được:** không phần trình bày; tệp không phụ thuộc ngôn ngữ.

**Mất:** người dùng nghiệp vụ thấy `code`, `fullName` trong tệp mẫu; tệp xuất của module ví dụ mang nhãn tiếng Việt sẽ không khớp.

**Vì sao loại:** quyết định 7 nhận cả khoá lẫn nhãn — giữ cái *Được* cho tệp máy sinh, bỏ cái *Mất*.

## Hệ quả

### Tích cực

- Mọi tài nguyên — Core hay module — có nhập bằng một định nghĩa ngắn và ba action mỏng; luật nghiệp vụ không viết lại; module có BE đầu tiên không phải đổi Core.
- Bản ghi tạo qua nhập đi đúng validator, luật, nhật ký của bản ghi tạo qua form.
- Người dùng thấy dòng lỗi trước khi có thay đổi nào; nhập lại cùng tệp vô hại.
- Không phụ thuộc ngoài mới ở Core BE lẫn Core FE; không khoá cấu hình mới; không mã lỗi công khai mới.
- Một chỗ hỏi việc nền ở FE, việc nền khác dùng lại.

### Tiêu cực

| Cái giá | Nghĩa là |
| --- | --- |
| **Dựng trước khi có người dùng thật** | Khung BE, hàm dựng nguồn HTTP, luồng nhập ở `shared/` — Core mang mã chỉ test và một module chỉ-dev dùng. Đi trước ngưỡng §4.2, ngược tinh thần ADR-0114. Không module nào tới thì đó là mã chết trong Core |
| **Hình dạng chứng minh bằng một lệnh một cột** | Module thật đầu tiên có thể đòi đổi hình dạng định nghĩa — khi đó là thay đổi phá vỡ |
| **Không thấy lỗi trước khi ghi** | Dòng đúng vào ngay; người dùng muốn sửa cả tệp rồi mới nhập thì không có đường — chỉ có vòng nhập, tải dòng lỗi, sửa, nhập lại |
| **Chậm theo từng dòng** | Mỗi dòng một transaction và một dòng nhật ký: 50.000 dòng là 50.000 dòng nhật ký và một việc dài — chưa đo |
| **Không thấy dòng hợp lệ trước khi nhập** | Ngày, số bị hiểu sai mà vẫn hợp lệ chỉ lộ ra sau khi đã ghi |
| **Câu lỗi theo ngôn ngữ của BE** | Cột *Lỗi* của tệp dòng lỗi dựng từ khuôn thông điệp ở BE — không theo ngôn ngữ giao diện |
| **Lỗi luật handler chỉ một mỗi dòng** | Dòng sai cả luật validator lẫn luật handler: lần nhập đầu chỉ báo phần validator thấy; sửa xong mới lộ lỗi của handler |
| **Form chờ hết việc nền** | Form không đóng được cho tới khi việc xong: tệp lớn — mỗi dòng một lệnh — giữ form và màn bị che cả phút; thời gian đó chưa đo |
| **Rời màn lúc chạy là mất kết quả trên màn** | FE chưa có chỗ hiện thông báo trong ứng dụng; kết quả và tệp dòng lỗi chỉ còn trong `core.job` |
| **Hình dạng định nghĩa đổi** | Dự án hạ nguồn đã viết `IImportDefinition` theo hình cũ phải viết lại — mục *Dự án phải làm gì* ở `CHANGELOG.md` |
| **Phụ thuộc ngoài registry** | SheetJS cài từ CDN: `npm audit`, `npm outdated` không theo dõi; lỗ hổng mới chỉ biết khi có người đọc trang advisories. CDN đổi hay mất thì `npm ci` hỏng tới khi đổi nguồn |
| **Gói chỉ-dev nằm trong `package.json` của Core** | Mọi bản clone tải nó; dự án hạ nguồn phải nhớ gỡ cùng module ví dụ |
| **Module ví dụ đọc tệp khác đường thật** | Nó đọc `.xls` và đọc trong trình duyệt; màn có BE thì không — người thử module ví dụ thấy nhiều định dạng hơn màn thật |
| **Mỗi tài nguyên thêm một khoá quyền** | Script, tệp bù người dùng chạy, gán cho vai trò; ma trận quyền dài thêm |
| **Hỏi việc nền theo chu kỳ** | Một request mỗi 2 giây cho mỗi lần nhập đang chạy, tính vào giới hạn tần suất theo IP |
| **Việc nền mang nợ B20** | Nhiều máy chạy việc trên cùng DB dev — [ADR-0099](0099-luat-van-hanh-db-dev-chung.md), [`../DEBT.md`](../DEBT.md) |
| **Chỉ thêm mới** | Sửa hàng loạt qua bảng tính chưa có |
| **Một lần mỗi phía, không một lần cho cả hai** | Danh mục có BE khai trường ở lệnh tạo và ở danh sách trường FE; bắt buộc, giá trị mặc định điền sẵn của form có thể lệch handler — lệch đó đã có giữa form và lệnh tạo trước ADR này |
| **Cột suy theo quy ước** | Đổi tên một thuộc tính của lệnh tạo là đổi khoá cột — tệp dùng khoá làm tiêu đề thôi khớp; tệp dùng nhãn không bị. Thuộc tính kiểu lạ làm host không khởi động cho tới khi khai ngoại lệ |
| **Cột lạ chỉ được nêu tên** | Tiêu đề cột tuỳ chọn gõ sai làm mất dữ liệu của cột đó; người dùng biết sau khi đã nhập, qua thông báo — dòng đã vào thiếu giá trị cột đó, và nhập lại không sửa được vì dòng đã có |
| **FE quyết khớp nhãn** | Phần trình bày sai thì giá trị đổi sang mã khác — lệnh tạo vẫn kiểm, nhưng có thể nhận một mã hợp lệ khác ý người gõ |
| **Tệp mẫu theo ngôn ngữ người tải** | Tệp soạn ở giao diện tiếng Việt chỉ khớp nhãn khi nhập ở giao diện tiếng Việt; ở ngôn ngữ khác phải dùng khoá |
| **Gỡ `'` của CSV** | Giá trị thật bắt đầu bằng `'` rồi ký tự công thức mất dấu `'` khi nhập từ CSV |
| **Giới hạn của nguồn HTTP không chặn sớm** | Màn có BE gửi cả tệp quá lớn lên rồi mới bị từ chối — máy chủ chặn ngay từ `Content-Length` nên không đọc hết thân |

### Dấu hiệu quyết định này bắt đầu sai

- Sau một chu kỳ phát hành mà không module nào khai nhập — xét gỡ khung khỏi Core về một gói tuỳ chọn.
- Định nghĩa thật đầu tiên phải đổi hình dạng khung — ghi lại chỗ đoán sai, đừng thêm lối tắt bên cạnh.
- Phần đồng bộ của request nhập — đọc tiêu đề, đếm dòng — quá 10 giây với tệp đúng trần — hạ `Core:Import:MaxRows`.
- Người dùng than dòng đúng đã vào trước khi họ kịp sửa tệp, hay một tệp sai hàng loạt để lại nhiều bản ghi dở — phương án W quay lại, kèm bằng chứng.
- Tệp nhỏ mà người dùng than phải chờ việc nền — xét đường đồng bộ có trần cho tệp nhỏ, phương án A.
- Người dùng than form nhập giữ màn quá lâu với tệp lớn — cho đóng form khi việc đang chạy, luồng vẫn hỏi và hiện toast kết quả khi xong.
- Người dùng xin sửa qua bảng tính — phương án D thành ADR riêng.
- Người dùng báo ngày, số bị hiểu sai sau khi nhập — siết luật đọc ngày, số; hay phương án W kèm xem trước dòng hợp lệ (phương án J).
- SheetJS công bố lỗ hổng mới hay CDN không còn bản ghim — đổi bản, hay đổi sang phương án N, O.
- Người dùng báo mất dữ liệu vì tiêu đề gõ sai — phương án S: cột lạ thành lỗi cả tệp.
- Lệnh tạo của một danh mục thật cần nhiều ngoại lệ hơn quy ước — quy ước suy cột sai chỗ, xét phương án R cho danh mục đó.
- Danh mục thứ hai chép hàm dựng FormGroup của module ví dụ — phương án U tới hạn.
- Người dùng màn có BE than chờ tải lên một tệp quá lớn rồi mới bị từ chối — thêm một endpoint đọc giới hạn, nguồn HTTP cấp `limits` từ đó.

### Rút lui nếu sai

1. **Gỡ nhập của một tài nguyên:** xoá ba action, định nghĩa, khoá quyền — tệp bù gỡ khoá và lượt gán, người dùng chạy —, mục của card; FE bỏ `import` khỏi cấu hình toolbar. Bản ghi đã nhập là bản ghi thường, giữ nguyên.
2. **Thêm lại bước kiểm trước — phương án W:** một endpoint chỉ đọc chạy bước ánh xạ và validator trên cả tệp, cùng luật đọc; FE thêm một bước trước khi nhập. Lô 1 đã dựng nó một lần — lấy lại từ lịch sử git.
3. **Quay về định nghĩa thêm entity:** thêm lại nhánh ghi trực tiếp ở bộ chạy, viết lại từng định nghĩa — đếm bằng `grep -rln "IImportDefinition" src --include=*.cs`.
4. **Luồng nhập từ `shared/` về một module:** chuyển thư mục; hàng rào ESLint báo chỗ dùng còn lại.
5. **Thêm đường đồng bộ:** endpoint mới trả kết quả cùng hình `result`; FE thay hàm thực hiện của nguồn, hộp không đổi.
6. **Gỡ SheetJS:** module ví dụ về CSV — bỏ `.xlsx`, `.xls` khỏi đuôi nhận và khỏi `formats`, `npm uninstall xlsx`. Không chạm Core.
7. **Gỡ chọn định dạng ở `Toolbar`:** nơi dùng khai một định dạng thì nút như hôm nay; xoá nhánh menu và trường `format`.
8. **Cột lạ thành lỗi lại:** đổi một nhánh ở bước kiểm tiêu đề, `ignoredColumns` luôn rỗng; FE gỡ dòng cảnh báo. Không dữ liệu nào phải sửa.
9. **Bỏ phần trình bày:** máy chủ khớp bằng khoá, mã; nguồn HTTP thôi gửi. Tệp mẫu về tiêu đề khoá — phương án V.

## Sáu câu hỏi trước khi chấp nhận

| # | Câu hỏi | Trả lời |
| --- | --- | --- |
| 1 | Vấn đề thật, đã đo chưa | Người dùng yêu cầu nhập tái sử dụng, thử trên module ví dụ với ba định dạng. Đã đọc: khung có, 0 tài nguyên dùng; định nghĩa không đi qua lệnh tạo; FE không có luồng, không gọi việc nền; đã đo thư viện — mục *Bằng chứng thư viện*; đã đo đọc và kiểm 50.000 dòng — 0,87 s. **Chưa đo:** thời gian việc nền ở trần — mỗi dòng một lệnh; cỡ chunk SheetJS sau minify |
| 2 | Phương án đơn giản hơn, vì sao không đủ | K — không kiểm trước — là phương án người dùng chọn ở lần sửa thứ tư; A — đồng bộ — đổi hành vi đã duyệt; L — chỉ chốt hợp đồng — trái câu *cơ chế sẵn sàng* người dùng chốt; chỉ CSV cho module ví dụ — trái Q3 |
| 3 | Chi phí vận hành thêm | Không hạ tầng mới, không khoá cấu hình mới. Một phụ thuộc dev ngoài registry phải theo dõi bằng tay. Mỗi tài nguyên về sau: một khoá quyền, tệp bù hay migration, ba action, một định nghĩa. Hỏi việc nền mỗi 2 giây khi hộp đang chạy |
| 4 | Ai bảo trì | `backend-expert`: khung. Module: định nghĩa của chính nó. `frontend-expert`: phần `core/`, service luồng nhập, `Toolbar`, gói SheetJS của module ví dụ. `design-expert`: spec luồng nhập, `Toolbar`. Kiến trúc sư: card khuôn |
| 5 | Rút lui thế nào | Mục *Rút lui nếu sai* — gỡ theo tài nguyên, theo phần; không sửa dữ liệu |
| 6 | Có buộc Core biết nghiệp vụ không | Không. Khung không biết tài nguyên nào — lệnh 2 ở quyết định 30; định nghĩa nằm cạnh tài nguyên của nó; định nghĩa chứng minh nằm ở project test; hộp không biết định dạng tệp; gói SheetJS chỉ trong module ví dụ — lệnh 5 |

## ADR cũ — phần nào còn hiệu lực

| ADR | Quan hệ | Phần chạm | Còn hiệu lực |
| --- | --- | --- | --- |
| [0147](0147-hanh-dong-hang-loat-mot-request-ket-qua-tung-muc-khoa-mo-khoa-nguoi-dung-xoa-vai-tro-nhap-dung-khuon-co-san.md) | Sửa một phần; Bổ sung | Hết hiệu lực: quyết định 7 vế *phần FE của nút Nhập là việc của module đầu tiên cần nó — dưới hai module cần thì không vào Core* (người dùng chốt Q1). Bổ sung: khung và việc nền có sẵn giữ, thêm tệp mẫu, kiểm trước, hình dạng định nghĩa mới | Mọi phần khác, gồm quyết định 7 vế *không endpoint nhập cho tài nguyên Core* |
| [0145](0145-mot-datagrid-phan-trang-so-phia-may-chu-toolbar-cau-hinh-khai-bao-chon-theo-id-qua-trang-thay-table-data-table-va-tai-them.md) | Không đổi | Quyết định 17 giữ: nhập Excel ngoài các màn Core. Hàng *định dạng của Xuất* trong bảng cấu hình `Toolbar` được hiện thực ở quyết định 33 | Toàn bộ |
| [0155](0155-repo-core-chua-mot-module-mau-giao-dien-chi-fe-chi-ban-dev-du-lieu-trong-bo-nho-menu-them-bang-tep-lap-rap-chi-dev.md) | Không đổi | Quyết định 7, 13, 15: không seam cho module ví dụ, chỉ ghép component Core, không vào `production` — nguồn nhập là hàm theo khuôn, hộp là component Core, gói SheetJS chỉ ở module | Toàn bộ |
| [0066](0066-dong-nhat-ky-xuat-ghi-luc-cho-phep-khong-luc-giao-xong.md), [0135](0135-endpoint-xuat-nhan-columns-theo-thu-tu-trong-allowlist-cot-xuat-vang-thi-du-cot-nhat-ky-ghi-cot-da-xuat.md), [0148](0148-co-dong-chon-thi-xuat-dung-cac-id-da-chon-khong-chon-thi-xuat-theo-bo-loc-chon-tat-ca-n-ket-qua-van-theo-bo-loc.md), [0154](0154-ngung-hoat-dong-la-khoa-do-quan-tri-xoa-nguoi-dung-la-xoa-mem-giu-ten-dang-nhap-mo-hang-loat-man-nguoi-dung.md) quyết định 10 | Không đổi | Khung xuất chung giữ nguyên hành vi xuất | Toàn bộ |
| [0062](0062-endpoint-xuat-kiem-token-chong-gia-mao-nhu-lenh-ghi.md), [0064](0064-nhanh-tra-tep-di-qua-apicontrollerbase.md), [0068](0068-nhanh-tai-tep-di-qua-handlefile.md) | Không đổi | Tệp mẫu đi một trong hai lối trả tệp có sẵn, kiểm token như endpoint xuất | Toàn bộ |

## Bảng chuyển tiếp — có thật hôm nay → sẽ thành

**Lô 0 đã sửa:** tệp này, [`muc-luc.md`](muc-luc.md), dòng trạng thái ADR-0147, [`../contracts/exports.md`](../contracts/exports.md) §2, [`../wiki-core/be/15-import-export.md`](../wiki-core/be/15-import-export.md) §3.2, §5.4, §7, [`../luong/N4-nhap-du-lieu-tu-tep.md`](../luong/N4-nhap-du-lieu-tu-tep.md) §2, §3, [`../quy-uoc/fe-architecture.md`](../quy-uoc/fe-architecture.md) §2.1, dòng F77 ở [`nhat-ky-quyet-dinh.md`](nhat-ky-quyet-dinh.md).

| Có thật hôm nay | Sẽ thành | Khi nào | Ai |
| --- | --- | --- | --- |
| Lô 1 có mã, build 0 lỗi, test chưa chạy — neo từng tệp ở bảng đầu [`../contracts/exports.md`](../contracts/exports.md): định nghĩa gắn lệnh tạo, cột suy từ hàm dựng, kiểm lúc khởi động, phần trình bày, luật đọc CSV | Test xanh ở lần chạy cuối đợt | Cuối đợt | `backend-expert` |
| Lô 1b xong, build 0 lỗi, test chưa chạy (2026-11-17): bước kiểm trước đã gỡ; kết quả việc không nhúng `failed`, khoá đã gỡ; tệp dòng lỗi `.xlsx` — neo ở bảng đầu [`../contracts/exports.md`](../contracts/exports.md) | Test xanh ở lần chạy cuối đợt | Cuối đợt | `backend-expert` |
| Một bản cài xuất: `ExportUsersCommandHandler.cs`, chuỗi `ColumnMap =` | Khung xuất chung, hai tài nguyên dùng | Lượt dựng xuất của tài nguyên thứ hai | `backend-expert` |
| Hỏi việc nền, nguồn HTTP, khai báo trường đã có dưới `core/` (lượt FE 2026-11-17): `src/FE/src/app/core/nhap-tep/nhap-tep.model.ts`, chuỗi `readonly fields: readonly KhaiBaoTruong[];` và chuỗi `readonly limits?: GioiHanNhap;` | Kiểu kết quả bỏ `failed`; phần trình bày mang `errorColumn`; `limits` chỉ chặn sớm | Lô 2 | `frontend-expert` |
| Lô 2 đã dựng nút Nhập kéo xuống hai mục, sự kiện mang `importAction`, chọn tệp qua ô ẩn (lần sửa thứ tư) | Nút Nhập chỉ icon mở `core-import-dialog` — ô chọn tệp, *Tải tệp mẫu*, [Huỷ] [Nhập], lỗi cả tệp dưới ô, form chờ hết việc rồi đóng; gỡ `importAction` và menu hai mục; toast kết quả giữ nguyên | Lô 2b | `design-expert`, `frontend-expert` |
| `src/FE/src/app/core/nhap-tep/nhap-tep.model.ts`, chuỗi `readonly preview: (file: File) => Observable<KetQuaKiemTruocNhap>;` — nguồn có hàm kiểm trước; cấu hình có `titleKey` | Gỡ hàm kiểm trước và kiểu của nó; gỡ `titleKey` | Lô 2 | `frontend-expert` |
| `toolbar.types.ts`, chuỗi `readonly formats?: readonly string[];` — không vẽ gì | Menu chọn định dạng, sự kiện mang `format` | Lô 2 | `design-expert`, `frontend-expert` |
| `sample-catalog`: `student-csv.ts`, chuỗi `function studentsCsv(` — xuất CSV, không vô hiệu công thức, không nhập | Nhập qua luồng chung, tệp dòng lỗi; xuất CSV, `.xlsx`, `.xls`, vô hiệu công thức | Lô 3 | `ba-analyst`, `design-expert`, `frontend-expert` |
| `package.json` của `src/FE` không có gói bảng tính; `repo-artifact.md` §15.6 chưa có bước gỡ gói | `devDependencies` mang SheetJS ghim URL, `integrity`; §15.6 thêm bước gỡ | Lô 3 | `frontend-expert`; kiến trúc sư sửa §15.6 cùng lượt |

## Liên quan

- [`../contracts/exports.md`](../contracts/exports.md) §1, §2 — card khuôn xuất, nhập; [`../contracts/jobs.md`](../contracts/jobs.md) §1; [`../contracts/users.md`](../contracts/users.md) §5.
- [`../wiki-core/be/15-import-export.md`](../wiki-core/be/15-import-export.md) — cơ chế, bẫy, giới hạn; [`../quy-uoc/be-cqrs-handler.md`](../quy-uoc/be-cqrs-handler.md) §10.
- [`../luong/N3-xuat-du-lieu.md`](../luong/N3-xuat-du-lieu.md) §6, [`../luong/N4-nhap-du-lieu-tu-tep.md`](../luong/N4-nhap-du-lieu-tu-tep.md).
- [`../kien-truc-core-module.md`](../kien-truc-core-module.md) §4.2 — ngưỡng hai module.
- [`../Design/Components/Toolbar.md`](../Design/Components/Toolbar.md), [`../Design/Components/Dialog.md`](../Design/Components/Dialog.md), [`../Design/Components/DataGrid.md`](../Design/Components/DataGrid.md); [ADR-0153](0153-nguon-hinh-thuc-la-apple-hig-components-dich-sang-web-muc-macos-la-chuan-luat-web-giu-tren-hig-khong-vat-lieu-kinh-khong-tai-san-apple.md) — nguồn hình thức HIG.
- [ADR-0019](0019-ba-component-nang-thuoc-core.md) — tiền lệ đi trước ngưỡng hai module có ghi giá; [ADR-0050](0050-v1-chua-quet-ma-doc-siet-zip-va-duoi-tai-xuong.md) — tệp nén và quét mã độc.
