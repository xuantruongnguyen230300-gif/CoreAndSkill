using CoreAndSkill.Core.Application.Common.Paging;

namespace CoreAndSkill.Modules.TrungTam.Application.Receivables;

// Bộ lọc dùng chung của danh sách và ba tổng (HP-US-04). Month: ngày bất kỳ của tháng (null = mọi tháng). Statuses rỗng = mọi trạng thái; nhiều
// trạng thái là HOẶC.
public sealed record ReceivableFilter(string? SearchText, DateOnly? Month, Guid? ClassId, Guid? StudentId, IReadOnlyList<string> Statuses);

public sealed record ReceivableSearchCriteria(int Page, int PageSize, string SortBy, bool SortDescending, ReceivableFilter Filter);

// Phía đọc — chiếu thẳng vào DTO, không qua entity (docs/quy-uoc/be-cqrs-handler.md §11.2).
public interface IReceivableQueryService
{
    Task<PagedList<ReceivableDto>> SearchAsync(ReceivableSearchCriteria criteria, CancellationToken ct);

    // Hai thao tác dưới đây dùng CÙNG MỘT bộ lọc và thứ tự với SearchAsync (Page/PageSize bị bỏ qua) — xuất danh sách nợ (docs/contracts/exports.md §1)
    // và màn danh sách dựng truy vấn ở MỘT chỗ, nếu không tệp xuất không khớp thứ người dùng đang nhìn.
    Task<int> CountAsync(ReceivableFilter filter, CancellationToken ct);

    // Đọc theo LÔ, giữ thứ tự sắp xếp của danh sách, tối đa maxRows dòng — không nạp toàn bộ kết quả.
    IAsyncEnumerable<ReceivableDto> StreamAsync(ReceivableSearchCriteria criteria, int maxRows, CancellationToken ct);

    // Ba tổng của TOÀN BỘ khoản khớp bộ lọc, mọi trang.
    Task<ReceivableTotalsDto> GetTotalsAsync(ReceivableFilter filter, CancellationToken ct);

    // Học sinh còn nợ nhiều nhất (Q-63): một dòng mỗi học sinh, cộng dồn mọi tháng, mọi lớp, chỉ khoản còn nợ > 0; còn nợ giảm dần, hoà thì họ tên rồi id.
    Task<IReadOnlyList<TopDebtorDto>> GetTopDebtorsAsync(int limit, CancellationToken ct);

    Task<ReceivableDto?> FindByIdAsync(Guid id, CancellationToken ct);

    // Giao dịch thu chưa huỷ của khoản, mới nhất trước. null = không có khoản đó trong trung tâm này (khác danh sách rỗng).
    Task<IReadOnlyList<PaymentDto>?> GetPaymentsAsync(Guid receivableId, CancellationToken ct);

    // Mọi lớp chưa xoá, theo tên (collation core.vi_vn) rồi id.
    Task<IReadOnlyList<ReceivableClassOptionDto>> GetClassOptionsAsync(CancellationToken ct);

    // Học sinh chưa xoá (mọi trạng thái), khớp họ tên (không phân biệt hoa/thường và dấu), theo họ tên; tối đa `limit` dòng.
    Task<IReadOnlyList<ReceivableStudentOptionDto>> SearchStudentOptionsAsync(string? searchText, int limit, CancellationToken ct);
}
