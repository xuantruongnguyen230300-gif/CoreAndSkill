using CoreAndSkill.Core.Application.Common;
using CoreAndSkill.Core.Application.Export;
using CoreAndSkill.Core.Domain.Common;
using FluentValidation;
using MediatR;

namespace CoreAndSkill.Modules.TrungTam.Application.Receivables;

// Phần xuất dùng chung (đếm, trần, nhật ký, dựng tệp) ở ExportExecutor của Core — ADR-0158 quyết định 17. Handler chỉ dựng tiêu chí TỪ CÙNG bộ lọc
// với màn danh sách (IReceivableQueryService.SearchAsync / CountAsync / StreamAsync đi qua một chỗ dựng truy vấn).
internal sealed class ExportReceivablesCommandHandler(IReceivableQueryService receivables, ExportExecutor executor)
    : IRequestHandler<ExportReceivablesCommand, Result<ExportFile>>
{
    public async Task<Result<ExportFile>> Handle(ExportReceivablesCommand command, CancellationToken ct)
    {
        // Validator đã chặn mã trạng thái lạ nên TryParse ở đây luôn thành công.
        ReceivableStatusFilter.TryParse(command.Status, out var statuses);

        // Cùng luật mặc định với danh sách: không gửi sortBy thì sắp theo tháng GIẢM dần; gửi sortBy thì theo đúng sortDescending của request.
        var sortBy = command.SortBy ?? ReceivableRules.DefaultSortBy;
        var sortDescending = command.SortBy is null ? ReceivableRules.DefaultSortDescending : command.SortDescending;

        var criteria = new ReceivableSearchCriteria(
            Page: 1,
            PageSize: 1,
            sortBy,
            sortDescending,
            new ReceivableFilter(command.SearchText, command.Month, command.ClassId, command.StudentId, statuses));

        // Chỉ ghi thứ ĐÃ CHỌN — không dữ liệu của khoản hay học sinh bị xuất (luật S13).
        KeyValuePair<string, object?>[] auditFilter =
        [
            new("sortBy", criteria.SortBy),
            new("sortDescending", criteria.SortDescending),
            new("searchText", command.SearchText),
            new("month", command.Month),
            new("classId", command.ClassId),
            new("studentId", command.StudentId),
            new("status", statuses.ToArray()),
        ];

        return await executor.ExecuteAsync(
            ReceivableExport.Definition,
            new ExportRequest(command.Format, command.Columns),
            auditFilter,
            token => receivables.CountAsync(criteria.Filter, token),
            (maxRows, token) => receivables.StreamAsync(criteria, maxRows, token),
            ct);
    }
}

// Cùng allowlist, cùng rule lọc với GetReceivablesListQueryValidator cộng `format`, `columns` của khung xuất chung. Không có Page / PageSize.
internal sealed class ExportReceivablesCommandValidator : AbstractValidator<ExportReceivablesCommand>
{
    public ExportReceivablesCommandValidator()
    {
        RuleFor(x => x.Format).ExportFormat();

        RuleFor(x => x.SortBy)
            .Must(sortBy => sortBy is null || ReceivableRules.SortByAllowlist.Contains(sortBy))
            .WithErrorCode(CommonErrors.Format.Code);

        RuleFor(x => x.SearchText)
            .MaximumLength(ReceivableRules.SearchTextMaxLength).WithErrorCode(CommonErrors.MaxLength.Code);

        RuleFor(x => x.Status)
            .Must(status => ReceivableStatusFilter.TryParse(status, out _))
            .WithErrorCode(CommonErrors.Format.Code);

        RuleFor(x => x.Columns).ExportColumns(ReceivableExport.Definition.ColumnKeys);
    }
}
