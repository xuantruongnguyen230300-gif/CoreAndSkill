using CoreAndSkill.Core.Application.Audit;
using CoreAndSkill.Core.Application.Common;
using CoreAndSkill.Core.Application.Common.Cqrs;
using CoreAndSkill.Core.Application.Common.Paging;
using CoreAndSkill.Core.Domain.Common;
using CoreAndSkill.Modules.NongNghiep.Application.Attachments;
using CoreAndSkill.Modules.NongNghiep.Application.Common;
using CoreAndSkill.Modules.NongNghiep.Domain.Stock;
using FluentValidation;
using MediatR;

namespace CoreAndSkill.Modules.NongNghiep.Application.Stock;

// Kiểm kê kho — docs/contracts/du-an/material-stocktakes.md.

public static class StocktakeErrors
{
    public static readonly Error NotFound = new(
        "NONGNGHIEP.STOCKTAKE.NOT_FOUND", "Không tìm thấy đợt kiểm kê.", ErrorType.NotFound);

    // VTKK-TB-03. messageParams.DocNo.
    public static readonly Error ActiveExists = new(
        "NONGNGHIEP.STOCKTAKE.ACTIVE_EXISTS", "Kho đang có đợt kiểm kê dở ({DocNo}).", ErrorType.BusinessRule);

    // Dòng không khớp dòng tồn hiện hành khác 0 nào của kho — không thêm dòng ngoài sổ (người dùng chốt 2026-12-02). Không messageParams.
    public static readonly Error LineNotInBook = new(
        "NONGNGHIEP.STOCKTAKE.LINE_NOT_IN_BOOK", "Dòng kiểm kê không có trong sổ sách của kho; lấy lại dữ liệu sổ sách.", ErrorType.Validation);

    // VTKK-TB-04. messageParams: ItemCode, LotNo, BookQuantity, CurrentQuantity.
    public static readonly Error StaleBook = new(
        "NONGNGHIEP.STOCKTAKE.STALE_BOOK", "Tồn sổ của {ItemCode} (lô {LotNo}) đã đổi từ lúc lấy sổ sách ({BookQuantity} → {CurrentQuantity}); lấy lại sổ sách.", ErrorType.BusinessRule);
}

public static class StocktakeRules
{
    public static readonly IReadOnlyList<string> SortByAllowlist = ["docNo", "name", "warehouseName", "status", "stocktakeAt", "lineCount", "createdAt"];

    public const string DefaultSortBy = "stocktakeAt";

    public const string AuditSlug = "stocktake";

    public const string BalanceAction = "balance";
}

public sealed record StocktakeLineRequest(
    string? ItemType, Guid? ItemId, string? LotNo, Guid? SeasonId, decimal? BookQuantity, decimal? ActualQuantity, string? Reason, Guid? GradeId = null);

public sealed record CreateStocktakeCommand(
    string ItemKind, Guid? WarehouseId, string? Name, DateTimeOffset? StocktakeAt, string? Note, IReadOnlyList<StocktakeLineRequest>? Lines, IReadOnlyList<Guid?>? AttachmentIds = null) : ICommand<StockDocumentCreatedDto>;

public sealed record UpdateStocktakeCommand(
    string ItemKind, Guid Id, string? Name, DateTimeOffset? StocktakeAt, string? Note, IReadOnlyList<StocktakeLineRequest>? Lines, string? Version, IReadOnlyList<Guid?>? AttachmentIds = null) : ICommand;

public sealed record DeleteStocktakeCommand(string ItemKind, Guid Id) : ICommand;

public sealed record BalanceStocktakeCommand(string ItemKind, Guid Id) : ICommand<BalancedStocktakeResult>;

public sealed record GetStocktakeBookDataQuery(string ItemKind, Guid? WarehouseId, string? ItemType) : IQuery<IReadOnlyList<StocktakeBookLineDto>>;

public sealed record GetStocktakesListQuery(
    string ItemKind = StockItemKinds.Material,
    int Page = 1,
    int PageSize = 20,
    string? SortBy = null,
    bool SortDescending = true,
    string? SearchText = null,
    IReadOnlyList<Guid>? WarehouseId = null,
    IReadOnlyList<string>? Status = null) : IOrgListQuery, IQuery<PagedList<StocktakeDto>>;

public sealed record GetStocktakeByIdQuery(string ItemKind, Guid Id) : IQuery<StocktakeDto>;

internal static class StocktakeRuleSet
{
    public static void AddRules<T>(
        AbstractValidator<T> validator,
        Func<T, string?> name,
        Func<T, DateTimeOffset?> at,
        Func<T, string?> note,
        Func<T, IReadOnlyList<StocktakeLineRequest>?> lines)
    {
        validator.RuleFor(x => name(x)!)
            .Must(n => !string.IsNullOrWhiteSpace(n)).WithErrorCode(CommonErrors.Required.Code)
            .MaximumLength(Stocktake.NameMaxLength).WithErrorCode(CommonErrors.MaxLength.Code)
            .OverridePropertyName("Name");
        validator.RuleFor(x => at(x)).Must(a => a is not null).WithErrorCode(CommonErrors.Required.Code).OverridePropertyName("StocktakeAt");
        validator.RuleFor(x => note(x)).MaximumLength(Stocktake.NoteMaxLength).WithErrorCode(CommonErrors.MaxLength.Code).OverridePropertyName("Note");
        validator.RuleFor(x => lines(x))
            .Must(l => l is { Count: > 0 }).WithErrorCode(CommonErrors.Required.Code)
            .Must(l => l is null || l.Count <= Stocktake.MaxLines).WithErrorCode(CommonErrors.MaxItems.Code)
            .OverridePropertyName("Lines");
    }
}

internal sealed class CreateStocktakeCommandValidator : AbstractValidator<CreateStocktakeCommand>
{
    public CreateStocktakeCommandValidator()
    {
        RuleFor(x => x.WarehouseId).Must(id => id is not null && id != Guid.Empty).WithErrorCode(CommonErrors.Required.Code);
        StocktakeRuleSet.AddRules(this, x => x.Name, x => x.StocktakeAt, x => x.Note, x => x.Lines);
        AttachmentRules.AddRules(this, x => x.AttachmentIds);
    }
}

internal sealed class UpdateStocktakeCommandValidator : AbstractValidator<UpdateStocktakeCommand>
{
    public UpdateStocktakeCommandValidator()
    {
        StocktakeRuleSet.AddRules(this, x => x.Name, x => x.StocktakeAt, x => x.Note, x => x.Lines);
        AttachmentRules.AddRules(this, x => x.AttachmentIds);
    }
}

internal sealed class GetStocktakeBookDataQueryValidator : AbstractValidator<GetStocktakeBookDataQuery>
{
    public GetStocktakeBookDataQueryValidator()
    {
        RuleFor(x => x.WarehouseId).Must(id => id is not null && id != Guid.Empty).WithErrorCode(CommonErrors.Required.Code);
        RuleFor(x => x.ItemType!).Must(t => StockItemTypes.All.Contains(t)).When(x => x.ItemType is not null).WithErrorCode(CommonErrors.Format.Code).OverridePropertyName("ItemType");
    }
}

// Kiểm các dòng kiểm kê: mặt hàng, mùa vụ, lô theo cấu hình; số đếm ≥ 0; chênh ≠ 0 bắt buộc lý do. Hạn sử dụng lấy từ lô trong sổ (không do người dùng nhập).
internal static class StocktakeLineResolver
{
    public static async Task<(List<StocktakeLineInput> Lines, List<(string, Error)> Errors)> ResolveAsync(
        string itemKind, Guid warehouseId, IReadOnlyList<StocktakeLineRequest> requests, WarehouseConfig config, IStockLookup lookup, CancellationToken ct)
    {
        var errors = new List<(string, Error)>();
        var itemKeys = requests
            .Where(r => r.ItemType is not null && r.ItemId is { } id && id != Guid.Empty && StockItemTypes.IsOfKind(itemKind, r.ItemType))
            .Select(r => (r.ItemType!, r.ItemId!.Value))
            .Distinct()
            .ToList();
        var items = await lookup.FindItemsAsync(itemKind, itemKeys, ct);
        var seasons = config.TrackBySeason
            ? await lookup.FindExistingSeasonsAsync([.. requests.Select(r => r.SeasonId).OfType<Guid>().Where(id => id != Guid.Empty).Distinct()], ct)
            : new HashSet<Guid>();
        var grades = await StockGradeRules.LoadAsync(config, requests.Select(r => r.GradeId), lookup, ct);

        var pending = new List<(int Index, StockItemRef Item, StocktakeLineRequest Request, string? Lot, Guid? Season, Guid? Grade)>();
        for (var i = 0; i < requests.Count; i++)
        {
            var r = requests[i];
            var path = $"Lines[{i}]";
            var before = errors.Count;

            if (string.IsNullOrWhiteSpace(r.ItemType))
                errors.Add(($"{path}.ItemType", CommonErrors.Required));
            else if (!StockItemTypes.IsOfKind(itemKind, r.ItemType))
                errors.Add(($"{path}.ItemType", CommonErrors.Format));

            StockItemRef? item = null;
            if (r.ItemId is null || r.ItemId == Guid.Empty)
                errors.Add(($"{path}.ItemId", CommonErrors.Required));
            else if (r.ItemType is not null && StockItemTypes.IsOfKind(itemKind, r.ItemType) && !items.TryGetValue((r.ItemType, r.ItemId.Value), out item))
                errors.Add(($"{path}.ItemId", StockErrors.ItemNotFound));

            if (r.ActualQuantity is null)
                errors.Add(($"{path}.ActualQuantity", CommonErrors.Required));
            else if (r.ActualQuantity < 0m || r.ActualQuantity > Stocktake.MaxQuantity || decimal.Round(r.ActualQuantity.Value, 4) != r.ActualQuantity.Value)
                errors.Add(($"{path}.ActualQuantity", CommonErrors.Format));

            var book = r.BookQuantity ?? 0m;
            if (Math.Abs(book) > Stocktake.MaxQuantity || decimal.Round(book, 4) != book)
                errors.Add(($"{path}.BookQuantity", CommonErrors.Format));

            string? lot = null;
            if (config.TrackByLot)
            {
                lot = CoreAndSkill.Modules.NongNghiep.Domain.Common.TextNormalizer.NormalizeOptional(r.LotNo);
                if (lot is null)
                    errors.Add(($"{path}.LotNo", CommonErrors.Required));
                else if (lot.Length > StockDocumentLine.LotNoMaxLength)
                    errors.Add(($"{path}.LotNo", CommonErrors.MaxLength.WithParams(("MaxLength", StockDocumentLine.LotNoMaxLength))));
            }

            Guid? season = null;
            if (config.TrackBySeason)
            {
                if (r.SeasonId is null || r.SeasonId == Guid.Empty)
                    errors.Add(($"{path}.SeasonId", CommonErrors.Required));
                else if (!seasons.Contains(r.SeasonId.Value))
                    errors.Add(($"{path}.SeasonId", StockErrors.SeasonNotFound));
                else
                    season = r.SeasonId;
            }

            var grade = await StockGradeRules.CheckAsync(config, r.GradeId, grades, $"{path}.GradeId", errors);

            var reason = CoreAndSkill.Modules.NongNghiep.Domain.Common.TextNormalizer.NormalizeOptional(r.Reason);
            if (reason is { Length: > Stocktake.ReasonMaxLength })
                errors.Add(($"{path}.Reason", CommonErrors.MaxLength.WithParams(("MaxLength", Stocktake.ReasonMaxLength))));

            if (r.ActualQuantity is { } actual && actual != book && reason is null)
                errors.Add(($"{path}.Reason", ReasonRequiredError));

            if (errors.Count == before && item is not null)
                pending.Add((i, item, r, lot, season, grade));
        }

        // Không thêm dòng ngoài sổ: mỗi dòng hợp lệ phải khớp một dòng tồn hiện hành khác 0 của kho theo đúng chiều `book-data` trả (card material-stocktakes.md §0, §5).
        if (pending.Count > 0)
        {
            var book = await lookup.FindNonZeroBalanceDimensionsAsync(warehouseId, [.. pending.Select(p => p.Item.Id).Distinct()], ct);
            foreach (var p in pending)
            {
                if (!book.Contains(new StockDimension(warehouseId, p.Item.ItemType, p.Item.Id, p.Lot, p.Season, p.Grade)))
                    errors.Add(($"Lines[{p.Index}]", StocktakeErrors.LineNotInBook));
            }
        }

        if (errors.Count > 0)
            return ([], errors);

        var dims =pending.Select(p => new StockDimension(warehouseId, p.Item.ItemType, p.Item.Id, p.Lot, p.Season, p.Grade)).Distinct().ToList();
        var expiries = config.TrackExpiry ? await lookup.FindLotExpiriesAsync(dims, ct) : new Dictionary<StockDimension, DateOnly>();

        var lines = new List<StocktakeLineInput>(pending.Count);
        foreach (var (_, item, r, lot, season, grade) in pending)
        {
            DateOnly? expiry = expiries.TryGetValue(new StockDimension(warehouseId, item.ItemType, item.Id, lot, season, grade), out var e) ? e : null;
            lines.Add(new StocktakeLineInput(
                item.ItemType, item.Id, item.Code, item.Name, item.BaseUnit, lot, expiry, season, grade, r.BookQuantity ?? 0m, r.ActualQuantity!.Value,
                CoreAndSkill.Modules.NongNghiep.Domain.Common.TextNormalizer.NormalizeOptional(r.Reason)));
        }

        return (lines, errors);
    }

    private static readonly Error ReasonRequiredError = StocktakeDomainErrors.ReasonRequired;
}

internal sealed class CreateStocktakeCommandHandler(
    IStocktakeRepository stocktakes,
    IWarehouseConfigStore configs,
    IStockNumbering numbering,
    IStockLookup lookup,
    IDocumentAttachments attachments,
    IAuditTrail audit)
    : IRequestHandler<CreateStocktakeCommand, Result<StockDocumentCreatedDto>>
{
    public async Task<Result<StockDocumentCreatedDto>> Handle(CreateStocktakeCommand command, CancellationToken ct)
    {
        var warehouseId = command.WarehouseId!.Value;
        var errors = new List<(string, Error)>();

        var warehouses = await lookup.FindWarehousesAsync(command.ItemKind, [warehouseId], ct);
        if (!warehouses.TryGetValue(warehouseId, out var warehouse))
            errors.Add(("WarehouseId", StockErrors.WarehouseNotFound));
        else if (!warehouse.IsActive)
            errors.Add(("WarehouseId", StockErrors.WarehouseInactive));

        var config = (await configs.LoadAsync(command.ItemKind, ct)).Config;
        var (lines, lineErrors) = await StocktakeLineResolver.ResolveAsync(command.ItemKind, warehouseId, command.Lines!, config, lookup, ct);
        errors.AddRange(lineErrors);
        if (errors.Count > 0)
            return Result.Failure<StockDocumentCreatedDto>(CatalogFailures.At(errors));

        if (await stocktakes.FindActiveDocNoAsync(warehouseId, null, ct) is { } active)
            return Result.Failure<StockDocumentCreatedDto>(StocktakeErrors.ActiveExists.WithParams(("DocNo", active)));

        var docNo = await numbering.NextDocNoAsync(command.ItemKind, NumberingDocTypes.Stocktake, ct);
        var created = Stocktake.Create(command.ItemKind, docNo, command.Name, warehouseId, command.StocktakeAt!.Value, command.Note, lines);
        if (created.IsFailure)
            return Result.Failure<StockDocumentCreatedDto>(created.Error!);

        var stocktake = created.Value;

        // Tệp đính kèm gắn trong cùng giao dịch lưu đợt kiểm kê: hỏng tệp nào thì cả lần Lưu hỏng (card document-attachments.md §3).
        var attached = await attachments.ApplyAsync(
            AttachmentOwners.Stocktake, stocktake.Id, AttachmentPurposes.ForStocktake(command.ItemKind), command.AttachmentIds, [], ct);
        if (attached.IsFailure)
            return Result.Failure<StockDocumentCreatedDto>(attached.Error!);

        var attachmentsSet = stocktake.SetAttachmentFileIds(attached.Value);
        if (attachmentsSet.IsFailure)
            return Result.Failure<StockDocumentCreatedDto>(attachmentsSet.Error!);

        await stocktakes.AddAsync(stocktake, ct);
        audit.Record(CatalogAudit.Of(StocktakeRules.AuditSlug, CatalogAudit.Create, stocktake.Id, stocktake.DocNo, new { docNo = stocktake.DocNo, warehouseId, lineCount = lines.Count }));
        return Result.Success(new StockDocumentCreatedDto(stocktake.Id, stocktake.DocNo));
    }
}

internal sealed class UpdateStocktakeCommandHandler(
    IStocktakeRepository stocktakes, IWarehouseConfigStore configs, IStockLookup lookup, IDocumentAttachments attachments, IAuditTrail audit)
    : IRequestHandler<UpdateStocktakeCommand, Result>
{
    public async Task<Result> Handle(UpdateStocktakeCommand command, CancellationToken ct)
    {
        var stocktake = await stocktakes.FindByIdAsync(command.ItemKind, command.Id, ct);
        if (stocktake is null)
            return Result.Failure(StocktakeErrors.NotFound);

        if (!uint.TryParse(command.Version, out var version))
            return Result.Failure(CommonErrors.ConcurrencyConflict);

        stocktakes.SetExpectedVersion(stocktake, version);

        if (stocktake.Status != StocktakeStatuses.InProgress)
            return Result.Failure(StocktakeDomainErrors.AlreadyBalanced);

        var config = (await configs.LoadAsync(command.ItemKind, ct)).Config;
        var (lines, errors) = await StocktakeLineResolver.ResolveAsync(command.ItemKind, stocktake.WarehouseId, command.Lines!, config, lookup, ct);
        if (errors.Count > 0)
            return Result.Failure(CatalogFailures.At(errors));

        var updated = stocktake.Update(command.Name, command.StocktakeAt!.Value, command.Note, lines);
        if (updated.IsFailure)
            return updated;

        // Vắng attachmentIds = giữ nguyên danh sách tệp, [] = gỡ hết (card document-attachments.md §3).
        var attached = await attachments.ApplyAsync(
            AttachmentOwners.Stocktake, stocktake.Id, AttachmentPurposes.ForStocktake(command.ItemKind), command.AttachmentIds, stocktake.AttachmentFileIds, ct);
        if (attached.IsFailure)
            return Result.Failure(attached.Error!);

        var attachmentsSet = stocktake.SetAttachmentFileIds(attached.Value);
        if (attachmentsSet.IsFailure)
            return attachmentsSet;

        audit.Record(CatalogAudit.Of(StocktakeRules.AuditSlug, CatalogAudit.Update, stocktake.Id, stocktake.DocNo, new { docNo = stocktake.DocNo, lineCount = lines.Count }));
        return Result.Success();
    }
}

internal sealed class DeleteStocktakeCommandHandler(IStocktakeRepository stocktakes, IAuditTrail audit) : IRequestHandler<DeleteStocktakeCommand, Result>
{
    public async Task<Result> Handle(DeleteStocktakeCommand command, CancellationToken ct)
    {
        var stocktake = await stocktakes.FindByIdAsync(command.ItemKind, command.Id, ct);
        if (stocktake is null)
            return Result.Failure(StocktakeErrors.NotFound);

        var removed = stocktake.Remove();
        if (removed.IsFailure)
            return removed;

        audit.Record(CatalogAudit.Of(StocktakeRules.AuditSlug, CatalogAudit.Delete, stocktake.Id, stocktake.DocNo, new { docNo = stocktake.DocNo }));
        return Result.Success();
    }
}

internal sealed class BalanceStocktakeCommandHandler(IStockPosting posting) : IRequestHandler<BalanceStocktakeCommand, Result<BalancedStocktakeResult>>
{
    public Task<Result<BalancedStocktakeResult>> Handle(BalanceStocktakeCommand command, CancellationToken ct) => posting.BalanceStocktakeAsync(command.ItemKind, command.Id, ct);
}

internal sealed class GetStocktakeBookDataQueryHandler(IWarehouseQueryService warehouses)
    : IRequestHandler<GetStocktakeBookDataQuery, Result<IReadOnlyList<StocktakeBookLineDto>>>
{
    public async Task<Result<IReadOnlyList<StocktakeBookLineDto>>> Handle(GetStocktakeBookDataQuery query, CancellationToken ct)
    {
        var lines = await warehouses.ListBookDataAsync(query.ItemKind, query.WarehouseId!.Value, query.ItemType, ct);
        return lines is null ? Result.Failure<IReadOnlyList<StocktakeBookLineDto>>(WarehouseErrors.NotFound) : Result.Success(lines);
    }
}

internal sealed class GetStocktakesListQueryValidator : OrgListQueryValidator<GetStocktakesListQuery>
{
    public GetStocktakesListQueryValidator()
        : base(StocktakeRules.SortByAllowlist)
    {
        RuleFor(x => x.Status!)
            .Must(values => values is null || values.All(v => StocktakeStatuses.All.Contains(v?.Trim().ToUpperInvariant() ?? string.Empty)))
            .WithErrorCode(CommonErrors.Format.Code)
            .OverridePropertyName("Status");
    }
}

internal sealed class GetStocktakesListQueryHandler(IStocktakeQueryService stocktakes) : IRequestHandler<GetStocktakesListQuery, Result<PagedList<StocktakeDto>>>
{
    public async Task<Result<PagedList<StocktakeDto>>> Handle(GetStocktakesListQuery query, CancellationToken ct)
        => Result.Success(await stocktakes.SearchAsync(
            new StocktakeSearchCriteria(
                query.ItemKind, query.Page, query.PageSize, query.SortBy ?? StocktakeRules.DefaultSortBy, query.SortDescending, query.SearchText,
                query.WarehouseId is null ? [] : [.. query.WarehouseId.Distinct()],
                query.Status is null ? [] : [.. query.Status.Select(v => v.Trim().ToUpperInvariant()).Distinct()]),
            ct));
}

internal sealed class GetStocktakeByIdQueryHandler(IStocktakeQueryService stocktakes) : IRequestHandler<GetStocktakeByIdQuery, Result<StocktakeDto>>
{
    public async Task<Result<StocktakeDto>> Handle(GetStocktakeByIdQuery query, CancellationToken ct)
    {
        var stocktake = await stocktakes.FindByIdAsync(query.ItemKind, query.Id, ct);
        return stocktake is null ? Result.Failure<StocktakeDto>(StocktakeErrors.NotFound) : Result.Success(stocktake);
    }
}
