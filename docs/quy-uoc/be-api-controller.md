---
kind: luat
scope: core
verified: chua-doi-chieu
---

# Quy ước Backend — Controller, envelope, `Result` → HTTP, bảo mật đường vào

> 🚧 **ĐÃ CHỐT — ĐANG THI CÔNG** (đối chiếu 2026-09-20). Đối chiếu diễn ra theo **từng mục** —
> mục nào bảng dưới không nhắc tới thì vẫn là khuôn chưa được so với code.
>
> | Có thật hôm nay | Sẽ thành |
> | --- | --- |
> | ✅ **Hình dạng envelope ở §2.1 khớp code** — `src/BE/Core/CoreAndSkill.Core.Web/Http/ApiEnvelope.cs`, dòng khai `record ApiEnvelope<T>`, cho `ApiEnvelope<T>`, `ApiError`, `ApiFieldError` đúng từng field (đối chiếu 2026-09-20) | — |
> | ✅ **Bảng ánh xạ `ErrorType` → HTTP khớp code** — `src/BE/Core/CoreAndSkill.Core.Web/Http/ResultToHttpMapper.cs`, hàm `ToStatusCode(ErrorType type)`, liệt kê đúng bảy nhánh, không nhánh mặc định (đối chiếu 2026-09-20) | — |
> | ✅ **Cả năm lối của §3 khớp code** — `ApiControllerBase.cs` có hai overload `HandleResult`, `HandleCreated<T>(Result<T> result, string location)`, `HandleExport(Result<ExportFile> result)` ([ADR-0064](../adr/0064-nhanh-tra-tep-di-qua-apicontrollerbase.md)) và `HandleFile(Result<FileDownload> result)` ([ADR-0068](../adr/0068-nhanh-tai-tep-di-qua-handlefile.md)); `UsersController.cs` action `Export` gọi `=> HandleExport(await mediator.Send(command, ct))`, `FilesController.cs` action `Download` gọi `=> HandleFile(await mediator.Send(new GetFileQuery(id), ct));` — không action nào tự dựng `ExportFileResult` (đối chiếu 2026-09-23) | — |
> | ✅ **Câu *"controller không tự dựng `IActionResult` nào"* ở bảng §3 nay mô tả CODE, không còn mô tả luật-chưa-khớp** — hai dòng `Response.Headers.XContentTypeOptions` và `Response.Headers.CacheControl` đã rời `FilesController.cs`; ba header của một phản hồi tệp chỉ còn ở `src/BE/Core/CoreAndSkill.Core.Web/Http/ExportFileResult.cs`, khai `internal sealed class ExportFileResult`, và nhánh tải tệp tới đó qua `FileDownloadResponse.For`. Cổng: ArchTest `EveryControllerAction_PutsItsStatusCode_ThroughApiControllerBase` (`src/BE/Tests/CoreAndSkill.ArchTests/ControllerResultPathTests.cs`), tập ngoại lệ có tên **rỗng** (đối chiếu 2026-09-23) | — |
> | ✅ **Ngoại lệ có tên của §7.2 khớp code** — `RequireAntiforgeryAttribute.cs`; bước 1 của `AntiforgeryValidationMiddleware.cs` mang `GetMetadata<RequireAntiforgeryAttribute>() is null`; `UsersController.cs` action `Export` mang `[RequireAntiforgery]`; `.WithExposedHeaders("Retry-After", "Content-Disposition")` ở `CoreWebServiceCollectionExtensions.cs`. `B4ExportEndpointTests.cs` 14/14 và `AntiforgeryMarkTests.cs` 9/9 xanh (đối chiếu 2026-09-23) | — |
> | ✅ **Catalog mã của hạ tầng HTTP ở §7.4 khớp code** — `src/BE/Core/CoreAndSkill.Core.Web/Security/SecurityErrors.cs`, chuỗi `Forbidden = CommonErrors.Forbidden` (đối chiếu 2026-09-26) | — |
> | ✅ **Tiền tố đường dẫn ở §8.1 khớp code** — `src/BE/Core/CoreAndSkill.Core.Web/Http/ApiRoutes.cs`: `public static class ApiRoutes` chỉ phơi `Root`, `V1`; mọi `[Route(` dưới `src/BE/Core` dùng `CoreRoutes.`; cổng `HandTypedApiPrefixTests.cs` (đối chiếu 2026-09-24) | — |
> | ✅ **Khoá cấu hình rate limit ở §6.1 khớp code** — neo ngay dưới khoá (đối chiếu 2026-10-06) | — |
> | ✅ **Bảng *dùng gì thay phép so tên* ở §4.5 khớp code** — neo ở cột *Có thật ở* (đối chiếu 2026-11-05) | — |
> | ✅ **Lượt 1 của OpenAPI ở §8.2 và ngoại lệ tiền tố thứ hai ở §8.1 khớp code** — neo ở §8.2 (đối chiếu 2026-10-06) | Luật R11 — khai `[ProducesResponseType]` theo từng nhóm controller, ArchTest ở lượt khai cuối ([ADR-0118](../adr/0118-openapi-sinh-bang-goi-cua-aspnetcore-xem-thu-bang-scalar-chi-o-development-ide-mo-trang-scalar-bo-cong-http.md) quyết định 4) |
> | ✅ **Quy tắc origin chung ở §7.3 và lớp 1 ở §7.2 khớp code** ([ADR-0129](../adr/0129-development-nhan-moi-cong-https-localhost-mot-ham-origin-chung-cho-cors-va-lop-1-go-kiem-cong-prestart.md)) — hàm chung: `src/BE/Core/CoreAndSkill.Core.Web/Security/OriginAllowlist.cs`, chuỗi `public static bool IsAllowed(string? origin, IEnumerable<string>? allowedOrigins, bool isDevelopment)`; CORS: `src/BE/Core/CoreAndSkill.Core.Web/DependencyInjection/CoreWebServiceCollectionExtensions.cs`, chuỗi `.SetIsOriginAllowed(originAllowlist.IsAllowed)`, không còn lời gọi `.WithOrigins(`; lớp 1: `src/BE/Core/CoreAndSkill.Core.Web/Security/AntiforgeryValidationMiddleware.cs`, chuỗi `!originAllowlist.IsAllowed(origin)`. Test: `OriginAllowlistTests.cs`, `OriginAllowlistHostTests.cs` dưới `src/BE/Tests/CoreAndSkill.Core.IntegrationTests/Security/` xanh (đối chiếu 2026-11-09) | — |
> | ✅ **Hai đường của bộ đọc thân ở §2.4 khớp code** (đọc mã 2026-11-11) — thân không giải mã được: `src/BE/Core/CoreAndSkill.Core.Web/ExceptionHandling/CoreExceptionHandler.cs`, chuỗi `exception is DecoderFallbackException && httpContext.Request.HasJsonContentType()`; media type, `charset` không hỗ trợ: `src/BE/Core/CoreAndSkill.Core.Web/DependencyInjection/CoreWebServiceCollectionExtensions.cs`, chuỗi `GetType().Name == "UnsupportedContentTypeFilter"`. Test ghim 400 `CORE.VALIDATION.FAILED`, `fieldErrors` rỗng: `src/BE/Tests/CoreAndSkill.Core.IntegrationTests/Web/ModelBindingEndpointTests.cs`, chuỗi `CreateRole_AnUndecodableUtf16Body_IsA400Envelope_WithNoFieldErrors_NeverA500` và `CreateRole_AnUnsupportedMediaTypeOrCharset_IsA400Envelope_NotA415FrameworkProblem`; phía chế độ xem: `ListViewsRawBodyEndpointTests.cs` dưới `ListViews/`. Ba lớp test xanh — kiến trúc sư chạy 2026-11-11, lọc theo tên lớp, cả `B4FilesEndpointTests` | — |
> | Các mục còn lại chưa ai mở code ra so, nên `verified:` giữ `chua-doi-chieu` | Từng mục lật riêng lẻ khi có người đối chiếu |
>
> Đây là file chủ của mọi mốc `— định nghĩa gốc` bên dưới ([`../OWNERSHIP.md`](../OWNERSHIP.md) §3). File khác
> chỉ được trỏ tới đây.
>
> 📖 Lý do, bẫy, ví dụ mở rộng của từng mục — cùng số §: [`be-api-controller.md`](../wiki-core/be/ly-do/be-api-controller.md).

---

## 1. Ánh xạ `Result` → HTTP — đúng MỘT chỗ, KHÔNG reflection

### 1.1 Bảng ánh xạ ErrorType → HTTP — định nghĩa gốc

| `ErrorType` | HTTP | Dùng khi |
| --- | ---: | --- |
| `Validation` | 400 | Sai định dạng/ràng buộc tính được từ payload — luôn kèm `fieldErrors` |
| `Unauthorized` | 401 | Chưa đăng nhập, hoặc phiên đã hết hạn/bị thu hồi. **Chỉ hạ tầng được phát** — không handler, không Domain (luật R9, [`../adr/0027-errortype-unauthorized.md`](../adr/0027-errortype-unauthorized.md)) |
| `Forbidden` | 403 | Đã đăng nhập nhưng thiếu quyền |
| `NotFound` | 404 | Resource **chính của route** không tồn tại (kể cả đã soft delete) |
| `Conflict` | 409 | Trùng giá trị unique, hoặc xung đột concurrency |
| `BusinessRule` | 422 | Vi phạm quy tắc nghiệp vụ; tham chiếu **trong payload** không hợp lệ |
| `Unexpected` | 500 | `CORE.SYSTEM.UNEXPECTED` — bug/hạ tầng, không lộ chi tiết ra response. **Chỉ `IExceptionHandler` phát** (§2.4) — không handler, không Domain |

`403` không được gộp về `422`.

### 1.2 Hiện thực — switch expression, không reflection

`ResultToHttpMapper.ToStatusCode(ErrorType)` (`Core.Web/Http/`, `public static`) là một **switch expression** trả đúng bảng §1.1, không hơn — khối đầy đủ: ly-do §1.2.

**Không có nhánh `_`** — thiếu nhánh phải là **lỗi biên dịch**: cảnh báo CS8509 + `TreatWarningsAsErrors` (luật T4).

**Tắt riêng CS8524** — cảnh báo cho giá trị enum **không tên** — bằng `NoWarn` ở `Directory.Build.props`, cùng
chỗ với `TreatWarningsAsErrors`.

Luật `EveryErrorType_MapsTo_AValidHttpStatus` ([`../RULES.md`](../RULES.md) §5) canh: mọi giá trị của
`ErrorType` phải ánh xạ sang một status hợp lệ, tại **đúng một chỗ**.

> 📖 Lý do, bẫy, ví dụ mở rộng: [`be-api-controller.md`](../wiki-core/be/ly-do/be-api-controller.md) §1.2

### 1.3 ⚠️ Vì sao CẤM reflection ở cầu nối này

Luật `ResultToHttpMapper_MustNotUse_Reflection` ([`../RULES.md`](../RULES.md) §5) quét mã nguồn của cầu
nối này và cấm `System.Reflection`, `GetMethod`, `Invoke`, `MakeGenericType`, `Activator.CreateInstance`.

Né reflection phía Application: [`be-cqrs-handler.md`](be-cqrs-handler.md) §5.4.

> 📖 Lý do, bẫy, ví dụ mở rộng: [`be-api-controller.md`](../wiki-core/be/ly-do/be-api-controller.md) §1.3

---

## 2. Envelope trả về

### 2.1 Hình dạng envelope — định nghĩa gốc

Ba kiểu dưới đây là **nguồn duy nhất** của hình dạng envelope — card trong [`../contracts/`](../contracts/) và
tài liệu FE trỏ về đây, không chép lại khối JSON mẫu ([`../OWNERSHIP.md`](../OWNERSHIP.md) §2).

`ApiEnvelope` sống ở **`Core.Web`**, không ở `Core.Contracts` ([`../kien-truc-core-module.md`](../kien-truc-core-module.md) §2).

```csharp
// Core.Web/Http/ApiEnvelope.cs
public sealed record ApiEnvelope<T>(bool Success, T? Data, ApiError? Error, string TraceId);

public sealed record ApiError(
    string Code, string Type, string Message,
    IReadOnlyDictionary<string, string>? MessageParams,
    IReadOnlyDictionary<string, IReadOnlyList<ApiFieldError>>? FieldErrors);

public sealed record ApiFieldError(string Code, IReadOnlyDictionary<string, string>? MessageParams);
```

```csharp
// Core.Web/Http/Envelope.cs — chỗ DUY NHẤT dựng ApiEnvelope<T>
public static class Envelope
{
    public static ApiEnvelope<T> Success<T>(T? data, string traceId) => new(true, data, null, traceId);

    public static ApiEnvelope<object> Failure(Error error, string traceId) => new(false, null, ToApiError(error), traceId);

    // Message qua MessageTemplateRenderer.Render(template, params); Params / FieldErrors rỗng ⇒ null;
    // khoá fieldErrors so sánh Ordinal (§2.3)
    private static ApiError ToApiError(Error error) => ...;
}
```

Thành công:

```json
{ "success": true, "data": { "id": "0192f3c1-8a4e-7d21-9f10-2b7c5e0a1234", "userName": "an.nv" },
  "error": null, "traceId": "4bf92f3577b34da6a3ce929d0e0e4736" }
```

Ví dụ lỗi nghiệp vụ và lỗi validation: ly-do §2.1.

Mã trong `fieldErrors` lấy từ catalog validation dùng chung — [`be-cqrs-handler.md`](be-cqrs-handler.md) §7.1.

`traceId` theo **W3C Trace Context**: 32 ký tự hex, chính là `Activity.Current.TraceId` của request — lấy từ
header `traceparent` khi phía gọi đã gửi, tự sinh khi không. `TraceIdMiddleware` gán nó vào
`HttpContext.TraceIdentifier` ([`be-architecture.md`](be-architecture.md) §2.1).

> 📖 Lý do, bẫy, ví dụ mở rộng: [`be-api-controller.md`](../wiki-core/be/ly-do/be-api-controller.md) §2.1

### 2.2 Bốn luật về envelope

1. **Mọi response dưới `/api` đều mang envelope này** — trừ **đúng một** ngoại lệ có tên: nhánh
   **thành công** của endpoint trả tệp (tải tệp, xuất dữ liệu) là thân tệp thô kèm `Content-Disposition`;
   nhánh **lỗi** của chính endpoint đó vẫn là envelope. Endpoint ngoài `/api` (health check) nằm ngoài
   luật này từ đầu — §8.1, §8.3. Card nào trả tệp thì trỏ về đây, không tự khai lại ngoại lệ.
   🛑 Đây là ngoại lệ của **envelope**, không phải của §3: [ADR-0064](../adr/0064-nhanh-tra-tep-di-qua-apicontrollerbase.md)
   gỡ ngoại lệ ở §3 và không chạm câu này — qua `HandleExport` rồi thân vẫn là tệp thô. Đừng gỡ theo ADR-0064.
2. **`traceId` luôn có mặt**, kể cả khi thành công.
3. **`message` là dev-facing.** Client dựng câu hiển thị từ `code` + `messageParams`; BE không được coi
   `message` là hợp đồng — [`be-cqrs-handler.md`](be-cqrs-handler.md) §8.
4. **`error` là `null` khi thành công, `data` là `null` khi lỗi.** Không bao giờ cả hai cùng có giá trị.
   Envelope lỗi dựng tay vẫn phải mang `code` — luật R6 ([`../RULES.md`](../RULES.md) §5).

> 📖 Lý do, bẫy, ví dụ mở rộng: [`be-api-controller.md`](../wiki-core/be/ly-do/be-api-controller.md) §2.2

### 2.3 ⚠️ Casing — payload camelCase, khoá của `fieldErrors` PascalCase

Toàn bộ payload serialize theo `JsonNamingPolicy.CamelCase`, nhưng **khoá** của `fieldErrors` giữ
**PascalCase**, khớp đúng tên property C# của DTO (`Email`, `UserName`). Cơ chế: `DictionaryKeyPolicy` để
`null` và **cố ý không set**.

> **Đừng "sửa cho nhất quán"** — FE tra `fieldErrors['Email']` ([`fe-api-client.md`](fe-api-client.md)).

> 📖 Lý do, bẫy, ví dụ mở rộng: [`be-api-controller.md`](../wiki-core/be/ly-do/be-api-controller.md) §2.3

### 2.4 Các đường dựng envelope — danh sách đầy đủ

| Đường | Xử lý | Ở đâu |
| --- | --- | --- |
| `ApiControllerBase.HandleResult` | Mọi `Result` từ handler | `Core.Web` |
| `IExceptionHandler` của Core, nối bằng `UseExceptionHandler()` | `DbUpdateConcurrencyException` → 409 `CommonErrors.ConcurrencyConflict` — dịch ghi qua `DbContext`/`IUnitOfWork`, handler không bắt (§5.3 `be-cqrs-handler.md`); ghi qua `UserManager` đi đường khác (hàng dưới). `LoginAttemptLimitExceededException` → 429 `SecurityErrors.RateLimitExceeded` kèm `Retry-After`, §6.5. `BadHttpRequestException { StatusCode: 413 }`, hoặc `InvalidDataException` khi request là form → 400 `FileErrors.TooLarge` (thân vượt trần trong lúc đọc dở). `DecoderFallbackException` khi request mang thân JSON (`HasJsonContentType`) → 400 `CommonErrors.ValidationFailed`, không `fieldErrors`, log `Debug` — thân không giải mã được theo `charset` khai, ví dụ `charset=utf-16` mang surrogate lẻ hay số byte lẻ: bộ đọc thân MVC ném ở bước model binding, trước validator; cùng ngoại lệ ở chỗ khác vẫn 500. **Client huỷ** (`RequestAborted` đã huỷ, chuỗi `InnerException` chứa `OperationCanceledException`/`IOException`) → 499, không envelope, log `Debug` — luật R10. Exception còn lại → 500 `CommonErrors.Unexpected`, không lộ chi tiết | `Core.Web` |
| `IdentityConcurrency.DetectConflict` (ghi qua `UserManager`) | 409 `CommonErrors.ConcurrencyConflict` — **không** qua `IExceptionHandler`: `UserStore` tự bắt `DbUpdateConcurrencyException` bên trong, `DetectConflict` đọc mã `"ConcurrencyFailure"` rồi forward qua `Result` bình thường (`ApiControllerBase.HandleResult`, hàng đầu bảng) — [`06-concurrency-control.md`](../wiki-core/be/06-concurrency-control.md) §6.1 | `Core.Infrastructure` |
| `OnRedirectToLogin` của cookie scheme | 401 `SecurityErrors.NotAuthenticated` — chưa đăng nhập hoặc phiên hết hạn; mọi `ChallengeResult` đi qua đây | `Core.Web`, §7.4 |
| `OnRedirectToAccessDenied` của cookie scheme | 403 `SecurityErrors.Forbidden` — mọi `ForbidResult` đi qua đây | `Core.Web`, §7.4 |
| `AntiforgeryValidationMiddleware` | 403 `SecurityErrors.OriginRejected` — request ghi mang `Origin` ngoài allowlist; 403 `SecurityErrors.CsrfRejected` — thiếu hoặc sai `X-XSRF-TOKEN`. Chặn trước khi tới phân quyền | `Core.Web`, §7.2 |
| `ModelBindingProblemFactory` | Body không parse được, kiểu sai, thiếu tham số bắt buộc — lỗi xảy ra **trước** khi vào action. Cả media type hay `charset` mà bộ đọc thân không hỗ trợ (`text/plain`, `application/xml`, `charset=latin1`, `utf-32`, tên bịa): 400 `CORE.VALIDATION.FAILED`, không `fieldErrors`, **không** 415 — `AddControllers` gỡ `UnsupportedContentTypeFilter` của MVC, bộ lọc vốn trả 415 `application/problem+json` trước khi lỗi tới đây. Status 400 vì suy từ `type` theo §1.1. Tiền lệ envelope thay ProblemDetails của framework: `src/BE/Tests/CoreAndSkill.Core.IntegrationTests/Web/B4FilesEndpointTests.cs`, chuỗi `Upload_ABodyThatIsNotMultipart_Returns400_AsAnEnvelope_NotAFrameworkProblemDocument`. Trường **trong** body bị thiếu/rỗng không thuộc hàng này: đó là việc của validator (`CORE.VALIDATION.REQUIRED`) | `Core.Web` |
| `UploadSizeLimitAttribute` | 400 `FileErrors.TooLarge` — `Content-Length` khai vượt trần, chặn trước khi đọc thân | `Core.Web` |
| `OnRejected` của rate limiter | 429 `SecurityErrors.RateLimitExceeded` — request bị chặn **trước** khi tới action nào, nên không có `Result` để bọc | `Core.Web`, §6 |
| `PasswordChangeRequiredMiddleware` | 403 `SecurityErrors.PasswordChangeRequired` — chặn trước khi vào action, xem [`be-architecture.md`](be-architecture.md) §3.1. Đọc cờ từ claim `CoreClaimTypes.MustChangePassword` (§7.4), **không** truy DB; cờ trong cookie chỉ đổi khi cookie được cấp lại sau đổi mật khẩu | `Core.Web` |
| `EnvelopeMiddleware` | Response do **hạ tầng định tuyến** sinh — 404 `SecurityErrors.RouteNotFound`, 405 `SecurityErrors.RouteMethodNotAllowed`; chúng có thân rỗng nên không đi qua đường nào ở trên | `Core.Web` |

> **Bảng này là danh sách đầy đủ** ([`../../.claude/CLAUDE.md`](../../.claude/CLAUDE.md) §6). Luật R6
> ([`../RULES.md`](../RULES.md) §5) áp vào từng dòng; mọi `Error` khai ở một catalog — `SecurityErrors` (§7.4), `CommonErrors` ([`be-cqrs-handler.md`](be-cqrs-handler.md) §7.1), hoặc `FileErrors` cho hai nhánh trần dung lượng.

Ba ràng buộc của `EnvelopeMiddleware`:

1. **Chỉ bọc tiền tố `/api`** — allowlist, không blocklist.
2. **Không ghi đè response đã có thân.** Phép thử là `HasStarted || ContentLength.HasValue
   || ContentType is { Length: > 0 }` — giữ nguyên 404 mà handler **chủ động** trả (`CORE.USER.NOT_FOUND`).
3. **Không dùng `MapFallback`.**

Hai mã định tuyến `CORE.ROUTE.NOT_FOUND` và `CORE.ROUTE.METHOD_NOT_ALLOWED` cùng mang `type: "NotFound"`; với 405,
status **không** suy từ `type` — như 429 ở §6, hạ tầng đặt status, `EnvelopeMiddleware` chỉ ghi thân, không qua
`ResultToHttpMapper`. Ánh xạ mã → `type` → HTTP: [`../contracts/auth.md`](../contracts/auth.md) §11.

> 📖 Lý do, bẫy, ví dụ mở rộng: [`be-api-controller.md`](../wiki-core/be/ly-do/be-api-controller.md) §2.4

---

## 3. `ApiControllerBase`

`ApiControllerBase` (`Core.Web/Controllers/`, `abstract`, kế thừa `ControllerBase`) mang `[Authorize]` và **năm** lối đặt status dưới **bốn** tên: hai overload `HandleResult` (`Result<T>` và `Result` — nhánh rỗng trả `data: null`), `HandleCreated<T>(Result<T>, string location)`, `HandleExport(Result<ExportFile>)` ([ADR-0064](../adr/0064-nhanh-tra-tep-di-qua-apicontrollerbase.md)), `HandleFile(Result<FileDownload>)` ([ADR-0068](../adr/0068-nhanh-tai-tep-di-qua-handlefile.md)), cùng một `private Failure(Error)` gọi `ResultToHttpMapper.ToStatusCode`. Khối đầy đủ: ly-do §3.

| Trách nhiệm | Ghi chú |
| --- | --- |
| Mang `[Authorize]` — **fail-closed** | Endpoint công khai phải khai `[AllowAnonymous]` tường minh. Quên khai = bị chặn, không phải lộ ra. Mọi action khác khai **đúng một** mức phân quyền — §4.2 |
| Cung cấp `HandleResult`, `HandleCreated`, `HandleExport`, `HandleFile` | Bốn tên **duy nhất** controller đặt status code — controller không tự dựng `IActionResult` nào. `HandleCreated(result, location)` trả 201 kèm header `Location`; `HandleExport(result)` trả nhánh tệp **xuất** của §2.2 luật 1 và là lối **duy nhất** module dùng được (`ExportFileResult` giữ `internal` — ADR-0064); `HandleFile(result)` trả nhánh **tải tệp** và là chỗ duy nhất đặt `nosniff` cùng `no-store` cho nhánh đó, kể cả việc đóng luồng của `FileDownload` (ADR-0068). Hai lối tệp tách nhau bằng **kiểu tham số** — `ExportFile` ↔ `FileDownload` — nên gọi nhầm là lỗi biên dịch, không phải lỗi kỷ luật, và dấu hiệu `HandleExport` mà cổng S20 dò không đổi nghĩa. Nhánh lỗi của cả bốn đi chung `Failure`. Cổng canh câu này: ArchTest `EveryControllerAction_PutsItsStatusCode_ThroughApiControllerBase` (`src/BE/Tests/CoreAndSkill.ArchTests/ControllerResultPathTests.cs`), tập ngoại lệ có tên rỗng |
| Gắn `traceId` | Lấy từ `HttpContext.TraceIdentifier` — `TraceIdMiddleware` đã gán giá trị W3C `Activity.Current.TraceId` vào đó (§2.1). Không tự sinh |

**Không** khai `[ApiController]` và `[Route]` ở lớp cơ sở: chúng khai ở **từng** controller, không dùng token
`[controller]`. Phần tiền tố `api/v<N>/<khu>` của route — và của mọi chuỗi đường dẫn khác, như header
`Location` — ghép từ **hằng số dùng chung** của §8.1, không gõ tay; chỉ đoạn tài nguyên (`users`) viết tường minh.

Luật S3 ([`../RULES.md`](../RULES.md) §6).

### 3.1 Controller mẫu

Hình dạng: `[ApiController]` + `[Route(CoreRoutes.<Tài nguyên>)]` (hằng số §8.1, không gõ tay) trên lớp `sealed` kế thừa `ApiControllerBase`, nhận `ISender` qua primary constructor; mỗi action một attribute HTTP, một mức phân quyền (§4.2), thân là `HandleResult(await mediator.Send(…, ct))`. Khối mẫu đầy đủ: ly-do §3.1.

Ba luật cho mọi controller:

- **Không logic nghiệp vụ.** Chỉ `Send` rồi `HandleResult` — **trừ** action phát hoặc cấp lại cookie phiên (§7.4).
- **Không tự `try/catch`**, không `return StatusCode(500, ...)`.
- **Không inject repository hay `DbContext`.** Chỉ `ISender` — ngoại lệ có tên: action phát hoặc cấp lại
  cookie phiên inject thêm `ISessionPrincipalFactory` và `TimeProvider` (§7.4).

> 📖 Lý do, bẫy, ví dụ mở rộng: [`be-api-controller.md`](../wiki-core/be/ly-do/be-api-controller.md) §3.1

---

## 4. Phân quyền — permission, KHÔNG có hằng số role

### 4.1 Luật gốc

> **Trong `Core.*` không tồn tại một hằng số role nào.** Role là **dữ liệu** trong DB.
> Phân quyền kiểm bằng **permission**, không bằng tên role.

Luật `Core_MustNotDeclare_RoleConstants` và `Authorization_MustCheck_Permission_NotRoleName`
([`../RULES.md`](../RULES.md) §6) canh hai vế.

> 📖 Lý do, bẫy, ví dụ mở rộng: [`be-api-controller.md`](../wiki-core/be/ly-do/be-api-controller.md) §4.1

### 4.2 Ba mức phân quyền của endpoint — mỗi action đúng MỘT mức

`[Authorize]` ở lớp cơ sở chỉ đòi **đã đăng nhập**, nên mỗi action không `[AllowAnonymous]` khai **đúng một**
trong ba mức (luật S11 ở [`../RULES.md`](../RULES.md),
[ADR-0024](../adr/0024-ba-muc-khai-bao-phan-quyen-endpoint.md)):

| Attribute | Dùng cho | Kiểm gì |
| --- | --- | --- |
| `[RequirePermission("<code>")]` | Endpoint nghiệp vụ của đơn vị | Khoá quyền qua `IPermissionChecker` — ma trận vai trò, hoặc cờ `has_permission_bypass` (§4.3) |
| `[RequireSystemOperator]` | Endpoint chỉ tài khoản vận hành được gọi — [`../adr/0017-khu-quan-tri-he-thong.md`](../adr/0017-khu-quan-tri-he-thong.md). 🚧 Sau [ADR-0159](../adr/0159-quyen-theo-man-hinh-va-thao-tac-tren-danh-muc-co-san-trang-chi-tiet-vai-tro-thay-ma-tran-form-nguoi-dung-mang-vai-tro-van-hanh-toan-quyen-moi-don-vi.md): chỉ còn vào, ra chế độ làm việc trong đơn vị ([`../contracts/tenants.md`](../contracts/tenants.md) §7); khu Đơn vị chuyển sang `[RequirePermission]` với khoá đặc quyền `core.tenant.manage` — chỉ tài khoản vận hành có khoá đó, nên menu, tuyến, endpoint gác chung một cơ chế | Cờ `is_system_operator` của tài khoản. **Không** đi qua ma trận quyền |
| `[AuthenticatedOnly("<lý do>")]` | Endpoint **của bản thân**: hồ sơ, đổi mật khẩu, `me`, đăng xuất. Ngoại lệ có tên, chỉ trên nhánh dự án `projects/trung-tam-day-them/dev`: `GET /api/v1/trung-tam/reports/overview` ([ADR-0175](../adr/0175-nhanh-du-an-tong-quan-trang-chu-mo-cho-moi-nguoi-dung-don-vi-bang-authenticated-only-go-khoa-reports.md)). Ngoại lệ có tên, chỉ trên nhánh dự án `projects/manager-green/dev`: hai endpoint đọc đơn vị hành chính dưới `GET /api/v1/nong-nghiep/administrative-units/provinces` ([ADR-0178](../adr/0178-nhanh-du-an-don-vi-hanh-chinh-va-thu-vien-danh-muc-mau-la-tep-json-nhung-trong-module-api-chi-doc-don-vi-sao-chep-mang-library-key.md) quyết định 3); `GET /api/v1/nong-nghiep/home/overview`, `GET /api/v1/nong-nghiep/home/farmer`, `GET /api/v1/nong-nghiep/staff-options` — cổng thật ở handler ([ADR-0182](../adr/0182-nhanh-du-an-trang-chu-nong-nghiep-va-o-chon-nguoi-phu-trach-mang-authenticated-only-quyen-that-kiem-o-handler-ba-ngoai-le-co-ten.md)) | Chỉ cần đã đăng nhập. Chuỗi lý do bắt buộc — người review đọc được ngay tại chỗ vì sao endpoint này không đòi quyền |

S11 bắt cả ca không khai mức nào lẫn ca khai hai mức — bằng ArchTest, lúc build.

**S11 đếm theo mức, không theo số attribute** (cùng ADR):

| Ca | S11 tính | Filter làm gì |
| --- | --- | --- |
| Nhiều `[RequirePermission]` trên cùng một action | **Một** mức | Đòi **tất cả** khoá — vòng lặp trong `RequirePermissionFilter` dưới đây |
| Mức khai ở cấp controller | Áp cho **mọi** action của controller; action không tự khai gì vẫn đạt | `EndpointMetadata` của action đã gồm attribute cấp controller |
| `[RequirePermission]` ở cả cấp controller lẫn cấp action | Cùng một mức — khoá hai cấp cộng dồn | Đòi tất cả khoá của cả hai cấp |
| Action khai mức **khác** mức cấp controller | **Vi phạm** | — Controller trộn nhiều mức thì khai mức ở từng action, không khai ở cấp controller |
| Action mang `[AllowAnonymous]` trong controller đã khai mức | **`[AllowAnonymous]` thắng** — S11 bỏ qua action này, chỉ sau khi kiểm nó có tên trong allowlist ẩn danh (§5) | Không kiểm gì — thấy `IAllowAnonymous` trong `EndpointMetadata` thì trả về ngay |

Ba attribute ở `Core.Web/Permissions/`, đều `AttributeTargets.Class | AttributeTargets.Method`: `RequirePermissionAttribute(string key)` — **`AllowMultiple = true`**, phơi `Key`; `RequireSystemOperatorAttribute` — không tham số; `AuthenticatedOnlyAttribute(string reason)` — phơi `Reason`. Khối khai đầy đủ: ly-do §4.2.

Seam `IPermissionChecker` (`Core.Application/Permissions/`) có **ba** phương thức, mỗi phương thức một vai: `HasPermissionAsync(userId, permissionKey, ct)` cho filter; `GetEffectivePermissionsAsync(userId, ct)` trả tập quyền hiệu lực (§4.3, có tính cờ bypass); `GetPermissionsForRolesAsync(roleIds, ct)` trả tập quyền **từng vai trò cấp** bằng một truy vấn theo tập, **không** qua cờ bypass — luật chống leo thang ([`../contracts/users.md`](../contracts/users.md) §2). Chữ ký đầy đủ: ly-do §4.2.

`RequirePermissionFilter` (`Core.Web/Filters/`, `internal sealed`, `IAsyncAuthorizationFilter`, nhận
`IPermissionChecker` + `ICurrentUser`) — bốn bước trong `OnAuthorizationAsync`, theo thứ tự:

1. `EndpointMetadata` có `IAllowAnonymous` ⇒ trả về ngay (bảng trên).
2. Gom `Key` của mọi `RequirePermissionAttribute` trong `EndpointMetadata`; rỗng ⇒ trả về (action mang mức khác).
3. `currentUser.UserId` rỗng ⇒ `ChallengeResult`.
4. Từng khoá: `HasPermissionAsync(userId, key, ct)` sai ⇒ `ForbidResult`.

Hai kết quả của filter **không tự dựng envelope** — `ChallengeResult` và `ForbidResult` đi qua hai cookie
event ở §7.4 (bảng §2.4). **Không** dùng `UnauthorizedResult`.

Filter của `[RequireSystemOperator]` cùng khuôn, đọc cờ từ claim `CoreClaimTypes.IsSystemOperator` (§7.4) — **không**
truy DB. `[AuthenticatedOnly]` không cần filter: `[Authorize]` của lớp cơ sở đã đòi đăng nhập.

> 📖 Lý do, bẫy, ví dụ mở rộng (gồm khối `RequirePermissionFilter` đầy đủ): [`be-api-controller.md`](../wiki-core/be/ly-do/be-api-controller.md) §4.2

### 4.3 Ma trận quyền theo resource

Permission key có khuôn `<tài nguyên>.<hành động>`, khai bằng hằng số **chuỗi** — không phải enum:

> 📖 **Danh mục khoá của Core — tập đầy đủ kèm ý nghĩa từng khoá: đọc
> [`../database/schema-core.md`](../database/schema-core.md) §5.2** (file chủ — [`../OWNERSHIP.md`](../OWNERSHIP.md) §2).
> Mục này chỉ nêu **cách khai** hằng số.

```csharp
// Core.Application/Permissions/CorePermissions.cs — TRÍCH, không phải danh mục đầy đủ
public static class CorePermissions
{
    public const string UserRead  = "core.user.read";
    public const string UserCreate = "core.user.create";
    // …
}
```

Mỗi hằng số ở đây phải khớp **đúng chuỗi** một dòng `core.permission.code`.

Ma trận sống trong DB, không trong code:

| Bảng | Nội dung |
| --- | --- |
| `core.app_role` | Vai trò — **dữ liệu**, tạo/sửa/xoá được từ màn quản trị |
| `core.permission` | Danh mục permission key — ghi bằng migration idempotent, đối chiếu hai chiều với hằng số; tiến trình ứng dụng chỉ đọc ([`be-architecture.md`](be-architecture.md) §1.1) |
| `core.role_permission` | Ma trận: vai trò nào có permission nào |

Tên bảng số **ít** ([`../database/schema-core.md`](../database/schema-core.md) §2.1). `IPermissionChecker` tra qua
ba bảng đó theo vai trò của người dùng.

> 🚧 **ĐÃ CHỐT — ĐANG THI CÔNG** ([ADR-0159](../adr/0159-quyen-theo-man-hinh-va-thao-tac-tren-danh-muc-co-san-trang-chi-tiet-vai-tro-thay-ma-tran-form-nguoi-dung-mang-vai-tro-van-hanh-toan-quyen-moi-don-vi.md) quyết định 4, 19). Sẽ thành: `IPermissionChecker` có **hai** nhánh bỏ qua ma trận — cờ bypass như dưới nhưng **trừ** khoá đặc quyền, và tài khoản vận hành: đang làm việc trong một đơn vị thì tập quyền hiệu lực là toàn danh mục, ngoài chế độ đó đúng khoá đặc quyền `core.tenant.manage`. Nhánh vai trò bỏ qua mọi khoá đặc quyền. Có thật hôm nay: đoạn dưới.

**Cờ `has_permission_bypass` là nhánh DUY NHẤT bỏ qua ma trận**
([ADR-0021](../adr/0021-hai-co-dac-quyen-la-hai-cot-loai-tru.md)):
`IPermissionChecker` đọc cờ ở đúng một chỗ trong hiện thực: tập quyền hiệu lực của tài khoản mang cờ là
toàn bộ danh mục hiện có, `HasPermissionAsync` trả lời từ chính tập đó. Cờ **không** gỡ bộ lọc đơn vị, và
Core vẫn không có vai trò "toàn quyền" nào (luật S1).

Phản hồi phiên lấy `permissions` từ `GetEffectivePermissionsAsync` — cùng tập filter kiểm, tính lúc trả lời;
handler phiên **không** đọc cờ ([`../contracts/auth.md`](../contracts/auth.md)). FE **không** có nhánh riêng
cho cờ: kiểm khoá như với mọi tài khoản.

> 📖 Lý do, bẫy, ví dụ mở rộng: [`be-api-controller.md`](../wiki-core/be/ly-do/be-api-controller.md) §4.3

### 4.4 Điều gì `RequirePermission` KHÔNG làm

Nó kiểm quyền ở mức **endpoint**, không ở mức **bản ghi**. Kiểm theo bản ghi thuộc về handler và trả
`ErrorType.Forbidden`.

> 📖 Lý do, bẫy, ví dụ mở rộng: [`be-api-controller.md`](../wiki-core/be/ly-do/be-api-controller.md) §4.4

### 4.5 Không quyết theo tên đăng nhập — dùng gì thay

Tên đăng nhập do người vận hành đặt; một phép so với nó là một vai trò ẩn, không ai cấp hay thu được
(luật S10 ở [`../RULES-BE.md`](../RULES-BE.md) §6 — ngoại lệ có tên ghi ở chính hàng đó). Mỗi câu hỏi
dưới đã có nguồn trong code:

| Cần biết | Dùng | Có thật ở |
| --- | --- | --- |
| Người gọi được làm thao tác X không | Khoá quyền: `[RequirePermission]` ở endpoint, `IPermissionChecker` trong handler (§4.2) | `src/BE/Core/CoreAndSkill.Core.Application/Permissions/IPermissionChecker.cs` — `Task<bool> HasPermissionAsync(Guid userId, string permissionKey` |
| Tài khoản có phải tài khoản vận hành hệ thống | Cờ `is_system_operator`: `[RequireSystemOperator]` ở endpoint, `UserSummaryDto.IsSystemOperator` trong Application | `src/BE/Core/CoreAndSkill.Core.Application/Identity/IUserLookupService.cs` — `bool IsSystemOperator,` |
| Tài khoản có mang cờ bỏ qua ma trận | `IUserLookupService.HasPermissionBypassAsync` (§4.3) | Cùng tệp — `Task<bool> HasPermissionBypassAsync(Guid userId` |
| Tài khoản có giữ vai trò hệ thống | Cờ `is_system` của vai trò: `IRoleQueryService.UserHoldsAnySystemRoleAsync` | `src/BE/Core/CoreAndSkill.Core.Application/Roles/IRoleQueryService.cs` — `UserHoldsAnySystemRoleAsync(Guid userId` |
| Đích có phải chính người gọi | So `Guid`: `ICurrentUser.UserId` với id đích | `src/BE/Core/CoreAndSkill.Core.Application/Users/UserPrivilegeGuard.cs` — `targetUserId == callerId` |
| Có người thực hiện không (job nền, bootstrap) | `ICurrentUser.UserName` là `null` — không so với `SystemActor.UserName` | `src/BE/Core/CoreAndSkill.Core.Infrastructure/Persistence/Interceptors/AuditInterceptor.cs` — `currentUser.UserName ?? SystemActor.UserName` |

✅ **CÓ THẬT** (đối chiếu 2026-11-05): mọi chuỗi ở cột *Có thật ở* tìm được trong tệp nêu. Mẫu đủ các vế:
`UserPrivilegeGuard.cs` — năm luật bảo vệ tài khoản quản trị, không vế nào đọc tên đăng nhập.

Câu hỏi bảng không có — ví dụ *hàng này có do hệ thống ghi không* — thì **không** so `created_by` với
`SystemActor.UserName`: chưa có cờ nào mang nghĩa đó, và thêm cờ là một quyết định —
[ADR-0090](../adr/0090-ten-dang-nhap-system-la-ten-danh-rieng-chan-o-duong-tao.md) mục *Dấu hiệu quyết
định này bắt đầu sai*.

---

## 5. `[AllowAnonymous]` — allowlist khai tường minh

`ApiControllerBase` mang `[Authorize]` (§3), nên mỗi `[AllowAnonymous]` phải nằm trong allowlist khai ở **đúng một chỗ**: `AnonymousEndpointAllowlist.Endpoints` (`Core.Web/Security/`, tập chuỗi `"<VERB> <đường dẫn>"`, so `Ordinal`). **Danh sách sống ở code, không chép vào tài liệu** ([`../../.claude/CLAUDE.md`](../../.claude/CLAUDE.md) §6) — đọc bằng `grep -n '"' src/BE/Core/CoreAndSkill.Core.Web/Security/AnonymousEndpointAllowlist.cs`; khuôn khai ở ly-do §5.

Luật `EveryAllowAnonymous_IsOn_TheAllowlist` ([`../RULES.md`](../RULES.md) §6) đối chiếu mọi
`[AllowAnonymous]` **trên action controller** trong solution với danh sách này. Thêm một dòng vào allowlist là
một thay đổi phải giải trình trong PR.

**Health check không nằm trong danh sách trên.** `/health/live` và `/health/ready` không phải action controller:
chúng ẩn danh qua `.AllowAnonymous()` gắn lúc map trong `UseCoreAsync()`
([`be-architecture.md`](be-architecture.md) §3.1), nên cổng S4 không quét tới. Endpoint nào mở ẩn danh bằng
đường map đó thì **không có cổng nào canh** — chỉ người review thấy.

`diagnostics/probe` **chỉ có ngoài Production**: ở Production tuyến không được đăng ký và trả 404 như tuyến
không tồn tại ([`../contracts/diagnostics.md`](../contracts/diagnostics.md) mục *Ghi chú*).

**`[AllowAnonymous]` trên một action thắng mức khai ở cấp controller** (bảng §4.2) và phải có tên trong danh
sách trên; ngoài danh sách thì đỏ ở cả S4 lẫn S11.

**Không có endpoint quên mật khẩu hay đặt lại mật khẩu bằng token ở v1** — quản trị đặt lại hộ
([ADR-0029](../adr/0029-dat-lai-mat-khau-ho-va-khoi-phuc-xuyen-don-vi.md)).
Thêm lại một trong hai là đảo một ADR, không phải thêm một dòng allowlist.

> 📖 Lý do, bẫy, ví dụ mở rộng: [`be-api-controller.md`](../wiki-core/be/ly-do/be-api-controller.md) §5

---

## 6. Rate limiting

### 6.1 Các hàng rào

| # | Hàng rào | Phân vùng theo | Kiểu cửa sổ | Chặn được gì |
| --- | --- | --- | --- | --- |
| 1 | Policy `login` | **IP** | `FixedWindow` | Brute-force từ một nguồn |
| 2 | Giới hạn nền, mọi request — kể cả request bị 401 hay 403 ở xác thực, chống giả mạo, buộc đổi mật khẩu, vì `UseRateLimiter` đứng trước ba lớp đó ([`be-architecture.md`](be-architecture.md) §3.1 ràng buộc 5) | **IP** | `SlidingWindow` | Vòng lặp retry hỏng ở FE, tab treo gọi API liên tục, máy quét dò endpoint |
| 3 | Trong handler đăng nhập — **không** ở `UseRateLimiter` | **`LoginPartitionKey`** (§6.5) | Cửa sổ trượt | Brute-force **phân tán** nhiều IP cùng nhắm một tài khoản |
| 4 | Policy `client-errors` | **IP** | `FixedWindow` | Một lỗi trong vòng lặp vẽ lại ở FE sinh hàng nghìn báo cáo mỗi phút — [`../contracts/client-errors.md`](../contracts/client-errors.md) |

**Khoá cấu hình rate limit — định nghĩa gốc.** Ngưỡng của hàng rào 1, 2, 4 là **giá trị mặc định**, bản cài ghi đè được
qua cấu hình dưới tiền tố `Core:RateLimit:` ([nhật ký quyết định](../adr/nhat-ky-quyet-dinh.md), 2026-10-06). Tên khoá,
miền giá trị và giá trị mặc định khai ở **một** chỗ — lớp `CoreRateLimitOptions`; tài liệu không chép lại. Tên khoá lá
trùng tên thuộc tính: nhóm `Login*` cho hàng rào 1, `Global*` cho hàng rào 2, `ClientErrors*` cho hàng rào 4; cửa sổ
tính bằng giây. Giá trị ngoài miền `[Range]` của thuộc tính ⇒ tiến trình không khởi động ([`be-architecture.md`](be-architecture.md) §4).
Ngưỡng được đọc một lần khi dựng bộ giới hạn — đổi khoá có hiệu lực từ lần khởi động sau. Hàng rào 3 không có khoá:
hạn mức của nó ở §6.5. Thêm khoá thì thêm thuộc tính vào lớp đó, không khai ở chỗ khác.

**Hàng rào 1 có trần** (người dùng chốt 2026-10-06, [nhật ký quyết định](../adr/nhat-ky-quyet-dinh.md)): `LoginPermitLimit`
không quá **100**, `LoginWindowSeconds` không dưới **60** — bản cài không nới quá 100 lần mỗi 60 giây, kể cả bằng cách rút
ngắn cửa sổ. Lý do: hàng rào 1 là hàng rào **duy nhất** chặn rải mật khẩu — một mật khẩu thử lần lượt trên nhiều tài khoản
từ một nguồn — vì hàng rào 3 đếm theo tài khoản, mà rải mật khẩu thử mỗi tài khoản rất ít lần, không chạm hạn mức đó. Trần khai bằng `[Range]` ở lớp
`CoreRateLimitOptions`, nên vượt trần là không khởi động. Nhóm `Global*`, `ClientErrors*` chưa có trần riêng.

✅ **CÓ THẬT** (đối chiếu 2026-10-06): `src/BE/Core/CoreAndSkill.Core.Application/Configuration/CoreRateLimitOptions.cs`,
chuỗi `SectionName = "Core:RateLimit"`; buộc và kiểm lúc khởi động ở
`src/BE/Core/CoreAndSkill.Core.Web/DependencyInjection/CoreOptionsServiceCollectionExtensions.cs`, chuỗi
`.Bind(configuration.GetSection(CoreRateLimitOptions.SectionName))`; ba hàng rào đọc khoá ở
`CoreWebServiceCollectionExtensions.cs` cùng thư mục, chuỗi `.Configure<IOptions<CoreRateLimitOptions>>(ConfigureRateLimiter)`.
Trần của hàng rào 1: cùng tệp, chuỗi `[Range(1, 100)]` trên `LoginPermitLimit` và `[Range(60, 3600)]` trên
`LoginWindowSeconds`. Ca ngoài miền của từng khoá, gồm `101` và `59`, cùng ca đúng biên `LoginRateLimit_AtTheBoundaries_StartsNormally`:
`src/BE/Tests/CoreAndSkill.Core.IntegrationTests/ConfigurationFailFastTests.cs`, chuỗi `Core:RateLimit:LoginPermitLimit`;
ngưỡng cấu hình được dùng thật: `Security/RateLimitPolicyWiringTests.cs` cùng project, chuỗi
`Login_ConfiguredPermitLimit_IsHonoured_ThirdAttemptReturns429`. Cả hai lớp xanh (`dotnet test`, 2026-10-06, không Docker).

> 📖 Lý do, bẫy, ví dụ mở rộng: [`be-api-controller.md`](../wiki-core/be/ly-do/be-api-controller.md) §6.1

### 6.2 ⚠️ Chọn đúng overload — bẫy đã dính thật

**Không dùng overload `AddFixedWindowLimiter("login", …)`** — dùng `AddPolicy` + `RateLimitPartition.GetFixedWindowLimiter` với `partitionKey` là địa chỉ kết nối; giới hạn nền là `GlobalLimiter` dựng bằng `PartitionedRateLimiter.Create` + `GetSlidingWindowLimiter`, cùng khoá phân vùng; `RejectionStatusCode` = 429. Mặc định đã chốt: `login` **5 lượt / 1 phút** mỗi IP; nền **200 lượt / 1 phút** mỗi IP, 6 đoạn — giá trị mặc định của khoá §6.1, bản cài ghi đè được; mặc định của `client-errors`: đọc ở lớp options. Khối đầy đủ, cạnh dạng sai: ly-do §6.2.

Hàng rào 3 không nằm trong `AddRateLimiter` — §6.5. Action đăng nhập gắn policy bằng `[EnableRateLimiting("login")]`.

> 📖 Lý do, bẫy, ví dụ mở rộng: [`be-api-controller.md`](../wiki-core/be/ly-do/be-api-controller.md) §6.2

### 6.3 Ràng buộc

1. **Phân vùng không đọc header nào do client gửi** — chỉ kết nối TCP thật. Proxy tin cậy khai **tường
   minh**; vị trí và quy tắc cấu hình: [`be-architecture.md`](be-architecture.md) §3.1, ràng buộc 4.
2. **Hai kiểu cửa sổ ở §6.1 là cố ý.** Đừng đổi cho "nhất quán".
3. **Không rate-limit health check** (`/health/live`, `/health/ready`). Endpoint phát token antiforgery
   cũng miễn.
4. **Đếm trong bộ nhớ của từng instance là hạn mức nhân lên.** v1 chạy một instance nên chấp nhận được;
   đây là **điều kiện bắt buộc phải giải trước khi mở instance thứ hai**.
5. **Thông điệp từ chối không tiết lộ ngưỡng.** Trả mã lỗi chung, không kèm con số.
6. **429 phải ra đúng envelope**, mang `SecurityErrors.RateLimitExceeded` (§7.4) và `messageParams.RetryAfterSeconds`
   bằng số giây của header `Retry-After` (`contracts/auth.md` §10) — luật B21 ([`../RULES.md`](../RULES.md) §5).

> 📖 Lý do, bẫy, ví dụ mở rộng: [`be-api-controller.md`](../wiki-core/be/ly-do/be-api-controller.md) §6.3

### 6.4 Con số là ước lượng, không phải số đo

Hạn mức trên là mặc định cho vài chục người dùng đồng thời; chỉnh qua khoá §6.1 theo số lần 429 trong log, cách đọc ở ly-do §6.4. Rate limit theo IP **không phải** phòng thủ DDoS — việc đó thuộc tầng mạng.

> 📖 Lý do, bẫy, ví dụ mở rộng: [`be-api-controller.md`](../wiki-core/be/ly-do/be-api-controller.md) §6.4

### 6.5 `LoginPartitionKey` — định nghĩa gốc

Hàng rào 3 (§6.1) kiểm **trong handler đăng nhập**, theo khoá `LoginPartitionKey`, **trước** khi kiểm mật
khẩu; thứ tự pipeline ở [`be-architecture.md`](be-architecture.md) §3.1 không đổi.

Khoá gồm **hai** phần, cả hai đã chuẩn hoá:

| Phần | Chuẩn hoá theo |
| --- | --- |
| Mã đơn vị | Đúng quy tắc tra đơn vị lúc đăng nhập — cột `code` ở [`../database/schema-core.md`](../database/schema-core.md) §1.3 |
| Tên đăng nhập | Đúng bộ chuẩn hoá Identity dùng cho `normalized_user_name` (`ILookupNormalizer`) |

Hai phần ghép sao cho hai cặp khác nhau **không bao giờ** cho cùng một khoá. Card đăng nhập trỏ về
đây, không khai lại ([`../contracts/auth.md`](../contracts/auth.md) §10).

Hạn mức mặc định: **10** lần trong cửa sổ trượt **5 phút** cho mỗi khoá — ước lượng theo §6.4; bộ đếm
trong bộ nhớ tiến trình nên ràng buộc 4 ở §6.3 áp nguyên.

**Vượt hạn mức — đường ra.** Handler đăng nhập gọi seam `ILoginAttemptLimiter`
([`be-architecture.md`](be-architecture.md) §1.1); `IExceptionHandler` của Core
bắt `LoginAttemptLimitExceededException` và trả **429 `CORE.RATE_LIMIT.EXCEEDED` kèm `Retry-After`** — cùng một
`Error` (`SecurityErrors.RateLimitExceeded`, §7.4) với hai hàng rào theo IP ở `OnRejected` (§2.4); status 429 đặt
trực tiếp, không qua `ResultToHttpMapper` ([`../contracts/auth.md`](../contracts/auth.md) §10).

```csharp
// Core.Application/Identity/ILoginAttemptLimiter.cs — seam; hiện thực ở Core.Infrastructure
public interface ILoginAttemptLimiter
{
    ValueTask EnsureAttemptAllowedAsync(string tenantCode, string userName, CancellationToken ct);
}

// Core.Application/Identity/ILoginAttemptLimiter.cs — lớp exception khai cùng tệp
public sealed class LoginAttemptLimitExceededException(TimeSpan retryAfter) : Exception
{
    public TimeSpan RetryAfter { get; } = retryAfter;
}
```

| Quyết định |
| --- |
| Đường ra là exception, không phải `Result` — `ResultToHttpMapper` không đưa `ErrorType` nào về 429 (§1.1), và `Result` không mang header |
| **Hiện thực** của seam ném, handler không ném (luật R1). Kiểu exception khai ở `Core.Application` để `Core.Web` bắt được mà không biết hiện thực |
| Seam nhận mã đơn vị và tên đăng nhập **thô**; khoá dựng trong hiện thực, ở `Core.Infrastructure` |
| `Retry-After` là số nguyên giây, làm tròn lên từ `RetryAfter` — lấy từ cửa sổ của bộ đếm, không hardcode |
| **`RetryAfter` ≥ 1 giây, kể cả khi cửa sổ trôi qua đúng lúc chặn** — tính ra ≤ 0 thì ném 1 giây (luật B24). ✅ CÓ THẬT (đối chiếu 2026-11-05) ở biên HTTP, chỗ mọi bản cài cùng đi qua: `src/BE/Core/CoreAndSkill.Core.Web/Http/RetryAfterSeconds.cs`, chuỗi `Math.Max(1, Math.Ceiling(retryAfter.TotalSeconds))` — `CoreExceptionHandler.cs` và `OnRejected` của rate limiter (`CoreWebServiceCollectionExtensions.cs`) cùng gọi `RetryAfterSeconds.Format(`, nên header và `messageParams.RetryAfterSeconds` luôn một số. Bản cài của Core giữ thêm sàn riêng (`LoginAttemptLimiter.cs`, chuỗi `retryAfter > TimeSpan.Zero ? retryAfter : TimeSpan.FromSeconds(1)`). Ca canh: `LoginPartitionLimitExceeded_RoundsRetryAfterUp_InBothHeaderAndMessageParams` (`src/BE/Tests/CoreAndSkill.Core.IntegrationTests/Security/LoginAttemptLimitRetryAfterRoundingTests.cs`), gồm ca 0 và ca âm |

> 📖 Lý do, bẫy, ví dụ mở rộng: [`be-api-controller.md`](../wiki-core/be/ly-do/be-api-controller.md) §6.5

---

## 7. CORS + Cookie `SameSite=Lax` + antiforgery hai lớp

### 7.1 Chuỗi ràng buộc — vì sao vẫn cần antiforgery khi đã có `SameSite`

FE và API ở **hai origin khác nhau nhưng cùng tên miền gốc**
([ADR-0015](../adr/0015-fe-va-api-khac-nguon.md)). Cookie phiên dùng
**`SameSite=Lax`**, **không** cần `SameSite=None`; vẫn cần hai lớp ở §7.2.

> 🛑 **Điều kiện của cả chuỗi: cùng tên miền gốc VÀ cùng scheme.**
> Lệch điều kiện này — khác scheme hay khác tên miền gốc — là cookie không đi hoặc thành bên thứ ba; đổi nó là một **ADR mới**. Hậu quả từng ca: ly-do §7.1.

> 📖 Lý do, bẫy, ví dụ mở rộng: [`be-api-controller.md`](../wiki-core/be/ly-do/be-api-controller.md) §7.1

### 7.2 Hai lớp

Cả hai lớp nằm trong **một** middleware, `AntiforgeryValidationMiddleware` (§2.4; vị trí: [`be-architecture.md`](be-architecture.md) §3.1; `Core.Web/Security/`, `internal sealed`, nhận `IAntiforgery` + `OriginAllowlist`, kiểu giữ quy tắc origin chung của §7.3).

| Lớp | Cơ chế | Từ chối bằng | Chặn gì |
| --- | --- | --- | --- |
| 1 | Request ghi có header `Origin` mà quy tắc origin chung (§7.3) không nhận — cùng hàm với CORS | 403 `CORE.AUTH.ORIGIN_REJECTED` | Request từ site lạ do trình duyệt phát sinh, vì trình duyệt luôn gắn `Origin` cho request cross-origin và **script không sửa được** header đó |
| 2 | Token antiforgery — mọi `POST`/`PUT`/`PATCH`/`DELETE`, cộng `GET` mang dấu ở bảng dưới, phải mang header `X-XSRF-TOKEN` khớp | 403 `CORE.AUTH.CSRF_REJECTED` | Ca lớp 1 bỏ lọt (request không có `Origin` — kể cả điều hướng cấp cao nhất xuyên site — hoặc allowlist bị cấu hình rộng) |

Hai lớp độc lập: request với `Origin` lạ nhưng token hợp lệ vẫn phải bị **403 `CORE.AUTH.ORIGIN_REJECTED`** — luật S30 ([`../RULES.md`](../RULES.md) §6). Cách FE xử lý từng mã: [`../contracts/auth.md`](../contracts/auth.md) §11.

**Phiên hết hạn ra 401, không ra 403** — bước 2 dưới đây cho đi tiếp để `UseAuthorization` trả 401 qua `OnRedirectToLogin`.

Thứ tự trong `InvokeAsync`:

1. `GET` / `HEAD` / `OPTIONS` / `TRACE` ⇒ `next` — **trừ** action mang dấu ngoại lệ ở bảng dưới (chỉ kiểm method ghi — bẫy thứ ba ở §7.5).
2. Endpoint có `IAuthorizeData`, không `IAllowAnonymous`, và `User` chưa xác thực ⇒ `next` (401 ở `UseAuthorization`).
3. Header `Origin` có mặt và quy tắc origin chung (§7.3) không nhận ⇒
   `SecurityEnvelopeWriter.WriteEnvelopeAsync(http, SecurityErrors.OriginRejected)` — lớp 1.
4. Token không hợp lệ ⇒ `WriteEnvelopeAsync(http, SecurityErrors.CsrfRejected)` — lớp 2. Kiểm bằng `ValidateRequestAsync` trong `try/catch`, **không** `IsRequestValidAsync`: hàm sau trả `true` cho mọi method an toàn (ly-do §7.2).
5. `next`.

Request ghi thiếu token tới đường dẫn **không có endpoint** ra 403 `CORE.AUTH.CSRF_REJECTED`, không 404 — có chủ đích.

`WriteEnvelopeAsync` (§7.4) dùng chung cho hai cookie event và middleware này — status lấy từ `ResultToHttpMapper`,
không gõ tay.

**Endpoint nào cần antiforgery:**

| Loại | Cần? |
| --- | --- |
| Mọi endpoint ghi (`POST`, `PUT`, `PATCH`, `DELETE`) | ✅ |
| Đăng nhập, đăng xuất | ✅ — vì sao: ly-do §7.2 |
| Endpoint đọc (`GET`) không tác dụng phụ | ❌ |
| `GET` **có tác dụng phụ** — hôm nay đúng một: endpoint xuất theo khuôn [`../contracts/exports.md`](../contracts/exports.md) §1, vì mỗi lần xuất ghi nhật ký kiểm toán | ✅ **ngoại lệ có tên** ([ADR-0062](../adr/0062-endpoint-xuat-kiem-token-chong-gia-mao-nhu-lenh-ghi.md), điều kiện vào hàng này ở đó): action mang `[RequireAntiforgery]` (`Core.Web/Security/`), bước 1 đọc **metadata của endpoint** rồi kiểm hai lớp như lệnh ghi. Thiếu dấu là lỗ hổng, không phải lựa chọn — luật S20 |

> 📖 Lý do, bẫy, ví dụ mở rộng (gồm khối `AntiforgeryValidationMiddleware` đầy đủ): [`be-api-controller.md`](../wiki-core/be/ly-do/be-api-controller.md) §7.2

### 7.3 CORS

Một policy `CorsPolicyNames.Default`: `SetIsOriginAllowed` + `AllowAnyHeader` + `AllowAnyMethod` + `AllowCredentials` + `WithExposedHeaders`, không `WithOrigins` — khối đầy đủ ở ly-do §7.3.

**Quy tắc origin chung — định nghĩa gốc.** Chữ *allowlist origin* ở mọi tệp khác nghĩa là quy tắc này. Khớp code — bảng đầu tệp. Một origin được nhận khi:

| Nhánh | Áp ở | Nhận origin |
| --- | --- | --- |
| (a) Danh sách | Mọi môi trường | Khớp một mục của `Core:Auth:AllowedOrigins`, so không phân biệt hoa thường |
| (b) Máy dev | Chỉ khi `IHostEnvironment.IsDevelopment()` | Đúng dạng header `Origin` (mục dưới), scheme `https`, host đúng chữ `localhost`, cổng bất kỳ |

- CORS — qua `SetIsOriginAllowed` — và lớp 1 (§7.2) gọi **một** hàm, `IsAllowed` của `OriginAllowlist` (`internal sealed`, `Core.Web/Security/`, singleton). Không chỗ nào khác đọc `AllowedOrigins` để quyết một origin; phép kiểm dạng mục lúc khởi động dùng định nghĩa *đúng dạng* của cùng kiểu đó.
- Nhánh (b) không nhận `http://localhost`, `127.0.0.1`, `[::1]`, `loopback`, `*.localhost`: hàm so `Host` với chữ `localhost`, không dùng `Uri.IsLoopback` — vì sao: ly-do §7.3.
- Cái giá của nhánh (b): ở Development, mọi trang `https://localhost:<cổng>` trên máy dev dùng được phiên dev — [ADR-0129](../adr/0129-development-nhan-moi-cong-https-localhost-mot-ham-origin-chung-cho-cors-va-lop-1-go-kiem-cong-prestart.md), mục *Tiêu cực*.

Danh sách của nhánh (a):

- Đọc qua `IOptions<CoreAuthOptions>` — fail-fast lúc khởi động ([`be-architecture.md`](be-architecture.md) §4), ở mọi môi trường kể cả Development.
- **Mỗi mục đúng dạng header `Origin` mà trình duyệt gửi**: `scheme://host` hoặc `scheme://host:cổng`, scheme `http`/`https`; không path, không `/` cuối, không query, không userinfo, không cổng mặc định của chính scheme (`https://host:443`) — trình duyệt không gửi cổng đó. Sai dạng ⇒ không khởi động, thông báo nêu `Core:Auth:AllowedOrigins` — vì sao: ly-do §7.3. ✅ CÓ THẬT (đối chiếu 2026-11-09): định nghĩa *đúng dạng* ở `src/BE/Core/CoreAndSkill.Core.Web/Security/OriginAllowlist.cs`, chuỗi `internal static bool IsWellFormedOrigin(`; phép kiểm lúc khởi động gọi nó ở `src/BE/Core/CoreAndSkill.Core.Web/DependencyInjection/CoreOptionsServiceCollectionExtensions.cs`, chuỗi `options.AllowedOrigins.All(OriginAllowlist.IsWellFormedOrigin)`; test `MalformedAllowedOrigin_PreventsStartup_AndNamesTheKey`, `WellFormedAllowedOrigins_StartNormally` ở `src/BE/Tests/CoreAndSkill.Core.IntegrationTests/ConfigurationFailFastTests.cs`.

Policy:

- `AllowCredentials()` là bắt buộc để cookie đi qua.
- Header phản hồi FE cần đọc phải nằm trong `WithExposedHeaders` — hai header: `Retry-After` của 429 (§6.5), `Content-Disposition` của endpoint trả tệp. Thiếu thì FE đọc ra `null`, không lỗi.
- **Không bao giờ** `AllowAnyOrigin()` một khi đã có auth thật.

> 🛑 **Không bao giờ dùng CORS thay cho phân quyền.** Không "sửa" lỗi CORS bằng cách phản hồi lại đúng
> `Origin` mà client gửi lên: `SetIsOriginAllowed` chỉ nhận hàm của quy tắc chung, không bao giờ một hàm luôn trả `true`.

> 📖 Lý do, bẫy, ví dụ mở rộng: [`be-api-controller.md`](../wiki-core/be/ly-do/be-api-controller.md) §7.3

### 7.4 Cookie phiên

Cookie scheme sống ở `Core.Web` (`CoreWebServiceCollectionExtensions`): `AddAuthentication` + `AddCookie` với `Cookie.Name` từ `CoreAuthOptions`, `HttpOnly = true`, `SameSite = Lax`, `SecurePolicy = Always`, `ExpireTimeSpan` từ `SessionMinutes`; ba `Events` — hai redirect ở bảng §2.4 và `OnValidatePrincipal` ở đoạn *Phép kiểm phiên ở mọi request* dưới. Khối đầy đủ: ly-do §7.4.

**Catalog mã của hạ tầng HTTP — định nghĩa gốc.** Mọi mã ở bảng §2.4 có mặt ở đây; mã handler cũng phát thì khai một lần ở `CommonErrors` và ở đây trỏ tới (R3). ✅ CÓ THẬT (đối chiếu 2026-09-26): `src/BE/Core/CoreAndSkill.Core.Web/Security/SecurityErrors.cs`, chuỗi `Forbidden = CommonErrors.Forbidden`.

```csharp
// Core.Web/Security/SecurityErrors.cs — mã mà hạ tầng HTTP phát (nơi phát: bảng §2.4); không trùng AuthErrors (mã CORE.AUTH.* của handler)
internal static class SecurityErrors
{
    public static readonly Error NotAuthenticated = new("CORE.AUTH.NOT_AUTHENTICATED", "Chưa đăng nhập hoặc phiên đã hết hạn.", ErrorType.Unauthorized);

    public static readonly Error Forbidden = CommonErrors.Forbidden;

    public static readonly Error OriginRejected = new("CORE.AUTH.ORIGIN_REJECTED", "Nguồn gọi không nằm trong danh sách được phép.", ErrorType.Forbidden);

    public static readonly Error CsrfRejected = new("CORE.AUTH.CSRF_REJECTED", "Thiếu hoặc sai token chống giả mạo.", ErrorType.Forbidden);

    public static readonly Error PasswordChangeRequired = new("CORE.AUTH.PASSWORD_CHANGE_REQUIRED", "Phải đổi mật khẩu trước khi tiếp tục.", ErrorType.Forbidden);

    // Ba mã dưới: status KHÔNG suy từ Type — đặt trực tiếp ở nơi phát (§2.4, §6.5), không qua WriteEnvelopeAsync
    public static readonly Error RateLimitExceeded = new("CORE.RATE_LIMIT.EXCEEDED", "Quá nhiều yêu cầu, thử lại sau.", ErrorType.BusinessRule);

    public static readonly Error RouteNotFound = new("CORE.ROUTE.NOT_FOUND", "Không có đường dẫn này.", ErrorType.NotFound);

    public static readonly Error RouteMethodNotAllowed = new("CORE.ROUTE.METHOD_NOT_ALLOWED", "Phương thức không được hỗ trợ ở đường dẫn này.", ErrorType.NotFound);
}
```

`SecurityEnvelopeWriter.WriteEnvelopeAsync(HttpContext, Error)` (`Core.Web/Security/`, `internal static`) là helper **duy nhất** ghi envelope lỗi từ hạ tầng: đặt status bằng `ResultToHttpMapper.ToStatusCode(error.Type)` rồi ghi `Envelope.Failure` kèm `TraceIdentifier` — khối ở ly-do §7.4.

**Seam dựng principal và kiểu của phiên — định nghĩa gốc.** File khác trỏ về đây, không chép chữ ký.

```csharp
// Core.Application/Auth/ — hiện thực factory ở Core.Infrastructure
public interface ISessionPrincipalFactory
{
    // Không truy vấn gì; issuedAt: đoạn "Controller đăng nhập" dưới
    ClaimsPrincipal Create(LoginOutcome outcome, DateTimeOffset issuedAt);
}

public static class CoreClaimTypes
{
    public const string UserId             = "core.user_id";
    public const string UserName           = "core.user_name";
    public const string TenantId           = "core.tenant_id";
    public const string SecurityStamp      = "core.security_stamp";
    public const string IssuedAt           = "core.issued_at";             // UTC
    public const string MustChangePassword = "core.must_change_password";
    public const string IsSystemOperator   = "core.is_system_operator";
}

// TenantId: dữ liệu nội bộ để factory dựng claim CoreClaimTypes.TenantId — không lộ ra response
// (SessionDto không có field này, luật M2)
public sealed record LoginOutcome(SessionDto Session, string SecurityStamp, Guid TenantId);

// Ý nghĩa từng trường: contracts/auth.md §3, §5
public sealed record SessionDto(
    Guid Id, string UserName, string? Email, string FullName,
    IReadOnlyList<string> Roles, IReadOnlyList<string> Permissions,
    bool MustChangePassword, bool IsSystemOperator, int SessionMinutes,
    string? PreferredLanguage, string TenantCode, string TenantName);
```

Controller đăng nhập gọi `principalFactory.Create(outcome, issuedAt)` rồi `HttpContext.SignInAsync` với `IsPersistent = false`; `issuedAt` là giờ hiện tại khi đăng nhập và là claim `CoreClaimTypes.IssuedAt` của principal cũ khi đổi mật khẩu. Khối `AuthController` mẫu: ly-do §7.4.

**Ranh giới Identity ↔ cookie** ([ADR-0026](../adr/0026-ranh-gioi-identity-va-cookie.md)):

| Ở `Core.Web` | Ở `Core.Infrastructure` |
| --- | --- |
| Cookie scheme, cookie events, `HttpContext.SignInAsync` / `SignOutAsync`. **Không** giữ `AppUser`, `UserManager`, `SignInManager<AppUser>` | `AddIdentityCore` (không phải `AddIdentity`), store, `UserManager`, chính sách mật khẩu, khoá tài khoản, kiểm security stamp theo `userId`, hiện thực `ISessionPrincipalFactory` |

**Đăng nhập — handler trả gì, controller làm gì.** `LoginCommandHandler` trả `Result<LoginOutcome>`
(`LoginCommand` cài `INoTransaction` — [`be-cqrs-handler.md`](be-cqrs-handler.md) §5.3). Thứ tự trong handler:
`ILoginAttemptLimiter` (§6.5) → `ITenantLookup.FindByCodeAsync` → mở phạm vi đơn vị →
`IIdentityService.CheckCredentialsAsync` trả `CredentialCheck` ([`be-entity-domain.md`](be-entity-domain.md) §7.1)
→ dựng `SessionDto` → `LoginOutcome(session, check.SecurityStamp, tenant.Id)`. `SessionDto` ghép từ các seam, không chạm
`AppUser`: `IUserLookupService.FindByIdAsync` (`UserSummaryDto`: danh tính, `IsSystemOperator`, `PreferredLanguage`),
`IUserLookupService.GetRoleNamesAsync` (`Roles`), `IPermissionChecker.GetEffectivePermissionsAsync` (`Permissions`),
`TenantSummary` đã tra ở bước trước (`TenantCode`, `TenantName`); `MustChangePassword` từ `CredentialCheck` — cùng lần
đọc với stamp; `SessionMinutes` từ `CoreAuthOptions`. Handler của `me` ghép cùng cách, chỉ khác `MustChangePassword`
lấy từ `UserSummaryDto`. Controller gọi `principalFactory.Create(outcome, now)` rồi `HttpContext.SignInAsync`, trả
`outcome.Session` trong envelope — **không** gọi lại query của `me` trong cùng request.

`ClaimsPrincipal` của phiên dựng **chỉ** qua `ISessionPrincipalFactory.Create`; tên loại claim khai
**một lần** ở `CoreClaimTypes`. **Permission không vào cookie** — kiểm mỗi request qua `IPermissionChecker` (§4.3).

**Phép kiểm phiên ở mọi request** (`OnValidatePrincipal`): mở phạm vi ngữ cảnh thực thi bằng `TenantId` từ
**claim của chính principal đang kiểm** (mục allowlist luật A12 ở [`be-architecture.md`](be-architecture.md) §1.1),
rồi kiểm **hai phép riêng, hai lần đọc, theo thứ tự này**:

| # | Seam | Kiểm gì | Không kiểm gì |
| --- | --- | --- | --- |
| 1 | `IIdentityService.IsSessionValidAsync(userId, securityStamp)` | Tài khoản còn tồn tại **và** security stamp khớp | Trạng thái đơn vị |
| 2 | `ITenantLookup.FindByIdAsync(tenantId)` | Đơn vị của claim còn tồn tại **và** `IsActive` | Stamp |

Phép nào hỏng ⇒ `RejectPrincipal` + `SignOutAsync`; qua cả hai ⇒ `ShouldRenew = true`. Trước hai phép này,
`OnValidatePrincipal` đã từ chối principal thiếu claim hoặc quá trần tuyệt đối của phiên.

🛑 **`IsSessionValidAsync` trả `true` không có nghĩa phiên hợp lệ** — nó không biết gì về đơn vị. Chỗ nào mới gọi
seam này để quyết một phiên còn dùng được (hub realtime, job chạy thay người dùng, endpoint ngoài pipeline cookie)
thì **phải tự gọi phép 2**; chỉ gọi phép 1 là để phiên của một đơn vị đã ngưng hoạt động đi qua.
Hiện thực: `ValidatePrincipalAsync` trong `Core.Web/DependencyInjection/CoreWebServiceCollectionExtensions.cs`.

**Đổi mật khẩu thành công** (cả hai endpoint ở [`../contracts/auth.md`](../contracts/auth.md) §6, §7): handler gọi
`IIdentityService.ChangePasswordAsync` ([`be-entity-domain.md`](be-entity-domain.md) §7.1) — endpoint §7 truyền
`clearMustChangePassword: true`, §6 truyền `false` — rồi trả `Result<LoginOutcome>` mang stamp mới và
`MustChangePassword` từ `CredentialCheck` của lời gọi đó; controller cấp lại cookie với `issuedAt` **đọc từ claim
`CoreClaimTypes.IssuedAt` của principal cũ** (khối trên) — trần phiên không reset; thân phản hồi giữ `data: null`
theo card.

**Khoá tài khoản và đặt lại mật khẩu đều đổi security stamp của tài khoản đích**, nên phiên của nó bị từ
chối ở **request kế tiếp** — kể cả quản trị đặt lại hộ và tài khoản vận hành khôi phục mật khẩu quản trị đơn vị
([ADR-0029](../adr/0029-dat-lai-mat-khau-ho-va-khoi-phuc-xuyen-don-vi.md)).
Hiện thực ở `Core.Infrastructure` gọi `UserManager.UpdateSecurityStampAsync` **tường minh** trong chính
thao tác đó. **Mở khoá không đổi stamp.** Hợp đồng: [`../contracts/users.md`](../contracts/users.md) §8, §9.

**Thao tác nào làm phiên nào hết hiệu lực** ([ADR-0160](../adr/0160-dang-xuat-xoay-security-stamp-huy-moi-phien-quan-tri-buoc-dang-xuat-mot-nguoi-khong-them-bang-phien.md)):

| Thao tác | Phiên hết hiệu lực | Cơ chế |
| --- | --- | --- |
| Tự đăng xuất | Mọi phiên của chính mình, trên mọi máy | Xoay stamp, rồi xoá cookie của trình duyệt đang gọi |
| Quản trị buộc đăng xuất | Mọi phiên của tài khoản đích | Xoay stamp |
| Tự đổi mật khẩu, đổi mật khẩu bắt buộc | Mọi phiên khác; phiên đang gọi được cấp lại cookie | Identity xoay stamp |
| Khoá; đặt lại mật khẩu hộ; khôi phục quản trị đơn vị | Mọi phiên của tài khoản đích | Xoay stamp |
| Xoá | Mọi phiên của tài khoản đích | Xoay stamp, cộng bộ lọc xoá mềm |
| Ngưng đơn vị | Mọi phiên của đơn vị | Phép 2 ở trên |
| Mở khoá; đổi vai trò, quyền; bỏ cờ bypass; sửa email, họ tên | Không phiên nào | Quyền đọc lại ở mỗi request |

> 🚧 **ĐÃ CHỐT — ĐANG THI CÔNG** (đối chiếu 2026-11-18): hai hàng đầu có mã, **test chưa chạy**.
>
> | Có thật hôm nay | Sẽ thành |
> | --- | --- |
> | `LogoutCommand`, `POST /users/{id}/revoke-sessions` gọi `IIdentityService.RevokeSessionsAsync` — `src/BE/Core/CoreAndSkill.Core.Infrastructure/Identity/IdentityService.cs`, hàm `RevokeSessionsAsync(`; đổi mật khẩu trong chế độ làm việc cấp lại cookie không mang claim đơn vị đang làm việc | Test `SessionRevocationDatabaseTests`, `IdentityServiceRevokeSessionsTests` xanh |

**Mọi phép xoay stamp đi qua `UserManager.UpdateSecurityStampAsync`, đổi cả `concurrency_stamp`.** Không `ExecuteUpdate`
riêng cột `security_stamp`: `UserStore.UpdateAsync` của Identity ghi lại mọi cột của thực thể đã đọc, nên một lượt sửa tài
khoản đọc trước lúc xoay rồi lưu sau đó sẽ ghi đè stamp mới bằng stamp cũ — phiên đã huỷ sống lại, không lỗi nào báo. Xung
đột ở phép xoay: đọc lại, thử lại **một** lần. Đăng xuất **luôn** xoá cookie, kể cả khi phép xoay hỏng. Tài khoản vận hành
đang làm việc trong một đơn vị xoay ở **đơn vị gốc**. Ngày có cache cho phép kiểm stamp, phép xoay xoá mục cache trong cùng
thao tác.

**Gia hạn ở mọi request mang phiên hợp lệ.** Mốc hết hạn tính từ request gần nhất qua được phép kiểm phiên.
Cơ chế: `ShouldRenew = true` sau khi phép kiểm qua. **Không** dựa vào `SlidingExpiration`. Request mà handler trả
lỗi nghiệp vụ **vẫn gia hạn**.

**`SessionMinutes` — chốt 30 phút không thao tác cho MỌI phiên ở v1 (2026-09-10).** Không có tuỳ chọn *ghi nhớ đăng nhập*: phiên phát với `IsPersistent = false`. Giá trị là cấu hình, nhưng đổi nó là quyết định bảo mật (ly-do §7.4). FE v1 **không** hẹn giờ cảnh báo theo con số này ([`../wiki-core/fe/07-auth-identity.md`](../wiki-core/fe/07-auth-identity.md) §10); trường vẫn nằm trong DTO.

**Trần tuyệt đối của phiên: `Core:Auth:SessionAbsoluteHours`, mặc định 12 giờ** từ lúc đăng nhập (`CoreAuthOptions.SessionAbsoluteHours`, [`be-architecture.md`](be-architecture.md) §4.1). Quá trần thì `OnValidatePrincipal` từ chối principal và trả 401 `CORE.AUTH.NOT_AUTHENTICATED` **dù phiên đang được gia hạn đều**; cơ chế là claim `CoreClaimTypes.IssuedAt`, kiểm cùng chỗ với security stamp. Response đăng nhập không mang giá trị này.

> 📖 Lý do, bẫy, ví dụ mở rộng (gồm khối cookie scheme đầy đủ): [`be-api-controller.md`](../wiki-core/be/ly-do/be-api-controller.md) §7.4

### 7.5 ⚠️ Antiforgery — hai nửa, hai đường

> **Luật nền cho cả mục này: tên mọi cookie do hệ thống đặt khai ở ĐÚNG MỘT chỗ trong cấu
> hình, dùng chung tiền tố và phân biệt bằng hậu tố vai trò — kèm một test khẳng định
> không có hai tên trùng nhau.**

Antiforgery có **hai nửa**, đi **hai đường khác nhau**:

| | Là gì | Đi đường nào | JS đọc được? |
| --- | --- | --- | --- |
| **cookie-token** | Bí mật server tự quản | Cookie **nội bộ** của `AddAntiforgery`, trình duyệt tự gửi | **Không** — `HttpOnly = true` |
| **request-token** | Giá trị client gửi lại | **Thân phản hồi** của endpoint phát token → FE giữ trong bộ nhớ → header `X-XSRF-TOKEN` | Có — nó nằm trong body |

**Không có cookie thứ hai chứa request-token** — không dùng mô hình double-submit cổ điển.

`AddAntiforgery`: `Cookie.Name` từ `CoreAuthOptions.AntiforgeryCookieName` (khác tên cookie phiên — fail-fast lúc khởi động), `HttpOnly = true`, `SameSite = Lax`, `SecurePolicy = Always`, `HeaderName = "X-XSRF-TOKEN"`.

Endpoint phát token (`[AllowAnonymous]`, `[DisableRateLimiting]`) gọi `GetAndStoreTokens` rồi trả
`RequestToken` trong body envelope — hợp đồng ở [`../contracts/auth.md`](../contracts/auth.md) §2.

FE **gọi lại endpoint phát token ngay sau đăng nhập và sau đăng xuất** — token gắn với danh tính lúc phát ([`../contracts/auth.md`](../contracts/auth.md)). Validate antiforgery **chỉ áp cho method ghi**, không áp cho `GET` — trừ ngoại lệ có tên ở bảng §7.2.

> 📖 Lý do, bẫy, ví dụ mở rộng: [`be-api-controller.md`](../wiki-core/be/ly-do/be-api-controller.md) §7.5

---

## 8. Versioning, Swagger, health check

### 8.1 Tiền tố đường dẫn — định nghĩa gốc

**Mọi endpoint HTTP của repo này nằm dưới `/api/v<N>/<khu>/…`**, trừ hai nhóm ngoại lệ có tên, đóng, không có
nhóm thứ ba:

1. **Đúng hai** endpoint kiểm tra sức khoẻ ở §8.3 — mọi môi trường.
2. **Đúng hai** đường công cụ tài liệu ở §8.2 — `/openapi/{tên tài liệu}.json` và trang Scalar dưới `/scalar` — **chỉ ở
   Development**; môi trường khác không đăng ký chúng ([ADR-0118](../adr/0118-openapi-sinh-bang-goi-cua-aspnetcore-xem-thu-bang-scalar-chi-o-development-ide-mo-trang-scalar-bo-cong-http.md)).
   ✅ Có thật — neo ở §8.2 (đối chiếu 2026-10-06).

| Thành phần | Giá trị | Ghi chú |
| --- | --- | --- |
| Tiền tố gốc | `/api` | Cũng là allowlist của `EnvelopeMiddleware` — §2.4 |
| Phiên bản | `/v1` ở v1 | Trong **đường dẫn**, không ở header, không ở query string |
| Khu | `/core` hoặc `/<module>` | Core không bao giờ đăng ký dưới tiền tố của module |
| Ví dụ đầy đủ | `/api/v1/core/users` | |

> 🚨 **Đường dẫn trong code phải đến từ MỘT hằng số dùng chung.**
>
> ✅ **CÓ THẬT** (đối chiếu 2026-09-24): `src/BE/Core/CoreAndSkill.Core.Web/Http/ApiRoutes.cs` — `public static class ApiRoutes` chỉ mang `Root`, `V1`; `public const string CoreV1` nằm trong `internal static class CoreRoutes`; mọi `[Route(` dưới `src/BE/Core` và host dùng `CoreRoutes.`. Cổng: `src/BE/Tests/CoreAndSkill.ArchTests/HandTypedApiPrefixTests.cs` — `CoreSource_MustNotContain_HandTypedApiPrefix` (luật A16) và `ApiRoutes_ExposesOnly_RootAndV1_ToModules`; kết quả chạy ở [`../RULES.md`](../RULES.md) §3.

**Quy tắc phát hành** — thay đổi nào buộc tăng version:

| Loại thay đổi | Breaking? | Tăng version? |
| --- | --- | --- |
| Thêm field **tuỳ chọn** vào request, hoặc field mới vào response | Không | Không |
| Thêm endpoint mới | Không | Không |
| Thêm giá trị mới vào một enum trên dây | **Có** — client cũ không biết giá trị đó | Không, nhưng phải báo FE |
| Đổi tên / bỏ field, đổi kiểu, thêm field bắt buộc | **Có** | Có |
| Đổi giá trị `code` của một lỗi | **Có** — nó là khoá dịch của FE | Có |
| Siết miền giá trị (nới `maxLength` thì không, siết thì có) | **Có** | Có |
| Đổi **ngữ nghĩa** mà giữ nguyên hình dạng | **Có, và nguy hiểm nhất** | Có |

**Chỉ nuôi một major version tại một thời điểm.** Khi thật sự cần `v2`, `v1` sống song song
đúng một chu kỳ phát hành rồi gỡ; version cũ khai `[Obsolete]` và có **ngày gỡ** ghi trong
contract card ở [`../contracts/`](../contracts/).

> 📖 Lý do, bẫy, ví dụ mở rộng: [`be-api-controller.md`](../wiki-core/be/ly-do/be-api-controller.md) §8.1

### 8.2 Swagger / OpenAPI

✅ **CÓ THẬT — lượt 1 của [ADR-0118](../adr/0118-openapi-sinh-bang-goi-cua-aspnetcore-xem-thu-bang-scalar-chi-o-development-ide-mo-trang-scalar-bo-cong-http.md)** (đối chiếu 2026-10-06). Hai gói ghim ở `src/BE/Directory.Packages.props`, chuỗi `Microsoft.AspNetCore.OpenApi" Version="10.0.14"` và chuỗi `Scalar.AspNetCore" Version="2.17.13"`; chỉ `Core.Web` tham chiếu. Dưới `src/BE/Core/CoreAndSkill.Core.Web/DependencyInjection/`: `CoreWebServiceCollectionExtensions.cs` gọi `services.AddOpenApi();` trong khối `if (environment.IsDevelopment())`; `CoreApplicationBuilderExtensions.cs` gọi `app.MapOpenApi();` và `app.MapScalarApiReference(` kèm `.DisableTelemetry()`, `.DisableDefaultFonts()` trong khối `if (app.Environment.IsDevelopment())`. Cặp test S29 — `OpenApiDocument_IsNotServedAnonymously_InProduction` (`/openapi/v1.json`, `/scalar`, `/scalar/v1` ra 404) và `OpenApiDocument_IsServed_InDevelopment` — ở `src/BE/Tests/CoreAndSkill.Core.IntegrationTests/Web/OpenApiDocumentTests.cs` — kết quả chạy ở dòng S29 của [`../RULES-BE.md`](../RULES-BE.md) §6.

📐 **R11 chưa thi công:** chưa action nào khai kiểu phản hồi — PASS khi `grep -rn 'ProducesResponseType' src/BE --include=*.cs` ra đủ mọi action; hôm nay không ra dòng nào, nên tài liệu sinh ra chưa có schema phản hồi. Các luật dưới đã áp ([`tieu-chi-review.md`](tieu-chi-review.md) §3.2), trừ R11 áp theo đợt — mỗi nhóm controller từ lượt khai kiểu cho nó, trọn vẹn từ lượt khai cuối cùng (ADR-0118 quyết định 4):

- Bật ở Development; ở Production **chỉ** bật sau xác thực, hoặc tắt hẳn — luật **S29**. Repo này chọn **tắt hẳn ở mọi
  môi trường không phải Development**: tài liệu ở `/openapi/v1.json`, trang Scalar ở `/scalar`, đăng ký và map trong
  `Core.Web`, telemetry và phông tải từ CDN của Scalar tắt — gói, phiên bản, lý do: [ADR-0118](../adr/0118-openapi-sinh-bang-goi-cua-aspnetcore-xem-thu-bang-scalar-chi-o-development-ide-mo-trang-scalar-bo-cong-http.md).
- Mọi action khai `[ProducesResponseType]` cho status thành công và ít nhất một nhánh lỗi — luật **R11**.
- Kiểu trả về trong tài liệu là `ApiEnvelope<T>`, không phải `T` — luật **R11**. Ba khuôn khai theo lối `Handle*` (§3):
  - `HandleResult<T>` → `ApiEnvelope<T>` ở 200; `HandleCreated<T>` → `ApiEnvelope<T>` ở 201; `HandleResult` không giá trị → `ApiEnvelope<object>` ở 200.
  - `HandleExport`, `HandleFile` — **ngoại lệ có tên của R11**: thân thành công là chính tệp, không envelope, nên status thành công khai kiểu tệp kèm kiểu nội dung; nhánh lỗi vẫn là envelope.
  - Nhánh lỗi, mọi lối: `ApiEnvelope<object>`.
- OpenAPI là tài liệu **sinh ra**, không phải hợp đồng — hợp đồng nằm ở [`../contracts/`](../contracts/).

Hai mã ở [`../RULES-BE.md`](../RULES-BE.md) §5, §6.

> 📖 Lý do, bẫy, ví dụ mở rộng: [`be-api-controller.md`](../wiki-core/be/ly-do/be-api-controller.md) §8.2.

### 8.3 Health check

| Endpoint | Kiểm gì | Ai gọi |
| --- | --- | --- |
| `/health/live` | Process còn sống — **không** chạm DB | Orchestrator, để quyết định restart |
| `/health/ready` | DB kết nối được, migration đã áp đủ. Trả `Degraded` khi Outbox có bản ghi `dead` hoặc bản ghi chưa phát cũ nhất quá 15 phút — [`../wiki-core/be/07-observability.md`](../wiki-core/be/07-observability.md) §8 | Load balancer, để quyết định đưa vào luồng |

Cả hai ẩn danh qua `.AllowAnonymous()` lúc map — **không** nằm trong allowlist §5, không cổng nào canh (§5), miễn rate limit, không trả chi tiết nội bộ, không versioning, không envelope (ngoại lệ §8.1). `/health/ready` đỏ khi còn migration chưa áp — luật E8 ([`../RULES.md`](../RULES.md) §4).

> 📖 Lý do, bẫy, ví dụ mở rộng: [`be-api-controller.md`](../wiki-core/be/ly-do/be-api-controller.md) §8.3
