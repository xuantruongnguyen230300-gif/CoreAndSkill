using CoreAndSkill.Core.Application.Common.Paging;
using CoreAndSkill.Modules.TrungTam.Domain.Teachers;

namespace CoreAndSkill.Modules.TrungTam.Application.Teachers;

// Phía đọc — chiếu thẳng vào DTO, không qua entity (docs/quy-uoc/be-cqrs-handler.md §11.2).
// Statuses rỗng = không lọc. SearchText chỉ khớp họ tên, không phân biệt hoa/thường và dấu (GV-AC-01.5).
public sealed record TeacherSearchCriteria(
    int Page,
    int PageSize,
    string SortBy,
    bool SortDescending,
    string? SearchText,
    IReadOnlyList<TeacherStatus> Statuses);

public interface ITeacherQueryService
{
    Task<PagedList<TeacherDto>> SearchAsync(TeacherSearchCriteria criteria, CancellationToken ct);

    Task<TeacherDto?> FindByIdAsync(Guid id, CancellationToken ct);
}
