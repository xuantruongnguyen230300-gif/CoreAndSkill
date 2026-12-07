using CoreAndSkill.Core.Application.Common.Cqrs;
using CoreAndSkill.Core.Application.Common.Paging;

namespace CoreAndSkill.Modules.TrungTam.Application.Enrollments;

// GET /api/v1/trung-tam/enrollments — docs/contracts/du-an/enrollments.md. ClassId: lọc theo lớp (liên kết từ chi tiết lớp);
// StudentId: lọc theo học sinh.
public sealed record GetEnrollmentsListQuery(
    int Page = 1,
    int PageSize = 20,
    string? SortBy = null,
    bool SortDescending = false,
    string? SearchText = null,
    Guid? ClassId = null,
    Guid? StudentId = null) : IQuery<PagedList<EnrollmentDto>>;

// GET /api/v1/trung-tam/enrollments/{id}.
public sealed record GetEnrollmentByIdQuery(Guid Id) : IQuery<EnrollmentDto>;

// GET /api/v1/trung-tam/enrollments/student-options — nguồn ô chọn Học sinh của hộp Ghi danh (searchMode server).
public sealed record GetEnrollmentStudentOptionsQuery(
    string? SearchText = null,
    int Limit = EnrollmentRules.StudentOptionsDefaultLimit) : IQuery<IReadOnlyList<EnrollmentStudentOptionDto>>;

// GET /api/v1/trung-tam/students/{id}/open-enrollments — khối "ghi danh đang mở" của hộp Sửa học sinh (HS-BR-04).
public sealed record GetStudentOpenEnrollmentsQuery(Guid StudentId) : IQuery<IReadOnlyList<StudentOpenEnrollmentDto>>;
