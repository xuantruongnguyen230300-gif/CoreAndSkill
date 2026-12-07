using CoreAndSkill.Core.Application.Common.Paging;

namespace CoreAndSkill.Modules.TrungTam.Application.Classes;

// Phía đọc — chiếu thẳng vào DTO, không qua entity (docs/quy-uoc/be-cqrs-handler.md §11.2).
// SearchText chỉ khớp tên lớp, không phân biệt hoa/thường và dấu (LH-AC-01.8).
public sealed record ClassSearchCriteria(
    int Page,
    int PageSize,
    string SortBy,
    bool SortDescending,
    string? SearchText);

public interface IClassQueryService
{
    Task<PagedList<ClassDto>> SearchAsync(ClassSearchCriteria criteria, CancellationToken ct);

    Task<ClassDto?> FindByIdAsync(Guid id, CancellationToken ct);

    // Hai thao tác dưới đây dùng CÙNG MỘT bộ lọc và thứ tự với SearchAsync (Page/PageSize bị bỏ qua) — xuất tệp (docs/contracts/exports.md §1)
    // và màn danh sách dựng truy vấn ở MỘT chỗ, nếu không tệp xuất không khớp thứ người dùng đang nhìn.
    Task<int> CountAsync(ClassSearchCriteria criteria, CancellationToken ct);

    // Đọc theo LÔ, giữ thứ tự sắp xếp của danh sách, tối đa maxRows dòng — không nạp toàn bộ kết quả.
    IAsyncEnumerable<ClassDto> StreamAsync(ClassSearchCriteria criteria, int maxRows, CancellationToken ct);

    // Các mức học phí đã đặt của lớp, tháng tăng dần. null = không có lớp đó trong trung tâm này (khác danh sách rỗng).
    Task<IReadOnlyList<ClassFeeDto>?> GetFeesAsync(Guid classId, CancellationToken ct);
}
