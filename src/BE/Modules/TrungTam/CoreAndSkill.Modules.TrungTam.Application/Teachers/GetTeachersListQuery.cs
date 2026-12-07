using CoreAndSkill.Core.Application.Common.Cqrs;
using CoreAndSkill.Core.Application.Common.Paging;

namespace CoreAndSkill.Modules.TrungTam.Application.Teachers;

// GET /api/v1/trung-tam/teachers — docs/contracts/du-an/teachers.md. Status: mã trạng thái nối dấu phẩy (active,inactive).
public sealed record GetTeachersListQuery(
    int Page = 1,
    int PageSize = 20,
    string? SortBy = null,
    bool SortDescending = false,
    string? SearchText = null,
    string? Status = null) : IQuery<PagedList<TeacherDto>>;
