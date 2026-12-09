---
kind: luat
scope: core
verified: chua-doi-chieu
---

# Contract card — Xuất và nhập dữ liệu

> 🚧 **ĐÃ CHỐT — ĐANG THI CÔNG** (đối chiếu 2026-09-21, **chỉ card §1 và chỉ ở mức thân, header, mã lỗi — trên host thật với repository trong bộ nhớ**). Mọi card giữ
> `Status: DRAFT`: chưa endpoint nào được gọi thử trên PostgreSQL thật ([`README.md`](README.md) §3).
>
> | Có thật hôm nay | Sẽ thành |
> | --- | --- |
> | Khung xuất chung — [ADR-0158](../adr/0158-nhap-tep-dung-chung-dinh-nghia-anh-xa-dong-sang-lenh-tao-co-san-them-tep-mau-va-kiem-truoc-khong-ghi-thuc-hien-van-chay-nen-chi-them-moi-hop-nhap-chung-nhan-nguon-qua-ham.md) quyết định 17 — **có mã; `ExportBatchesTests` và test xuất người dùng xanh sau lượt đổi hàm đọc lô** (đọc mã và `dotnet test` cả bộ 2026-11-22). Dưới `src/BE/Core/CoreAndSkill.Core.Application/Export/`: đếm, trần, `NO_SELECTED_ROWS`, dòng nhật ký, dựng tệp — `ExportExecutor.cs`, chuỗi `public async Task<Result<ExportFile>> ExecuteAsync<TItem>(`; bảng cột xuất — `ExportDefinition.cs`, chuỗi `public sealed class ExportDefinition<TItem>`; khung kiểm lại `columns` trước khi đếm, ghi tệp hay ghi nhật ký, khoá lạ hay lặp ra 400 — `ExportExecutor.cs`, chuỗi `ExportErrors.InvalidColumns()`; lỗi đó — `ExportErrors.cs`, chuỗi `public static Error InvalidColumns()` (đọc mã 2026-11-24); rule `format`, `columns` dùng chung — `ExportRuleBuilderExtensions.cs`, chuỗi `public static IRuleBuilderOptions<T, IReadOnlyList<string>?> ExportColumns<T>(`; đọc theo lô — `ExportBatches.cs`, chuỗi `public const int DefaultBatchSize = 500;`: hàm đọc một lô trả cả số dòng thô lẫn phần dựng được — `ExportBatch.cs`, chuỗi `public readonly record struct ExportBatch<TItem>(int Read, IReadOnlyList<TItem> Items);` —, và vòng đọc dừng theo số dòng thô, không theo số phần tử đã dựng — `ExportBatches.cs`, chuỗi `if (batch.Read < take)`; đăng ký qua DI, dùng cho cả Core lẫn module — `src/BE/Core/CoreAndSkill.Core.Application/DependencyInjection.cs`, chuỗi `services.AddScoped<ExportExecutor>();`. Xuất người dùng đi qua khung, cả phần dựng tệp — handler nhận `ExportExecutor` qua constructor: `src/BE/Core/CoreAndSkill.Core.Application/Users/ExportUsersCommandHandler.cs`, chuỗi `return await executor.ExecuteAsync(` — lẫn vòng đọc theo lô — `src/BE/Core/CoreAndSkill.Core.Infrastructure/Users/UserQueryService.cs`, chuỗi `return ExportBatches.ReadAsync<UserListItemDto>(`. Bản cài thứ hai trở đi là endpoint của module dự án, card ở thư mục `du-an/`. `ExportBatches` có test đơn vị riêng — lớp `CoreAndSkill.Core.UnitTests.Export.ExportBatchesTests`, tệp `src/BE/Tests/CoreAndSkill.Core.UnitTests/Export/ExportBatchesTests.cs`, chuỗi `public class ExportBatchesTests`; phần kiểm lại `columns` của khung cũng có — `src/BE/Tests/CoreAndSkill.Core.UnitTests/Export/ExportExecutorColumnsTests.cs`, chuỗi `public class ExportExecutorColumnsTests`, xanh 2026-11-24 (`backend-expert` báo); phần còn lại của khung kiểm qua test xuất người dùng; endpoint xuất của module kiểm ở project test của chính module — `src/BE/Modules/NongNghiep/Tests/CoreAndSkill.Modules.NongNghiep.IntegrationTests/CropGroupEndpointsTests.cs`, chuỗi `public async Task Export_RejectsAnUnknownOrRepeatedColumn_AndAFormatOutsideTheTwo(` (đọc mã 2026-12-07; chưa ghi lần chạy — bộ test của nhánh dồn về hàng *Cuối* của ADR-0176 §5) | Project test module xanh; CI chạy project đó |
> | Bản cài đầu của card §1, và bản duy nhất trong Core: `src/BE/Core/CoreAndSkill.Core.Web/Controllers/UsersController.cs` action `Export` (`GET /api/v1/core/users/export`, quyền `core.user.export`). Thân là chính tệp, `Content-Disposition: attachment`, `X-Content-Type-Options: nosniff`, `Cache-Control: no-store`; ô công thức bị vô hiệu hoá; `CORE.EXPORT.TOO_MANY_ROWS` 422 nêu cả số dòng thực tế và giới hạn, không ghi tệp và không ghi nhật ký; đã kiểm ở `src/BE/Tests/CoreAndSkill.Core.IntegrationTests/Web/B4ExportEndpointTests.cs`. Tệp xuất **khớp bộ lọc đang xem** chỉ chứng minh được trên DB thật: `ExportUsersDatabaseTests.cs` (`RequiresDocker`) xanh: `dotnet test` 2026-11-03 ở máy Windows, Docker `postgres:18` | Lớp DB xanh trên CI — CI chưa chạy với bản này |
> | `format` vắng thì mặc định `csv`; giá trị ngoài `csv` / `xlsx` là `CORE.VALIDATION.FAILED` | Giữ nguyên |
> | ✅ Tham số `columns` có thật ở bản cài người dùng (đọc mã 2026-11-10; allowlist và validator đọc mã 2026-11-22): `src/BE/Core/CoreAndSkill.Core.Application/Users/ExportUsersCommand.cs`, chuỗi `IReadOnlyList<string>? Columns = null`; allowlist là khoá của bảng cột xuất, `Definition.ColumnKeys` — một danh sách cho cả validator lẫn handler — `src/BE/Core/CoreAndSkill.Core.Application/Users/ExportUsersCommandHandler.cs`, chuỗi `internal static readonly ExportDefinition<UserListItemDto> Definition = new(`; `src/BE/Core/CoreAndSkill.Core.Application/Users/ExportUsersCommandValidator.cs` báo khoá ngoài allowlist hay khoá lặp là `CORE.VALIDATION.FORMAT` trên `Columns` qua rule chung — chuỗi `RuleFor(x => x.Columns).ExportColumns(ExportUsersCommandHandler.Definition.ColumnKeys);`; khung ghi cột theo thứ tự gửi, vắng hay mảng rỗng thì đủ cột theo thứ tự allowlist; khoá lạ hay lặp lọt qua validator — lệnh không gọi `ExportColumns` — thì khung trả 400 cùng hình dạng với lỗi validator (dòng khung xuất chung ở trên) — `src/BE/Core/CoreAndSkill.Core.Application/Export/ExportDefinition.cs`, chuỗi `(requested is { Count: > 0 } ? requested : ColumnKeys)` (đọc mã 2026-11-22) —, và dòng nhật ký mang `columns` đã ghi. `columns=` rỗng là một khoá rỗng, ngoài allowlist, nên 400. Test: `Export_ABadColumnsKey_Returns400_ValidationFailed_FieldErrorOnColumns_AndAuditsNothing` (có ca `columns=`), `Export_WithoutColumns_WritesAllSixColumns_AsBefore`, `Export_TheAuditRow_ListsTheColumnsWritten_InFileOrder` ở `src/BE/Tests/CoreAndSkill.Core.IntegrationTests/Web/B4ExportEndpointTests.cs` | Endpoint xuất khác dùng cùng rule chung `ExportColumns` và cùng `ExportDefinition` — dòng khung xuất chung ở trên; chưa endpoint nào ngoài người dùng có test |
> | Card §1 **kiểm `X-XSRF-TOKEN` như lệnh ghi**: action `Export` mang `[RequireAntiforgery]`, `AntiforgeryValidationMiddleware` đọc `GetMetadata<RequireAntiforgeryAttribute>()` ở bước 1, `Content-Disposition` nằm trong `.WithExposedHeaders("Retry-After", "Content-Disposition")`. Thiếu token → 403 `CORE.AUTH.CSRF_REJECTED` và **không dòng nhật ký nào**; `Origin` lạ kèm token đúng → 403 `CORE.AUTH.ORIGIN_REJECTED`; chưa đăng nhập → 401. Kiểm qua HTTP ở `src/BE/Tests/CoreAndSkill.Core.IntegrationTests/Web/B4ExportEndpointTests.cs`, 14/14 xanh (đối chiếu 2026-09-23) — [ADR-0062](../adr/0062-endpoint-xuat-kiem-token-chong-gia-mao-nhu-lenh-ghi.md) | FE tải bằng blob theo [`../quy-uoc/fe-api-client.md`](../quy-uoc/fe-api-client.md) §6.4 — **chưa có màn nào gọi** |
> | Card §2.2 (nhập): Core có cơ chế (`StartImportCommand`, `ImportJobExecutor`) nhưng **không có controller nhập nào** — endpoint nhập là của từng tài nguyên/module. Kết quả việc và tệp dòng lỗi theo §2.2 — **có mã, build 0 lỗi, test đã viết nhưng chưa chạy** (đọc mã 2026-11-17): `src/BE/Core/CoreAndSkill.Core.Application/Import/ImportJobExecutor.cs`, chuỗi `private sealed class FailureFile(` (dựng tệp dần trong lúc chạy), chuỗi `-dong-loi-` (tên tệp), chuỗi `FileContentDetector.Xlsx` (bản ghi tệp); khoá `Core:Import:MaxFailedRowsInResult` và danh sách `failed` nhúng đã gỡ — `grep -rn "MaxFailedRowsInResult" src/BE --include=*.cs` không in gì | Test xanh ở lần chạy cuối đợt; endpoint nhập đầu tiên do module dựng theo khuôn này |
> | §2.1 tệp mẫu, hai khoá quyền, cột suy từ lệnh tạo, phần trình bày, luật đọc tệp, `ignoredColumns`, `messageParams` trong `failed`, định nghĩa nhập ánh xạ sang lệnh tạo — [ADR-0158](../adr/0158-nhap-tep-dung-chung-dinh-nghia-anh-xa-dong-sang-lenh-tao-co-san-them-tep-mau-va-kiem-truoc-khong-ghi-thuc-hien-van-chay-nen-chi-them-moi-hop-nhap-chung-nhan-nguon-qua-ham.md): **có mã, build 0 lỗi, test đã viết nhưng chưa chạy** (đọc mã 2026-11-17). Dưới `src/BE/Core/CoreAndSkill.Core.Application/Import/`: suy cột từ hàm dựng công khai duy nhất của lệnh — `ImportCommandShape.cs`, chuỗi `GetConstructors(BindingFlags.Public | BindingFlags.Instance)`; định nghĩa — `IImportDefinition.cs`, chuỗi `public abstract class ImportDefinition<TCommand> : IImportDefinition`; khớp tiêu đề, cột lạ — `ImportSession.cs`, chuỗi `public static Result<ImportSession> Create(`; phần trình bày — `ImportPresentation.cs`, chuỗi `public sealed record ImportPresentation(`; nhãn cột lỗi, từ chối nhãn rỗng hay trùng cột nhập — `ImportPresentation.cs`, chuỗi `internal const string DefaultErrorColumn = "errors";`; tiêu đề cột lỗi bỏ qua im lặng — `ImportSession.cs`, chuỗi `private static bool IsErrorColumn(`; tệp mẫu — `GetImportTemplateQueryHandler.cs`, chuỗi `-mau-nhap.xlsx`; lỗi cả tệp trước khi lưu tệp tạm — `StartImportCommandHandler.cs`, chuỗi `await ImportFileScanner.InspectAsync(`; đầu vào việc nền — `ImportJobInput.cs`, chuỗi `internal sealed record ImportJobInput(string File, ImportPresentation? Presentation)`. Bước kiểm trước đã gỡ — `grep -rn "PreviewImport" src/BE --include=*.cs` không in gì. Kiểm lúc khởi động: `ImportDefinitionCheck.cs` cùng thư mục, chuỗi `public static IReadOnlyList<string> Problems(`, và `src/BE/Core/CoreAndSkill.Core.Infrastructure/Import/ImportDefinitionValidationHostedService.cs`, chuỗi `host không khởi động`. CSV: `src/BE/Core/CoreAndSkill.Core.Infrastructure/Tabular/CsvTabularSource.cs`, chuỗi `throwOnInvalidBytes: true` và chuỗi `internal static string UnescapeFormula(string value)`. Test chưa chạy, ví dụ `ImportJobExecutorTests.cs`, chuỗi `Execute_AColumnThatIsNotAField_IsReportedInIgnoredColumns_NotAnError_AndItsValueGoesNowhere`; `ImportDefinitionStartupTests.cs`, chuỗi `StopsTheHost_NamingTheParameter`; `ImportEndpointDatabaseTests.cs`, chuỗi `ACsvWithBytesThatAreNotUtf8_IsAValidationErrorOnFile_AtTheRequest_NotReadAsGarbledText` | Test xanh ở lần chạy cuối đợt (người dùng dặn chạy một lần); lượt này không tài nguyên nào có endpoint nhập |
> | Tham số `ids` của card §1 — xuất đúng các bản ghi đã chọn ([ADR-0154](../adr/0154-ngung-hoat-dong-la-khoa-do-quan-tri-xoa-nguoi-dung-la-xoa-mem-giu-ten-dang-nhap-mo-hang-loat-man-nguoi-dung.md) quyết định 10) — bản cài người dùng có mã, đối chiếu 2026-11-17: `src/BE/Core/CoreAndSkill.Core.Application/Users/ExportUsersCommand.cs`, chuỗi `IReadOnlyList<Guid>? Ids = null`; validator cùng thư mục, chuỗi `.MaximumItems(BulkLimits.MaxItems)`; handler cùng thư mục ghi `ids` vào chỗ bộ lọc của dòng nhật ký; khung trả `ExportErrors.NoSelectedRows` khi không id nào khớp — `src/BE/Core/CoreAndSkill.Core.Application/Export/ExportExecutor.cs`, chuỗi `if (request.BySelection && rowCount == 0)` (đọc mã 2026-11-22). Test xanh (`dotnet test` 2026-11-17; nhóm `RequiresDocker` trên Docker `postgres:18`): `ExportUsersByIdsTests` (100, 101 id, id trùng, `ids` cùng tham số lọc, nhật ký), `B4ExportEndpointTests` ca `Export_BadIds_` và `Export_IdsOfWhichNoneMatches_`, `ExportUsersDatabaseTests` ca `ExportByIds_` (id đã xoá, đơn vị khác, không có bị bỏ qua; thứ tự theo `sortBy`; không id nào khớp). Dòng request dài nhất (100 id, đủ cột) lọt trần mặc định `MaxRequestLineSize` của Kestrel — repo không đặt giới hạn Kestrel nào; số đo ghim ở `src/BE/Tests/CoreAndSkill.Core.IntegrationTests/Web/ExportIdsRequestLineKestrelTests.cs`, gửi qua Kestrel thật | Tài nguyên khác nhận `ids` khi màn của nó chọn dòng để xuất — chưa tài nguyên nào; đo qua Caddy của bản cài |
>
> Cơ chế, định dạng, bẫy của tệp bảng tính: [`../wiki-core/be/15-import-export.md`](../wiki-core/be/15-import-export.md). Envelope và mã lỗi: [`README.md`](README.md).

> **Đây là card KHUÔN, không phải card của một endpoint cụ thể.** Mỗi tài nguyên có endpoint xuất/nhập của riêng nó, đặt dưới khu của tài nguyên đó, và **phải** theo đúng khuôn dưới đây. Module không tự nghĩ khuôn khác.
>
> Nhánh thành công dựng bằng `ApiControllerBase.HandleExport(result)` — [ADR-0064](../adr/0064-nhanh-tra-tep-di-qua-apicontrollerbase.md). ✅ CÓ THẬT (đối chiếu 2026-09-23): `src/BE/Core/CoreAndSkill.Core.Web/Controllers/ApiControllerBase.cs` (chuỗi `protected IActionResult HandleExport(Result<ExportFile> result)`), bản dùng thật ở `src/BE/Core/CoreAndSkill.Core.Web/Controllers/UsersController.cs` (chuỗi `=> HandleExport(await mediator.Send(command, ct))`). Module **không** tự viết `IActionResult`: ba header bắt buộc (`Content-Disposition`, `X-Content-Type-Options: nosniff`, `Cache-Control: no-store`) và quy tắc đặt tên tệp nằm trong lớp kết quả của Core, không trong tài liệu — `ExportFileResult` giữ `internal` nên module không với tới được.

---

## 1. `GET /api/v1/<khu>/<tài nguyên>/export`

**Status:** DRAFT
**Quyền:** quyền **xuất riêng** của tài nguyên đó — ví dụ `core.user.export`, không dùng lại quyền đọc

Xuất danh sách theo **đúng bộ lọc đang xem** — hoặc, khi có `ids`, theo **đúng các bản ghi đã chọn**.

### Request

Nhận **cùng tập tham số truy vấn với endpoint danh sách** của tài nguyên đó ([`README.md`](README.md) §8) — trừ `page` và `pageSize`, vì xuất là xuất cả tập.

Thêm ba tham số:

| Tham số | Kiểu | Bỏ trống | Ghi chú |
| --- | --- | --- | --- |
| `format` | `csv` \| `xlsx` | `csv` | |
| `columns` | mảng chuỗi, lặp khoá: `columns=userName&columns=email` | Mọi cột trong allowlist cột xuất, thứ tự mặc định — cả khi vắng tham số lẫn khi mảng rỗng | [ADR-0135](../adr/0135-endpoint-xuat-nhan-columns-theo-thu-tu-trong-allowlist-cot-xuat-vang-thi-du-cot-nhat-ky-ghi-cot-da-xuat.md). Các cột ghi vào tệp, **theo đúng thứ tự gửi**. `columns=` không giá trị là **một khoá rỗng**, không phải mảng rỗng: khoá đó ngoài allowlist nên 400, không xuất đủ cột. Mỗi khoá thuộc **allowlist cột xuất** mà card của tài nguyên khai — tên trên dây, như allowlist `sortBy`. Card tài nguyên nào xuất được thì card đó **phải** khai allowlist này |
| `ids` | mảng uuid, lặp khoá: `ids=…&ids=…` | Vắng ⇒ xuất theo bộ lọc | Bản cài người dùng có mã — bảng đầu tệp. [ADR-0148](../adr/0148-co-dong-chon-thi-xuat-dung-cac-id-da-chon-khong-chon-thi-xuat-theo-bo-loc-chon-tat-ca-n-ket-qua-van-theo-bo-loc.md), [ADR-0154](../adr/0154-ngung-hoat-dong-la-khoa-do-quan-tri-xoa-nguoi-dung-la-xoa-mem-giu-ten-dang-nhap-mo-hang-loat-man-nguoi-dung.md) quyết định 10. Từ 1 tới **100** id. **Loại trừ** mọi tham số lọc của danh sách và `searchText` — gửi cả hai là 400, không vá âm thầm. `sortBy`, `sortDescending`, `columns`, `format` vẫn áp. Mục *Xuất theo id* ở Ghi chú |

**Header `X-XSRF-TOKEN` là bắt buộc, như một lệnh ghi** — dù method là `GET`. Mỗi lần xuất ghi nhật ký kiểm toán, tức `GET` này có tác dụng phụ; đây là ngoại lệ có tên của luật *antiforgery chỉ áp cho lệnh ghi* ở [`../quy-uoc/be-api-controller.md`](../quy-uoc/be-api-controller.md) §7.2, quyết định ở [ADR-0062](../adr/0062-endpoint-xuat-kiem-token-chong-gia-mao-nhu-lenh-ghi.md). Hệ quả cho người gọi: **không mở được bằng URL** — không dán link, không bookmark, không `<a href>`; FE tải qua `HttpClient` thành blob ([`../quy-uoc/fe-api-client.md`](../quy-uoc/fe-api-client.md) §6.4). Endpoint xuất của mỗi tài nguyên **phải** mang `[RequireAntiforgery]`; thiếu dấu thì middleware coi nó như mọi `GET` khác — không có ngoại lệ ngầm, và không có gì báo.

### Response 200

Thân là chính tệp, kèm `Content-Disposition: attachment`. Tên tệp gồm tên tài nguyên và thời điểm xuất; **header này phải nằm trong `Access-Control-Expose-Headers`** ([`../quy-uoc/be-api-controller.md`](../quy-uoc/be-api-controller.md) §7.3) — FE ở origin khác không đọc được nó nếu thiếu, và lỗi đó không có thông báo. Nhánh lỗi vẫn là envelope — ngoại lệ có tên ở [`../quy-uoc/be-api-controller.md`](../quy-uoc/be-api-controller.md) §2.2 luật 1.

### Lỗi

| `code` | `type` | HTTP | Khi nào |
| --- | --- | ---: | --- |
| `CORE.EXPORT.TOO_MANY_ROWS` | `BusinessRule` | 422 | Vượt giới hạn số dòng của đường đồng bộ. `messageParams` khoá `RowCount` (số dòng khớp bộ lọc lúc đếm) và `MaxRows` (giới hạn). Thông báo **phải** nói rõ giới hạn và gợi ý siết bộ lọc |
| `CORE.EXPORT.NO_SELECTED_ROWS` | `BusinessRule` | 422 | Có `ids` mà **không id nào** khớp một bản ghi đọc được — mọi id không có, đã xoá, hay thuộc đơn vị khác. Không `messageParams`, không dòng nhật ký |

**Lỗi của tham số lọc kế thừa từ endpoint danh sách** của tài nguyên đó: cùng mã, cùng khoá `fieldErrors`, cùng `messageParams`. Ví dụ với người dùng: `roleId` không tồn tại là `CORE.USER.ROLE_NOT_FOUND` 422, `messageParams.RoleId` ([`users.md`](users.md) §3).

**Mã dùng chung** — `type` và HTTP tra ở [`auth.md`](auth.md) §11:

| `code` | Khi nào |
| --- | --- |
| `CORE.VALIDATION.FAILED` | `format` ngoài hai giá trị cho phép; tham số lọc sai khuôn; `columns` có khoá ngoài allowlist cột xuất hay khoá lặp lại — `fieldErrors["Columns"]` mã `CORE.VALIDATION.FORMAT`. Khoá sai **không** bị bỏ qua im lặng ([`README.md`](README.md) §8 luật 1). `ids`: `fieldErrors["Ids"]` mã `CORE.VALIDATION.MAX_ITEMS` (`MaxItems`) khi quá 100, `CORE.VALIDATION.DUPLICATE_ITEMS` khi một id lặp, `CORE.VALIDATION.FORMAT` khi sai dạng uuid hay khi đi cùng tham số lọc, `searchText` |
| `CORE.AUTH.NOT_AUTHENTICATED` | Chưa đăng nhập — vẫn 401, không 403, cho phiên hết hạn |
| `CORE.AUTH.CSRF_REJECTED` | Thiếu hoặc sai `X-XSRF-TOKEN` — kể cả khi mở bằng URL |
| `CORE.AUTH.ORIGIN_REJECTED` | Header `Origin` ngoài allowlist |
| `CORE.AUTH.FORBIDDEN` | Không có quyền xuất |

### Ghi chú

**Quyền xuất tách khỏi quyền đọc, có chủ đích.** Xem một trang danh sách và mang cả tập dữ liệu ra ngoài là hai mức rủi ro khác nhau.

**Mọi lần xuất ghi nhật ký kiểm toán**: ai xuất, bộ lọc nào, bao nhiêu dòng ([`../wiki-core/be/15-import-export.md`](../wiki-core/be/15-import-export.md) §5) — và, từ [ADR-0135](../adr/0135-endpoint-xuat-nhan-columns-theo-thu-tu-trong-allowlist-cot-xuat-vang-thi-du-cot-nhat-ky-ghi-cot-da-xuat.md), các cột đã ghi vào tệp sau khi áp mặc định — bản cài người dùng có (đọc mã 2026-11-10, bảng đầu tệp). Chính dòng nhật ký này là lý do endpoint đòi token: cookie `SameSite=Lax` vẫn đi theo một cú bấm liên kết từ trang lạ, và không có token thì dòng nhật ký mang tên người bấm là dòng giả ([ADR-0062](../adr/0062-endpoint-xuat-kiem-token-chong-gia-mao-nhu-lenh-ghi.md)).

**Nghĩa của dòng nhật ký — ba câu, [ADR-0066](../adr/0066-dong-nhat-ky-xuat-ghi-luc-cho-phep-khong-luc-giao-xong.md).** Endpoint xuất của mọi tài nguyên theo đúng ba câu này; không module nào được ghi dòng sau khi giao xong.

1. **Dòng có mặt nghĩa là *đã cho phép kéo tập dữ liệu khớp bộ lọc này ra*, không phải *người dùng đã nhận đủ tệp*.** Nó ghi **trong giao dịch của lệnh**, trước khi byte đầu tiên ra luồng — mất kết nối giữa chừng vẫn để lại dòng.
2. **`rowCount` là số dòng khớp bộ lọc lúc đếm**, không phải số dòng thực ghi vào tệp. Dữ liệu đổi giữa lúc đếm và lúc ghi thì hai số khác nhau, theo cả hai chiều; đường ghi còn bị chặn lần nữa ở trần số dòng.
3. **Xuất hỏng giữa chừng rồi xuất lại để lại hai dòng** — hành vi đúng, không phải lỗi cần gộp.

✅ CÓ THẬT (đọc mã 2026-11-22): `src/BE/Core/CoreAndSkill.Core.Application/Users/ExportUsersCommand.cs` khai `: ICommand<ExportFile>` nên `TransactionBehavior` bọc; khung chung `src/BE/Core/CoreAndSkill.Core.Application/Export/ExportExecutor.cs` lấy số từ `var rowCount = await countAsync(ct);`, gọi `auditTrail.Record(new AuditEntry(` trong lượt handler, rồi trả một `ExportFile` mà thân chỉ chạy ở `src/BE/Core/CoreAndSkill.Core.Web/Http/ExportFileResult.cs` (`await file.WriteToAsync(response.Body`) — tức sau commit. Lệnh xuất nào đi qua khung đều nhận ba câu này, miễn lệnh khai `ICommand<ExportFile>`.

**Xuất theo id** — bản cài người dùng có mã, bảng đầu tệp ([ADR-0154](../adr/0154-ngung-hoat-dong-la-khoa-do-quan-tri-xoa-nguoi-dung-la-xoa-mem-giu-ten-dang-nhap-mo-hang-loat-man-nguoi-dung.md) quyết định 10):

1. **Có dòng được chọn theo khoá** ⇒ FE gửi `ids`, tệp chứa đúng các bản ghi đó. **Không chọn dòng nào, hay đang ở chế độ *chọn tất cả N kết quả*** ⇒ không gửi `ids`, xuất theo bộ lọc như trên.
2. **Id không khớp bản ghi nào đọc được thì bị bỏ qua** — không có, đã xoá, hay thuộc đơn vị khác, cùng một cách xử lý. Tệp chứa các bản ghi còn lại, theo `sortBy`. Bản ghi có thể bị xoá giữa lúc chọn và lúc xuất, nên id không còn là chuyện bình thường, không phải lỗi; truy vấn chỉ đọc trong đơn vị hiện hành, nên bỏ qua không cho người gọi dò được bản ghi của đơn vị khác. Không id nào khớp ⇒ `CORE.EXPORT.NO_SELECTED_ROWS`.
3. **Dòng nhật ký** ghi danh sách `ids` đã gửi ở chỗ của bộ lọc, và `rowCount` là số bản ghi tìm thấy — tức số dòng ghi vào tệp, khác câu 2 của ba câu trên chỉ ở chỗ không có lần đếm riêng.
4. `CORE.EXPORT.TOO_MANY_ROWS` không chạm tới: tối đa 100 dòng.

**Tiêu đề cột và cách ghi giá trị là của tài nguyên.** Bảng cột xuất của tài nguyên khai, với mỗi khoá trên dây, tiêu đề ghi vào tệp và cách lấy giá trị; khung chung không dịch, không định dạng — `src/BE/Core/CoreAndSkill.Core.Application/Export/ExportDefinition.cs`, chuỗi `public sealed record ExportColumn<TItem>(`. Khoá `columns` luôn là khoá kỹ thuật. Xuất người dùng của Core ghi tiêu đề là khoá kỹ thuật và giá trị là mã — chữ hiển thị thuộc FE ([`../wiki-core/be/16-i18n-va-ma-loi.md`](../wiki-core/be/16-i18n-va-ma-loi.md) §1). Ngoại lệ người dùng đã chốt: module dự án của nhánh này ghi tiêu đề và giá trị bằng tiếng Việt — ghi nhận ở mục lục thư mục `du-an/`, card của từng tài nguyên khai tiêu đề và giá trị. Ngoại lệ chỉ của module đó: không đổi khuôn của card này. Chỗ đứng được phép của chữ tiếng Việt ấy trong mã module là hình dạng 9 của luật R8 — [`../quy-uoc/be-cqrs-handler.md`](../quy-uoc/be-cqrs-handler.md) §7.2; Core không dùng được hình dạng đó.

**Ô bắt đầu bằng ký tự công thức phải bị vô hiệu hoá** trước khi ghi vào tệp — bẫy đặc thù của tệp bảng tính, xem file cơ chế. Bộ ghi `.xlsx` làm việc này bằng cách ghi ô kiểu văn bản và không bao giờ ghi công thức. Cột lượng — tiền, số đếm — khai `TabularColumnFormat.Number` thì ô có giá trị là số thập phân chuẩn dạng invariant ghi kiểu số, cộng được trong bảng tính; giá trị khác vẫn là văn bản, và chỗ khai cột tự đưa chuỗi invariant ([ADR-0169](../adr/0169-tep-xlsx-xuat-co-cot-so-o-so-chi-khi-gia-tri-la-so-thap-phan-chuan-invariant-con-lai-van-ban-khong-bao-gio-ghi-cong-thuc.md)). Luật đủ và hiện trạng mã: file cơ chế §5.4.

**Xuất chạy nền chưa có ở v1.** Vì vậy giới hạn số dòng ở trên là bắt buộc, không phải tuỳ chọn: nó là thứ giữ cho một lần xuất không treo cả tiến trình. Giá trị và khoá cấu hình của giới hạn: [`../wiki-core/be/15-import-export.md`](../wiki-core/be/15-import-export.md) §5.3.

**Tệp xuất không lưu lại** — ghi thẳng ra luồng phản hồi ([`../wiki-core/be/15-import-export.md`](../wiki-core/be/15-import-export.md) §5.2); mất kết nối giữa chừng thì xuất lại.

---

## 2. Nhập — hai endpoint của một tài nguyên

**Status:** DRAFT — §2.1 và các phần đánh dấu *ADR-0158* có mã, test chưa chạy; tệp dòng lỗi theo dạng mới chưa có mã (bảng đầu tệp)
**Quyền:** cả hai endpoint đòi **hai** khoá: quyền nhập riêng `<khu>.<tài nguyên>.import` **và** mọi quyền mà endpoint tạo đơn lẻ của tài nguyên đòi vô điều kiện — nhập không bao giờ cho làm nhiều hơn tạo từng bản ghi ([ADR-0158](../adr/0158-nhap-tep-dung-chung-dinh-nghia-anh-xa-dong-sang-lenh-tao-co-san-them-tep-mau-va-kiem-truoc-khong-ghi-thuc-hien-van-chay-nen-chi-them-moi-hop-nhap-chung-nhan-nguon-qua-ham.md) quyết định 13). Quyền đòi theo dữ liệu của dòng kiểm ở từng dòng, thành lỗi của dòng

Hai bước: tải tệp mẫu (§2.1) → nhập (§2.2): lỗi cả tệp trả ngay ở request, rồi các dòng chạy ở một việc nền — dòng đúng được ghi, dòng lỗi về người dùng bằng **tệp dòng lỗi**. Không có bước kiểm trước, không có đường nhập đồng bộ (ADR-0158 quyết định 4).

**Cột nhập là đúng các trường của lệnh tạo** — tức form *Thêm* — của tài nguyên: khoá cột là tên trường trên dây; trường không nhận `null` là cột bắt buộc, nhận `null` là cột tuỳ chọn ([ADR-0158](../adr/0158-nhap-tep-dung-chung-dinh-nghia-anh-xa-dong-sang-lenh-tao-co-san-them-tep-mau-va-kiem-truoc-khong-ghi-thuc-hien-van-chay-nen-chi-them-moi-hop-nhap-chung-nhan-nguon-qua-ham.md) quyết định 1). Trường hệ thống — id, thời điểm tạo, người tạo, phiên bản — không bao giờ là cột. **Card của tài nguyên** có nhập khai: khoá tự nhiên, cột tra cứu nếu có (cột chở giá trị hiển thị, máy chủ đổi sang id), khoá quyền nhập; danh sách cột đọc từ request tạo của chính card đó, không chép lại.

**Phần trình bày** — `presentation`, JSON, mọi khoá đều tuỳ chọn. FE dựng từ khai báo trường và ngôn ngữ đang dùng; máy chủ không giữ chữ hiển thị nào:

```json
{
  "labels": { "code": "Mã học sinh", "gender": "Giới tính", "enrollmentDate": "Ngày nhập học" },
  "options": { "gender": { "male": "Nam", "female": "Nữ" }, "consent": { "true": "Có", "false": "Không" } },
  "dateFormat": "dd/MM/yyyy",
  "errorColumn": "Lỗi"
}
```

`labels`: khoá cột → nhãn. `options`: khoá cột `choice` hay `boolean` → mã → nhãn. `dateFormat`: một khuôn trong allowlist của Core — `dd/MM/yyyy`, `MM/dd/yyyy`, `dd.MM.yyyy`, `dd-MM-yyyy`. `errorColumn`: nhãn cột cuối của tệp dòng lỗi, vắng thì khoá `errors`. Khoá cột không có trong lệnh tạo, hai nhãn trùng nhau trong cùng một bảng, khuôn ngày ngoài allowlist: `CORE.VALIDATION.FAILED`, `fieldErrors["Presentation"]`.

**Luật đọc tệp:**

1. **Tiêu đề** khớp một cột khi bằng **khoá cột hoặc nhãn** trong `presentation.labels` — so không phân biệt hoa thường, sau khi cắt khoảng trắng; thứ tự cột tự do.
2. Thiếu cột bắt buộc, hay hai tiêu đề cùng chỉ một cột — cùng chữ, hay một khoá một nhãn của cùng cột: `CORE.IMPORT.COLUMNS_MISMATCH`, trả ngay ở request, **trước khi tạo việc** — không dòng nào được ghi.
3. Tiêu đề **không** chỉ cột nào — cột chỉ để xem, trường hệ thống, cột gõ sai — bị **bỏ qua**, nêu tên đúng chữ trong tệp ở `ignoredColumns` của kết quả việc; FE nêu tên trong thông báo kết quả. Giá trị của nó không đi đâu. Ngoại lệ: tiêu đề bằng `presentation.errorColumn` hay khoá `errors` — cột *Lỗi* của tệp dòng lỗi — bị bỏ qua **im lặng**, không vào `ignoredColumns`, để người dùng sửa tệp dòng lỗi rồi nhập lại chính nó.
4. **Giá trị** `choice`, `boolean` khớp khi bằng **mã hoặc nhãn** trong `presentation.options` — so như tiêu đề ở luật 1: không phân biệt hoa thường, ordinal bất biến văn hoá, sau khi cắt khoảng trắng hai đầu; `boolean` nhận thêm `true`, `false`. Mã của thuộc tính enum là tên giá trị viết camelCase — `Female` thành `female` ([`../adr/nhat-ky-quyet-dinh.md`](../adr/nhat-ky-quyet-dinh.md), dòng 2026-11-17 về mã `choice`). Ngày nhận ô kiểu ngày, chữ `yyyy-MM-dd`, chữ theo `presentation.dateFormat`; không đọc được thì lỗi của ô `CORE.VALIDATION.FORMAT`, `messageParams.Format`. Ô số ở cột chữ đọc thành chuỗi chữ số của nó — máy chủ không tự thêm số 0 đầu đã mất. Số dạng chữ đọc theo dấu thập phân `.`.
5. **Ô trống** của cột tuỳ chọn để trống trong lệnh tạo — handler điền giá trị mặc định như khi form gửi.
6. **Dòng trống hoàn toàn** — dòng rỗng, dòng CSV chỉ có dấu phân tách (`,,,`), hàng `.xlsx` mà mọi ô đều trống hay chỉ có khoảng trắng — bị bỏ qua, không tính vào `totalRows`, không vào tệp dòng lỗi.
7. **Định dạng** xác định theo **nội dung**: `.xlsx` — sheet đầu — hoặc CSV. Đuôi tệp và `Content-Type` client gửi không được tin. CSV: UTF-8 có hay không dấu hiệu đầu tệp, hay UTF-16 có dấu hiệu; byte không phải UTF-8 hợp lệ là `CORE.VALIDATION.FAILED` trên `File`; dấu phân tách tự dò từ dòng tiêu đề trong `,`, `;`, tab. Ô CSV bắt đầu bằng `'` theo sau là ký tự công thức thì bộ đọc gỡ dấu `'` — tập ký tự ở [`../wiki-core/be/15-import-export.md`](../wiki-core/be/15-import-export.md) §5.4.
8. Mỗi dòng ánh xạ sang **lệnh tạo đơn lẻ** của tài nguyên: cùng validator, cùng luật, cùng mã lỗi, cùng giá trị mặc định, cùng dòng nhật ký với tạo qua form.
9. **Dòng lỗi không chiếm khoá tự nhiên**: chỉ dòng đã ghi làm dòng sau cùng khoá thành dòng trùng.

---

### 2.1 `POST /api/v1/<khu>/<tài nguyên>/import/template`

**Status:** DRAFT — có mã, test chưa chạy (bảng đầu tệp)

Tệp mẫu, sinh từ danh sách cột của lệnh tạo — không tệp tĩnh chép tay. `POST` vì thân mang phần trình bày; không ghi gì, không nhật ký kiểm toán.

#### Request

JSON `{ "presentation": { … } }` — phần trình bày ở trên; thân rỗng hay `{}` thì tiêu đề là khoá cột. `X-XSRF-TOKEN` như mọi `POST`. FE tải tệp mẫu qua `HttpClient` thành blob, cùng một đường với tệp xuất ([`../quy-uoc/fe-api-client.md`](../quy-uoc/fe-api-client.md) §6.4).

#### Response 200

Thân là tệp `.xlsx`, ba header như §1 (`Content-Disposition: attachment`, `X-Content-Type-Options: nosniff`, `Cache-Control: no-store`). Một sheet, **đúng một dòng**: tiêu đề là nhãn đã gửi của từng cột, vắng nhãn thì khoá cột, theo thứ tự trường của lệnh tạo. Cột kiểu `text` định dạng văn bản, để mã có số 0 đầu hay số dài không bị bảng tính đổi. **Không dòng ví dụ** — dòng ví dụ quên xoá sẽ được nhập thành bản ghi thật.

Tên tệp: tiền tố tên tệp của tài nguyên — cùng tiền tố tệp xuất ở §1 — nối `-mau-nhap`, đuôi `.xlsx`, không ngày giờ.

#### Lỗi

`CORE.VALIDATION.FAILED` khi phần trình bày sai — `fieldErrors["Presentation"]`. Mã dùng chung — `type` và HTTP tra ở [`auth.md`](auth.md) §11: `CORE.AUTH.NOT_AUTHENTICATED`, `CORE.AUTH.CSRF_REJECTED`, `CORE.AUTH.ORIGIN_REJECTED`, `CORE.AUTH.FORBIDDEN` (thiếu một trong hai khoá quyền).

---

### 2.2 `POST /api/v1/<khu>/<tài nguyên>/import`

**Status:** DRAFT

Nhận một tệp, kiểm tiêu đề và trần số dòng **ngay trong request**, rồi xử lý theo dòng ở một việc chạy nền — không có đường đồng bộ. Mỗi dòng một transaction; dòng đúng được ghi, dòng lỗi vào tệp dòng lỗi.

#### Request

`multipart/form-data` với phần `file` và phần tuỳ chọn `presentation` — chuỗi JSON của phần trình bày.

#### Response 200

```json
{
  "success": true,
  "data": { "jobId": "0192f3c1-8a4e-7d21-9f10-2b7c5e0a1234" },
  "error": null,
  "traceId": "a3330d668e235ba9f40ef96936a1769b"
}
```

`jobId` là `{id}` của [`jobs.md`](jobs.md) §1. Trả 200, không 202 ([`../quy-uoc/be-cqrs-handler.md`](../quy-uoc/be-cqrs-handler.md) §10.3, ràng buộc 1). Có `jobId` nghĩa là tệp đã qua mọi phép kiểm cả tệp — lỗi cả tệp không bao giờ đi vào việc.

#### Kết quả việc nhập

Là `result` của [`jobs.md`](jobs.md) §1 khi việc `succeeded`:

```json
{
  "totalRows": 120,
  "succeeded": 118,
  "failedCount": 2,
  "ignoredColumns": ["Khối"]
}
```

| Field | Nghĩa |
| --- | --- |
| `totalRows` | Số dòng dữ liệu của tệp, không tính dòng tiêu đề và dòng trống |
| `succeeded` | Số dòng đã ghi |
| `failedCount` | Số dòng không ghi — lỗi dữ liệu, lỗi luật, dòng trùng khoá |
| `ignoredColumns` | Tiêu đề bị bỏ qua, đúng chữ trong tệp, theo thứ tự cột — luật đọc 3. Mảng rỗng khi không có |

**Nhập một phần vẫn là `succeeded`.** Dòng lỗi không ở `error` của việc — việc chỉ `failed` khi tệp không đọc trọn được. Có dòng lỗi thì việc mang `resultFileId` — **tệp dòng lỗi**, chỉ người khởi tạo tải được qua [`files.md`](files.md) §2. Kết quả không nhúng danh sách dòng lỗi: tệp là chỗ duy nhất có chúng.

#### Tệp dòng lỗi

| Khoản | Luật |
| --- | --- |
| Định dạng | Luôn `.xlsx`, bất kể tệp nhập là CSV hay bảng tính |
| Tên | Tiền tố tên tệp của tài nguyên — cùng tiền tố ở §1 — nối `-dong-loi-` và thời điểm tạo theo khuôn tên tệp xuất, ví dụ `hoc-sinh-dong-loi-20261117T083000Z.xlsx` |
| Cột | Đúng các cột của tệp mẫu §2.1, cùng thứ tự, tiêu đề là nhãn trong phần trình bày đã gửi lúc nhập; cuối cùng là cột tiêu đề `presentation.errorColumn`, vắng thì `errors`. Không cột số dòng |
| Dòng | **Mọi** dòng lỗi — cả dòng trùng —, theo thứ tự tệp gốc, không cắt. Giá trị là chuỗi gốc người dùng đã gửi |
| Cột lỗi | **Mọi** lỗi của dòng mà bước ánh xạ và validator của lệnh tạo thấy, mỗi lỗi *nhãn cột: câu*, nối bằng `; `. Luật của handler dừng ở lỗi đầu. Câu dựng từ khuôn thông điệp của mã lỗi ở máy chủ |
| Công thức | Như tệp xuất — [`../wiki-core/be/15-import-export.md`](../wiki-core/be/15-import-export.md) §5.4: tệp dòng lỗi không có cột `Number`, nên mọi ô kiểu văn bản, giá trị không đổi; cột kiểu `text` định dạng văn bản như tệp mẫu |
| Nhập lại | Người dùng sửa ngay trên tệp này rồi nhập lại: cột lỗi bị bỏ qua im lặng — luật đọc 3 —; dòng đã vào trước đó không bị nhân đôi nhờ khoá tự nhiên |

Theo ADR-0158 quyết định 43 — **có mã, test đã viết nhưng chưa chạy** (bảng đầu tệp). Ca kiểm, ví dụ: `src/BE/Tests/CoreAndSkill.Core.UnitTests/Import/ImportJobExecutorTests.cs`, chuỗi `Execute_AValidationFailureOfTheCommand_ListsEveryErrorOfTheRow_LabelledByTheColumnThatFeedsTheProperty` và chuỗi `Execute_TheFailureFile_KeepsTheOriginalValues_InFileOrder_WithoutARowNumberColumn`; `src/BE/Tests/CoreAndSkill.Core.IntegrationTests/Import/ImportJobDatabaseTests.cs`, chuỗi `TheFailureFile_NeutralisesFormulaCharacters_EveryCellIsText_AndTheOriginalValueIsKept` và chuỗi `ImportingTheFailureFileAgain_IgnoresTheErrorColumnSilently_AndDoesNotDuplicateData`.
#### Lỗi

Mọi lỗi dưới đây trả ở request, trước khi tạo việc — không việc, không tệp tạm, không dòng nhật ký.

| `code` | `type` | HTTP | Khi nào |
| --- | --- | ---: | --- |
| `CORE.IMPORT.COLUMNS_MISMATCH` | `Validation` | 400 | Thiếu cột bắt buộc, hay hai tiêu đề cùng chỉ một cột — luật đọc 2. `messageParams`: `MissingColumns` — khoá cột nối bằng dấu phẩy —, `DuplicateColumns` — tiêu đề đúng chữ trong tệp nối bằng dấu phẩy —; khoá vắng khi rỗng. Cột lạ **không** là lỗi — luật đọc 3 |
| `CORE.IMPORT.TOO_MANY_ROWS` | `BusinessRule` | 422 | Vượt trần `Core:Import:MaxRows` — đếm **trước** khi tạo việc; `messageParams` khoá `RowCount`, `MaxRows`; giá trị ở [`../wiki-core/be/15-import-export.md`](../wiki-core/be/15-import-export.md) §6 |
| `CORE.FILE.TOO_LARGE` | `Validation` | 400 | Vượt `Core:File:MaxUploadMb` — cùng nghĩa, cùng `messageParams.MaxBytes` với [`files.md`](files.md) §1 |

`CORE.IMPORT.DUPLICATE_ROW` **không phải lỗi của request**: nó là lý do của một dòng trùng khoá trong tệp dòng lỗi.

**Mã dùng chung** — `type` và HTTP tra ở [`auth.md`](auth.md) §11:

| `code` | Khi nào |
| --- | --- |
| `CORE.VALIDATION.FAILED` | Thiếu tệp, tệp rỗng, sai định dạng — gồm tệp nén không phải bảng tính, vượt giới hạn giải nén, CSV có byte không phải UTF-8: `fieldErrors["File"]`. Phần trình bày sai: `fieldErrors["Presentation"]` |
| `CORE.AUTH.NOT_AUTHENTICATED` | Chưa đăng nhập |
| `CORE.AUTH.CSRF_REJECTED` | Thiếu hoặc sai `X-XSRF-TOKEN` |
| `CORE.AUTH.ORIGIN_REJECTED` | Header `Origin` ngoài allowlist |
| `CORE.AUTH.FORBIDDEN` | Thiếu một trong hai khoá quyền |

#### Ghi chú

**Một dòng lỗi không được kéo theo dòng sau.** Sau mỗi dòng phải huỷ thay đổi đang theo dõi, nếu không thì dòng kế tiếp mang theo trạng thái bẩn của dòng trước — [`../wiki-core/be/15-import-export.md`](../wiki-core/be/15-import-export.md) §4.2.

**Chỉ thêm mới. Chống trùng theo khoá tự nhiên do định nghĩa khai** cho từng luồng nhập: dòng trùng **bị bỏ qua**, không ghi đè, và vào tệp dòng lỗi với lý do `CORE.IMPORT.DUPLICATE_ROW` — nhập lại cùng một tệp không nhân đôi dữ liệu. Khoá tự nhiên là phần **bắt buộc** của định nghĩa một luồng nhập.

**Nhật ký kiểm toán:** một dòng `<khu>.<tài nguyên>.import` trong transaction tạo việc — loại nhập, số dòng, cỡ tệp, `jobId`; không tên tệp, không nội dung. Mỗi dòng được nhập ghi dòng nhật ký của chính lệnh tạo, người thực hiện là người khởi tạo việc. Có mã, test chưa chạy: `src/BE/Core/CoreAndSkill.Core.Application/Import/StartImportCommandHandler.cs`, chuỗi `auditTrail.Record(new AuditEntry(`.

**Đầu vào của việc nhập là JSON** — khoá tệp tạm cùng phần trình bày đã gửi lúc khởi tạo —, đi theo dòng outbox: `ImportJobInput.cs` ở cùng thư mục, chuỗi `internal sealed record ImportJobInput(string File, ImportPresentation? Presentation)`. Việc `queued` tạo trước đổi này mang đầu vào là khoá trơn, chạy sẽ hỏng với `CORE.IMPORT.SOURCE_UNREADABLE` — mục *Dự án phải làm gì* ở `CHANGELOG.md`.

**Tệp gốc giữ tới khi việc kết thúc**; khoá cấu hình trần số dòng và số việc chạy đồng thời: [`../wiki-core/be/15-import-export.md`](../wiki-core/be/15-import-export.md) §6.
