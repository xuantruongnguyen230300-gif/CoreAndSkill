using CoreAndSkill.Core.Application.Common.Cqrs;
using CoreAndSkill.Core.Application.Common.Paging;

namespace CoreAndSkill.Modules.TrungTam.Application.Classes;

// GET /api/v1/trung-tam/classes — docs/contracts/du-an/classes.md. Danh sách không có bộ lọc ngoài SearchText (spec màn: chỉ ô tìm theo tên lớp).
public sealed record GetClassesListQuery(
    int Page = 1,
    int PageSize = 20,
    string? SortBy = null,
    bool SortDescending = false,
    string? SearchText = null) : IQuery<PagedList<ClassDto>>;
