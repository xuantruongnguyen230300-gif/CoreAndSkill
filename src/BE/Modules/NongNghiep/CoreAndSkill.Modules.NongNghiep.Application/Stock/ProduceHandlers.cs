using CoreAndSkill.Core.Application.Common;
using CoreAndSkill.Core.Application.Common.Cqrs;
using CoreAndSkill.Core.Application.Common.Paging;
using CoreAndSkill.Core.Domain.Common;
using CoreAndSkill.Modules.NongNghiep.Application.Common;
using CoreAndSkill.Modules.NongNghiep.Domain.Stock;
using FluentValidation;
using MediatR;

namespace CoreAndSkill.Modules.NongNghiep.Application.Stock;

// Lệnh, truy vấn riêng của kho nông sản (pha 5) — docs/contracts/du-an/produce-receipts.md §8–§10, produce-transfers.md §1.

public sealed record ApproveReceiptCommand(string ItemKind, Guid Id) : ICommand<PostedDocumentResult>;

public sealed record RejectReceiptCommand(string ItemKind, Guid Id, string? Reason) : ICommand<PostedDocumentResult>;

public sealed record GetProduceTransferAvailabilityQuery : IQuery<ProduceTransferAvailabilityDto>;

public sealed record GetPurchaseSourcesQuery(int Page = 1, int PageSize = 20, string? SearchText = null) : IOrgListQuery, IQuery<PagedList<PurchaseSourceDto>>
{
    string? IOrgListQuery.SortBy => null;

    bool IOrgListQuery.SortDescending => true;
}

public sealed record ProduceTransferAvailabilityDto(string CompanyWarehouseType, int ActivePhysicalWarehouseCount, int MinRequiredWarehouses, bool Available);

public sealed record PurchaseSourceLineDto(
    Guid AgriProductId, string ItemCode, string ItemName, string? Unit, decimal Quantity, decimal ReceivedQuantity, decimal RemainingQuantity);

public sealed record PurchaseSourceDto(
    Guid Id,
    string Code,
    string Name,
    DateOnly PurchaseDate,
    DateTimeOffset? CompletedAt,
    Guid HouseholdId,
    string? HouseholdName,
    DateOnly ExpiryDate,
    IReadOnlyList<PurchaseSourceLineDto> Lines);

public sealed record PurchaseSourceSearchCriteria(int Page, int PageSize, string? SearchText);

public interface IPurchaseSourceQueryService
{
    // Phiếu thu mua COMPLETED còn số lượng chưa nhập (chính hay phụ), mới hoàn thành trước.
    Task<PagedList<PurchaseSourceDto>> SearchAsync(PurchaseSourceSearchCriteria criteria, CancellationToken ct);
}

internal sealed class RejectReceiptCommandValidator : AbstractValidator<RejectReceiptCommand>
{
    public RejectReceiptCommandValidator()
        => RuleFor(x => x.Reason!)
            .Must(r => !string.IsNullOrWhiteSpace(r)).WithErrorCode(ProduceDocumentErrors.RejectReasonRequired.Code)
            .MaximumLength(StockDocument.RejectReasonMaxLength).WithErrorCode(CommonErrors.MaxLength.Code)
            .OverridePropertyName("Reason");
}

internal sealed class GetPurchaseSourcesQueryValidator : OrgListQueryValidator<GetPurchaseSourcesQuery>
{
    public GetPurchaseSourcesQueryValidator()
        : base([])
    {
    }
}

internal sealed class ApproveReceiptCommandHandler(IStockPosting posting) : IRequestHandler<ApproveReceiptCommand, Result<PostedDocumentResult>>
{
    public Task<Result<PostedDocumentResult>> Handle(ApproveReceiptCommand command, CancellationToken ct) => posting.ApproveReceiptAsync(command.ItemKind, command.Id, ct);
}

internal sealed class RejectReceiptCommandHandler(IStockPosting posting) : IRequestHandler<RejectReceiptCommand, Result<PostedDocumentResult>>
{
    public Task<Result<PostedDocumentResult>> Handle(RejectReceiptCommand command, CancellationToken ct)
        => posting.RejectReceiptAsync(command.ItemKind, command.Id, command.Reason!.Trim(), ct);
}

internal sealed class GetProduceTransferAvailabilityQueryHandler(IWarehouseConfigStore configs, IStockLookup lookup)
    : IRequestHandler<GetProduceTransferAvailabilityQuery, Result<ProduceTransferAvailabilityDto>>
{
    public async Task<Result<ProduceTransferAvailabilityDto>> Handle(GetProduceTransferAvailabilityQuery query, CancellationToken ct)
    {
        var config = (await configs.LoadAsync(StockItemKinds.Produce, ct)).Config;
        var count = await lookup.CountActivePhysicalWarehousesAsync(StockItemKinds.Produce, ct);
        var available = config.CompanyWarehouseType == WarehouseTypes.Physical && count >= ProduceTransferRules.MinWarehouses;
        return Result.Success(new ProduceTransferAvailabilityDto(config.CompanyWarehouseType, count, ProduceTransferRules.MinWarehouses, available));
    }
}

internal sealed class GetPurchaseSourcesQueryHandler(IPurchaseSourceQueryService sources)
    : IRequestHandler<GetPurchaseSourcesQuery, Result<PagedList<PurchaseSourceDto>>>
{
    public async Task<Result<PagedList<PurchaseSourceDto>>> Handle(GetPurchaseSourcesQuery query, CancellationToken ct)
        => Result.Success(await sources.SearchAsync(new PurchaseSourceSearchCriteria(query.Page, query.PageSize, query.SearchText), ct));
}
