using CoreAndSkill.Core.Application.Common.Cqrs;
using CoreAndSkill.Core.Application.Common.Paging;

namespace CoreAndSkill.Modules.TrungTam.Application.Students;

// GET /api/v1/trung-tam/students — docs/contracts/du-an/students.md. Status: mã trạng thái nối dấu phẩy (studying,on_hold).
public sealed record GetStudentsListQuery(
    int Page = 1,
    int PageSize = 20,
    string? SortBy = null,
    bool SortDescending = false,
    string? SearchText = null,
    string? Status = null) : IQuery<PagedList<StudentDto>>;
