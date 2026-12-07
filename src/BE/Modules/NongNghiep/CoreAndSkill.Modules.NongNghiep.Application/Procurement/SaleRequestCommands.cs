using CoreAndSkill.Core.Application.Audit;
using CoreAndSkill.Core.Application.Common;
using CoreAndSkill.Core.Application.Common.Cqrs;
using CoreAndSkill.Core.Application.Common.Interfaces;
using CoreAndSkill.Core.Domain.Common;
using CoreAndSkill.Modules.NongNghiep.Application.Common;
using CoreAndSkill.Modules.NongNghiep.Application.Households;
using CoreAndSkill.Modules.NongNghiep.Application.Seasons;
using CoreAndSkill.Modules.NongNghiep.Application.Stock;
using CoreAndSkill.Modules.NongNghiep.Domain.Procurement;
using CoreAndSkill.Modules.NongNghiep.Domain.Seasons;
using CoreAndSkill.Modules.NongNghiep.Domain.Stock;
using FluentValidation;
using MediatR;

namespace CoreAndSkill.Modules.NongNghiep.Application.Procurement;

// POST /api/v1/nong-nghiep/sale-requests — docs/contracts/du-an/sale-requests.md §4. Nông hộ gửi (tài khoản liên kết: `HouseholdId` vắng hay trùng hộ của mình — hộ khác là 404, ADR-0179 quyết định 5.1); nhân viên chọn nông hộ.
// Sản phẩm là sản phẩm chính của mùa vụ, nhóm sản xuất lấy từ mùa vụ (YCBH-AC-01.3). Guid vắng là Guid rỗng; ô số, ngày vắng là null.
public sealed record CreateSaleRequestCommand(
    Guid SeasonId,
    Guid? HouseholdId,
    Guid PlotId,
    decimal? Quantity,
    DateOnly? ExpectedHarvestDate,
    string? Note) : ICommand<CreatedIdDto>;

// POST /api/v1/nong-nghiep/sale-requests/{id}/confirm — §5.
public sealed record ConfirmSaleRequestCommand(Guid Id, string? Version) : ICommand;

// POST /api/v1/nong-nghiep/sale-requests/{id}/reject — §6. Lý do bắt buộc (YCBH-TB-01).
public sealed record RejectSaleRequestCommand(Guid Id, string? Reason, string? Version) : ICommand;

internal sealed class CreateSaleRequestCommandValidator : AbstractValidator<CreateSaleRequestCommand>
{
    public CreateSaleRequestCommandValidator()
    {
        RuleFor(x => x.SeasonId).RequiredId();
        RuleFor(x => x.PlotId).RequiredId();

        RuleFor(x => x.Quantity)
            .Cascade(CascadeMode.Stop)
            .Must(quantity => quantity is not null).WithErrorCode(CommonErrors.Required.Code)
            .Must(quantity => SaleRequest.IsValidQuantity(quantity!.Value) && decimal.Round(quantity.Value, SaleRequestRules.MaxQuantityDecimals) == quantity.Value)
            .WithErrorCode(CommonErrors.Format.Code);

        RuleFor(x => x.Note).OptionalText(SaleRequest.NoteMaxLength);
    }
}

internal sealed class RejectSaleRequestCommandValidator : AbstractValidator<RejectSaleRequestCommand>
{
    public RejectSaleRequestCommandValidator()
        => RuleFor(x => x.Reason)
            .Cascade(CascadeMode.Stop)
            .Must(reason => !string.IsNullOrWhiteSpace(reason)).WithErrorCode(SaleRequestDomainErrors.ReasonRequired.Code)
            .MaximumLength(SaleRequest.RejectReasonMaxLength).WithErrorCode(CommonErrors.MaxLength.Code);
}

internal static class SaleRequestAudit
{
    public static AuditEntry Of(string action, SaleRequest request, object? after = null)
        => CatalogAudit.Of(SaleRequestRules.AuditSlug, action, request.Id, request.Code, after ?? new { code = request.Code, status = request.Status });
}

internal sealed class CreateSaleRequestCommandHandler(
    ISaleRequestRepository requests, IProcurementLookup lookup, IHouseholdScope scope, TimeProvider time, IAuditTrail audit, IStockNumbering numbering)
    : IRequestHandler<CreateSaleRequestCommand, Result<CreatedIdDto>>
{
    public async Task<Result<CreatedIdDto>> Handle(CreateSaleRequestCommand command, CancellationToken ct)
    {
        // ADR-0179 quyết định 5.1: tài khoản liên kết để trống ô hộ thì ghi hộ của phạm vi; khác hộ đó thì như hộ không tồn tại. Nhân viên phải chọn nông hộ.
        Guid householdId;
        if (scope.IsRestricted)
        {
            householdId = scope.HouseholdId!.Value;
            if (command.HouseholdId is { } given && given != householdId)
                return Result.Failure<CreatedIdDto>(CatalogFailures.At("HouseholdId", SaleRequestErrors.HouseholdNotFound));
        }
        else if (command.HouseholdId is { } given && given != Guid.Empty)
        {
            householdId = given;
        }
        else
        {
            return Result.Failure<CreatedIdDto>(CatalogFailures.At("HouseholdId", CommonErrors.Required));
        }

        var season = await lookup.FindSeasonAsync(command.SeasonId, ct);
        if (season is null)
            return Result.Failure<CreatedIdDto>(CatalogFailures.At("SeasonId", SaleRequestErrors.SeasonNotFound));

        if (season.Status is SeasonStatus.Completed or SeasonStatus.Cancelled)
            return Result.Failure<CreatedIdDto>(CatalogFailures.At("SeasonId", SaleRequestErrors.SeasonInvalidStatus.WithParams(("Status", season.Status))));

        if (season.MainProductId is not { } productId)
            return Result.Failure<CreatedIdDto>(CatalogFailures.At("SeasonId", SaleRequestErrors.SeasonNoProduct));

        var household = await lookup.FindHouseholdAsync(householdId, ct);
        if (household is null)
            return Result.Failure<CreatedIdDto>(CatalogFailures.At("HouseholdId", SaleRequestErrors.HouseholdNotFound));

        if (household.ProductionGroupId != season.ProductionGroupId)
            return Result.Failure<CreatedIdDto>(CatalogFailures.At("HouseholdId", SaleRequestErrors.HouseholdNotInGroup));

        // YCBH-AC-01.7: vườn không thuộc mùa vụ (hay không phải của hộ) → từ chối YCBH-TB-03.
        if (!await lookup.PlotInSeasonAsync(season.Id, household.Id, command.PlotId, ct))
            return Result.Failure<CreatedIdDto>(CatalogFailures.At("PlotId", SaleRequestErrors.PlotNotInSeason));

        var product = (await lookup.FindProductsAsync([productId], ct)).FirstOrDefault();
        if (product is null)
            return Result.Failure<CreatedIdDto>(CatalogFailures.At("SeasonId", SaleRequestErrors.SeasonNoProduct));

        // Mã `YCBH-<năm>-<4 chữ số>` từ bộ đếm của module (ADR-0180 quyết định 4.6) — cùng giao dịch của lệnh.
        var code = await numbering.NextYearlyAsync(StockItemKinds.Produce, SequenceKeys.SaleRequest, SaleRequestRules.CodePrefix, ct);
        var name = $"{household.Code} – {season.Name}";
        var refs = new SaleRequestRefs(season.ProductionGroupId, season.Id, household.Id, command.PlotId, product.Id, product.Unit);
        var content = new SaleRequestContent(command.Quantity!.Value, command.ExpectedHarvestDate, command.Note);

        // Ngày gửi = hôm nay giờ Việt Nam (YCBH-AC-01.4); phiếu mới luôn Chờ tiếp nhận. Không chặn trùng (mùa vụ, vườn) — YCBH-AC-01.8.
        var created = SaleRequest.Create(code, name, refs, content, SeasonLaunching.Today(time));
        if (created.IsFailure)
            return Result.Failure<CreatedIdDto>(created.Error!.Code == SaleRequestDomainErrors.QuantityInvalid.Code ? CatalogFailures.At("Quantity", created.Error) : created.Error);

        var request = created.Value;
        await requests.AddAsync(request, ct);
        audit.Record(SaleRequestAudit.Of(CatalogAudit.Create, request, new { code = request.Code, householdId = request.HouseholdId, seasonId = request.SeasonId, quantity = request.Quantity }));
        return Result.Success(new CreatedIdDto(request.Id));
    }
}

internal sealed class ConfirmSaleRequestCommandHandler(
    ISaleRequestRepository requests, IHouseholdScope scope, ICurrentUser currentUser, TimeProvider time, IAuditTrail audit)
    : IRequestHandler<ConfirmSaleRequestCommand, Result>
{
    public async Task<Result> Handle(ConfirmSaleRequestCommand command, CancellationToken ct)
    {
        // YCBH-AC-03.2, YCBH-BR-02: Nông hộ không xác nhận, kể cả khi vai trò có `confirm`.
        if (scope.IsRestricted)
            return Result.Failure(ScopeErrors.LinkedAccountReadOnly);

        var request = await requests.FindByIdAsync(command.Id, ct);
        if (request is null)
            return Result.Failure(SaleRequestErrors.NotFound);

        if (!ProcurementVersion.TryParse(command.Version, out var version))
            return Result.Failure(CommonErrors.ConcurrencyConflict);

        requests.SetExpectedVersion(request, version);

        var confirmed = request.Confirm(currentUser.UserId ?? Guid.Empty, currentUser.UserName, time.GetUtcNow());
        if (confirmed.IsFailure)
            return confirmed;

        audit.Record(SaleRequestAudit.Of(SaleRequestRules.ConfirmAction, request));
        return Result.Success();
    }
}

internal sealed class RejectSaleRequestCommandHandler(
    ISaleRequestRepository requests, IHouseholdScope scope, ICurrentUser currentUser, TimeProvider time, IAuditTrail audit)
    : IRequestHandler<RejectSaleRequestCommand, Result>
{
    public async Task<Result> Handle(RejectSaleRequestCommand command, CancellationToken ct)
    {
        if (scope.IsRestricted)
            return Result.Failure(ScopeErrors.LinkedAccountReadOnly);

        var request = await requests.FindByIdAsync(command.Id, ct);
        if (request is null)
            return Result.Failure(SaleRequestErrors.NotFound);

        if (!ProcurementVersion.TryParse(command.Version, out var version))
            return Result.Failure(CommonErrors.ConcurrencyConflict);

        requests.SetExpectedVersion(request, version);

        var rejected = request.Reject(command.Reason, currentUser.UserId ?? Guid.Empty, currentUser.UserName, time.GetUtcNow());
        if (rejected.IsFailure)
            return rejected;

        audit.Record(SaleRequestAudit.Of(SaleRequestRules.RejectAction, request, new { code = request.Code, status = request.Status, reason = request.RejectReason }));
        return Result.Success();
    }
}
