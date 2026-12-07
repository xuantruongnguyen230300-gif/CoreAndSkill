using CoreAndSkill.Core.Application.Common.Paging;

namespace CoreAndSkill.Modules.TrungTam.Application.Subjects;

// Phía đọc — chiếu thẳng vào DTO, không qua entity (docs/quy-uoc/be-cqrs-handler.md §11.2).
// SearchText chỉ khớp tên môn, không phân biệt hoa/thường và dấu.
public sealed record SubjectSearchCriteria(
    int Page,
    int PageSize,
    string SortBy,
    bool SortDescending,
    string? SearchText);

public interface ISubjectQueryService
{
    Task<PagedList<SubjectDto>> SearchAsync(SubjectSearchCriteria criteria, CancellationToken ct);

    Task<SubjectDto?> FindByIdAsync(Guid id, CancellationToken ct);
}
