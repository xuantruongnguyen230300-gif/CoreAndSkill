using CoreAndSkill.Core.Application.Import;
using CoreAndSkill.Core.Domain.Common;
using MediatR;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;

namespace CoreAndSkill.Core.Web.Http;

// Phần dùng chung của HAI endpoint nhập của một tài nguyên — docs/contracts/exports.md §2, ADR-0158 quyết định 31. Controller
// của tài nguyên chỉ khai hai action, mỗi action MỘT dòng, kèm các dấu theo card:
//
//   [HttpPost("import/template")]  [RequirePermission(<khoá nhập>)] [RequirePermission(<khoá tạo>)]
//   => HandleExport(await mediator.Send(new GetImportTemplateQuery(ImportType, request?.Presentation), ct));
//
//   [HttpPost("import")]           [UploadSizeLimit] [RequirePermission(<khoá nhập>)] [RequirePermission(<khoá tạo>)]
//   => HandleResult(await request.StartAsync(mediator, ImportType, ct));
//
// Cả hai là POST nên middleware kiểm X-XSRF-TOKEN và Origin như mọi lệnh ghi. Mỗi action vẫn dùng một lối `Handle*` của
// ApiControllerBase (B16) và mang [UploadSizeLimit] khi nhận tệp (S14, vì kiểu này có thuộc tính IFormFile). Tệp mẫu đi nhánh trả
// tệp HandleExport — cùng khuôn endpoint xuất.
//
// Multipart: phần `file` và phần tuỳ chọn `presentation` — chuỗi JSON của phần trình bày. Thiếu tệp là CORE.VALIDATION.FAILED trên
// `File` do validator trả; phần trình bày sai là lỗi trên `Presentation` — không phải lỗi model binding.
public sealed class ImportUploadRequest
{
    public IFormFile? File { get; init; }

    [FromForm(Name = "presentation")]
    public string? Presentation { get; init; }

    // Nhập luôn chạy nền: kiểm tiêu đề, trần dung lượng, trần dòng và phần trình bày ngay trong request, rồi trả `{ jobId }` (hoặc lỗi
    // — không việc, không tệp tạm). IFormFile.OpenReadStream() là stream seekable: handler đọc để đếm dòng rồi tua lại để ghi tệp tạm.
    // Luồng được đóng ở đây.
    public async Task<Result<ImportStartedResponse>> StartAsync(ISender mediator, string importType, CancellationToken ct)
    {
        var presentation = ImportPresentation.Parse(Presentation);
        if (presentation.IsFailure)
            return Result.Failure<ImportStartedResponse>(presentation.Error!);

        await using var content = File?.OpenReadStream();
        var started = await mediator.Send(new StartImportCommand(importType, content, File?.FileName, presentation.Value), ct);
        return started.Map(jobId => new ImportStartedResponse(jobId));
    }
}

// Thân của tệp mẫu — `{ "presentation": { … } }`; thân rỗng hay `{}` thì tiêu đề là khoá cột. Phần trình bày sai là lỗi trên
// `Presentation` do handler trả.
public sealed record ImportTemplateRequest(ImportPresentation? Presentation);

// `data` của bước thực hiện — docs/contracts/exports.md §2.3. `jobId` là `{id}` của docs/contracts/jobs.md §1.
public sealed record ImportStartedResponse(Guid JobId);
