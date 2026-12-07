using CoreAndSkill.Core.Application.Common;
using CoreAndSkill.Core.Application.Common.Cqrs;
using CoreAndSkill.Core.Application.Common.Paging;
using CoreAndSkill.Core.Domain.Common;
using CoreAndSkill.Modules.NongNghiep.Application.Common;
using CoreAndSkill.Modules.NongNghiep.Application.Seasons;
using FluentValidation;
using MediatR;

namespace CoreAndSkill.Modules.NongNghiep.Application.Procurement;

// Hai chế độ xem của màn Thu hoạch (TH-BR-04): theo kế hoạch (mỗi dòng một LẦN thu hoạch của mùa vụ) và khác (mỗi dòng một mùa vụ). Mã ASCII trên dây.
public static class HarvestModes
{
    public const string Planned = "PLANNED";
    public const string Other = "OTHER";

    public static readonly IReadOnlyList<string> All = [Planned, Other];
}

// Ba trạng thái của nguồn (TH-BR-01): Chưa diễn ra, Đang tiến hành, Hoàn thành. Bản đầu TÍNH theo ngày (không có nút chuyển — màn chỉ xem).
public static class HarvestStatus
{
    public const string Upcoming = "UPCOMING";
    public const string Running = "RUNNING";
    public const string Completed = "COMPLETED";

    public static readonly IReadOnlyList<string> All = [Upcoming, Running, Completed];
}

// Một dòng màn Thu hoạch (card docs/contracts/du-an/harvests.md §1). Bản đầu CHỈ XEM và TỔNG HỢP từ dữ liệu pha 2 + phiếu thu mua (P4-Q07): lần thu hoạch = kỳ dự báo sản lượng của mùa vụ (đánh số theo ngày bắt đầu),
// sản lượng = tổng số dự báo của các nông hộ; `PurchasedQuantity` = tổng phiếu thu mua ĐÃ HOÀN THÀNH cùng mùa vụ (và cùng lần thu hoạch ở chế độ theo kế hoạch). Tài khoản liên kết nông hộ chỉ cộng dòng của hộ mình (TH-BR-05).
// `Id` là id kỳ dự báo (theo kế hoạch) hay id mùa vụ (khác). Ở chế độ khác: `RoundNo`, `RoundName` là null; `StartDate`, `EndDate` là thời gian thu hoạch dự kiến của mùa vụ; `RoundCount` = số lần thu hoạch (kỳ dự báo) của mùa vụ.
public sealed record HarvestDto(
    string Mode,
    Guid Id,
    Guid ProductionGroupId,
    string? ProductionGroupName,
    Guid SeasonId,
    string? SeasonName,
    int? RoundNo,
    string? RoundName,
    DateOnly StartDate,
    DateOnly EndDate,
    int HouseholdCount,
    int RoundCount,
    decimal? ForecastQuantity,
    decimal PurchasedQuantity,
    string? Unit,
    string Status);

// Một hàng của bảng "Sản lượng theo nông hộ" ở hộp xem (card harvests.md §3): tổng `quantity` và số phiếu thu mua HOÀN THÀNH của một hộ trong lần thu hoạch (hay mùa vụ). Gom nhóm ở SQL.
public sealed record HarvestHouseholdDto(Guid HouseholdId, string? HouseholdCode, string? HouseholdName, decimal PurchasedQuantity, int OrderCount);

// Chi tiết một lần thu hoạch = mọi field của dòng danh sách (HarvestDto) + bảng theo nông hộ. Phẳng một cấp trên dây; `From` dựng từ dòng đã tính để hai nơi không lệch số.
public sealed record HarvestDetailDto(
    string Mode,
    Guid Id,
    Guid ProductionGroupId,
    string? ProductionGroupName,
    Guid SeasonId,
    string? SeasonName,
    int? RoundNo,
    string? RoundName,
    DateOnly StartDate,
    DateOnly EndDate,
    int HouseholdCount,
    int RoundCount,
    decimal? ForecastQuantity,
    decimal PurchasedQuantity,
    string? Unit,
    string Status,
    IReadOnlyList<HarvestHouseholdDto> Households)
{
    public static HarvestDetailDto From(HarvestDto row, IReadOnlyList<HarvestHouseholdDto> households)
        => new(row.Mode, row.Id, row.ProductionGroupId, row.ProductionGroupName, row.SeasonId, row.SeasonName, row.RoundNo, row.RoundName, row.StartDate, row.EndDate,
            row.HouseholdCount, row.RoundCount, row.ForecastQuantity, row.PurchasedQuantity, row.Unit, row.Status, households);
}

public static class HarvestErrors
{
    // 404 cả khi mùa vụ ngoài phạm vi của tài khoản liên kết nông hộ (ADR-0179 quyết định 5.1: như bản ghi không tồn tại).
    public static readonly Error NotFound = new(
        "NONGNGHIEP.HARVEST.NOT_FOUND", "Không tìm thấy lần thu hoạch.", ErrorType.NotFound);
}

public static class HarvestRules
{
    public static readonly IReadOnlyList<string> SortByAllowlist =
        ["startDate", "endDate", "seasonName", "productionGroupName", "roundNo", "householdCount", "forecastQuantity", "purchasedQuantity", "status"];

    public const string DefaultSortBy = "startDate";
}

// Tiêu chí danh sách đã qua kiểm. SearchText khớp tên mùa vụ (và tên lần thu hoạch). Khoảng From/To: dòng khớp khi khoảng ngày của nó GIAO khoảng lọc (TH-AC-01.3). `Today` là hôm nay giờ Việt Nam.
public sealed record HarvestSearchCriteria(
    int Page,
    int PageSize,
    string SortBy,
    bool SortDescending,
    string Mode,
    string? SearchText,
    IReadOnlyList<string> Statuses,
    Guid? SeasonId,
    Guid? ProductionGroupId,
    DateOnly? From,
    DateOnly? To,
    DateOnly Today);

public interface IHarvestQueryService
{
    Task<PagedList<HarvestDto>> SearchAsync(HarvestSearchCriteria criteria, CancellationToken ct);

    // Một dòng như danh sách + bảng theo nông hộ. `id` là id kỳ dự báo (PLANNED) hay id mùa vụ (OTHER); null khi không có hoặc ngoài phạm vi người xem.
    Task<HarvestDetailDto?> FindAsync(Guid id, string mode, DateOnly today, CancellationToken ct);
}

// GET /api/v1/nong-nghiep/harvests — docs/contracts/du-an/harvests.md §2. `Status` nhiều giá trị (HOẶC): lặp tham số hoặc nối dấu phẩy (StatusFilter). KHÔNG có lệnh ghi (TH-AC-02.1: màn không có nút Thêm mới).
public sealed record GetHarvestsListQuery(
    int Page = 1,
    int PageSize = 20,
    string? SortBy = null,
    bool SortDescending = false,
    string Mode = HarvestModes.Planned,
    string? SearchText = null,
    IReadOnlyList<string>? Status = null,
    Guid? SeasonId = null,
    Guid? ProductionGroupId = null,
    DateOnly? From = null,
    DateOnly? To = null) : IOrgListQuery, IQuery<PagedList<HarvestDto>>;

internal sealed class GetHarvestsListQueryValidator : OrgListQueryValidator<GetHarvestsListQuery>
{
    public GetHarvestsListQueryValidator()
        : base(HarvestRules.SortByAllowlist)
    {
        RuleFor(x => x.Mode)
            .Must(mode => HarvestModes.All.Contains(mode?.Trim().ToUpperInvariant() ?? string.Empty)).WithErrorCode(CommonErrors.Format.Code);

        RuleFor(x => x.Status)
            .Must(statuses => StatusFilter.AreAllowed(statuses, HarvestStatus.All)).WithErrorCode(CommonErrors.Format.Code);

        RuleFor(x => x.To)
            .Must((model, value) => value is null || model.From is not { } start || start <= value).WithErrorCode(CommonErrors.DateRangeInvalid.Code);
    }
}

internal sealed class GetHarvestsListQueryHandler(IHarvestQueryService harvests, TimeProvider time)
    : IRequestHandler<GetHarvestsListQuery, Result<PagedList<HarvestDto>>>
{
    public async Task<Result<PagedList<HarvestDto>>> Handle(GetHarvestsListQuery query, CancellationToken ct)
    {
        var criteria = new HarvestSearchCriteria(
            query.Page,
            query.PageSize,
            query.SortBy ?? HarvestRules.DefaultSortBy,
            query.SortDescending,
            query.Mode.Trim().ToUpperInvariant(),
            query.SearchText,
            StatusFilter.Normalize(query.Status),
            query.SeasonId,
            query.ProductionGroupId,
            query.From,
            query.To,
            SeasonLaunching.Today(time));

        return Result.Success(await harvests.SearchAsync(criteria, ct));
    }
}

// GET /api/v1/nong-nghiep/harvests/{id}?mode= — docs/contracts/du-an/harvests.md §3. Hai chế độ cùng dạng uuid nên `Mode` đi kèm id như ở danh sách.
public sealed record GetHarvestByIdQuery(Guid Id, string Mode = HarvestModes.Planned) : IQuery<HarvestDetailDto>;

internal sealed class GetHarvestByIdQueryValidator : AbstractValidator<GetHarvestByIdQuery>
{
    public GetHarvestByIdQueryValidator()
        => RuleFor(x => x.Mode)
            .Must(mode => HarvestModes.All.Contains(mode?.Trim().ToUpperInvariant() ?? string.Empty)).WithErrorCode(CommonErrors.Format.Code);
}

internal sealed class GetHarvestByIdQueryHandler(IHarvestQueryService harvests, TimeProvider time)
    : IRequestHandler<GetHarvestByIdQuery, Result<HarvestDetailDto>>
{
    public async Task<Result<HarvestDetailDto>> Handle(GetHarvestByIdQuery query, CancellationToken ct)
    {
        var detail = await harvests.FindAsync(query.Id, query.Mode.Trim().ToUpperInvariant(), SeasonLaunching.Today(time), ct);
        return detail is null ? Result.Failure<HarvestDetailDto>(HarvestErrors.NotFound) : Result.Success(detail);
    }
}
