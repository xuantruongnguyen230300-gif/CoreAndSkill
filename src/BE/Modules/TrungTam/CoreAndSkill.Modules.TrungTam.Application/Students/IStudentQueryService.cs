using CoreAndSkill.Core.Application.Common.Paging;
using CoreAndSkill.Modules.TrungTam.Domain.Students;

namespace CoreAndSkill.Modules.TrungTam.Application.Students;

// Phía đọc — chiếu thẳng vào DTO, không qua entity (docs/quy-uoc/be-cqrs-handler.md §11.2).
// Statuses rỗng = không lọc. SearchText chỉ khớp họ tên, không phân biệt hoa/thường và dấu.
public sealed record StudentSearchCriteria(
    int Page,
    int PageSize,
    string SortBy,
    bool SortDescending,
    string? SearchText,
    IReadOnlyList<StudentStatus> Statuses);

public interface IStudentQueryService
{
    Task<PagedList<StudentDto>> SearchAsync(StudentSearchCriteria criteria, CancellationToken ct);

    Task<StudentDto?> FindByIdAsync(Guid id, CancellationToken ct);

    // Hai thao tác dưới đây dùng CÙNG MỘT bộ lọc và thứ tự với SearchAsync (Page/PageSize bị bỏ qua) — xuất tệp (docs/contracts/exports.md §1)
    // và màn danh sách dựng truy vấn ở MỘT chỗ, nếu không tệp xuất không khớp thứ người dùng đang nhìn.
    Task<int> CountAsync(StudentSearchCriteria criteria, CancellationToken ct);

    // Đọc theo LÔ, giữ thứ tự sắp xếp của danh sách, tối đa maxRows dòng — không nạp toàn bộ kết quả.
    IAsyncEnumerable<StudentDto> StreamAsync(StudentSearchCriteria criteria, int maxRows, CancellationToken ct);
}
