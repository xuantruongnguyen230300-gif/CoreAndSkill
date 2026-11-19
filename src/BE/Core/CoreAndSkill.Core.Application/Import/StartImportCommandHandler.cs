using System.Text.Json;
using CoreAndSkill.Core.Application.Audit;
using CoreAndSkill.Core.Application.Common.Interfaces;
using CoreAndSkill.Core.Application.Configuration;
using CoreAndSkill.Core.Application.Files;
using CoreAndSkill.Core.Application.Jobs;
using CoreAndSkill.Core.Application.Tabular;
using CoreAndSkill.Core.Domain.Common;
using CoreAndSkill.Core.Domain.Jobs;
using MediatR;
using Microsoft.Extensions.Options;

namespace CoreAndSkill.Core.Application.Import;

// docs/wiki-core/be/15-import-export.md §6, docs/quy-uoc/be-cqrs-handler.md §10.3. Handler làm TRỌN
// use case: kiểm tệp (dung lượng, tiêu đề, trần số dòng) -> ghi tệp gốc vào kho tạm -> tạo việc -> ghi dòng nhật ký khởi tạo
// -> trả jobId. Nó KHÔNG gọi IBackgroundJobScheduler: entity Job ghi nhận JobQueuedEvent, bộ chặn ở tầng dữ liệu chuyển thành
// dòng outbox trong CÙNG giao dịch, và tiến trình phát đẩy việc vào hàng đợi sau commit.
//
// THỨ TỰ: mọi phép kiểm TRƯỚC khi ghi bất cứ thứ gì — vượt trần thì không có bản ghi core.job nào được tạo và không có tệp
// tạm nào bị bỏ lại.
//
// Dòng nhật ký khởi tạo (ADR-0158 quyết định 15): mã hành động là chính loại nhập (`<khu>.<tài nguyên>.import`), ghi trong
// giao dịch tạo việc — loại nhập, số dòng, cỡ tệp, jobId; KHÔNG tên tệp, KHÔNG nội dung (S13). Mỗi dòng được nhập ghi dòng
// nhật ký của chính lệnh tạo.
internal sealed class StartImportCommandHandler(
    IEnumerable<IImportDefinition> definitions,
    ITabularReader reader,
    IFileStorage storage,
    IJobRepository jobs,
    IAuditTrail auditTrail,
    ICurrentUser currentUser,
    IOptions<CoreImportOptions> importOptions,
    IOptions<CoreFileOptions> fileOptions)
    : IRequestHandler<StartImportCommand, Result<Guid>>
{
    private static readonly JsonSerializerOptions AuditJson = new(JsonSerializerDefaults.Web);

    public async Task<Result<Guid>> Handle(StartImportCommand command, CancellationToken ct)
    {
        var callerId = currentUser.UserId
            ?? throw new InvalidOperationException("StartImportCommand chạy khi chưa xác thực.");

        var definition = definitions.FirstOrDefault(d => string.Equals(d.Type, command.Type, StringComparison.Ordinal));
        if (definition is null)
            return Result.Failure<Guid>(ImportErrors.UnknownType.WithParams(("ImportType", command.Type)));

        // Validator đã bảo đảm File khác null.
        var content = command.File!;
        var scanned = await ImportFileScanner.InspectAsync(
            definition, command.Presentation, reader, content, importOptions.Value, fileOptions.Value, ct);
        if (scanned.IsFailure)
            return Result.Failure<Guid>(scanned.Error!);

        // Tệp gốc vào kho tạm TRƯỚC khi tạo việc và giữ tới khi việc kết thúc — không giữ trong bộ
        // nhớ giữa request và job (tệp tải lên không sống sót qua ranh giới request -> job).
        content.Position = 0;
        var tempKey = await storage.SaveTempAsync(content, ct);

        var job = Job.Create(definition.Type, callerId, new ImportJobInput(tempKey, command.Presentation).Serialize());
        if (job.IsFailure)
            return Result.Failure<Guid>(job.Error!);

        await jobs.AddAsync(job.Value, ct);

        auditTrail.Record(new AuditEntry(
            definition.Type,
            TargetType: "core.job",
            TargetId: job.Value.Id.ToString(),
            AfterValueJson: JsonSerializer.Serialize(new
            {
                importType = definition.Type,
                rowCount = scanned.Value.Scan.RowCount,
                fileSizeBytes = content.Length,
                jobId = job.Value.Id,
            }, AuditJson)));

        return job.Value.Id;
    }
}
