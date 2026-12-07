using CoreAndSkill.Core.Application.Audit;
using CoreAndSkill.Core.Application.Common;
using CoreAndSkill.Core.Application.Common.Cqrs;
using CoreAndSkill.Core.Domain.Common;
using CoreAndSkill.Modules.NongNghiep.Application.Attachments;
using CoreAndSkill.Modules.NongNghiep.Application.Common;
using CoreAndSkill.Modules.NongNghiep.Application.Households;
using CoreAndSkill.Modules.NongNghiep.Application.Seasons;
using CoreAndSkill.Modules.NongNghiep.Application.Stock;
using CoreAndSkill.Modules.NongNghiep.Domain.Procurement;
using CoreAndSkill.Modules.NongNghiep.Domain.Stock;
using FluentValidation;
using MediatR;

namespace CoreAndSkill.Modules.NongNghiep.Application.Procurement;

// Một dòng sản phẩm phụ trên dây (PTM-US-02). Số lượng, giá vắng là null (REQUIRED).
public sealed record PurchaseOrderSubProductInput(Guid AgriProductId, decimal? Quantity, decimal? UnitPrice);

// Nội dung nhập chung của Thêm và Sửa phiếu: lệnh KẾ THỪA bản ghi này (thuộc tính init) để body trên dây bind thẳng vào lệnh và validator dùng chung qua `Include`. Guid vắng là Guid rỗng (validator bắt); số, ngày vắng là null.
// Nhóm sản xuất, sản phẩm, đơn vị tính lấy từ mùa vụ / kế hoạch (máy chủ phân giải); tổng tiền hệ thống tính (PTM-BR-02).
public abstract record PurchaseOrderInput
{
    public Guid SeasonId { get; init; }

    public Guid HouseholdId { get; init; }

    // Có cả kế hoạch và đợt (thu mua theo kế hoạch) hoặc không có ô nào (thu mua khác) — PTM-BR-09.
    public Guid? ProcurementPlanId { get; init; }

    public Guid? ProcurementPeriodId { get; init; }

    public int? HarvestRound { get; init; }

    public Guid? PlotId { get; init; }

    public string? Name { get; init; }

    public DateOnly? PurchaseDate { get; init; }

    public decimal? Quantity { get; init; }

    public decimal? UnitPrice { get; init; }

    public decimal? DebtAmount { get; init; }

    public DateOnly? ExpiryDate { get; init; }

    public decimal? QualityPassRate { get; init; }

    public string? Note { get; init; }

    public IReadOnlyList<PurchaseOrderSubProductInput>? SubProducts { get; init; }

    // Toàn bộ danh sách tệp sau lần Lưu này (card document-attachments.md §3). Thêm: vắng/null = không tệp. Sửa: vắng/null = giữ nguyên danh sách, [] = gỡ hết.
    public IReadOnlyList<Guid?>? AttachmentIds { get; init; }
}

// POST /api/v1/nong-nghiep/purchase-orders — docs/contracts/du-an/purchase-orders.md §5 (Lưu nháp).
public sealed record CreatePurchaseOrderCommand : PurchaseOrderInput, ICommand<CreatedIdDto>;

// PUT /api/v1/nong-nghiep/purchase-orders/{id} — §6. Chỉ phiếu nháp.
public sealed record UpdatePurchaseOrderCommand : PurchaseOrderInput, ICommand
{
    public Guid Id { get; init; }

    public string? Version { get; init; }
}

// POST /api/v1/nong-nghiep/purchase-orders/{id}/complete — §7. "Lưu rồi hoàn thành" là HAI lệnh riêng: Sửa/Thêm rồi Hoàn thành.
public sealed record CompletePurchaseOrderCommand(Guid Id, string? Version) : ICommand;

// DELETE /api/v1/nong-nghiep/purchase-orders/{id} — §8. Chỉ phiếu nháp.
public sealed record DeletePurchaseOrderCommand(Guid Id) : ICommand;

internal sealed class PurchaseOrderInputValidator : AbstractValidator<PurchaseOrderInput>
{
    public PurchaseOrderInputValidator()
    {
        RuleFor(x => x.SeasonId).RequiredId();
        RuleFor(x => x.HouseholdId).RequiredId();

        RuleFor(x => x.Name)
            .Cascade(CascadeMode.Stop)
            .Must(name => !string.IsNullOrWhiteSpace(name)).WithErrorCode(CommonErrors.Required.Code)
            .MaximumLength(PurchaseOrder.NameMaxLength).WithErrorCode(CommonErrors.MaxLength.Code);

        RuleFor(x => x.HarvestRound)
            .Cascade(CascadeMode.Stop)
            .Must(round => round is not null).WithErrorCode(CommonErrors.Required.Code)
            .Must(round => round is >= 1 and <= PurchaseOrder.MaxHarvestRound).WithErrorCode(CommonErrors.Format.Code);

        // PTM-AC-01.5: số lượng 0, âm, quá miền hay quá bốn chữ số thập phân bị từ chối đúng ô.
        RuleFor(x => x.Quantity)
            .Cascade(CascadeMode.Stop)
            .Must(quantity => quantity is not null).WithErrorCode(CommonErrors.Required.Code)
            .Must(IsQuantity).WithErrorCode(CommonErrors.Format.Code);

        RuleFor(x => x.UnitPrice)
            .Cascade(CascadeMode.Stop)
            .Must(price => price is not null).WithErrorCode(CommonErrors.Required.Code)
            .Must(IsMoney).WithErrorCode(CommonErrors.Format.Code);

        RuleFor(x => x.DebtAmount)
            .Cascade(CascadeMode.Stop)
            .Must(debt => debt is not null).WithErrorCode(CommonErrors.Required.Code)
            .Must(IsMoney).WithErrorCode(CommonErrors.Format.Code);

        RuleFor(x => x.ExpiryDate).Must(date => date is not null).WithErrorCode(CommonErrors.Required.Code);

        // PTM-AC-02.1b: tỉ lệ đạt chỉ nhận 0–100; để trống hợp lệ (phiếu chưa kiểm tra chất lượng).
        RuleFor(x => x.QualityPassRate)
            .Must(rate => rate is null || PurchaseOrder.IsValidQualityRate(rate.Value)).WithErrorCode(PurchaseOrderDomainErrors.QualityRateInvalid.Code);

        RuleFor(x => x.Note).OptionalText(PurchaseOrder.NoteMaxLength);

        RuleFor(x => x.SubProducts!)
            .Must(lines => lines is null || lines.Count <= PurchaseOrder.MaxSubProducts).WithErrorCode(CommonErrors.MaxItems.Code)
            .OverridePropertyName("SubProducts");

        RuleForEach(x => x.SubProducts!).SetValidator(new PurchaseOrderSubProductInputValidator());

        AttachmentRules.AddRules(this, x => x.AttachmentIds);
    }

    private static bool IsQuantity(decimal? quantity)
        => quantity is { } value && PurchaseOrder.IsValidQuantity(value) && decimal.Round(value, PurchaseOrderRules.MaxQuantityDecimals) == value;

    private static bool IsMoney(decimal? amount) => amount is { } value && PurchaseOrder.IsValidMoney(value);
}

internal sealed class PurchaseOrderSubProductInputValidator : AbstractValidator<PurchaseOrderSubProductInput>
{
    public PurchaseOrderSubProductInputValidator()
    {
        RuleFor(x => x.AgriProductId).RequiredId();

        RuleFor(x => x.Quantity)
            .Cascade(CascadeMode.Stop)
            .Must(quantity => quantity is not null).WithErrorCode(CommonErrors.Required.Code)
            .Must(quantity => PurchaseOrder.IsValidQuantity(quantity!.Value) && decimal.Round(quantity.Value, PurchaseOrderRules.MaxQuantityDecimals) == quantity.Value)
            .WithErrorCode(CommonErrors.Format.Code);

        RuleFor(x => x.UnitPrice)
            .Cascade(CascadeMode.Stop)
            .Must(price => price is not null).WithErrorCode(CommonErrors.Required.Code)
            .Must(price => PurchaseOrder.IsValidMoney(price!.Value)).WithErrorCode(CommonErrors.Format.Code);
    }
}

internal sealed class CreatePurchaseOrderCommandValidator : AbstractValidator<CreatePurchaseOrderCommand>
{
    public CreatePurchaseOrderCommandValidator() => Include(new PurchaseOrderInputValidator());
}

internal sealed class UpdatePurchaseOrderCommandValidator : AbstractValidator<UpdatePurchaseOrderCommand>
{
    public UpdatePurchaseOrderCommandValidator() => Include(new PurchaseOrderInputValidator());
}

internal static class PurchaseOrderAudit
{
    public static AuditEntry Of(string action, PurchaseOrder order, object? after = null)
        => CatalogAudit.Of(PurchaseOrderRules.AuditSlug, action, order.Id, order.Code, after ?? new { code = order.Code, status = order.Status, totalAmount = order.TotalAmount, debtAmount = order.DebtAmount });
}

// Đưa lỗi của PurchaseOrder (Domain) về ĐÚNG ô của form — domain không biết khoá ô trên dây (như MapFieldAsync của các lệnh khác).
internal static class PurchaseOrderFailures
{
    public static Error At(Error error) => error.Code switch
    {
        var code when code == PurchaseOrderDomainErrors.DebtExceedsTotal.Code => CatalogFailures.At("DebtAmount", error),
        var code when code == PurchaseOrderDomainErrors.SubProductDuplicate.Code => CatalogFailures.At("SubProducts", error),
        var code when code == PurchaseOrderDomainErrors.SubProductInvalid.Code => CatalogFailures.At("SubProducts", error),
        var code when code == PurchaseOrderDomainErrors.QualityRateInvalid.Code => CatalogFailures.At("QualityPassRate", error),
        var code when code == PurchaseOrderDomainErrors.QuantityInvalid.Code => CatalogFailures.At("Quantity", error),
        var code when code == PurchaseOrderDomainErrors.AmountInvalid.Code => CatalogFailures.At("UnitPrice", error),
        var code when code == PurchaseOrderDomainErrors.PlanAndPeriodTogether.Code => CatalogFailures.At("ProcurementPeriodId", error),
        _ => error,
    };
}

// Kết quả phân giải của Thêm / Sửa: tham chiếu, nội dung, dòng sản phẩm phụ — hoặc MỘT lỗi đã đặt đúng ô.
internal sealed record ResolvedPurchaseOrder(PurchaseOrderRefs Refs, PurchaseOrderContent Content, IReadOnlyList<PurchaseOrderSubProductContent> SubProducts);

// Phân giải các id trong body thành tham chiếu thật (đọc nơi khác qua IProcurementLookup — bộ lọc phạm vi nông hộ tự áp): mùa vụ → nhóm; nông hộ cùng nhóm (PTM-BR-08); kế hoạch Đang tiến hành của đúng mùa vụ và đợt của nó
// (PTM-AC-01.15); sản phẩm của kế hoạch hay sản phẩm chính của mùa vụ; vườn thuộc mùa vụ và nông hộ; sản phẩm phụ có thật. Dùng chung của Thêm và Sửa.
internal static class PurchaseOrderResolver
{
    public static async Task<(ResolvedPurchaseOrder? Resolved, Error? Failure)> ResolveAsync(
        IProcurementLookup lookup, PurchaseOrderInput input, DateOnly today, CancellationToken ct)
    {
        var season = await lookup.FindSeasonAsync(input.SeasonId, ct);
        if (season is null)
            return (null, CatalogFailures.At("SeasonId", PurchaseOrderErrors.SeasonNotFound));

        var household = await lookup.FindHouseholdAsync(input.HouseholdId, ct);
        if (household is null)
            return (null, CatalogFailures.At("HouseholdId", PurchaseOrderErrors.HouseholdNotFound));

        if (household.ProductionGroupId != season.ProductionGroupId)
            return (null, CatalogFailures.At("HouseholdId", PurchaseOrderErrors.HouseholdNotInGroup));

        Guid productId;
        if (input.ProcurementPlanId is not null || input.ProcurementPeriodId is not null)
        {
            if (input.ProcurementPlanId is not { } planId)
                return (null, CatalogFailures.At("ProcurementPlanId", CatalogErrorsRequired));

            if (input.ProcurementPeriodId is not { } periodId)
                return (null, CatalogFailures.At("ProcurementPeriodId", CatalogErrorsRequired));

            var plan = await lookup.FindPlanAsync(planId, ct);
            if (plan is null || plan.SeasonId != season.Id)
                return (null, CatalogFailures.At("ProcurementPlanId", PurchaseOrderErrors.PlanNotFound));

            if (plan.Status != ProcurementPlanStatus.InProgress)
                return (null, CatalogFailures.At("ProcurementPlanId", PurchaseOrderErrors.PlanNotOpen.WithParams(("Status", plan.Status))));

            var period = await lookup.FindPeriodAsync(periodId, ct);
            if (period is null || period.PlanId != plan.Id)
                return (null, CatalogFailures.At("ProcurementPeriodId", PurchaseOrderErrors.PeriodNotFound));

            productId = plan.AgriProductId;
        }
        else if (season.MainProductId is { } mainProductId)
        {
            productId = mainProductId;
        }
        else
        {
            return (null, CatalogFailures.At("SeasonId", PurchaseOrderErrors.SeasonNoProduct));
        }

        if (input.PlotId is { } plotId && !await lookup.PlotInSeasonAsync(season.Id, household.Id, plotId, ct))
            return (null, CatalogFailures.At("PlotId", PurchaseOrderErrors.PlotNotInSeason));

        var subs = input.SubProducts ?? [];
        var products = await lookup.FindProductsAsync([productId, .. subs.Select(s => s.AgriProductId)], ct);
        var byId = products.ToDictionary(p => p.Id);

        var errors = new List<(string, Error)>();
        for (var i = 0; i < subs.Count; i++)
        {
            if (!byId.ContainsKey(subs[i].AgriProductId))
                errors.Add(($"SubProducts[{i}].AgriProductId", PurchaseOrderErrors.ProductNotFound));
        }

        if (errors.Count > 0 || !byId.TryGetValue(productId, out var product))
            return (null, errors.Count > 0 ? CatalogFailures.At(errors) : CatalogFailures.At("SeasonId", PurchaseOrderErrors.SeasonNoProduct));

        var refs = new PurchaseOrderRefs(
            season.ProductionGroupId, season.Id, household.Id, input.ProcurementPlanId, input.ProcurementPeriodId, productId, product.Unit, input.PlotId);

        var content = new PurchaseOrderContent(
            input.Name,
            input.PurchaseDate ?? today,
            input.HarvestRound!.Value,
            input.Quantity!.Value,
            input.UnitPrice!.Value,
            input.DebtAmount!.Value,
            input.ExpiryDate!.Value,
            input.QualityPassRate,
            input.Note);

        var lines = subs.Select(s => new PurchaseOrderSubProductContent(s.AgriProductId, s.Quantity!.Value, s.UnitPrice!.Value)).ToList();
        return (new ResolvedPurchaseOrder(refs, content, lines), null);
    }

    // Ô đi cặp bị thiếu một nửa (kế hoạch mà không đợt, đợt mà không kế hoạch).
    private static readonly Error CatalogErrorsRequired = CommonErrors.Required;
}

internal sealed class CreatePurchaseOrderCommandHandler(
    IPurchaseOrderRepository orders, IProcurementLookup lookup, IHouseholdScope scope, TimeProvider time, IAuditTrail audit, IStockNumbering numbering, IDocumentAttachments attachments)
    : IRequestHandler<CreatePurchaseOrderCommand, Result<CreatedIdDto>>
{
    public async Task<Result<CreatedIdDto>> Handle(CreatePurchaseOrderCommand command, CancellationToken ct)
    {
        // Tài khoản liên kết nông hộ chỉ ĐỌC phiếu thu mua Hoàn thành của hộ mình (PTM-AC-04.5), kể cả khi vai trò có quyền.
        if (scope.IsRestricted)
            return Result.Failure<CreatedIdDto>(ScopeErrors.LinkedAccountReadOnly);

        var (resolved, failure) = await PurchaseOrderResolver.ResolveAsync(lookup, command, SeasonLaunching.Today(time), ct);
        if (resolved is null)
            return Result.Failure<CreatedIdDto>(failure!);

        // Mã `PTM-<năm>-<4 chữ số>` từ bộ đếm của module (ADR-0180 quyết định 4.6) — cùng giao dịch của lệnh, không cấp lại mã đã dùng kể cả phiếu nháp đã xoá.
        var code = await numbering.NextYearlyAsync(StockItemKinds.Produce, SequenceKeys.PurchaseOrder, PurchaseOrderRules.CodePrefix, ct);
        var created = PurchaseOrder.Create(code, resolved.Refs, resolved.Content, resolved.SubProducts);
        if (created.IsFailure)
            return Result.Failure<CreatedIdDto>(PurchaseOrderFailures.At(created.Error!));

        var order = created.Value;

        // Tệp đính kèm gắn trong cùng giao dịch lưu phiếu: hỏng tệp nào thì cả lần Lưu hỏng (card document-attachments.md §3).
        var attached = await attachments.ApplyAsync(
            AttachmentOwners.PurchaseOrder, order.Id, AttachmentPurposes.PurchaseOrder, command.AttachmentIds, [], ct);
        if (attached.IsFailure)
            return Result.Failure<CreatedIdDto>(attached.Error!);

        var attachmentsSet = order.SetAttachmentFileIds(attached.Value);
        if (attachmentsSet.IsFailure)
            return Result.Failure<CreatedIdDto>(PurchaseOrderFailures.At(attachmentsSet.Error!));

        await orders.AddAsync(order, ct);

        for (var i = 0; i < resolved.SubProducts.Count; i++)
        {
            var line = PurchaseOrderSubProduct.Create(order.Id, order.HouseholdId, resolved.SubProducts[i], i);
            if (line.IsFailure)
                return Result.Failure<CreatedIdDto>(PurchaseOrderFailures.At(line.Error!));

            await orders.AddSubProductAsync(line.Value, ct);
        }

        audit.Record(PurchaseOrderAudit.Of(CatalogAudit.Create, order, new { code = order.Code, kind = order.Kind, householdId = order.HouseholdId, totalAmount = order.TotalAmount }));
        return Result.Success(new CreatedIdDto(order.Id));
    }
}

internal sealed class UpdatePurchaseOrderCommandHandler(
    IPurchaseOrderRepository orders, IProcurementLookup lookup, IHouseholdScope scope, TimeProvider time, IAuditTrail audit, IDocumentAttachments attachments)
    : IRequestHandler<UpdatePurchaseOrderCommand, Result>
{
    public async Task<Result> Handle(UpdatePurchaseOrderCommand command, CancellationToken ct)
    {
        if (scope.IsRestricted)
            return Result.Failure(ScopeErrors.LinkedAccountReadOnly);

        var order = await orders.FindByIdAsync(command.Id, ct);
        if (order is null)
            return Result.Failure(PurchaseOrderErrors.NotFound);

        if (!ProcurementVersion.TryParse(command.Version, out var version))
            return Result.Failure(CommonErrors.ConcurrencyConflict);

        orders.SetExpectedVersion(order, version);

        // Hoàn thành thì khoá (PTM-AC-01.11) — trả đúng lý do trước khi đọc nơi khác.
        if (order.Status != PurchaseOrderStatus.Draft)
            return Result.Failure(PurchaseOrderDomainErrors.InvalidStatus.WithParams(("Status", order.Status)));

        var (resolved, failure) = await PurchaseOrderResolver.ResolveAsync(lookup, command, SeasonLaunching.Today(time), ct);
        if (resolved is null)
            return Result.Failure(failure!);

        var updated = order.Update(resolved.Refs, resolved.Content, resolved.SubProducts);
        if (updated.IsFailure)
            return Result.Failure(PurchaseOrderFailures.At(updated.Error!));

        // Vắng attachmentIds = giữ nguyên danh sách tệp, [] = gỡ hết (card document-attachments.md §3).
        var attached = await attachments.ApplyAsync(
            AttachmentOwners.PurchaseOrder, order.Id, AttachmentPurposes.PurchaseOrder, command.AttachmentIds, order.AttachmentFileIds, ct);
        if (attached.IsFailure)
            return Result.Failure(attached.Error!);

        var attachmentsSet = order.SetAttachmentFileIds(attached.Value);
        if (attachmentsSet.IsFailure)
            return Result.Failure(PurchaseOrderFailures.At(attachmentsSet.Error!));

        // Thay cả bộ dòng sản phẩm phụ: dòng cũ xoá mềm, dòng mới thêm (HouseholdId sao từ phiếu — có thể vừa đổi).
        foreach (var old in await orders.FindSubProductsAsync(order.Id, ct))
            old.Remove();

        for (var i = 0; i < resolved.SubProducts.Count; i++)
        {
            var line = PurchaseOrderSubProduct.Create(order.Id, order.HouseholdId, resolved.SubProducts[i], i);
            if (line.IsFailure)
                return Result.Failure(PurchaseOrderFailures.At(line.Error!));

            await orders.AddSubProductAsync(line.Value, ct);
        }

        audit.Record(PurchaseOrderAudit.Of(CatalogAudit.Update, order));
        return Result.Success();
    }
}

internal sealed class CompletePurchaseOrderCommandHandler(IPurchaseOrderRepository orders, IHouseholdScope scope, TimeProvider time, IAuditTrail audit)
    : IRequestHandler<CompletePurchaseOrderCommand, Result>
{
    public async Task<Result> Handle(CompletePurchaseOrderCommand command, CancellationToken ct)
    {
        if (scope.IsRestricted)
            return Result.Failure(ScopeErrors.LinkedAccountReadOnly);

        var order = await orders.FindByIdAsync(command.Id, ct);
        if (order is null)
            return Result.Failure(PurchaseOrderErrors.NotFound);

        if (!ProcurementVersion.TryParse(command.Version, out var version))
            return Result.Failure(CommonErrors.ConcurrencyConflict);

        orders.SetExpectedVersion(order, version);

        // Phiếu đã hoàn thành (người khác vừa bấm trước) thì thấy INVALID_STATUS (PTM-TB-03). Ghi sổ kho nông sản là việc của pha 5 — chưa nối (P4-Q09).
        var completed = order.Complete(time.GetUtcNow(), SeasonLaunching.Today(time));
        if (completed.IsFailure)
            return Result.Failure(PurchaseOrderFailures.At(completed.Error!));

        audit.Record(PurchaseOrderAudit.Of(PurchaseOrderRules.CompleteAction, order));
        return Result.Success();
    }
}

internal sealed class DeletePurchaseOrderCommandHandler(IPurchaseOrderRepository orders, IHouseholdScope scope, IAuditTrail audit)
    : IRequestHandler<DeletePurchaseOrderCommand, Result>
{
    public async Task<Result> Handle(DeletePurchaseOrderCommand command, CancellationToken ct)
    {
        if (scope.IsRestricted)
            return Result.Failure(ScopeErrors.LinkedAccountReadOnly);

        var order = await orders.FindByIdAsync(command.Id, ct);
        if (order is null)
            return Result.Failure(PurchaseOrderErrors.NotFound);

        // Chỉ phiếu nháp xoá được (PTM-BR-06): sai ở phiếu đã hoàn thành thì lập phiếu mới.
        if (order.Status != PurchaseOrderStatus.Draft)
            return Result.Failure(PurchaseOrderDomainErrors.InvalidStatus.WithParams(("Status", order.Status)));

        foreach (var line in await orders.FindSubProductsAsync(order.Id, ct))
            line.Remove();

        order.Remove();
        audit.Record(PurchaseOrderAudit.Of(CatalogAudit.Delete, order, new { code = order.Code }));
        return Result.Success();
    }
}
