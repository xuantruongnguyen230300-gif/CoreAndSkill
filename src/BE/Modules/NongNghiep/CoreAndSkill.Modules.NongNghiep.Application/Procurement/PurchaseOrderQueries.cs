using CoreAndSkill.Core.Application.Common;
using CoreAndSkill.Core.Application.Common.Cqrs;
using CoreAndSkill.Core.Application.Common.Paging;
using CoreAndSkill.Core.Application.Export;
using CoreAndSkill.Core.Domain.Common;
using CoreAndSkill.Modules.NongNghiep.Application.Common;
using CoreAndSkill.Modules.NongNghiep.Domain.Procurement;
using FluentValidation;
using MediatR;

namespace CoreAndSkill.Modules.NongNghiep.Application.Procurement;

// GET /api/v1/nong-nghiep/purchase-orders — docs/contracts/du-an/purchase-orders.md §2. `Status` nhiều giá trị (HOẶC): lặp tham số hoặc nối dấu phẩy (StatusFilter), cùng dạng ở counts và export. Tài khoản liên kết nông hộ chỉ thấy phiếu HOÀN THÀNH của hộ mình (PTM-AC-04.1, 04.3).
public sealed record GetPurchaseOrdersListQuery(
    int Page = 1,
    int PageSize = 20,
    string? SortBy = null,
    bool SortDescending = true,
    string? SearchText = null,
    string? Kind = null,
    IReadOnlyList<string>? Status = null,
    Guid? SeasonId = null,
    Guid? ProductionGroupId = null,
    Guid? HouseholdId = null,
    Guid? ProcurementPlanId = null,
    Guid? ProcurementPeriodId = null,
    int? HarvestRound = null,
    DateOnly? PurchaseFrom = null,
    DateOnly? PurchaseTo = null,
    DateOnly? CompletedFrom = null,
    DateOnly? CompletedTo = null) : IOrgListQuery, IQuery<PagedList<PurchaseOrderDto>>;

// GET /api/v1/nong-nghiep/purchase-orders/counts — §3: số đếm của hai nút chế độ xem, theo CÙNG bộ lọc §2 trừ `kind`.
public sealed record GetPurchaseOrderCountsQuery(
    string? SearchText = null,
    IReadOnlyList<string>? Status = null,
    Guid? SeasonId = null,
    Guid? ProductionGroupId = null,
    Guid? HouseholdId = null,
    Guid? ProcurementPlanId = null,
    Guid? ProcurementPeriodId = null,
    int? HarvestRound = null,
    DateOnly? PurchaseFrom = null,
    DateOnly? PurchaseTo = null,
    DateOnly? CompletedFrom = null,
    DateOnly? CompletedTo = null) : IQuery<PurchaseOrderCountsDto>;

// GET /api/v1/nong-nghiep/purchase-orders/{id} — §4.
public sealed record GetPurchaseOrderByIdQuery(Guid Id) : IQuery<PurchaseOrderDto>;

// GET /api/v1/nong-nghiep/purchase-orders/export — §9. Là ICommand (không phải IQuery) có chủ đích: xuất GHI một dòng nhật ký nên phải nằm trong giao dịch (ADR-0066).
public sealed record ExportPurchaseOrdersCommand(
    string Format = ExportFormats.Csv,
    string? SortBy = null,
    bool SortDescending = true,
    string? SearchText = null,
    string? Kind = null,
    IReadOnlyList<string>? Status = null,
    Guid? SeasonId = null,
    Guid? ProductionGroupId = null,
    Guid? HouseholdId = null,
    Guid? ProcurementPlanId = null,
    Guid? ProcurementPeriodId = null,
    int? HarvestRound = null,
    DateOnly? PurchaseFrom = null,
    DateOnly? PurchaseTo = null,
    DateOnly? CompletedFrom = null,
    DateOnly? CompletedTo = null,
    IReadOnlyList<string>? Columns = null) : ICommand<ExportFile>;

internal static class PurchaseOrderFilterRules
{
    public static void Add<T>(
        AbstractValidator<T> validator,
        Func<T, string?> kind,
        Func<T, IReadOnlyList<string>?> status,
        Func<T, string?> searchText,
        Func<T, DateOnly?> purchaseFrom,
        Func<T, DateOnly?> purchaseTo,
        Func<T, DateOnly?> completedFrom,
        Func<T, DateOnly?> completedTo,
        Func<T, int?> harvestRound)
    {
        validator.RuleFor(x => kind(x))
            .Must(value => value is null || PurchaseOrderKind.All.Contains(value.Trim().ToUpperInvariant())).WithErrorCode(CommonErrors.Format.Code)
            .OverridePropertyName("Kind");

        validator.RuleFor(x => status(x))
            .Must(values => StatusFilter.AreAllowed(values, PurchaseOrderStatus.All)).WithErrorCode(CommonErrors.Format.Code)
            .OverridePropertyName("Status");

        validator.RuleFor(x => searchText(x))
            .MaximumLength(CatalogRules.SearchTextMaxLength).WithErrorCode(CommonErrors.MaxLength.Code)
            .OverridePropertyName("SearchText");

        validator.RuleFor(x => harvestRound(x))
            .Must(value => value is null or (>= 1 and <= PurchaseOrder.MaxHarvestRound)).WithErrorCode(CommonErrors.Format.Code)
            .OverridePropertyName("HarvestRound");

        validator.RuleFor(x => purchaseTo(x))
            .Must((model, value) => value is null || purchaseFrom(model) is not { } start || start <= value).WithErrorCode(CommonErrors.DateRangeInvalid.Code)
            .OverridePropertyName("PurchaseTo");

        validator.RuleFor(x => completedTo(x))
            .Must((model, value) => value is null || completedFrom(model) is not { } start || start <= value).WithErrorCode(CommonErrors.DateRangeInvalid.Code)
            .OverridePropertyName("CompletedTo");
    }

    private static string? Norm(string? value) => string.IsNullOrWhiteSpace(value) ? null : value.Trim().ToUpperInvariant();

    public static PurchaseOrderSearchCriteria From(GetPurchaseOrdersListQuery q)
        => new(q.Page, q.PageSize, q.SortBy ?? PurchaseOrderRules.DefaultSortBy, q.SortDescending, q.SearchText, Norm(q.Kind), StatusFilter.Normalize(q.Status), q.SeasonId, q.ProductionGroupId,
            q.HouseholdId, q.ProcurementPlanId, q.ProcurementPeriodId, q.HarvestRound, q.PurchaseFrom, q.PurchaseTo, q.CompletedFrom, q.CompletedTo);

    // Số đếm bỏ `kind` (mỗi nút đếm một hình thức) và không phân trang.
    public static PurchaseOrderSearchCriteria From(GetPurchaseOrderCountsQuery q, string? kind)
        => new(1, 1, PurchaseOrderRules.DefaultSortBy, true, q.SearchText, kind, StatusFilter.Normalize(q.Status), q.SeasonId, q.ProductionGroupId,
            q.HouseholdId, q.ProcurementPlanId, q.ProcurementPeriodId, q.HarvestRound, q.PurchaseFrom, q.PurchaseTo, q.CompletedFrom, q.CompletedTo);

    // Page/PageSize không đọc ở đường xuất (xuất là xuất cả tập) nên đặt 1/1.
    public static PurchaseOrderSearchCriteria From(ExportPurchaseOrdersCommand c)
        => new(1, 1, c.SortBy ?? PurchaseOrderRules.DefaultSortBy, c.SortDescending, c.SearchText, Norm(c.Kind), StatusFilter.Normalize(c.Status), c.SeasonId, c.ProductionGroupId,
            c.HouseholdId, c.ProcurementPlanId, c.ProcurementPeriodId, c.HarvestRound, c.PurchaseFrom, c.PurchaseTo, c.CompletedFrom, c.CompletedTo);
}

internal sealed class GetPurchaseOrdersListQueryValidator : OrgListQueryValidator<GetPurchaseOrdersListQuery>
{
    public GetPurchaseOrdersListQueryValidator()
        : base(PurchaseOrderRules.SortByAllowlist)
        => PurchaseOrderFilterRules.Add(this, x => x.Kind, x => x.Status, x => x.SearchText, x => x.PurchaseFrom, x => x.PurchaseTo, x => x.CompletedFrom, x => x.CompletedTo, x => x.HarvestRound);
}

internal sealed class GetPurchaseOrderCountsQueryValidator : AbstractValidator<GetPurchaseOrderCountsQuery>
{
    public GetPurchaseOrderCountsQueryValidator()
        => PurchaseOrderFilterRules.Add(this, _ => null, x => x.Status, x => x.SearchText, x => x.PurchaseFrom, x => x.PurchaseTo, x => x.CompletedFrom, x => x.CompletedTo, x => x.HarvestRound);
}

// Bảng cột xuất — đúng các cột của lưới (PTM §1), tiếng Việt cả tiêu đề lẫn giá trị. Khoá `columns` trên dây là khoá kỹ thuật ổn định.
internal static class PurchaseOrderExport
{
    public static readonly ExportDefinition<PurchaseOrderDto> Definition = new(
        "phieu-thu-mua",
        "nong-nghiep.purchase-order.export",
        "nong-nghiep.purchase-order",
        new ExportColumn<PurchaseOrderDto>("name", "Tên phiếu", p => p.Name),
        new ExportColumn<PurchaseOrderDto>("code", "Mã phiếu", p => p.Code),
        new ExportColumn<PurchaseOrderDto>("agriProductName", "Sản phẩm", p => p.AgriProductName),
        new ExportColumn<PurchaseOrderDto>("productionGroupName", "Nhóm sản xuất", p => p.ProductionGroupName),
        new ExportColumn<PurchaseOrderDto>("seasonName", "Mùa vụ", p => p.SeasonName),
        new ExportColumn<PurchaseOrderDto>("procurementPlanName", "Kế hoạch thu mua", p => p.ProcurementPlanName),
        new ExportColumn<PurchaseOrderDto>("procurementPeriodName", "Đợt thu mua", p => p.ProcurementPeriodName),
        new ExportColumn<PurchaseOrderDto>("harvestRound", "Lần thu hoạch", p => ViExportText.Number(p.HarvestRound)),
        new ExportColumn<PurchaseOrderDto>("householdName", "Nông hộ", p => p.HouseholdName),
        new ExportColumn<PurchaseOrderDto>("quantity", "Số lượng", p => ViExportText.Number(p.Quantity)),
        new ExportColumn<PurchaseOrderDto>("totalAmount", "Tổng tiền thanh toán", p => ProcurementExportText.Money(p.TotalAmount)),
        new ExportColumn<PurchaseOrderDto>("debtAmount", "Số tiền còn nợ", p => ProcurementExportText.Money(p.DebtAmount)),
        new ExportColumn<PurchaseOrderDto>("purchaseDate", "Ngày thu mua", p => ProcurementExportText.Date(p.PurchaseDate)),
        new ExportColumn<PurchaseOrderDto>("completedDate", "Ngày hoàn thành", p => ProcurementExportText.Date(p.CompletedDate)),
        new ExportColumn<PurchaseOrderDto>("status", "Trạng thái", p => ProcurementExportText.PurchaseStatus(p.Status)));
}

internal sealed class ExportPurchaseOrdersCommandValidator : AbstractValidator<ExportPurchaseOrdersCommand>
{
    public ExportPurchaseOrdersCommandValidator()
    {
        RuleFor(x => x.Format).ExportFormat();

        RuleFor(x => x.SortBy)
            .Must(sortBy => sortBy is null || PurchaseOrderRules.SortByAllowlist.Contains(sortBy))
            .WithErrorCode(CommonErrors.Format.Code);

        RuleFor(x => x.Columns).ExportColumns(PurchaseOrderExport.Definition.ColumnKeys);

        PurchaseOrderFilterRules.Add(this, x => x.Kind, x => x.Status, x => x.SearchText, x => x.PurchaseFrom, x => x.PurchaseTo, x => x.CompletedFrom, x => x.CompletedTo, x => x.HarvestRound);
    }
}

internal sealed class GetPurchaseOrdersListQueryHandler(IPurchaseOrderQueryService orders)
    : IRequestHandler<GetPurchaseOrdersListQuery, Result<PagedList<PurchaseOrderDto>>>
{
    public async Task<Result<PagedList<PurchaseOrderDto>>> Handle(GetPurchaseOrdersListQuery query, CancellationToken ct)
        => Result.Success(await orders.SearchAsync(PurchaseOrderFilterRules.From(query), ct));
}

internal sealed class GetPurchaseOrderCountsQueryHandler(IPurchaseOrderQueryService orders)
    : IRequestHandler<GetPurchaseOrderCountsQuery, Result<PurchaseOrderCountsDto>>
{
    public async Task<Result<PurchaseOrderCountsDto>> Handle(GetPurchaseOrderCountsQuery query, CancellationToken ct)
    {
        var planned = await orders.CountAsync(PurchaseOrderFilterRules.From(query, PurchaseOrderKind.Planned), ct);
        var other = await orders.CountAsync(PurchaseOrderFilterRules.From(query, PurchaseOrderKind.Other), ct);
        return Result.Success(new PurchaseOrderCountsDto(planned, other));
    }
}

internal sealed class GetPurchaseOrderByIdQueryHandler(IPurchaseOrderQueryService orders)
    : IRequestHandler<GetPurchaseOrderByIdQuery, Result<PurchaseOrderDto>>
{
    public async Task<Result<PurchaseOrderDto>> Handle(GetPurchaseOrderByIdQuery query, CancellationToken ct)
    {
        var order = await orders.FindByIdAsync(query.Id, ct);
        return order is null ? Result.Failure<PurchaseOrderDto>(PurchaseOrderErrors.NotFound) : Result.Success(order);
    }
}

internal sealed class ExportPurchaseOrdersCommandHandler(IPurchaseOrderQueryService orders, ExportExecutor executor)
    : IRequestHandler<ExportPurchaseOrdersCommand, Result<ExportFile>>
{
    public async Task<Result<ExportFile>> Handle(ExportPurchaseOrdersCommand command, CancellationToken ct)
    {
        var criteria = PurchaseOrderFilterRules.From(command);

        return await executor.ExecuteAsync(
            PurchaseOrderExport.Definition,
            new ExportRequest(command.Format, command.Columns),
            [
                new("sortBy", criteria.SortBy),
                new("sortDescending", criteria.SortDescending),
                new("searchText", criteria.SearchText),
                new("kind", criteria.Kind),
                new("status", StatusFilter.ForAudit(criteria.Statuses)),
                new("seasonId", criteria.SeasonId),
                new("productionGroupId", criteria.ProductionGroupId),
                new("householdId", criteria.HouseholdId),
                new("procurementPlanId", criteria.ProcurementPlanId),
                new("procurementPeriodId", criteria.ProcurementPeriodId),
                new("harvestRound", criteria.HarvestRound),
                new("purchaseFrom", criteria.PurchaseFrom),
                new("purchaseTo", criteria.PurchaseTo),
                new("completedFrom", criteria.CompletedFrom),
                new("completedTo", criteria.CompletedTo),
            ],
            token => orders.CountAsync(criteria, token),
            (maxRows, token) => orders.StreamAsync(criteria, maxRows, token),
            ct);
    }
}
