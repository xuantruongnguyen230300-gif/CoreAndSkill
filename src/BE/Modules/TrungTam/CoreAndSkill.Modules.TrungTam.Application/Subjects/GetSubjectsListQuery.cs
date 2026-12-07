using CoreAndSkill.Core.Application.Common.Cqrs;
using CoreAndSkill.Core.Application.Common.Paging;

namespace CoreAndSkill.Modules.TrungTam.Application.Subjects;

// GET /api/v1/trung-tam/subjects — docs/contracts/du-an/subjects.md.
public sealed record GetSubjectsListQuery(
    int Page = 1,
    int PageSize = 20,
    string? SortBy = null,
    bool SortDescending = false,
    string? SearchText = null) : IQuery<PagedList<SubjectDto>>;
