using CoreAndSkill.Core.Application.Export;
using CoreAndSkill.Core.Domain.Common;
using CoreAndSkill.Modules.TrungTam.Domain.Students;
using MediatR;

namespace CoreAndSkill.Modules.TrungTam.Application.Students;

// Phần xuất dùng chung (đếm, trần, nhật ký, dựng tệp) ở ExportExecutor của Core — ADR-0158 quyết định 17. Handler chỉ dựng tiêu chí TỪ CÙNG bộ lọc
// với màn danh sách (IStudentQueryService.SearchAsync / CountAsync / StreamAsync đi qua một chỗ dựng truy vấn).
internal sealed class ExportStudentsCommandHandler(IStudentQueryService students, ExportExecutor executor)
    : IRequestHandler<ExportStudentsCommand, Result<ExportFile>>
{
    public async Task<Result<ExportFile>> Handle(ExportStudentsCommand command, CancellationToken ct)
    {
        // Validator đã chặn mã lạ nên TryParse ở đây luôn thành công.
        StudentStatusFilter.TryParse(command.Status, out var statuses);

        var criteria = new StudentSearchCriteria(
            Page: 1,
            PageSize: 1,
            command.SortBy ?? StudentRules.DefaultSortBy,
            command.SortDescending,
            command.SearchText,
            statuses);

        // Chỉ ghi thứ ĐÃ CHỌN — không dữ liệu của học sinh bị xuất (luật S13).
        KeyValuePair<string, object?>[] auditFilter =
        [
            new("sortBy", criteria.SortBy),
            new("sortDescending", criteria.SortDescending),
            new("searchText", criteria.SearchText),
            new("status", statuses.Select(StudentStatusCodes.ToCode).ToArray()),
        ];

        return await executor.ExecuteAsync(
            StudentExport.Definition,
            new ExportRequest(command.Format, command.Columns),
            auditFilter,
            token => students.CountAsync(criteria, token),
            (maxRows, token) => students.StreamAsync(criteria, maxRows, token),
            ct);
    }
}
