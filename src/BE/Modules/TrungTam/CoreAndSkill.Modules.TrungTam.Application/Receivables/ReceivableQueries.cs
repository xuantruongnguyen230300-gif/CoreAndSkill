using CoreAndSkill.Core.Application.Common.Cqrs;
using CoreAndSkill.Core.Application.Common.Paging;

namespace CoreAndSkill.Modules.TrungTam.Application.Receivables;

// GET /api/v1/trung-tam/receivables — docs/contracts/du-an/receivables.md. Bốn tham số lọc (HP-US-04):
//  - SearchText: khớp tên học sinh (không phân biệt hoa/thường và dấu) HOẶC mã tham chiếu (không phân biệt hoa/thường);
//  - Month: một ngày bất kỳ của tháng cần xem (chỉ năm, tháng được dùng); vắng = mọi tháng;
//  - ClassId, StudentId: vắng = không lọc;
//  - Status: mã trạng thái nối dấu phẩy ("unpaid,partial"), chọn nhiều là HOẶC; vắng = mọi trạng thái.
// SortBy vắng thì sắp theo tháng giảm dần (ReceivableRules.DefaultSortBy).
public sealed record GetReceivablesListQuery(
    int Page = 1,
    int PageSize = 20,
    string? SortBy = null,
    bool SortDescending = false,
    string? SearchText = null,
    DateOnly? Month = null,
    Guid? ClassId = null,
    Guid? StudentId = null,
    string? Status = null) : IQuery<PagedList<ReceivableDto>>;

// GET /api/v1/trung-tam/receivables/totals — ba tổng của TOÀN BỘ khoản khớp CÙNG bộ lọc với danh sách (không phân trang, không sắp xếp).
public sealed record GetReceivableTotalsQuery(
    string? SearchText = null,
    DateOnly? Month = null,
    Guid? ClassId = null,
    Guid? StudentId = null,
    string? Status = null) : IQuery<ReceivableTotalsDto>;

// GET /api/v1/trung-tam/receivables/top-debtors — học sinh còn nợ nhiều nhất, không tham số (Q-63): ReceivableRules.TopDebtorsLimit dòng.
public sealed record GetTopDebtorsQuery : IQuery<IReadOnlyList<TopDebtorDto>>;

// GET /api/v1/trung-tam/receivables/{id}.
public sealed record GetReceivableByIdQuery(Guid Id) : IQuery<ReceivableDto>;

// GET /api/v1/trung-tam/receivables/{id}/payments — giao dịch thu CHƯA huỷ của khoản, mới nhất trước.
public sealed record GetReceivablePaymentsQuery(Guid ReceivableId) : IQuery<IReadOnlyList<PaymentDto>>;

// GET /api/v1/trung-tam/receivables/class-options — nguồn ô chọn Lớp (searchMode local): mọi lớp chưa xoá, theo tên. Đòi quyền Xem khoản phải thu.
public sealed record GetReceivableClassOptionsQuery : IQuery<IReadOnlyList<ReceivableClassOptionDto>>;

// GET /api/v1/trung-tam/receivables/student-options — nguồn ô chọn Học sinh của bộ lọc (searchMode server), mọi trạng thái học sinh.
public sealed record GetReceivableStudentOptionsQuery(
    string? SearchText = null,
    int Limit = ReceivableRules.StudentOptionsDefaultLimit) : IQuery<IReadOnlyList<ReceivableStudentOptionDto>>;
