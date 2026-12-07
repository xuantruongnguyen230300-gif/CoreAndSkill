using CoreAndSkill.Core.Application.Common.Paging;

namespace CoreAndSkill.Modules.TrungTam.Application.Enrollments;

// Phía đọc — chiếu thẳng vào DTO, không qua entity (docs/quy-uoc/be-cqrs-handler.md §11.2).
// SearchText khớp tên học sinh HOẶC tên lớp, không phân biệt hoa/thường và dấu. ClassId, StudentId trống = không lọc.
public sealed record EnrollmentSearchCriteria(
    int Page,
    int PageSize,
    string SortBy,
    bool SortDescending,
    string? SearchText,
    Guid? ClassId,
    Guid? StudentId);

public interface IEnrollmentQueryService
{
    Task<PagedList<EnrollmentDto>> SearchAsync(EnrollmentSearchCriteria criteria, CancellationToken ct);

    Task<EnrollmentDto?> FindByIdAsync(Guid id, CancellationToken ct);

    // Ghi danh mở của học sinh, theo ngày vào rồi tên lớp. null = không có học sinh đó trong trung tâm này (khác danh sách rỗng).
    Task<IReadOnlyList<StudentOpenEnrollmentDto>?> GetOpenByStudentAsync(Guid studentId, CancellationToken ct);

    // Học sinh Đang học, chưa xoá, khớp họ tên (không phân biệt hoa/thường và dấu), theo họ tên; tối đa `limit` dòng.
    Task<IReadOnlyList<EnrollmentStudentOptionDto>> SearchStudentOptionsAsync(string? searchText, int limit, CancellationToken ct);
}
