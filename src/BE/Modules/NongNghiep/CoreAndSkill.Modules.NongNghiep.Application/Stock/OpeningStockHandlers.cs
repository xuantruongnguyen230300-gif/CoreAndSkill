using CoreAndSkill.Core.Application.Audit;
using CoreAndSkill.Core.Application.Common;
using CoreAndSkill.Core.Application.Common.Cqrs;
using CoreAndSkill.Core.Application.Common.Interfaces;
using CoreAndSkill.Core.Application.Common.Paging;
using CoreAndSkill.Core.Domain.Common;
using CoreAndSkill.Modules.NongNghiep.Application.Attachments;
using CoreAndSkill.Modules.NongNghiep.Application.Common;
using CoreAndSkill.Modules.NongNghiep.Domain.Stock;
using FluentValidation;
using MediatR;

namespace CoreAndSkill.Modules.NongNghiep.Application.Stock;

// Tồn đầu kỳ và kết chuyển năm — docs/contracts/du-an/material-opening-stocks.md; ADR-0180 quyết định 6.

public static class OpeningStockErrors
{
    public static readonly Error NotFound = new(
        "NONGNGHIEP.OPENING_STOCK.NOT_FOUND", "Không tìm thấy bản tồn đầu kỳ.", ErrorType.NotFound);

    // VTTK-TB-01.
    public static readonly Error AlreadyDeclared = new(
        "NONGNGHIEP.OPENING_STOCK.ALREADY_DECLARED", "Kho này năm này đã khai báo tồn đầu kỳ.", ErrorType.BusinessRule);

    // VTTK-TB-02.
    public static readonly Error WarehouseHasActivity = new(
        "NONGNGHIEP.OPENING_STOCK.WAREHOUSE_HAS_ACTIVITY", "Kho đã có chứng từ ghi sổ nên không khai báo lần đầu được; dùng phiếu nhập kho.", ErrorType.BusinessRule);

    // VTTK-TB-06.
    public static readonly Error YearRangeInvalid = new(
        "NONGNGHIEP.OPENING_STOCK.YEAR_RANGE_INVALID", "Đến năm phải bằng từ năm cộng một.", ErrorType.BusinessRule);

    // VTTK-TB-07.
    public static readonly Error NoEligibleWarehouse = new(
        "NONGNGHIEP.OPENING_STOCK.NO_ELIGIBLE_WAREHOUSE", "Không có kho nào đã chốt sổ tồn đầu kỳ của năm nguồn.", ErrorType.BusinessRule);

    // VTTK-TB-03. messageParams.Count.
    public static readonly Error PendingDocuments = new(
        "NONGNGHIEP.OPENING_STOCK.PENDING_DOCUMENTS", "Còn {Count} chứng từ chưa ghi sổ của năm nguồn; xử lý trước khi kết chuyển.", ErrorType.BusinessRule);

    public static readonly Error TargetExists = new(
        "NONGNGHIEP.OPENING_STOCK.TARGET_EXISTS", "Kho đã có bản tồn đầu kỳ của năm đích.", ErrorType.BusinessRule);

    public static readonly Error NotEligible = new(
        "NONGNGHIEP.OPENING_STOCK.NOT_ELIGIBLE", "Kho chưa chốt sổ tồn đầu kỳ của năm nguồn.", ErrorType.BusinessRule);
}

public static class OpeningStockRules
{
    public static readonly IReadOnlyList<string> SortByAllowlist = ["fiscalYear", "warehouseCode", "warehouseName", "origin", "status", "declaredAt", "lineCount"];

    public const string DefaultSortBy = "fiscalYear";

    public const string AuditSlug = "opening-stock";

    public const string CloseAction = "close";

    public const string CarryForwardAction = "carry-forward";
}

public sealed record CreateOpeningStockCommand(
    string ItemKind, Guid? WarehouseId, int? FiscalYear, string? Note, IReadOnlyList<StockLineRequest>? Lines, IReadOnlyList<Guid?>? AttachmentIds = null) : ICommand<StockDocumentCreatedDto>;

public sealed record UpdateOpeningStockCommand(
    string ItemKind, Guid Id, string? Note, IReadOnlyList<StockLineRequest>? Lines, string? Version, IReadOnlyList<Guid?>? AttachmentIds = null) : ICommand;

public sealed record DeleteOpeningStockCommand(string ItemKind, Guid Id) : ICommand;

public sealed record CloseOpeningStockCommand(string ItemKind, Guid Id) : ICommand<OpeningCloseResult>;

public sealed record CarryForwardPreviewQuery(string ItemKind, int? FromYear, int? ToYear) : IQuery<CarryForwardPreview>;

// INoTransaction: mỗi kho một giao dịch riêng do dịch vụ ghi sổ mở (VTTK-AC-02.15) — lệnh không bọc một giao dịch chung.
public sealed record CarryForwardCommand(string ItemKind, int? FromYear, int? ToYear, IReadOnlyList<Guid>? WarehouseIds) : ICommand<CarryForwardResultDto>, INoTransaction;

public sealed record CarryForwardResultDto(int DoneCount, int AlreadyDoneCount, int FailedCount, IReadOnlyList<CarryForwardWarehouseResult> Results);

public sealed record GetOpeningStocksListQuery(
    string ItemKind = StockItemKinds.Material,
    int Page = 1,
    int PageSize = 20,
    string? SortBy = null,
    bool SortDescending = true,
    string? SearchText = null,
    int? FiscalYear = null,
    IReadOnlyList<string>? Origin = null,
    IReadOnlyList<string>? Status = null,
    Guid? WarehouseId = null,
    Guid? ResponsibleUserId = null) : IOrgListQuery, IQuery<PagedList<OpeningStockDto>>;

public sealed record GetOpeningStockByIdQuery(string ItemKind, Guid Id) : IQuery<OpeningStockDto>;

internal sealed class CreateOpeningStockCommandValidator : AbstractValidator<CreateOpeningStockCommand>
{
    public CreateOpeningStockCommandValidator()
    {
        RuleFor(x => x.WarehouseId).Must(id => id is not null && id != Guid.Empty).WithErrorCode(CommonErrors.Required.Code);
        RuleFor(x => x.FiscalYear)
            .Cascade(CascadeMode.Stop)
            .Must(y => y is not null).WithErrorCode(CommonErrors.Required.Code)
            .Must(y => y is >= OpeningBalance.MinYear and <= OpeningBalance.MaxYear).WithErrorCode(CommonErrors.Format.Code);
        RuleFor(x => x.Note).MaximumLength(OpeningBalance.NoteMaxLength).WithErrorCode(CommonErrors.MaxLength.Code);
        RuleFor(x => x.Lines).Must(l => l is { Count: > 0 }).WithErrorCode(CommonErrors.Required.Code);
        AttachmentRules.AddRules(this, x => x.AttachmentIds);
    }
}

internal sealed class UpdateOpeningStockCommandValidator : AbstractValidator<UpdateOpeningStockCommand>
{
    public UpdateOpeningStockCommandValidator()
    {
        RuleFor(x => x.Note).MaximumLength(OpeningBalance.NoteMaxLength).WithErrorCode(CommonErrors.MaxLength.Code);
        RuleFor(x => x.Lines).Must(l => l is { Count: > 0 }).WithErrorCode(CommonErrors.Required.Code);
        AttachmentRules.AddRules(this, x => x.AttachmentIds);
    }
}

internal sealed class CarryForwardCommandValidator : AbstractValidator<CarryForwardCommand>
{
    public CarryForwardCommandValidator()
    {
        RuleFor(x => x.FromYear).Must(y => y is not null).WithErrorCode(CommonErrors.Required.Code);
        RuleFor(x => x.ToYear).Must(y => y is not null).WithErrorCode(CommonErrors.Required.Code);
    }
}

internal sealed class CarryForwardPreviewQueryValidator : AbstractValidator<CarryForwardPreviewQuery>
{
    public CarryForwardPreviewQueryValidator()
    {
        RuleFor(x => x.FromYear).Must(y => y is not null).WithErrorCode(CommonErrors.Required.Code);
        RuleFor(x => x.ToYear).Must(y => y is not null).WithErrorCode(CommonErrors.Required.Code);
    }
}

internal sealed class CreateOpeningStockCommandHandler(
    IOpeningStockRepository openings,
    IWarehouseConfigStore configs,
    IStockNumbering numbering,
    IStockLookup lookup,
    IDocumentAttachments attachments,
    TimeProvider time,
    IAuditTrail audit)
    : IRequestHandler<CreateOpeningStockCommand, Result<StockDocumentCreatedDto>>
{
    public async Task<Result<StockDocumentCreatedDto>> Handle(CreateOpeningStockCommand command, CancellationToken ct)
    {
        var warehouseId = command.WarehouseId!.Value;
        var year = command.FiscalYear!.Value;
        var errors = new List<(string, Error)>();

        var warehouses = await lookup.FindWarehousesAsync(command.ItemKind, [warehouseId], ct);
        if (!warehouses.TryGetValue(warehouseId, out var warehouse))
            errors.Add(("WarehouseId", StockErrors.WarehouseNotFound));
        else if (!warehouse.IsActive)
            errors.Add(("WarehouseId", StockErrors.WarehouseInactive));

        var config = (await configs.LoadAsync(command.ItemKind, ct)).Config;
        var context = new StockLineContext(command.ItemKind, config, config.FiscalYearStart(year), IsReceipt: true, IsTransfer: false, RequireWarehouse: false, RequireExpiry: false, TakeExpiryFromLot: false);
        var (lines, lineErrors) = await StockLineResolver.ResolveAsync(command.Lines!, context, lookup, ct);
        errors.AddRange(lineErrors);

        if (errors.Count > 0)
            return Result.Failure<StockDocumentCreatedDto>(CatalogFailures.At(errors));

        if (await openings.ExistsAsync(command.ItemKind, warehouseId, year, ct))
            return Result.Failure<StockDocumentCreatedDto>(OpeningStockErrors.AlreadyDeclared);

        if (await openings.WarehouseHasPostedActivityAsync(warehouseId, ct))
            return Result.Failure<StockDocumentCreatedDto>(OpeningStockErrors.WarehouseHasActivity);

        var docNo = await numbering.NextYearlyAsync(command.ItemKind, SequenceKeys.Opening, SequenceKeys.OpeningPrefix, ct);
        var created = OpeningBalance.Create(command.ItemKind, docNo, warehouseId, year, OpeningOrigins.Initial, time.GetUtcNow(), command.Note, lines);
        if (created.IsFailure)
            return Result.Failure<StockDocumentCreatedDto>(created.Error!);

        var opening = created.Value;

        // Tệp đính kèm gắn trong cùng giao dịch lưu bản tồn: hỏng tệp nào thì cả lần Lưu hỏng (card document-attachments.md §3).
        var attached = await attachments.ApplyAsync(
            AttachmentOwners.OpeningBalance, opening.Id, AttachmentPurposes.ForOpeningStock(command.ItemKind), command.AttachmentIds, [], ct);
        if (attached.IsFailure)
            return Result.Failure<StockDocumentCreatedDto>(attached.Error!);

        var attachmentsSet = opening.SetAttachmentFileIds(attached.Value);
        if (attachmentsSet.IsFailure)
            return Result.Failure<StockDocumentCreatedDto>(attachmentsSet.Error!);

        await openings.AddAsync(opening, ct);
        audit.Record(CatalogAudit.Of(OpeningStockRules.AuditSlug, CatalogAudit.Create, opening.Id, opening.DocNo, new { docNo = opening.DocNo, warehouseId, fiscalYear = year, lineCount = lines.Count }));
        return Result.Success(new StockDocumentCreatedDto(opening.Id, opening.DocNo));
    }
}

internal sealed class UpdateOpeningStockCommandHandler(
    IOpeningStockRepository openings, IWarehouseConfigStore configs, IStockLookup lookup, IDocumentAttachments attachments, IAuditTrail audit)
    : IRequestHandler<UpdateOpeningStockCommand, Result>
{
    public async Task<Result> Handle(UpdateOpeningStockCommand command, CancellationToken ct)
    {
        var opening = await openings.FindByIdAsync(command.ItemKind, command.Id, ct);
        if (opening is null)
            return Result.Failure(OpeningStockErrors.NotFound);

        if (!uint.TryParse(command.Version, out var version))
            return Result.Failure(CommonErrors.ConcurrencyConflict);

        openings.SetExpectedVersion(opening, version);

        if (opening.Status != OpeningStatuses.Draft || opening.Origin != OpeningOrigins.Initial)
            return Result.Failure(OpeningBalanceDomainErrors.AlreadyClosed);

        var config = (await configs.LoadAsync(command.ItemKind, ct)).Config;
        var context = new StockLineContext(command.ItemKind, config, config.FiscalYearStart(opening.FiscalYear), IsReceipt: true, IsTransfer: false, RequireWarehouse: false, RequireExpiry: false, TakeExpiryFromLot: false);
        var (lines, errors) = await StockLineResolver.ResolveAsync(command.Lines!, context, lookup, ct);
        if (errors.Count > 0)
            return Result.Failure(CatalogFailures.At(errors));

        var updated = opening.UpdateDraft(command.Note, lines);
        if (updated.IsFailure)
            return updated;

        // Vắng attachmentIds = giữ nguyên danh sách tệp, [] = gỡ hết (card document-attachments.md §3).
        var attached = await attachments.ApplyAsync(
            AttachmentOwners.OpeningBalance, opening.Id, AttachmentPurposes.ForOpeningStock(command.ItemKind), command.AttachmentIds, opening.AttachmentFileIds, ct);
        if (attached.IsFailure)
            return Result.Failure(attached.Error!);

        var attachmentsSet = opening.SetAttachmentFileIds(attached.Value);
        if (attachmentsSet.IsFailure)
            return attachmentsSet;

        audit.Record(CatalogAudit.Of(OpeningStockRules.AuditSlug, CatalogAudit.Update, opening.Id, opening.DocNo, new { docNo = opening.DocNo, lineCount = lines.Count }));
        return Result.Success();
    }
}

internal sealed class DeleteOpeningStockCommandHandler(IOpeningStockRepository openings, IAuditTrail audit) : IRequestHandler<DeleteOpeningStockCommand, Result>
{
    public async Task<Result> Handle(DeleteOpeningStockCommand command, CancellationToken ct)
    {
        var opening = await openings.FindByIdAsync(command.ItemKind, command.Id, ct);
        if (opening is null)
            return Result.Failure(OpeningStockErrors.NotFound);

        var removed = opening.Remove();
        if (removed.IsFailure)
            return removed;

        audit.Record(CatalogAudit.Of(OpeningStockRules.AuditSlug, CatalogAudit.Delete, opening.Id, opening.DocNo, new { docNo = opening.DocNo }));
        return Result.Success();
    }
}

internal sealed class CloseOpeningStockCommandHandler(IStockPosting posting) : IRequestHandler<CloseOpeningStockCommand, Result<OpeningCloseResult>>
{
    public Task<Result<OpeningCloseResult>> Handle(CloseOpeningStockCommand command, CancellationToken ct) => posting.CloseOpeningAsync(command.ItemKind, command.Id, ct);
}

internal sealed class CarryForwardPreviewQueryHandler(IOpeningStockQueryService openings) : IRequestHandler<CarryForwardPreviewQuery, Result<CarryForwardPreview>>
{
    public async Task<Result<CarryForwardPreview>> Handle(CarryForwardPreviewQuery query, CancellationToken ct)
        => query.ToYear != query.FromYear + 1
            ? Result.Failure<CarryForwardPreview>(OpeningStockErrors.YearRangeInvalid)
            : Result.Success(await openings.PreviewCarryForwardAsync(query.ItemKind, query.FromYear!.Value, ct));
}

internal sealed class CarryForwardCommandHandler(IOpeningStockQueryService openings, IStockPosting posting)
    : IRequestHandler<CarryForwardCommand, Result<CarryForwardResultDto>>
{
    public async Task<Result<CarryForwardResultDto>> Handle(CarryForwardCommand command, CancellationToken ct)
    {
        var from = command.FromYear!.Value;
        var to = command.ToYear!.Value;
        if (to != from + 1)
            return Result.Failure<CarryForwardResultDto>(OpeningStockErrors.YearRangeInvalid);

        // Vắng danh sách kho = mọi kho đủ điều kiện; có danh sách thì chỉ các kho đó (kho không đủ điều kiện nhận NOT_ELIGIBLE ở kết quả từng kho).
        IReadOnlyList<Guid> ids = command.WarehouseIds is { Count: > 0 }
            ? [.. command.WarehouseIds.Distinct().Order()]
            : [.. (await openings.PreviewCarryForwardAsync(command.ItemKind, from, ct)).Eligible.Select(w => w.WarehouseId).Order()];

        if (ids.Count == 0)
            return Result.Failure<CarryForwardResultDto>(OpeningStockErrors.NoEligibleWarehouse);

        var results = await posting.CarryForwardAsync(command.ItemKind, ids, from, to, ct);
        return Result.Success(new CarryForwardResultDto(
            results.Count(r => r.Outcome == CarryForwardOutcomes.Done),
            results.Count(r => r.Outcome == CarryForwardOutcomes.AlreadyDone),
            results.Count(r => r.Outcome == CarryForwardOutcomes.Failed),
            results));
    }
}

internal sealed class GetOpeningStocksListQueryValidator : OrgListQueryValidator<GetOpeningStocksListQuery>
{
    public GetOpeningStocksListQueryValidator()
        : base(OpeningStockRules.SortByAllowlist)
    {
        RuleFor(x => x.Origin!)
            .Must(values => values is null || values.All(v => OpeningOrigins.All.Contains(v?.Trim().ToUpperInvariant() ?? string.Empty)))
            .WithErrorCode(CommonErrors.Format.Code)
            .OverridePropertyName("Origin");

        RuleFor(x => x.Status!)
            .Must(values => values is null || values.All(v => OpeningStatuses.All.Contains(v?.Trim().ToUpperInvariant() ?? string.Empty)))
            .WithErrorCode(CommonErrors.Format.Code)
            .OverridePropertyName("Status");
    }
}

internal sealed class GetOpeningStocksListQueryHandler(IOpeningStockQueryService openings)
    : IRequestHandler<GetOpeningStocksListQuery, Result<PagedList<OpeningStockDto>>>
{
    public async Task<Result<PagedList<OpeningStockDto>>> Handle(GetOpeningStocksListQuery query, CancellationToken ct)
    {
        static IReadOnlyList<string> Normalize(IReadOnlyList<string>? values) => values is null ? [] : [.. values.Select(v => v.Trim().ToUpperInvariant()).Distinct()];

        return Result.Success(await openings.SearchAsync(
            new OpeningStockSearchCriteria(
                query.ItemKind, query.Page, query.PageSize, query.SortBy ?? OpeningStockRules.DefaultSortBy, query.SortDescending, query.SearchText, query.FiscalYear,
                Normalize(query.Origin), Normalize(query.Status), query.WarehouseId, query.ResponsibleUserId),
            ct));
    }
}

internal sealed class GetOpeningStockByIdQueryHandler(IOpeningStockQueryService openings) : IRequestHandler<GetOpeningStockByIdQuery, Result<OpeningStockDto>>
{
    public async Task<Result<OpeningStockDto>> Handle(GetOpeningStockByIdQuery query, CancellationToken ct)
    {
        var opening = await openings.FindByIdAsync(query.ItemKind, query.Id, ct);
        return opening is null ? Result.Failure<OpeningStockDto>(OpeningStockErrors.NotFound) : Result.Success(opening);
    }
}
