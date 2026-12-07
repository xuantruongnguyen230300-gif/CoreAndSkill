using CoreAndSkill.Core.Application.Common;
using CoreAndSkill.Core.Application.Common.Cqrs;
using CoreAndSkill.Core.Application.Common.Paging;
using CoreAndSkill.Core.Application.Export;
using CoreAndSkill.Core.Application.Identity;
using CoreAndSkill.Core.Domain.Common;
using CoreAndSkill.Modules.NongNghiep.Application.Common;
using CoreAndSkill.Modules.NongNghiep.Domain.Procurement;
using FluentValidation;
using MediatR;

namespace CoreAndSkill.Modules.NongNghiep.Application.Procurement;

// GET /api/v1/nong-nghiep/procurement-plans — docs/contracts/du-an/procurement-plans.md §2. `Status` nhiều giá trị (HOẶC): lặp tham số hoặc nối dấu phẩy (StatusFilter). Tài khoản liên kết nông hộ chỉ thấy kế hoạch của nhóm mình (bộ lọc HouseholdScope).
public sealed record GetProcurementPlansListQuery(
    int Page = 1,
    int PageSize = 20,
    string? SortBy = null,
    bool SortDescending = true,
    string? SearchText = null,
    IReadOnlyList<string>? Status = null,
    Guid? ProductionGroupId = null,
    Guid? SeasonId = null,
    DateOnly? From = null,
    DateOnly? To = null) : IOrgListQuery, IQuery<PagedList<ProcurementPlanDto>>;

// GET /api/v1/nong-nghiep/procurement-plans/{id} — §3.
public sealed record GetProcurementPlanByIdQuery(Guid Id) : IQuery<ProcurementPlanDto>;

// GET /api/v1/nong-nghiep/procurement-plans/export — §10. Là ICommand (không phải IQuery) có chủ đích: xuất GHI một dòng nhật ký nên phải nằm trong giao dịch (ADR-0066).
public sealed record ExportProcurementPlansCommand(
    string Format = ExportFormats.Csv,
    string? SortBy = null,
    bool SortDescending = true,
    string? SearchText = null,
    IReadOnlyList<string>? Status = null,
    Guid? ProductionGroupId = null,
    Guid? SeasonId = null,
    DateOnly? From = null,
    DateOnly? To = null,
    IReadOnlyList<string>? Columns = null) : ICommand<ExportFile>;

internal static class ProcurementPlanFilterRules
{
    public static void Add<T>(
        AbstractValidator<T> validator, Func<T, IReadOnlyList<string>?> status, Func<T, DateOnly?> from, Func<T, DateOnly?> to, Func<T, string?> searchText)
    {
        validator.RuleFor(x => status(x)!)
            .Must(values => StatusFilter.AreAllowed(values, ProcurementPlanStatus.All))
            .WithErrorCode(CommonErrors.Format.Code)
            .OverridePropertyName("Status");

        validator.RuleFor(x => searchText(x))
            .MaximumLength(CatalogRules.SearchTextMaxLength).WithErrorCode(CommonErrors.MaxLength.Code)
            .OverridePropertyName("SearchText");

        validator.RuleFor(x => to(x))
            .Must((model, value) => value is null || from(model) is not { } start || start <= value).WithErrorCode(CommonErrors.DateRangeInvalid.Code)
            .OverridePropertyName("To");
    }

    public static IReadOnlyList<string> NormalizeStatuses(IReadOnlyList<string>? values) => StatusFilter.Normalize(values);

    public static ProcurementPlanSearchCriteria From(GetProcurementPlansListQuery query)
        => new(query.Page, query.PageSize, query.SortBy ?? ProcurementPlanRules.DefaultSortBy, query.SortDescending, query.SearchText,
            NormalizeStatuses(query.Status), query.ProductionGroupId, query.SeasonId, query.From, query.To);

    // Page/PageSize không đọc ở đường xuất (xuất là xuất cả tập) nên đặt 1/1.
    public static ProcurementPlanSearchCriteria From(ExportProcurementPlansCommand command)
        => new(1, 1, command.SortBy ?? ProcurementPlanRules.DefaultSortBy, command.SortDescending, command.SearchText,
            NormalizeStatuses(command.Status), command.ProductionGroupId, command.SeasonId, command.From, command.To);
}

internal sealed class GetProcurementPlansListQueryValidator : OrgListQueryValidator<GetProcurementPlansListQuery>
{
    public GetProcurementPlansListQueryValidator()
        : base(ProcurementPlanRules.SortByAllowlist)
        => ProcurementPlanFilterRules.Add(this, x => x.Status, x => x.From, x => x.To, x => x.SearchText);
}

// Bảng cột xuất — đúng các cột của lưới (KHTM §1), tiếng Việt cả tiêu đề lẫn giá trị. Khoá `columns` trên dây là khoá kỹ thuật ổn định.
internal static class ProcurementPlanExport
{
    public static readonly ExportDefinition<ProcurementPlanDto> Definition = new(
        "ke-hoach-thu-mua",
        "nong-nghiep.procurement-plan.export",
        "nong-nghiep.procurement-plan",
        new ExportColumn<ProcurementPlanDto>("name", "Tên kế hoạch", p => p.Name),
        new ExportColumn<ProcurementPlanDto>("productionGroupName", "Nhóm sản xuất", p => p.ProductionGroupName),
        new ExportColumn<ProcurementPlanDto>("seasonName", "Mùa vụ", p => p.SeasonName),
        new ExportColumn<ProcurementPlanDto>("agriProductName", "Sản phẩm nông nghiệp", p => p.AgriProductName),
        new ExportColumn<ProcurementPlanDto>("startDate", "Ngày bắt đầu", p => ProcurementExportText.Date(p.StartDate)),
        new ExportColumn<ProcurementPlanDto>("endDate", "Ngày kết thúc", p => ProcurementExportText.Date(p.EndDate)),
        new ExportColumn<ProcurementPlanDto>("periodCount", "Số đợt thu mua", p => ViExportText.Number(p.PeriodCount)),
        new ExportColumn<ProcurementPlanDto>("status", "Trạng thái", p => ProcurementExportText.PlanStatus(p.Status)));
}

internal sealed class ExportProcurementPlansCommandValidator : AbstractValidator<ExportProcurementPlansCommand>
{
    public ExportProcurementPlansCommandValidator()
    {
        RuleFor(x => x.Format).ExportFormat();

        RuleFor(x => x.SortBy)
            .Must(sortBy => sortBy is null || ProcurementPlanRules.SortByAllowlist.Contains(sortBy))
            .WithErrorCode(CommonErrors.Format.Code);

        RuleFor(x => x.Columns).ExportColumns(ProcurementPlanExport.Definition.ColumnKeys);

        ProcurementPlanFilterRules.Add(this, x => x.Status, x => x.From, x => x.To, x => x.SearchText);
    }
}

internal sealed class GetProcurementPlansListQueryHandler(IProcurementPlanQueryService plans)
    : IRequestHandler<GetProcurementPlansListQuery, Result<PagedList<ProcurementPlanDto>>>
{
    public async Task<Result<PagedList<ProcurementPlanDto>>> Handle(GetProcurementPlansListQuery query, CancellationToken ct)
        => Result.Success(await plans.SearchAsync(ProcurementPlanFilterRules.From(query), ct));
}

// Chi tiết = hàng kế hoạch + các đợt; tên người phụ trách điền qua seam đọc người dùng của Core (một lần cho cả danh sách đợt).
internal sealed class GetProcurementPlanByIdQueryHandler(IProcurementPlanQueryService plans, IUserLookupService users)
    : IRequestHandler<GetProcurementPlanByIdQuery, Result<ProcurementPlanDto>>
{
    public async Task<Result<ProcurementPlanDto>> Handle(GetProcurementPlanByIdQuery query, CancellationToken ct)
    {
        var plan = await plans.FindByIdAsync(query.Id, ct);
        if (plan is null)
            return Result.Failure<ProcurementPlanDto>(ProcurementPlanErrors.NotFound);

        var periods = plan.Periods ?? [];
        var ids = periods.Select(p => p.ResponsibleUserId).Distinct().ToList();
        var names = ids.Count == 0 ? new Dictionary<Guid, string>() : (await users.FindByIdsAsync(ids, ct)).ToDictionary(u => u.Id, u => u.FullName);

        return Result.Success(plan with
        {
            Periods = [.. periods.Select(p => p with { ResponsibleName = names.GetValueOrDefault(p.ResponsibleUserId) })],
        });
    }
}

internal sealed class ExportProcurementPlansCommandHandler(IProcurementPlanQueryService plans, ExportExecutor executor)
    : IRequestHandler<ExportProcurementPlansCommand, Result<ExportFile>>
{
    public async Task<Result<ExportFile>> Handle(ExportProcurementPlansCommand command, CancellationToken ct)
    {
        var criteria = ProcurementPlanFilterRules.From(command);

        return await executor.ExecuteAsync(
            ProcurementPlanExport.Definition,
            new ExportRequest(command.Format, command.Columns),
            [
                new("sortBy", criteria.SortBy),
                new("sortDescending", criteria.SortDescending),
                new("searchText", criteria.SearchText),
                new("productionGroupId", criteria.ProductionGroupId),
                new("seasonId", criteria.SeasonId),
                new("from", criteria.From),
                new("to", criteria.To),
            ],
            token => plans.CountAsync(criteria, token),
            (maxRows, token) => plans.StreamAsync(criteria, maxRows, token),
            ct);
    }
}

// Nhãn tiếng Việt của tệp xuất (hình dạng 9 của luật R8 — chỉ ghi ra tệp, phản hồi API luôn trả MÃ).
internal static class ProcurementExportText
{
    public static string Date(DateOnly date) => date.ToString("dd/MM/yyyy", System.Globalization.CultureInfo.InvariantCulture);

    public static string Date(DateOnly? date) => date is null ? string.Empty : Date(date.Value);

    public static string Money(decimal amount) => amount.ToString("0", System.Globalization.CultureInfo.InvariantCulture);

    public static string PlanStatus(string code) => code switch
    {
        ProcurementPlanStatus.Created => "Khởi tạo",
        ProcurementPlanStatus.InProgress => "Đang tiến hành",
        ProcurementPlanStatus.Completed => "Hoàn thành",
        _ => code,
    };

    public static string PurchaseStatus(string code) => code switch
    {
        PurchaseOrderStatus.Draft => "Lưu nháp",
        PurchaseOrderStatus.Completed => "Hoàn thành",
        _ => code,
    };

    public static string PurchaseKind(string code) => code switch
    {
        PurchaseOrderKind.Planned => "Thu mua theo kế hoạch",
        PurchaseOrderKind.Other => "Thu mua khác",
        _ => code,
    };
}
