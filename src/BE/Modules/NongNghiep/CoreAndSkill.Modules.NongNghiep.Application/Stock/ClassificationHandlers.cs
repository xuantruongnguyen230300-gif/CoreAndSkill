using CoreAndSkill.Core.Application.Audit;
using CoreAndSkill.Core.Application.Common;
using CoreAndSkill.Core.Application.Common.Cqrs;
using CoreAndSkill.Core.Domain.Common;
using CoreAndSkill.Modules.NongNghiep.Application.Common;
using CoreAndSkill.Modules.NongNghiep.Application.Households;
using CoreAndSkill.Modules.NongNghiep.Domain.Stock;
using FluentValidation;
using MediatR;

namespace CoreAndSkill.Modules.NongNghiep.Application.Stock;

// Danh mục Phân loại sản phẩm hai cấp của kho nông sản — docs/contracts/du-an/produce-classifications.md; spec nong-san-cau-hinh-kho NSCH-US-04, NSCH-BR-07.

public static class ProductClassificationErrors
{
    public static readonly Error NotFound = new(
        "NONGNGHIEP.PRODUCT_CLASSIFICATION.NOT_FOUND", "Không tìm thấy phân loại sản phẩm.", ErrorType.NotFound);

    // NSCH-TB-03. messageParams.Name.
    public static readonly Error NameDuplicate = new(
        "NONGNGHIEP.PRODUCT_CLASSIFICATION.NAME_DUPLICATE", "Tên phân loại {Name} đã có ở cùng cấp.", ErrorType.BusinessRule);

    public static readonly Error ParentNotFound = new(
        "NONGNGHIEP.PRODUCT_CLASSIFICATION.PARENT_NOT_FOUND", "Không tìm thấy phân loại cha.", ErrorType.BusinessRule);

    // NSCH-TB-04. messageParams: Name, BalanceCount, DocumentLineCount.
    public static readonly Error InUse = new(
        "NONGNGHIEP.PRODUCT_CLASSIFICATION.IN_USE",
        "Phân loại {Name} đã được dùng ({BalanceCount} dòng tồn, {DocumentLineCount} dòng chứng từ); hãy chuyển sang ngừng hoạt động.",
        ErrorType.BusinessRule);
}

public static class ProductClassificationRules
{
    public const string AuditSlug = "product-classification";
}

public sealed record ProductClassificationDto(
    Guid Id,
    Guid? ParentId,
    string? ParentName,
    int Level,
    string Name,
    bool IsActive,
    int SortOrder,
    bool IsLeaf,
    bool InUse,
    DateTimeOffset? CreatedAt,
    string? CreatedBy,
    DateTimeOffset? UpdatedAt,
    string? UpdatedBy,
    string Version);

public sealed record ProductClassificationListDto(IReadOnlyList<ProductClassificationDto> Items);

public interface IProductClassificationRepository
{
    Task AddAsync(ProductClassification node, CancellationToken ct);

    // Nút được theo dõi; null khi không có, đã xoá hay đơn vị khác.
    Task<ProductClassification?> FindByIdAsync(Guid id, CancellationToken ct);

    void SetExpectedVersion(ProductClassification node, uint version);

    // Tên (khoá in hoa) trùng một nút CHƯA XOÁ khác cùng cha.
    Task<bool> NameTakenAsync(Guid? parentId, string nameKey, Guid? excludeId, CancellationToken ct);

    Task<int> NextSortOrderAsync(Guid? parentId, CancellationToken ct);

    // Các nút con chưa xoá, được theo dõi.
    Task<IReadOnlyList<ProductClassification>> ListChildrenAsync(Guid parentId, CancellationToken ct);

    // Số dòng tồn và dòng chứng từ, kiểm kê, tồn đầu kỳ (chưa xoá) trỏ tới các nút.
    Task<(int BalanceCount, int DocumentLineCount)> CountUsageAsync(IReadOnlyCollection<Guid> ids, CancellationToken ct);
}

public interface IProductClassificationQueryService
{
    Task<IReadOnlyList<ProductClassificationDto>> ListAsync(bool activeOnly, bool leafOnly, CancellationToken ct);
}

public sealed record GetProductClassificationsQuery(bool ActiveOnly = false, bool LeafOnly = false) : IQuery<ProductClassificationListDto>;

public sealed record CreateProductClassificationCommand(Guid? ParentId, string? Name, bool IsActive = true) : ICommand<CreatedIdDto>;

public sealed record UpdateProductClassificationCommand(Guid Id, string? Name, bool IsActive, int? SortOrder, string? Version) : ICommand;

public sealed record DeleteProductClassificationCommand(Guid Id) : ICommand;

internal static class ProductClassificationRuleSet
{
    public static void AddNameRule<T>(AbstractValidator<T> validator, Func<T, string?> name)
        => validator.RuleFor(x => name(x)!)
            .Must(n => !string.IsNullOrWhiteSpace(n)).WithErrorCode(CommonErrors.Required.Code)
            .MaximumLength(ProductClassification.NameMaxLength).WithErrorCode(CommonErrors.MaxLength.Code)
            .OverridePropertyName("Name");
}

internal sealed class CreateProductClassificationCommandValidator : AbstractValidator<CreateProductClassificationCommand>
{
    public CreateProductClassificationCommandValidator() => ProductClassificationRuleSet.AddNameRule(this, x => x.Name);
}

internal sealed class UpdateProductClassificationCommandValidator : AbstractValidator<UpdateProductClassificationCommand>
{
    public UpdateProductClassificationCommandValidator()
    {
        ProductClassificationRuleSet.AddNameRule(this, x => x.Name);
        RuleFor(x => x.SortOrder)
            .Must(s => s is null or >= 0 and <= 1_000_000).WithErrorCode(CommonErrors.Format.Code)
            .OverridePropertyName("SortOrder");
    }
}

internal sealed class GetProductClassificationsQueryHandler(IProductClassificationQueryService nodes)
    : IRequestHandler<GetProductClassificationsQuery, Result<ProductClassificationListDto>>
{
    public async Task<Result<ProductClassificationListDto>> Handle(GetProductClassificationsQuery query, CancellationToken ct)
        => Result.Success(new ProductClassificationListDto(await nodes.ListAsync(query.ActiveOnly, query.LeafOnly, ct)));
}

internal sealed class CreateProductClassificationCommandHandler(IProductClassificationRepository nodes, IHouseholdScope scope, IAuditTrail audit)
    : IRequestHandler<CreateProductClassificationCommand, Result<CreatedIdDto>>
{
    public async Task<Result<CreatedIdDto>> Handle(CreateProductClassificationCommand command, CancellationToken ct)
    {
        // Danh mục kho là dữ liệu cấp công ty — tài khoản liên kết nông hộ chỉ đọc (ADR-0179).
        if (scope.IsRestricted)
            return Result.Failure<CreatedIdDto>(ScopeErrors.LinkedAccountReadOnly);

        var errors = new List<(string, Error)>();
        ProductClassification? parent = null;
        if (command.ParentId is { } parentId)
        {
            parent = await nodes.FindByIdAsync(parentId, ct);
            if (parent is null)
                errors.Add(("ParentId", ProductClassificationErrors.ParentNotFound));
        }

        var collapsed = CoreAndSkill.Modules.NongNghiep.Domain.Common.TextNormalizer.CollapseWhitespace(command.Name);
        if (errors.Count == 0 && await nodes.NameTakenAsync(command.ParentId, ProductClassification.ToNameKey(collapsed), null, ct))
            errors.Add(("Name", ProductClassificationErrors.NameDuplicate.WithParams(("Name", collapsed))));

        if (errors.Count > 0)
            return Result.Failure<CreatedIdDto>(CatalogFailures.At(errors));

        var sortOrder = await nodes.NextSortOrderAsync(command.ParentId, ct);
        var created = ProductClassification.Create(command.ParentId, parent?.Level, command.Name, sortOrder, command.IsActive);
        if (created.IsFailure)
            return Result.Failure<CreatedIdDto>(CatalogFailures.At([("ParentId", created.Error!)]));

        var node = created.Value;
        await nodes.AddAsync(node, ct);
        audit.Record(CatalogAudit.Of(ProductClassificationRules.AuditSlug, CatalogAudit.Create, node.Id, node.Name, new { name = node.Name, parentId = node.ParentId }));
        return Result.Success(new CreatedIdDto(node.Id));
    }
}

internal sealed class UpdateProductClassificationCommandHandler(IProductClassificationRepository nodes, IHouseholdScope scope, IAuditTrail audit)
    : IRequestHandler<UpdateProductClassificationCommand, Result>
{
    public async Task<Result> Handle(UpdateProductClassificationCommand command, CancellationToken ct)
    {
        var node = await nodes.FindByIdAsync(command.Id, ct);
        if (node is null)
            return Result.Failure(ProductClassificationErrors.NotFound);

        if (scope.IsRestricted)
            return Result.Failure(ScopeErrors.LinkedAccountReadOnly);

        if (!uint.TryParse(command.Version, out var version))
            return Result.Failure(CommonErrors.ConcurrencyConflict);

        nodes.SetExpectedVersion(node, version);

        var collapsed = CoreAndSkill.Modules.NongNghiep.Domain.Common.TextNormalizer.CollapseWhitespace(command.Name);
        if (await nodes.NameTakenAsync(node.ParentId, ProductClassification.ToNameKey(collapsed), node.Id, ct))
            return Result.Failure(CatalogFailures.At([("Name", ProductClassificationErrors.NameDuplicate.WithParams(("Name", collapsed)))]));

        var updated = node.Update(command.Name, command.IsActive, command.SortOrder);
        if (updated.IsFailure)
            return updated;

        audit.Record(CatalogAudit.Of(ProductClassificationRules.AuditSlug, CatalogAudit.Update, node.Id, node.Name, new { name = node.Name, isActive = node.IsActive }));
        return Result.Success();
    }
}

internal sealed class DeleteProductClassificationCommandHandler(IProductClassificationRepository nodes, IHouseholdScope scope, IAuditTrail audit)
    : IRequestHandler<DeleteProductClassificationCommand, Result>
{
    public async Task<Result> Handle(DeleteProductClassificationCommand command, CancellationToken ct)
    {
        var node = await nodes.FindByIdAsync(command.Id, ct);
        if (node is null)
            return Result.Failure(ProductClassificationErrors.NotFound);

        if (scope.IsRestricted)
            return Result.Failure(ScopeErrors.LinkedAccountReadOnly);

        // Xoá nút gốc kéo theo nút con, chỉ khi cả cây con chưa dùng (NSCH-AC-04.6, 04.7).
        var children = await nodes.ListChildrenAsync(node.Id, ct);
        var ids = new List<Guid> { node.Id };
        ids.AddRange(children.Select(c => c.Id));

        var (balances, lines) = await nodes.CountUsageAsync(ids, ct);
        if (balances > 0 || lines > 0)
            return Result.Failure(ProductClassificationErrors.InUse.WithParams(("Name", node.Name), ("BalanceCount", balances), ("DocumentLineCount", lines)));

        foreach (var child in children)
            child.Remove();

        node.Remove();
        audit.Record(CatalogAudit.Of(ProductClassificationRules.AuditSlug, CatalogAudit.Delete, node.Id, node.Name, new { name = node.Name, childCount = children.Count }));
        return Result.Success();
    }
}
