using CoreAndSkill.Core.Application.Export;
using CoreAndSkill.Core.Domain.Common;
using MediatR;

namespace CoreAndSkill.Modules.TrungTam.Application.Classes;

// Phần xuất dùng chung (đếm, trần, nhật ký, dựng tệp) ở ExportExecutor của Core — ADR-0158 quyết định 17. Handler chỉ dựng tiêu chí TỪ CÙNG bộ lọc
// với màn danh sách (IClassQueryService.SearchAsync / CountAsync / StreamAsync đi qua một chỗ dựng truy vấn).
internal sealed class ExportClassesCommandHandler(IClassQueryService classes, ExportExecutor executor)
    : IRequestHandler<ExportClassesCommand, Result<ExportFile>>
{
    public async Task<Result<ExportFile>> Handle(ExportClassesCommand command, CancellationToken ct)
    {
        var criteria = new ClassSearchCriteria(
            Page: 1,
            PageSize: 1,
            command.SortBy ?? ClassRules.DefaultSortBy,
            command.SortDescending,
            command.SearchText);

        // Chỉ ghi thứ ĐÃ CHỌN — không dữ liệu của lớp bị xuất (luật S13).
        KeyValuePair<string, object?>[] auditFilter =
        [
            new("sortBy", criteria.SortBy),
            new("sortDescending", criteria.SortDescending),
            new("searchText", criteria.SearchText),
        ];

        return await executor.ExecuteAsync(
            ClassExport.Definition,
            new ExportRequest(command.Format, command.Columns),
            auditFilter,
            token => classes.CountAsync(criteria, token),
            (maxRows, token) => classes.StreamAsync(criteria, maxRows, token),
            ct);
    }
}
